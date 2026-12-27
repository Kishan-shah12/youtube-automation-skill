import { execFile } from "node:child_process";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const nodeBin = process.execPath;

const checks = [
  { name: "Canonical skill manifests", script: "scripts/check-skills.mjs" },
  { name: "JSON & internal Markdown links/images", script: "scripts/validate-docs.mjs" },
  { name: "Playbook prototype schema & skill refs", script: "scripts/validate-playbook.mjs" },
  { name: "Workflow engine unit tests", args: ["--test", "packages/core/tests/workflow-engine.test.mjs"] },
  { name: "AI provider abstraction tests (mocked HTTP)", args: ["--test", "packages/core/tests/providers.test.mjs"] },
  { name: "Research & YouTube Data API tests (mocked HTTP)", args: ["--test", "packages/core/tests/research-providers.test.mjs"] },
  { name: "Safe source fetcher SSRF tests", args: ["--test", "packages/core/tests/safe-source-fetcher.test.mjs"] },
  { name: "Skill quality & offline eval gates", args: ["--test", "packages/core/tests/skill-evals.test.mjs"] },
  { name: "Phase 7.5 security regression suite", args: ["--test", "packages/core/tests/security/security-audit.test.mjs"] },
  { name: "MCP server tests (in-memory + stdio)", args: ["--test", "packages/mcp-server/tests/mcp-server.test.mjs"] },
  { name: "Concurrency & state integrity tests", args: ["--test", "packages/mcp-server/tests/concurrency-integrity.test.mjs"] },
];

let failed = false;

for (const check of checks) {
  console.log(`\n=== ${check.name} ===`);
  try {
    const { stdout, stderr } = await execFileAsync(nodeBin, check.args ?? [check.script]);
    if (stdout) process.stdout.write(stdout);
    if (stderr) process.stderr.write(stderr);
  } catch (err) {
    failed = true;
    if (err.stdout) process.stdout.write(err.stdout);
    if (err.stderr) process.stderr.write(err.stderr);
    console.error(`FAIL ${check.name}`);
  }
}

console.log("\n=== SVG asset check ===");
try {
  const svg = await readFile("assets/creatoros-architecture.svg", "utf8");
  if (!svg.trim().startsWith("<svg") || !svg.trim().endsWith("</svg>")) {
    throw new Error("missing root <svg> tags");
  }
  console.log("OK   assets/creatoros-architecture.svg basic structure valid");
} catch (err) {
  failed = true;
  console.error(`FAIL SVG check: ${err.message}`);
}

console.log("\n=== Secret pattern scan ===");
const IGNORE_DIRS = new Set([".git", "node_modules"]);
const SECRET_RE = /(sk-[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{35}|ghp_[A-Za-z0-9]{36}|AKIA[0-9A-Z]{16})/;
const TEXT_EXT = new Set([".md", ".json", ".mjs", ".js", ".ts", ".yml", ".yaml", ".svg", ".txt", ".example"]);

async function scanDir(dir) {
  let hits = 0;
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      hits += await scanDir(full);
    } else if (TEXT_EXT.has(path.extname(entry.name))) {
      const content = await readFile(full, "utf8");
      if (SECRET_RE.test(content)) {
        console.error(`FAIL potential secret pattern in ${full}`);
        hits++;
      }
    }
  }
  return hits;
}

const secretHits = await scanDir(process.cwd());
if (secretHits > 0) {
  failed = true;
} else {
  console.log("OK   No secret patterns detected.");
}

if (failed) {
  console.error("\nOne or more validations failed.");
  process.exit(1);
}

console.log("\nAll local Node.js validations passed (does not test live APIs or cross-agent runtime execution).");
