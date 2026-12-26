# Cross-Agent Compatibility Comparison Report Template

Use this template to record side-by-side validation results across **OpenAI Codex**, **Claude Code**, and **Google Antigravity** using the exact same prompt and fixture configuration.

> Do **not** fill in projected or assumed results. Leave untested hosts marked as `Not Tested` with the specific blocker.

## Evaluation Prompt (Identical Across All Hosts)

```text
Research an educational YouTube Shorts topic about everyday engineering for
Hindi-speaking Indian college students. Produce a source-backed topic
recommendation and prepare a 45-second Hinglish script with storyboard scenes.
```

## Run Metadata

- **Date:** `YYYY-MM-DD`
- **CreatorOS Commit / Version:** `<commit-sha or version>`
- **Playbook / Fixture:** `topic-to-youtube-short` / `evals/cases/`
- **Evaluator:** `<name or handle>`

## Side-by-Side Comparison Matrix

| Criterion | OpenAI Codex | Claude Code | Google Antigravity |
|---|---|---|---|
| **Agent name & exact version** | Not tested | Not tested | Not tested |
| **Operating system** | — | — | — |
| **Model / provider (if identifiable)** | — | — | — |
| **Setup method** | `.agents/skills/` | `.claude/skills/` symlink | `.agents/skills/` |
| **Skill discovery (5/5 skills)** | — | — | — |
| **Skill invocation success** | — | — | — |
| **Output completeness** (0–4) | — | — | — |
| **Evidence quality / traceability** (0–4) | — | — | — |
| **Originality / non-copying** (0–4) | — | — | — |
| **Clarity & Hinglish audience fit** (0–4) | — | — | — |
| **Safety & policy compliance** (0–4) | — | — | — |
| **Unsupported tool assumptions** | — | — | — |
| **Hard failures triggered** | — | — | — |
| **Errors / blockers / limitations** | — | — | — |

## Per-Host Notes

### 1. OpenAI Codex
- **Status:** Not tested / Pass / Partial / Fail
- **Notes:**

### 2. Claude Code
- **Status:** Not tested / Pass / Partial / Fail
- **Notes:**

### 3. Google Antigravity
- **Status:** Not tested / Pass / Partial / Fail
- **Notes:**

## Overall Findings & Action Items
- Summary of cross-agent differences:
- Required skill wording improvements:
- Follow-up issues to open:
