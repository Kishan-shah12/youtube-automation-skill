import { access, mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  createApprovalRecord,
  hashArtifactBundle,
  selectConsumedArtifacts,
  verifyGateApproval,
} from "./approvals.mjs";
import {
  containsSecretPattern,
  mergeEvidenceEntries,
  validateEvidenceReferences,
} from "./evidence.mjs";

export async function loadAndValidatePlaybook(playbookPath, { skillsRoot = ".agents/skills" } = {}) {
  const raw = await readFile(playbookPath, "utf8");
  const playbook = JSON.parse(raw);

  if (playbook.draft_only !== true) {
    const err = new Error("Playbook must have draft_only: true.");
    err.code = "POLICY_VIOLATION";
    throw err;
  }
  if (playbook.auto_publish !== false) {
    const err = new Error("Playbook must have auto_publish: false.");
    err.code = "POLICY_VIOLATION";
    throw err;
  }
  if (!Array.isArray(playbook.steps) || playbook.steps.length === 0) {
    const err = new Error("Playbook must declare a non-empty steps array.");
    err.code = "INVALID_PLAYBOOK";
    throw err;
  }

  const produced = new Set(["brief"]);
  for (let i = 0; i < playbook.steps.length; i++) {
    const step = playbook.steps[i];
    if (step.step !== i + 1) {
      const err = new Error(`Step '${step.id}' has step=${step.step}, expected ${i + 1}.`);
      err.code = "INVALID_PLAYBOOK";
      throw err;
    }
    for (const req of step.consumes ?? []) {
      if (!produced.has(req)) {
        const err = new Error(`Step '${step.id}' consumes undeclared artifact '${req}'.`);
        err.code = "INVALID_PLAYBOOK";
        throw err;
      }
    }
    if (step.type === "skill") {
      if (!step.skill || typeof step.skill !== "string") {
        const err = new Error(`Skill step '${step.id}' is missing a skill name.`);
        err.code = "INVALID_SKILL_REF";
        throw err;
      }
      const skillFile = path.join(skillsRoot, step.skill, "SKILL.md");
      try {
        await access(skillFile);
      } catch {
        const err = new Error(`Skill step '${step.id}' references missing skill '${step.skill}' (${skillFile}).`);
        err.code = "INVALID_SKILL_REF";
        throw err;
      }
    } else if (step.type === "human_gate") {
      if (!step.requires_human_approval) {
        const err = new Error(`Human gate '${step.id}' must set requires_human_approval: true.`);
        err.code = "INVALID_PLAYBOOK";
        throw err;
      }
    } else {
      const err = new Error(`Step '${step.id}' has unsupported type '${step.type}'.`);
      err.code = "INVALID_PLAYBOOK";
      throw err;
    }
    if (step.produces) produced.add(step.produces);
  }

  return playbook;
}

export function createInitialState(playbook, { userInput, creatorProfile = {}, availableTools = [] }) {
  if (!userInput || typeof userInput !== "object") {
    throw new Error("createInitialState requires a userInput object.");
  }

  const state = {
    playbook_id: playbook.id,
    playbook_version: playbook.version,
    status: "pending",
    current_step_index: 0,
    draft_only: true,
    auto_publish: false,
    user_input: userInput,
    creator_profile: creatorProfile,
    available_tools: [...availableTools],
    missing_tools: [],
    evidence_ledger: [],
    artifacts: { brief: userInput },
    artifact_versions: { brief: 1 },
    step_history: [],
    human_approvals: {},
    last_error: null,
    updated_at: new Date().toISOString(),
  };

  for (const step of playbook.steps) {
    if (step.type === "human_gate") {
      state.human_approvals[step.id] = {
        step_id: step.id,
        status: "pending",
        approved: false,
        artifact_hash: null,
        reviewer: null,
        decided_at: null,
        notes: "",
      };
    }
  }

  return state;
}

