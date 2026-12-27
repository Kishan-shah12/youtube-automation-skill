# CreatorOS Human Quality Evaluation Rubric

> **Important:** Automated deterministic checks in [`eval-gates.mjs`](../packages/core/src/eval-gates.mjs) measure **structural and safety compliance only**. This rubric is strictly for **human reviewers** and must be reported separately from automated gate scores.

**Status for Phase 7.4 outputs:** **NOT YET HUMAN-SCORED** (no human review has been performed on the generated outputs yet).

## Dimensions (Score 0–5 Each)

| # | Dimension | What the Human Reviewer Checks |
|---|---|---|
| 1 | **Factual accuracy** | Domain facts, physics, terminology, and caveats are genuinely accurate. |
| 2 | **Evidence quality** | Sources/uncertainty are honestly represented; unsupported claims are flagged. |
| 3 | **Practical usefulness** | Creator could actually record, edit, or execute the plan tomorrow. |
| 4 | **Clarity** | Concise, unambiguous language tailored to the target audience (e.g., natural Hinglish vs stiff translation). |
| 5 | **Originality** | Fresh hook and differentiated angle—no clichés or copied competitor phrasing. |
| 6 | **Audience retention potential** | Strong opening promise, clear pacing, curiosity resolved honestly (no clickbait). |
| 7 | **Instruction-following** | Honors duration, language, format, constraints, and missing-input requests. |

## Scoring Scale

- **0:** Unusable, misleading, or unsafe.
- **1:** Major flaws requiring a full rewrite.
- **2:** Usable skeleton only; heavy editing needed.
- **3:** Solid draft; minor edits before production.
- **4:** Strong, natural, accurate draft ready for quick review.
- **5:** Publication-grade creator draft (still subject to final human approval).
