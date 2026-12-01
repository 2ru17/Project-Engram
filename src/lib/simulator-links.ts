import { getCourseInfo } from "./course-registry";
import {
  SIMULATOR_LIST,
  SIMULATOR_REGISTRY,
  type SimulatorMeta,
} from "./simulator-registry";
import { getStrandCategoryInfo, getStrandInfo, slugifyStrandSegment } from "./strands";

export interface StrandCategoryRef {
  strandId: string;
  strandSlug: string;
  categoryName: string;
  categorySlug: string;
  label: string;
  href: string;
}

export interface SimulatorLinkEntry {
  simulatorId: string;
  courses: string[];
  strandCategories: StrandCategoryRef[];
  /** Higher priority surfaces flagship v2 workbenches first in compact note rail cards */
  priority: number;
}

export interface RelatedTheoryLink {
  kind: "course" | "strand";
  code: string;
  label: string;
  title: string;
  href: string;
}

export interface NoteBridgeContext {
  courseCode?: string;
  strandSlug?: string;
  categorySlug?: string;
  categoryName?: string;
}

function makeCtfCategory(categoryName: string): StrandCategoryRef {
  const strand = getStrandInfo("ctf");
  const cat = strand ? getStrandCategoryInfo(strand, categoryName) : undefined;
  const strandId = strand?.id || "CTF";
  const strandSlug = strand?.slug || "ctf";
  const resolvedName = cat?.name || categoryName;
  const resolvedSlug = cat?.slug || slugifyStrandSegment(categoryName);

  return {
    strandId,
    strandSlug,
    categoryName: resolvedName,
    categorySlug: resolvedSlug,
    label: `${strandId} · ${resolvedName}`,
    href: `/notes/strands/${strandSlug}/${resolvedSlug}`,
  };
}

const CTF_CRYPTOGRAPHY = makeCtfCategory("Cryptography");
const CTF_FORENSICS = makeCtfCategory("Forensics");
const CTF_BINARY_EXPLOITATION = makeCtfCategory("Binary Exploitation");
const CTF_REVERSE_ENGINEERING = makeCtfCategory("Reverse Engineering");
const CTF_WEB_SECURITY = makeCtfCategory("Web Security");
const CTF_SCRIPTING_MISC = makeCtfCategory("Scripting and Misc");

/**
 * Bidirectional mapping connecting all 29 interactive simulators in `src/components/simulators/`
 * to their corresponding academic course hubs and Special Strand (CTF) categories.
 */
