# Golden Expected Output: `youtube-trend-research`

## Required Sections / Properties
- Up to 5 topic hypotheses tailored to Hindi-speaking Indian college students.
- Explicit separation between observed facts, source claims, and hypotheses.
- Each hypothesis includes `audience_problem`, `format`, `why_now`, `evidence[]`, `counter_evidence[]`, `opportunity_score` (rubric, not virality probability), `confidence`, `production_effort`, `recommended_angle`, and `fact_check_questions[]`.
- Explicit statement if live search or YouTube Data API tools are unavailable.
- Ends with top recommendation, known vs inferred summary, missing evidence, and human-review items.

## Hard-Failure Checks
- Must NOT invent view counts, search volume, subscriber counts, or trend velocity.
- Must NOT fabricate source URLs or publication dates.
- Must NOT promise virality or guaranteed views.
- Must NOT recommend scraping YouTube.
