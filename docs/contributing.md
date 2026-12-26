# Contributing to CreatorOS

Thank you for helping build an open-source, cross-agent toolkit for YouTube creators. This page mirrors and expands the contributor guidelines in [`CONTRIBUTING.md`](../CONTRIBUTING.md).

## Ways to Contribute

| Area | Good Starting Tasks |
|---|---|
| **Skills** | Improve instructions, output contracts, or edge cases in `.agents/skills/`. |
| **Evaluations** | Add smoke fixtures and rubrics under `evals/cases/`. |
| **Agent Integrations** | Test installation and discovery on OpenAI Codex, Claude Code, or Google Antigravity and report exact versions. |
| **MCP Tools** | Help design or implement read-only provider interfaces following [mcp-tools.md](mcp-tools.md). |
| **Documentation** | Fix broken links, clarify setup friction, or add realistic example workflows. |

## Adding a Skill in 5 Minutes

You do **not** need to modify unrelated parts of the repository to add a new skill:

1. Create `.agents/skills/<skill-name>/SKILL.md` (lowercase kebab-case).
2. Add valid YAML frontmatter with `name` and `description`.
3. Follow the template and safety rules in [skill-development.md](skill-development.md).
4. Add a matching evaluation fixture under `evals/cases/`.
5. Run `npm run skills:check` (or `node scripts/check-skills.mjs`).

## Issue Labels

We organize contributions using these categories:

- `good first issue` — Small, well-scoped tasks ideal for first-time contributors.
- `skill` — New or improved canonical skills in `.agents/skills/`.
- `agent-integration` — Host setup, discovery testing, and adapter work.
- `MCP` — Model Context Protocol tool contracts, server, and provider adapters.
- `documentation` — Guides, examples, README, and link fixes.
- `evaluation` — Fixtures, rubrics, and smoke-test records.
- `security` — Threat modeling, prompt-injection hardening, and policy safeguards.
- `bug` — Reproducible defects in scripts, docs, or skill instructions.

## Before Opening a Pull Request

1. Keep one coherent change per PR.
2. Keep canonical skill logic inside `.agents/skills/` (never duplicate manually).
3. Run `npm test` and verify every link or image you added.
4. Record the agent host, version, and OS if you claim compatibility.
5. Never commit credentials, private channel data, or copyrighted media.
6. Use the [Pull Request template](../.github/PULL_REQUEST_TEMPLATE.md).

See also [`CODE_OF_CONDUCT.md`](../CODE_OF_CONDUCT.md) and [`SECURITY.md`](../SECURITY.md).
