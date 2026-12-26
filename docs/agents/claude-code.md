# Claude Code Setup Guide

Claude Code looks for project-scoped skills under `.claude/skills/`, while CreatorOS maintains its canonical source of truth in [`.agents/skills/`](../../.agents/skills/).

> **Compatibility status:** Documented integration path. Never maintain manually duplicated copies of `SKILL.md` files—link them safely from `.agents/skills/`.

## Directory Mapping

| Purpose | Path |
|---|---|
| Canonical source (edit here only) | `.agents/skills/` |
| Claude Code discovery path | `.claude/skills/` |

## Option A: Symlink (Recommended on macOS / Linux / WSL)

Create a relative symlink from the repository root so both paths point to the exact same files:

```bash
mkdir -p .claude
ln -s ../.agents/skills .claude/skills
```

To verify the link without modifying any skill:

```bash
ls -la .claude/skills
```

To remove the symlink later without deleting the canonical skills:

```bash
rm .claude/skills
```

> **Safety check:** If `.claude/skills` already exists on your machine, inspect it first (`ls -la .claude/skills`) before running `ln -s` so you do not overwrite unrelated user skills.

## Option B: Individual Skill Links

If you already have custom skills inside `.claude/skills/`, link only the CreatorOS skills you want:

```bash
mkdir -p .claude/skills
ln -s ../../.agents/skills/youtube-trend-research .claude/skills/youtube-trend-research
ln -s ../../.agents/skills/youtube-competitor-analysis .claude/skills/youtube-competitor-analysis
ln -s ../../.agents/skills/youtube-script-storyboard .claude/skills/youtube-script-storyboard
ln -s ../../.agents/skills/youtube-shorts-production .claude/skills/youtube-shorts-production
ln -s ../../.agents/skills/youtube-seo-audit .claude/skills/youtube-seo-audit
```

## Windows Notes

- On **WSL** (recommended), use the same `ln -s` commands above.
- On **native PowerShell**, directory symlinks typically require Developer Mode or Administrator privileges:
  ```powershell
  New-Item -ItemType Directory -Force -Path .claude | Out-Null
  New-Item -ItemType SymbolicLink -Path .claude\skills -Target .agents\skills
  ```
- If symlinks are unavailable in your environment, prefer tracking updates via Git rather than hand-editing a copy.

## Planned Automated Installer

A dedicated zero-dependency CLI installer (supporting `install`, `update`, `status`, `uninstall`, collision checks, and checksum manifests) is planned on the [roadmap](../../README.md#roadmap). It is **not** shipped yet, so use the safe manual commands above for now.

## Smoke Test Prompt

After linking `.claude/skills/`, launch Claude Code from the repository root and run:

```text
List the available CreatorOS skills in .claude/skills/.
Then use youtube-seo-audit to review this draft Short title and description:
Title: "Why Bridges Have Metal Gaps"
Description: "Quick explainer on thermal expansion in bridges for students."
```

Record your Claude Code version, OS, date, and findings if you share feedback with the project.

## Project-Scoped MCP Server Configuration (`.mcp.json`)

Create a project-level `.mcp.json` at the repository root (do not modify global Claude Code config without explicit intent):

```json
{
  "mcpServers": {
    "creatoros": {
      "command": "node",
      "args": ["packages/mcp-server/src/stdio.mjs"]
    }
  }
}
```

> **Compatibility status:** **NOT TESTED** in Claude Code (`claude` CLI is not installed in the verification environment). Human approval actions remain local-CLI-only; see [docs/mcp-server.md](../mcp-server.md).
