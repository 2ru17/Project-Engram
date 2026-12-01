import { createHash } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { COURSE_REGISTRY, getCourseInfo, type StarDomainId } from "./course-registry";
import {
  STRAND_REGISTRY,
  getStrandInfo,
  getStrandCategoryInfo,
  slugifyStrandSegment,
  type StrandInfo,
  type StrandResource,
  type StrandStatus,
} from "./strands";
import { parseMCQSection } from "./mcq-parser";

export interface NoteFrontmatter {
  id?: string;
  type?: string;
  course?: string;
  strand?: string;
  category?: string;
  topic?: string;
  status?: string;
}

export interface IndexedNote {
  /** Deterministic 0..N-1 index sorted by canonicalSlug.toLowerCase() */
  bitIndex: number;
  /** Lowercase canonical slug, e.g. "csopesy/process management/cpu scheduling" or "strands/ctf/forensics/memory-triage" */
  id: string;
  /** Distinguishes academic curriculum notes from non-year Special Strand notes */
  kind: "academic" | "strand";
  /** Note display name without .md */
  name: string;
  /** Course code in uppercase (or strand id for strand notes), e.g. "CSOPESY" or "CTF" */
  courseCode: string;
  /** Special strand identifier when kind === "strand", e.g. "CTF" */
  strand?: string;
  /** URL-safe strand slug when kind === "strand", e.g. "ctf" */
  strandSlug?: string;
  /** Special strand category display name when kind === "strand", e.g. "Forensics" */
  category?: string;
  /** URL-safe strand category slug when kind === "strand", e.g. "forensics" */
  categorySlug?: string;
  /** Parsed YAML frontmatter fields */
  frontmatter?: NoteFrontmatter;
  /** Relative path inside the course or strand directory without .md */
  courseRelPath: string;
  /** Canonical slug: "<COURSE>/<courseRelPath>" or "strands/<strand-slug>/<category-slug>/<note-slug>" */
  canonicalSlug: string;
  /** Canonical URL path: "/notes/<canonicalSlug>" */
  canonicalUrl: string;
  /** Legacy path relative to Main Notes without .md */
  legacyRelPath: string;
  /** Absolute disk path to the .md file */
  fullPath: string;
  /** Clean text excerpt (~200 chars) */
  excerpt: string;
  /** Word count of the note body */
  wordCount: number;
  /** Number of MCQ questions detected in the note */
  mcqCount: number;
  /** Estimated study time in minutes (reading + MCQs) */
  estimatedMinutes: number;
  /** Whether this is a utility file ([EX], [PS], [QZ], [REV], [HO], [ANS], [SP]) */
  isUtility: boolean;
  /** Outgoing wikilink target names (original case) */
  wikilinks: string[];
  /** Lowercase tag/hub names referenced by #[[Tag]] or tags frontmatter */
  tags: string[];
  /** Previous topic wikilink from References & Navigation, if any */
  prevTopic?: string;
  /** Next topic wikilink from References & Navigation, if any */
  nextTopic?: string;
}

export interface IndexedCourseDir {
  courseCode: string;
  diskPath: string;
  legacyRelPrefix: string;
}

export interface IndexedStrandDir {
  strandId: string;
  strandSlug: string;
  folderName: string;
  diskPath: string;
  strandInfo?: StrandInfo;
}

export interface DirectoryTreeNode {
  name: string;
  path: string;
  courseTitle?: string;
  domain?: StarDomainId;
  domainLabel?: string;
  track?: string;
  count?: number;
  children?: {
    folders: DirectoryTreeNode[];
    files: { name: string; path: string }[];
  };
}

export interface DirectoryStrandCategoryNode {
  name: string;
  slug: string;
  path: string;
  noteCount: number;
  children: {
    folders: DirectoryTreeNode[];
    files: { name: string; path: string }[];
  };
}

export interface DirectoryStrandNode {
  id: string;
  slug: string;
  name: string;
  title: string;
  status: StrandStatus;
  domain: StarDomainId;
  domainLabel: string;
  desc: string;
  path: string;
  noteCount: number;
  resources: StrandResource[];
  categories: DirectoryStrandCategoryNode[];
}

export interface VaultIndex {
  baseContentDir: string;
  courses: Map<string, IndexedCourseDir>;
  strands: Map<string, IndexedStrandDir>;
  notes: IndexedNote[];
  noteByCanonicalId: Map<string, IndexedNote>;
  noteByLegacyId: Map<string, IndexedNote>;
  noteByName: Map<string, IndexedNote>;
  builtAt: number;
}

const YEAR_FOLDER_REGEX = /^(1st|2nd|3rd|4th)\s+Year$/i;
const TERM_FOLDER_REGEX = /^Term\s+\d+$/i;
const UTILITY_PREFIX_REGEX = /^\[(EX|PS|HO|REV|QZ|ANS|SP)\]/i;
const SCRATCH_NOTE_ARTIFACT_REGEX = /^(?:scratch|tmp|draft)[_-]/i;

/** Returns true for temporary chunk or scratch artifact note names excluded from indexing. */
function isIgnoredScratchNoteName(name: string): boolean {
  const trimmed = name.trim();
  return (
    !trimmed ||
    trimmed.includes("_chunk_") ||
    SCRATCH_NOTE_ARTIFACT_REGEX.test(trimmed)
  );
}

