# Contributing to CreatorOS

Thanks for helping build an open-source, agent-independent toolkit for YouTube creators.

## Good first contributions

- Improve one skill's instructions or output contract in `.agents/skills/`.
- Add a realistic evaluation fixture under `evals/cases/`.
- Test a documented installation path on OpenAI Codex, Claude Code, or Google Antigravity and record the exact version.
- Help refine proposed MCP tool contracts or provider interfaces in `docs/mcp-tools.md`.
- Improve setup docs, examples, or fix a reproducible bug.

## Adding a new skill (beginner guide)

You do **not** need to modify unrelated code to add a skill:

1. Create `.agents/skills/<skill-name>/SKILL.md` (lowercase kebab-case).
2. Add valid YAML frontmatter (`name` and `description`).
3. Follow the template and global safety rules in [docs/skill-development.md](docs/skill-development.md).
4. Add a smoke evaluation fixture under `evals/cases/`.
5. Run `npm run skills:check` (or `node scripts/check-skills.mjs`).

## Before opening a pull request

1. Open or link an issue describing the change.
2. Keep canonical skill logic in `.agents/skills/`—never maintain manual duplicates.
3. Do not add provider-specific instructions to shared skills unless they are genuinely portable.
4. Add or update tests / evaluation cases where applicable.
5. Never commit API keys, OAuth tokens, `.env` files, private channel data, transcripts, or copyrighted source media.
6. Document external services, costs, quotas, and required credentials.
7. Mark an integration as tested only when you ran the documented test on a named host version and OS.

## Skill contribution checklist

- [ ] `SKILL.md` has valid YAML frontmatter (`name`, `description`).
- [ ] Description states when the skill should and should not trigger.
- [ ] Inputs and assumptions are explicit.
- [ ] Workflow is deterministic where possible.
- [ ] Outputs follow a documented structure.
- [ ] Unverified claims are labelled.
- [ ] Human approval gates are present for consequential actions.
- [ ] At least one evaluation case is included.
- [ ] No scraping or platform-policy circumvention is introduced.

## Pull request expectations

A PR should solve one coherent problem. Include:
- What changed and why.
- How it was tested (exact commands run).
- Agent host, version, and OS if compatibility is claimed.
- Known limitations.
- Sample outputs where useful, with private data removed.

## Labels

`good first issue` · `skill` · `agent-integration` · `MCP` · `documentation` · `evaluation` · `security` · `bug`

See also [docs/contributing.md](docs/contributing.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), and [SECURITY.md](SECURITY.md).
