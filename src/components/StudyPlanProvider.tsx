"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { useTheme } from "./ThemeProvider";
import {
  encodeProgressCode,
  decodeProgressCode,
  type StudyPlanTier,
} from "@/lib/progress-code";

const STORAGE_KEY = "engram-study-state-v2";
const MAX_RECENT_NOTES = 5;
const MAX_JSON_IMPORT_BYTES = 262_144;
const MAX_COMPLETED_NOTES = 2000;
const FORBIDDEN_JSON_KEYS = new Set(["__proto__", "constructor", "prototype"]);

export interface LastVisitedRecord {
  url: string;
  title: string;
  courseCode?: string;
  timestamp: number;
}

export interface ProgressJsonBackup {
  schema: "project-engram-progress-v1";
  version: 1;
  exportedAt: string;
  tier: StudyPlanTier;
  focusCourse: string;
  completedNotes: string[];
  recentNotes: LastVisitedRecord[];
}

interface StoredStudyState {
  tier: StudyPlanTier;
  focusCourse: string;
  completedNotes: string[];
  lastVisited: LastVisitedRecord | null;
  recentNotes?: LastVisitedRecord[];
}

export interface ImportOutcome {
  ok: boolean;
  message: string;
  importedCount?: number;
}

interface StudyPlanContextType {
  isHydrated: boolean;
  tier: StudyPlanTier;
  focusCourse: string;
  completedNotes: string[];
  completedCount: number;
  lastVisited: LastVisitedRecord | null;
  recentNotes: LastVisitedRecord[];
  isSyncModalOpen: boolean;
  setSyncModalOpen: (open: boolean) => void;
  setTier: (tier: StudyPlanTier) => void;
  setFocusCourse: (course: string) => void;
  isNoteCompleted: (url: string) => boolean;
  toggleNoteCompleted: (url: string, title?: string) => void;
  markNoteVisited: (url: string, title: string, courseCode?: string) => void;
  clearRecentNotes: () => void;
  exportProgressCode: () => string;
  importProgressCode: (
    rawCode: string,
    mode: "merge" | "overwrite"
  ) => ImportOutcome;
  exportProgressJson: () => string;
  importProgressJson: (
    rawJson: string,
    mode?: "merge" | "overwrite"
  ) => ImportOutcome;
  resetProgress: () => void;
}

const StudyPlanContext = createContext<StudyPlanContextType | undefined>(
  undefined
);

function safeDecodeUri(raw: string): string | null {
  let current = raw;
  for (let pass = 0; pass < 2; pass++) {
    try {
      const next = decodeURIComponent(current);
      if (next === current) break;
      current = next;
    } catch {
      return null;
    }
  }
  return current;
}

function normalizeNoteUrl(rawUrl: string): string {
  const decoded = safeDecodeUri(rawUrl);
  const base = (decoded ?? rawUrl).trim().replace(/\/$/, "");
  if (!base) return "";
  return base.startsWith("/") ? base : `/${base}`;
}

function hasDangerousUrlPattern(candidate: string): boolean {
  const lower = candidate.toLowerCase();
  return (
    lower.startsWith("javascript:") ||
    lower.startsWith("vbscript:") ||
    lower.startsWith("data:") ||
    lower.startsWith("http:") ||
    lower.startsWith("https:") ||
    candidate.startsWith("//") ||
    candidate.includes("\\") ||
    candidate.includes("..")
  );
}

function sanitizeImportedNoteUrl(rawUrl: unknown): string | null {
  if (typeof rawUrl !== "string") return null;
  const cleaned = rawUrl.replace(/[\u0000-\u001f\u007f]/g, "").trim();
  if (!cleaned || cleaned.length > 512) return null;
  if (hasDangerousUrlPattern(cleaned)) return null;

  // Decode percent-encoding BEFORE validating traversal / scheme boundaries
  const decoded = safeDecodeUri(cleaned);
  if (decoded === null) return null;
  const decodedClean = decoded.replace(/[\u0000-\u001f\u007f]/g, "").trim();
  if (!decodedClean || hasDangerousUrlPattern(decodedClean)) return null;

  const normalized = normalizeNoteUrl(decodedClean);
  if (
    hasDangerousUrlPattern(normalized) ||
    !normalized.startsWith("/notes/") ||
    normalized.length <= "/notes/".length
  ) {
    return null;
  }
  return normalized;
}

