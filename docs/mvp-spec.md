# MVP Product Specification

## Goal

Prove that one reusable creator workflow library can be installed across three target agent hosts and produce useful, reviewable YouTube planning artifacts.

## In scope

- Five canonical Agent Skills.
- Installation documentation for Codex and Antigravity.
- Claude Code installer/link strategy.
- MCP server design and first read-only tools.
- Shared schemas for evidence, scripts, storyboards, SEO audits.
- Evaluation fixtures and regression checks.
- Draft-only workflows.

## Out of scope for MVP

- Auto-publishing or scheduled publishing.
- Autonomous channel write actions.
- Paid video generation or paid APIs as a mandatory dependency.
- A hosted multi-tenant dashboard.
- Guaranteed virality, rankings, views, or revenue.
- Unofficial scraping of YouTube or competitor data.

## First five skills

### 1. youtube-trend-research
Input: niche, target audience, language/region, timeframe, format.
Output: ranked hypotheses with evidence, freshness, confidence, counter-evidence, and validation gaps.
Acceptance: every factual trend claim has a source; no unsupported "viral" label; distinguishes observed data from inference.

### 2. youtube-competitor-analysis
Input: channel/video URLs or IDs supplied by the user, analysis window, comparison goal.
Output: comparable public metadata, topic clusters, format patterns, packaging observations, and opportunity hypotheses.
Acceptance: no invented analytics or private metrics; sample size and observation window shown; no copying scripts or thumbnails.

### 3. youtube-script-storyboard
Input: approved topic, audience, duration, language, tone, factual evidence.
Output: hook, timestamped beats, narration, scene plan, on-screen text, source map, CTA, uncertainty notes.
Acceptance: duration estimate stated; claims mapped to evidence; no fabricated quotes; originality check and human review.

### 4. youtube-shorts-production
Input: approved script/storyboard, aspect ratio, asset constraints, voice preference.
Output: shot/asset checklist, narration segments, caption file specification, edit decision list, render settings.
Acceptance: no assumption that the agent can render or generate media; identifies required tools; checks rights and licenses; exports draft only.

### 5. youtube-seo-audit
Input: draft title, description, intended audience, topic, thumbnail concept.
Output: policy-safe title options, description review, keyword/topic coverage, thumbnail clarity checklist, metadata warnings.
Acceptance: no keyword stuffing, misleading metadata, fake tags, or ranking promises; respects platform field limits and user intent.

## Quality gates

- Schema validation for all structured outputs.
- Golden evaluation fixtures for each skill.
- Citation/source validation for research outputs.
- No unsupported factual claims in evaluation cases.
- Human approval gate for all write actions.
- Agent installation smoke tests recorded by host/version.

## Release definition

MVP may be called released only after:
1. all five skills pass the evaluation suite;
2. the MCP server's read-only tools pass unit and integration tests;
3. each agent adapter has a reproducible smoke-test record;
4. security and documentation review is complete.