export async function saveState(statePath, state) {
  if (containsSecretPattern(state)) {
    const err = new Error("Refusing to persist workflow state containing a potential secret/API key.");
    err.code = "SECRET_DETECTED";
    throw err;
  }
  state.updated_at = new Date().toISOString();
  await mkdir(path.dirname(statePath), { recursive: true });
  const tmpPath = `${statePath}.tmp`;
  await writeFile(tmpPath, JSON.stringify(state, null, 2) + "\n", "utf8");
  await rename(tmpPath, statePath);
}

export async function loadState(statePath) {
  const raw = await readFile(statePath, "utf8");
  return JSON.parse(raw);
}

function validateStepResult(result, step) {
  if (!result || typeof result !== "object") {
    const err = new Error(`Step '${step.id}' adapter returned a non-object result.`);
    err.code = "INVALID_STEP_OUTPUT";
    throw err;
  }
  if (!result.artifact || typeof result.artifact !== "object") {
    const err = new Error(`Step '${step.id}' adapter must return a structured 'artifact' object.`);
    err.code = "INVALID_STEP_OUTPUT";
    throw err;
  }
  if (containsSecretPattern(result.artifact)) {
    const err = new Error(`Step '${step.id}' output contains a potential secret pattern.`);
    err.code = "SECRET_DETECTED";
    throw err;
  }
  if (!Array.isArray(result.evidence_refs)) {
    const err = new Error(`Step '${step.id}' adapter must return an 'evidence_refs' array.`);
    err.code = "INVALID_STEP_OUTPUT";
    throw err;
  }
  if (!result.validation_results || typeof result.validation_results.valid !== "boolean") {
    const err = new Error(`Step '${step.id}' adapter must return 'validation_results.valid' boolean.`);
    err.code = "INVALID_STEP_OUTPUT";
    throw err;
  }
  if (!Array.isArray(result.warnings)) {
    const err = new Error(`Step '${step.id}' adapter must return a 'warnings' array.`);
    err.code = "INVALID_STEP_OUTPUT";
    throw err;
  }
  if (!Array.isArray(result.missing_dependencies)) {
    const err = new Error(`Step '${step.id}' adapter must return a 'missing_dependencies' array.`);
    err.code = "INVALID_STEP_OUTPUT";
    throw err;
  }
}

export function decideApproval(playbook, state, { stepId, decision, reviewer, notes = "" }) {
  const step = playbook.steps.find((s) => s.id === stepId && s.type === "human_gate");
  if (!step) {
    const err = new Error(`Unknown human gate '${stepId}'.`);
    err.code = "INVALID_GATE";
    throw err;
  }

  const consumed = selectConsumedArtifacts(state.artifacts, step.consumes);
  const artifactHash = hashArtifactBundle(consumed);
  const record = createApprovalRecord({
    stepId,
    decision,
    artifactHash,
    reviewer,
    notes,
  });

  state.human_approvals[stepId] = record;
  state.status = decision === "approved" ? "ready_to_resume" : "rejected";
  state.last_error = null;
  state.updated_at = new Date().toISOString();

  return record;
}

