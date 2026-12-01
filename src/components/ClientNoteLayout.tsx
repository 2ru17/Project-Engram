"use client";

import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useMotionValue } from "motion/react";
import { useRouter, usePathname } from "next/navigation";
import { FlaskConical, Focus, Minimize2, Clock, FileText } from "lucide-react";
import DirectoryView from "./DirectoryView";
import { useStudyPlan } from "./StudyPlanProvider";
import { useTheme, UNIVERSE_REGISTRY } from "./ThemeProvider";
import ExportMenu from "./ExportMenu";
import { CourseSimulatorDock } from "./simulators/CourseSimulatorDock";
import { getSimulatorsForNoteContext } from "@/lib/simulator-links";

interface TocItem {
  text: string;
  depth: number;
  slug: string;
}

interface ClientNoteLayoutProps {
  children: React.ReactNode;
  title: string;
  parentUrl: string;
  toc?: TocItem[];
  lastUpdated?: string | null;
  isMonograph?: boolean;
  courseCode?: string;
  strandSlug?: string;
  categorySlug?: string;
  categoryName?: string;
  wordCount?: number;
  estimatedMinutes?: number;
  noteStatus?: string;
  rawMarkdown?: string;
}

export default function ClientNoteLayout({
  children,
  title,
  parentUrl,
  toc = [],
  lastUpdated,
  isMonograph = false,
  courseCode,
  strandSlug,
  categorySlug,
  categoryName,
  wordCount,
  estimatedMinutes,
  noteStatus,
  rawMarkdown,
}: ClientNoteLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(true);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [is2xlViewport, setIs2xlViewport] = useState(false);
  const [isZenMode, setIsZenMode] = useState(false);
  const [activeTocSlug, setActiveTocSlug] = useState<string>("");
  const prevSidebarOpenRef = useRef<boolean>(true);
  const mainColumnRef = useRef<HTMLElement>(null);
  const readingProgress = useMotionValue(0);

  const {
    isNoteCompleted,
    toggleNoteCompleted,
    markNoteVisited,
    setSyncModalOpen,
  } = useStudyPlan();
  const { universe } = useTheme();

  const decodedPath = decodeURIComponent(pathname || "");
  const completed = isMonograph && decodedPath ? isNoteCompleted(decodedPath) : false;

  const linkedSimulators = useMemo(
    () =>
      getSimulatorsForNoteContext({
        courseCode,
        strandSlug,
        categorySlug,
        categoryName,
      }),
    [courseCode, strandSlug, categorySlug, categoryName]
  );

  const formattedWordCount = useMemo(() => {
    if (typeof wordCount !== "number" || wordCount <= 0) return null;
    return wordCount.toLocaleString("en-US");
  }, [wordCount]);

  const readingTimeLabel = useMemo(() => {
    if (typeof estimatedMinutes !== "number" || estimatedMinutes <= 0) return null;
    return `${estimatedMinutes} min read`;
  }, [estimatedMinutes]);

  const isExplorerActive = is2xlViewport ? isDesktopSidebarOpen : isMobileDrawerOpen;

  const toggleZenMode = useCallback(() => {
    setIsZenMode((prev) => {
      if (!prev) {
        prevSidebarOpenRef.current = isDesktopSidebarOpen;
        setIsDesktopSidebarOpen(false);
        setIsMobileDrawerOpen(false);
        return true;
      }
      if (typeof window !== "undefined" && window.innerWidth >= 1536) {
        setIsDesktopSidebarOpen(prevSidebarOpenRef.current);
      }
      return false;
    });
  }, [isDesktopSidebarOpen]);

  const handleToggleExplorer = useCallback(() => {
    const isDesktop =
      typeof window !== "undefined" && window.innerWidth >= 1536;
    if (isZenMode) {
      setIsZenMode(false);
      if (isDesktop) setIsDesktopSidebarOpen(true);
      else setIsMobileDrawerOpen(true);
      return;
    }
    if (isDesktop) {
      setIsDesktopSidebarOpen((prev) => !prev);
    } else {
      setIsMobileDrawerOpen((prev) => !prev);
    }
  }, [isZenMode]);

  // Keyboard shortcut: press Z (when not typing or inside an open modal) to toggle Zen Reader Mode
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key.toLowerCase() !== "z") return;

      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        target?.isContentEditable
      ) {
        return;
      }
      if (document.querySelector('[aria-modal="true"]')) {
        return;
      }

      e.preventDefault();
      toggleZenMode();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleZenMode]);

  // Hardware-accelerated reading progress bar along the reader header
  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const mainEl = mainColumnRef.current;
      if (mainEl) {
        const rect = mainEl.getBoundingClientRect();
        const totalScrollable = mainEl.offsetHeight - window.innerHeight * 0.7;
        if (totalScrollable > 24) {
          const scrolled = Math.max(0, -rect.top + 110);
          const ratio = Math.min(1, Math.max(0, scrolled / totalScrollable));
          readingProgress.set(ratio);
          return;
        }
      }

      const docEl = document.documentElement;
      const maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
      readingProgress.set(Math.min(1, Math.max(0, window.scrollY / maxScroll)));
    };

    const onScrollOrResize = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [pathname, isZenMode, readingProgress]);

  // Record last visited monograph for stateless EG2 code and Study Plan resume
  useEffect(() => {
    if (isMonograph && decodedPath && title) {
      markNoteVisited(decodedPath, title, courseCode);
    }
  }, [isMonograph, decodedPath, title, courseCode, markNoteVisited]);

  // Track 2xl viewport via matchMedia so mobile/laptop never flashes the drawer or fetches /api/directory eagerly
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(min-width: 1536px)");
    const update = () => {
      setIs2xlViewport(mq.matches);
      if (mq.matches) {
        setIsMobileDrawerOpen(false);
      }
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Dismiss mobile Vault Explorer drawer on Escape
  useEffect(() => {
    if (!isMobileDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMobileDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isMobileDrawerOpen]);

  // Track active heading for TOC scroll-spy
  useEffect(() => {
    if (toc.length === 0) return;

    const handleScroll = () => {
      const headingElements = toc
        .map((item) => document.getElementById(item.slug))
        .filter(Boolean) as HTMLElement[];

      const scrollPosition = window.scrollY + 140;

      for (let i = headingElements.length - 1; i >= 0; i--) {
        const el = headingElements[i];
        if (el.offsetTop <= scrollPosition) {
          setActiveTocSlug(el.id);
          return;
        }
      }
      if (headingElements.length > 0) {
        setActiveTocSlug(headingElements[0].id);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [toc]);

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-[var(--zen-void)] text-[var(--zen-frost)] relative selection:bg-[var(--zen-cyan)]/20 selection:text-[var(--zen-cyan)] transition-colors duration-500">
      {/* Background Subtle Radial Vignette (Cyber-Zen & Parallax only) */}
      {(universe === "cyber-zen" || universe === "parallax") && (
        <div
          className="fixed inset-0 pointer-events-none z-0 opacity-20 bg-[radial-gradient(circle_at_50%_15%,var(--zen-cyan)_0%,transparent_60%)] print:hidden"
          aria-hidden="true"
        />
      )}

      {/* Sub-Header Ribbon: Note Studio Command Strip (Docks right below TopNav at sticky top-[53px]) */}
      <div className="sticky top-[53px] left-0 w-full z-20 px-3 sm:px-8 py-2 sm:py-2.5 bg-[var(--zen-void)]/90 backdrop-blur-xl border-b border-[var(--zen-border)] transition-colors duration-500 print:hidden">
        <div className="max-w-[1600px] mx-auto flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-4">
          {/* Left: Return & Module Trigger */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => router.push("/notes?view=directory")}
              className="group shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded border border-[var(--zen-border)] hover:border-[var(--zen-cyan)] bg-[var(--zen-card)] hover:bg-[var(--zen-card-hover)] transition-all text-xs font-mono text-[var(--zen-frost)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zen-cyan)]"
              title="Return to Archival Catalog"
              aria-label="Return to Archival Catalog"
            >
              <svg
                className="w-3.5 h-3.5 text-[var(--zen-ink-muted)] group-hover:text-[var(--zen-cyan)] transition-colors"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
              <span className="hidden sm:inline tracking-wider">ARCHIVE</span>
            </button>

            {/* Collapsible Explorer Toggle */}
            <button
              type="button"
              onClick={handleToggleExplorer}
              className={`shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded border text-xs font-mono tracking-wider transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zen-cyan)] ${
                isExplorerActive && !isZenMode
                  ? "border-[var(--zen-cyan)] text-[var(--zen-cyan)] bg-[var(--zen-cyan)]/15 font-semibold"
                  : "border-[var(--zen-border)] text-[var(--zen-frost)] hover:border-[var(--zen-cyan)] hover:text-[var(--zen-cyan)] bg-[var(--zen-card)]"
              }`}
              title={isExplorerActive && !isZenMode ? "Collapse Explorer (Hide Sidebar)" : "Expand Explorer (Show Sidebar)"}
              aria-label="Toggle explorer sidebar"
              aria-pressed={isExplorerActive && !isZenMode}
            >
              <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <line x1="9" y1="3" x2="9" y2="21" />
              </svg>
              <span className="hidden sm:inline">{isExplorerActive && !isZenMode ? "HIDE EXPLORER" : "EXPLORER"}</span>
              <span className="sm:hidden text-[10px]">INDEX</span>
              {universe === "cyber-zen" && (
                <span className="hidden md:inline text-[10px] text-[var(--zen-ink-muted)] font-serif">目録</span>
              )}
            </button>

            {/* Note Title, Status Badge & Reading Telemetry */}
            <div className="flex items-center gap-2 sm:gap-2.5 pl-2 sm:pl-3 border-l border-[var(--zen-border)] min-w-0 truncate">
              <span className="hidden md:inline px-1.5 py-0.5 text-[9px] font-mono tracking-widest text-[var(--zen-cyan)] border border-[var(--zen-cyan)]/30 bg-[var(--zen-cyan)]/5 uppercase shrink-0 font-semibold">
                {isMonograph ? "MONOGRAPH" : "INDEX"}
              </span>
              {isMonograph && (readingTimeLabel || formattedWordCount) && (
                <span className="hidden 2xl:inline-flex items-center gap-1.5 text-[10px] font-mono tabular-nums text-[var(--zen-ink-muted)] shrink-0">
                  {readingTimeLabel && <span>{readingTimeLabel}</span>}
                  {readingTimeLabel && formattedWordCount && <span aria-hidden="true">·</span>}
                  {formattedWordCount && <span>{formattedWordCount} words</span>}
                </span>
              )}
              <h1
                className="text-xs sm:text-sm font-semibold tracking-wider text-[var(--zen-snow)] truncate"
                style={{ fontFamily: "var(--font-zen-display, var(--font-wuxia-primary, serif))" }}
              >
                {title.toUpperCase()}
              </h1>
            </div>
          </div>

          {/* Right: Zen Mode, Export, Completion Toggle, Sync Trigger & Date */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Zen Reader Mode Toggle (Shortcut: Z) */}
            <button
              type="button"
              onClick={toggleZenMode}
              aria-pressed={isZenMode}
              aria-label={isZenMode ? "Exit Zen Reader Mode (Z)" : "Enter Zen Reader Mode (Z)"}
              title={isZenMode ? "Exit Zen Mode (Z)" : "Zen Reader Mode — collapse Explorer & Outline (Z)"}
              className={`inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 rounded border text-[10px] font-mono tracking-wider uppercase transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zen-cyan)] ${
                isZenMode
                  ? "border-[var(--zen-cyan)] bg-[var(--zen-cyan)] text-[var(--zen-void)] font-bold"
                  : "border-[var(--zen-border)] hover:border-[var(--zen-cyan)] bg-[var(--zen-card)] text-[var(--zen-frost)] hover:text-[var(--zen-cyan)]"
              }`}
            >
              {isZenMode ? (
                <Minimize2 className="w-3 h-3 shrink-0" aria-hidden="true" />
              ) : (
                <Focus className="w-3 h-3 shrink-0" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{isZenMode ? "EXIT ZEN" : "ZEN"}</span>
              <kbd
                className={`hidden sm:inline-block px-1 py-0 text-[9px] rounded border leading-tight ${
                  isZenMode
                    ? "border-[var(--zen-void)]/30 bg-[var(--zen-void)]/15 text-[var(--zen-void)]"
                    : "border-[var(--zen-border)] bg-[var(--zen-void)] text-[var(--zen-ink-muted)]"
                }`}
              >
                Z
              </kbd>
            </button>

            {isMonograph && (
              <ExportMenu
                title={title}
                courseCode={courseCode}
                rawMarkdown={rawMarkdown}
                lastUpdated={lastUpdated}
              />
            )}

            {isMonograph && decodedPath && (
              <button
                type="button"
                onClick={() => toggleNoteCompleted(decodedPath, title)}
                aria-label={completed ? "Mark monograph incomplete" : "Mark monograph complete"}
                className={`px-2 sm:px-2.5 py-1 rounded border text-[10px] font-mono tracking-wider uppercase transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zen-cyan)] ${
                  completed
                    ? "border-[var(--zen-cyan)] bg-[var(--zen-cyan)] text-[var(--zen-void)] font-bold"
                    : "border-[var(--zen-border)] hover:border-[var(--zen-cyan)] text-[var(--zen-frost)] hover:text-[var(--zen-cyan)] bg-[var(--zen-card)]"
                }`}
                title="Toggle completion status in your Study Plan"
              >
                <span className="hidden sm:inline">{completed ? "[x] COMPLETED" : "[ ] MARK COMPLETE"}</span>
                <span className="sm:hidden">{completed ? "[x] DONE" : "[ ] DONE"}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setSyncModalOpen(true)}
              className="hidden md:inline-flex px-2.5 py-1 rounded border border-[var(--zen-border)] hover:border-[var(--zen-cyan)] bg-[var(--zen-card)] text-[10px] font-mono tracking-wider text-[var(--zen-ink-muted)] hover:text-[var(--zen-cyan)] transition-colors uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zen-cyan)]"
              title="Open Study Plan and EG2 Sync Code"
            >
              STUDY PLAN
            </button>

            {lastUpdated && (
              <div className="hidden lg:flex items-center gap-2 text-[10px] font-mono text-[var(--zen-ink-muted)] pl-2 border-l border-[var(--zen-border)]">
                <span>COMPILED:</span>
                <span className="text-[var(--zen-frost)] font-semibold">
                  {lastUpdated}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Thin Top Reading-Progress Bar along Reader Header */}
        <div
          className="pointer-events-none absolute left-0 right-0 bottom-0 h-[2px] bg-[var(--zen-border)]/35 overflow-hidden print:hidden"
          aria-hidden="true"
        >
          <motion.div
            className="h-full w-full origin-left bg-[var(--zen-cyan)]"
            style={{
              scaleX: readingProgress,
              boxShadow: "var(--universe-progress-glow, none)",
            }}
          />
        </div>
      </div>

      {/* Slide-out Mobile & Tablet Drawer (Only active below 2xl; initialized closed to prevent SSR flash) */}
      <AnimatePresence>
        {isMobileDrawerOpen && (
          <div className="2xl:hidden print:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsMobileDrawerOpen(false)}
              className="fixed inset-0 z-[47] bg-black/60 backdrop-blur-sm"
              aria-hidden="true"
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Vault Explorer"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="fixed top-0 left-0 w-full sm:w-96 h-full bg-[var(--zen-void)] border-r border-[var(--zen-border)] shadow-2xl z-[48] pt-20 px-4 pb-6 flex flex-col"
            >
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-[var(--zen-border)] shrink-0">
                <div className="flex items-center gap-2.5">
                  <span className="text-[var(--zen-cyan)] text-sm">◇</span>
                  <div>
                    <h2
                      className="text-sm font-semibold tracking-widest text-[var(--zen-snow)] uppercase"
                      style={{ fontFamily: "var(--font-zen-display, serif)" }}
                    >
                      VAULT EXPLORER
                    </h2>
                    <span className="text-[10px] font-mono text-[var(--zen-ink-muted)] tracking-wider">
                      {universe === "cyber-zen" ? "CURRICULAR DIRECTORY // 目録" : "CURRICULAR DIRECTORY"}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="w-7 h-7 rounded flex items-center justify-center border border-[var(--zen-border)] hover:border-[var(--zen-cyan)] text-[var(--zen-ink-muted)] hover:text-[var(--zen-cyan)] transition-colors text-xs font-mono"
                  aria-label="Close Explorer"
                >
                  [x]
                </button>
              </div>
              <div className="flex-1 overflow-hidden">
                <DirectoryView />
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Reading Studio Layout: 3-Column Architecture */}
      <div className="max-w-[1600px] w-full mx-auto px-4 sm:px-8 py-8 lg:py-12 relative z-10 flex gap-8 justify-center print:p-0 print:max-w-none print:block">
        {/* Left Rail: Desktop Docked Explorer (Fully collapsible on 2xl+ screens) */}
        <AnimatePresence initial={false}>
          {isDesktopSidebarOpen && !isZenMode && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: "18rem", opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="hidden 2xl:flex print:!hidden w-72 shrink-0 self-start sticky top-[110px] h-[calc(100vh-140px)] p-4 rounded-xl border border-[var(--zen-border)] bg-[var(--zen-card)] backdrop-blur-xl shadow-xl flex-col overflow-hidden"
            >
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-[var(--zen-border)] shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[var(--zen-cyan)] text-xs shrink-0">◇</span>
                  <span
                    className="text-xs font-semibold tracking-wider text-[var(--zen-snow)] uppercase truncate"
                    style={{ fontFamily: "var(--font-zen-display, serif)" }}
                  >
                    VAULT EXPLORER
                  </span>
                  {universe === "cyber-zen" && (
                    <span className="text-[10px] font-mono text-[var(--zen-ink-muted)] uppercase shrink-0">目録</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setIsDesktopSidebarOpen(false)}
                  className="w-6 h-6 rounded flex items-center justify-center border border-[var(--zen-border)] hover:border-[var(--zen-cyan)] text-[var(--zen-ink-muted)] hover:text-[var(--zen-cyan)] transition-colors text-xs font-mono shrink-0 ml-2"
                  title="Collapse Explorer"
                  aria-label="Collapse explorer sidebar"
                >
                  [x]
                </button>
              </div>
              <div className="flex-1 overflow-hidden">
                {is2xlViewport ? <DirectoryView /> : null}
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Center Column: Reading Canvas */}
        <main
          ref={mainColumnRef}
          className={`w-full max-w-3xl min-w-0 flex-1 overflow-x-hidden transition-all duration-300 print:max-w-none print:w-full print:overflow-visible ${
            isZenMode ? "mx-auto" : ""
          }`}
        >
          {/* Print-Only Academic Masthead */}
          <div className="hidden print:block mb-8 pb-4 border-b-2 border-[var(--zen-border)]">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-[var(--zen-ink-muted)] mb-2">
              <span>
                PROJECT ENGRAM // {courseCode ? `${courseCode} MONOGRAPH` : "ACADEMIC ARCHIVE"}
              </span>
              <span>
                DESIGN: {UNIVERSE_REGISTRY[universe]?.label.toUpperCase() || "CYBER-ZEN"}
                {lastUpdated ? ` · REV ${lastUpdated}` : ""}
              </span>
            </div>
            <h1
              className="text-2xl font-bold tracking-wider uppercase text-[var(--zen-snow)]"
              style={{ fontFamily: "var(--font-zen-display, serif)" }}
            >
              {title}
            </h1>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="min-w-0 w-full max-w-full"
          >
            {/* Monograph Status & Reading Telemetry Strip */}
            {isMonograph && (
              <div className="mb-5 pb-3 border-b border-[var(--zen-border)]/70 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono print:hidden">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 text-[10px] tracking-widest uppercase border border-[var(--zen-cyan)]/40 bg-[var(--zen-cyan)]/10 text-[var(--zen-cyan)] font-semibold rounded-sm">
                    STATUS: {(noteStatus || "completed").toUpperCase()}
                  </span>
                  {courseCode && (
                    <span className="px-2 py-0.5 text-[10px] tracking-wider uppercase border border-[var(--zen-border)] bg-[var(--zen-card)] text-[var(--zen-frost)] rounded-sm">
                      {strandSlug && categoryName
                        ? `${courseCode} · ${categoryName}`
                        : courseCode}
                    </span>
                  )}
                  {readingTimeLabel && (
                    <span className="inline-flex items-center gap-1 text-[var(--zen-ink-muted)] tabular-nums">
                      <Clock className="w-3 h-3 text-[var(--zen-cyan)]" aria-hidden="true" />
                      <span>{readingTimeLabel}</span>
                    </span>
                  )}
                  {formattedWordCount && (
                    <span className="inline-flex items-center gap-1 text-[var(--zen-ink-muted)] tabular-nums">
                      <FileText className="w-3 h-3 text-[var(--zen-cyan)]" aria-hidden="true" />
                      <span>{formattedWordCount} words</span>
                    </span>
                  )}
                </div>

                {isZenMode && (
                  <span className="px-2 py-0.5 text-[10px] tracking-widest uppercase border border-[var(--zen-cyan)]/40 bg-[var(--zen-cyan)]/10 text-[var(--zen-cyan)] rounded-sm">
                    ZEN FOCUS ACTIVE
                  </span>
                )}
              </div>
            )}

            {courseCode && !strandSlug && (
              <div className="print:hidden">
                <CourseSimulatorDock courseCode={courseCode} />
              </div>
            )}

            {/* Mobile / Tablet Interactive Lab Bridge for Strand Notes (visible below xl where right rail is hidden) */}
            {strandSlug && linkedSimulators.length > 0 && (
              <div className="xl:hidden mb-6 p-3.5 rounded-xl border border-[var(--zen-border)] bg-[var(--zen-card)] universe-card print:hidden">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-mono tracking-widest uppercase text-[var(--zen-cyan)] font-semibold">
                    <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
                    INTERACTIVE LAB
                  </span>
                  <span className="text-[10px] font-mono text-[var(--zen-ink-muted)]">
                    {linkedSimulators.length} {linkedSimulators.length === 1 ? "LAB" : "LABS"}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {linkedSimulators.slice(0, 3).map((sim) => (
                    <Link
                      key={sim.id}
                      href={`/simulators?sim=${sim.id}`}
                      aria-label={`Launch ${sim.title} interactive simulator`}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-[var(--zen-border)] hover:border-[var(--zen-cyan)] bg-[var(--zen-void)]/75 text-xs font-mono text-[var(--zen-snow)] hover:text-[var(--zen-cyan)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zen-cyan)]"
                    >
                      <span aria-hidden="true">{sim.title}</span>
                      <span aria-hidden="true" className="text-[10px] text-[var(--zen-cyan)]">
                        ↗
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {children}

            {isMonograph && decodedPath && (
              <div className="mt-12 pt-6 border-t border-[var(--zen-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
                <div>
                  <span className="text-[10px] font-mono tracking-widest uppercase text-[var(--zen-ink-muted)] block">
                    STUDY PROGRESS TRACKER
                  </span>
                  <p className="text-xs text-[var(--zen-frost)] mt-0.5">
                    {completed
                      ? "This monograph is recorded as completed in your local profile and EG2 sync code."
                      : "Finished reviewing this monograph? Mark it complete to update your study plan progress."}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <ExportMenu
                    title={title}
                    courseCode={courseCode}
                    rawMarkdown={rawMarkdown}
                    lastUpdated={lastUpdated}
                  />
                  <button
                    type="button"
                    onClick={() => toggleNoteCompleted(decodedPath, title)}
                    className={`px-4 py-2 rounded border text-xs font-mono tracking-wider uppercase transition-all ${
                      completed
                        ? "border-[var(--zen-cyan)] bg-[var(--zen-cyan)] text-[var(--zen-void)] font-bold"
                        : "border-[var(--zen-cyan)] bg-[var(--zen-cyan)]/10 hover:bg-[var(--zen-cyan)]/20 text-[var(--zen-cyan)] font-semibold"
                    }`}
                  >
                    {completed ? "[x] COMPLETED" : "MARK AS COMPLETED"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSyncModalOpen(true)}
                    className="px-3 py-2 rounded border border-[var(--zen-border)] hover:border-[var(--zen-cyan)] bg-[var(--zen-card)] text-xs font-mono tracking-wider text-[var(--zen-ink-muted)] hover:text-[var(--zen-snow)] transition-colors"
                  >
                    EG2 CODE
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </main>

        {/* Right Rail: Table of Contents & Interactive Lab Bridge */}
        <AnimatePresence initial={false}>
          {!isZenMode && (toc.length > 0 || linkedSimulators.length > 0) && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: "16rem", opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="hidden xl:block print:!hidden w-64 shrink-0 pl-4 self-start sticky top-[110px] max-h-[calc(100vh-140px)] overflow-y-auto overflow-x-hidden custom-scrollbar"
            >
              <div className="w-60 space-y-6">
                {toc.length > 0 && (
                  <div className="border-l border-[var(--zen-border)] pl-4 py-1">
                    <div className="flex items-center justify-between mb-4 pb-2 border-b border-[var(--zen-border)]/50">
                      <span
                        className="text-xs font-semibold tracking-[0.2em] text-[var(--zen-cyan)] uppercase"
                        style={{ fontFamily: "var(--font-zen-display, serif)" }}
                      >
                        OUTLINE
                      </span>
                      <span className="text-[10px] font-mono text-[var(--zen-ink-muted)]">
                        {universe === "cyber-zen" ? `目次 · ${toc.length} SECTIONS` : `${toc.length} SECTIONS`}
                      </span>
                    </div>
                    <nav className="space-y-2.5" aria-label="Table of contents">
                      {toc.map((heading, i) => {
                        const isActive = activeTocSlug === heading.slug;
                        return (
                          <div
                            key={i}
                            className="truncate"
                            style={{ paddingLeft: `${(heading.depth - 1) * 0.6}rem` }}
                          >
                            <a
                              href={`#${heading.slug}`}
                              className={`text-xs block truncate transition-colors duration-200 ${
                                isActive
                                  ? "text-[var(--zen-cyan)] font-semibold"
                                  : "text-[var(--zen-ink-muted)] hover:text-[var(--zen-snow)]"
                              }`}
                              title={heading.text}
                            >
                              {heading.text}
                            </a>
                          </div>
                        );
                      })}
                    </nav>

                    {/* Jump to top helper */}
                    <div className="mt-6 pt-3 border-t border-[var(--zen-border)]">
                      <button
                        type="button"
                        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                        className="flex items-center gap-2 text-[10px] font-mono tracking-wider text-[var(--zen-ink-muted)] hover:text-[var(--zen-cyan)] transition-colors"
                      >
                        <span>↑</span>
                        <span>RETURN TO TOP</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Compact Interactive Lab Card (Bidirectional Note -> Simulator Bridge) */}
                {linkedSimulators.length > 0 && (
                  <section
                    aria-label="Interactive Lab Simulators"
                    className="universe-card rounded-xl border border-[var(--zen-border)] bg-[var(--zen-card)] p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--zen-border)]/70">
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-mono tracking-widest uppercase text-[var(--zen-cyan)] font-semibold">
                        <FlaskConical className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        INTERACTIVE LAB
                      </span>
                      <span className="text-[9px] font-mono text-[var(--zen-ink-muted)] uppercase">
                        {linkedSimulators.length === 1 ? "1 LAB" : `${linkedSimulators.length} LABS`}
                      </span>
                    </div>

                    <div className="space-y-2">
                      {linkedSimulators.slice(0, 4).map((sim) => (
                        <Link
                          key={sim.id}
                          href={`/simulators?sim=${sim.id}`}
                          aria-label={`Open ${sim.title} interactive simulator workbench`}
                          className="group block rounded-lg border border-[var(--zen-border)] hover:border-[var(--zen-cyan)] bg-[var(--zen-void)]/70 hover:bg-[var(--zen-card-hover)] p-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zen-cyan)]"
                        >
                          <div aria-hidden="true" className="space-y-1">
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-xs font-semibold text-[var(--zen-snow)] group-hover:text-[var(--zen-cyan)] transition-colors leading-snug">
                                {sim.title}
                              </span>
                              <span className="text-[11px] font-mono text-[var(--zen-ink-muted)] group-hover:text-[var(--zen-cyan)] shrink-0">
                                ↗
                              </span>
                            </div>
                            <span className="block text-[10px] font-mono text-[var(--zen-ink-muted)] truncate">
                              {sim.category}
                            </span>
                          </div>
                        </Link>
                      ))}
                    </div>

                    {linkedSimulators.length > 4 && (
                      <Link
                        href={`/simulators?sim=${linkedSimulators[0].id}`}
                        aria-label={`Explore all ${linkedSimulators.length} simulators in Studio`}
                        className="block pt-1 text-[10px] font-mono tracking-wider uppercase text-[var(--zen-cyan)] hover:underline"
                      >
                        Explore all {linkedSimulators.length} in Studio →
                      </Link>
                    )}
                  </section>
                )}
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