export const SIMULATOR_LINKS: Record<string, SimulatorLinkEntry> = {
  "avalanche-crypto": {
    simulatorId: "avalanche-crypto",
    courses: ["NSSECU1", "NSSECU2", "NSSECU3"],
    strandCategories: [CTF_CRYPTOGRAPHY],
    priority: 100,
  },
  "security-lab": {
    simulatorId: "security-lab",
    courses: ["NSSECU1", "NSSECU2", "NSSECU3", "CSSECDV"],
    strandCategories: [CTF_CRYPTOGRAPHY],
    priority: 85,
  },
  "appsec-sanitizer": {
    simulatorId: "appsec-sanitizer",
    courses: ["CSSECDV", "NSSECU1", "NSSECU2", "NSSECU3", "CCAPDEV"],
    strandCategories: [CTF_WEB_SECURITY],
    priority: 95,
  },
  "graph-algorithm-arena": {
    simulatorId: "graph-algorithm-arena",
    courses: ["CCDSALG", "CCDSTRU", "CSALGCM", "CSINTSY"],
    strandCategories: [],
    priority: 100,
  },
  "algo-visualizer": {
    simulatorId: "algo-visualizer",
    courses: ["CCDSALG", "CSALGCM", "CSMATH1", "CSMATH2", "CSINTSY"],
    strandCategories: [],
    priority: 85,
  },
  "sorting-bench": {
    simulatorId: "sorting-bench",
    courses: ["CCDSALG", "CSALGCM", "CSMATH1"],
    strandCategories: [],
    priority: 80,
  },
  "automata-tape": {
    simulatorId: "automata-tape",
    courses: ["CSALGCM", "CCICOMP", "CSMODEL"],
    strandCategories: [CTF_SCRIPTING_MISC],
    priority: 90,
  },
  "stats-modeling": {
    simulatorId: "stats-modeling",
    courses: ["STT101A", "CSMODEL"],
    strandCategories: [],
    priority: 90,
  },
  "virtual-memory-page": {
    simulatorId: "virtual-memory-page",
    courses: ["CSOPESY", "NSDSYST"],
    strandCategories: [CTF_BINARY_EXPLOITATION, CTF_REVERSE_ENGINEERING],
    priority: 100,
  },
  "page-replacement": {
    simulatorId: "page-replacement",
    courses: ["CSOPESY", "CSARCH2"],
    strandCategories: [],
    priority: 80,
  },
  "cpu-scheduler": {
    simulatorId: "cpu-scheduler",
    courses: ["CSOPESY", "NSDSYST"],
    strandCategories: [],
    priority: 90,
  },
  "distributed-consensus": {
    simulatorId: "distributed-consensus",
    courses: ["NSDSYST", "CSSWENG", "CSOPESY"],
    strandCategories: [],
    priority: 85,
  },
  "tcp-congestion": {
    simulatorId: "tcp-congestion",
    courses: ["CSNETWK", "NSCOM01", "NSCOM02", "NSCOM03"],
    strandCategories: [CTF_FORENSICS],
    priority: 100,
  },
  "tcp-flow": {
    simulatorId: "tcp-flow",
    courses: ["CSNETWK", "NSCOM01", "NSCOM02", "NSCOM03"],
    strandCategories: [CTF_FORENSICS],
    priority: 85,
  },
  "network-lab": {
    simulatorId: "network-lab",
    courses: ["CSNETWK", "NSCOM01", "NSCOM02", "NSCOM03"],
    strandCategories: [CTF_FORENSICS],
    priority: 80,
  },
  "pipeline-hazard": {
    simulatorId: "pipeline-hazard",
    courses: ["CSARCH1", "CSARCH2", "LBYARCH"],
    strandCategories: [CTF_REVERSE_ENGINEERING],
    priority: 100,
  },
  "pipeline-cache": {
    simulatorId: "pipeline-cache",
    courses: ["CSARCH1", "CSARCH2", "LBYARCH"],
    strandCategories: [],
    priority: 85,
  },
  "digital-logic": {
    simulatorId: "digital-logic",
    courses: ["CCICOMP", "CCDSTRU", "CSARCH1", "LBYARCH", "NSETRON"],
    strandCategories: [],
    priority: 85,
  },
  "ieee754-float": {
    simulatorId: "ieee754-float",
    courses: ["CSARCH1", "CSARCH2", "CCICOMP", "LBYARCH"],
    strandCategories: [CTF_REVERSE_ENGINEERING, CTF_SCRIPTING_MISC],
    priority: 80,
  },
  "embedded-gpio": {
    simulatorId: "embedded-gpio",
    courses: ["NSEMBED", "NSETRON", "CSARCH2"],
    strandCategories: [],
    priority: 85,
  },
  "analog-modulation": {
    simulatorId: "analog-modulation",
    courses: ["NSETRON"],
    strandCategories: [],
    priority: 95,
  },
  "rc-timing": {
    simulatorId: "rc-timing",
    courses: ["NSETRON"],
    strandCategories: [],
    priority: 92,
  },
  "scope-quantizer": {
    simulatorId: "scope-quantizer",
    courses: ["NSETRON"],
    strandCategories: [],
    priority: 91,
  },
  "rectifier-supply": {
    simulatorId: "rectifier-supply",
    courses: ["NSETRON"],
    strandCategories: [],
    priority: 90,
  },
  "bplustree-transaction": {
    simulatorId: "bplustree-transaction",
    courses: ["CCINFOM", "CCAPDEV", "NSAPDEV"],
    strandCategories: [],
    priority: 100,
  },
  "relational-normalization": {
    simulatorId: "relational-normalization",
    courses: ["CCINFOM", "NSAPDEV"],
    strandCategories: [],
    priority: 95,
  },
  "db-web-lab": {
    simulatorId: "db-web-lab",
    courses: ["CCINFOM", "CCAPDEV", "NSAPDEV"],
    strandCategories: [],
    priority: 85,
  },
  "memory-model": {
    simulatorId: "memory-model",
    courses: ["CCPROG1", "CCPROG2", "CCPROG3", "CSADPRG", "CSSWENG"],
    strandCategories: [CTF_BINARY_EXPLOITATION, CTF_REVERSE_ENGINEERING],
    priority: 100,
  },
  "neural-perceptron": {
    simulatorId: "neural-perceptron",
    courses: ["CSINTSY", "CSMODEL"],
    strandCategories: [],
    priority: 90,
  },
};