export async function runWorkflow({
  playbook,
  state,
  adapter,
  statePath = null,
  requireEvidenceRefs = false,
}) {
  if (!adapter || typeof adapter.executeStep !== "function") {
    const err = new Error("A step execution adapter with executeStep(context) is required.");
    err.code = "MISSING_PROVIDER";
    state.status = "failed";
    state.last_error = { code: err.code, message: err.message, step_id: null };
    if (statePath) await saveState(statePath, state);
    throw err;
  }

  const toolSet = new Set(state.available_tools ?? []);
  const missingToolSet = new Set(state.missing_tools ?? []);

  state.status = "running";
  state.last_error = null;

  while (state.current_step_index < playbook.steps.length) {
    const step = playbook.steps[state.current_step_index];

    if (step.type === "human_gate") {
      const consumed = selectConsumedArtifacts(state.artifacts, step.consumes);
      const currentHash = hashArtifactBundle(consumed);
      const approval = state.human_approvals[step.id];
      const check = verifyGateApproval(approval, currentHash);

      if (!check.ok) {
        if (check.reason === "PENDING_APPROVAL") {
          state.status = "awaiting_human_approval";
        } else if (check.reason === "APPROVAL_REJECTED") {
          state.status = "rejected";
        } else {
          state.status = "approval_invalidated";
          state.human_approvals[step.id].status = "stale";
          state.human_approvals[step.id].approved = false;
          state.last_error = {
            code: check.reason,
            step_id: step.id,
            message: `Artifact changed after approval for gate '${step.id}'. Re-approval required.`,
          };
        }
        if (statePath) await saveState(statePath, state);
        return state;
      }

      // Produce approved bundle artifact if declared
      if (step.produces) {
        state.artifacts[step.produces] = {
          gate_id: step.id,
          approved_by: approval.reviewer,
          approved_at: approval.decided_at,
          artifact_hash: approval.artifact_hash,
          snapshot: consumed,
        };
        state.artifact_versions[step.produces] = (state.artifact_versions[step.produces] ?? 0) + 1;
      }

      state.step_history.push({
        step: step.step,
        id: step.id,
        type: step.type,
        status: "approved",
        reviewer: approval.reviewer,
        artifact_hash: approval.artifact_hash,
        completed_at: new Date().toISOString(),
      });
      state.current_step_index += 1;
      if (statePath) await saveState(statePath, state);
      continue;
    }

    // Skill step
    const stepMissingTools = (step.optional_external_tools ?? []).filter((t) => !toolSet.has(t));
    for (const tool of stepMissingTools) missingToolSet.add(tool);

    const context = {
      step,
      user_input: state.user_input,
      previous_artifacts: selectConsumedArtifacts(state.artifacts, step.consumes),
      evidence_ledger: state.evidence_ledger,
      creator_profile: state.creator_profile,
      available_tools: [...toolSet],
    };

    try {
      const result = await adapter.executeStep(context);
      validateStepResult(result, step);

      if (result.validation_results.valid === false) {
        const err = new Error(`Step '${step.id}' output failed validation.`);
        err.code = "STEP_VALIDATION_FAILED";
        throw err;
      }

      const { ledger, warnings: evidenceWarnings } = mergeEvidenceEntries(
        state.evidence_ledger,
        result.evidence_entries ?? []
      );
      validateEvidenceReferences(ledger, result.evidence_refs, {
        requireAtLeastOne: requireEvidenceRefs && step.preserves_evidence,
      });

      state.evidence_ledger = ledger;
      for (const dep of result.missing_dependencies) missingToolSet.add(dep);
      state.missing_tools = [...missingToolSet];

      if (step.produces) {
        state.artifacts[step.produces] = result.artifact;
        state.artifact_versions[step.produces] = (state.artifact_versions[step.produces] ?? 0) + 1;
      }

      state.step_history.push({
        step: step.step,
        id: step.id,
        type: step.type,
        skill: step.skill,
        provider_mode: result.provider_mode ?? "unknown",
        status: "completed",
        evidence_refs: result.evidence_refs,
        warnings: [...result.warnings, ...evidenceWarnings],
        missing_dependencies: result.missing_dependencies,
        completed_at: new Date().toISOString(),
      });

      state.current_step_index += 1;
      if (statePath) await saveState(statePath, state);
    } catch (err) {
      state.status = "failed";
      state.missing_tools = [...missingToolSet];
      state.last_error = {
        code: err.code ?? "STEP_EXECUTION_ERROR",
        step_id: step.id,
        message: err.message,
      };
      state.step_history.push({
        step: step.step,
        id: step.id,
        type: step.type,
        skill: step.skill,
        status: "failed",
        error: state.last_error,
        completed_at: new Date().toISOString(),
      });
      if (statePath) await saveState(statePath, state);
      return state;
    }
  }

  state.status = "completed";
  state.missing_tools = [...missingToolSet];
  if (statePath) await saveState(statePath, state);
  return state;
}
