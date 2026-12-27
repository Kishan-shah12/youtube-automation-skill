# Getting Started with CreatorOS

CreatorOS is an open-source, agent-independent toolkit for evidence-based YouTube creator workflows. Instead of maintaining separate prompt libraries for each AI coding agent, CreatorOS stores canonical **Agent Skills** once in [`.agents/skills/`](../.agents/skills/) and documents how to discover or link them across target hosts.

> **Current status:** Early MVP scaffold (`v0.1.0`). Five canonical `SKILL.md` workflows and a skill frontmatter validator are implemented. MCP servers, provider API integrations, and automated workflow orchestration are planned.

## What You Need

- **Operating System:** macOS, Linux, or Windows (see platform notes in [installation.md](installation.md)).
- **Node.js:** `>=20` (required by [`package.json`](../package.json)).
- **npm:** Included with Node.js, used to run validation scripts.
- **Git:** Optional for local inspection; required for contributing or cloning a hosted fork.
- **Python:** Not required for the current scaffold.

No API keys, OAuth tokens, or paid accounts are required to inspect, validate, or run the existing skill instructions manually inside an AI agent.

## 5-Minute Walkthrough

### 1. Check your environment

```bash
node --version   # Expect v20 or newer
npm --version
```

### 2. Inspect the canonical skill library

The five implemented skills live in `.agents/skills/`:

| Skill | Purpose |
|---|---|
| [`youtube-trend-research`](../.agents/skills/youtube-trend-research/SKILL.md) | Research evidence-backed topic hypotheses for a niche, audience, region, language, and timeframe. |
| [`youtube-competitor-analysis`](../.agents/skills/youtube-competitor-analysis/SKILL.md) | Analyze user-supplied channels or videos for public patterns and opportunity gaps without copying. |
| [`youtube-script-storyboard`](../.agents/skills/youtube-script-storyboard/SKILL.md) | Turn an approved topic and evidence pack into an original script, claim ledger, and storyboard. |
| [`youtube-shorts-production`](../.agents/skills/youtube-shorts-production/SKILL.md) | Convert an approved short-form script into an asset manifest, caption spec, and edit decision list. |
| [`youtube-seo-audit`](../.agents/skills/youtube-seo-audit/SKILL.md) | Audit draft titles, descriptions, topic coverage, and thumbnail concepts for clarity and policy safety. |

### 3. Validate the repository

```bash
npm run skills:check
```

`npm test` runs the same command (`node scripts/check-skills.mjs`).

> This check verifies that each skill directory contains a `SKILL.md` with valid YAML frontmatter (`name` and `description`). It does **not** verify video rendering, API connectivity, or cross-agent runtime compatibility.

### 4. Connect your AI agent

- **OpenAI Codex:** Follow [docs/agents/codex.md](agents/codex.md) — uses `.agents/skills/` directly.
- **Google Antigravity:** Follow [docs/agents/antigravity.md](agents/antigravity.md) — uses `.agents/skills/` directly.
- **Claude Code:** Follow [docs/agents/claude-code.md](agents/claude-code.md) — links `.agents/skills/` into `.claude/skills/`.

### 5. Try a first prompt

Use the smoke fixture from [`evals/cases/trend-research-smoke.md`](../evals/cases/trend-research-smoke.md) or ask your agent:

```text
Use the youtube-trend-research skill to propose up to 5 short-form educational
video opportunities about everyday engineering for Hindi-speaking college students
in India over the last 30 days. State clearly if live search tools are unavailable.
```

## Next Steps

- Read [providers.md](providers.md) to configure optional Google Gemini or local Ollama execution (fixture mode requires no keys).
- Read [installation.md](installation.md) for OS-specific setup notes and troubleshooting.
- Explore [architecture.md](architecture.md) to see how skills, playbooks, core schemas, and MCP tools fit together.
- Learn how to author your own skill in [skill-development.md](skill-development.md).
- Review [security.md](security.md) before connecting any future external API or tool.
