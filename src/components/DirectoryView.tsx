"use client";

import { useEffect, useState, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useRouter, usePathname } from "next/navigation";
import { STAR_DOMAINS, type StarDomainId } from "@/lib/course-registry";
import type { StrandResource, StrandStatus } from "@/lib/strands";
import { useStudyPlan } from "@/components/StudyPlanProvider";
import { matchesStudyPlanTier } from "@/lib/study-plans";
import { useTheme } from "@/components/ThemeProvider";

interface StrandCategoryItem {
  name: string;
  slug: string;
  path: string;
  noteCount: number;
  children: {
    folders: any[];
    files: { name: string; path: string }[];
  };
}

interface StrandDirectoryItem {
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
  categories: StrandCategoryItem[];
}

function isAncestorOfActive(folderPath: string, activePath: string) {
  if (!activePath || !folderPath) return false;
  const cleanFolder = folderPath.replace(/\/$/, "").toLowerCase();
  const cleanActive = activePath.replace(/\/$/, "").toLowerCase();
  return cleanActive.startsWith(cleanFolder + "/") || cleanActive === cleanFolder;
}

function filterTree(
  node: any,
  query: string,
  domainFilter: StarDomainId | "all"
): { folders: any[]; files: any[] } {
  const lower = query.toLowerCase().trim();

  const filteredFiles = (node.files || []).filter((f: any) =>
    !lower ? true : f.name.toLowerCase().includes(lower)
  );

  const filteredFolders = (node.folders || [])
    .map((folder: any) => {
      if (domainFilter !== "all" && folder.domain && folder.domain !== domainFilter) {
        return null;
      }

      const nameMatches =
        !lower ||
        folder.name.toLowerCase().includes(lower) ||
        (folder.courseTitle && folder.courseTitle.toLowerCase().includes(lower));

      const filteredChildren = folder.children
        ? filterTree(
            folder.children,
            nameMatches && lower && folder.name.toLowerCase().includes(lower)
              ? ""
              : query,
            "all"
          )
        : { folders: [], files: [] };

      const hasChildren =
        filteredChildren.folders.length > 0 || filteredChildren.files.length > 0;

      if (!lower || nameMatches || hasChildren) {
        return {
          ...folder,
          children: filteredChildren,
        };
      }
      return null;
    })
    .filter(Boolean);

  return {
    folders: filteredFolders,
    files: filteredFiles,
  };
}

function filterStrands(
  strands: StrandDirectoryItem[],
  query: string,
  domainFilter: StarDomainId | "all"
): StrandDirectoryItem[] {
  const lower = query.toLowerCase().trim();

  return strands
    .map((strand) => {
      if (domainFilter !== "all" && strand.domain !== domainFilter) {
        return null;
      }

      if (!lower) return strand;

      const strandMatches =
        strand.name.toLowerCase().includes(lower) ||
        strand.title.toLowerCase().includes(lower) ||
        strand.domainLabel.toLowerCase().includes(lower) ||
        strand.resources.some((r) => r.label.toLowerCase().includes(lower));

      if (strand.status === "coming-soon") {
        return strandMatches ? strand : null;
      }

      const matchedCategories = strand.categories
        .map((cat) => {
          const catMatches = cat.name.toLowerCase().includes(lower);
          const matchedFiles = cat.children.files.filter((f) =>
            f.name.toLowerCase().includes(lower)
          );
          if (strandMatches || catMatches) {
            return cat;
          }
          if (matchedFiles.length > 0) {
            return {
              ...cat,
              children: {
                ...cat.children,
                files: matchedFiles,
              },
            };
          }
          return null;
        })
        .filter((c): c is StrandCategoryItem => c !== null);

      if (strandMatches || matchedCategories.length > 0) {
        return {
          ...strand,
          categories: matchedCategories,
        };
      }

      return null;
    })
    .filter((s): s is StrandDirectoryItem => s !== null);
}

