"use client";

import {
  useState,
  useEffect,
  useMemo,
  useRef,
  useCallback,
  useId,
} from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { useStudyPlan } from "@/components/StudyPlanProvider";
import { useTheme } from "@/components/ThemeProvider";

export type SearchRecordKind =
  | "note"
  | "strand-note"
  | "course"
  | "strand"
  | "simulator";

export interface SearchIndexRecord {
  title: string;
  slug: string;
  href: string;
  kind: SearchRecordKind;
  courseOrStrand: string;
  category: string;
  tags: string[];
  excerpt: string;
}

type PaletteTab = "all" | "notes" | "strands" | "simulators" | "courses";

const FILTER_TABS: { id: PaletteTab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "notes", label: "Notes" },
  { id: "strands", label: "Strands / CTF" },
  { id: "simulators", label: "Simulators" },
  { id: "courses", label: "Courses" },
];

const MAX_RESULTS = 45;
const EASE_ENGRAM = [0.16, 1, 0.3, 1] as const;

// Module-level lazy cache: /search-index.json is fetched only on first open.
let cachedIndex: SearchIndexRecord[] | null = null;
let inflightIndexPromise: Promise<SearchIndexRecord[]> | null = null;

async function fetchSearchIndexOnce(): Promise<SearchIndexRecord[]> {
  if (cachedIndex) return cachedIndex;
  if (!inflightIndexPromise) {
    inflightIndexPromise = fetch("/search-index.json", {
      cache: "default",
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return res.json() as Promise<SearchIndexRecord[]>;
      })
      .then((data) => {
        cachedIndex = Array.isArray(data) ? data : [];
        inflightIndexPromise = null;
        return cachedIndex;
      })
      .catch((err) => {
        inflightIndexPromise = null;
        throw err;
      });
  }
  return inflightIndexPromise;
}

function matchesTab(record: SearchIndexRecord, tab: PaletteTab): boolean {
  if (tab === "all") return true;
  if (tab === "notes") return record.kind === "note";
  if (tab === "strands")
    return record.kind === "strand-note" || record.kind === "strand";
  if (tab === "simulators") return record.kind === "simulator";
  if (tab === "courses") return record.kind === "course";
  return true;
}

/**
 * Checks if query characters appear in order inside target and returns a
 * compactness bonus (higher when matches are contiguous or near the start).
 */
function fuzzySubsequenceScore(target: string, query: string): number {
  if (!query || query.length > target.length) return 0;
  let ti = 0;
  let qi = 0;
  let firstIdx = -1;
  let consecutive = 0;
  let maxConsecutive = 0;

  while (ti < target.length && qi < query.length) {
    if (target[ti] === query[qi]) {
      if (firstIdx === -1) firstIdx = ti;
      consecutive += 1;
      if (consecutive > maxConsecutive) maxConsecutive = consecutive;
      qi += 1;
    } else {
      consecutive = 0;
    }
    ti += 1;
  }

  if (qi < query.length) return 0;
  const span = ti - firstIdx;
  const density = query.length / Math.max(span, 1);
  return Math.round(28 + density * 24 + maxConsecutive * 4);
}

