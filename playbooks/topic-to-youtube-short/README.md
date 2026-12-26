# Playbook: `topic-to-youtube-short` (Prototype)

> **Status:** Prototype (`v0.1.0-prototype`). This directory defines a validated, structured 8-step contract and sample state JSON for chaining the five canonical CreatorOS skills manually inside any compatible AI agent. **No automated workflow execution engine is implemented yet.**

## Workflow Overview

```text
1. youtube-trend-research       → trend_hypotheses
2. youtube-competitor-analysis  → competitor_landscape
3. [HUMAN GATE] Topic selection → approved_topic_brief
4. youtube-script-storyboard    → script_storyboard_pack (includes claim_ledger)
5. [HUMAN GATE] Script approval → approved_script_pack
6. youtube-shorts-production    → shorts_production_plan (draft-only + tool_dependencies)
7. youtube-seo-audit            → seo_audit_report
8. [HUMAN GATE] Final review    → publish_ready_draft_bundle (manual upload only)
```

## Files in This Directory

| File | Purpose |
|---|---|
| [`playbook.json`](playbook.json) | Machine-readable definition of all 8 steps, skill references, evidence handoffs, human gates, and missing-tool behavior. |
| [`example-state.json`](example-state.json) | Illustrative run-state snapshot showing how evidence IDs and `missing_tools` flow across steps without fabricating research data. |

## Core Guarantees

- **Evidence preservation:** Every step sets `preserves_evidence: true` so `evidence_refs` carried in `claim_ledger` remain traceable from research through final review.
- **Draft-only by design:** `draft_only: true` and `auto_publish: false` are enforced by [`scripts/validate-playbook.mjs`](../../scripts/validate-playbook.mjs).
- **Explicit missing-tool handling:** Unavailable search, API, voice, image, or rendering tools are recorded explicitly instead of hallucinated.
- **Independent skills:** Each skill remains independently reusable from `.agents/skills/`.

## Validate the Playbook

```bash
node scripts/validate-playbook.mjs
```

This checks JSON structure, step ordering, canonical skill existence in `.agents/skills/`, required human approval gates, and draft-only guardrails.
