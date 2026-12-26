import { access, readFile } from "node:fs/promises";
import path from "node:path";

const playbookPath = "playbooks/topic-to-youtube-short/playbook.json";
const statePath = "playbooks/topic-to-youtube-short/example-state.json";
const skillsRoot = ".agents/skills";

let errors = 0;
const fail = (msg) => {
  errors++;
  console.error(`FAIL ${msg}`);
};

const playbook = JSON.parse(await readFile(playbookPath, "utf8"));
const state = JSON.parse(await readFile(statePath, "utf8"));

if (playbook.draft_only !== true) fail("playbook.draft_only must be true");
if (playbook.auto_publish !== false) fail("playbook.auto_publish must be false");
if (!Array.isArray(playbook.steps) || playbook.steps.length !== 8) {
  fail(`expected 8 steps, found ${playbook.steps?.length}`);
}

const produced = new Set(["brief"]);
const humanGates = [];

for (let i = 0; i < playbook.steps.length; i++) {
  const step = playbook.steps[i];
  if (step.step !== i + 1) fail(`step ${step.id} has step=${step.step}, expected ${i + 1}`);
  if (!step.preserves_evidence) fail(`step ${step.id} must preserve evidence`);

  for (const input of step.consumes ?? []) {
    if (!produced.has(input)) fail(`step ${step.id} consumes unknown artifact '${input}'`);
  }

  if (step.type === "skill") {
    if (!step.skill) {
      fail(`skill step ${step.id} missing skill name`);
    } else {
      const skillFile = path.join(skillsRoot, step.skill, "SKILL.md");
      try {
        await access(skillFile);
        console.log(`OK   step ${step.step} skill -> ${step.skill}`);
      } catch {
        fail(`step ${step.id} references missing skill file ${skillFile}`);
      }
    }
  } else if (step.type === "human_gate") {
    humanGates.push(step.id);
    if (!step.requires_human_approval) fail(`human_gate ${step.id} must require human approval`);
    console.log(`OK   step ${step.step} gate  -> ${step.id}`);
  } else {
    fail(`step ${step.id} has invalid type '${step.type}'`);
  }

  if (step.produces) produced.add(step.produces);
}

if (state.playbook_id !== playbook.id) fail("example-state.json playbook_id mismatch");
if (state.draft_only !== true) fail("example-state.json draft_only must be true");
if (!Array.isArray(state.missing_tools)) fail("example-state.json missing_tools must be an array");

for (const gateId of humanGates) {
  if (!(gateId in (state.human_approvals ?? {}))) {
    fail(`example-state.json missing human_approvals entry for '${gateId}'`);
  }
}

if (errors > 0) {
  console.error(`\nPlaybook validation failed with ${errors} error(s).`);
  process.exit(1);
}

console.log(`\nPlaybook '${playbook.id}' (${playbook.status}) validated: ${playbook.steps.length} steps, ${humanGates.length} human approval gates.`);
