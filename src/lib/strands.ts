import type { StarDomainId } from "./course-registry";

export type StrandStatus = "active" | "coming-soon";
export type StrandDomainLabel = "Security" | "Theory" | "Systems" | "Software";

export interface StrandResource {
  label: string;
  url: string;
}

export interface StrandCategoryInfo {
  name: string;
  slug: string;
}

export interface StrandInfo {
  /** Canonical strand identifier matching the vault folder under Strands/ */
  id: string;
  /** URL-safe slug under /notes/strands/<slug> */
  slug: string;
  /** Folder name inside content/Main Notes/Strands/ */
  folderName: string;
  /** Full display title */
  title: string;
  /** Compact display label for graph nodes and badges */
  shortTitle: string;
  status: StrandStatus;
  /** Human-readable domain label */
  domain: StrandDomainLabel;
  /** Maps into STAR_DOMAINS for color tokens */
  domainId: StarDomainId;
  desc: string;
  categories: StrandCategoryInfo[];
  resources: StrandResource[];
  relatedCourses: string[];
  href: string;
}

export function slugifyStrandSegment(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function makeCategories(names: string[]): StrandCategoryInfo[] {
  return names.map((name) => ({
    name,
    slug: slugifyStrandSegment(name),
  }));
}

export const STRAND_REGISTRY: StrandInfo[] = [
  {
    id: "CTF",
    slug: "ctf",
    folderName: "CTF",
    title: "Competitive Security (CTF)",
    shortTitle: "CTF",
    status: "active",
    domain: "Security",
    domainId: "security",
    desc: "Hands-on offensive and defensive Capture The Flag playbooks spanning binary exploitation, reverse engineering, web security, cryptography, forensics, and triage workflows.",
    categories: makeCategories([
      "Triage and CLI",
      "Steganography",
      "Forensics",
      "Cryptography",
      "Web Security",
      "Reverse Engineering",
      "Binary Exploitation",
      "OSINT",
      "Scripting and Misc",
      "Reference",
    ]),
    resources: [
      {
        label: "OverTheWire Wargames",
        url: "https://overthewire.org/wargames/",
      },
    ],
    relatedCourses: [
      "CSNETWK",
      "CSOPESY",
      "CSARCH2",
      "CCDSALG",
      "NSSECU1",
      "NSSECU2",
    ],
    href: "/notes/strands/ctf",
  },
  {
    id: "Competitive Programming",
    slug: "competitive-programming",
    folderName: "Competitive Programming",
    title: "Competitive Programming",
    shortTitle: "Competitive Programming",
    status: "coming-soon",
    domain: "Theory",
    domainId: "theory",
    desc: "Algorithmic contest templates, graph theory patterns, segment trees, dynamic programming optimizations, and ICPC problem-solving playbooks.",
    categories: [],
    resources: [],
    relatedCourses: ["CCDSALG", "CSALGCM", "CCDSTRU", "CSMATH2"],
    href: "/notes/strands/competitive-programming",
  },
  {
    id: "Linux & Systems",
    slug: "linux-and-systems",
    folderName: "Linux & Systems",
    title: "Linux & Systems",
    shortTitle: "Linux & Systems",
    status: "coming-soon",
    domain: "Systems",
    domainId: "systems",
    desc: "Kernel internals, systemd, filesystems, networking namespaces, container isolation, shell automation, and production Linux administration.",
    categories: [],
    resources: [],
    relatedCourses: ["CSOPESY", "CSARCH1", "CSARCH2", "CSNETWK"],
    href: "/notes/strands/linux-and-systems",
  },
];

export const STRAND_MAP_BY_SLUG: Map<string, StrandInfo> = new Map(
  STRAND_REGISTRY.map((s) => [s.slug.toLowerCase(), s])
);

export const STRAND_MAP_BY_ID: Map<string, StrandInfo> = new Map(
  STRAND_REGISTRY.map((s) => [s.id.toLowerCase(), s])
);

export const ACTIVE_STRANDS: StrandInfo[] = STRAND_REGISTRY.filter(
  (s) => s.status === "active"
);

export const COMING_SOON_STRANDS: StrandInfo[] = STRAND_REGISTRY.filter(
  (s) => s.status === "coming-soon"
);

export const TOTAL_STRAND_COUNT = STRAND_REGISTRY.length;

export function getStrandInfo(query?: string): StrandInfo | undefined {
  if (!query) return undefined;
  const trimmed = query.trim();
  const lower = trimmed.toLowerCase();
  const slug = slugifyStrandSegment(trimmed);

  return (
    STRAND_MAP_BY_SLUG.get(lower) ||
    STRAND_MAP_BY_SLUG.get(slug) ||
    STRAND_MAP_BY_ID.get(lower) ||
    STRAND_REGISTRY.find(
      (s) =>
        s.folderName.toLowerCase() === lower ||
        s.title.toLowerCase() === lower ||
        s.shortTitle.toLowerCase() === lower
    )
  );
}

export function getStrandCategoryInfo(
  strand: StrandInfo,
  query?: string
): StrandCategoryInfo | undefined {
  if (!query) return undefined;
  const lower = query.trim().toLowerCase();
  const slug = slugifyStrandSegment(query);
  return strand.categories.find(
    (c) => c.slug === slug || c.name.toLowerCase() === lower
  );
}
