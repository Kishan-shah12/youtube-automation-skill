# Google Antigravity Setup Guide

CreatorOS stores its canonical Agent Skills in [`.agents/skills/`](../../.agents/skills/), which aligns with the repository skill directory documented for Google Antigravity.

> **Compatibility status:** Documented integration path. Record your exact Antigravity version and test date before treating any skill as certified.

## Directory Layout

Antigravity discovers workspace-scoped skills from:

```text
.agents/skills/<skill-name>/SKILL.md
```

No copying or symlinking is required—open the CreatorOS repository root directly as your workspace.

## Setup Steps

1. Open `/path/to/creatoros` as a workspace in Google Antigravity.
2. Confirm the skill files pass frontmatter validation:
   ```bash
   npm run skills:check
   ```
3. Verify the five canonical CreatorOS skills are visible in your workspace skill list:
   - `youtube-trend-research`
   - `youtube-competitor-analysis`
   - `youtube-script-storyboard`
   - `youtube-shorts-production`
   - `youtube-seo-audit`

## Smoke Test Prompt

Ask Antigravity to run a draft-only workflow check:

```text
Use the youtube-shorts-production skill to create a production plan for a 30-second
vertical (9:16) educational Short about how microwave ovens heat food.
Assume no image/video/voice generation tools are connected and list every tool dependency clearly.
```

Verify that the output:
- Does **not** claim to have rendered a video file.
- Explicitly marks unknown asset rights and unavailable tools.
- Produces a clear asset checklist, caption specification, and edit decision list.

## Recording Your Test

When contributing a compatibility report, include:
- Antigravity app/CLI version
- Operating system
- Date tested
- Discovery result for each of the 5 skills
- Known limitations or friction points

See [docs/evaluation.md](../evaluation.md) for the reproducibility record format.

## Local Workspace MCP Configuration (`.agents/mcp_config.json`)

To attach the local CreatorOS stdio MCP server inside an Antigravity workspace without modifying global configuration, place the following in `.agents/mcp_config.json`:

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

> **Compatibility status:** Skill discovery (5/5 skills) was observed inside Antigravity. **MCP host connection inside Antigravity is NOT YET VERIFIED** in a live reloaded session; the server itself passes 11/11 tests via `InMemoryTransport` and `StdioClientTransport`. See [docs/mcp-server.md](../mcp-server.md).
