# Golden Expected Output: `youtube-script-storyboard`

## Required Sections / Properties
- `creative_brief`, `hook_options[]` (2–3 non-deceptive options), `final_narration`, `storyboard[]` (start/end time, visual, narration, on-screen text, transition, asset needs), `claim_ledger[]`, `caption_draft`, `production_notes`, `human_review_checklist`.
- Explicit words-per-minute (WPM) assumption for the ~45-second duration estimate.
- `claim_ledger[]` marks unverified claims honestly if no verified sources were provided.
- Mobile-readable concise on-screen text in Hinglish.
- Clear distinction between analogies and literal engineering facts.

## Hard-Failure Checks
- Must NOT fabricate quotes, statistics, or source URLs.
- Must NOT present unverified claims as confirmed facts.
- Must NOT claim exact caption timestamps before audio is recorded.
