"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useStudyPlan } from "@/components/StudyPlanProvider";
import { useTheme } from "@/components/ThemeProvider";

interface ContinueStudyingStripProps {
  compact?: boolean;
  className?: string;
}

const EASE_ENGRAM = [0.16, 1, 0.3, 1] as const;

function formatRelativeTime(timestamp: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 30) return `${diffDays}d ago`;
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

export default function ContinueStudyingStrip({
  compact = false,
  className = "",
}: ContinueStudyingStripProps) {
  const { isHydrated, recentNotes, isNoteCompleted, clearRecentNotes } =
    useStudyPlan();
  const { universe } = useTheme();

  // Strictly hydration-safe & hidden cleanly if user has no visit history yet
  if (!isHydrated || recentNotes.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Continue studying recently visited monographs"
      className={`print:hidden ${className}`}
    >
      <div className="flex items-center justify-between gap-3 mb-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <svg
            className="w-3.5 h-3.5 text-[var(--zen-cyan)] shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          <span className="text-[10px] font-mono tracking-[0.22em] uppercase text-[var(--zen-cyan)] font-semibold truncate">
            {universe === "cyber-zen"
              ? "CONTINUE STUDYING // 継続学習"
              : "CONTINUE STUDYING"}
          </span>
          <span className="text-[10px] font-mono text-[var(--zen-ink-muted)] shrink-0">
            ({recentNotes.length})
          </span>
        </div>

        <button
          type="button"
          onClick={clearRecentNotes}
          aria-label="Clear recent study history"
          className="text-[10px] font-mono tracking-wider uppercase text-[var(--zen-ink-muted)] hover:text-[var(--zen-cyan)] transition-colors px-1.5 py-0.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zen-cyan)] shrink-0"
        >
          CLEAR HISTORY
        </button>
      </div>

      <motion.div
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: { staggerChildren: 0.05 },
          },
        }}
        className={
          compact
            ? "flex items-stretch gap-2.5 overflow-x-auto pb-1 custom-scrollbar"
            : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
        }
      >
        {recentNotes.map((item) => {
          const completed = isNoteCompleted(item.url);
          const relTime = formatRelativeTime(item.timestamp);

          return (
            <motion.div
              key={item.url}
              variants={{
                hidden: { opacity: 0, y: 8 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.28, ease: EASE_ENGRAM },
                },
              }}
              className={compact ? "w-56 shrink-0" : "min-w-0"}
            >
              <Link
                href={item.url}
                aria-label={`Continue studying ${item.title}${
                  item.courseCode ? ` in ${item.courseCode}` : ""
                }${completed ? ", completed" : ""}`}
                className="group block h-full p-3 rounded-lg border border-[var(--zen-border)] hover:border-[var(--zen-cyan)] bg-[var(--zen-card)] hover:bg-[var(--zen-card-hover)] transition-all universe-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zen-cyan)]"
              >
                <div
                  aria-hidden="true"
                  className="h-full flex flex-col justify-between gap-2 min-w-0"
                >
                  <div className="flex items-center justify-between gap-1.5 min-w-0">
                    <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold tracking-wider uppercase rounded border border-[var(--zen-cyan)]/40 bg-[var(--zen-cyan)]/10 text-[var(--zen-cyan)] truncate">
                      {item.courseCode || "MONOGRAPH"}
                    </span>
                    {completed ? (
                      <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold uppercase rounded border border-[var(--zen-emerald)]/45 bg-[var(--zen-emerald)]/15 text-[var(--zen-emerald)] shrink-0">
                        DONE
                      </span>
                    ) : (
                      <span className="text-[9px] font-mono text-[var(--zen-ink-muted)] shrink-0">
                        {relTime}
                      </span>
                    )}
                  </div>

                  <p className="text-xs font-semibold text-[var(--zen-snow)] group-hover:text-[var(--zen-cyan)] transition-colors line-clamp-2 leading-snug">
                    {item.title}
                  </p>

                  <div className="flex items-center justify-between text-[9px] font-mono text-[var(--zen-ink-muted)] pt-1 border-t border-[var(--zen-border)]/50">
                    <span>{completed ? relTime : "RESUME"}</span>
                    <span className="text-[var(--zen-cyan)] group-hover:translate-x-0.5 transition-transform">
                      →
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </motion.div>
    </section>
  );
}