type ParsedNoteMetadata = Pick<
  IndexedNote,
  | "frontmatter"
  | "excerpt"
  | "wordCount"
  | "mcqCount"
  | "estimatedMinutes"
  | "isUtility"
  | "wikilinks"
  | "tags"
  | "prevTopic"
  | "nextTopic"
>;

interface CachedFileEntry {
  mtimeMs: number;
  size: number;
  contentHash: string;
  meta: ParsedNoteMetadata;
}

const globalForCache = globalThis as typeof globalThis & {
  __engramFileParseCache?: Map<string, CachedFileEntry>;
};

const fileParseCache: Map<string, CachedFileEntry> =
  globalForCache.__engramFileParseCache ??
  (globalForCache.__engramFileParseCache = new Map<string, CachedFileEntry>());

let cachedVaultIndex: VaultIndex | null = null;
let inflightIndexPromise: Promise<VaultIndex> | null = null;

async function mapConcurrent<T, R>(
  items: T[],
  concurrency: number,
  worker: (item: T) => Promise<R>
): Promise<R[]> {
  if (items.length === 0) return [];
  const results = new Array<R>(items.length);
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

export function isLegacyYearSegment(segment: string): boolean {
  return YEAR_FOLDER_REGEX.test(segment.trim());
}

function isWithinDir(targetPath: string, baseDir: string): boolean {
  const normalizedBase = path.resolve(baseDir) + path.sep;
  const normalizedTarget = path.resolve(targetPath);
  return (
    normalizedTarget.startsWith(normalizedBase) ||
    normalizedTarget === path.resolve(baseDir)
  );
}

async function pathExists(p: string): Promise<boolean> {
  try {
    await fs.access(/*turbopackIgnore: true*/ p);
    return true;
  } catch {
    return false;
  }
}

function parseFrontmatterFields(rawContent: string): NoteFrontmatter | undefined {
  const match = rawContent.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return undefined;
  const fields: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (kv) {
      fields[kv[1].trim().toLowerCase()] = kv[2]
        .trim()
        .replace(/^["']|["']$/g, "");
    }
  }
  return {
    id: fields.id,
    type: fields.type,
    course: fields.course,
    strand: fields.strand,
    category: fields.category,
    topic: fields.topic,
    status: fields.status,
  };
}

async function discoverCourseDirs(baseContentDir: string): Promise<IndexedCourseDir[]> {
  const discovered: IndexedCourseDir[] = [];
  if (!(await pathExists(baseContentDir))) return discovered;

  const topEntries = await fs.readdir(/*turbopackIgnore: true*/ baseContentDir, {
    withFileTypes: true,
  });

  for (const entry of topEntries) {
    if (entry.name.startsWith(".") || !entry.isDirectory()) continue;
    // Strands/ is parsed by the dedicated Special Strands branch
    if (entry.name.toLowerCase() === "strands") continue;

    const topPath = path.join(baseContentDir, entry.name);

    if (YEAR_FOLDER_REGEX.test(entry.name)) {
      // Descend into Year -> Term -> Course
      const yearSubEntries = await fs.readdir(/*turbopackIgnore: true*/ topPath, {
        withFileTypes: true,
      });
      for (const sub of yearSubEntries) {
        if (sub.name.startsWith(".") || !sub.isDirectory()) continue;
        const subPath = path.join(topPath, sub.name);

        if (TERM_FOLDER_REGEX.test(sub.name)) {
          const courseEntries = await fs.readdir(/*turbopackIgnore: true*/ subPath, {
            withFileTypes: true,
          });
          for (const courseEntry of courseEntries) {
            if (courseEntry.name.startsWith(".") || !courseEntry.isDirectory()) continue;
            const courseDiskPath = path.join(subPath, courseEntry.name);
            const legacyRelPrefix = `${entry.name}/${sub.name}/${courseEntry.name}`;
            discovered.push({
              courseCode: courseEntry.name.toUpperCase(),
              diskPath: courseDiskPath,
              legacyRelPrefix,
            });
          }
        } else {
          // Course placed directly under Year folder
          const legacyRelPrefix = `${entry.name}/${sub.name}`;
          discovered.push({
            courseCode: sub.name.toUpperCase(),
            diskPath: subPath,
            legacyRelPrefix,
          });
        }
      }
    } else {
      // Course placed directly at top-level of Main Notes (e.g. future ST courses)
      discovered.push({
        courseCode: entry.name.toUpperCase(),
        diskPath: topPath,
        legacyRelPrefix: entry.name,
      });
    }
  }

  return discovered;
}

async function discoverStrandDirs(baseContentDir: string): Promise<IndexedStrandDir[]> {
  const discovered: IndexedStrandDir[] = [];
  const strandsRoot = path.join(baseContentDir, "Strands");
  if (!(await pathExists(strandsRoot))) return discovered;

  const entries = await fs.readdir(/*turbopackIgnore: true*/ strandsRoot, {
    withFileTypes: true,
  });

  for (const entry of entries) {
    if (entry.name.startsWith(".") || !entry.isDirectory()) continue;
    const strandInfo = getStrandInfo(entry.name);
    discovered.push({
      strandId: strandInfo?.id || entry.name,
      strandSlug: strandInfo?.slug || slugifyStrandSegment(entry.name),
      folderName: entry.name,
      diskPath: path.join(strandsRoot, entry.name),
      strandInfo,
    });
  }

  return discovered;
}

function parseNoteMetadata(
  rawContent: string,
  fileName: string,
  canonicalSlug?: string
): ParsedNoteMetadata {
  const frontmatter = parseFrontmatterFields(rawContent);

  // Strip YAML frontmatter
  const withoutFrontmatter = rawContent.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");

  // Extract tags from #[[Tag]]
  const tags: string[] = [];
  const tagMatches = [...rawContent.matchAll(/#\[\[([^\[\]]+)\]\]/g)];
  for (const m of tagMatches) {
    const t = m[1].split("|")[0].trim().toLowerCase();
    if (t && !tags.includes(t)) tags.push(t);
  }

  // Extract wikilinks [[Target|Alias]]
  const wikilinks: string[] = [];
  const wikiMatches = [...withoutFrontmatter.matchAll(/\[\[([^\[\]]+)\]\]/g)];
  for (const m of wikiMatches) {
    const rawTarget = m[1].split("|")[0].split("#")[0].trim();
    if (rawTarget && !wikilinks.includes(rawTarget)) {
      wikilinks.push(rawTarget);
    }
  }

  // Extract Previous / Next Topic from References & Navigation
  let prevTopic: string | undefined;
  let nextTopic: string | undefined;
  const prevMatch = withoutFrontmatter.match(
    /(?:Previous(?:\s+Topic|\s+Note)?|Prev)\s*:\s*\[\[([^\[\]|#]+)(?:[|#][^\[\]]*)?\]\]/i
  );
  if (prevMatch) prevTopic = prevMatch[1].trim();

  const nextMatch = withoutFrontmatter.match(
    /(?:Next(?:\s+Topic|\s+Note)?)\s*:\s*\[\[([^\[\]|#]+)(?:[|#][^\[\]]*)?\]\]/i
  );
  if (nextMatch) nextTopic = nextMatch[1].trim();

  // Extract assessments via unified Canvas-style parser
  const { articleContent, mcqItems } = parseMCQSection(withoutFrontmatter, canonicalSlug);
  const mcqCount = mcqItems.length;

  // Clean body for excerpt and word count
  const cleanBody = articleContent
    .replace(/> \[!info\] Document Metadata[\s\S]*?(?=\n\n[^>]|$)/i, "")
    .replace(/\u{1F3F7}\uFE0F\s*Tags:.*?\n/giu, "")
    .replace(/\*\*\u{1F3F7}\uFE0F\s*Tags:\*\*.*?\n/giu, "")
    .replace(/\*\*Tags:\*\*.*?\n/gi, "")
    .replace(/[#*`_\[\]>]/g, "")
    .trim();

  const words = cleanBody ? cleanBody.split(/\s+/).length : 0;
  const readingMins = Math.max(2, Math.ceil(words / 200));
  const mcqMins = Math.ceil(mcqCount * 1.2);
  const estimatedMinutes = readingMins + mcqMins;

  const flatExcerpt = cleanBody.replace(/\s+/g, " ").trim();
  const excerpt =
    flatExcerpt.slice(0, 200) + (flatExcerpt.length > 200 ? "..." : "");

  const isUtility =
    UTILITY_PREFIX_REGEX.test(fileName) ||
    /mock|answer|reviewer/i.test(fileName);

  return {
    frontmatter,
    excerpt,
    wordCount: words,
    mcqCount,
    estimatedMinutes,
    isUtility,
    wikilinks,
    tags,
    prevTopic,
    nextTopic,
  };
}

interface DiscoveredNoteFile {
  kind: "academic" | "strand";
  courseCode: string;
  strand?: string;
  strandSlug?: string;
  category?: string;
  categorySlug?: string;
  fullPath: string;
  name: string;
  courseRelPath: string;
  canonicalSlug: string;
  legacyRelPath: string;
}

async function readCachedNoteMetadata(
  item: DiscoveredNoteFile
): Promise<Omit<IndexedNote, "bitIndex"> | null> {
  try {
    const stat = await fs.stat(/*turbopackIgnore: true*/ item.fullPath);
    const cached = fileParseCache.get(item.fullPath);

    let meta: ParsedNoteMetadata;
    if (cached && cached.mtimeMs === stat.mtimeMs && cached.size === stat.size) {
      meta = cached.meta;
    } else {
      const rawContent = await fs.readFile(
        /*turbopackIgnore: true*/ item.fullPath,
        "utf-8"
      );
      const contentHash = createHash("sha256").update(rawContent).digest("hex");

      if (cached && cached.contentHash === contentHash) {
        meta = cached.meta;
        fileParseCache.set(item.fullPath, {
          mtimeMs: stat.mtimeMs,
          size: stat.size,
          contentHash,
          meta,
        });
      } else {
        meta = parseNoteMetadata(rawContent, item.name, item.canonicalSlug);
        fileParseCache.set(item.fullPath, {
          mtimeMs: stat.mtimeMs,
          size: stat.size,
          contentHash,
          meta,
        });
      }
    }

    const resolvedStrand =
      item.kind === "strand" ? item.strand || meta.frontmatter?.strand : undefined;
    const resolvedCategory =
      item.kind === "strand"
        ? item.category || meta.frontmatter?.category
        : undefined;

    return {
      id: item.canonicalSlug.toLowerCase(),
      kind: item.kind,
      name: item.name,
      courseCode: item.courseCode,
      strand: resolvedStrand,
      strandSlug: item.strandSlug,
      category: resolvedCategory,
      categorySlug: item.categorySlug,
      courseRelPath: item.courseRelPath,
      canonicalSlug: item.canonicalSlug,
      canonicalUrl: `/notes/${item.canonicalSlug}`,
      legacyRelPath: item.legacyRelPath,
      fullPath: item.fullPath,
      ...meta,
    };
  } catch (err) {
    console.warn(`[VAULT_INDEX_WARN]: Failed to index ${item.canonicalSlug}:`, err);
    return null;
  }
}

async function buildVaultIndexInternal(): Promise<VaultIndex> {
  const baseContentDir = path.join(process.cwd(), "content", "Main Notes");
  const courses = new Map<string, IndexedCourseDir>();
  const strands = new Map<string, IndexedStrandDir>();
  const discoveredFiles: DiscoveredNoteFile[] = [];

  // 1. Academic branch (1st Year - 4th Year -> Term -> Course)
  const discoveredCourses = await discoverCourseDirs(baseContentDir);
  for (const c of discoveredCourses) {
    courses.set(c.courseCode, c);
  }

  await mapConcurrent(discoveredCourses, 8, async (courseDir) => {
    async function collectCourseFiles(currentDir: string): Promise<void> {
      let entries;
      try {
        entries = await fs.readdir(/*turbopackIgnore: true*/ currentDir, {
          withFileTypes: true,
        });
      } catch (err) {
        console.warn(`[VAULT_INDEX_WARN]: Unable to read dir ${currentDir}:`, err);
        return;
      }

      const subDirs: string[] = [];
      for (const entry of entries) {
        if (entry.name.startsWith(".")) continue;
        const fullPath = path.join(currentDir, entry.name);
        if (entry.isDirectory()) {
          subDirs.push(fullPath);
        } else if (entry.isFile() && entry.name.toLowerCase().endsWith(".md")) {
          const name = entry.name.replace(/\.md$/i, "");
          if (isIgnoredScratchNoteName(name)) {
            continue;
          }

          const courseRelPath = path
            .relative(courseDir.diskPath, fullPath)
            .replace(/\.md$/i, "")
            .replace(/\\/g, "/");
          const canonicalSlug = `${courseDir.courseCode}/${courseRelPath}`;
          const legacyRelPath = `${courseDir.legacyRelPrefix}/${courseRelPath}`;

          discoveredFiles.push({
            kind: "academic",
            courseCode: courseDir.courseCode,
            fullPath,
            name,
            courseRelPath,
            canonicalSlug,
            legacyRelPath,
          });
        }
      }

      if (subDirs.length > 0) {
        await Promise.all(subDirs.map((d) => collectCourseFiles(d)));
      }
    }

    await collectCourseFiles(courseDir.diskPath);
  });

  // 2. Special Strands branch (Strands/<Strand>/<Category>/<Note>.md)
  const discoveredStrands = await discoverStrandDirs(baseContentDir);
  for (const s of discoveredStrands) {
    strands.set(s.strandSlug, s);
  }

  await mapConcurrent(discoveredStrands, 8, async (strandDir) => {
    async function collectStrandFiles(currentDir: string): Promise<void> {
      let entries;
      try {
        entries = await fs.readdir(/*turbopackIgnore: true*/ currentDir, {
          withFileTypes: true,
        });
      } catch (err) {
        console.warn(`[VAULT_INDEX_WARN]: Unable to read strand dir ${currentDir}:`, err);
        return;
      }

      const subDirs: string[] = [];
      for (const entry of entries) {
        if (entry.name.startsWith(".")) continue;
        const fullPath = path.join(currentDir, entry.name);
        if (entry.isDirectory()) {
          subDirs.push(fullPath);
        } else if (entry.isFile() && entry.name.toLowerCase().endsWith(".md")) {
          const name = entry.name.replace(/\.md$/i, "");
          if (isIgnoredScratchNoteName(name)) {
            continue;
          }

          const strandRelPath = path
            .relative(strandDir.diskPath, fullPath)
            .replace(/\.md$/i, "")
            .replace(/\\/g, "/");
          const relParts = strandRelPath.split("/");
          const rawCategory = relParts.length >= 2 ? relParts[0] : "Reference";
          const catInfo = strandDir.strandInfo
            ? getStrandCategoryInfo(strandDir.strandInfo, rawCategory)
            : undefined;
          const categoryName = catInfo?.name || rawCategory;
          const categorySlug = catInfo?.slug || slugifyStrandSegment(rawCategory);

          const nestedParts =
            relParts.length > 2
              ? relParts.slice(1, -1).map(slugifyStrandSegment)
              : [];
          const noteSlug = slugifyStrandSegment(name);
          const canonicalSlug = [
            "strands",
            strandDir.strandSlug,
            categorySlug,
            ...nestedParts,
            noteSlug,
          ].join("/");
          const legacyRelPath = `Strands/${strandDir.folderName}/${strandRelPath}`;

          discoveredFiles.push({
            kind: "strand",
            courseCode: strandDir.strandId,
            strand: strandDir.strandId,
            strandSlug: strandDir.strandSlug,
            category: categoryName,
            categorySlug,
            fullPath,
            name,
            courseRelPath: strandRelPath,
            canonicalSlug,
            legacyRelPath,
          });
        }
      }

      if (subDirs.length > 0) {
        await Promise.all(subDirs.map((d) => collectStrandFiles(d)));
      }
    }

    await collectStrandFiles(strandDir.diskPath);
  });

  const parsedResults = await mapConcurrent(discoveredFiles, 16, readCachedNoteMetadata);
  const rawNotes = parsedResults.filter(
    (n): n is Omit<IndexedNote, "bitIndex"> => n !== null
  );

  // Deterministic ordering by canonicalSlug.toLowerCase() for bitmask stability
  rawNotes.sort((a, b) => a.id.localeCompare(b.id));

  const notes: IndexedNote[] = rawNotes.map((n, idx) => ({
    ...n,
    bitIndex: idx,
  }));

  const noteByCanonicalId = new Map<string, IndexedNote>();
  const noteByLegacyId = new Map<string, IndexedNote>();
  const noteByName = new Map<string, IndexedNote>();

  for (const note of notes) {
    noteByCanonicalId.set(note.id, note);
    noteByLegacyId.set(note.legacyRelPath.toLowerCase(), note);
    // Prefer standard lecture notes over utility files if names collide
    const lowerName = note.name.toLowerCase();
    if (!noteByName.has(lowerName) || !note.isUtility) {
      noteByName.set(lowerName, note);
    }
  }

  return {
    baseContentDir,
    courses,
    strands,
    notes,
    noteByCanonicalId,
    noteByLegacyId,
    noteByName,
    builtAt: Date.now(),
  };
}

export async function getVaultIndex(): Promise<VaultIndex> {
  if (cachedVaultIndex) return cachedVaultIndex;
  if (!inflightIndexPromise) {
    inflightIndexPromise = buildVaultIndexInternal()
      .then((idx) => {
        cachedVaultIndex = idx;
        inflightIndexPromise = null;
        return idx;
      })
      .catch((err) => {
        inflightIndexPromise = null;
        throw err;
      });
  }
  return inflightIndexPromise;
}

export async function buildCourseDirectoryTree(): Promise<{
  folders: DirectoryTreeNode[];
  files: { name: string; path: string }[];
  strands: DirectoryStrandNode[];
}> {
  const index = await getVaultIndex();

  async function buildSubtree(
    dirDiskPath: string,
    canonicalPrefix: string
  ): Promise<{
    folders: DirectoryTreeNode[];
    files: { name: string; path: string }[];
  }> {
    let entries;
    try {
      entries = await fs.readdir(/*turbopackIgnore: true*/ dirDiskPath, {
        withFileTypes: true,
      });
    } catch {
      return { folders: [], files: [] };
    }

    const dirTasks: Promise<DirectoryTreeNode | null>[] = [];
    const files: { name: string; path: string }[] = [];

    for (const entry of entries) {
      if (entry.name.startsWith(".")) continue;
      const fullPath = path.join(dirDiskPath, entry.name);
      const nextCanonical = `${canonicalPrefix}/${entry.name}`;

      if (entry.isDirectory()) {
        dirTasks.push(
          buildSubtree(fullPath, nextCanonical).then((children) =>
            children.folders.length > 0 || children.files.length > 0
              ? {
                  name: entry.name,
                  path: `/notes/${nextCanonical}`,
                  children,
                }
              : null
          )
        );
      } else if (entry.isFile() && entry.name.toLowerCase().endsWith(".md")) {
        const cleanName = entry.name.replace(/\.md$/i, "");
        if (isIgnoredScratchNoteName(cleanName)) {
          continue;
        }
        files.push({
          name: cleanName,
          path: `/notes/${canonicalPrefix}/${cleanName}`,
        });
      }
    }

    const folderResults = await Promise.all(dirTasks);
    const folders = folderResults.filter(
      (f): f is DirectoryTreeNode => f !== null
    );

    folders.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    files.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));

    return { folders, files };
  }

  // Order top-level Course Stars by COURSE_REGISTRY order, then any newly added vault courses
  const registryOrder = new Map<string, number>(
    COURSE_REGISTRY.map((c, idx) => [c.code.toUpperCase(), idx])
  );

  const sortedCourses = [...index.courses.values()].sort((a, b) => {
    const orderA = registryOrder.get(a.courseCode) ?? 999;
    const orderB = registryOrder.get(b.courseCode) ?? 999;
    if (orderA !== orderB) return orderA - orderB;
    return a.courseCode.localeCompare(b.courseCode);
  });

  const subtrees = await mapConcurrent(sortedCourses, 8, async (courseDir) => ({
    courseDir,
    children: await buildSubtree(courseDir.diskPath, courseDir.courseCode),
  }));

  const topFolders: DirectoryTreeNode[] = [];
  for (const { courseDir, children } of subtrees) {
    if (children.folders.length === 0 && children.files.length === 0) continue;

    const info = getCourseInfo(courseDir.courseCode);
    topFolders.push({
      name: courseDir.courseCode,
      path: `/notes/${courseDir.courseCode}`,
      courseTitle: info?.name || courseDir.courseCode,
      domain: info?.category || "systems",
      domainLabel: info?.categoryLabel || "Computer Science",
      track: info?.track || "General",
      count: info?.count,
      children,
    });
  }

  // Build Special Strands tree from STRAND_REGISTRY + indexed strand notes
  const strandNotesByKey = new Map<string, IndexedNote[]>();
  for (const note of index.notes) {
    if (note.kind !== "strand" || !note.strandSlug) continue;
    const catSlug = note.categorySlug || "reference";
    const key = `${note.strandSlug}:::${catSlug}`;
    const list = strandNotesByKey.get(key) || [];
    list.push(note);
    strandNotesByKey.set(key, list);
  }

  const strandTreeNodes: DirectoryStrandNode[] = STRAND_REGISTRY.map((strand) => {
    if (strand.status === "coming-soon") {
      return {
        id: strand.id,
        slug: strand.slug,
        name: strand.shortTitle,
        title: strand.title,
        status: strand.status,
        domain: strand.domainId,
        domainLabel: strand.domain,
        desc: strand.desc,
        path: strand.href,
        noteCount: 0,
        resources: strand.resources,
        categories: [],
      };
    }

    let strandTotalNotes = 0;
    const categories: DirectoryStrandCategoryNode[] = strand.categories.map((cat) => {
      const catNotes = (strandNotesByKey.get(`${strand.slug}:::${cat.slug}`) || [])
        .slice()
        .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));

      strandTotalNotes += catNotes.length;

      return {
        name: cat.name,
        slug: cat.slug,
        path: `/notes/strands/${strand.slug}/${cat.slug}`,
        noteCount: catNotes.length,
        children: {
          folders: [],
          files: catNotes.map((n) => ({
            name: n.name,
            path: n.canonicalUrl,
          })),
        },
      };
    });

    return {
      id: strand.id,
      slug: strand.slug,
      name: strand.shortTitle,
      title: strand.title,
      status: strand.status,
      domain: strand.domainId,
      domainLabel: strand.domain,
      desc: strand.desc,
      path: strand.href,
      noteCount: strandTotalNotes,
      resources: strand.resources,
      categories,
    };
  });

  return { folders: topFolders, files: [], strands: strandTreeNodes };
}

export type ResolvedSlugResult =
  | {
      kind: "redirect";
      redirectUrl: string;
    }
  | {
      kind: "directory";
      courseCode: string;
      title: string;
      canonicalSlugArray: string[];
      items: { name: string; path: string; isDir: boolean; count?: number }[];
      isStrand?: boolean;
      strandInfo?: StrandInfo;
      categoryName?: string;
    }
  | {
      kind: "note";
      courseCode: string;
      title: string;
      fullPath: string;
      canonicalSlugArray: string[];
      note?: IndexedNote;
      siblingDirectoryItems?: { name: string; path: string; isDir: boolean }[];
      isStrand?: boolean;
      strandInfo?: StrandInfo;
      categoryName?: string;
    }
  | {
      kind: "virtual";
      title: string;
      canonicalSlugArray: string[];
      backlinks: { name: string; path: string; courseCode: string }[];
    };

export async function resolveVaultSlug(
  slugArray: string[]
): Promise<ResolvedSlugResult> {
  const index = await getVaultIndex();

  // 1. Detect Legacy 4-Year URLs: /notes/1st Year/Term 1/CCPROG1/... -> /notes/CCPROG1/...
  if (slugArray.length > 0 && isLegacyYearSegment(slugArray[0])) {
    if (slugArray.length >= 3 && TERM_FOLDER_REGEX.test(slugArray[1].trim())) {
      const stripped = slugArray.slice(2);
      return {
        kind: "redirect",
        redirectUrl: `/notes/${stripped.map(encodeURIComponent).join("/")}`,
      };
    }
    if (slugArray.length >= 2 && !TERM_FOLDER_REGEX.test(slugArray[1].trim())) {
      const stripped = slugArray.slice(1);
      return {
        kind: "redirect",
        redirectUrl: `/notes/${stripped.map(encodeURIComponent).join("/")}`,
      };
    }
    return {
      kind: "redirect",
      redirectUrl: "/notes?view=directory",
    };
  }

  // 1b. Special Strands Branch: /notes/strands/<strand-slug>/<category-slug>/<note-slug>
  if (slugArray.length > 0 && slugArray[0].toLowerCase() === "strands") {
    // /notes/strands -> list all active strands
    if (slugArray.length === 1) {
      const items = STRAND_REGISTRY.filter((s) => s.status === "active").map(
        (s) => ({
          name: s.title,
          path: s.href,
          isDir: true,
        })
      );
      return {
        kind: "directory",
        courseCode: "STRANDS",
        title: "Special Strands",
        canonicalSlugArray: ["strands"],
        items,
        isStrand: true,
      };
    }

    const strandInfo = getStrandInfo(slugArray[1]);
    if (strandInfo) {
      // /notes/strands/<strand-slug>
      if (slugArray.length === 2) {
        if (strandInfo.status === "coming-soon") {
          return {
            kind: "directory",
            courseCode: strandInfo.id,
            title: strandInfo.title,
            canonicalSlugArray: ["strands", strandInfo.slug],
            items: [],
            isStrand: true,
            strandInfo,
          };
        }

        const countByCat = new Map<string, number>();
        for (const n of index.notes) {
          if (n.kind === "strand" && n.strandSlug === strandInfo.slug && n.categorySlug) {
            countByCat.set(n.categorySlug, (countByCat.get(n.categorySlug) || 0) + 1);
          }
        }

        const items = strandInfo.categories.map((cat) => ({
          name: cat.name,
          path: `/notes/strands/${strandInfo.slug}/${cat.slug}`,
          isDir: true,
          count: countByCat.get(cat.slug) || 0,
        }));

        return {
          kind: "directory",
          courseCode: strandInfo.id,
          title: strandInfo.title,
          canonicalSlugArray: ["strands", strandInfo.slug],
          items,
          isStrand: true,
          strandInfo,
        };
      }

      const catInfo = getStrandCategoryInfo(strandInfo, slugArray[2]);
      const catSlug = catInfo?.slug || slugifyStrandSegment(slugArray[2]);
      const catName = catInfo?.name || slugArray[2];

      // /notes/strands/<strand-slug>/<category-slug>
      if (slugArray.length === 3) {
        const catNotes = index.notes
          .filter(
            (n) =>
              n.kind === "strand" &&
              n.strandSlug === strandInfo.slug &&
              n.categorySlug === catSlug
          )
          .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));

        return {
          kind: "directory",
          courseCode: strandInfo.id,
          title: `${strandInfo.shortTitle}: ${catName}`,
          canonicalSlugArray: ["strands", strandInfo.slug, catSlug],
          items: catNotes.map((n) => ({
            name: n.name,
            path: n.canonicalUrl,
            isDir: false,
          })),
          isStrand: true,
          strandInfo,
          categoryName: catName,
        };
      }

      // /notes/strands/<strand-slug>/<category-slug>/<note-slug...>
      const noteSegments = slugArray.slice(3).map((seg, i, arr) =>
        slugifyStrandSegment(i === arr.length - 1 ? seg.replace(/\.md$/i, "") : seg)
      );
      const canonicalId = [
        "strands",
        strandInfo.slug,
        catSlug,
        ...noteSegments,
      ].join("/");

      const matchedStrandNote = index.noteByCanonicalId.get(canonicalId);
      if (matchedStrandNote) {
        return {
          kind: "note",
          courseCode: matchedStrandNote.courseCode,
          title: matchedStrandNote.name,
          fullPath: matchedStrandNote.fullPath,
          canonicalSlugArray: matchedStrandNote.canonicalSlug.split("/"),
          note: matchedStrandNote,
          isStrand: true,
          strandInfo,
          categoryName: matchedStrandNote.category || catName,
        };
      }

      // Fallback: match by legacy unslugified path under Strands/
      const legacyKey = [
        "strands",
        strandInfo.folderName.toLowerCase(),
        catName.toLowerCase(),
        ...slugArray.slice(3).map((s) => s.replace(/\.md$/i, "").toLowerCase()),
      ].join("/");
      const legacyNote = index.noteByLegacyId.get(legacyKey);
      if (legacyNote) {
        return {
          kind: "note",
          courseCode: legacyNote.courseCode,
          title: legacyNote.name,
          fullPath: legacyNote.fullPath,
          canonicalSlugArray: legacyNote.canonicalSlug.split("/"),
          note: legacyNote,
          isStrand: true,
          strandInfo,
          categoryName: legacyNote.category || catName,
        };
      }
    }
  }

  // 1c. Shorthand wikilink resolution for active Strand names (e.g. [[CTF]] -> /notes/strands/ctf)
  if (slugArray.length === 1) {
    const directStrand = getStrandInfo(slugArray[0]);
    if (directStrand && directStrand.status === "active") {
      return {
        kind: "redirect",
        redirectUrl: directStrand.href,
      };
    }
  }

  // 2. Canonical Course-Rooted Path: /notes/<COURSE>/...
  const candidateCourse = slugArray[0]?.toUpperCase();
  const courseDir = candidateCourse ? index.courses.get(candidateCourse) : undefined;

  if (courseDir) {
    const subSegments = slugArray.slice(1);
    const targetDiskPath = path.join(courseDir.diskPath, ...subSegments);

    if (!isWithinDir(targetDiskPath, courseDir.diskPath)) {
      return {
        kind: "virtual",
        title: slugArray[slugArray.length - 1] || courseDir.courseCode,
        canonicalSlugArray: slugArray,
        backlinks: [],
      };
    }

    const readDirItems = async (
      dirPath: string,
      canonicalSlugArray: string[]
    ): Promise<{ name: string; path: string; isDir: boolean }[]> => {
      const rawItems = await fs.readdir(
        /*turbopackIgnore: true*/ dirPath,
        { withFileTypes: true }
      );
      const items: { name: string; path: string; isDir: boolean }[] = [];

      for (const entry of rawItems) {
        if (entry.name.startsWith(".")) continue;
        const isDir = entry.isDirectory();
        const cleanName = isDir ? entry.name : entry.name.replace(/\.md$/i, "");
        if (!isDir && !entry.name.toLowerCase().endsWith(".md")) continue;
        if (isIgnoredScratchNoteName(cleanName)) {
          continue;
        }
        items.push({
          name: cleanName,
          path: `/notes/${[...canonicalSlugArray, cleanName].join("/")}`,
          isDir,
        });
      }

      items.sort((a, b) => {
        if (a.isDir !== b.isDir) return a.isDir ? -1 : 1;
        return a.name.localeCompare(b.name, undefined, { numeric: true });
      });

      return items;
    };

    // Prioritize a canonical monograph (`<path>.md`) when a folder and overview note
    // share the same stem (e.g., Folder Note / MOC pattern), while surfacing the
    // sibling folder's children alongside the note.
    const mdCandidate = subSegments.length > 0 ? `${targetDiskPath}.md` : null;
    if (mdCandidate && (await pathExists(mdCandidate))) {
      const canonicalSlugArray = [courseDir.courseCode, ...subSegments];
      const canonicalId = canonicalSlugArray.join("/").toLowerCase();
      let siblingDirectoryItems:
        | { name: string; path: string; isDir: boolean }[]
        | undefined;
      if (await pathExists(targetDiskPath)) {
        const siblingStat = await fs.stat(/*turbopackIgnore: true*/ targetDiskPath);
        if (siblingStat.isDirectory()) {
          siblingDirectoryItems = await readDirItems(
            targetDiskPath,
            canonicalSlugArray
          );
        }
      }
      return {
        kind: "note",
        courseCode: courseDir.courseCode,
        title: path.basename(mdCandidate, ".md"),
        fullPath: mdCandidate,
        canonicalSlugArray,
        note: index.noteByCanonicalId.get(canonicalId),
        siblingDirectoryItems,
      };
    }

    // Check if directory or direct .md file path
    if (await pathExists(targetDiskPath)) {
      const stat = await fs.stat(/*turbopackIgnore: true*/ targetDiskPath);
      if (stat.isDirectory()) {
        const canonicalSlugArray = [courseDir.courseCode, ...subSegments];
        const items = await readDirItems(targetDiskPath, canonicalSlugArray);

        const title =
          subSegments.length === 0
            ? `${courseDir.courseCode}: ${
                getCourseInfo(courseDir.courseCode)?.name || courseDir.courseCode
              }`
            : subSegments[subSegments.length - 1];

        return {
          kind: "directory",
          courseCode: courseDir.courseCode,
          title,
          canonicalSlugArray,
          items,
        };
      }

      if (stat.isFile() && targetDiskPath.toLowerCase().endsWith(".md")) {
        const canonicalSlugArray = [
          courseDir.courseCode,
          ...subSegments.map((s, i) =>
            i === subSegments.length - 1 ? s.replace(/\.md$/i, "") : s
          ),
        ];
        const canonicalId = canonicalSlugArray.join("/").toLowerCase();
        return {
          kind: "note",
          courseCode: courseDir.courseCode,
          title: path.basename(targetDiskPath, ".md"),
          fullPath: targetDiskPath,
          canonicalSlugArray,
          note: index.noteByCanonicalId.get(canonicalId),
        };
      }
    }
  }

  // 3. Fallback: Resolve by Note Name (e.g. wikilink /notes/CPU%20Scheduling or I/O titles)
  const leafName = slugArray[slugArray.length - 1] || "";
  const joinedSlashName = slugArray.join("/");
  const joinedHyphenName = slugArray.join("-");
  const candidateNames = Array.from(
    new Set(
      [
        joinedSlashName,
        joinedHyphenName,
        joinedSlashName.replace(/\//g, "-"),
        leafName,
        leafName.replace(/\//g, "-"),
      ]
        .map((n) => n.trim())
        .filter(Boolean)
    )
  );

  let matchedNote: IndexedNote | undefined;
  for (const candidate of candidateNames) {
    const hit = index.noteByName.get(candidate.toLowerCase());
    if (hit) {
      matchedNote = hit;
      break;
    }
  }

  if (matchedNote) {
    const strandInfo =
      matchedNote.kind === "strand" && matchedNote.strandSlug
        ? getStrandInfo(matchedNote.strandSlug)
        : undefined;
    return {
      kind: "note",
      courseCode: matchedNote.courseCode,
      title: matchedNote.name,
      fullPath: matchedNote.fullPath,
      canonicalSlugArray: matchedNote.canonicalSlug.split("/"),
      note: matchedNote,
      isStrand: matchedNote.kind === "strand",
      strandInfo,
      categoryName: matchedNote.category,
    };
  }

  // 4. Virtual Concept / Constellation Hub with Backlinks
  const hubTitle =
    slugArray.length > 1 && !courseDir ? joinedSlashName : leafName;
  const lowerHubCandidates = new Set(
    [hubTitle, hubTitle.replace(/\//g, "-"), leafName]
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
  );
  const backlinks: { name: string; path: string; courseCode: string }[] = [];

  for (const note of index.notes) {
    const linksToHub =
      lowerHubCandidates.has(note.courseCode.toLowerCase()) ||
      (note.strand ? lowerHubCandidates.has(note.strand.toLowerCase()) : false) ||
      (note.category ? lowerHubCandidates.has(note.category.toLowerCase()) : false) ||
      note.tags.some((t) => lowerHubCandidates.has(t)) ||
      note.wikilinks.some((w) => lowerHubCandidates.has(w.toLowerCase())) ||
      lowerHubCandidates.has("computer science");

    if (linksToHub) {
      backlinks.push({
        name: note.name,
        path: note.canonicalUrl,
        courseCode: note.courseCode,
      });
    }
  }

  return {
    kind: "virtual",
    title: hubTitle,
    canonicalSlugArray: slugArray,
    backlinks,
  };
}