function scoreRecord(record: SearchIndexRecord, tokens: string[], fullQuery: string): number {
  const title = record.title.toLowerCase();
  const scope = record.courseOrStrand.toLowerCase();
  const category = record.category.toLowerCase();
  const excerpt = record.excerpt.toLowerCase();
  const tags = record.tags;

  let total = 0;

  // Full-phrase bonuses
  if (title === fullQuery || scope === fullQuery) total += 950;
  else if (title.startsWith(fullQuery)) total += 520;
  else if (scope.startsWith(fullQuery)) total += 440;
  else if (title.includes(fullQuery)) total += 260;

  for (const token of tokens) {
    let tokenScore = 0;

    if (title === token || scope === token) {
      tokenScore = Math.max(tokenScore, 420);
    } else if (title.startsWith(token)) {
      tokenScore = Math.max(tokenScore, 310);
    } else if (scope.startsWith(token)) {
      tokenScore = Math.max(tokenScore, 280);
    } else {
      const wordIdx = title.indexOf(` ${token}`);
      if (wordIdx !== -1) {
        tokenScore = Math.max(tokenScore, 220);
      } else if (title.includes(token)) {
        tokenScore = Math.max(tokenScore, 165);
      }
    }

    if (category.startsWith(token)) {
      tokenScore = Math.max(tokenScore, 145);
    } else if (category.includes(token)) {
      tokenScore = Math.max(tokenScore, 105);
    }

    for (const tag of tags) {
      if (tag === token) {
        tokenScore = Math.max(tokenScore, 190);
        break;
      }
      if (tag.startsWith(token)) {
        tokenScore = Math.max(tokenScore, 140);
      } else if (tag.includes(token)) {
        tokenScore = Math.max(tokenScore, 95);
      }
    }

    if (excerpt.includes(token)) {
      tokenScore = Math.max(tokenScore, 65);
    }

    if (tokenScore === 0 && token.length >= 2) {
      const fuzzyTitle = fuzzySubsequenceScore(title, token);
      const fuzzyScope = fuzzySubsequenceScore(scope, token);
      tokenScore = Math.max(fuzzyTitle, fuzzyScope);
    }

    if (tokenScore === 0) return 0;
    total += tokenScore;
  }

  // Helpful hub tie-breaker for short queries (e.g. "ctf", "os", "net")
  if (fullQuery.length <= 5) {
    if (record.kind === "course" || record.kind === "strand") total += 45;
    else if (record.kind === "simulator") total += 25;
  }

  return total;
}

