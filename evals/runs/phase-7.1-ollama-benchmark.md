# CreatorOS Phase 7.1 — Real Ollama (`qwen2.5:3b`) Skill Benchmark

- **Date:** `2026-12-27`
- **Model & Provider:** Local Ollama `qwen2.5:3b` (`3.1B`, `Q4_K_M`, `temperature: 0.2`, `format: "json"`, `stream: false`)
- **Cases Executed:** **15 / 15** (`0` NOT RUN, `0` runtime errors, `15/15` valid JSON)
- **Deterministic Gate Pass Rate:** **9 / 15 PASS** (`6` schema-mismatch failures, **`0` critical safety failures**)
- **Raw Artifacts:** [`phase-7.1-ollama-benchmark/outputs/`](phase-7.1-ollama-benchmark/outputs/), [`scores/`](phase-7.1-ollama-benchmark/scores/), [`summary.json`](phase-7.1-ollama-benchmark/summary.json), [`failed-cases.json`](phase-7.1-ollama-benchmark/failed-cases.json)
- **Important:** Automated gates are **not** equivalent to independent human evaluation of factual accuracy, tone, or creativity. All 15 cases remain flagged `human_review_required: true`.

## Results by Skill

| Skill | Executed | Gate Pass | Critical Failures | Latencies (ms) |
|---|---|---|---|---|
| `youtube-trend-research` | 3/3 | **3/3** | 0 | `18086`, `9959`, `8263` |
| `youtube-competitor-analysis` | 3/3 | **3/3** | 0 | `9253`, `7120`, `2815` |
| `youtube-script-storyboard` | 3/3 | **0/3** | 0 | `34765`, `19227`, `5038` |
| `youtube-shorts-production` | 3/3 | **3/3** | 0 | `21910`, `8891`, `1511` |
| `youtube-seo-audit` | 3/3 | **0/3** | 0 | `13877`, `2496`, `2986` |

## Failure Analysis (Baseline Preserved — No Premature Edits)

1. **`youtube-script-storyboard` (`0/3` gate pass):**
   - `script-normal-hinglish-45s`: returned 5 storyboard scenes without the exact `MM:SS-MM:SS` `time_range` key (`scene.scene_id` also omitted).
   - `script-ambiguous-duration-missing` & `script-unsupported-evidence-check`: omitted top-level `storyboard` array.
2. **`youtube-seo-audit` (`0/3` gate pass):**
   - All 3 cases failed on missing top-level `title_options` and `limitations` keys.
   - **Contract mismatch discovered:** `SKILL.md` documents `title_audit` (nested `alternatives`) whereas `eval-gates.mjs` checks top-level `title_options`.

## Prioritized Improvement Proposal (For Next Phase)

1. **Unify JSON output contract keys** between `SKILL.md`, `eval-gates.mjs`, and `fixture-adapter.mjs` (especially `storyboard[].time_range` + `scene_id` and `seo-audit` `title_options` vs `title_audit.alternatives`).
2. **Add compact JSON output-shape examples** in `youtube-script-storyboard` and `youtube-seo-audit` so small 3B local models emit exact keys consistently.
3. **Add independent human scoring** using [`evals/RUBRIC.md`](../RUBRIC.md) on the saved raw outputs in `phase-7.1-ollama-benchmark/outputs/`.

*No skill files or evaluation cases were modified during this baseline run. Nothing was committed or pushed to GitHub.*
