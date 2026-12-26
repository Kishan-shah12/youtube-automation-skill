# SEO & Discoverability Strategy

This document captures how CreatorOS approaches technical discoverability for both its **GitHub repository** and a future **documentation website**—without keyword stuffing, misleading claims, or fabricated ranking guarantees.

> **Important:** Good documentation structure and topic clarity improve discoverability for developers searching for relevant tools, but CreatorOS never promises specific search rankings, Google position #1, or viral traffic.

## Target Topic Areas

CreatorOS naturally covers the following developer and creator topics:

- Open-source YouTube automation skills for AI agents
- YouTube AI agent skills
- YouTube MCP server (proposed read-only contracts)
- Claude Code YouTube skills
- Codex YouTube automation
- Antigravity YouTube skills
- AI YouTube Shorts workflows
- Cross-agent creator automation

## Principles

1. **Clarity over keyword stuffing:** Use plain, accurate headings and descriptions that explain what each skill and document actually does.
2. **Evidence-backed claims:** Distinguish implemented features (5 canonical skills, frontmatter validator, docs) from planned features (MCP server, core schemas, automated workflows).
3. **Structured internal linking:** Connect the README, getting-started guide, agent guides, skill development docs, and MCP contracts with clean relative Markdown links.
4. **Original visual assets:** Include repository-hosted hero artwork (`assets/creatoros-hero.png`) and an architecture SVG (`assets/creatoros-architecture.svg`) with descriptive `alt` text.
5. **Reproducible examples:** Provide realistic end-to-end creator playbooks showing inputs, skills, outputs, dependencies, and human review gates.
6. **Consistent terminology:** Always use the same names for *Agent Skills*, *Creator Playbooks*, *Core Engine*, *MCP Tools*, and *Providers*.

## Preparation for a Future Documentation Site

The `docs/` directory is intentionally structured to map cleanly onto a future static docs site (e.g., VitePress, Starlight, or Docusaurus) with minimal migration:

- Flat top-level guides (`getting-started.md`, `installation.md`, `architecture.md`, `skill-development.md`, `mcp-tools.md`, `evaluation.md`, `security.md`, `contributing.md`).
- Nested agent guides (`docs/agents/codex.md`, `docs/agents/claude-code.md`, `docs/agents/antigravity.md`).
- Relative links that work identically on GitHub and static site generators.
- Clean Markdown without proprietary HTML widgets that break portability.

## Metadata Hygiene for Repository Releases

When publishing the repository on GitHub (not performed automatically), recommended GitHub metadata includes:
- **Description:** *One Creator Brain. Every AI Agent. Open-source YouTube creator skills, workflows, and MCP architecture.*
- **Topics:** `youtube`, `ai-agents`, `agent-skills`, `mcp`, `model-context-protocol`, `claude-code`, `codex`, `antigravity`, `creator-tools`, `open-source`.
