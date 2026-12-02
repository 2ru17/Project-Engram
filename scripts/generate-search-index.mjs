#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "..");
const CONTENT_MAIN_DIR = path.join(PROJECT_ROOT, "content", "Main Notes");
const OUTPUT_PATH = path.join(PROJECT_ROOT, "public", "search-index.json");

const COURSE_REGISTRY_PATH = path.join(PROJECT_ROOT, "src", "lib", "course-registry.ts");
const STRANDS_REGISTRY_PATH = path.join(PROJECT_ROOT, "src", "lib", "strands.ts");
const SIMULATOR_REGISTRY_PATH = path.join(PROJECT_ROOT, "src", "lib", "simulator-registry.ts");

const YEAR_FOLDER_REGEX = /^(1st|2nd|3rd|4th)\s+Year$/i;
const TERM_FOLDER_REGEX = /^Term\s+\d+$/i;
const SCRATCH_NOTE_ARTIFACT_REGEX = /^(?:scratch|tmp|draft)[_-]/i;
const CONCURRENCY_LIMIT = 16;
const MAX_EXCERPT_LEN = 128;
const MAX_TAGS = 6;

function slugifyStrandSegment(input) {
  return String(input || "")
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function isIgnoredScratchNoteName(name) {
  const trimmed = String(name || "").trim();
  return (
    !trimmed ||
    trimmed.includes("_chunk_") ||
    SCRATCH_NOTE_ARTIFACT_REGEX.test(trimmed)
  );
}

async function pathExists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function mapConcurrent(items, concurrency, worker) {
  if (items.length === 0) return [];
  const results = new Array(items.length);
  let cursor = 0;
  const workerCount = Math.min(Math.max(1, concurrency), items.length);

  await Promise.all(
    Array.from({ length: workerCount }, async () => {
      while (true) {
        const idx = cursor++;
        if (idx >= items.length) break;
        results[idx] = await worker(items[idx]);
      }
    })
  );
  return results;
}

/**
 * Pure static TypeScript AST literal evaluator (no eval/vm) to read
 * COURSE_REGISTRY, STRAND_REGISTRY, and SIMULATOR_REGISTRY from src/lib/.
 */
function evalAstLiteral(node, helpers = {}) {
  if (!node) return undefined;

  if (ts.isAsExpression(node) || ts.isSatisfiesExpression(node) || ts.isParenthesizedExpression(node)) {
    return evalAstLiteral(node.expression, helpers);
  }
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    return node.text;
  }
  if (ts.isNumericLiteral(node)) {
    return Number(node.text);
  }
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
  if (node.kind === ts.SyntaxKind.NullKeyword) return null;

  if (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.MinusToken) {
    const val = evalAstLiteral(node.operand, helpers);
    return typeof val === "number" ? -val : undefined;
  }

  if (ts.isArrayLiteralExpression(node)) {
    return node.elements.map((el) => evalAstLiteral(el, helpers));
  }

  if (ts.isObjectLiteralExpression(node)) {
    const obj = {};
    for (const prop of node.properties) {
      if (ts.isPropertyAssignment(prop)) {
        let key;
        if (ts.isIdentifier(prop.name) || ts.isStringLiteral(prop.name) || ts.isNumericLiteral(prop.name)) {
          key = prop.name.text;
        }
        if (key !== undefined) {
          obj[key] = evalAstLiteral(prop.initializer, helpers);
        }
      }
    }
    return obj;
  }

  if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
    const fn = helpers[node.expression.text];
    if (typeof fn === "function") {
      const args = node.arguments.map((arg) => evalAstLiteral(arg, helpers));
      return fn(...args);
    }
  }

  return undefined;
}

