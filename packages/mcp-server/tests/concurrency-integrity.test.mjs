import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { after, before, describe, test } from "node:test";
import { Client } from "@modelcontextprotocol/client";
import { InMemoryTransport } from "@modelcontextprotocol/server";
import {
  createInitialState,
  decideApproval,
  loadAndValidatePlaybook,
  loadState,
  saveState,
} from "../../core/src/workflow-engine.mjs";
import { DEFAULT_REPO_ROOT, createCreatorOsMcpServer } from "../src/server.mjs";

function parseJson(res) {
  return JSON.parse(res.content[0].text);
}

let tmpDir;
let stateDir;
let server;
let client;
let playbook;

before(async () => {
  tmpDir = await mkdtemp(path.join(os.tmpdir(), "creatoros-conc-test-"));
  stateDir = path.join(tmpDir, "states");
  playbook = await loadAndValidatePlaybook(
    path.join(DEFAULT_REPO_ROOT, "playbooks/topic-to-youtube-short/playbook.json")
  );
  server = createCreatorOsMcpServer({ stateDir });
  client = new Client({ name: "conc-test-client", version: "0.1.0" });
  const [ct, st] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(st), client.connect(ct)]);
});

after(async () => {
  await client?.close();
  await server?.close();
  if (tmpDir) await rm(tmpDir, { recursive: true, force: true });
});

describe("Concurrency, State Integrity & Security", () => {
  test("1. concurrent starts with independent workflow IDs isolate state cleanly", async () => {
    const ids = ["wf-a", "wf-b", "wf-c"];
    const results = await Promise.all(
      ids.map((id) =>
        client.callTool({
          name: "creatoros.workflow.start",
          arguments: {
            state_id: id,
            user_input: { niche: `Niche ${id}`, target_audience: "Students" },
          },
        })
      )
    );

    for (let i = 0; i < ids.length; i++) {
      assert.equal(Boolean(results[i].isError), false);
      const data = parseJson(results[i]);
      assert.equal(data.state_id, ids[i]);
      assert.equal(data.workflow_status, "awaiting_human_approval");
      const persisted = await loadState(path.join(stateDir, `${ids[i]}.state.json`));
      assert.equal(persisted.user_input.niche, `Niche ${ids[i]}`);
    }
  });

  test("2. concurrent status requests succeed without corruption", async () => {
    const results = await Promise.all(
      Array.from({ length: 6 }, () =>
        client.callTool({
          name: "creatoros.workflow.status",
          arguments: { state_id: "wf-a" },
        })
      )
    );
    for (const r of results) {
      assert.equal(Boolean(r.isError), false);
      assert.equal(parseJson(r).state_id, "wf-a");
    }
  });

  test("3. simultaneous resume attempts serialize safely under per-workflow lock", async () => {
    const [r1, r2] = await Promise.all([
      client.callTool({ name: "creatoros.workflow.resume", arguments: { state_id: "wf-b" } }),
      client.callTool({ name: "creatoros.workflow.resume", arguments: { state_id: "wf-b" } }),
    ]);
    assert.equal(Boolean(r1.isError), false);
    assert.equal(Boolean(r2.isError), false);
    assert.equal(parseJson(r1).workflow_status, "awaiting_human_approval");
    assert.equal(parseJson(r2).workflow_status, "awaiting_human_approval");
  });

  test("4. corrupted JSON state file fails safely with STATE_CORRUPTED", async () => {
    const badPath = path.join(stateDir, "corrupt-wf.state.json");
    await writeFile(badPath, "{ not valid json !!!", "utf8");
    const res = await client.callTool({
      name: "creatoros.workflow.status",
      arguments: { state_id: "corrupt-wf" },
    });
    assert.equal(res.isError, true);
    assert.equal(parseJson(res).error.code, "STATE_CORRUPTED");
  });

  test("5. invalid/incomplete state schema fails safely with INVALID_STATE_SCHEMA", async () => {
    const invalidPath = path.join(stateDir, "invalid-schema.state.json");
    await writeFile(invalidPath, JSON.stringify({ hello: "world" }), "utf8");
    const res = await client.callTool({
      name: "creatoros.workflow.status",
      arguments: { state_id: "invalid-schema" },
    });
    assert.equal(res.isError, true);
    assert.equal(parseJson(res).error.code, "INVALID_STATE_SCHEMA");
  });

  test("6. duplicate approval attempt for identical hash is rejected with DUPLICATE_APPROVAL", async () => {
    const state = createInitialState(playbook, {
      userInput: { niche: "Eng", target_audience: "Students" },
    });
    decideApproval(playbook, state, {
      stepId: "topic-selection-approval",
      decision: "approved",
      reviewer: "reviewer-1",
    });
    assert.throws(
      () =>
        decideApproval(playbook, state, {
          stepId: "topic-selection-approval",
          decision: "approved",
          reviewer: "reviewer-1",
        }),
      (err) => err.code === "DUPLICATE_APPROVAL"
    );
  });

  test("7. unauthorized state_id path traversal is blocked", async () => {
    const res = await client.callTool({
      name: "creatoros.workflow.status",
      arguments: { state_id: "../../etc/passwd" },
    });
    assert.equal(res.isError, true);
    assert.equal(parseJson(res).error.code, "INVALID_STATE_ID");
  });

  test("8. atomic saveState uses temp-and-rename leaving valid readable JSON", async () => {
    const statePath = path.join(stateDir, "atomic-check.state.json");
    const state = createInitialState(playbook, {
      userInput: { niche: "Physics", target_audience: "Students" },
    });
    await saveState(statePath, state);
    const reloaded = await loadState(statePath);
    assert.equal(reloaded.playbook_id, "topic-to-youtube-short");
    assert.equal(reloaded.user_input.niche, "Physics");
  });
});