function hasForbiddenKeys(value: unknown, depth = 0): boolean {
  if (depth > 8 || !value || typeof value !== "object") return false;
  if (Array.isArray(value)) {
    return value.some((item) => hasForbiddenKeys(item, depth + 1));
  }
  for (const key of Object.keys(value as Record<string, unknown>)) {
    if (FORBIDDEN_JSON_KEYS.has(key)) return true;
    if (hasForbiddenKeys((value as Record<string, unknown>)[key], depth + 1)) {
      return true;
    }
  }
  return false;
}

function sanitizeRecentRecord(raw: unknown): LastVisitedRecord | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const rec = raw as Record<string, unknown>;
  const safeUrl = sanitizeImportedNoteUrl(rec.url);
  if (!safeUrl) return null;
  if (typeof rec.title !== "string" || !rec.title.trim()) return null;
  const title = rec.title.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, 140);
  if (!title) return null;
  const courseCode =
    typeof rec.courseCode === "string" && rec.courseCode.trim()
      ? rec.courseCode.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, 32)
      : undefined;
  const timestamp =
    typeof rec.timestamp === "number" && Number.isFinite(rec.timestamp) && rec.timestamp > 0
      ? Math.floor(rec.timestamp)
      : Date.now();
  return { url: safeUrl, title, courseCode, timestamp };
}

