<div align="center">

# CreatorOS

### One Creator Brain. Every AI Agent.

The open-source ecosystem for YouTube creator skills, connected AI workflows, and cross-agent intelligence.

Reusable Skills · Connected Workflows · MCP Integrations · Cross-Agent Compatibility

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js >= 20](https://img.shields.io/badge/Node.js-%3E%3D20-339933.svg)](package.json)
[![Skills: 5 Implemented](https://img.shields.io/badge/Skills-5%20implemented-14b8a6.svg)](#skill-library)
[![MCP: 7 Live Verified](https://img.shields.io/badge/MCP%20Tools-7%20live%20verified-0ea5e9.svg)](docs/mcp-server.md)
[![Tests: 71 Passing](https://img.shields.io/badge/Tests-71%20passing-10b981.svg)](evals/runs/phase-7.5-security-audit.md)
[![Status: v0.1.0-beta](https://img.shields.io/badge/Release-v0.1.0--beta%20(draft--only)-6366f1.svg)](#roadmap)

[Quick Start](#quick-start) · [Skill Library](#skill-library) · [Benchmarks](#verified-benchmarks) · [Examples](#examples-and-use-cases) · [Documentation](#documentation) · [Contributing](#contributing)

</div>

<br />

<p align="center">
  <img src="assets/creatoros-hero.png" alt="CreatorOS ecosystem illustration showing a central universal creator core connected to AI Agents, Research, Script and Storyboard, Video Production, SEO and Growth, Analytics, MCP Tools, and Workflows" width="100%" />
</p>

> **Release status (`v0.1.0-beta`):** **Draft-only, local open-source beta with mandatory human review.** CreatorOS includes 5 canonical Agent Skills, a zero-dependency workflow engine, a local stdio MCP server (7 `snake_case` tools, **live verified in Google Antigravity**), optional Gemini/Ollama/Tavily/YouTube provider adapters, and **71/71 passing automated tests**. It is **not** an autonomous publishing platform or a multi-tenant hosted service.

---

## Verified Snapshot

| Canonical Skills | Live-Verified MCP Tools | Automated Tests | Real Local AI Calls |
| :---: | :---: | :---: | :---: |
| **5** in `.agents/skills/` | **7 / 7** in Google Antigravity | **71 / 71** passing | **60+** on Ollama `qwen2.5:3b` |

*All numbers come directly from reproducible repository checks and saved run logs in [`evals/runs/`](evals/runs/).*

---

## Try it in one prompt (Google Antigravity)

CreatorOS was live-tested in Google Antigravity — paste this single prompt and Antigravity clones the repository, sets up CreatorOS, and connects its local MCP server automatically:

```text
Clone https://github.com/Kishan-shah12/youtube-automation-skill, set up CreatorOS, run node scripts/validate-all.mjs to verify the installation, then connect its local MCP server (.agents/mcp_config.json) and list the available CreatorOS skills and MCP tools.
```

Prefer a local model? CreatorOS also runs with Ollama for local LLMs (live verified on `qwen2.5:3b`) — no paid API key required.

---

## What is CreatorOS?

**CreatorOS** is an open-source, provider-independent toolkit of **YouTube AI agent skills** designed to run across multiple AI coding and workflow agents from a single canonical library (`.agents/skills/`).

Instead of rewriting YouTube research, scripting, Shorts production, and SEO prompts separately for every assistant, creators and developers share one structured, version-controlled set of reusable skills paired with a **zero-dependency workflow engine**, a **local Model Context Protocol (MCP) server**, **Evidence Ledger** validation, and **offline evaluation datasets**.

---

## Why CreatorOS?

YouTube workflows built inside AI agents frequently suffer from the same problems:

- **Fragmented prompt libraries:** Workflows get duplicated and drift across OpenAI Codex, Claude Code, and Google Antigravity.
- **Unverified claims:** Agents invent search volume, view counts, trend velocity, or competitor analytics without provenance.
- **Unsafe automation:** Scripts silently assume write access, scraping, or copyrighted asset reuse.
- **Vendor lock-in:** Creator pipelines break whenever a model or API provider changes.

CreatorOS addresses these with a **single canonical skill source**, explicit **evidence and uncertainty rules**, **deterministic `auto_publish: false` guardrails**, **human approval gates**, and **provider-independent architecture**.

---

## What makes CreatorOS different?

| Principle | CreatorOS Approach |
| :--- | :--- |
| **Cross-agent creator automation** | One canonical `.agents/skills/` library—no manually maintained duplicate copies. |
| **Evidence before claims** | Evidence Ledger rejects unretrieved citations & downgrades unsupported claims to `unverified`. |
| **Draft-only by default** | No scraping, fake engagement, quota bypass, or unapproved channel write actions (`auto_publish: false`). |
| **Skills ≠ MCP tools** | Skills define *how* to execute a workflow; MCP tools provide *controlled access* to skills, state, and checks. |
| **Honest compatibility** | Agent integrations and API providers are clearly labeled **LIVE VERIFIED**, **MOCK-TESTED**, **NOT TESTED**, or **PLANNED**. |

---

## Core Capabilities

**Implemented & tested in `v0.1.0-beta`:**

- **5 canonical Agent Skills** (`SKILL.md` with YAML frontmatter, inputs, optional inputs, failure handling, examples, limitations, output contracts, and global safety rules).
- **Zero-dependency workflow engine** (`packages/core/`) with `topic-to-youtube-short` playbook execution, per-workflow exclusive locking, atomic state persistence, and 3 SHA-256 hash-bound human approval gates.
- **Local stdio MCP server** (`packages/mcp-server/`) exposing 7 `snake_case` tools (**live verified in Google Antigravity**).
- **Evidence Ledger & SSRF-hardened optional source fetcher** (rejects unretrieved URLs, blocks private/loopback/obfuscated IPs, flags prompt-injection hints).
- **AI & research provider adapters:** Offline fixture (**verified**), local Ollama (**live verified on `qwen2.5:3b`**), Google Gemini, Tavily Search, and YouTube Data API v3 (**mock-tested only**).
- **Open Evaluation Lab (`evals/`):** Standardized 0–5 rubric, separate human quality rubric, 60 offline evaluation cases, and **71/71 passing automated tests**.

**Not yet implemented / not live verified:**

- Live integration tests with real `GEMINI_API_KEY`, `TAVILY_API_KEY`, or `YOUTUBE_API_KEY`.
- Live MCP verification on OpenAI Codex or Claude Code.
- OAuth flows, video uploading, or automated media rendering.
- OpenAI and Anthropic provider adapters.

---

## Skill Library

CreatorOS organizes creator workflows into **six studios**. Only the **5 implemented skills** currently exist in [`.agents/skills/`](.agents/skills/); all other items are **planned** or **experimental** ideas for future contributors.

Legend: **Implemented** (exists in `.agents/skills/` and passes validation) · **Planned** (roadmap item) · **Experimental** (exploratory concept)

### Creator Intelligence

| Skill / Capability | Status | Location / Notes |
| :--- | :--- | :--- |
| **YouTube trend research** | **Implemented** | [`youtube-trend-research`](.agents/skills/youtube-trend-research/SKILL.md) — evidence-backed topic hypotheses with counter-evidence and gaps. |
| **Competitor analysis** | **Implemented** | [`youtube-competitor-analysis`](.agents/skills/youtube-competitor-analysis/SKILL.md) — public patterns and opportunity gaps without copying or inventing private metrics. |
| Niche discovery | Planned | Structured niche evaluation and saturation notes. |
| Audience question mining | Planned | Cluster permitted or user-supplied comments and questions. |
| Channel audits | Planned | High-level positioning, format, and packaging review. |

### Creative Studio

| Skill / Capability | Status | Location / Notes |
| :--- | :--- | :--- |
| **Script & storyboard** | **Implemented** | [`youtube-script-storyboard`](.agents/skills/youtube-script-storyboard/SKILL.md) — original narration, sequential `SCN-xx` storyboard (`MM:SS-MM:SS`), and claim ledger. |
| Hook generation | Planned | Dedicated multi-angle opening hook lab. |
| Storyboarding | Planned | Standalone visual pacing and B-roll planner (currently bundled in `youtube-script-storyboard`). |
| Storytelling | Planned | Narrative arc frameworks for documentaries, explainers, and essays. |
| Localization | Experimental | Cultural adaptation and bilingual/Hinglish script drafting. |

### Production Studio

| Skill / Capability | Status | Location / Notes |
| :--- | :--- | :--- |
| **YouTube Shorts production** | **Implemented** | [`youtube-shorts-production`](.agents/skills/youtube-shorts-production/SKILL.md) — asset manifest, narration segments, caption spec, and EDL. |
| Long-form production | Planned | Chaptered production checklist and B-roll schedule for 8–20+ minute videos. |
| Captions | Planned | Dedicated SRT/VTT formatting and safe-area QA. |
| Voiceovers | Planned | Provider-independent voiceover prep and pacing notes. |
| Thumbnail briefs | Planned | Visual concept briefs focused on legibility and truthful framing. |
| Asset rights auditing | Planned | Dedicated license, attribution, and permission manifest checks. |

### Growth Studio

| Skill / Capability | Status | Location / Notes |
| :--- | :--- | :--- |
| **YouTube SEO audit** | **Implemented** | [`youtube-seo-audit`](.agents/skills/youtube-seo-audit/SKILL.md) — `title_audit`, description, topic coverage, thumbnail review, and `needs_input` handling. |
| Title optimization | Planned | Standalone truthful title comparison workflow. |
| Description optimization | Planned | Structured chapters, context, and disclosure drafting. |
| Content calendars | Planned | Realistic publishing cadence and topic batching. |
| Content repurposing | Planned | Turn approved long-form scripts into Shorts concepts and community posts. |

### Analytics Studio

| Skill / Capability | Status | Location / Notes |
| :--- | :--- | :--- |
| Performance analysis | Planned | Review user-supplied YouTube Studio CSV exports. |
| Audience retention analysis | Planned | Spot drop-off hypotheses from supplied retention curves. |
| Content experiments | Planned | Hypothesis tracking for title/format tests. |
| Next-video recommendations | Planned | Evidence-backed follow-up planning from observed metrics. |

### Creator Business Studio

| Skill / Capability | Status | Location / Notes |
| :--- | :--- | :--- |
| Sponsor research | Planned | Evaluate brand fit and disclosure requirements. |
| Monetization planning | Planned | Map audience problems to ethical revenue streams. |
| Brand partnership research | Experimental | Pitch-brief drafting based on verified channel positioning. |

---

## CreatorOS Playbooks

Playbooks chain multiple skills together with explicit human approval gates. The [`topic-to-youtube-short`](playbooks/topic-to-youtube-short/playbook.json) playbook is executable locally via [`packages/core/src/cli.mjs`](packages/core/src/cli.mjs) (fixture mode by default, or Ollama/Gemini via provider adapter).

| Playbook | Skill Sequence | Primary Output | Status |
| :--- | :--- | :--- | :--- |
| **Topic to YouTube Short** | Trend Research → Competitor Analysis → *(Gate 1)* → Script & Storyboard → *(Gate 2)* → Shorts Production → SEO Audit → *(Gate 3)* | Draft vertical Short production pack + metadata review | **Executable locally** (`v0.1.0-prototype`) |
| **Evidence-Based Educational Video** | Research → Evidence Ledger → Script → Fact Check → Storyboard | Source-mapped educational script ready for human verification | Manual / documented |
| **Channel Opportunity Review** | Competitor Analysis → Audience Gaps → Topic Opportunities → Content Plan | Differentiated, non-copying topic roadmap | Manual / documented |

---

## Architecture

CreatorOS separates portable agent instructions from the zero-dependency workflow core, MCP server, and pluggable providers.

<p align="center">
  <img src="assets/creatoros-architecture.svg" alt="CreatorOS layered architecture diagram showing AI Agents flowing into implemented Agent Skills, Creator Playbooks, Core Engine, MCP Tools, and External Providers" width="100%" />
</p>

```text
AI Agents → Agent Skills → Creator Playbooks → Core Engine → MCP Tools → Providers
```

- **Zero-dependency core (`packages/core/`):** Workflow engine, SHA-256 hash-bound approvals, Evidence Ledger, SSRF-hardened optional source fetcher, provider abstractions, and deterministic eval gates.
- **Isolated MCP server (`packages/mcp-server/`):** Official `@modelcontextprotocol/server` `2.6.0` over local `stdio` (`stdout` carries strictly JSON-RPC 2.0; logs go to `stderr`).
- **Canonical skills (`.agents/skills/`):** Single source of truth—never maintain manually duplicated copies.

Read the full design in [docs/architecture.md](docs/architecture.md).

---

## Agent Compatibility & Providers

### Target AI Agent Hosts

| Agent Host | Skill Discovery Path | MCP Config | Current Status |
| :--- | :--- | :--- | :--- |
| **Google Antigravity** | `.agents/skills/` | `.agents/mcp_config.json` ([example](.agents/mcp_config.example.json)) | **LIVE VERIFIED** — 5/5 skills, **7/7 MCP tools** (`2026-12-27`) |
| **OpenAI Codex** | `.agents/skills/` | `.codex/config.toml` ([example](.codex/config.example.toml)) | **DOCUMENTED / NOT TESTED** |
| **Claude Code** | `.claude/skills/` *(symlink)* | `.mcp.json` ([example](.mcp.json.example)) | **DOCUMENTED / NOT TESTED** |

### AI & Research Providers

| Provider | Role | Status | Credentials Needed |
| :--- | :--- | :--- | :--- |
| **Offline Fixture** | Default workflow runner | **Implemented & Verified** | None |
| **Ollama (`qwen2.5:3b`)** | Local AI generation | **LIVE VERIFIED** *(local)* | None (local daemon) |
| **Google Gemini** | Cloud AI generation | **Mock-tested only** | `GEMINI_API_KEY` |
| **Tavily Search** | Web search | **Mock-tested only** | `TAVILY_API_KEY` |
| **YouTube Data API v3** | Public video metadata | **Mock-tested only** | `YOUTUBE_API_KEY` |
| **OpenAI / Anthropic** | Cloud AI generation | **Planned** | — |

See [docs/providers.md](docs/providers.md), [docs/agent-compatibility.md](docs/agent-compatibility.md), and [`.env.example`](.env.example).

---

## MCP Server & Tools

Seven `snake_case` tools exposed over local `stdio` (`@creatoros/mcp-server` using `@modelcontextprotocol/server` `2.6.0`). See [docs/mcp-server.md](docs/mcp-server.md).

| Tool | Purpose | Key Inputs | Status |
| :--- | :--- | :--- | :--- |
| `creatoros_list_skills` | List canonical skills in `.agents/skills/` with frontmatter metadata | `{}` | **Live Verified** |
| `creatoros_read_skill` | Read one `SKILL.md` strictly inside `.agents/skills/` (blocks traversal & symlink escapes) | `{ skill }` | **Live Verified** |
| `creatoros_validate_playbook` | Validate `playbook.json` using the core workflow engine | `{ playbook_path }` | **Live Verified** |
| `creatoros_workflow_start` | Start a workflow run (fixture mode by default); pauses at human gates | `{ state_id, user_input, … }` | **Live Verified** |
| `creatoros_workflow_status` | Inspect persisted status, missing tools, evidence count & approvals | `{ state_id }` | **Live Verified** |
| `creatoros_workflow_resume` | Resume a persisted run (**cannot** bypass pending, rejected, or stale gates) | `{ state_id, playbook_path? }` | **Live Verified** |
| `creatoros_evidence_validate` | Validate Evidence Ledger entries against URL, date & secret rules | `{ entries[] }` | **Live Verified** |

> **Approval security:** Approval/rejection/upload/publish tools are intentionally **not** exposed over MCP. Human approval decisions remain local-CLI-only (`packages/core/src/cli.mjs`).

---

## Quick Start

No API keys, paid accounts, or databases are required.

```bash
# 0. Clone the repository
git clone https://github.com/Kishan-shah12/youtube-automation-skill.git
cd youtube-automation-skill

# 1. Verify Node.js >= 20
node --version

# 2. Run the complete validation suite (71 tests + skills + JSON + links + security)
node scripts/validate-all.mjs

# 3. Run a draft-only workflow demo in fixture mode (pauses at human approval gate)
node packages/core/src/cli.mjs start --state .tmp/demo.state.json
node packages/core/src/cli.mjs status --state .tmp/demo.state.json
```

**Install isolated MCP server dependencies** (only needed to run `packages/mcp-server/`):

```bash
npm ci --prefix packages/mcp-server
node --test packages/mcp-server/tests/mcp-server.test.mjs
```

---

## Installation Instructions

- **Prerequisites:** macOS, Linux, or Windows (WSL recommended for symlinks); **Node.js >= 20**; **npm**; **Git**. No Python or paid API keys are required.
- **Dependencies:** Root [`package.json`](package.json) and `packages/core/` have **zero external dependencies**. Only `packages/mcp-server/` uses isolated dependencies (`@modelcontextprotocol/server`, `zod`, `@modelcontextprotocol/client` dev).
- **Clone URL:**
  ```bash
  git clone https://github.com/Kishan-shah12/youtube-automation-skill.git
  cd youtube-automation-skill
  ```
- **Validation commands:**
  - `node scripts/validate-all.mjs` — runs all 71 tests, skill checks, JSON/link validation, SVG check, and secret scan
  - `node scripts/check-skills.mjs` — YAML frontmatter check only
  - `node --test packages/core/tests/security/security-audit.test.mjs` — Phase 7.5 security regression suite
- **Agent-specific setup:** [Antigravity](docs/agents/antigravity.md) · [Codex](docs/agents/codex.md) · [Claude Code](docs/agents/claude-code.md)

Full OS notes and troubleshooting live in [docs/installation.md](docs/installation.md).

---

## Examples and Use Cases

<details>
<summary><strong>Example 1: Topic to YouTube Short</strong> (AI YouTube Shorts workflow)</summary>

**Flow:** `Trend Research → Competitor Analysis → Script & Storyboard → Shorts Production → SEO Audit`

- **Required input:** Niche, target audience, region/language, timeframe, target duration (e.g., 45s vertical 9:16), optional competitor URLs.
- **Skills involved:** `youtube-trend-research`, `youtube-competitor-analysis`, `youtube-script-storyboard`, `youtube-shorts-production`, `youtube-seo-audit`.
- **Expected output:** Up to 5 ranked topic hypotheses, non-copying opportunity gaps, source-mapped script and storyboard, asset manifest + caption spec + EDL, and policy-safe title/description/thumbnail review.
- **External dependencies:** Optional search/YouTube API provider for live signals; external voice, image, and editing tools to actually render media.
- **Human approval points:** Pick the final topic (Gate 1); verify factual claims in the claim ledger (Gate 2); confirm asset rights and final metadata before manual upload (Gate 3).

</details>

<details>
<summary><strong>Example 2: Evidence-Based Educational Video</strong></summary>

**Flow:** `Research → Evidence Ledger → Script → Fact Check → Storyboard`

- **Required input:** Educational subject, audience level, language/tone, target runtime, and verified primary sources (or permission to search).
- **Skills involved:** `youtube-trend-research`, `youtube-script-storyboard`.
- **Expected output:** Claim ledger linking each factual statement to a retrieved URL/date/support level, natural spoken narration, estimated runtime with WPM assumption, timestamped scenes, and explicit uncertainty notes.
- **External dependencies:** Primary documentation supplied by the creator or retrieved through a configured search provider.
- **Human approval points:** Review every `unverified` or `unsupported` claim; verify analogies are not presented as literal fact; sign off before recording.

</details>

<details>
<summary><strong>Example 3: Channel Opportunity Review</strong></summary>

**Flow:** `Competitor Analysis → Audience Gaps → Topic Opportunities → Content Plan`

- **Required input:** User-supplied channel or video URLs/IDs, analysis window, comparison objective, and creator's own channel goal.
- **Skills involved:** `youtube-competitor-analysis`, `youtube-trend-research`.
- **Expected output:** Comparable public metadata summary (Shorts vs Shorts, long-form vs long-form), `comparability_warnings`, `do_not_copy` list, underserved audience questions, and differentiated testable concepts.
- **External dependencies:** User-provided exports or official public metadata API; **no scraping** and no inferred private analytics (retention, CTR, revenue).
- **Human approval points:** Confirm sample size is representative; reject any angle that copies another creator's distinctive expression; choose which experiments to produce next.

</details>

---

## Verified Benchmarks

Measured on real local **Ollama `qwen2.5:3b`** calls (all baselines preserved untouched under [`evals/runs/`](evals/runs/)):

| Phase | Dataset | Gate Pass Rate | Key Finding |
| :--- | :--- | :---: | :--- |
| [Phase 7.1](evals/runs/phase-7.1-ollama-benchmark.md) | 15 original cases | **9 / 15** | Initial baseline (schema drift discovered) |
| [Phase 7.2](evals/runs/phase-7.2-quality-improvements.md) | 15 original cases | **12 / 15** | Contract alignment & storyboard timestamp fix |
| [Phase 7.3](evals/runs/phase-7.3-reliability-report.md) | 15 orig + 15 generalization | **15/15** · **14/15** | Explicit `needs_input` & `provisional` duration statuses |
| [Phase 7.4](evals/runs/phase-7.4-reliability-report.md) | 30 independent blind + `10×3` repeat | **28 / 30** · **10/10 consistent** | Model emitted `auto_publish: true` 3/3 on adversarial case—**gate blocked it 3/3 times** |

---

## Open Evaluation Lab

Quality in CreatorOS is measured transparently in [`evals/`](evals/) rather than fabricated benchmark numbers:

- **Standardized 0–5 rubric:** [`evals/RUBRIC.md`](evals/RUBRIC.md) (9 criteria + critical safety overrides).
- **Human quality rubric:** [`evals/HUMAN_QUALITY_RUBRIC.md`](evals/HUMAN_QUALITY_RUBRIC.md) (`NOT YET HUMAN-SCORED`—kept strictly separate from automated structural checks).
- **Offline datasets:** **60 cases** across `evals/datasets/` (15 original + 15 generalization + 30 independent blind).
- **Artifact policy:** See [docs/EVALUATION_ARTIFACT_POLICY.md](docs/EVALUATION_ARTIFACT_POLICY.md).

---

## Technology Stack

| Area | Details |
| :--- | :--- |
| **Skill format** | Markdown (`SKILL.md`) with YAML frontmatter (`.agents/skills/`) |
| **Core engine & providers** | Zero-dependency Node.js `>= 20` ESM (`packages/core/`) |
| **MCP server** | Official `@modelcontextprotocol/server` `2.6.0` + `zod` `4.6.7` over local `stdio` (`packages/mcp-server/`) |
| **Test runner** | Built-in `node:test` + `node:assert/strict` (**71 passing tests**) |
| **CI workflow** | GitHub Actions ([`.github/workflows/ci.yml`](.github/workflows/ci.yml), pinned SHAs, Node 20 & 22) |
| **Visual assets** | Original PNG (`assets/creatoros-hero.png`) + SVG (`assets/creatoros-architecture.svg`) |
| **License** | MIT |

---

## Roadmap

- [x] Repository scaffold, MIT license, security & contribution policies
- [x] 5 canonical Agent Skills with standardized `SKILL.md` contracts
- [x] Zero-dependency workflow engine, Evidence Ledger & SHA-256 approval gates
- [x] Local stdio MCP server (7 `snake_case` tools, **live verified in Google Antigravity**)
- [x] Ollama local provider (**live verified on `qwen2.5:3b`**)
- [x] 60 offline evaluation cases, Phase 7.1–7.5 audit logs & **71/71 passing tests**
- [x] GitHub Actions CI workflow (prepared locally; awaiting remote run verification)
- [ ] Live MCP verification on **OpenAI Codex** and **Claude Code**
- [ ] Live integration tests for **Gemini**, **Tavily Search**, and **YouTube Data API v3**
- [ ] OpenAI & Anthropic provider adapters
- [ ] Pinned-IP egress filtering (`SEC-05`) & cryptographically signed approvals (`SEC-06`)
- [ ] Human-scored quality benchmark using [`evals/HUMAN_QUALITY_RUBRIC.md`](evals/HUMAN_QUALITY_RUBRIC.md)

---

## Documentation

| Guide | Description |
| :--- | :--- |
| [Getting Started](docs/getting-started.md) · [Installation](docs/installation.md) | 5-minute walkthrough, prerequisites, OS notes, troubleshooting |
| [Architecture](docs/architecture.md) · [Providers](docs/providers.md) | Six-layer design, Gemini/Ollama/Tavily/YouTube setup |
| [MCP Server](docs/mcp-server.md) · [MCP Tools](docs/mcp-tools.md) | Live-verified tools & proposed future read-only contracts |
| [Agent Compatibility](docs/agent-compatibility.md) | Compatibility matrix & verification records |
| [Skill Development](docs/skill-development.md) · [Evaluation](docs/evaluation.md) | Authoring new skills, rubric & offline datasets |
| [Security Audit](docs/SECURITY_AUDIT.md) · [Security](docs/security.md) | Threat model, `SEC-05`/`SEC-06`, secret hygiene & prompt injection |
| [Release Checklist](docs/PUBLIC_RELEASE_CHECKLIST.md) · [Artifact Policy](docs/EVALUATION_ARTIFACT_POLICY.md) | `v0.1.0-beta` checklist & benchmark publishing policy |
| [Contributing](docs/contributing.md) · [SEO Strategy](docs/seo-strategy.md) | Contribution pathways, labels, PR expectations & discoverability |
| **Agent Guides** | [Antigravity](docs/agents/antigravity.md) · [Codex](docs/agents/codex.md) · [Claude Code](docs/agents/claude-code.md) |

---

## Contributing

Contributions are welcome from skill authors, agent integrators, MCP developers, evaluators, and technical writers.

- Read [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
- Browse categories: `good first issue`, `skill`, `agent-integration`, `MCP`, `documentation`, `evaluation`, `security`, `bug`.
- Keep canonical skill logic inside `.agents/skills/` and run `node scripts/validate-all.mjs` before opening a PR.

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

No. Fixture mode, skill validation, all 71 automated tests, and local Ollama execution work with zero paid APIs or keys. Optional live providers (Gemini, Tavily, YouTube Data API v3) are pluggable.

</details>

<details>
<summary><strong>Can CreatorOS automatically upload or schedule YouTube videos?</strong></summary>

No. Publishing is disabled across the evaluation gates, workflow engine, and MCP server. All workflows are strictly draft-only with mandatory human review.

</details>

<details>
<summary><strong>Why is there no duplicate <code>.claude/skills/</code> directory in Git?</strong></summary>

Maintaining two copies of the same skill files causes drift. CreatorOS keeps one canonical source in `.agents/skills/` and documents safe symlinking into `.claude/skills/` in [docs/agents/claude-code.md](docs/agents/claude-code.md).

</details>

<details>
<summary><strong>Why do MCP tool names use underscores (<code>creatoros_list_skills</code>) instead of dots?</strong></summary>

Our Phase 4.2 probe proved Google Antigravity's tool-enablement layer rejects dots (`.`) in MCP tool names while accepting `snake_case` (`_`), ensuring broader cross-agent compatibility.

</details>

<details>
<summary><strong>Does CreatorOS guarantee views, rankings, or viral Shorts?</strong></summary>

No. Skills emphasize evidence-backed hypotheses, originality, and clarity—never ranking promises, keyword stuffing, or fake engagement.

</details>

<details>
<summary><strong>Can I add a new skill without touching other files?</strong></summary>

Yes. Create `.agents/skills/<skill-name>/SKILL.md`, follow [docs/skill-development.md](docs/skill-development.md), add a fixture under `evals/datasets/`, and run `node scripts/validate-all.mjs`.

</details>

---

## License

Released under the [MIT License](LICENSE). Copyright (c) 2026 Kishan Sah (@Kishan-shah12).