function KindBadge({ kind }: { kind: SearchRecordKind }) {
  if (kind === "course") {
    return (
      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[9px] font-mono uppercase tracking-wider rounded border border-[var(--zen-cyan)]/45 bg-[var(--zen-cyan)]/10 text-[var(--zen-cyan)] shrink-0">
        <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
        COURSE
      </span>
    );
  }
  if (kind === "strand") {
    return (
      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[9px] font-mono uppercase tracking-wider rounded border border-[var(--zen-emerald)]/50 bg-[var(--zen-emerald)]/10 text-[var(--zen-emerald)] shrink-0">
        <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
          <path d="M12 2L2 12l10 10 10-10L12 2z" />
        </svg>
        STRAND
      </span>
    );
  }
  if (kind === "strand-note") {
    return (
      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[9px] font-mono uppercase tracking-wider rounded border border-[var(--zen-emerald)]/45 bg-[var(--zen-emerald)]/10 text-[var(--zen-emerald)] shrink-0">
        <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
        CTF / STRAND
      </span>
    );
  }
  if (kind === "simulator") {
    return (
      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[9px] font-mono uppercase tracking-wider rounded border border-[var(--zen-amber)]/50 bg-[var(--zen-amber)]/10 text-[var(--zen-amber)] shrink-0">
        <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
        </svg>
        SIMULATOR
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[9px] font-mono uppercase tracking-wider rounded border border-[var(--zen-border)] bg-[var(--zen-void)]/70 text-[var(--zen-ink-muted)] shrink-0">
      <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
      </svg>
      NOTE
    </span>
  );
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const { universe } = useTheme();
  const { isNoteCompleted, recentNotes } = useStudyPlan();
  const inputId = useId();
  const listboxId = useId();

  const [records, setRecords] = useState<SearchIndexRecord[]>(
    () => cachedIndex || []
  );
  const [indexLoaded, setIndexLoaded] = useState<boolean>(
    () => cachedIndex !== null
  );
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState<PaletteTab>("all");
  const [activeIndex, setActiveIndex] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const loading = isOpen && !indexLoaded && !fetchError;

  // Lazy-load /search-index.json only when the palette opens for the first time
  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;
    if (!cachedIndex) {
      fetchSearchIndexOnce()
        .then((data) => {
          if (!cancelled) {
            setRecords(data);
            setIndexLoaded(true);
            setFetchError(null);
          }
        })
        .catch(() => {
          if (!cancelled) {
            setFetchError("Unable to load search index. Try refreshing.");
          }
        });
    }

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 30);

    return () => {
      cancelled = true;
      window.clearTimeout(focusTimer);
    };
  }, [isOpen, retryCount]);

  const tabCounts = useMemo(() => {
    const counts: Record<PaletteTab, number> = {
      all: records.length,
      notes: 0,
      strands: 0,
      simulators: 0,
      courses: 0,
    };
    for (const r of records) {
      if (r.kind === "note") counts.notes += 1;
      else if (r.kind === "strand" || r.kind === "strand-note") counts.strands += 1;
      else if (r.kind === "simulator") counts.simulators += 1;
      else if (r.kind === "course") counts.courses += 1;
    }
    return counts;
  }, [records]);

  const results = useMemo(() => {
    const scoped = records.filter((r) => matchesTab(r, activeTab));
    const trimmed = query.trim().toLowerCase();

    if (!trimmed) {
      // When empty query on "all", surface recent visited notes first if matched, then hubs & simulators
      if (activeTab === "all" && recentNotes.length > 0) {
        const recentUrls = new Set(recentNotes.map((r) => r.url.toLowerCase()));
        const recentMatches = scoped.filter((r) => {
          try {
            return recentUrls.has(decodeURIComponent(r.href).toLowerCase());
          } catch {
            return recentUrls.has(r.href.toLowerCase());
          }
        });
        const rest = scoped.filter((r) => !recentMatches.includes(r));
        return [...recentMatches, ...rest].slice(0, MAX_RESULTS);
      }
      return scoped.slice(0, MAX_RESULTS);
    }

    const tokens = trimmed.split(/\s+/).filter(Boolean);
    const scored: { record: SearchIndexRecord; score: number }[] = [];

    for (const rec of scoped) {
      const s = scoreRecord(rec, tokens, trimmed);
      if (s > 0) {
        scored.push({ record: rec, score: s });
      }
    }

    scored.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.record.title.localeCompare(b.record.title);
    });

    return scored.slice(0, MAX_RESULTS).map((entry) => entry.record);
  }, [records, activeTab, query, recentNotes]);

  const safeActiveIndex =
    results.length > 0 ? Math.min(activeIndex, results.length - 1) : 0;

  // Keep active row visible inside scrollable listbox
  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>(
      `[data-result-index="${safeActiveIndex}"]`
    );
    activeEl?.scrollIntoView({ block: "nearest" });
  }, [safeActiveIndex, isOpen, results.length]);

  const openRecord = useCallback(
    (record: SearchIndexRecord, focusInGraph: boolean) => {
      onClose();
      if (focusInGraph) {
        router.push(`/graph?focus=${encodeURIComponent(record.slug)}`);
      } else {
        router.push(record.href);
      }
    },
    [onClose, router]
  );

  // Keyboard navigation while modal is open
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (results.length > 0) {
          setActiveIndex((prev) => (Math.min(prev, results.length - 1) + 1) % results.length);
        }
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        if (results.length > 0) {
          setActiveIndex(
            (prev) => (Math.min(prev, results.length - 1) - 1 + results.length) % results.length
          );
        }
        return;
      }
      if (e.key === "Enter" && results.length > 0) {
        // Don't hijack Enter if user is explicitly activating a filter tab button
        const activeTag = document.activeElement?.getAttribute("role");
        if (activeTag === "tab") return;
        e.preventDefault();
        const chosen = results[safeActiveIndex] || results[0];
        if (chosen) {
          openRecord(chosen, e.shiftKey);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, results, safeActiveIndex, openRecord]);

  const activeOptionId =
    results.length > 0 ? `${listboxId}-opt-${safeActiveIndex}` : undefined;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[90] flex items-start justify-center pt-[8vh] sm:pt-[11vh] px-3 sm:px-6 pb-6 print:hidden"
          role="presentation"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: EASE_ENGRAM }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-md"
            aria-hidden="true"
          />

          {/* Palette Shell */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Global Command Palette"
            initial={{ opacity: 0, scale: 0.97, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.22, ease: EASE_ENGRAM }}
            className="relative z-10 w-full max-w-2xl max-h-[78vh] flex flex-col bg-[var(--zen-void)] border border-[var(--zen-border)] rounded-xl shadow-2xl overflow-hidden text-[var(--zen-frost)] universe-card"
          >
            {/* Top Search Input Bar */}
            <div className="px-4 py-3.5 border-b border-[var(--zen-border)] bg-[var(--zen-card)] flex items-center gap-3 shrink-0">
              <svg
                className="w-4 h-4 text-[var(--zen-cyan)] shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>

              <label htmlFor={inputId} className="sr-only">
                Search notes, CTF strands, courses, and simulators
              </label>
              <input
                ref={inputRef}
                id={inputId}
                type="text"
                role="combobox"
                aria-expanded="true"
                aria-controls={listboxId}
                aria-activedescendant={activeOptionId}
                aria-autocomplete="list"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder="Search 630+ monographs, CTF playbooks, courses, or simulators..."
                className="flex-1 min-w-0 bg-transparent text-sm font-mono text-[var(--zen-snow)] placeholder:text-[var(--zen-ink-muted)] focus:outline-none"
                autoComplete="off"
                spellCheck={false}
              />

              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setActiveIndex(0);
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear search query"
                  className="px-2 py-1 text-[10px] font-mono rounded border border-[var(--zen-border)] hover:border-[var(--zen-cyan)] text-[var(--zen-ink-muted)] hover:text-[var(--zen-cyan)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zen-cyan)]"
                >
                  CLEAR
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                aria-label="Close Command Palette"
                className="px-2 py-1 text-[10px] font-mono rounded border border-[var(--zen-border)] hover:border-[var(--zen-cyan)] text-[var(--zen-ink-muted)] hover:text-[var(--zen-snow)] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zen-cyan)]"
              >
                ESC
              </button>
            </div>

            {/* Filter Tabs Row */}
            <div
              role="tablist"
              aria-label="Filter command palette results by category"
              className="px-4 py-2 border-b border-[var(--zen-border)] bg-[var(--zen-void)] flex items-center gap-1.5 overflow-x-auto shrink-0"
            >
              {FILTER_TABS.map((tab) => {
                const isSelected = activeTab === tab.id;
                const count = tabCounts[tab.id];
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setActiveIndex(0);
                      inputRef.current?.focus();
                    }}
                    className={`min-h-[30px] px-2.5 py-1 text-[10px] font-mono tracking-wider uppercase rounded border transition-all whitespace-nowrap flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zen-cyan)] ${
                      isSelected
                        ? "border-[var(--zen-cyan)] bg-[var(--zen-cyan)]/15 text-[var(--zen-cyan)] font-semibold"
                        : "border-[var(--zen-border)]/70 bg-[var(--zen-card)] text-[var(--zen-ink-muted)] hover:text-[var(--zen-snow)] hover:border-[var(--zen-border)]"
                    }`}
                  >
                    <span>{tab.label}</span>
                    {records.length > 0 && (
                      <span className="text-[9px] opacity-75">{count}</span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Results Listbox */}
            <div
              ref={listRef}
              id={listboxId}
              role="listbox"
              aria-label="Search results"
              className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar min-h-[220px]"
            >
              {loading && (
                <div className="py-14 flex flex-col items-center justify-center gap-3 text-[var(--zen-ink-muted)]">
                  <div className="w-5 h-5 border-2 border-[var(--zen-border)] border-t-[var(--zen-cyan)] rounded-full animate-spin" />
                  <span className="text-[11px] font-mono tracking-widest uppercase">
                    HYDRATING ARCHIVE INDEX...
                  </span>
                </div>
              )}

              {!loading && fetchError && (
                <div className="py-12 px-4 text-center space-y-2">
                  <p className="text-xs font-mono text-[var(--zen-hanko)]">
                    {fetchError}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      cachedIndex = null;
                      setIndexLoaded(false);
                      setFetchError(null);
                      setRetryCount((c) => c + 1);
                    }}
                    className="px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider rounded border border-[var(--zen-cyan)] text-[var(--zen-cyan)] hover:bg-[var(--zen-cyan)] hover:text-[var(--zen-void)] transition-colors"
                  >
                    RETRY FETCH
                  </button>
                </div>
              )}

              {!loading && !fetchError && results.length === 0 && (
                <div className="py-14 px-4 text-center space-y-1.5 text-[var(--zen-ink-muted)]">
                  <p className="text-xs font-mono tracking-wider uppercase text-[var(--zen-snow)]">
                    NO MATCHES FOR &ldquo;{query.trim()}&rdquo;
                  </p>
                  <p className="text-[11px] font-mono">
                    Try a course code (e.g. CSOPESY, NSSECU2), CTF category, or simulator keyword.
                  </p>
                </div>
              )}

              {!loading &&
                !fetchError &&
                results.map((item, idx) => {
                  const isActive = idx === safeActiveIndex;
                  const decodedHref = (() => {
                    try {
                      return decodeURIComponent(item.href);
                    } catch {
                      return item.href;
                    }
                  })();
                  const isCompleted =
                    (item.kind === "note" || item.kind === "strand-note") &&
                    isNoteCompleted(decodedHref);

                  return (
                    <button
                      key={`${item.kind}:${item.slug}`}
                      id={`${listboxId}-opt-${idx}`}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      data-result-index={idx}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={(e) => openRecord(item, e.shiftKey)}
                      className={`w-full text-left px-3.5 py-2.5 rounded-lg border transition-colors flex flex-col gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zen-cyan)] ${
                        isActive
                          ? "border-[var(--zen-cyan)] bg-[var(--zen-cyan)]/10 text-[var(--zen-snow)]"
                          : "border-transparent hover:border-[var(--zen-border)] hover:bg-[var(--zen-card)] text-[var(--zen-frost)]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 min-w-0">
                        <div className="flex items-center gap-2 min-w-0">
                          <KindBadge kind={item.kind} />
                          <span className="text-xs sm:text-[13px] font-semibold text-[var(--zen-snow)] truncate">
                            {item.title}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {isCompleted && (
                            <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold uppercase rounded bg-[var(--zen-emerald)]/15 text-[var(--zen-emerald)] border border-[var(--zen-emerald)]/40">
                              DONE
                            </span>
                          )}
                          <span className="text-[10px] font-mono text-[var(--zen-cyan)] font-semibold uppercase">
                            {item.courseOrStrand}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 min-w-0">
                        <p className="text-[11px] text-[var(--zen-ink-muted)] truncate min-w-0">
                          {item.excerpt || item.category}
                        </p>
                        <span className="hidden sm:inline text-[9px] font-mono text-[var(--zen-ink-muted)] shrink-0 uppercase tracking-wider">
                          {item.category}
                        </span>
                      </div>
                    </button>
                  );
                })}
            </div>

            {/* Footer Keyboard Legend */}
            <div className="px-4 py-2.5 border-t border-[var(--zen-border)] bg-[var(--zen-card)] flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-[var(--zen-ink-muted)] shrink-0">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded border border-[var(--zen-border)] bg-[var(--zen-void)] text-[var(--zen-snow)]">
                    ↑↓
                  </kbd>
                  <span>Navigate</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded border border-[var(--zen-border)] bg-[var(--zen-void)] text-[var(--zen-snow)]">
                    ↵
                  </kbd>
                  <span>Open</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded border border-[var(--zen-border)] bg-[var(--zen-void)] text-[var(--zen-cyan)]">
                    ⇧↵
                  </kbd>
                  <span>Graph Focus</span>
                </span>
              </div>
              <span className="uppercase tracking-wider">
                {universe === "cyber-zen" ? "索引 // " : ""}
                {results.length} SHOWN
                {records.length > 0 ? ` · ${records.length} INDEXED` : ""}
              </span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