export default function DirectoryView({
  initialQuery = "",
}: {
  initialQuery?: string;
} = {}) {
  const [tree, setTree] = useState<{
    folders: any[];
    files: any[];
    strands?: StrandDirectoryItem[];
  }>({
    folders: [],
    files: [],
    strands: [],
  });
  const [loading, setLoading] = useState(true);
  const [rawQuery, setRawQuery] = useState(initialQuery);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [domainFilter, setDomainFilter] = useState<StarDomainId | "all">("all");
  const { universe } = useTheme();
  const pathname = usePathname();
  const activePath = decodeURIComponent(pathname || "");

  useEffect(() => {
    fetch("/api/directory")
      .then((res) => res.json())
      .then((data) => {
        setTree({
          folders: data.folders || [],
          files: data.files || [],
          strands: data.strands || [],
        });
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setSearchQuery(rawQuery), 180);
    return () => clearTimeout(timer);
  }, [rawQuery]);

  const filteredTree = useMemo(() => {
    return filterTree(tree, searchQuery, domainFilter);
  }, [tree, searchQuery, domainFilter]);

  const filteredStrands = useMemo(() => {
    return filterStrands(tree.strands || [], searchQuery, domainFilter);
  }, [tree.strands, searchQuery, domainFilter]);

  const matchCount = useMemo(() => {
    const count = (n: { folders: any[]; files: any[] }): number => {
      let c = (n.files || []).length;
      for (const f of n.folders || []) {
        if (f.children) c += count(f.children);
      }
      return c;
    };
    const strandNotes = filteredStrands.reduce(
      (sum, s) =>
        sum +
        s.categories.reduce((cs, cat) => cs + cat.children.files.length, 0),
      0
    );
    return count(filteredTree) + strandNotes;
  }, [filteredTree, filteredStrands]);

  const totalCount = useMemo(() => {
    const count = (n: { folders: any[]; files: any[] }): number => {
      let c = (n.files || []).length;
      for (const f of n.folders || []) {
        if (f.children) c += count(f.children);
      }
      return c;
    };
    const strandNotes = (tree.strands || []).reduce(
      (sum, s) => sum + s.noteCount,
      0
    );
    return count(tree) + strandNotes;
  }, [tree]);

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center py-12">
        <div className="flex flex-col items-center gap-3">
          <div className="w-6 h-6 border-t-2 border-[var(--zen-cyan)] rounded-full animate-spin" />
          <span className="font-mono text-xs text-[var(--zen-ink-muted)] tracking-widest uppercase">
            LOADING ARCHIVE...
          </span>
        </div>
      </div>
    );
  }

  const isEmpty =
    filteredTree.folders.length === 0 &&
    filteredTree.files.length === 0 &&
    filteredStrands.length === 0;

  return (
    <div className="w-full h-full flex flex-col min-h-0 text-[var(--zen-frost)]">
      {/* Omnibar Fast Search */}
      <div className="mb-3 shrink-0 space-y-2.5">
        <div className="relative w-full">
          {universe === "cyber-zen" && (
            <>
              <span
                className="pointer-events-none absolute -left-2 -top-2.5 font-mono text-base text-[var(--zen-cyan)] select-none z-10"
                aria-hidden="true"
              >
                『
              </span>
              <span
                className="pointer-events-none absolute -right-2 -bottom-2.5 font-mono text-base text-[var(--zen-cyan)] select-none z-10"
                aria-hidden="true"
              >
                』
              </span>
            </>
          )}

          <div className="relative flex items-center">
            <svg
              className="absolute left-3.5 w-4 h-4 text-[var(--zen-cyan)] pointer-events-none shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              id="archive-filter-input"
              type="text"
              value={rawQuery}
              onChange={(e) => setRawQuery(e.target.value)}
              placeholder="Filter courses, strands, or notes..."
              aria-label="Filter courses, strands, or monographs"
              className="w-full pl-9 pr-8 py-2 bg-[var(--zen-card)] border border-[var(--zen-border)] text-xs font-mono tracking-wide text-[var(--zen-snow)] placeholder-[var(--zen-ink-muted)] rounded-none backdrop-blur-xl focus:outline-none focus:border-[var(--zen-cyan)] focus:ring-1 focus:ring-[var(--zen-cyan)]/40 transition-all shadow-sm"
            />
            {rawQuery && (
              <button
                onClick={() => setRawQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-mono text-[var(--zen-ink-muted)] hover:text-[var(--zen-cyan)] transition-colors"
                aria-label="Clear search query"
              >
                [x]
              </button>
            )}
          </div>
        </div>

        {/* Domain Filter Strip */}
        <div className="flex flex-wrap items-center gap-1">
          {[
            { id: "all", label: "ALL" },
            { id: "systems", label: "SYSTEMS" },
            { id: "theory", label: "THEORY" },
            { id: "security", label: "SECURITY" },
            { id: "software", label: "SOFTWARE" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setDomainFilter(tab.id as StarDomainId | "all")}
              className={`px-2 py-0.5 text-[9px] font-mono tracking-wider rounded border transition-all ${
                domainFilter === tab.id
                  ? "border-[var(--zen-cyan)] text-[var(--zen-cyan)] bg-[var(--zen-cyan)]/15 font-semibold"
                  : "border-[var(--zen-border)]/60 text-[var(--zen-ink-muted)] hover:text-[var(--zen-snow)] bg-[var(--zen-card)]/40"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Quick Telemetry Indicator */}
        <div className="flex items-center justify-between px-1 text-[10px] font-mono tracking-wider text-[var(--zen-ink-muted)] select-none">
          <span className="flex items-center gap-1.5">
            <span className="text-[var(--zen-cyan)] text-[9px]">◇</span>
            <span>
              {rawQuery.trim() || domainFilter !== "all"
                ? `${filteredTree.folders.length} COURSES · ${filteredStrands.length} STRANDS · ${matchCount} NOTES`
                : `${tree.folders.length} COURSES · ${(tree.strands || []).length} STRANDS · ${totalCount || 527} NOTES`}
            </span>
          </span>
          {(rawQuery || domainFilter !== "all") && (
            <button
              onClick={() => {
                setRawQuery("");
                setDomainFilter("all");
              }}
              className="text-[var(--zen-cyan)] hover:underline uppercase text-[9px]"
            >
              RESET
            </button>
          )}
        </div>
      </div>

      {/* Directory Tree Container */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden pr-2 pb-16 custom-scrollbar">
        {isEmpty ? (
          <div className="text-center py-12 px-4 flex flex-col items-center gap-2 text-[var(--zen-ink-muted)]">
            <span className="text-base text-[var(--zen-cyan)]">◇</span>
            <p className="font-mono text-xs tracking-wider text-[var(--zen-snow)] uppercase">
              NO COURSES, STRANDS, OR NOTES MATCHING &ldquo;{searchQuery}&rdquo;
            </p>
            <button
              onClick={() => {
                setRawQuery("");
                setDomainFilter("all");
              }}
              className="mt-3 px-3 py-1 border border-[var(--zen-border)] hover:border-[var(--zen-cyan)] text-[11px] font-mono text-[var(--zen-cyan)] bg-[var(--zen-void)] transition-all"
            >
              CLEAR FILTERS
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Special Strands Section */}
            {filteredStrands.length > 0 && (
              <section aria-label="Special Strands" className="space-y-2">
                <div className="flex items-center justify-between px-1 pt-0.5 pb-1 border-b border-[var(--zen-border)]/70">
                  <span className="text-[9px] font-mono tracking-[0.2em] uppercase text-[var(--zen-cyan)] font-semibold">
                    SPECIAL STRANDS
                  </span>
                  <span className="text-[9px] font-mono text-[var(--zen-ink-muted)] uppercase">
                    NON-YEAR TRACKS
                  </span>
                </div>
                <div className="space-y-2">
                  {filteredStrands.map((strand, i) => (
                    <StrandExplorerNode
                      key={strand.slug}
                      strand={strand}
                      index={i}
                      activePath={activePath}
                      isSearching={Boolean(searchQuery.trim())}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Academic Courses Section */}
            {(filteredTree.folders.length > 0 || filteredTree.files.length > 0) && (
              <section aria-label="Academic Courses" className="space-y-2">
                <div className="flex items-center justify-between px-1 pt-0.5 pb-1 border-b border-[var(--zen-border)]/70">
                  <span className="text-[9px] font-mono tracking-[0.2em] uppercase text-[var(--zen-ink-muted)] font-semibold">
                    ACADEMIC COURSES
                  </span>
                  <span className="text-[9px] font-mono text-[var(--zen-ink-muted)] uppercase">
                    {filteredTree.folders.length} COURSES
                  </span>
                </div>
                <div className="space-y-2">
                  {filteredTree.folders.map((folder: any, i: number) => (
                    <FolderNode
                      key={folder.path}
                      folder={folder}
                      index={i}
                      depth={0}
                      activePath={activePath}
                      isSearching={Boolean(searchQuery.trim())}
                    />
                  ))}
                  {filteredTree.files.map((file: any, i: number) => (
                    <FileNode
                      key={file.path}
                      file={file}
                      index={i}
                      activePath={activePath}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function StrandExplorerNode({
  strand,
  index,
  activePath,
  isSearching,
}: {
  strand: StrandDirectoryItem;
  index: number;
  activePath: string;
  isSearching: boolean;
}) {
  const router = useRouter();
  const isComingSoon = strand.status === "coming-soon";
  const isAncestor = !isComingSoon && isAncestorOfActive(strand.path, activePath);
  const [isOpen, setIsOpen] = useState(isAncestor || isSearching);

  useEffect(() => {
    if (isAncestor) setIsOpen(true);
  }, [isAncestor, activePath]);

  useEffect(() => {
    if (isSearching && !isComingSoon) setIsOpen(true);
  }, [isSearching, isComingSoon]);

  const domainColor =
    STAR_DOMAINS[strand.domain]?.color || "var(--zen-cyan)";

  if (isComingSoon) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: Math.min(index * 0.02, 0.2), ease: [0.16, 1, 0.3, 1] }}
        className="w-full py-2 px-2.5 rounded-lg border border-dashed border-[var(--zen-border)]/80 bg-[var(--zen-card)]/45 opacity-75 select-none"
        aria-disabled="true"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="w-2 h-2 rotate-45 border shrink-0"
              style={{ borderColor: domainColor }}
              aria-hidden="true"
            />
            <span className="font-mono text-xs font-semibold tracking-wider text-[var(--zen-ink-muted)] truncate">
              {strand.name}
            </span>
          </div>
          <span className="px-1.5 py-0.5 text-[8px] font-mono tracking-widest uppercase rounded border border-[var(--zen-border)] bg-[var(--zen-void)]/60 text-[var(--zen-ink-muted)] shrink-0">
            COMING SOON
          </span>
        </div>
        <p className="text-[10px] font-mono text-[var(--zen-ink-muted)]/80 mt-0.5 pl-4 uppercase tracking-wider">
          {strand.domainLabel} Strand
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.02, 0.2), ease: [0.16, 1, 0.3, 1] }}
      className="w-full"
    >
      <div
        className={`w-full flex items-center justify-between py-2 px-2.5 rounded-lg border transition-all duration-200 group ${
          isAncestor
            ? "border-[var(--zen-cyan)]/60 bg-[var(--zen-cyan)]/10 text-[var(--zen-snow)]"
            : "border-[var(--zen-border)] bg-[var(--zen-card)] hover:border-[var(--zen-cyan)]/50 text-[var(--zen-frost)]"
        }`}
      >
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          className="flex-1 flex items-center gap-2 min-w-0 text-left"
        >
          <motion.span
            animate={{ rotate: isOpen ? 90 : 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className={`text-[10px] shrink-0 ${
              isAncestor
                ? "text-[var(--zen-cyan)]"
                : "text-[var(--zen-ink-muted)] group-hover:text-[var(--zen-cyan)]"
            }`}
          >
            ▶
          </motion.span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span
                className="w-2 h-2 rotate-45 shrink-0"
                style={{ backgroundColor: domainColor }}
                aria-hidden="true"
              />
              <span
                className={`font-mono text-xs font-bold tracking-wider ${
                  isAncestor ? "text-[var(--zen-cyan)]" : "text-[var(--zen-snow)]"
                }`}
              >
                {strand.name}
              </span>
              <span className="text-[8px] font-mono px-1.5 py-0.2 rounded border border-[var(--zen-cyan)]/40 bg-[var(--zen-cyan)]/10 text-[var(--zen-cyan)] uppercase tracking-wider">
                STRAND
              </span>
            </div>
            <p className="text-[11px] text-[var(--zen-ink-muted)] truncate mt-0.5">
              {strand.title}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-1.5 shrink-0 pl-2">
          <button
            type="button"
            onClick={() => router.push(strand.path)}
            title={`Open ${strand.name} Strand Hub`}
            className="px-1.5 py-0.5 text-[9px] font-mono rounded border border-[var(--zen-border)] hover:border-[var(--zen-cyan)] text-[var(--zen-ink-muted)] hover:text-[var(--zen-cyan)] transition-colors uppercase"
          >
            HUB →
          </button>
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? "Collapse strand" : "Expand strand"}
            className="font-mono text-xs text-[var(--zen-ink-muted)] hover:text-[var(--zen-frost)] px-1"
          >
            {isOpen ? "−" : "+"}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden border-l border-[var(--zen-border)] ml-3 pl-2.5 mt-1.5 space-y-1.5"
          >
            {/* External Reference Links inside expanded Strand */}
            {strand.resources.length > 0 && (
              <div className="flex flex-wrap gap-1 pb-1.5 border-b border-[var(--zen-border)]/50">
                {strand.resources.map((res) => (
                  <a
                    key={res.url}
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[var(--zen-cyan)]/35 bg-[var(--zen-cyan)]/10 hover:bg-[var(--zen-cyan)]/20 text-[9px] font-mono text-[var(--zen-cyan)] hover:text-[var(--zen-snow)] transition-colors"
                  >
                    <span className="truncate max-w-[165px]">{res.label}</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                ))}
              </div>
            )}

            {/* Category Folders */}
            {strand.categories.map((cat, idx) => (
              <StrandCategoryNode
                key={cat.slug}
                category={cat}
                index={idx}
                activePath={activePath}
                isSearching={isSearching}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function StrandCategoryNode({
  category,
  index,
  activePath,
  isSearching,
}: {
  category: StrandCategoryItem;
  index: number;
  activePath: string;
  isSearching: boolean;
}) {
  const router = useRouter();
  const isAncestor = isAncestorOfActive(category.path, activePath);
  const hasFiles = category.children.files.length > 0;
  const [isOpen, setIsOpen] = useState(isAncestor || (isSearching && hasFiles));

  useEffect(() => {
    if (isAncestor) setIsOpen(true);
  }, [isAncestor, activePath]);

  useEffect(() => {
    if (isSearching && hasFiles) setIsOpen(true);
  }, [isSearching, hasFiles]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.015, 0.2), ease: [0.16, 1, 0.3, 1] }}
      className="w-full"
    >
      <div
        className={`w-full flex items-center justify-between py-1.5 px-2 rounded-md border transition-all duration-200 group ${
          isAncestor
            ? "border-[var(--zen-cyan)]/50 bg-[var(--zen-cyan)]/10 text-[var(--zen-snow)]"
            : "border-transparent hover:bg-[var(--zen-card-hover)] text-[var(--zen-frost)] hover:text-[var(--zen-snow)]"
        }`}
      >
        <button
          type="button"
          onClick={() => (hasFiles ? setIsOpen(!isOpen) : router.push(category.path))}
          aria-expanded={hasFiles ? isOpen : undefined}
          className="flex-1 flex items-center gap-2 min-w-0 text-left"
        >
          <span
            className={`text-[9px] shrink-0 transition-transform ${
              isAncestor
                ? "text-[var(--zen-cyan)]"
                : "text-[var(--zen-ink-muted)] group-hover:text-[var(--zen-cyan)]"
            }`}
          >
            {hasFiles ? (isOpen ? "▾" : "▸") : "◇"}
          </span>
          <span
            className={`font-mono tracking-wider truncate text-[11px] uppercase ${
              isAncestor ? "text-[var(--zen-cyan)] font-semibold" : ""
            }`}
          >
            {category.name}
          </span>
        </button>

        <button
          type="button"
          onClick={() => router.push(category.path)}
          title={`Open ${category.name}`}
          className="text-[9px] font-mono text-[var(--zen-ink-muted)] hover:text-[var(--zen-cyan)] px-1 shrink-0"
        >
          {category.noteCount}
        </button>
      </div>

      <AnimatePresence>
        {isOpen && hasFiles && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden border-l border-[var(--zen-border)] ml-3 pl-2 mt-1 space-y-1"
          >
            {category.children.files.map((file, i) => (
              <FileNode
                key={file.path}
                file={file}
                index={i}
                activePath={activePath}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function FolderNode({
  folder,
  index,
  depth,
  activePath,
  isSearching,
}: {
  folder: any;
  index: number;
  depth: number;
  activePath: string;
  isSearching: boolean;
}) {
  const router = useRouter();
  const isAncestor = isAncestorOfActive(folder.path, activePath);
  const [isOpen, setIsOpen] = useState(isAncestor || isSearching);
  const hasChildren =
    (folder.children?.folders?.length || 0) > 0 ||
    (folder.children?.files?.length || 0) > 0;

  useEffect(() => {
    if (isAncestor) {
      setIsOpen(true);
    }
  }, [isAncestor, activePath]);

  useEffect(() => {
    if (isSearching) {
      setIsOpen(true);
    }
  }, [isSearching]);

  const domainColor =
    folder.domain && STAR_DOMAINS[folder.domain as StarDomainId]
      ? STAR_DOMAINS[folder.domain as StarDomainId].color
      : "var(--zen-cyan)";

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.015, 0.25), ease: [0.16, 1, 0.3, 1] }}
      className="w-full"
    >
      <div
        className={`w-full flex items-center justify-between py-2 px-2.5 rounded-lg border transition-all duration-200 group ${
          isAncestor
            ? "border-[var(--zen-cyan)]/50 bg-[var(--zen-cyan)]/10 text-[var(--zen-snow)]"
            : depth === 0
            ? "border-[var(--zen-border)] bg-[var(--zen-card)] hover:border-[var(--zen-cyan)]/40 text-[var(--zen-frost)]"
            : "border-transparent hover:bg-[var(--zen-card-hover)] text-[var(--zen-frost)] hover:text-[var(--zen-snow)]"
        }`}
      >
        <button
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          className="flex-1 flex items-center gap-2 min-w-0 text-left"
        >
          <motion.span
            animate={{ rotate: isOpen ? 90 : 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className={`text-[10px] shrink-0 ${
              isAncestor
                ? "text-[var(--zen-cyan)]"
                : "text-[var(--zen-ink-muted)] group-hover:text-[var(--zen-cyan)]"
            }`}
          >
            ▶
          </motion.span>

          {depth === 0 ? (
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: domainColor }}
                />
                <span
                  className={`font-mono text-xs font-bold tracking-wider ${
                    isAncestor ? "text-[var(--zen-cyan)]" : "text-[var(--zen-snow)]"
                  }`}
                >
                  {folder.name}
                </span>
                {folder.track && (
                  <span className="text-[9px] font-mono px-1.5 py-0.2 rounded border border-[var(--zen-border)] text-[var(--zen-ink-muted)] uppercase">
                    {folder.track}
                  </span>
                )}
              </div>
              {folder.courseTitle && (
                <p className="text-[11px] text-[var(--zen-ink-muted)] truncate mt-0.5">
                  {folder.courseTitle}
                </p>
              )}
            </div>
          ) : (
            <span
              className={`font-mono tracking-wider truncate text-xs ${
                isAncestor ? "text-[var(--zen-cyan)] font-semibold" : ""
              }`}
            >
              {folder.name.toUpperCase()}
            </span>
          )}
        </button>

        <div className="flex items-center gap-1.5 shrink-0 pl-2">
          {depth === 0 && (
            <button
              onClick={() => router.push(folder.path)}
              title={`Open ${folder.name} Hub`}
              className="px-1.5 py-0.5 text-[9px] font-mono rounded border border-[var(--zen-border)] hover:border-[var(--zen-cyan)] text-[var(--zen-ink-muted)] hover:text-[var(--zen-cyan)] transition-colors uppercase"
            >
              HUB →
            </button>
          )}
          <button
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? "Collapse folder" : "Expand folder"}
            className="font-mono text-xs text-[var(--zen-ink-muted)] hover:text-[var(--zen-frost)] px-1"
          >
            {isOpen ? "−" : "+"}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && hasChildren && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden border-l border-[var(--zen-border)] ml-3 pl-2.5 mt-1 space-y-1"
          >
            {folder.children.folders?.map((subFolder: any, i: number) => (
              <FolderNode
                key={subFolder.path}
                folder={subFolder}
                index={i}
                depth={depth + 1}
                activePath={activePath}
                isSearching={isSearching}
              />
            ))}
            {folder.children.files?.map((file: any, i: number) => (
              <FileNode
                key={file.path}
                file={file}
                index={i}
                activePath={activePath}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function FileNode({
  file,
  index,
  activePath,
}: {
  file: any;
  index: number;
  activePath: string;
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLDivElement>(null);
  const { isNoteCompleted, tier } = useStudyPlan();

  const cleanActive = (activePath || "").replace(/\/$/, "").toLowerCase();
  const cleanFile = file.path.replace(/\/$/, "").toLowerCase();
  const isActive = cleanActive === cleanFile;
  const completed = isNoteCompleted(file.path);

  useEffect(() => {
    if (isActive && fileRef.current) {
      const timer = setTimeout(() => {
        fileRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isActive]);

  if (!matchesStudyPlanTier(file.name, file.path, tier, index)) {
    return null;
  }

  return (
    <motion.div
      ref={fileRef}
      initial={{ opacity: 0, x: -4 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: Math.min(index * 0.012, 0.2), ease: [0.16, 1, 0.3, 1] }}
      className="w-full"
    >
      <button
        onClick={() => router.push(file.path)}
        className={`flex items-center gap-2 group text-left w-full px-2.5 py-1.5 rounded-md transition-all duration-200 ${
          isActive
            ? "bg-[var(--zen-cyan)]/15 text-[var(--zen-cyan)] border border-[var(--zen-cyan)]/50 font-medium"
            : completed
            ? "text-[var(--zen-cyan)]/90 hover:text-[var(--zen-snow)] hover:bg-[var(--zen-card-hover)] border border-transparent"
            : "text-[var(--zen-frost)] hover:text-[var(--zen-snow)] hover:bg-[var(--zen-card-hover)] border border-transparent"
        }`}
      >
        <span
          className={`text-[9px] font-mono shrink-0 transition-transform ${
            isActive || completed
              ? "text-[var(--zen-cyan)] font-bold"
              : "text-[var(--zen-ink-muted)] group-hover:text-[var(--zen-cyan)]"
          }`}
        >
          {completed ? "[x]" : "◇"}
        </span>
        <span className="text-xs font-sans leading-snug break-words truncate">
          {file.name}
        </span>
      </button>
    </motion.div>
  );
}
