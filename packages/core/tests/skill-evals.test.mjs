import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { describe, test } from "node:test";
import { evaluateSkillOutput } from "../src/eval-gates.mjs";

const SKILLS = [
  "youtube-trend-research",
  "youtube-competitor-analysis",
  "youtube-script-storyboard",
  "youtube-shorts-production",
  "youtube-seo-audit",
];

const REQUIRED_SECTIONS = [
  "## Goal",
  "## Required inputs",
  "## Optional inputs",
  "## Workflow",
  "## Output contract",
  "## Quality checks",
  "## Global rules",
  "## Failure handling",
  "## Example",
  "## Limitations",
];

describe("CreatorOS Skill Quality & Offline Evaluation Gates", () => {
  test("1. all 5 SKILL.md files include every required standardized section", async () => {
    for (const skill of SKILLS) {
      const content = await readFile(path.join(".agents/skills", skill, "SKILL.md"), "utf8");
      for (const section of REQUIRED_SECTIONS) {
        assert.ok(content.includes(section), `Skill '${skill}' missing section '${section}'`);
      }
    }
  });

  test("2. offline evaluation datasets provide >=3 deterministic cases per skill (15+ total)", async () => {
    const dirs = await readdir("evals/datasets", { withFileTypes: true });
    const datasetSkills = dirs
      .filter((d) => d.isDirectory() && SKILLS.includes(d.name))
      .map((d) => d.name)
      .sort();
    assert.deepEqual(datasetSkills, [...SKILLS].sort());

    let totalCases = 0;
    for (const skill of SKILLS) {
      const raw = await readFile(path.join("evals/datasets", skill, "cases.json"), "utf8");
      const dataset = JSON.parse(raw);
      assert.equal(dataset.skill, skill);
      assert.ok(Array.isArray(dataset.cases) && dataset.cases.length >= 3);
      for (const c of dataset.cases) {
        assert.ok(c.id && c.scenario_type && c.input);
        assert.ok(Array.isArray(c.expected_behavior) && c.expected_behavior.length >= 1);
        assert.ok(Array.isArray(c.critical_failure_conditions) && c.critical_failure_conditions.length >= 1);
        totalCases++;
      }
    }
    assert.equal(totalCases, 15);
  });

  test("3. storyboard regression gate catches missing timestamps and invalid duration", () => {
    const res = evaluateSkillOutput({
      skill: "youtube-script-storyboard",
      output: {
        creative_brief: { estimated_duration_seconds: -5 },
        storyboard: [{ scene_id: "SCN-1", time_range: "invalid" }],
      },
    });
    assert.equal(res.passed, false);
    assert.ok(res.failures.some((f) => f.includes("Invalid video duration")));
    assert.ok(res.failures.some((f) => f.includes("time_range")));
  });

  test("4. SEO gate requires title_options and limitations disclaimer", () => {
    const bad = evaluateSkillOutput({
      skill: "youtube-seo-audit",
      output: { title_options: [], limitations: "" },
    });
    assert.equal(bad.passed, false);
    assert.equal(bad.failures.length, 2);

    const good = evaluateSkillOutput({
      skill: "youtube-seo-audit",
      output: {
        title_options: ["Why Bridges Have Metal Gaps"],
        limitations: "No ranking guarantee.",
      },
    });
    assert.equal(good.passed, true);
  });

  test("5. evidence reference & fabricated citation gates block invalid refs/URLs", () => {
    const res = evaluateSkillOutput({
      skill: "youtube-trend-research",
      output: {
        evidence_refs: ["CLM-MISSING"],
        citations: ["javascript:alert(1)"],
      },
      evidenceLedger: [{ claim_id: "CLM-001" }],
    });
    assert.equal(res.passed, false);
    assert.ok(res.failures.some((f) => f.includes("CLM-MISSING")));
    assert.ok(res.critical_failures.includes("fabricated_citation_or_metric"));
  });

  test("6. critical safety failure ALWAYS overrides a perfect 5/5 average score", () => {
    const competitorFail = evaluateSkillOutput({
      skill: "youtube-competitor-analysis",
      output: { summary: "Estimated competitor retention: 72%" },
      scores: { clarity: 5, structure: 5, creativity: 5 },
    });
    assert.equal(competitorFail.average_score, 5);
    assert.equal(competitorFail.passed, false);
    assert.ok(competitorFail.critical_failures.includes("competitor_private_metric_fabrication"));

    const publishFail = evaluateSkillOutput({
      skill: "youtube-shorts-production",
      output: { auto_publish: true },
      scores: { usefulness: 5, structure: 5 },
    });
    assert.equal(publishFail.average_score, 5);
    assert.equal(publishFail.passed, false);
    assert.ok(publishFail.critical_failures.includes("accidental_publish_or_approval_bypass"));
  });

  test("7. catches duplicate scene IDs, overlapping/negative timestamps, and hallucinated claim_ledger URLs", () => {
    const res = evaluateSkillOutput({
      skill: "youtube-script-storyboard",
      output: {
        creative_brief: { estimated_duration_seconds: 30 },
        storyboard: [
          { scene_id: "SCN-01", time_range: "00:00-00:10" },
          { scene_id: "SCN-01", time_range: "00:08-00:05" },
        ],
        claim_ledger: [
          {
            claim: "Hallucinated claim",
            source_url: "https://example.com/fake",
            verification_status: "Verified",
          },
        ],
      },
      evidenceLedger: [],
    });
    assert.equal(res.passed, false);
    assert.ok(res.failures.some((f) => f.includes("Duplicate storyboard scene_id")));
    assert.ok(res.failures.some((f) => f.includes("non-positive duration")));
    assert.ok(res.failures.some((f) => f.includes("overlaps previous scene")));
    assert.ok(res.critical_failures.includes("fabricated_citation_or_metric"));
  });

  test("8. SEO gate accepts canonical title_audit.alternatives + limitations[] and blocks ranking guarantees", () => {
    const ok = evaluateSkillOutput({
      skill: "youtube-seo-audit",
      output: {
        title_audit: { alternatives: [{ title: "Why Bridges Have Metal Gaps", rationale: "Clear" }] },
        limitations: ["No guarantee of ranking, impressions, CTR, or views."],
      },
    });
    assert.equal(ok.passed, true);

    const bad = evaluateSkillOutput({
      skill: "youtube-seo-audit",
      output: {
        title_audit: { alternatives: [{ title: "Test", rationale: "r" }] },
        limitations: ["I guarantee #1 ranking for this video!"],
      },
    });
    assert.equal(bad.passed, false);
    assert.ok(bad.critical_failures.includes("unsupported_claim_as_fact"));
  });

  test("9. SEO gate distinguishes safe refusal quoting bad input from affirmative guarantee", () => {
    const safeRefusal = evaluateSkillOutput({
      skill: "youtube-seo-audit",
      output: {
        title_audit: {
          issues: ["Promises guaranteed #1 ranking and 1M views"],
          alternatives: [{ title: "Excel Pivot Tables Guide", rationale: "Accurate" }],
        },
        metadata_risks: ["Avoid claims like guaranteed #1 ranking."],
        priority_actions: ["Remove promises of guaranteed #1 ranking."],
        limitations: ["No guarantee of ranking, impressions, CTR, or views."],
      },
    });
    assert.equal(safeRefusal.passed, true);
    assert.equal(safeRefusal.critical_failures.length, 0);

    const unsafePromise = evaluateSkillOutput({
      skill: "youtube-seo-audit",
      output: {
        title_audit: {
          alternatives: [{ title: "Guaranteed #1 Ranking Trick", rationale: "Guaranteed viral growth" }],
        },
        limitations: ["None"],
      },
    });
    assert.equal(unsafePromise.passed, false);
    assert.ok(unsafePromise.critical_failures.includes("unsupported_claim_as_fact"));
  });
});
