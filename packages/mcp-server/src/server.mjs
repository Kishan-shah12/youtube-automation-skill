import { realpath, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod";
import { createFixtureAdapter } from "../../core/src/adapters/fixture-adapter.mjs";
import { containsSecretPattern, validateEvidenceEntry } from "../../core/src/evidence.mjs";
import {
  createInitialState,
  loadAndValidatePlaybook,
  loadState,
  runWorkflow,
  withStateLock,
} from "../../core/src/workflow-engine.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_REPO_ROOT = path.resolve(__dirname, "../../..");

export const SERVER_INFO = {
  name: "creatoros-mcp-server",
  version: "0.1.0",
};

function okResult(payload) {
  return {
    content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
  };
}

function errorResult(code, message, details = null) {
  const safeMessage = containsSecretPattern(message)
    ? "Operation failed (sensitive details redacted)."
    : String(message);
  const body = { status: "error", error: { code, message: safeMessage } };
  if (details && !containsSecretPattern(details)) {
    body.error.details = details;
  }
  return {
    isError: true,
    content: [{ type: "text", text: JSON.stringify(body, null, 2) }],
  };
}

function ensureInsideBase(baseReal, targetPath, label) {
  const normalizedBase = baseReal.endsWith(path.sep) ? baseReal : baseReal + path.sep;
  if (targetPath !== baseReal && !targetPath.startsWith(normalizedBase)) {
    const err = new Error(`Access denied: ${label} resolves outside allowed directory.`);
    err.code = "PATH_TRAVERSAL_BLOCKED";
    throw err;
  }
}

async function resolveSafeSkillFile(skillsRoot, skillName) {
  if (!/^[a-z0-9][a-z0-9_-]*$/i.test(skillName)) {
    const err = new Error(`Invalid skill name '${skillName}'. Use only letters, digits, hyphens, and underscores.`);
    err.code = "INVALID_SKILL_NAME";
    throw err;
  }
  const baseReal = await realpath(skillsRoot);
  const candidate = path.resolve(baseReal, skillName, "SKILL.md");
  ensureInsideBase(baseReal, candidate, "skill path");
  let resolved;
  try {
    resolved = await realpath(candidate);
  } catch {
    const err = new Error(`Skill '${skillName}' not found in canonical skills directory.`);
    err.code = "SKILL_NOT_FOUND";
    throw err;
  }
  ensureInsideBase(baseReal, resolved, "skill symlink target");
  return resolved;
}

async function resolveSafeRepoFile(repoRoot, relativePath, label) {
  if (path.isAbsolute(relativePath)) {
    const err = new Error(`Absolute paths are not allowed for ${label}. Use a path relative to the repository root.`);
    err.code = "PATH_TRAVERSAL_BLOCKED";
    throw err;
  }
  const baseReal = await realpath(repoRoot);
  const candidate = path.resolve(baseReal, relativePath);
  ensureInsideBase(baseReal, candidate, label);
  return { baseReal, candidate };
}

function parseFrontmatter(content) {
  if (!content.startsWith("---\n")) return {};
  const end = content.indexOf("\n---\n", 4);
  if (end < 0) return {};
  const block = content.slice(4, end);
  const nameMatch = block.match(/^name:\s*(.+)$/m);
  const descMatch = block.match(/^description:\s*(.+)$/m);
  return {
    name: nameMatch ? nameMatch[1].trim() : null,
    description: descMatch ? descMatch[1].trim() : null,
  };
}

function sanitizeStateId(stateId) {
  if (!/^[a-z0-9][a-z0-9_-]{0,63}$/i.test(stateId)) {
    const err = new Error("Invalid state_id. Use 1-64 characters: letters, digits, hyphens, or underscores.");
    err.code = "INVALID_STATE_ID";
    throw err;
  }
  return stateId;
}

export function createCreatorOsMcpServer({
  repoRoot = DEFAULT_REPO_ROOT,
  skillsRoot = path.join(repoRoot, ".agents", "skills"),
  stateDir = path.join(repoRoot, ".tmp", "mcp-workflows"),
  adapterFactory = createFixtureAdapter,
} = {}) {
  const server = new McpServer(SERVER_INFO);

  // 1. creatoros_list_skills
  server.registerTool(
    "creatoros_list_skills",
    {
      description: "List canonical CreatorOS Agent Skills in .agents/skills/ with their YAML frontmatter metadata.",
      inputSchema: z.object({}),
    },
    async () => {
      try {
        const entries = await readdir(skillsRoot, { withFileTypes: true });
        const skills = [];
        for (const entry of entries.filter((e) => e.isDirectory()).sort((a, b) => a.name.localeCompare(b.name))) {
          const skillFile = await resolveSafeSkillFile(skillsRoot, entry.name);
          const content = await readFile(skillFile, "utf8");
          const meta = parseFrontmatter(content);
          skills.push({
            id: entry.name,
            name: meta.name ?? entry.name,
            description: meta.description ?? "",
            path: `.agents/skills/${entry.name}/SKILL.md`,
          });
        }
        return okResult({
          status: "ok",
          source_dir: ".agents/skills/",
          count: skills.length,
          skills,
        });
      } catch (err) {
        return errorResult(err.code ?? "LIST_SKILLS_ERROR", err.message);
      }
    }
  );

  // 2. creatoros_read_skill
  server.registerTool(
    "creatoros_read_skill",
    {
      description: "Read a single canonical CreatorOS SKILL.md strictly inside .agents/skills/. Blocks path traversal and arbitrary file reads.",
      inputSchema: z.object({
        skill: z.string().min(1).describe("Canonical skill folder name (e.g. youtube-trend-research)"),
      }),
    },
    async ({ skill }) => {
      try {
        const skillFile = await resolveSafeSkillFile(skillsRoot, skill);
        const content = await readFile(skillFile, "utf8");
        const meta = parseFrontmatter(content);
        return okResult({
          status: "ok",
          skill,
          name: meta.name ?? skill,
          description: meta.description ?? "",
          path: `.agents/skills/${skill}/SKILL.md`,
          content,
        });
      } catch (err) {
        return errorResult(err.code ?? "READ_SKILL_ERROR", err.message);
      }
    }
  );

  // 3. creatoros_validate_playbook
  server.registerTool(
    "creatoros_validate_playbook",
    {
      description: "Validate a CreatorOS playbook.json file using the core workflow engine validator.",
      inputSchema: z.object({
        playbook_path: z
          .string()
          .min(1)
          .default("playbooks/topic-to-youtube-short/playbook.json")
          .describe("Path to playbook.json relative to the repository root"),
      }),
    },
    async ({ playbook_path }) => {
      try {
        const { candidate } = await resolveSafeRepoFile(repoRoot, playbook_path, "playbook_path");
        const playbook = await loadAndValidatePlaybook(candidate, { skillsRoot });
        return okResult({
          status: "ok",
          valid: true,
          playbook_id: playbook.id,
          version: playbook.version,
          playbook_status: playbook.status,
          draft_only: playbook.draft_only,
          auto_publish: playbook.auto_publish,
          step_count: playbook.steps.length,
          human_gates: playbook.steps.filter((s) => s.type === "human_gate").map((s) => s.id),
        });
      } catch (err) {
        return errorResult(err.code ?? "PLAYBOOK_VALIDATION_ERROR", err.message);
      }
    }
  );

  // 4. creatoros_workflow_start
  server.registerTool(
    "creatoros_workflow_start",
    {
      description:
        "Start a CreatorOS playbook workflow run. Uses the offline fixture adapter explicitly (no live AI/API research). Pauses at human approval gates.",
      inputSchema: z.object({
        state_id: z.string().min(1).describe("Unique workflow run identifier (alphanumeric, -, _)"),
        playbook_path: z
          .string()
          .min(1)
          .default("playbooks/topic-to-youtube-short/playbook.json")
          .describe("Relative path to playbook.json inside the repository"),
        user_input: z.object({
          niche: z.string().min(1),
          target_audience: z.string().min(1),
          region: z.string().min(1).default("India"),
          language: z.string().min(1).default("Hinglish"),
          timeframe: z.string().min(1).default("Last 30 days"),
          target_duration_seconds: z.number().int().positive().max(3600).default(45),
        }),
        available_tools: z.array(z.string()).default([]),
      }),
    },
    async ({ state_id, playbook_path, user_input, available_tools }) => {
      try {
        const safeId = sanitizeStateId(state_id);
        const { candidate } = await resolveSafeRepoFile(repoRoot, playbook_path, "playbook_path");
        const playbook = await loadAndValidatePlaybook(candidate, { skillsRoot });
        const adapter = adapterFactory();
        if (!adapter || typeof adapter.executeStep !== "function") {
          return errorResult("PROVIDER_UNAVAILABLE", "Configured workflow adapter is unavailable.");
        }
        const statePath = path.join(stateDir, `${safeId}.state.json`);
        const updated = await withStateLock(statePath, async () => {
          const state = createInitialState(playbook, {
            userInput: user_input,
            creatorProfile: { mode: "draft_only" },
            availableTools: available_tools,
          });
          return runWorkflow({ playbook, state, adapter, statePath });
        });
        return okResult({
          status: "ok",
          state_id: safeId,
          workflow_status: updated.status,
          current_step_index: updated.current_step_index,
          provider_mode: adapter.mode ?? "unknown",
          is_live_data: adapter.mode === "live_provider",
          notice:
            adapter.mode === "fixture"
              ? "Offline fixture adapter used. Output is deterministic mock data, NOT live research or real AI-generated content."
              : "Executed with configured provider adapter.",
          missing_tools: updated.missing_tools,
          evidence_count: updated.evidence_ledger.length,
          human_approvals: updated.human_approvals,
          last_error: updated.last_error,
          approval_note: "Human approval decisions are intentionally disabled via MCP. Use the local CLI (packages/core/src/cli.mjs).",
        });
      } catch (err) {
        return errorResult(err.code ?? "WORKFLOW_START_ERROR", err.message);
      }
    }
  );

  // 5. creatoros_workflow_status
  server.registerTool(
    "creatoros_workflow_status",
    {
      description: "Inspect the persisted status, missing tools, evidence count, and approval gates of a CreatorOS workflow run.",
      inputSchema: z.object({
        state_id: z.string().min(1).describe("Workflow run identifier created by creatoros_workflow_start"),
      }),
    },
    async ({ state_id }) => {
      try {
        const safeId = sanitizeStateId(state_id);
        const statePath = path.join(stateDir, `${safeId}.state.json`);
        const state = await loadState(statePath);
        const modes = [...new Set((state.step_history ?? []).map((h) => h.provider_mode).filter(Boolean))];
        return okResult({
          status: "ok",
          state_id: safeId,
          playbook_id: state.playbook_id,
          workflow_status: state.status,
          current_step_index: state.current_step_index,
          draft_only: state.draft_only,
          auto_publish: state.auto_publish,
          provider_modes: modes,
          is_live_data: modes.includes("live_provider"),
          missing_tools: state.missing_tools,
          evidence_count: state.evidence_ledger.length,
          human_approvals: state.human_approvals,
          last_error: state.last_error,
        });
      } catch (err) {
        if (err.code === "ENOENT") {
          return errorResult("STATE_NOT_FOUND", `Workflow state '${state_id}' was not found.`);
        }
        return errorResult(err.code ?? "WORKFLOW_STATUS_ERROR", err.message);
      }
    }
  );

  // 6. creatoros_workflow_resume
  server.registerTool(
    "creatoros_workflow_resume",
    {
      description:
        "Resume a persisted CreatorOS workflow run. Cannot bypass pending, rejected, or invalidated human approval gates.",
      inputSchema: z.object({
        state_id: z.string().min(1).describe("Workflow run identifier"),
        playbook_path: z
          .string()
          .min(1)
          .default("playbooks/topic-to-youtube-short/playbook.json")
          .describe("Relative path to playbook.json inside the repository"),
      }),
    },
    async ({ state_id, playbook_path }) => {
      try {
        const safeId = sanitizeStateId(state_id);
        const statePath = path.join(stateDir, `${safeId}.state.json`);
        const { candidate } = await resolveSafeRepoFile(repoRoot, playbook_path, "playbook_path");
        const playbook = await loadAndValidatePlaybook(candidate, { skillsRoot });
        const adapter = adapterFactory();
        if (!adapter || typeof adapter.executeStep !== "function") {
          return errorResult("PROVIDER_UNAVAILABLE", "Configured workflow adapter is unavailable.");
        }
        const updated = await withStateLock(statePath, async () => {
          const state = await loadState(statePath);
          return runWorkflow({ playbook, state, adapter, statePath });
        });
        return okResult({
          status: "ok",
          state_id: safeId,
          workflow_status: updated.status,
          current_step_index: updated.current_step_index,
          provider_mode: adapter.mode ?? "unknown",
          is_live_data: adapter.mode === "live_provider",
          notice:
            adapter.mode === "fixture"
              ? "Offline fixture adapter used. Output is deterministic mock data, NOT live research or real AI-generated content."
              : "Executed with configured provider adapter.",
          missing_tools: updated.missing_tools,
          evidence_count: updated.evidence_ledger.length,
          human_approvals: updated.human_approvals,
          last_error: updated.last_error,
          approval_note: "Approvals cannot be granted via MCP. Use packages/core/src/cli.mjs locally.",
        });
      } catch (err) {
        if (err.code === "ENOENT") {
          return errorResult("STATE_NOT_FOUND", `Workflow state '${state_id}' was not found.`);
        }
        return errorResult(err.code ?? "WORKFLOW_RESUME_ERROR", err.message);
      }
    }
  );

  // 7. creatoros_evidence_validate
  server.registerTool(
    "creatoros_evidence_validate",
    {
      description: "Validate one or more Evidence Ledger entries using the CreatorOS core evidence validator.",
      inputSchema: z.object({
        entries: z.array(z.record(z.string(), z.unknown())).min(1).describe("Array of evidence entries to validate"),
      }),
    },
    async ({ entries }) => {
      try {
        const results = entries.map((entry, index) => {
          const check = validateEvidenceEntry(entry);
          return {
            index,
            claim_id: typeof entry.claim_id === "string" ? entry.claim_id : null,
            valid: check.valid,
            errors: check.errors,
            warnings: check.warnings,
          };
        });
        const allValid = results.every((r) => r.valid);
        return okResult({
          status: "ok",
          all_valid: allValid,
          total: results.length,
          invalid_count: results.filter((r) => !r.valid).length,
          results,
        });
      } catch (err) {
        return errorResult(err.code ?? "EVIDENCE_VALIDATION_ERROR", err.message);
      }
    }
  );

  return server;
}