export function StudyPlanProvider({ children }: { children: React.ReactNode }) {
  const {
    universe,
    theme,
    isLite,
    setUniverse,
    toggleTheme,
    togglePerfMode,
  } = useTheme();

  const [tier, setTierState] = useState<StudyPlanTier>("full");
  const [focusCourse, setFocusCourseState] = useState<string>("ALL");
  const [completedNotes, setCompletedNotes] = useState<string[]>([]);
  const [recentNotes, setRecentNotes] = useState<LastVisitedRecord[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isSyncModalOpen, setSyncModalOpen] = useState(false);

  const lastVisited = recentNotes[0] ?? null;

  // Hydrate from localStorage on client mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StoredStudyState>;
        if (
          parsed.tier === "full" ||
          parsed.tier === "core" ||
          parsed.tier === "cram"
        ) {
          setTierState(parsed.tier);
        }
        if (typeof parsed.focusCourse === "string" && parsed.focusCourse) {
          setFocusCourseState(parsed.focusCourse.toUpperCase());
        }
        if (Array.isArray(parsed.completedNotes)) {
          setCompletedNotes(
            Array.from(
              new Set(
                parsed.completedNotes
                  .filter((u): u is string => typeof u === "string")
                  .map(normalizeNoteUrl)
                  .filter(Boolean)
              )
            )
          );
        }

        const hydratedRecent: LastVisitedRecord[] = [];
        const seenRecent = new Set<string>();
        const pushRecent = (rec: unknown) => {
          const clean = sanitizeRecentRecord(rec);
          if (!clean) return;
          const key = clean.url.toLowerCase();
          if (seenRecent.has(key)) return;
          seenRecent.add(key);
          hydratedRecent.push(clean);
        };

        if (Array.isArray(parsed.recentNotes)) {
          for (const item of parsed.recentNotes) {
            pushRecent(item);
            if (hydratedRecent.length >= MAX_RECENT_NOTES) break;
          }
        }
        if (hydratedRecent.length === 0 && parsed.lastVisited) {
          pushRecent(parsed.lastVisited);
        }
        if (hydratedRecent.length > 0) {
          setRecentNotes(hydratedRecent);
        }
      }
    } catch {
      // Ignore storage read errors
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Persist to localStorage whenever state updates
  useEffect(() => {
    if (!isHydrated) return;
    try {
      const stateToSave: StoredStudyState = {
        tier,
        focusCourse,
        completedNotes,
        lastVisited: recentNotes[0] ?? null,
        recentNotes,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
    } catch {
      // Ignore storage write errors
    }
  }, [tier, focusCourse, completedNotes, recentNotes, isHydrated]);

  const setTier = useCallback((nextTier: StudyPlanTier) => {
    setTierState(nextTier);
  }, []);

  const setFocusCourse = useCallback((nextCourse: string) => {
    setFocusCourseState((nextCourse || "ALL").toUpperCase());
  }, []);

  const completedSet = useMemo(
    () => new Set(completedNotes.map((u) => u.toLowerCase())),
    [completedNotes]
  );

  const isNoteCompleted = useCallback(
    (url: string) => {
      const norm = normalizeNoteUrl(url).toLowerCase();
      return completedSet.has(norm);
    },
    [completedSet]
  );

  const toggleNoteCompleted = useCallback((url: string, _title?: string) => {
    const norm = normalizeNoteUrl(url);
    if (!norm) return;
    const lower = norm.toLowerCase();

    setCompletedNotes((prev) => {
      const exists = prev.some((u) => u.toLowerCase() === lower);
      if (exists) {
        return prev.filter((u) => u.toLowerCase() !== lower);
      }
      return [...prev, norm];
    });
  }, []);

  const markNoteVisited = useCallback(
    (url: string, title: string, courseCode?: string) => {
      const norm = normalizeNoteUrl(url);
      if (!norm) return;
      const lower = norm.toLowerCase();
      setRecentNotes((prev) => {
        const head = prev[0];
        if (head && head.url.toLowerCase() === lower && head.title === title) {
          return prev;
        }
        const filtered = prev.filter((item) => item.url.toLowerCase() !== lower);
        return [
          {
            url: norm,
            title,
            courseCode,
            timestamp: Date.now(),
          },
          ...filtered,
        ].slice(0, MAX_RECENT_NOTES);
      });
    },
    []
  );

  const clearRecentNotes = useCallback(() => {
    setRecentNotes([]);
  }, []);

  const exportProgressCode = useCallback(() => {
    return encodeProgressCode({
      version: 2,
      universe,
      theme,
      isLite,
      tier,
      focusCourse,
      completedNotes,
      lastVisited: lastVisited
        ? {
            url: lastVisited.url,
            title: lastVisited.title,
            courseCode: lastVisited.courseCode,
          }
        : null,
    });
  }, [
    universe,
    theme,
    isLite,
    tier,
    focusCourse,
    completedNotes,
    lastVisited,
  ]);

  const importProgressCode = useCallback(
    (rawCode: string, mode: "merge" | "overwrite"): ImportOutcome => {
      const decoded = decodeProgressCode(rawCode);
      if (!decoded.ok || !decoded.snapshot) {
        return {
          ok: false,
          message: decoded.error || "Invalid progress code.",
        };
      }

      const snap = decoded.snapshot;
      const incomingNotes = snap.completedNotes
        .map(normalizeNoteUrl)
        .filter(Boolean);

      if (mode === "overwrite") {
        setCompletedNotes(incomingNotes);
        setTierState(snap.tier);
        setFocusCourseState(snap.focusCourse || "ALL");
        if (snap.lastVisited) {
          setRecentNotes([
            {
              url: normalizeNoteUrl(snap.lastVisited.url),
              title: snap.lastVisited.title,
              courseCode: snap.lastVisited.courseCode,
              timestamp: Date.now(),
            },
          ]);
        } else {
          setRecentNotes([]);
        }

        if (snap.universe !== universe) {
          setUniverse(snap.universe);
        }
        if (snap.universe === "cyber-zen" && snap.theme !== theme) {
          toggleTheme();
        }
        if (snap.isLite !== isLite) {
          togglePerfMode();
        }

        return {
          ok: true,
          message: `Restored profile (${incomingNotes.length} completed notes, ${snap.tier.toUpperCase()} tier, ${snap.universe.toUpperCase()} universe).`,
          importedCount: incomingNotes.length,
        };
      }

      // Merge mode
      setCompletedNotes((prev) => {
        const map = new Map<string, string>();
        for (const p of prev) map.set(p.toLowerCase(), p);
        for (const inc of incomingNotes) map.set(inc.toLowerCase(), inc);
        return Array.from(map.values());
      });
      setTierState(snap.tier);
      if (snap.focusCourse && snap.focusCourse !== "ALL") {
        setFocusCourseState(snap.focusCourse);
      }
      if (snap.lastVisited) {
        const incomingLast: LastVisitedRecord = {
          url: normalizeNoteUrl(snap.lastVisited.url),
          title: snap.lastVisited.title,
          courseCode: snap.lastVisited.courseCode,
          timestamp: Date.now(),
        };
        setRecentNotes((prev) => {
          const rest = prev.filter(
            (item) => item.url.toLowerCase() !== incomingLast.url.toLowerCase()
          );
          return [incomingLast, ...rest].slice(0, MAX_RECENT_NOTES);
        });
      }

      return {
        ok: true,
        message: `Merged ${incomingNotes.length} notes from code into current device progress.`,
        importedCount: incomingNotes.length,
      };
    },
    [universe, theme, isLite, setUniverse, toggleTheme, togglePerfMode]
  );

  const exportProgressJson = useCallback(() => {
    const payload: ProgressJsonBackup = {
      schema: "project-engram-progress-v1",
      version: 1,
      exportedAt: new Date().toISOString(),
      tier,
      focusCourse,
      completedNotes,
      recentNotes,
    };
    return JSON.stringify(payload, null, 2);
  }, [tier, focusCourse, completedNotes, recentNotes]);

  const importProgressJson = useCallback(
    (rawJson: string, mode: "merge" | "overwrite" = "merge"): ImportOutcome => {
      if (typeof rawJson !== "string" || !rawJson.trim()) {
        return { ok: false, message: "Backup file is empty." };
      }
      if (rawJson.length > MAX_JSON_IMPORT_BYTES) {
        return {
          ok: false,
          message: "Backup file exceeds maximum allowed size (256 KB).",
        };
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(rawJson);
      } catch {
        return { ok: false, message: "Invalid JSON syntax in backup file." };
      }

      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return {
          ok: false,
          message: "Backup root must be a valid JSON object.",
        };
      }

      if (hasForbiddenKeys(parsed)) {
        return {
          ok: false,
          message: "Backup rejected: contains disallowed object keys.",
        };
      }

      const obj = parsed as Record<string, unknown>;

      if (
        obj.schema !== undefined &&
        obj.schema !== "project-engram-progress-v1"
      ) {
        return {
          ok: false,
          message: "Unsupported backup schema identifier.",
        };
      }

      if (!Array.isArray(obj.completedNotes)) {
        return {
          ok: false,
          message: "Backup must include a completedNotes array.",
        };
      }

      if (obj.completedNotes.length > MAX_COMPLETED_NOTES) {
        return {
          ok: false,
          message: `Backup exceeds maximum limit of ${MAX_COMPLETED_NOTES} completed notes.`,
        };
      }

      const validatedCompleted: string[] = [];
      const seenCompleted = new Set<string>();
      for (const entry of obj.completedNotes) {
        const safeUrl = sanitizeImportedNoteUrl(entry);
        if (!safeUrl) {
          return {
            ok: false,
            message:
              "Backup contains an invalid note path inside completedNotes.",
          };
        }
        const key = safeUrl.toLowerCase();
        if (!seenCompleted.has(key)) {
          seenCompleted.add(key);
          validatedCompleted.push(safeUrl);
        }
      }

      let validatedTier: StudyPlanTier | undefined;
      if (obj.tier !== undefined) {
        if (obj.tier === "full" || obj.tier === "core" || obj.tier === "cram") {
          validatedTier = obj.tier;
        } else {
          return { ok: false, message: "Invalid study plan tier in backup." };
        }
      }

      let validatedFocus: string | undefined;
      if (obj.focusCourse !== undefined) {
        if (
          typeof obj.focusCourse === "string" &&
          /^[A-Za-z0-9_-]{1,16}$/.test(obj.focusCourse.trim())
        ) {
          validatedFocus = obj.focusCourse.trim().toUpperCase();
        } else {
          return { ok: false, message: "Invalid focusCourse value in backup." };
        }
      }

      let validatedRecent: LastVisitedRecord[] | undefined;
      if (obj.recentNotes !== undefined) {
        if (!Array.isArray(obj.recentNotes)) {
          return { ok: false, message: "recentNotes must be an array." };
        }
        validatedRecent = [];
        const seenRecent = new Set<string>();
        for (const item of obj.recentNotes.slice(0, MAX_RECENT_NOTES)) {
          const clean = sanitizeRecentRecord(item);
          if (!clean) {
            return {
              ok: false,
              message: "Backup contains an invalid entry in recentNotes.",
            };
          }
          const key = clean.url.toLowerCase();
          if (!seenRecent.has(key)) {
            seenRecent.add(key);
            validatedRecent.push(clean);
          }
        }
      }

      if (mode === "overwrite") {
        setCompletedNotes(validatedCompleted);
        if (validatedTier) setTierState(validatedTier);
        if (validatedFocus) setFocusCourseState(validatedFocus);
        if (validatedRecent) setRecentNotes(validatedRecent);
        return {
          ok: true,
          message: `Restored ${validatedCompleted.length} completed monographs from JSON backup.`,
          importedCount: validatedCompleted.length,
        };
      }

      // Merge mode (preserves local completions while adding imported ones)
      setCompletedNotes((prev) => {
        const merged = new Map<string, string>();
        for (const p of prev) merged.set(p.toLowerCase(), p);
        for (const inc of validatedCompleted) merged.set(inc.toLowerCase(), inc);
        return Array.from(merged.values());
      });
      if (validatedTier) setTierState(validatedTier);
      if (validatedFocus && validatedFocus !== "ALL") {
        setFocusCourseState(validatedFocus);
      }
      if (validatedRecent && validatedRecent.length > 0) {
        setRecentNotes((prev) => {
          const merged = new Map<string, LastVisitedRecord>();
          for (const rec of [...prev, ...validatedRecent]) {
            const key = rec.url.toLowerCase();
            const existing = merged.get(key);
            if (!existing || rec.timestamp > existing.timestamp) {
              merged.set(key, rec);
            }
          }
          return Array.from(merged.values())
            .sort((a, b) => b.timestamp - a.timestamp)
            .slice(0, MAX_RECENT_NOTES);
        });
      }

      return {
        ok: true,
        message: `Imported ${validatedCompleted.length} completed monographs from JSON backup.`,
        importedCount: validatedCompleted.length,
      };
    },
    []
  );

  const resetProgress = useCallback(() => {
    setCompletedNotes([]);
    setRecentNotes([]);
    setTierState("full");
    setFocusCourseState("ALL");
  }, []);

  return (
    <StudyPlanContext.Provider
      value={{
        isHydrated,
        tier,
        focusCourse,
        completedNotes,
        completedCount: completedNotes.length,
        lastVisited,
        recentNotes,
        isSyncModalOpen,
        setSyncModalOpen,
        setTier,
        setFocusCourse,
        isNoteCompleted,
        toggleNoteCompleted,
        markNoteVisited,
        clearRecentNotes,
        exportProgressCode,
        importProgressCode,
        exportProgressJson,
        importProgressJson,
        resetProgress,
      }}
    >
      {children}
    </StudyPlanContext.Provider>
  );
}

export function useStudyPlan() {
  const ctx = useContext(StudyPlanContext);
  if (!ctx) {
    throw new Error("useStudyPlan must be used within a StudyPlanProvider");
  }
  return ctx;
}
