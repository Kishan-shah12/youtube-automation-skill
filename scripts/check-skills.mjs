import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const root = ".agents/skills";
const dirs = await readdir(root, { withFileTypes: true });
let failures = 0;

for (const dir of dirs.filter((entry) => entry.isDirectory())) {
  const file = path.join(root, dir.name, "SKILL.md");
  try {
    const content = await readFile(file, "utf8");
    if (!content.startsWith("---\n")) throw new Error("missing YAML frontmatter");
    const end = content.indexOf("\n---\n", 4);
    if (end < 0) throw new Error("frontmatter is not closed");
    const frontmatter = content.slice(4, end);
    if (!/^name:\s*[\w-]+$/m.test(frontmatter)) throw new Error("missing name");
    if (!/^description:\s*.+$/m.test(frontmatter)) throw new Error("missing description");
    console.log(`OK ${dir.name}`);
  } catch (error) {
    failures++;
    console.error(`FAIL ${dir.name}: ${error.message}`);
  }
}
if (failures) process.exit(1);
console.log("Skill frontmatter checks passed. This does not test agent compatibility or workflow quality.");