async function extractConstFromTs(filePath, exportName, helpers = {}) {
  const sourceText = await fs.readFile(filePath, "utf-8");
  const sourceFile = ts.createSourceFile(filePath, sourceText, ts.ScriptTarget.Latest, true);
  let found;

  function visit(node) {
    if (found !== undefined) return;
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text === exportName && node.initializer) {
      found = evalAstLiteral(node.initializer, helpers);
      return;
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
  return found;
}

function parseFrontmatterFields(rawContent) {
  const match = rawContent.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return {};
  const fields = {};
  for (const line of match[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (kv) {
      fields[kv[1].trim().toLowerCase()] = kv[2]
        .trim()
        .replace(/^["']|["']$/g, "");
    }
  }
  return fields;
}

function extractTags(rawContent, extraTags = []) {
  const seen = new Set();
  const tags = [];
  const pushTag = (raw) => {
    const clean = String(raw || "")
      .trim()
      .toLowerCase()
      .replace(/^#+/, "");
    if (!clean || clean === "computer science" || seen.has(clean)) return;
    seen.add(clean);
    tags.push(clean);
  };

  for (const extra of extraTags) pushTag(extra);

  for (const m of rawContent.matchAll(/#\[\[([^\[\]]+)\]\]/g)) {
    const t = m[1].split("|")[0];
    pushTag(t);
    if (tags.length >= MAX_TAGS) break;
  }

  return tags.slice(0, MAX_TAGS);
}

/**
 * Strips YAML frontmatter, metadata callouts, assessment sections, fenced code,
 * LaTeX equations, HTML tags, tables, and Markdown syntax for a crisp excerpt.
 */
function buildCleanExcerpt(rawContent, maxLen = MAX_EXCERPT_LEN) {
  let text = String(rawContent || "").replace(/\r\n/g, "\n");

  // 1. Strip YAML frontmatter
  text = text.replace(/^---\n[\s\S]*?\n---\n?/, "");

  // 2. Truncate before assessments or References & Navigation footer
  text = text.replace(
    /^##+\s*(?:Multiple Choice Questions|5\.\s*Comprehensive Practice Exam|References\s*&\s*Navigation)\b[\s\S]*$/im,
    ""
  );

  // 3. Strip Document Metadata callout block (all contiguous '>' lines) & Tags lines
  text = text.replace(/^>\s*\[!info\]\s*Document Metadata[^\n]*(?:\n>[^\n]*)*/gim, "\n");
  text = text.replace(/^>\s*\*\*(?:Course|Strand|Category|Topic|Status|Module|Term|Type):\*\*[^\n]*$/gim, "");
  text = text.replace(/`?=this\.[a-z0-9_-]+`?/gi, "");
  text = text.replace(/^\*\*Tags:\*\*.*$/gim, "");
  text = text.replace(/^Tags:.*$/gim, "");

  // 4. Strip fenced code blocks (including mermaid, simulator, circuit, code)
  text = text.replace(/```[\s\S]*?```/g, " ");
  text = text.replace(/~~~[\s\S]*?~~~/g, " ");

  // 5. Strip display & inline LaTeX math noise
  text = text.replace(/\$\$[\s\S]*?\$\$/g, " ");
  text = text.replace(/\$[^$\n]{1,200}\$/g, " ");

  // 6. Strip Markdown tables and horizontal rules
  text = text.replace(/^\s*[-*_]{3,}\s*$/gm, " ");
  text = text.replace(/^\s*\|?[\s:-]+\|[\s|:-]*$/gm, " ");
  text = text.replace(/^\s*\|.*\|\s*$/gm, " ");

  // 7. Strip Obsidian callout markers, headings, images, links, wikilinks, HTML
  text = text.replace(/!\[[^\]]*\]\([^)]*\)/g, " ");
  text = text.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");
  text = text.replace(/#\[\[([^\[\]|]+)(?:\|([^\[\]]+))?\]\]/g, "");
  text = text.replace(/\[\[([^\[\]|]+)(?:\|([^\[\]]+))?\]\]/g, (_, target, alias) => alias || target);
  text = text.replace(/<[^>]+>/g, " ");
  text = text.replace(/^>\s*\[![^\]]+\]\s*/gm, "");
  text = text.replace(/^#{1,6}\s+.*$/gm, " ");
  text = text.replace(/\*\*([^*]+)\*\*/g, "$1");
  text = text.replace(/__([^_]+)__/g, "$1");
  text = text.replace(/(?<!\w)\*([^*\n]+)\*(?!\w)/g, "$1");
  text = text.replace(/[`~>#]/g, " ");
  text = text.replace(/^\s*[-+*]\s+/gm, " ");
  text = text.replace(/^\s*\d+\.\s+/gm, " ");

  // 8. Collapse whitespace and clip cleanly at word boundary
  text = text.replace(/\s+/g, " ").trim();
  if (text.length <= maxLen) return text;
  const clipped = text.slice(0, maxLen).replace(/\s+\S*$/, "").trim();
  return (clipped || text.slice(0, maxLen)).trim() + "...";
}

function encodeCanonicalHref(canonicalSlug) {
  return (
    "/notes/" +
    canonicalSlug
      .split("/")
      .map((seg) => encodeURIComponent(seg))
      .join("/")
  );
}

async function discoverCourseDirs(baseContentDir) {
  const discovered = [];
  if (!(await pathExists(baseContentDir))) return discovered;

  const topEntries = await fs.readdir(baseContentDir, { withFileTypes: true });
  for (const entry of topEntries) {
    if (entry.name.startsWith(".") || !entry.isDirectory()) continue;
    if (entry.name.toLowerCase() === "strands") continue;

    const topPath = path.join(baseContentDir, entry.name);
    if (YEAR_FOLDER_REGEX.test(entry.name)) {
      const yearSubEntries = await fs.readdir(topPath, { withFileTypes: true });
      for (const sub of yearSubEntries) {
        if (sub.name.startsWith(".") || !sub.isDirectory()) continue;
        const subPath = path.join(topPath, sub.name);
        if (TERM_FOLDER_REGEX.test(sub.name)) {
          const courseEntries = await fs.readdir(subPath, { withFileTypes: true });
          for (const courseEntry of courseEntries) {
            if (courseEntry.name.startsWith(".") || !courseEntry.isDirectory()) continue;
            discovered.push({
              courseCode: courseEntry.name.toUpperCase(),
              diskPath: path.join(subPath, courseEntry.name),
            });
          }
        } else {
          discovered.push({
            courseCode: sub.name.toUpperCase(),
            diskPath: subPath,
          });
        }
      }
    } else {
      discovered.push({
        courseCode: entry.name.toUpperCase(),
        diskPath: topPath,
      });
    }
  }

  return discovered;
}

async function discoverStrandDirs(baseContentDir, strandList) {
  const discovered = [];
  const strandsRoot = path.join(baseContentDir, "Strands");
  if (!(await pathExists(strandsRoot))) return discovered;

  const entries = await fs.readdir(strandsRoot, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith(".") || !entry.isDirectory()) continue;
    const lower = entry.name.toLowerCase();
    const slug = slugifyStrandSegment(entry.name);
    const strandInfo = strandList.find(
      (s) =>
        s.slug.toLowerCase() === slug ||
        s.id.toLowerCase() === lower ||
        s.folderName.toLowerCase() === lower
    );
    discovered.push({
      strandId: strandInfo?.id || entry.name,
      strandSlug: strandInfo?.slug || slug,
      folderName: entry.name,
      diskPath: path.join(strandsRoot, entry.name),
      strandInfo,
    });
  }
  return discovered;
}

async function collectMarkdownFiles(dirPath) {
  const collected = [];
  async function walk(currentDir) {
    let entries;
    try {
      entries = await fs.readdir(currentDir, { withFileTypes: true });
    } catch {
      return;
    }
    const subDirs = [];
    for (const entry of entries) {
      if (entry.name.startsWith(".")) continue;
      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        subDirs.push(fullPath);
      } else if (entry.isFile() && entry.name.toLowerCase().endsWith(".md")) {
        const name = entry.name.replace(/\.md$/i, "");
        if (!isIgnoredScratchNoteName(name)) {
          collected.push({ fullPath, name });
        }
      }
    }
    if (subDirs.length > 0) {
      await Promise.all(subDirs.map((d) => walk(d)));
    }
  }
  await walk(dirPath);
  return collected;
}

async function main() {
  const startedAt = Date.now();

  const [courseRegistry, strandRegistry, simulatorRegistry] = await Promise.all([
    extractConstFromTs(COURSE_REGISTRY_PATH, "COURSE_REGISTRY"),
    extractConstFromTs(STRANDS_REGISTRY_PATH, "STRAND_REGISTRY", {
      makeCategories: (names) =>
        (Array.isArray(names) ? names : []).map((name) => ({
          name,
          slug: slugifyStrandSegment(name),
        })),
    }),
    extractConstFromTs(SIMULATOR_REGISTRY_PATH, "SIMULATOR_REGISTRY"),
  ]);

  const courses = Array.isArray(courseRegistry) ? courseRegistry : [];
  const strands = Array.isArray(strandRegistry) ? strandRegistry : [];
  const simulators =
    simulatorRegistry && typeof simulatorRegistry === "object"
      ? Object.values(simulatorRegistry)
      : [];

  const courseInfoByCode = new Map(
    courses.map((c) => [String(c.code || "").toUpperCase(), c])
  );

  const records = [];

  // 1. Course records
  for (const c of courses) {
    const code = String(c.code || "").toUpperCase();
    if (!code) continue;
    records.push({
      title: `${code} — ${c.name}`,
      slug: `star:${code.toLowerCase()}`,
      href: c.href || `/notes/${encodeURIComponent(code)}`,
      kind: "course",
      courseOrStrand: code,
      category: c.categoryLabel || c.category || "Computer Science",
      tags: [
        code.toLowerCase(),
        String(c.category || "").toLowerCase(),
        String(c.track || "").toLowerCase(),
      ].filter(Boolean),
      excerpt: buildCleanExcerpt(c.desc || "", MAX_EXCERPT_LEN),
    });
  }

  // 2. Special Strand records
  for (const s of strands) {
    if (!s?.slug) continue;
    const isComingSoon = s.status === "coming-soon";
    const catTags = Array.isArray(s.categories)
      ? s.categories.slice(0, 4).map((cat) => String(cat.name || "").toLowerCase())
      : [];
    records.push({
      title: s.title || s.shortTitle || s.id,
      slug: `strand:${s.slug}`,
      href: isComingSoon
        ? `/notes?view=graph&focus=${encodeURIComponent(`strand:${s.slug}`)}`
        : s.href || `/notes/strands/${encodeURIComponent(s.slug)}`,
      kind: "strand",
      courseOrStrand: s.shortTitle || s.id,
      category: isComingSoon ? `${s.domain || "Strand"} · Coming Soon` : s.domain || "Special Strand",
      tags: Array.from(
        new Set([
          String(s.slug).toLowerCase(),
          String(s.domain || "").toLowerCase(),
          "strand",
          ...catTags,
        ].filter(Boolean))
      ).slice(0, MAX_TAGS),
      excerpt: buildCleanExcerpt(s.desc || "", MAX_EXCERPT_LEN),
    });
  }

  // 3. Simulator records
  for (const sim of simulators) {
    if (!sim?.id) continue;
    const primaryCourse = Array.isArray(sim.courses) && sim.courses[0] ? sim.courses[0] : sim.domainLabel || "Simulator";
    const simTags = Array.from(
      new Set([
        ...(Array.isArray(sim.courses) ? sim.courses.map((c) => String(c).toLowerCase()) : []),
        String(sim.domain || "").toLowerCase(),
        "simulator",
      ].filter(Boolean))
    ).slice(0, MAX_TAGS);

    records.push({
      title: sim.title || sim.id,
      slug: sim.id,
      href: `/simulators?sim=${encodeURIComponent(sim.id)}`,
      kind: "simulator",
      courseOrStrand: primaryCourse,
      category: sim.category || sim.domainLabel || "Interactive Simulator",
      tags: simTags,
      excerpt: buildCleanExcerpt(sim.description || "", MAX_EXCERPT_LEN),
    });
  }

  // 4. Academic notes
  const discoveredCourses = await discoverCourseDirs(CONTENT_MAIN_DIR);
  const academicTasks = [];
  for (const courseDir of discoveredCourses) {
    const files = await collectMarkdownFiles(courseDir.diskPath);
    for (const file of files) {
      const courseRelPath = path
        .relative(courseDir.diskPath, file.fullPath)
        .replace(/\.md$/i, "")
        .replace(/\\/g, "/");
      const canonicalSlug = `${courseDir.courseCode}/${courseRelPath}`;
      const relParts = courseRelPath.split("/");
      const moduleCategory =
        relParts.length > 1
          ? relParts[0]
          : courseInfoByCode.get(courseDir.courseCode)?.categoryLabel || "Monograph";

      academicTasks.push({
        kind: "note",
        title: file.name,
        fullPath: file.fullPath,
        canonicalSlug,
        courseOrStrand: courseDir.courseCode,
        category: moduleCategory,
      });
    }
  }

  // 5. Special Strand notes
  const discoveredStrands = await discoverStrandDirs(CONTENT_MAIN_DIR, strands);
  const strandTasks = [];
  for (const strandDir of discoveredStrands) {
    const files = await collectMarkdownFiles(strandDir.diskPath);
    for (const file of files) {
      const strandRelPath = path
        .relative(strandDir.diskPath, file.fullPath)
        .replace(/\.md$/i, "")
        .replace(/\\/g, "/");
      const relParts = strandRelPath.split("/");
      const rawCategory = relParts.length >= 2 ? relParts[0] : "Reference";
      const catInfo = Array.isArray(strandDir.strandInfo?.categories)
        ? strandDir.strandInfo.categories.find(
            (c) =>
              c.slug === slugifyStrandSegment(rawCategory) ||
              c.name.toLowerCase() === rawCategory.toLowerCase()
          )
        : undefined;
      const categoryName = catInfo?.name || rawCategory;
      const categorySlug = catInfo?.slug || slugifyStrandSegment(rawCategory);
      const nestedParts =
        relParts.length > 2
          ? relParts.slice(1, -1).map(slugifyStrandSegment)
          : [];
      const noteSlug = slugifyStrandSegment(file.name);
      const canonicalSlug = [
        "strands",
        strandDir.strandSlug,
        categorySlug,
        ...nestedParts,
        noteSlug,
      ].join("/");

      strandTasks.push({
        kind: "strand-note",
        title: file.name,
        fullPath: file.fullPath,
        canonicalSlug,
        courseOrStrand: strandDir.strandId,
        category: categoryName,
      });
    }
  }

  const noteTasks = [...academicTasks, ...strandTasks];
  const noteRecords = await mapConcurrent(noteTasks, CONCURRENCY_LIMIT, async (task) => {
    try {
      const raw = await fs.readFile(task.fullPath, "utf-8");
      const fm = parseFrontmatterFields(raw);
      const extraTags = [
        task.courseOrStrand,
        task.kind === "strand-note" ? "strand" : "",
        fm.type && fm.type !== "note" ? fm.type : "",
        fm.category || "",
      ].filter(Boolean);

      return {
        title: task.title,
        slug: task.canonicalSlug.toLowerCase(),
        href: encodeCanonicalHref(task.canonicalSlug),
        kind: task.kind,
        courseOrStrand: task.courseOrStrand,
        category: fm.category || task.category,
        tags: extractTags(raw, extraTags),
        excerpt: buildCleanExcerpt(raw, MAX_EXCERPT_LEN),
      };
    } catch {
      return null;
    }
  });

  for (const rec of noteRecords) {
    if (rec) records.push(rec);
  }

  // Deterministic sort: courses, strands, simulators, strand-notes, notes (alphabetical within each)
  const kindOrder = {
    course: 0,
    strand: 1,
    simulator: 2,
    "strand-note": 3,
    note: 4,
  };
  records.sort((a, b) => {
    const ko = (kindOrder[a.kind] ?? 9) - (kindOrder[b.kind] ?? 9);
    if (ko !== 0) return ko;
    return a.slug.localeCompare(b.slug);
  });

  await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  const payload = JSON.stringify(records);
  await fs.writeFile(OUTPUT_PATH, payload, "utf-8");

  const counts = records.reduce((acc, r) => {
    acc[r.kind] = (acc[r.kind] || 0) + 1;
    return acc;
  }, {});
  const bytes = Buffer.byteLength(payload, "utf-8");
  const kb = (bytes / 1024).toFixed(1);
  const elapsedMs = Date.now() - startedAt;

  console.log(
    `[generate:search] Wrote ${records.length} records to public/search-index.json (${bytes} bytes / ${kb} KB) in ${elapsedMs}ms — ` +
      `courses:${counts.course || 0}, strands:${counts.strand || 0}, simulators:${counts.simulator || 0}, strand-notes:${counts["strand-note"] || 0}, notes:${counts.note || 0}`
  );
}

main().catch((err) => {
  console.error("[generate:search] Failed:", err);
  process.exit(1);
});
