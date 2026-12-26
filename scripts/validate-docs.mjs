import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const IGNORE_DIRS = new Set([".git", "node_modules", ".claude"]);

async function walk(dir) {
  const results = [];
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await walk(full)));
    } else {
      results.push(full);
    }
  }
  return results;
}

function stripCodeBlocks(markdown) {
  return markdown.replace(/```[\s\S]*?```/g, "").replace(/`[^`]*`/g, "");
}

function isExternal(href) {
  return /^(https?:|mailto:|tel:|data:)/i.test(href);
}

const files = await walk(ROOT);
const mdFiles = files.filter((f) => f.endsWith(".md"));
const jsonFiles = files.filter((f) => f.endsWith(".json"));
let errors = 0;

// 1. Validate JSON files
for (const file of jsonFiles) {
  const rel = path.relative(ROOT, file);
  try {
    JSON.parse(await readFile(file, "utf8"));
    console.log(`JSON OK   ${rel}`);
  } catch (err) {
    errors++;
    console.error(`JSON FAIL ${rel}: ${err.message}`);
  }
}

// 2. Validate internal Markdown links and HTML img src paths
const mdLinkRe = /!?\[[^\]]*\]\(([^)]+)\)/g;
const imgSrcRe = /<img[^>]+src=["']([^"']+)["']/gi;

for (const file of mdFiles) {
  const rel = path.relative(ROOT, file);
  const raw = await readFile(file, "utf8");
  const cleaned = stripCodeBlocks(raw);
  const refs = [];

  for (const m of cleaned.matchAll(mdLinkRe)) refs.push(m[1].trim());
  for (const m of cleaned.matchAll(imgSrcRe)) refs.push(m[1].trim());

  for (const ref of refs) {
    if (!ref || ref.startsWith("#") || isExternal(ref)) continue;
    const targetPart = ref.split("#")[0].split("?")[0];
    if (!targetPart) continue;
    const resolved = path.resolve(path.dirname(file), targetPart);
    try {
      await stat(resolved);
    } catch {
      errors++;
      console.error(`LINK FAIL ${rel} -> ${ref}`);
    }
  }
}

if (errors > 0) {
  console.error(`\nValidation failed with ${errors} error(s).`);
  process.exit(1);
}

console.log(`\nValidated ${jsonFiles.length} JSON file(s) and ${mdFiles.length} Markdown file(s): all links and image paths OK.`);
