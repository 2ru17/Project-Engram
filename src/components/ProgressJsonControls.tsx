"use client";

import { useRef, useState, useId } from "react";
import { useStudyPlan } from "@/components/StudyPlanProvider";

interface ProgressJsonControlsProps {
  compact?: boolean;
  mode?: "merge" | "overwrite";
  className?: string;
}

export default function ProgressJsonControls({
  compact = false,
  mode = "merge",
  className = "",
}: ProgressJsonControlsProps) {
  const { completedCount, exportProgressJson, importProgressJson } =
    useStudyPlan();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  const handleExportJson = () => {
    try {
      const jsonText = exportProgressJson();
      const blob = new Blob([jsonText], {
        type: "application/json;charset=utf-8",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const stamp = new Date().toISOString().slice(0, 10);
      link.href = url;
      link.download = `engram-progress-${stamp}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setFeedback({
        ok: true,
        text: `Exported ${completedCount} completed ${
          completedCount === 1 ? "note" : "notes"
        } to .json`,
      });
      window.setTimeout(() => setFeedback(null), 3500);
    } catch {
      setFeedback({
        ok: false,
        text: "Failed to generate JSON export.",
      });
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (file.size > 262_144) {
      setFeedback({
        ok: false,
        text: "File too large (max 256 KB).",
      });
      return;
    }

    try {
      const text = await file.text();
      const outcome = importProgressJson(text, mode);
      setFeedback({ ok: outcome.ok, text: outcome.message });
      if (outcome.ok) {
        window.setTimeout(() => setFeedback(null), 4500);
      }
    } catch {
      setFeedback({
        ok: false,
        text: "Unable to read selected JSON file.",
      });
    }
  };

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={handleExportJson}
          aria-label="Export study progress as JSON file"
          title="Download MARK completion state & recent history as .json"
          className={`inline-flex items-center gap-1.5 rounded border border-[var(--zen-border)] hover:border-[var(--zen-cyan)] bg-[var(--zen-card)] text-[var(--zen-frost)] hover:text-[var(--zen-cyan)] font-mono uppercase tracking-wider transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zen-cyan)] ${
            compact
              ? "px-2.5 py-1 text-[10px]"
              : "min-h-[34px] px-3 py-1.5 text-[11px]"
          }`}
        >
          <svg
            className="w-3 h-3 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          <span>{compact ? "EXPORT .JSON" : "EXPORT PROGRESS (.JSON)"}</span>
        </button>

        <label htmlFor={inputId} className="sr-only">
          Import study progress JSON backup file
        </label>
        <input
          ref={fileInputRef}
          id={inputId}
          type="file"
          accept=".json,application/json"
          onChange={handleFileChange}
          className="sr-only"
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          aria-label="Import study progress from JSON file"
          title="Restore or merge MARK completion state from a .json backup"
          className={`inline-flex items-center gap-1.5 rounded border border-[var(--zen-cyan)]/45 hover:border-[var(--zen-cyan)] bg-[var(--zen-cyan)]/10 hover:bg-[var(--zen-cyan)] text-[var(--zen-cyan)] hover:text-[var(--zen-void)] font-mono uppercase tracking-wider font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zen-cyan)] ${
            compact
              ? "px-2.5 py-1 text-[10px]"
              : "min-h-[34px] px-3 py-1.5 text-[11px]"
          }`}
        >
          <svg
            className="w-3 h-3 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          <span>{compact ? "IMPORT .JSON" : "IMPORT PROGRESS (.JSON)"}</span>
        </button>
      </div>

      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className={`px-2.5 py-1.5 rounded border text-[10px] font-mono ${
            feedback.ok
              ? "border-[var(--zen-emerald)]/50 bg-[var(--zen-emerald)]/10 text-[var(--zen-emerald)]"
              : "border-[var(--zen-hanko)]/50 bg-[var(--zen-hanko)]/10 text-[var(--zen-hanko)]"
          }`}
        >
          {feedback.text}
        </div>
      )}
    </div>
  );
}
