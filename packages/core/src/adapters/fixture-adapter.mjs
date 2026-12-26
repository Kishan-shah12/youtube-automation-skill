/**
 * Deterministic offline fixture adapter for testing the CreatorOS workflow engine.
 * IMPORTANT: This adapter uses local mock/fixture data ONLY (provider_mode: "fixture").
 * It does NOT call any AI model, search API, or YouTube API, and does NOT fabricate live metrics.
 */
export function createFixtureAdapter() {
  return {
    name: "offline-fixture-adapter",
    mode: "fixture",

    async executeStep({ step, user_input, available_tools }) {
      const toolSet = new Set(available_tools ?? []);
      const missing = (step.optional_external_tools ?? []).filter((t) => !toolSet.has(t));
      const now = "2026-12-27T00:00:00Z";

      switch (step.skill) {
        case "youtube-trend-research":
          return {
            provider_mode: "fixture",
            artifact: {
              hypotheses: [
                {
                  topic: "Why bridges have metal expansion joints",
                  audience_problem: "Everyday civil engineering visible on Indian highways/rail bridges",
                  format: "45s YouTube Short (9:16)",
                  confidence: "low",
                  note: "Fixture hypothesis only; live search not executed.",
                },
              ],
              offline_notice: "No live search/API tools connected in fixture mode.",
            },
            evidence_entries: [
              {
                claim_id: "CLM-001",
                claim_text: "Thermal expansion causes steel and concrete bridge decks to expand and contract with temperature changes (fixture claim pending primary source citation).",
                source_url: null,
                source_title: null,
                publication_date: null,
                retrieval_date: now,
                verification_status: "unverified",
                script_segment: null,
                storyboard_scene: null,
              },
            ],
            evidence_refs: ["CLM-001"],
            validation_results: { valid: true, checks: ["fixture_schema_ok"] },
            warnings: ["Fixture adapter used: live trend research was NOT performed."],
            missing_dependencies: missing,
          };

        case "youtube-competitor-analysis":
          return {
            provider_mode: "fixture",
            artifact: {
              scope: {
                references_supplied: Array.isArray(user_input?.competitor_references)
                  ? user_input.competitor_references.length
                  : 0,
                collection_mode: "fixture_offline",
              },
              opportunity_gaps: ["Explain engineering concepts in plain Hinglish using mobile-friendly diagrams."],
              do_not_copy: ["Avoid reproducing existing creators' scripts, catchphrases, or thumbnail layouts."],
            },
            evidence_entries: [],
            evidence_refs: [],
            validation_results: { valid: true, checks: ["fixture_schema_ok"] },
            warnings: ["Fixture adapter used: no live competitor metadata retrieved; scraping is disabled."],
            missing_dependencies: missing,
          };

        case "youtube-script-storyboard":
          return {
            provider_mode: "fixture",
            artifact: {
              creative_brief: {
                topic: "Why bridges have metal expansion joints",
                language: user_input?.language ?? "Hinglish",
                estimated_duration_seconds: 45,
                wpm_assumption: 130,
              },
              hook_options: [
                "Bridge ke upar drive karte waqt ye metal gaps notice kiye hain? Ye toote nahi hain!",
              ],
              narration_segments: [
                {
                  segment_id: "SEG-01",
                  text: "Garmi mein steel aur concrete failta hai, isliye bridges mein expansion joints hote hain.",
                  claim_refs: ["CLM-001"],
                },
              ],
              storyboard: [
                {
                  scene_id: "SCN-01",
                  time_range: "00:00-00:05",
                  visual: "Diagram of a bridge expansion joint",
                  on_screen_text: "Bridge ke gaps kyun?",
                },
              ],
              claim_ledger_refs: ["CLM-001"],
            },
            evidence_entries: [
              {
                claim_id: "CLM-001",
                claim_text: "Thermal expansion causes steel and concrete bridge decks to expand and contract with temperature changes (fixture claim pending primary source citation).",
                source_url: null,
                source_title: null,
                publication_date: null,
                retrieval_date: now,
                verification_status: "unverified",
                script_segment: "SEG-01",
                storyboard_scene: "SCN-01",
              },
            ],
            evidence_refs: ["CLM-001"],
            validation_results: { valid: true, checks: ["fixture_schema_ok", "duration_estimated"] },
            warnings: ["Fixture adapter used: verify CLM-001 against an engineering textbook/source before recording."],
            missing_dependencies: missing,
          };

        case "youtube-shorts-production":
          return {
            provider_mode: "fixture",
            artifact: {
              project_settings: { aspect_ratio: "9:16", target_duration_seconds: 45 },
              scene_asset_manifest: [
                {
                  scene_id: "SCN-01",
                  description: "Original diagram showing bridge joint gap",
                  rights_status: "pending_creation",
                },
              ],
              caption_spec: { format: "SRT/VTT draft", timing_status: "pending_audio_recording" },
              approval_status: "draft",
              rendered_file: null,
            },
            evidence_entries: [],
            evidence_refs: ["CLM-001"],
            validation_results: { valid: true, checks: ["fixture_schema_ok", "draft_only"] },
            warnings: ["No rendering or media generation tools connected; no video file created."],
            missing_dependencies: missing,
          };

        case "youtube-seo-audit":
          return {
            provider_mode: "fixture",
            artifact: {
              audience_intent: "Students curious about why road/rail bridges have metal gaps.",
              title_options: [
                "Why Bridges Have Metal Gaps (Thermal Expansion Explained)",
                "Bridge Ke Beech Ye Metal Gap Kyun Hota Hai?",
              ],
              metadata_risks: ["Do not use misleading fear words like 'CRACKED' or 'DANGER?'."],
              limitations: "No keyword volume API connected; no ranking or CTR guarantees.",
            },
            evidence_entries: [],
            evidence_refs: ["CLM-001"],
            validation_results: { valid: true, checks: ["fixture_schema_ok", "policy_safe"] },
            warnings: ["Fixture adapter used: no live search-volume data retrieved."],
            missing_dependencies: missing,
          };

        default:
          throw new Error(`Fixture adapter does not support skill '${step.skill}'.`);
      }
    },
  };
}
