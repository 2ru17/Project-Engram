import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC_ROOT = path.resolve(__dirname, "../..");

async function collectSourceFiles(dir: string): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const results: string[] = [];

  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await collectSourceFiles(fullPath)));
    } else if (entry.isFile() && /\.(ts|tsx|css|mjs)$/.test(entry.name)) {
      results.push(fullPath);
    }
  }

  return results;
}

describe("UI copy integrity & translation guardrails", () => {
  it("declares lang=\"en\" on root <html> so browsers do not auto-translate English UI as Japanese", async () => {
    const layoutPath = path.join(SRC_ROOT, "app", "layout.tsx");
    const layoutSource = await fs.readFile(layoutPath, "utf-8");

    assert.match(layoutSource, /<html\b[^>]*\blang="en"/);
    assert.doesNotMatch(layoutSource, /<html\b[^>]*\blang="ja"/);
  });

  it("renders clean, non-repetitive Curriculum header copy with uniform dot separators", async () => {
    const pagePath = path.join(SRC_ROOT, "app", "page.tsx");
    const pageSource = await fs.readFile(pagePath, "utf-8");

    const curriculumIdx = pageSource.indexOf('id="curriculum"');
    assert.ok(curriculumIdx !== -1, "Expected #curriculum section in src/app/page.tsx");

    const headerSlice = pageSource.slice(curriculumIdx, curriculumIdx + 1600);

    assert.match(headerSlice, />\s*COURSE CURRICULUM\s*</);
    assert.doesNotMatch(headerSlice, /[C]URRICUM/i);
    assert.doesNotMatch(headerSlice, /[S]UBJECT CURRICULUM/i);
    assert.doesNotMatch(headerSlice, /02 \/\/ [C]URRICULUM INDEX/i);
    assert.match(headerSlice, /DEGREE OVERVIEW/);
    assert.match(
      headerSlice,
      /Page \{currentPage \+ 1\} of \{totalPages\} · \{filteredCourses\.length\} Courses · \{TOTAL_MONOGRAPH_COUNT\} Monographs/
    );
  });

  it("contains zero accidental find-and-replace artifacts across src/", async () => {
    const files = await collectSourceFiles(SRC_ROOT);
    assert.ok(files.length > 20, `Expected >20 source files, got ${files.length}`);

    const forbiddenPatterns: Array<{ name: string; regex: RegExp }> = [
      { name: "typo_curricum", regex: /\b[C]URRICUM\b/i },
      { name: "stray_the_page", regex: /\b[T]he Page\b/ },
      { name: "stray_the_courses", regex: /\b[T]he Courses\b/ },
      { name: "stray_the_monographs", regex: /\b[T]he Monographs\b/ },
      { name: "stray_the_notes", regex: /\b[T]he Notes\b/ },
      { name: "stray_the_strands", regex: /\b[T]he Strands\b/ },
      { name: "stray_the_graph", regex: /\b[T]he Graph\b/ },
      { name: "number_plus_the", regex: /\b\d+\s+[T]he\b/ },
    ];

    const violations: string[] = [];

    for (const filePath of files) {
      const rel = path.relative(SRC_ROOT, filePath).split(path.sep).join("/");
      if (rel === "lib/__tests__/copy-integrity.spec.ts") continue;
      const content = await fs.readFile(filePath, "utf-8");
      const lines = content.split(/\r?\n/);

      for (let i = 0; i < lines.length; i++) {
        for (const { name, regex } of forbiddenPatterns) {
          if (regex.test(lines[i])) {
            violations.push(`${rel}:${i + 1} [${name}]: ${lines[i].trim()}`);
          }
        }
      }
    }

    assert.deepEqual(violations, [], `Copy artifacts found:\n${violations.join("\n")}`);
  });
});
