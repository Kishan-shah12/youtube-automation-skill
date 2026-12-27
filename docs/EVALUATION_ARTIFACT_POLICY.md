# Evaluation Artifact Publishing Policy

CreatorOS commits its evaluation history openly so contributors can reproduce benchmark comparisons without overwriting prior baselines.

## What Is Committed

| Artifact Type | Location | Why |
|---|---|---|
| **Canonical datasets** | `evals/datasets/` | Reproducible offline test cases (15 original + 15 generalization + 30 independent blind) |
| **Scoring rubrics** | `evals/RUBRIC.md`, `evals/HUMAN_QUALITY_RUBRIC.md` | Separate structural compliance from human-review quality scoring |
| **Phase reports & audit logs** | `evals/runs/phase-*.md`, `evals/runs/2026-12-27-*.md` | Permanent record of verified milestones, failures, and limitations |
| **Benchmark summaries & failed cases** | `evals/runs/phase-7.*-ollama-benchmark/` | Small JSON records (`<= 16 KB` each) enabling exact before/after regression tracking |
| **Raw model outputs (Phase 7.1–7.4)** | `evals/runs/phase-7.*-ollama-benchmark/outputs/` | Small text JSON files verifying genuine baseline outputs without losing history |

## Size Policy

- All evaluation files combined are well under **1 MB**; **Git LFS is not required** at this scale.
- Never replace or delete failed baselines when publishing improved runs—always save new runs in a separate phase directory.
- If future benchmark runs exceed **10 MB**, move raw outputs to GitHub Release assets or Git LFS while keeping summaries, scores, and failed-case records in Git.

## Privacy & Safety

- Never commit API keys, OAuth tokens, `.env` files, private channel exports, or personal filesystem paths inside evaluation artifacts.