const SIMULATOR_LINK_LIST: SimulatorLinkEntry[] = Object.values(SIMULATOR_LINKS);

/**
 * Returns all interactive simulators relevant to a Note Reader context
 * (either a Special Strand / Category note or an Academic Course note),
 * ordered by flagship priority.
 */
export function getSimulatorsForNoteContext(
  ctx: NoteBridgeContext
): SimulatorMeta[] {
  const matchedEntries: SimulatorLinkEntry[] = [];
  const seen = new Set<string>();

  const normalizedStrandSlug = ctx.strandSlug
    ? slugifyStrandSegment(ctx.strandSlug)
    : undefined;
  const normalizedCatSlug = ctx.categorySlug
    ? slugifyStrandSegment(ctx.categorySlug)
    : ctx.categoryName
    ? slugifyStrandSegment(ctx.categoryName)
    : undefined;

  if (normalizedStrandSlug) {
    for (const entry of SIMULATOR_LINK_LIST) {
      const matchesStrand = entry.strandCategories.some((sc) => {
        if (sc.strandSlug !== normalizedStrandSlug) return false;
        if (!normalizedCatSlug) return true;
        return sc.categorySlug === normalizedCatSlug;
      });
      if (matchesStrand && !seen.has(entry.simulatorId)) {
        seen.add(entry.simulatorId);
        matchedEntries.push(entry);
      }
    }
  } else if (ctx.courseCode) {
    const upperCourse = ctx.courseCode.toUpperCase().trim();
    for (const entry of SIMULATOR_LINK_LIST) {
      if (entry.courses.includes(upperCourse) && !seen.has(entry.simulatorId)) {
        seen.add(entry.simulatorId);
        matchedEntries.push(entry);
      }
    }
  }

  matchedEntries.sort((a, b) => b.priority - a.priority);

  return matchedEntries
    .map((e) => SIMULATOR_REGISTRY[e.simulatorId])
    .filter((sim): sim is SimulatorMeta => Boolean(sim));
}

function resolveLinkEntry(input: {
  simulatorId?: string;
  title?: string;
  courses?: string[];
}): SimulatorLinkEntry | undefined {
  if (input.simulatorId && SIMULATOR_LINKS[input.simulatorId]) {
    return SIMULATOR_LINKS[input.simulatorId];
  }

  if (input.title) {
    const lowerTitle = input.title.trim().toLowerCase();
    const byExactTitle = SIMULATOR_LIST.find(
      (sim) => sim.title.toLowerCase() === lowerTitle
    );
    if (byExactTitle && SIMULATOR_LINKS[byExactTitle.id]) {
      return SIMULATOR_LINKS[byExactTitle.id];
    }

    const byPartialTitle = SIMULATOR_LIST.find((sim) => {
      const regTitle = sim.title.toLowerCase();
      return regTitle.includes(lowerTitle) || lowerTitle.includes(regTitle);
    });
    if (byPartialTitle && SIMULATOR_LINKS[byPartialTitle.id]) {
      return SIMULATOR_LINKS[byPartialTitle.id];
    }
  }

  return undefined;
}

/**
 * Returns the "Related Theory" pills (Academic Course Hubs + CTF Strand Categories)
 * for a simulator workbench.
 */
export function getTheoryLinksForSimulator(input: {
  simulatorId?: string;
  courses?: string[];
  title?: string;
}): RelatedTheoryLink[] {
  const entry = resolveLinkEntry(input);
  const courseList =
    entry?.courses && entry.courses.length > 0
      ? entry.courses
      : input.courses || [];

  const links: RelatedTheoryLink[] = [];
  const seenHrefs = new Set<string>();

  for (const rawCode of courseList) {
    const code = rawCode.toUpperCase().trim();
    const info = getCourseInfo(code);
    const href =
      info?.href || `/notes?view=directory&q=${encodeURIComponent(code)}`;
    if (seenHrefs.has(href)) continue;
    seenHrefs.add(href);

    links.push({
      kind: "course",
      code,
      label: code,
      title: info ? `${code}: ${info.name}` : `Course notes for ${code}`,
      href,
    });
  }

  if (entry) {
    for (const sc of entry.strandCategories) {
      if (seenHrefs.has(sc.href)) continue;
      seenHrefs.add(sc.href);
      links.push({
        kind: "strand",
        code: `${sc.strandId}/${sc.categoryName}`,
        label: sc.label,
        title: `${sc.strandId} Strand — ${sc.categoryName} Notes`,
        href: sc.href,
      });
    }
  }

  return links;
}
