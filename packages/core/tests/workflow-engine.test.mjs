import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { after, before, describe, test } from "node:test";
import { createFixtureAdapter } from "../src/adapters/fixture-adapter.mjs";
import { validateEvidenceEntry } from "../src/evidence.mjs";
import {
  createInitialState,
  decideApproval,
  loadAndValidatePlaybook,
  loadState,
  runWorkflow,
} from "../src/workflow-engine.mjs";

const PLAYBOOK_PATH = "playbooks/topic-to-youtube-short/playbook.json";

const BASE_INPUT = {
  niche: "Everyday engineering explainers",
  target_audience: "Hindi-speaking college students in India",
  region: "India",
  language: "Hinglish",
  timeframe: "Last 30 days",
  target_duration_seconds: 45,
};

let tmpDir;
let playbook;

before(async () => {
  tmpDir = await mkdtemp(path.join(os.tmpdir(), "creatoros-wf-test-"));
  playbook = await loadAndValidatePlaybook(PLAYBOOK_PATH);
});

after(async () => {
  if (tmpDir) await rm(tmpDir, { recursive: true, force: true });
});

describe("CreatorOS Workflow Engine", () => {
  test("1. normal workflow completion across all 8 steps and 3 human gates", async () => {
    const adapter = createFixtureAdapter();
    const state = createInitialState(playbook, { userInput: BASE_INPUT, availableTools: [] });

    // Runs steps 1-2, pauses at gate 3 (topic-selection-approval)
    await runWorkflow({ playbook, state, adapter });
    assert.equal(state.status, "awaiting_human_approval");
    assert.equal(state.current_step_index, 2);

    decideApproval(playbook, state, {
      stepId: "topic-selection-approval",
      decision: "approved",
      reviewer: "test-reviewer",
      notes: "Topic approved",
    });

    // Runs step 4, pauses at gate 5 (script-approval)
    await runWorkflow({ playbook, state, adapter });
    assert.equal(state.status, "awaiting_human_approval");
    assert.equal(state.current_step_index, 4);

    decideApproval(playbook, state, {
      stepId: "script-approval",
      decision: "approved",
      reviewer: "test-reviewer",
      notes: "Script approved",
    });

    // Runs steps 6-7, pauses at gate 8 (final-human-review)
    await runWorkflow({ playbook, state, adapter });
    assert.equal(state.status, "awaiting_human_approval");
    assert.equal(state.current_step_index, 7);

    decideApproval(playbook, state, {
      stepId: "final-human-review",
      decision: "approved",
      reviewer: "test-reviewer",
      notes: "Draft bundle approved for manual upload",
    });

    await runWorkflow({ playbook, state, adapter });
    assert.equal(state.status, "completed");
    assert.equal(state.current_step_index, 8);
    assert.equal(state.auto_publish, false);
    assert.ok(state.artifacts.publish_ready_draft_bundle);
    assert.equal(state.evidence_ledger[0].claim_id, "CLM-001");
    assert.equal(state.evidence_ledger[0].script_segment, "SEG-01");
    assert.equal(state.evidence_ledger[0].storyboard_scene, "SCN-01");
  });

  test("2. missing provider / tools are detected and reported", async () => {
    const state = createInitialState(playbook, { userInput: BASE_INPUT, availableTools: [] });

    await assert.rejects(
      () => runWorkflow({ playbook, state, adapter: null }),
      (err) => err.code === "MISSING_PROVIDER"
    );
    assert.equal(state.status, "failed");

    const state2 = createInitialState(playbook, { userInput: BASE_INPUT, availableTools: [] });
    await runWorkflow({ playbook, state: state2, adapter: createFixtureAdapter() });
    assert.ok(state2.missing_tools.includes("search_provider"));
    assert.ok(state2.missing_tools.includes("youtube_data_api"));
  });

  test("3. invalid skill reference in playbook is rejected", async () => {
    const badPath = path.join(tmpDir, "bad-playbook.json");
    const badPlaybook = structuredClone(playbook);
    badPlaybook.steps[0].skill = "does-not-exist-skill";
    await writeFile(badPath, JSON.stringify(badPlaybook), "utf8");

    await assert.rejects(
      () => loadAndValidatePlaybook(badPath),
      (err) => err.code === "INVALID_SKILL_REF"
    );
  });

  test("4. failed step execution preserves prior state and allows safe recovery", async () => {
    let shouldFail = true;
    const baseAdapter = createFixtureAdapter();
    const flakyAdapter = {
      async executeStep(ctx) {
        if (ctx.step.id === "competitor-analysis" && shouldFail) {
          throw new Error("Upstream API timeout");
        }
        return baseAdapter.executeStep(ctx);
      },
    };

    const state = createInitialState(playbook, { userInput: BASE_INPUT, availableTools: [] });
    await runWorkflow({ playbook, state, adapter: flakyAdapter });
    assert.equal(state.status, "failed");
    assert.equal(state.last_error.step_id, "competitor-analysis");
    assert.ok(state.artifacts.trend_hypotheses, "Prior step artifact must be preserved");
    assert.equal(state.current_step_index, 1);

    // Recover and retry
    shouldFail = false;
    await runWorkflow({ playbook, state, adapter: flakyAdapter });
    assert.equal(state.status, "awaiting_human_approval");
    assert.equal(state.current_step_index, 2);
  });

  test("5. missing or fabricated evidence references are rejected", async () => {
    // Unknown claim_id reference
    const badRefAdapter = {
      async executeStep() {
        return {
          provider_mode: "fixture",
          artifact: { summary: "test" },
          evidence_entries: [],
          evidence_refs: ["CLM-999-MISSING"],
          validation_results: { valid: true, checks: [] },
          warnings: [],
          missing_dependencies: [],
        };
      },
    };

    const state = createInitialState(playbook, { userInput: BASE_INPUT, availableTools: [] });
    await runWorkflow({ playbook, state, adapter: badRefAdapter });
    assert.equal(state.status, "failed");
    assert.equal(state.last_error.code, "MISSING_EVIDENCE_REF");

    // Verified claim with invalid/missing URL
    const check = validateEvidenceEntry({
      claim_id: "CLM-BAD",
      claim_text: "Some claim",
      source_url: "javascript:alert(1)",
      source_title: "Fake",
      retrieval_date: "2026-12-27T00:00:00Z",
      verification_status: "verified",
    });
    assert.equal(check.valid, false);
  });

  test("6. rejected approval halts workflow and blocks progression", async () => {
    const adapter = createFixtureAdapter();
    const state = createInitialState(playbook, { userInput: BASE_INPUT, availableTools: [] });
    await runWorkflow({ playbook, state, adapter });
    assert.equal(state.status, "awaiting_human_approval");

    decideApproval(playbook, state, {
      stepId: "topic-selection-approval",
      decision: "rejected",
      reviewer: "test-reviewer",
      notes: "Need better primary sources first",
    });

    await runWorkflow({ playbook, state, adapter });
    assert.equal(state.status, "rejected");
    assert.equal(state.current_step_index, 2);
    assert.equal(state.artifacts.approved_topic_brief, undefined);
  });

  test("7. changing an artifact after approval invalidates the approval", async () => {
    const adapter = createFixtureAdapter();
    const state = createInitialState(playbook, { userInput: BASE_INPUT, availableTools: [] });
    await runWorkflow({ playbook, state, adapter });

    decideApproval(playbook, state, {
      stepId: "topic-selection-approval",
      decision: "approved",
      reviewer: "test-reviewer",
      notes: "Approved original version",
    });

    // Tamper with consumed artifact AFTER approval
    state.artifacts.trend_hypotheses.hypotheses[0].topic = "Unapproved modified topic";

    await runWorkflow({ playbook, state, adapter });
    assert.equal(state.status, "approval_invalidated");
    assert.equal(state.last_error.code, "APPROVAL_INVALIDATED_ARTIFACT_CHANGED");
    assert.equal(state.human_approvals["topic-selection-approval"].status, "stale");
    assert.equal(state.human_approvals["topic-selection-approval"].approved, false);
    assert.equal(state.current_step_index, 2);
  });

  test("8. workflow resumes cleanly from persisted state file on disk", async () => {
    const statePath = path.join(tmpDir, "persisted-state.json");
    const adapter = createFixtureAdapter();

    const initial = createInitialState(playbook, { userInput: BASE_INPUT, availableTools: [] });
    await runWorkflow({ playbook, state: initial, adapter, statePath });

    // Simulate process restart by reloading state from disk
    const reloaded = await loadState(statePath);
    assert.equal(reloaded.status, "awaiting_human_approval");
    assert.equal(reloaded.current_step_index, 2);

    decideApproval(playbook, reloaded, {
      stepId: "topic-selection-approval",
      decision: "approved",
      reviewer: "disk-reviewer",
      notes: "Resumed from persisted file",
    });

    await runWorkflow({ playbook, state: reloaded, adapter, statePath });
    assert.equal(reloaded.status, "awaiting_human_approval");
    assert.equal(reloaded.current_step_index, 4);

    const onDisk = JSON.parse(await readFile(statePath, "utf8"));
    assert.equal(onDisk.current_step_index, 4);
    assert.ok(onDisk.artifacts.script_storyboard_pack);
  });

  test("9. security: refuses to persist state containing secret patterns", async () => {
    const secretAdapter = {
      async executeStep() {
        return {
          provider_mode: "fixture",
          artifact: { leaked_key: "sk-" + "a1b2c3".repeat(4) },
          evidence_entries: [],
          evidence_refs: [],
          validation_results: { valid: true, checks: [] },
          warnings: [],
          missing_dependencies: [],
        };
      },
    };

    const state = createInitialState(playbook, { userInput: BASE_INPUT, availableTools: [] });
    await runWorkflow({ playbook, state, adapter: secretAdapter });
    assert.equal(state.status, "failed");
    assert.equal(state.last_error.code, "SECRET_DETECTED");
  });
});
