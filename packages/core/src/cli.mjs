import { createFixtureAdapter } from "./adapters/fixture-adapter.mjs";
import {
  createInitialState,
  decideApproval,
  loadAndValidatePlaybook,
  loadState,
  runWorkflow,
  saveState,
} from "./workflow-engine.mjs";

const [, , command, ...args] = process.argv;

function getFlag(name, fallback = null) {
  const idx = args.indexOf(name);
  if (idx >= 0 && args[idx + 1]) return args[idx + 1];
  return fallback;
}

const playbookPath = getFlag("--playbook", "playbooks/topic-to-youtube-short/playbook.json");
const statePath = getFlag("--state", ".tmp/topic-to-youtube-short.state.json");

try {
  const playbook = await loadAndValidatePlaybook(playbookPath);
  const adapter = createFixtureAdapter();

  if (command === "start") {
    const state = createInitialState(playbook, {
      userInput: {
        niche: getFlag("--niche", "Everyday engineering explainers"),
        target_audience: getFlag("--audience", "Hindi-speaking college students in India"),
        region: getFlag("--region", "India"),
        language: getFlag("--language", "Hinglish"),
        timeframe: getFlag("--timeframe", "Last 30 days"),
        target_duration_seconds: Number(getFlag("--duration", "45")),
      },
      creatorProfile: { mode: "draft_only" },
      availableTools: [],
    });
    const updated = await runWorkflow({ playbook, state, adapter, statePath });
    console.log(JSON.stringify({ status: updated.status, current_step_index: updated.current_step_index, statePath }, null, 2));
  } else if (command === "resume") {
    const state = await loadState(statePath);
    const updated = await runWorkflow({ playbook, state, adapter, statePath });
    console.log(JSON.stringify({ status: updated.status, current_step_index: updated.current_step_index, statePath }, null, 2));
  } else if (command === "approve" || command === "reject") {
    const gate = getFlag("--gate");
    const reviewer = getFlag("--reviewer");
    const notes = getFlag("--notes", "");
    if (!gate || !reviewer) {
      throw new Error(`Usage: node packages/core/src/cli.mjs ${command} --gate <step-id> --reviewer <name> [--state <path>]`);
    }
    const state = await loadState(statePath);
    const record = decideApproval(playbook, state, {
      stepId: gate,
      decision: command === "approve" ? "approved" : "rejected",
      reviewer,
      notes,
    });
    await saveState(statePath, state);
    console.log(JSON.stringify({ status: state.status, approval: record }, null, 2));
  } else if (command === "status") {
    const state = await loadState(statePath);
    console.log(JSON.stringify({
      playbook_id: state.playbook_id,
      status: state.status,
      current_step_index: state.current_step_index,
      missing_tools: state.missing_tools,
      evidence_count: state.evidence_ledger.length,
      approvals: state.human_approvals,
      last_error: state.last_error,
    }, null, 2));
  } else {
    console.log("Usage: node packages/core/src/cli.mjs <start|resume|approve|reject|status> [--state <path>] [--playbook <path>]");
    process.exit(1);
  }
} catch (err) {
  console.error(`ERROR (${err.code ?? "CLI_ERROR"}): ${err.message}`);
  process.exit(1);
}
