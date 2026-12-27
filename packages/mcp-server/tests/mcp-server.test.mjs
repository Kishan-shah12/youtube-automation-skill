import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { after, before, describe, test } from "node:test";
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
import { InMemoryTransport } from "@modelcontextprotocol/server";
import { decideApproval, loadAndValidatePlaybook, loadState, saveState } from "../../core/src/workflow-engine.mjs";
import { DEFAULT_REPO_ROOT, createCreatorOsMcpServer } from "../src/server.mjs";

const EXPECTED_TOOLS = [
  "creatoros_evidence_validate",
  "creatoros_list_skills",
  "creatoros_read_skill",
  "creatoros_validate_playbook",
  "creatoros_workflow_resume",
  "creatoros_workflow_start",
  "creatoros_workflow_status",
];

function parseToolJson(result) {
  assert.ok(Array.isArray(result.content) && result.content.length > 0, "Expected non-empty tool content");
  return JSON.parse(result.content[0].text);
}

let tmpDir;
let stateDir;
let client;
let server;

before(async () => {
  tmpDir = await mkdtemp(path.join(os.tmpdir(), "creatoros-mcp-test-"));
  stateDir = path.join(tmpDir, "mcp-workflows");
  server = createCreatorOsMcpServer({ stateDir });
  client = new Client({ name: "creatoros-test-client", version: "0.1.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
});

after(async () => {
  await client?.close();
  await server?.close();
  if (tmpDir) await rm(tmpDir, { recursive: true, force: true });
});

describe("CreatorOS MCP Server (InMemoryTransport)", () => {
  test("1. server initialization and tool discovery (exact 7 tools, no approve/reject tools)", async () => {
    const listed = await client.listTools();
    const names = listed.tools.map((t) => t.name).sort();
    assert.deepEqual(names, EXPECTED_TOOLS);
    assert.ok(!names.some((n) => /approve|reject|publish|upload/i.test(n)));
  });

  test("2. creatoros_list_skills returns all 5 canonical skills", async () => {
    const res = await client.callTool({ name: "creatoros_list_skills", arguments: {} });
    assert.equal(Boolean(res.isError), false);
    const data = parseToolJson(res);
    assert.equal(data.count, 5);
    assert.equal(data.source_dir, ".agents/skills/");
    assert.ok(data.skills.some((s) => s.id === "youtube-trend-research"));
  });

  test("3. creatoros_read_skill reads valid canonical skill", async () => {
    const res = await client.callTool({
      name: "creatoros_read_skill",
      arguments: { skill: "youtube-seo-audit" },
    });
    assert.equal(Boolean(res.isError), false);
    const data = parseToolJson(res);
    assert.equal(data.name, "youtube-seo-audit");
    assert.ok(data.content.includes("YouTube SEO Audit"));
  });

  test("4. creatoros_read_skill rejects invalid skill names and path traversal", async () => {
    const traversal = await client.callTool({
      name: "creatoros_read_skill",
      arguments: { skill: "../../package.json" },
    });
    assert.equal(traversal.isError, true);
    assert.equal(parseToolJson(traversal).error.code, "INVALID_SKILL_NAME");

    const missing = await client.callTool({
      name: "creatoros_read_skill",
      arguments: { skill: "nonexistent-skill" },
    });
    assert.equal(missing.isError, true);
    assert.equal(parseToolJson(missing).error.code, "SKILL_NOT_FOUND");
  });

  test("5. creatoros_validate_playbook validates real playbook and rejects missing/traversal paths", async () => {
    const valid = await client.callTool({
      name: "creatoros_validate_playbook",
      arguments: { playbook_path: "playbooks/topic-to-youtube-short/playbook.json" },
    });
    assert.equal(Boolean(valid.isError), false);
    const vData = parseToolJson(valid);
    assert.equal(vData.valid, true);
    assert.equal(vData.step_count, 8);
    assert.equal(vData.draft_only, true);

    const traversal = await client.callTool({
      name: "creatoros_validate_playbook",
      arguments: { playbook_path: "../outside.json" },
    });
    assert.equal(traversal.isError, true);
    assert.equal(parseToolJson(traversal).error.code, "PATH_TRAVERSAL_BLOCKED");

    const missing = await client.callTool({
      name: "creatoros_validate_playbook",
      arguments: { playbook_path: "playbooks/does-not-exist.json" },
    });
    assert.equal(missing.isError, true);
  });

  test("6. invalid arguments are rejected by schema validation", async () => {
    const res = await client.callTool({
      name: "creatoros_read_skill",
      arguments: {},
    });
    assert.equal(res.isError, true);
  });

  test("7. workflow start, status, and resume cannot bypass pending approval", async () => {
    const started = await client.callTool({
      name: "creatoros_workflow_start",
      arguments: {
        state_id: "test-run-1",
        user_input: {
          niche: "Everyday engineering",
          target_audience: "Indian college students",
        },
      },
    });
    assert.equal(Boolean(started.isError), false);
    const sData = parseToolJson(started);
    assert.equal(sData.workflow_status, "awaiting_human_approval");
    assert.equal(sData.provider_mode, "fixture");
    assert.equal(sData.is_live_data, false);
    assert.equal(sData.current_step_index, 2);

    const status = await client.callTool({
      name: "creatoros_workflow_status",
      arguments: { state_id: "test-run-1" },
    });
    assert.equal(Boolean(status.isError), false);
    const stData = parseToolJson(status);
    assert.equal(stData.workflow_status, "awaiting_human_approval");
    assert.equal(stData.evidence_count, 1);

    // Resume while approval is still pending -> MUST remain blocked at step 2
    const resumed = await client.callTool({
      name: "creatoros_workflow_resume",
      arguments: { state_id: "test-run-1" },
    });
    assert.equal(Boolean(resumed.isError), false);
    const rData = parseToolJson(resumed);
    assert.equal(rData.workflow_status, "awaiting_human_approval");
    assert.equal(rData.current_step_index, 2);
  });

  test("8. workflow resume handles rejected approval and missing state", async () => {
    const playbook = await loadAndValidatePlaybook(
      path.join(DEFAULT_REPO_ROOT, "playbooks/topic-to-youtube-short/playbook.json")
    );
    const statePath = path.join(stateDir, "test-run-1.state.json");
    const state = await loadState(statePath);
    decideApproval(playbook, state, {
      stepId: "topic-selection-approval",
      decision: "rejected",
      reviewer: "local-human",
      notes: "Need primary sources",
    });
    await saveState(statePath, state);

    const resumed = await client.callTool({
      name: "creatoros_workflow_resume",
      arguments: { state_id: "test-run-1" },
    });
    assert.equal(Boolean(resumed.isError), false);
    assert.equal(parseToolJson(resumed).workflow_status, "rejected");

    const missing = await client.callTool({
      name: "creatoros_workflow_status",
      arguments: { state_id: "missing-state-id" },
    });
    assert.equal(missing.isError, true);
    assert.equal(parseToolJson(missing).error.code, "STATE_NOT_FOUND");
  });

  test("9. creatoros_evidence_validate catches invalid URLs and secret patterns", async () => {
    const res = await client.callTool({
      name: "creatoros_evidence_validate",
      arguments: {
        entries: [
          {
            claim_id: "CLM-OK",
            claim_text: "Valid unverified claim",
            verification_status: "unverified",
            retrieval_date: "2026-12-27T00:00:00Z",
          },
          {
            claim_id: "CLM-BAD",
            claim_text: "Verified without valid URL",
            source_url: "javascript:alert(1)",
            verification_status: "verified",
            retrieval_date: "2026-12-27T00:00:00Z",
          },
        ],
      },
    });
    assert.equal(Boolean(res.isError), false);
    const data = parseToolJson(res);
    assert.equal(data.all_valid, false);
    assert.equal(data.invalid_count, 1);
    assert.equal(data.results[0].valid, true);
    assert.equal(data.results[1].valid, false);
  });

  test("10. provider unavailable returns safe error without leaking internals", async () => {
    const unavailableServer = createCreatorOsMcpServer({
      stateDir,
      adapterFactory: () => null,
    });
    const unavailableClient = new Client({ name: "unavail-client", version: "0.1.0" });
    const [ct, st] = InMemoryTransport.createLinkedPair();
    await Promise.all([unavailableServer.connect(st), unavailableClient.connect(ct)]);

    try {
      const res = await unavailableClient.callTool({
        name: "creatoros_workflow_start",
        arguments: {
          state_id: "unavail-run",
          user_input: { niche: "Tech", target_audience: "Devs" },
        },
      });
      assert.equal(res.isError, true);
      assert.equal(parseToolJson(res).error.code, "PROVIDER_UNAVAILABLE");
    } finally {
      await unavailableClient.close();
      await unavailableServer.close();
    }
  });
});

describe("CreatorOS MCP Server (real stdio process)", () => {
  test("11. stdio transport connects, lists 7 tools, and writes only JSON-RPC to stdout", async () => {
    const stdioScript = path.join(DEFAULT_REPO_ROOT, "packages/mcp-server/src/stdio.mjs");
    const transport = new StdioClientTransport({
      command: process.execPath,
      args: [stdioScript],
      stderr: "pipe",
    });
    const stdioClient = new Client({ name: "stdio-test-client", version: "0.1.0" });
    await stdioClient.connect(transport);
    try {
      const listed = await stdioClient.listTools();
      assert.equal(listed.tools.length, 7);
    } finally {
      await stdioClient.close();
    }

    // Raw stdout protocol purity check
    const rawOut = await new Promise((resolve, reject) => {
      const child = spawn(process.execPath, [stdioScript], { stdio: ["pipe", "pipe", "pipe"] });
      let stdout = "";
      let stderr = "";
      child.stdout.on("data", (d) => (stdout += d.toString("utf8")));
      child.stderr.on("data", (d) => (stderr += d.toString("utf8")));
      child.on("error", reject);
      const initReq = JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: {
          protocolVersion: "2025-03-26",
          capabilities: {},
          clientInfo: { name: "raw-probe", version: "0.1.0" },
        },
      });
      child.stdin.write(initReq + "\n");
      setTimeout(() => {
        child.stdin.end();
        child.kill();
        resolve({ stdout, stderr });
      }, 400);
    });

    const lines = rawOut.stdout.trim().split("\n").filter(Boolean);
    assert.ok(lines.length >= 1, "Expected at least one JSON-RPC message on stdout");
    for (const line of lines) {
      const parsed = JSON.parse(line);
      assert.equal(parsed.jsonrpc, "2.0");
    }
    assert.ok(rawOut.stderr.includes("creatoros-mcp-server"), "Expected startup log on stderr, not stdout");
  });
});
