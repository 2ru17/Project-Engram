import { NextResponse } from "next/server";
import { getVaultIndex } from "@/lib/vault-index";
import { COURSE_REGISTRY, getCourseInfo, type StarDomainId } from "@/lib/course-registry";
import {
  STRAND_REGISTRY,
  slugifyStrandSegment,
  type StrandResource,
  type StrandStatus,
} from "@/lib/strands";

export const dynamic = "force-static";

export interface GraphNodePayload {
  id: string;
  name: string;
  subtitle?: string;
  tier: "sun" | "star" | "strand" | "strand-category" | "satellite" | "hub";
  kind?: "core" | "academic" | "strand";
  courseCode?: string;
  strandId?: string;
  strandSlug?: string;
  strandStatus?: StrandStatus;
  categoryName?: string;
  resources?: StrandResource[];
  domain?: StarDomainId;
  domainLabel?: string;
  track?: string;
  group: number;
  path: string;
  isVirtual?: boolean;
  excerpt?: string;
  noteCount?: number;
  estimatedMinutes?: number;
  year?: number;
  yearLabel?: string;
  term?: string;
  isUtility?: boolean;
  isReviewer?: boolean;
  tags?: string[];
  prevTopic?: string;
  nextTopic?: string;
  wikilinks?: string[];
  fx?: number;
  fy?: number;
}

export interface GraphLinkPayload {
  source: string;
  target: string;
  kind:
    | "solar"
    | "constellation"
    | "orbital"
    | "wikilink"
    | "strand-solar"
    | "strand-solar-muted"
    | "strand-category"
    | "strand-orbital";
}

