# OpenAI Codex Setup Guide

CreatorOS keeps its canonical Agent Skills in [`.agents/skills/`](../../.agents/skills/), which matches the repository skill directory documented for OpenAI Codex.

> **Compatibility status:** Documented integration path. Not yet certified with a recorded Codex version smoke test in this repository.

## Directory Layout

Codex discovers repository-scoped skills from:

```text
.agents/skills/<skill-name>/SKILL.md
```

No copying or symlinking is required—use `.agents/skills/` directly as the single source of truth.

## Setup Steps

1. Clone or open the CreatorOS repository root (see [docs/installation.md](../installation.md)).
2. Verify all skill files are valid:
   ```bash
   npm run skills:check
   ```
3. Launch OpenAI Codex from the repository root so it can discover `.agents/skills/`.
4. Confirm the five canonical skills are recognized:
   - `youtube-trend-research`
   - `youtube-competitor-analysis`
   - `youtube-script-storyboard`
   - `youtube-shorts-production`
   - `youtube-seo-audit`

## Smoke Test Prompt

Try invoking a skill explicitly with offline-safe constraints:

```text
Using the youtube-script-storyboard skill, draft a 45-second YouTube Short script
and storyboard explaining why bridges have expansion joints, for engineering students.
Mark any factual claim that lacks a verified source as unverified.
```

## Recording Your Test

If you test CreatorOS in OpenAI Codex, consider opening an issue or PR recording:
- Codex version
- Operating system (macOS / Linux / Windows)
- Date tested
- Whether all 5 skills were discovered
- Any formatting or workflow issues observed

See [docs/evaluation.md](../evaluation.md) for the full reproducibility record format.

## Project-Scoped MCP Server Configuration

Codex only loads project-local `.codex/config.toml` files for **trusted projects**. Copy [`.codex/config.example.toml`](../../.codex/config.example.toml) to `.codex/config.toml` (gitignored so personal absolute paths are not committed):

```toml
[projects."/absolute/path/to/creatoros"]
trust_level = "trusted"

[mcp_servers.creatoros]
command = "node"
args = ["packages/mcp-server/src/stdio.mjs"]
```

> **Compatibility status:** **NOT TESTED** in OpenAI Codex (`codex` CLI is not installed in the verification environment). Validate server startup directly with `node --test packages/mcp-server/tests/mcp-server.test.mjs`.
