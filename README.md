<div align="center">

# CreatorOS

### One Creator Brain. Every AI Agent.

The open-source ecosystem for YouTube creator skills, connected AI workflows, and cross-agent intelligence.

Reusable Skills · Connected Workflows · MCP Integrations · Cross-Agent Compatibility

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js >= 20](https://img.shields.io/badge/Node.js-%3E%3D20-339933.svg)](package.json)
[![Skills: 5 Implemented](https://img.shields.io/badge/Skills-5%20implemented-14b8a6.svg)](#skill-library)
[![Tests: 71 Passing](https://img.shields.io/badge/Tests-71%20passing-10b981.svg)](evals/runs/phase-7.5-security-audit.md)
[![Status: Local Beta (Draft-Only)](https://img.shields.io/badge/Status-local%20beta%20(draft--only)-6366f1.svg)](#roadmap)

[Getting Started](#quick-start) · [Skill Library](#skill-library) · [Documentation](#documentation) · [Contributing](#contributing)

</div>

<br />

<p align="center">
  <img src="assets/creatoros-hero.png" alt="CreatorOS ecosystem illustration showing a central universal creator core connected to AI Agents, Research, Script and Storyboard, Video Production, SEO and Growth, Analytics, MCP Tools, and Workflows" width="100%" />
</p>

> **Release status (`v0.1.0-beta`):** **Draft-only, local open-source beta with human review.** CreatorOS includes 5 canonical Agent Skills, a zero-dependency workflow engine, a local stdio MCP server (7 `snake_case` tools, **live verified in Google Antigravity**), optional Gemini/Ollama/Tavily/YouTube provider adapters, and **71/71 passing automated tests**. It is **not** an autonomous publishing platform or a multi-tenant hosted service.

---

## What is CreatorOS?

**CreatorOS** is an open-source, provider-independent toolkit of **YouTube AI agent skills** designed to run across multiple AI coding and workflow agents from a single canonical library (`.agents/skills/`).

Instead of rewriting YouTube research, scripting, Shorts production, and SEO prompts separately for every assistant, creators and developers share one structured, version-controlled set of reusable skills paired with planned **Model Context Protocol (MCP)** tool contracts and evaluation fixtures.

---

## Why CreatorOS?

YouTube workflows built inside AI agents frequently suffer from the same problems:

- **Fragmented prompt libraries:** Workflows get duplicated and drift across OpenAI Codex, Claude Code, and Google Antigravity.
- **Unverified claims:** Agents invent search volume, view counts, trend velocity, or competitor analytics without provenance.
- **Unsafe automation:** Scripts silently assume write access, scraping, or copyrighted asset reuse.
- **Vendor lock-in:** Creator pipelines break whenever a model or API provider changes.

CreatorOS addresses these with a **single canonical skill source**, explicit **evidence and uncertainty rules**, **human approval gates**, and **provider-independent architecture**.

---

## What makes CreatorOS different?

| Principle | CreatorOS Approach |
|---|---|
| **Cross-agent creator automation** | One canonical `.agents/skills/` library—no manually maintained duplicate copies. |
| **Evidence before claims** | Research skills require dated sources, confidence levels, counter-evidence, and explicit gaps. |
| **Draft-only by default** | No scraping, fake engagement, quota bypass, or unapproved channel write actions. |
| **Skills ≠ MCP tools** | Skills define *how* to execute a workflow; planned MCP tools provide *controlled access* to external APIs. |
| **Honest compatibility** | Agent integrations are documented as *planned* until verified with a recorded host version and date. |

---

## Core capabilities

In the current scaffold:

- **5 canonical Agent Skills** (`SKILL.md` files with YAML frontmatter, inputs, deterministic workflows, output contracts, and global safety rules).
- **Frontmatter validation** (`npm run skills:check` / `npm test`) via zero-dependency Node.js tooling.
- **Evaluation foundation** (`evals/`) with scoring dimensions, hard-failure rules, and a trend-research smoke fixture.
- **Agent setup guides** for OpenAI Codex, Claude Code, and Google Antigravity.
- **Architecture & MCP contracts** defining future read-only tools, evidence schemas, and security boundaries.

Not yet implemented in this scaffold:

- Live YouTube Data API calls, OAuth flows, or video uploading.
- Working MCP server runtime (`packages/mcp-server/`).
- Automated multi-skill orchestration engine or video rendering pipeline.
- Automated cross-agent compatibility certification.

---

## Skill Library

CreatorOS organizes creator workflows into **six studios**. Only the **5 implemented skills** currently exist in [`.agents/skills/`](.agents/skills/); all other items are **planned** or **experimental** ideas for future contributors.

Legend: **Implemented** (exists in `.agents/skills/` and passes `skills:check`) · **Planned** (roadmap item, not yet authored) · **Experimental** (exploratory concept)

### Creator Intelligence

| Skill / Capability | Status | Location / Notes |
|---|---|---|
| **YouTube trend research** | **Implemented** | [`youtube-trend-research`](.agents/skills/youtube-trend-research/SKILL.md) — evidence-backed topic hypotheses with counter-evidence and gaps. |
| **Competitor analysis** | **Implemented** | [`youtube-competitor-analysis`](.agents/skills/youtube-competitor-analysis/SKILL.md) — public patterns and opportunity gaps without copying or inventing private metrics. |
| Niche discovery | Planned | Structured niche evaluation and saturation notes. |
| Audience question mining | Planned | Cluster permitted or user-supplied comments and questions. |
| Channel audits | Planned | High-level positioning, format, and packaging review. |

### Creative Studio

| Skill / Capability | Status | Location / Notes |
|---|---|---|
| **Script & storyboard** | **Implemented** | [`youtube-script-storyboard`](.agents/skills/youtube-script-storyboard/SKILL.md) — original narration, timestamped storyboard, and claim ledger. |
| Hook generation | Planned | Dedicated multi-angle opening hook lab. |
| Storyboarding | Planned | Standalone visual pacing and B-roll planner (currently bundled in `youtube-script-storyboard`). |
| Storytelling | Planned | Narrative arc frameworks for documentaries, explainers, and essays. |
| Localization | Experimental | Cultural adaptation and bilingual/Hinglish script drafting. |

### Production Studio

| Skill / Capability | Status | Location / Notes |
|---|---|---|
| **YouTube Shorts production** | **Implemented** | [`youtube-shorts-production`](.agents/skills/youtube-shorts-production/SKILL.md) — asset manifest, narration segments, caption spec, and EDL. |
| Long-form production | Planned | Chaptered production checklist and B-roll schedule for 8–20+ minute videos. |
| Captions | Planned | Dedicated SRT/VTT formatting and safe-area QA. |
| Voiceovers | Planned | Provider-independent voiceover prep and pacing notes. |
| Thumbnail briefs | Planned | Visual concept briefs focused on legibility and truthful framing. |
| Asset rights auditing | Planned | Dedicated license, attribution, and permission manifest checks. |

### Growth Studio

| Skill / Capability | Status | Location / Notes |
|---|---|---|
| **YouTube SEO audit** | **Implemented** | [`youtube-seo-audit`](.agents/skills/youtube-seo-audit/SKILL.md) — title, description, topic coverage, and thumbnail concept review. |
| Title optimization | Planned | Standalone truthful title comparison workflow. |
| Description optimization | Planned | Structured chapters, context, and disclosure drafting. |
| Content calendars | Planned | Realistic publishing cadence and topic batching. |
| Content repurposing | Planned | Turn approved long-form scripts into Shorts concepts and community posts. |

### Analytics Studio

| Skill / Capability | Status | Location / Notes |
|---|---|---|
| Performance analysis | Planned | Review user-supplied YouTube Studio CSV exports. |
| Audience retention analysis | Planned | Spot drop-off hypotheses from supplied retention curves. |
| Content experiments | Planned | Hypothesis tracking for title/format tests. |
| Next-video recommendations | Planned | Evidence-backed follow-up planning from observed metrics. |

### Creator Business Studio

| Skill / Capability | Status | Location / Notes |
|---|---|---|
| Sponsor research | Planned | Evaluate brand fit and disclosure requirements. |
| Monetization planning | Planned | Map audience problems to ethical revenue streams. |
| Brand partnership research | Experimental | Pitch-brief drafting based on verified channel positioning. |

---

## CreatorOS Playbooks

Playbooks describe how creators chain multiple skills together with explicit human review gates. **Today, you run these sequences manually step-by-step inside your AI agent**—no automated workflow runner exists yet.

| Playbook | Skill Sequence | Primary Output |
|---|---|---|
| **Topic to YouTube Short** | Trend Research → Competitor Analysis → Script & Storyboard → Shorts Production → SEO Audit | Draft vertical Short production pack + metadata review |
| **Evidence-Based Educational Video** | Research → Evidence Ledger → Script → Fact Check → Storyboard | Source-mapped educational script ready for human verification |
| **Channel Opportunity Review** | Competitor Analysis → Audience Gaps → Topic Opportunities → Content Plan | Differentiated, non-copying topic roadmap |

See [Examples and Use Cases](#examples-and-use-cases) below for full inputs, dependencies, and approval points.

---

## Architecture

CreatorOS separates portable agent instructions from future runtime schemas, MCP servers, and external API providers.

<p align="center">
  <img src="assets/creatoros-architecture.svg" alt="CreatorOS layered architecture diagram showing AI Agents flowing into implemented Agent Skills, planned Creator Playbooks, planned Core Engine, planned MCP Tools, and planned External Providers" width="100%" />
</p>

```text
AI Agents → Agent Skills → Creator Playbooks → Core Engine → MCP Tools → Providers
```

- **Implemented:** `Agent Skills` (`.agents/skills/`) and validation tooling (`scripts/check-skills.mjs`).
- **Planned:** `Core Engine` (`packages/core/`), `MCP Tools` (`packages/mcp-server/`), `Installer` (`packages/installer/`), and provider adapters.

Read the full design in [docs/architecture.md](docs/architecture.md).

---

## Agent compatibility matrix

| Agent Host | Skill Discovery Path | Setup Guide | Current Status |
|---|---|---|---|
| **Google Antigravity** | `.agents/skills/` + `.agents/mcp_config.json` | [docs/agents/antigravity.md](docs/agents/antigravity.md) | **LIVE VERIFIED** — 5/5 skills discovered, **7/7 MCP tools** executed (`2026-12-27`) |
| **OpenAI Codex** | `.agents/skills/` + `.codex/config.toml` | [docs/agents/codex.md](docs/agents/codex.md) | **DOCUMENTED / NOT TESTED** |
| **Claude Code** | `.claude/skills/` + `.mcp.json` | [docs/agents/claude-code.md](docs/agents/claude-code.md) | **DOCUMENTED / NOT TESTED** |

> This matrix reflects documented integration paths, **not** a compatibility certification. Help verify your host version by opening a compatibility report—see [docs/evaluation.md](docs/evaluation.md).

---

## MCP architecture and tools

CreatorOS ships a local **stdio MCP server** (`@creatoros/mcp-server` using `@modelcontextprotocol/server` `2.6.0`) in [`packages/mcp-server/`](packages/mcp-server/) alongside the zero-dependency workflow engine in [`packages/core/`](packages/core/).

- **Implemented & Tested (7 tools):** `creatoros_list_skills`, `creatoros_read_skill`, `creatoros_validate_playbook`, `creatoros_workflow_start`, `creatoros_workflow_status`, `creatoros_workflow_resume`, and `creatoros_evidence_validate`.
- **Approval security:** Approval/rejection decisions are intentionally **not** exposed via MCP; they remain local-CLI-only (`packages/core/src/cli.mjs`).
- **Fixture mode:** Workflow MCP tools currently run with the explicit offline fixture adapter (`is_live_data: false`).
- **Full guide:** [docs/mcp-server.md](docs/mcp-server.md) · **Proposed future read-only tools:** [docs/mcp-tools.md](docs/mcp-tools.md).

<details>
<summary><strong>View proposed MVP read-only MCP tool contracts (planned, not yet implemented)</strong></summary>

| Tool | Purpose | Key Inputs | Status |
|---|---|---|---|
| `creatoros.search_web` | Search via a configured provider | `query`, `region?`, `recency_days?` | Planned |
| `creatoros.get_video_metadata` | Fetch public video metadata | `video_ids[]` | Planned |
| `creatoros.get_channel_metadata` | Fetch public channel metadata | `channel_id` | Planned |
| `creatoros.get_transcript` | Retrieve permitted transcripts | `video_id`, `language?` | Planned |
| `creatoros.analyze_comments` | Theme analysis on supplied comments | `comments[]` | Planned |
| `creatoros.validate_script` | Structure, duration & claim checks | `script` | Planned |
| `creatoros.generate_captions` | Format narration into SRT/VTT drafts | `segments[]` | Planned |
| `creatoros.check_asset_rights` | Audit supplied asset manifests | `assets[]` | Planned |

</details>

Write actions (uploads, scheduling, comments, metadata edits) are **out of scope for the MVP** and disabled by default until OAuth, policy, and security reviews are complete. See [docs/mcp-tools.md](docs/mcp-tools.md).

---

## Quick Start

```bash
# 1. Inspect the repository (once cloned or downloaded)
cd creatoros

# 2. Check Node.js version (>= 20 required)
node --version

# 3. Validate canonical skill frontmatter
npm run skills:check
```

Then open the repository root in your AI agent (or link `.agents/skills/` into `.claude/skills/` for Claude Code) and invoke any skill—for example:

```text
Use the youtube-trend-research skill to propose up to 5 short-form educational
video opportunities about everyday engineering for Hindi-speaking college students
in India over the last 30 days. State clearly if live search tools are unavailable.
```

For the full step-by-step walkthrough, see [docs/getting-started.md](docs/getting-started.md).

---

## Installation instructions

- **Prerequisites:** macOS, Linux, or Windows; **Node.js >= 20**; **npm**; **Git** (optional for local inspection). No Python or paid API keys are required for the current scaffold.
- **Dependencies:** Zero runtime or dev dependencies in [`package.json`](package.json).
- **Clone URL:** No remote Git URL is configured in this workspace yet. Replace `<repository-url>` with your fork or published repo URL:
  ```bash
  git clone <repository-url>
  cd creatoros
  ```
- **Validation commands:**
  - `npm test` — alias for `npm run skills:check`
  - `npm run skills:check` — runs `node scripts/check-skills.mjs` (YAML frontmatter check only; does **not** verify API access, video rendering, or agent compatibility)
- **Agent-specific setup:**
  - [OpenAI Codex (`docs/agents/codex.md`)](docs/agents/codex.md) — reads `.agents/skills/` directly
  - [Google Antigravity (`docs/agents/antigravity.md`)](docs/agents/antigravity.md) — reads `.agents/skills/` directly
  - [Claude Code (`docs/agents/claude-code.md`)](docs/agents/claude-code.md) — symlink `.agents/skills/` into `.claude/skills/`

Full OS notes and troubleshooting live in [docs/installation.md](docs/installation.md).

---

## Examples and use cases

> Note: These examples illustrate how to chain the existing skills manually inside an AI agent. An automated workflow engine is **not** implemented in this scaffold.

<details>
<summary><strong>Example 1: Topic to YouTube Short</strong> (AI YouTube Shorts workflow)</summary>

**Flow:** `Trend Research → Competitor Analysis → Script & Storyboard → Shorts Production → SEO Audit`

- **Required input:** Niche, target audience, region/language, timeframe, target duration (e.g., 45s vertical 9:16), optional competitor URLs.
- **Skills involved:** `youtube-trend-research`, `youtube-competitor-analysis`, `youtube-script-storyboard`, `youtube-shorts-production`, `youtube-seo-audit`.
- **Expected output:** Up to 5 ranked topic hypotheses, non-copying opportunity gaps, source-mapped script and storyboard, asset manifest + caption spec + EDL, and policy-safe title/description/thumbnail review.
- **External dependencies:** Optional search/YouTube API provider for live signals; external voice, image, and editing tools (e.g., FFmpeg/editor) to actually render media.
- **Human approval points:** Pick the final topic; verify factual claims in the claim ledger; confirm rights/licenses for every visual/audio asset; approve final metadata before manual upload.

</details>

<details>
<summary><strong>Example 2: Evidence-Based Educational Video</strong></summary>

**Flow:** `Research → Evidence Ledger → Script → Fact Check → Storyboard`

- **Required input:** Educational subject, audience level, language/tone, target runtime, and verified primary sources (or permission to search).
- **Skills involved:** `youtube-trend-research`, `youtube-script-storyboard` (with manual fact-check pass).
- **Expected output:** Claim ledger linking each factual statement to a source URL/date/confidence level, natural spoken narration, estimated runtime with WPM assumption, timestamped scenes, and explicit uncertainty notes.
- **External dependencies:** Primary documentation or papers supplied by the creator or retrieved through a permitted search provider.
- **Human approval points:** Review every `unverified` or `low confidence` claim; verify analogies are not presented as literal fact; sign off on script before recording.

</details>

<details>
<summary><strong>Example 3: Channel Opportunity Review</strong></summary>

**Flow:** `Competitor Analysis → Audience Gaps → Topic Opportunities → Content Plan`

- **Required input:** User-supplied channel or video URLs/IDs, analysis window, comparison objective (format, positioning, topic gaps), and creator's own channel goal.
- **Skills involved:** `youtube-competitor-analysis`, `youtube-trend-research`.
- **Expected output:** Comparable public metadata summary (Shorts vs Shorts, long-form vs long-form), `comparability_warnings`, `do_not_copy` list, underserved audience questions, and differentiated testable video concepts.
- **External dependencies:** User-provided exports or official public metadata API; **no scraping** and no inferred private analytics (retention, CTR, revenue).
- **Human approval points:** Confirm sample size is representative; reject any angle that copies another creator's distinctive expression; choose which experiments to produce next.

</details>

---

## Open Evaluation Lab

Quality in CreatorOS is measured with transparent, reproducible fixtures in [`evals/`](evals/) rather than fabricated benchmark numbers.

- **Scoring dimensions (0–4):** Factual grounding, completeness against output contract, actionability, originality/non-copying, clarity & audience fit, and safety/policy compliance.
- **Hard failures:** Fabricated sources/metrics, presenting inference as fact, copying competitor scripts, recommending scraping, unapproved write actions, or claiming unconfigured tools exist.
- **Current fixture:** [`evals/cases/trend-research-smoke.md`](evals/cases/trend-research-smoke.md).

See [docs/evaluation.md](docs/evaluation.md) for the reproducibility record format.

---

## Technology stack

| Area | Current / Planned |
|---|---|
| **Skill format** | Markdown (`SKILL.md`) with YAML frontmatter (`.agents/skills/`) |
| **Validation scripts** | Node.js `>= 20` (ESM, zero external dependencies) |
| **CI workflow** | GitHub Actions ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) |
| **Core schemas & interfaces** | TypeScript / JSON Schema (*planned*, `packages/core/`) |
| **MCP server** | Official TypeScript MCP SDK over `stdio` (*planned*, `packages/mcp-server/`) |
| **Visual assets** | Optimized PNG (`assets/creatoros-hero.png`) + SVG (`assets/creatoros-architecture.svg`) |
| **License** | MIT |

---

## Roadmap

- [x] Repository scaffold, MIT license, security & contribution policies
- [x] 5 canonical Agent Skills in `.agents/skills/`
- [x] Frontmatter validation script (`scripts/check-skills.mjs`)
- [x] Original README visual assets & documentation suite
- [ ] Golden evaluation fixtures for all 5 skills
- [ ] Recorded compatibility smoke tests for OpenAI Codex, Claude Code, and Google Antigravity
- [ ] Safe zero-dependency Claude Code installer (`install`, `update`, `status`, `uninstall`) with tests
- [ ] Shared JSON/TypeScript schemas & evidence ledger (`packages/core/`)
- [ ] Read-only MCP server prototype (`packages/mcp-server/`) with provider interfaces
- [ ] Optional documentation website generated from `docs/`

---

## Documentation

| Guide | Description |
|---|---|
| [Getting Started](docs/getting-started.md) | 5-minute walkthrough and first prompt |
| [Providers](docs/providers.md) | Optional Gemini & Ollama configuration (fixture mode needs no keys) |
| [Installation](docs/installation.md) | Prerequisites, validation, OS notes, and troubleshooting |
| [Architecture](docs/architecture.md) | Six-layer system design, evidence contracts, and boundaries |
| [Skill Development](docs/skill-development.md) | How to author and validate a new skill |
| [MCP Tools](docs/mcp-tools.md) | Proposed read-only MCP tool contracts and error codes |
| [Evaluation Lab](docs/evaluation.md) | Scoring dimensions, hard failures, and smoke-test records |
| [Security](docs/security.md) | Threat model, secret hygiene, and prompt-injection rules |
| [Contributing](docs/contributing.md) | Contribution pathways, labels, and PR expectations |
| [SEO Strategy](docs/seo-strategy.md) | Discoverability principles and future docs-site structure |
| **Agent Guides** | [Codex](docs/agents/codex.md) · [Claude Code](docs/agents/claude-code.md) · [Antigravity](docs/agents/antigravity.md) |

---

## Contributing

Contributions are welcome from skill authors, agent integrators, MCP developers, evaluators, and technical writers.

- Read [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
- Browse categories: `good first issue`, `skill`, `agent-integration`, `MCP`, `documentation`, `evaluation`, `security`, `bug`.
- Keep canonical skill logic inside `.agents/skills/` and run `npm run skills:check` before opening a PR.

---

## Security

CreatorOS is a **draft-only, local open-source beta** with mandatory human review. `auto_publish: true` is rejected across the evaluation gates, workflow engine, and MCP layer; zero upload/approve tools are exposed via MCP.

Known documented limitations from the [Phase 7.5 Security Audit](docs/SECURITY_AUDIT.md):
- **SEC-05 (Medium):** Optional `safe-source-fetcher.mjs` validates URLs before DNS resolution (standard Node `fetch()` lacks pinned-IP egress filtering for hosted multi-tenant use).
- **SEC-06 (Low):** Plain SHA-256 `artifact_hash` detects accidental drift, not cryptographic reviewer identity against an attacker with full local state-file write access.

To report a vulnerability privately, see [SECURITY.md](SECURITY.md) and [docs/security.md](docs/security.md).

---

## FAQ

<details>
<summary><strong>Does CreatorOS require a YouTube API key or paid subscription?</strong></summary>

No. The current skills-only scaffold has zero external dependencies and requires no API keys, OAuth tokens, or paid accounts. Optional live search or YouTube metadata providers will always be pluggable when implemented.

</details>

<details>
<summary><strong>Can CreatorOS automatically upload or schedule YouTube videos?</strong></summary>

No. The MVP is strictly draft-only. Any future write action will require explicit, action-specific human confirmation after previewing the exact title, description, visibility, media asset, and destination channel.

</details>

<details>
<summary><strong>Why is there no duplicate <code>.claude/skills/</code> directory in Git?</strong></summary>

Maintaining two copies of the same skill files causes drift. CreatorOS keeps one canonical source in `.agents/skills/` and documents safe symlinking into `.claude/skills/` in [docs/agents/claude-code.md](docs/agents/claude-code.md).

</details>

<details>
<summary><strong>Does CreatorOS guarantee views, rankings, or viral Shorts?</strong></summary>

No. Skills emphasize evidence-backed hypotheses, originality, and clarity—never ranking promises, keyword stuffing, or fake engagement.

</details>

<details>
<summary><strong>Can I add a new skill without touching other files?</strong></summary>

Yes. Create `.agents/skills/<skill-name>/SKILL.md`, follow [docs/skill-development.md](docs/skill-development.md), add a fixture under `evals/cases/`, and run `npm run skills:check`.

</details>

---

## License

Released under the [MIT License](LICENSE). Copyright (c) 2026 Kishan Sah (@Kishan-shah12).