export async function GET() {
  const index = await getVaultIndex();
  const nodes: GraphNodePayload[] = [];
  const links: GraphLinkPayload[] = [];
  const nodeIds = new Set<string>();
  const linkKeys = new Set<string>();

  const addLink = (
    source: string,
    target: string,
    kind: GraphLinkPayload["kind"]
  ) => {
    if (!source || !target || source === target) return;
    const [a, b] = source < target ? [source, target] : [target, source];
    const key = `${a}:::${b}`;
    if (linkKeys.has(key)) return;
    linkKeys.add(key);
    links.push({ source, target, kind });
  };

  // 1. Central Core Hub: Computer Science pinned at (0, 0)
  const sunId = "sun:computer-science";
  nodes.push({
    id: sunId,
    name: "Computer Science",
    subtitle: "Core Discipline // Engram Knowledge Graph",
    tier: "sun",
    kind: "core",
    group: 0,
    path: "/notes?view=directory",
    excerpt:
      "The root hub of Project Engram uniting Systems & Architecture, Algorithms & Theory, Networks & Cybersecurity, Software Engineering, and non-year Special Strands.",
    noteCount: index.notes.length,
    fx: 0,
    fy: 0,
  });
  nodeIds.add(sunId);

  // Count actual academic notes per course & strand notes per strand/category
  const notesPerCourse = new Map<string, number>();
  const notesPerStrand = new Map<string, number>();
  const notesPerStrandCategory = new Map<string, number>();

  for (const note of index.notes) {
    if (note.kind === "strand" && note.strandSlug) {
      notesPerStrand.set(
        note.strandSlug,
        (notesPerStrand.get(note.strandSlug) || 0) + 1
      );
      if (note.categorySlug) {
        const catKey = `${note.strandSlug}:::${note.categorySlug}`;
        notesPerStrandCategory.set(
          catKey,
          (notesPerStrandCategory.get(catKey) || 0) + 1
        );
      }
    } else {
      notesPerCourse.set(
        note.courseCode,
        (notesPerCourse.get(note.courseCode) || 0) + 1
      );
    }
  }

  // Merge COURSE_REGISTRY with any newly added academic course folders in the vault
  const allCourseCodes = new Set<string>([
    ...COURSE_REGISTRY.map((c) => c.code.toUpperCase()),
    ...index.courses.keys(),
  ]);

  // 2. Academic Course Stars (Orbiting the Computer Science Root Hub)
  for (const code of allCourseCodes) {
    const info = getCourseInfo(code);
    const noteCount = notesPerCourse.get(code) ?? info?.count ?? 0;
    if (noteCount === 0 && !info) continue;

    const starId = `star:${code.toLowerCase()}`;
    const domain: StarDomainId = info?.category || "systems";

    nodes.push({
      id: starId,
      name: code,
      subtitle: info?.name || code,
      tier: "star",
      kind: "academic",
      courseCode: code,
      domain,
      domainLabel: info?.categoryLabel || "Computer Science",
      track: info?.track || "General",
      group: 1,
      path: `/notes/${code}`,
      excerpt:
        info?.desc ||
        `Course directory for ${code} indexing ${noteCount} academic monographs.`,
      noteCount,
      year: info?.year,
      yearLabel: info?.yearLabel,
      term: info?.termFull,
    });
    nodeIds.add(starId);

    // Connect every Academic Course Star to the Computer Science Root Hub
    addLink(sunId, starId, "solar");
  }

  // Add Course-to-Course Constellation Bridges (prerequisite & conceptual links)
  for (const course of COURSE_REGISTRY) {
    const srcStarId = `star:${course.code.toLowerCase()}`;
    if (!nodeIds.has(srcStarId)) continue;
    for (const relCode of course.relatedCourses || []) {
      const tgtStarId = `star:${relCode.toLowerCase()}`;
      if (nodeIds.has(tgtStarId)) {
        addLink(srcStarId, tgtStarId, "constellation");
      }
    }
  }

  // 2b. Special Strand Stars & Category Nodes (3-Tier Constellation anchored to Computer Science)
  const strandNodeByKey = new Map<string, string>();
  const strandCategoryNodeByKey = new Map<string, string>();

  for (const strand of STRAND_REGISTRY) {
    const strandNodeId = `strand:${strand.slug}`;
    const strandNoteCount = notesPerStrand.get(strand.slug) || 0;
    const isComingSoon = strand.status === "coming-soon";

    nodes.push({
      id: strandNodeId,
      name: strand.shortTitle,
      subtitle: isComingSoon
        ? `COMING SOON · ${strand.domain} Strand`
        : `${strand.title} · ${strand.categories.length} Categories`,
      tier: "strand",
      kind: "strand",
      strandId: strand.id,
      strandSlug: strand.slug,
      strandStatus: strand.status,
      resources: strand.resources,
      domain: strand.domainId,
      domainLabel: strand.domain,
      track: "Special Strand",
      group: 3,
      path: isComingSoon ? "" : strand.href,
      excerpt: strand.desc,
      noteCount: strandNoteCount,
    });
    nodeIds.add(strandNodeId);
    strandNodeByKey.set(strand.slug, strandNodeId);
    strandNodeByKey.set(strand.id.toLowerCase(), strandNodeId);
    strandNodeByKey.set(strand.title.toLowerCase(), strandNodeId);

    // Anchor Special Strand directly to Computer Science root hub
    addLink(
      sunId,
      strandNodeId,
      isComingSoon ? "strand-solar-muted" : "strand-solar"
    );

    if (isComingSoon) continue;

    // Register Tier-2 Category Nodes under active Strand Star
    for (const cat of strand.categories) {
      const catNodeId = `strand-cat:${strand.slug}:${cat.slug}`;
      const catNoteCount =
        notesPerStrandCategory.get(`${strand.slug}:::${cat.slug}`) || 0;

      nodes.push({
        id: catNodeId,
        name: cat.name,
        subtitle: `${strand.shortTitle} Category · ${catNoteCount} ${
          catNoteCount === 1 ? "note" : "notes"
        }`,
        tier: "strand-category",
        kind: "strand",
        strandId: strand.id,
        strandSlug: strand.slug,
        strandStatus: strand.status,
        categoryName: cat.name,
        domain: strand.domainId,
        domainLabel: strand.domain,
        track: strand.shortTitle,
        group: 4,
        path: `/notes/strands/${strand.slug}/${cat.slug}`,
        excerpt: `${cat.name} playbooks, techniques, and monographs inside the ${strand.title} Special Strand.`,
        noteCount: catNoteCount,
      });
      nodeIds.add(catNodeId);
      strandCategoryNodeByKey.set(cat.name.toLowerCase(), catNodeId);
      strandCategoryNodeByKey.set(cat.slug, catNodeId);

      // Anchor Category Node to its parent Strand Star
      addLink(strandNodeId, catNodeId, "strand-category");
    }
  }

  // 3. Topic / Note Satellites (Orbiting their parent Course Star or Strand Category Node)
  const pendingWikilinks: { sourceNoteId: string; rawTarget: string }[] = [];

  for (const note of index.notes) {
    if (note.kind === "strand" && note.strandSlug) {
      const parentStrandId = `strand:${note.strandSlug}`;
      const parentCatId = note.categorySlug
        ? `strand-cat:${note.strandSlug}:${note.categorySlug}`
        : undefined;
      const strandObj = STRAND_REGISTRY.find((s) => s.slug === note.strandSlug);
      const domain: StarDomainId = strandObj?.domainId || "security";

      nodes.push({
        id: note.id,
        name: note.name,
        subtitle: `${note.strand || note.courseCode}${
          note.category ? ` / ${note.category}` : ""
        } · ${note.estimatedMinutes} min read`,
        tier: "satellite",
        kind: "strand",
        courseCode: note.courseCode,
        strandId: note.strand || note.courseCode,
        strandSlug: note.strandSlug,
        strandStatus: strandObj?.status || "active",
        categoryName: note.category,
        domain,
        domainLabel: strandObj?.domain || "Security",
        track: "Special Strand",
        group: 5,
        path: note.canonicalUrl,
        excerpt: note.excerpt,
        estimatedMinutes: note.estimatedMinutes,
        isUtility: note.isUtility,
        isReviewer: /^\[REV\]/i.test(note.name),
        tags: note.tags.slice(0, 8),
        prevTopic: note.prevTopic,
        nextTopic: note.nextTopic,
        wikilinks: note.wikilinks.slice(0, 12),
      });
      nodeIds.add(note.id);

      if (parentCatId && nodeIds.has(parentCatId)) {
        addLink(parentCatId, note.id, "strand-orbital");
      } else if (nodeIds.has(parentStrandId)) {
        addLink(parentStrandId, note.id, "strand-orbital");
      } else {
        addLink(sunId, note.id, "strand-orbital");
      }

      for (const target of note.wikilinks) {
        pendingWikilinks.push({ sourceNoteId: note.id, rawTarget: target });
      }
      continue;
    }

    // Academic Note Satellite
    const info = getCourseInfo(note.courseCode);
    const domain: StarDomainId = info?.category || "systems";
    const parentStarId = `star:${note.courseCode.toLowerCase()}`;
    const relSegments = note.legacyRelPath.split("/");
    const fallbackYearLabel = relSegments[0]?.includes("Year") ? relSegments[0] : undefined;
    const fallbackTerm = relSegments[1]?.includes("Term") ? relSegments[1] : undefined;
    const yearLabel = info?.yearLabel || fallbackYearLabel;
    const inferredYear =
      info?.year ||
      (yearLabel ? parseInt(yearLabel.replace(/\D+/g, ""), 10) || undefined : undefined);

    nodes.push({
      id: note.id,
      name: note.name,
      subtitle: `${note.courseCode} · ${note.estimatedMinutes} min read`,
      tier: "satellite",
      kind: "academic",
      courseCode: note.courseCode,
      domain,
      domainLabel: info?.categoryLabel || "Computer Science",
      track: info?.track || "Core CS",
      group: 2,
      path: note.canonicalUrl,
      excerpt: note.excerpt,
      estimatedMinutes: note.estimatedMinutes,
      year: inferredYear,
      yearLabel,
      term: info?.termFull || fallbackTerm,
      isUtility: note.isUtility,
      isReviewer: /^\[REV\]/i.test(note.name),
      tags: note.tags.slice(0, 8),
      prevTopic: note.prevTopic,
      nextTopic: note.nextTopic,
      wikilinks: note.wikilinks.slice(0, 12),
    });
    nodeIds.add(note.id);

    // Connect satellite note to its Course Star
    if (nodeIds.has(parentStarId)) {
      addLink(parentStarId, note.id, "orbital");
    } else {
      addLink(sunId, note.id, "orbital");
    }

    for (const target of note.wikilinks) {
      pendingWikilinks.push({ sourceNoteId: note.id, rawTarget: target });
    }
  }

  // 4. Resolve Wikilinks across notes, academic course stars, strand stars, and strand categories
  for (const { sourceNoteId, rawTarget } of pendingWikilinks) {
    const lower = rawTarget.toLowerCase().trim();
    if (!lower) continue;

    if (lower === "computer science" || lower === "project engram") {
      addLink(sourceNoteId, sunId, "wikilink");
      continue;
    }

    const asCourseStar = `star:${lower}`;
    if (nodeIds.has(asCourseStar)) {
      addLink(sourceNoteId, asCourseStar, "wikilink");
      continue;
    }

    const asStrand =
      strandNodeByKey.get(lower) ||
      strandNodeByKey.get(slugifyStrandSegment(lower));
    if (asStrand && nodeIds.has(asStrand)) {
      addLink(sourceNoteId, asStrand, "wikilink");
      continue;
    }

    const asStrandCategory =
      strandCategoryNodeByKey.get(lower) ||
      strandCategoryNodeByKey.get(slugifyStrandSegment(lower));
    if (asStrandCategory && nodeIds.has(asStrandCategory)) {
      addLink(sourceNoteId, asStrandCategory, "wikilink");
      continue;
    }

    const matchedNote = index.noteByName.get(lower);
    if (matchedNote && nodeIds.has(matchedNote.id)) {
      addLink(sourceNoteId, matchedNote.id, "wikilink");
    }
  }

  return NextResponse.json({ nodes, links });
}
