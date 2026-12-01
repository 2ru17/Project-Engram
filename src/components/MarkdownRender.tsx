"use client";

import React, { useMemo, useState } from "react";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import rehypeReact from "rehype-react";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import * as prod from "react/jsx-runtime";
import Link from "next/link";
import dynamic from "next/dynamic";
import { MCQSection } from "@/components/MCQSection";
import { parseMCQSection } from "@/lib/mcq-parser";
import { SimulatorRenderer } from "@/components/simulators/SimulatorRenderer";
import { CircuitDiagram } from "@/components/diagrams/CircuitDiagram";
import { COURSE_REGISTRY } from "@/lib/course-registry";

const MermaidBlock = dynamic(() => import("@/components/MermaidBlock"), { ssr: false });

const KNOWN_COURSE_CODES = new Set(Object.keys(COURSE_REGISTRY));

function buildWikilinkHref(rawTarget: string): string {
  const trimmed = rawTarget.trim().replace(/^\/+/, "");
  if (!trimmed) return "#";

  const [pathPart, hashPart] = trimmed.split("#");
  const segments = pathPart.split("/");
  const firstUpper = segments[0]?.toUpperCase();
  const isCanonicalMultiSegment =
    segments.length > 1 &&
    (firstUpper === "STRANDS" || KNOWN_COURSE_CODES.has(firstUpper));

  const encodedPath = isCanonicalMultiSegment
    ? segments.map((seg) => encodeURIComponent(seg.trim())).join("/")
    : encodeURIComponent(pathPart.trim());

  const hashSuffix = hashPart ? `#${encodeURIComponent(hashPart.trim())}` : "";
  return `/notes/${encodedPath}${hashSuffix}`;
}

// Custom plugin to parse Obsidian wikilinks [[Target|Alias]]
function remarkWikilink() {
  return (tree: any) => {
    const visit = (node: any, index: number | null, parent: any) => {
      if (node.type === "text") {
        const regex = /\[\[(.*?)\]\]/g;
        let match;
        let lastIndex = 0;
        const newChildren = [];

        while ((match = regex.exec(node.value)) !== null) {
          if (match.index > lastIndex) {
            newChildren.push({ type: "text", value: node.value.slice(lastIndex, match.index) });
          }

          const inner = match[1];
          const parts = inner.split("|");
          const target = parts[0];
          const alias = parts.length > 1 ? parts[1] : target;

          newChildren.push({
            type: "link",
            url: buildWikilinkHref(target),
            data: { hProperties: { className: "ww-wikilink" } },
            children: [{ type: "text", value: alias }],
          });

          lastIndex = regex.lastIndex;
        }

        if (lastIndex < node.value.length) {
          newChildren.push({ type: "text", value: node.value.slice(lastIndex) });
        }

        if (newChildren.length > 0 && parent && index !== null) {
          parent.children.splice(index, 1, ...newChildren);
        }
      } else if (node.children) {
        for (let i = 0; i < node.children.length; i++) {
          visit(node.children[i], i, node);
        }
      }
    };
    visit(tree, 0, null);
  };
}

// Code Block with Corner Brackets and Copy Button
function CodeBlockPre({ children, ...props }: any) {
  const [copied, setCopied] = useState(false);

  const child = Array.isArray(children) ? children[0] : children;
  const isMermaid =
    child?.props?.className === "language-mermaid" ||
    child?.props?.className?.includes("language-mermaid");

  if (isMermaid) {
    const extractText = (node: any): string => {
      if (typeof node === "string") return node;
      if (Array.isArray(node)) return node.map(extractText).join("");
      if (node?.props?.children) return extractText(node.props.children);
      return "";
    };
    const chart = extractText(child.props.children).trim();
    return <MermaidBlock chart={chart} />;
  }

  const isSimulator =
    typeof child?.props?.className === "string" &&
    child.props.className.includes("language-simulator");

  if (isSimulator) {
    const classStr = child.props.className || "";
    const match = classStr.match(/language-simulator[:-]([\w-]+)/);
    const extractText = (node: any): string => {
      if (typeof node === "string") return node;
      if (Array.isArray(node)) return node.map(extractText).join("");
      if (node?.props?.children) return extractText(node.props.children);
      return "";
    };
    const bodyText = extractText(child.props.children).trim();
    const simId = match ? match[1] : bodyText || "digital-logic";
    // When the fence carries an ASCII fallback (info string has an id), print it instead of the workbench.
    const printAscii = match ? bodyText : "";
    return (
      <>
        <div className="my-8 print:hidden">
          <SimulatorRenderer simulatorId={simId} />
        </div>
        {printAscii && (
          <pre className="hidden print:block my-6 whitespace-pre text-[10px] font-mono">{printAscii}</pre>
        )}
      </>
    );
  }

  const isCircuit =
    typeof child?.props?.className === "string" &&
    child.props.className.includes("language-circuit");

  if (isCircuit) {
    const classStr = child.props.className || "";
    const match = classStr.match(/language-circuit[:-]([\w-]+)/);
    const extractText = (node: any): string => {
      if (typeof node === "string") return node;
      if (Array.isArray(node)) return node.map(extractText).join("");
      if (node?.props?.children) return extractText(node.props.children);
      return "";
    };
    const asciiBody = extractText(child.props.children).replace(/\n$/, "");
    const circuitId = match ? match[1] : asciiBody.trim().split(/\s+/)[0] || "";
    return (
      <>
        <div className="my-8 print:hidden">
          <CircuitDiagram diagramId={circuitId} ascii={asciiBody} />
        </div>
        <pre className="hidden print:block my-6 whitespace-pre text-[10px] font-mono">{asciiBody}</pre>
      </>
    );
  }

  const rawCode = (() => {
    const extract = (node: any): string => {
      if (typeof node === "string") return node;
      if (Array.isArray(node)) return node.map(extract).join("");
      if (node?.props?.children) return extract(node.props.children);
      return "";
    };
    return extract(child?.props?.children || "");
  })();

  const langMatch = child?.props?.className?.match(/language-(\w+)/);
  let lang = langMatch ? langMatch[1].toUpperCase() : "";

  // Detect 2-line CPU scheduling Gantt chart:
  // Line 1: | P1 | P2 | P3 |
  // Line 2: 0    6    10   18
  const ganttData = (() => {
    const trimmedLines = rawCode
      .trim()
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (trimmedLines.length !== 2) return null;
    if (!trimmedLines[0].startsWith("|") || !trimmedLines[0].endsWith("|")) return null;
    const segments = trimmedLines[0]
      .split("|")
      .map((s) => s.trim())
      .filter(Boolean);
    const times = trimmedLines[1].split(/\s+/).filter(Boolean);
    if (
      segments.length >= 2 &&
      times.length === segments.length + 1 &&
      times.every((t) => /^-?\d+(\.\d+)?$/.test(t))
    ) {
      return { segments, times };
    }
    return null;
  })();

  if (ganttData) {
    lang = "TIMELINE // GANTT";
  } else if (!lang) {
    if (rawCode.includes("|") && /\d+[\s\d]+/.test(rawCode)) {
      lang = "TIMELINE // GANTT";
    } else {
      lang = "TEXT";
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(rawCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="engram-code-block relative my-8 w-full max-w-full min-w-0 border border-[var(--zen-border)] bg-[var(--zen-card)] group shadow-xl">
      {/* Corner Brackets */}
      <span className="pointer-events-none absolute -top-2 -left-1 font-mono text-xs text-[var(--zen-cyan)] select-none print:hidden">
        『
      </span>
      <span className="pointer-events-none absolute -bottom-2 -right-1 font-mono text-xs text-[var(--zen-cyan)] select-none print:hidden">
        』
      </span>

      {/* Header Bar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-[var(--zen-border)] bg-[var(--zen-void)]/60 text-xs font-mono">
        <span className="px-2 py-0.5 text-[10px] tracking-widest text-[var(--zen-cyan)] border border-[var(--zen-cyan)]/30 bg-[var(--zen-cyan)]/5 font-semibold">
          {lang}
        </span>
        <button
          onClick={handleCopy}
          className="text-[var(--zen-ink-muted)] hover:text-[var(--zen-cyan)] transition-colors tracking-wider print:hidden"
        >
          {copied ? "COPIED" : "COPY"}
        </button>
      </div>

      {ganttData ? (
        <div className="w-full max-w-full p-5 sm:p-6 overflow-x-auto bg-[var(--zen-void)]/80">
          <div className="flex items-stretch min-w-max w-full pt-1 pb-6 px-2">
            {ganttData.segments.map((seg, i) => {
              const start = Number(ganttData.times[i]);
              const end = Number(ganttData.times[i + 1]);
              const duration = Math.max(end - start, 1);
              const isLast = i === ganttData.segments.length - 1;
              return (
                <div
                  key={`${seg}-${i}`}
                  style={{ flexGrow: duration, flexBasis: 0 }}
                  className="min-w-[44px] relative flex flex-col"
                >
                  <div
                    className={`h-12 border-y border-l ${
                      isLast ? "border-r" : ""
                    } border-[var(--zen-cyan)]/40 bg-[var(--zen-cyan)]/[0.06] hover:bg-[var(--zen-cyan)]/[0.14] transition-colors flex flex-col items-center justify-center px-2`}
                  >
                    <span className="font-mono text-xs sm:text-sm font-semibold text-[var(--zen-cyan)] tracking-wider">
                      {seg}
                    </span>
                    <span className="font-mono text-[10px] text-[var(--zen-ink-muted)] leading-none mt-1">
                      {end - start}ms
                    </span>
                  </div>
                  {/* Start Timestamp Tick */}
                  <div className="absolute -bottom-5 left-0 -translate-x-1/2 flex flex-col items-center">
                    <span className="w-px h-1.5 bg-[var(--zen-cyan)]/50 mb-0.5" />
                    <span className="font-mono text-[11px] text-[var(--zen-frost)] font-medium">
                      {ganttData.times[i]}
                    </span>
                  </div>
                  {/* Final End Timestamp Tick */}
                  {isLast && (
                    <div className="absolute -bottom-5 right-0 translate-x-1/2 flex flex-col items-center">
                      <span className="w-px h-1.5 bg-[var(--zen-cyan)]/50 mb-0.5" />
                      <span className="font-mono text-[11px] text-[var(--zen-frost)] font-medium">
                        {ganttData.times[i + 1]}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="w-full max-w-full overflow-x-auto custom-scrollbar">
          <pre
            className="w-full max-w-full overflow-x-auto p-5 font-mono text-xs sm:text-sm text-[var(--zen-frost)] leading-relaxed bg-[var(--zen-void)]/80 whitespace-pre"
            {...props}
          >
            <code className="block min-w-max bg-transparent border-0 p-0 text-inherit font-mono leading-relaxed whitespace-pre">
              {rawCode}
            </code>
          </pre>
        </div>
      )}
    </div>
  );
}
CodeBlockPre.displayName = "CodeBlockPre";

const components = {
  a: ({ href, className, children, ...props }: any) => {
    if (className === "ww-wikilink" || className?.includes("internal")) {
      const linkTarget =
        typeof href === "string" && href.startsWith("/notes/")
          ? href
          : href
          ? buildWikilinkHref(String(href))
          : "#";
      return (
        <Link
          href={linkTarget}
          className="inline-flex items-center gap-1 px-2 py-0.5 my-0.5 rounded bg-[var(--zen-cyan)]/10 hover:bg-[var(--zen-cyan)]/20 text-[var(--zen-cyan)] font-mono text-xs border border-[var(--zen-cyan)]/30 hover:border-[var(--zen-cyan)] transition-all font-medium"
        >
          <span className="text-[10px]">◇</span>
          <span>{children}</span>
        </Link>
      );
    }

    if (typeof href === "string" && (href.startsWith("/simulators") || href.includes("/simulators?id="))) {
      return (
        <Link
          href={href}
          className="inline-flex items-center gap-2 px-3 py-1.5 my-2 rounded-lg border border-[var(--zen-cyan)]/40 bg-[var(--zen-cyan)]/10 hover:bg-[var(--zen-cyan)]/25 hover:border-[var(--zen-cyan)] text-[var(--zen-snow)] font-mono text-xs tracking-wider uppercase transition-all shadow-[0_0_12px_rgba(0,229,255,0.15)] group"
        >
          <span className="w-2 h-2 rounded-full bg-[var(--zen-cyan)] animate-pulse" />
          <span className="font-semibold text-[var(--zen-cyan)] group-hover:text-[var(--zen-snow)]">
            {children}
          </span>
          <span className="text-[var(--zen-cyan)] text-xs">↗</span>
        </Link>
      );
    }

    const rawHref = typeof href === "string" ? href : "#";
    const safeHref = isUnsafeUrl(rawHref) ? "#" : rawHref;
    const isExternal = /^https?:\/\//i.test(safeHref);

    return (
      <a
        className="text-[var(--zen-cyan)] hover:text-[var(--zen-snow)] transition-colors underline decoration-[var(--zen-cyan)]/40 underline-offset-4"
        href={safeHref}
        {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...props}
      >
        {children}
      </a>
    );
  },
  ul: (props: any) => <ul className="space-y-2 list-none pl-2 my-5" {...props} />,
  ol: (props: any) => <ol className="space-y-2 list-decimal pl-6 my-5 text-[var(--zen-frost)]" {...props} />,
  li: ({ children, ...props }: any) => (
    <li className="flex gap-3 items-start group min-w-0" {...props}>
      <span className="mt-2 w-1.5 h-1.5 rotate-45 bg-[var(--zen-cyan)] shadow-[0_0_8px_rgba(0,229,255,0.4)] shrink-0" />
      <span className="min-w-0 flex-1 break-words text-[var(--zen-frost)] leading-relaxed text-[0.98em]">
        {children}
      </span>
    </li>
  ),
  blockquote: (props: any) => {
    let rawText = "";
    const extract = (node: any) => {
      if (typeof node === "string") rawText += node;
      else if (node?.props?.children) React.Children.forEach(node.props.children, extract);
    };
    extract(props.children);

    if (rawText.trim().startsWith("[!")) {
      const match = rawText.trim().match(/\[!(.*?)\](.*)/);
      const type = match ? match[1].toLowerCase() : "info";

      // Mature Japanese Scholarly Archival Callouts
      let title = "FOUNDATIONAL PRINCIPLE // 原理";
      let seal = "原";
      let borderColor = "border-[var(--zen-cyan)]";
      let textColor = "text-[var(--zen-cyan)]";
      let bgColor = "bg-[var(--zen-cyan)]/5";

      if (type === "simulator" || type === "lab" || type === "workbench") {
        title = "INTERACTIVE ENGINEERING SIMULATOR // 試作";
        seal = "試";
        borderColor = "border-[var(--zen-cyan)]";
        textColor = "text-[var(--zen-cyan)]";
        bgColor = "bg-[var(--zen-cyan)]/10";
      } else if (type === "tip" || type === "summary" || type === "success") {
        title = "ENGINEERING INSIGHT // 知見";
        seal = "知";
        borderColor = "border-[var(--zen-status-ok)]";
        textColor = "text-[var(--zen-status-ok)]";
        bgColor = "bg-emerald-500/5";
      } else if (type === "warning" || type === "caution") {
        title = "SYSTEM INVARIANT // 規矩";
        seal = "規";
        borderColor = "border-[var(--zen-status-warn)]";
        textColor = "text-[var(--zen-status-warn)]";
        bgColor = "bg-amber-500/5";
      } else if (type === "danger" || type === "error") {
        title = "CRITICAL ANTI-PATTERN // 禁忌";
        seal = "禁";
        borderColor = "border-[var(--zen-status-err)]";
        textColor = "text-[var(--zen-status-err)]";
        bgColor = "bg-rose-500/5";
      } else if (type === "example") {
        title = "IMPLEMENTATION REFERENCE // 実例";
        seal = "例";
        borderColor = "border-[var(--zen-status-purple)]";
        textColor = "text-[var(--zen-status-purple)]";
        bgColor = "bg-purple-500/5";
      }

      return (
        <div className={`engram-callout my-8 w-full max-w-full min-w-0 border-l-2 ${borderColor} ${bgColor} p-5 bg-[var(--zen-card)] border border-[var(--zen-border)] rounded-sm shadow-md`}>
          <div className="flex items-center gap-3 mb-3 border-b border-[var(--zen-border)] pb-2.5">
            <div
              className={`w-6 h-6 border ${borderColor} ${textColor} text-xs font-semibold grid place-items-center bg-[var(--zen-void)] font-serif`}
            >
              {seal}
            </div>
            <span className={`text-xs font-mono font-semibold tracking-widest uppercase ${textColor}`}>
              {title}
            </span>
          </div>
          <div className="min-w-0 overflow-x-auto text-[var(--zen-snow)] text-sm leading-relaxed">{props.children}</div>
        </div>
      );
    }

    return (
      <blockquote className="w-full max-w-full min-w-0 overflow-x-auto border-l-2 border-[var(--zen-cyan)]/60 pl-5 my-6 italic text-[var(--zen-frost)] text-sm bg-[var(--zen-card)] py-2.5">
        {props.children}
      </blockquote>
    );
  },
  pre: CodeBlockPre,
  code: ({ className, children, ...props }: any) => {
    if (className?.includes("language-") || className?.includes("block")) {
      return (
        <code className={`block min-w-max bg-transparent border-0 p-0 text-inherit font-mono leading-relaxed whitespace-pre ${className || ""}`} {...props}>
          {children}
        </code>
      );
    }
    return (
      <code
        className={`px-1.5 py-0.5 rounded font-mono text-[var(--zen-cyan)] bg-[var(--zen-card)] border border-[var(--zen-border)] text-[0.88em] font-medium inline break-words ${className || ""}`}
        {...props}
      >
        {children}
      </code>
    );
  },
  h1: (props: any) => (
    <h1
      className="mt-12 mb-6 text-2xl sm:text-3xl font-semibold text-[var(--zen-snow)] tracking-wider uppercase border-b border-[var(--zen-border)] pb-3"
      style={{ fontFamily: "var(--font-zen-display, serif)" }}
      {...props}
    />
  ),
  h2: (props: any) => (
    <h2
      className="mt-10 mb-5 text-xl sm:text-2xl font-semibold text-[var(--zen-snow)] tracking-wider uppercase flex items-center gap-2.5"
      style={{ fontFamily: "var(--font-zen-display, serif)" }}
      {...props}
    >
      <span className="text-[var(--zen-cyan)] text-sm">◇</span>
      <span>{props.children}</span>
    </h2>
  ),
  h3: (props: any) => (
    <h3
      className="mt-8 mb-4 text-lg font-semibold text-[var(--zen-snow)] tracking-wide flex items-center gap-2"
      style={{ fontFamily: "var(--font-zen-display, serif)" }}
      {...props}
    >
      <span className="w-1.5 h-1.5 bg-[var(--zen-cyan)] rotate-45 shrink-0" />
      <span>{props.children}</span>
    </h3>
  ),
  p: (props: any) => <p className="mb-5 text-[var(--zen-frost)] leading-[1.75] text-sm sm:text-base" {...props} />,
  h4: (props: any) => (
    <h4
      className="mt-6 mb-3 text-base font-semibold text-[var(--zen-snow)] tracking-wide uppercase flex items-center gap-2"
      style={{ fontFamily: "var(--font-zen-display, serif)" }}
      {...props}
    />
  ),
  hr: (props: any) => (
    <hr className="my-8 border-none h-px bg-gradient-to-r from-transparent via-[var(--zen-border)] to-transparent opacity-60" {...props} />
  ),
  table: ({ children, className, ...props }: any) => (
    <div className="engram-table-wrap my-8 w-full max-w-full min-w-0 overflow-x-auto rounded-sm border border-[var(--zen-border)] bg-[var(--zen-card)] shadow-lg">
      <table className={`w-full border-collapse text-left text-sm ${className || ""}`} {...props}>
        {children}
      </table>
    </div>
  ),
  thead: ({ children, className, ...props }: any) => (
    <thead className={`border-b border-[var(--zen-border)] bg-[var(--zen-void)]/90 text-xs font-mono uppercase tracking-wider text-[var(--zen-cyan)] ${className || ""}`} {...props}>
      {children}
    </thead>
  ),
  tbody: ({ children, className, ...props }: any) => (
    <tbody className={`divide-y divide-[var(--zen-border)]/40 ${className || ""}`} {...props}>
      {children}
    </tbody>
  ),
  tr: ({ children, className, ...props }: any) => (
    <tr className={`transition-colors duration-150 hover:bg-[var(--zen-cyan)]/[0.04] even:bg-[var(--zen-void)]/30 ${className || ""}`} {...props}>
      {children}
    </tr>
  ),
  th: ({ children, className, style, align, ...props }: any) => {
    const alignClass = align === "center" ? "text-center" : align === "right" ? "text-right" : "text-left";
    return (
      <th
        className={`px-4 py-3 font-semibold text-[var(--zen-cyan)] border-r border-[var(--zen-border)]/40 last:border-r-0 whitespace-nowrap text-xs font-mono uppercase tracking-wider ${alignClass} ${className || ""}`}
        style={style}
        align={align}
        {...props}
      >
        {children}
      </th>
    );
  },
  td: ({ children, className, style, align, ...props }: any) => {
    const alignClass = align === "center" ? "text-center" : align === "right" ? "text-right" : "text-left";
    return (
      <td
        className={`px-4 py-3 text-xs sm:text-sm text-[var(--zen-frost)] border-r border-[var(--zen-border)]/20 last:border-r-0 leading-relaxed ${alignClass} ${className || ""}`}
        style={style}
        align={align}
        {...props}
      >
        {children}
      </td>
    );
  },
};

function isUnsafeUrl(val: unknown): boolean {
  if (typeof val !== "string") return false;
  const cleaned = val.replace(/[\u0000-\u0020]+/g, "").toLowerCase();
  return (
    cleaned.startsWith("javascript:") ||
    cleaned.startsWith("vbscript:") ||
    cleaned.startsWith("data:text/html")
  );
}

// Deterministic parser-grade HAST allowlist schema applied immediately after rehypeRaw
// and BEFORE rehypeKatex, identically on SSR and CSR.
// Permits GitHub-safe Markdown HTML plus <details open>/<summary>, wikilink className,
// and remark-math / language-* code classes while stripping scripts, SVGs, forms,
// event handlers, and inline styles.
const ENGRAM_SANITIZE_SCHEMA = {
  ...defaultSchema,
  tagNames: Array.from(
    new Set([...(defaultSchema.tagNames || []), "details", "summary"])
  ),
  attributes: {
    ...defaultSchema.attributes,
    a: [...(defaultSchema.attributes?.a || []), ["className", "ww-wikilink"]],
    code: [
      ...(defaultSchema.attributes?.code || []),
      ["className", /^language-[\w:-]+$/, "math-inline", "math-display", "block"],
    ],
    pre: [
      ...(defaultSchema.attributes?.pre || []),
      ["className", "math-display"],
    ],
    span: [
      ...(defaultSchema.attributes?.span || []),
      ["className", "math", "math-inline"],
    ],
    div: [
      ...(defaultSchema.attributes?.div || []),
      ["className", "math", "math-display"],
    ],
    details: [...(defaultSchema.attributes?.details || []), "open"],
    summary: [...(defaultSchema.attributes?.summary || [])],
  },
};

// Helper to normalize indented list items and repair common LaTeX/table edge cases outside fenced code blocks
function normalizeContentAndMath(text: string): string {
  const parts = text.split(/(```[\s\S]*?```)/g);
  return parts
    .map((part, index) => {
      // Odd indices are inside fenced code blocks
      if (index % 2 === 1) return part;

      // 1. Collapse multiline $$...$$ display math blocks (that have no blank lines) into single lines
      //    so CommonMark list markers (+ / -) or indentation never break \begin{array}/\begin{aligned} blocks
      let out = part.replace(/\$\$([\s\S]*?)\$\$/g, (match, inner) => {
        if (inner.includes("\n") && !/\n\s*\n/.test(inner)) {
          return `$$${inner.replace(/\r?\n\s*/g, " ").trim()}$$`;
        }
        return match;
      });

      // 2. Normalize indented list items so CommonMark doesn't turn them into code blocks
      out = out.replace(/^([ \t]{4,}|\t+)([-*+]|\d+\.) /gm, "$2 ");

      // 3. Repair control-char corrupted LaTeX commands (\t -> tab, \n -> newline, \f -> formfeed/newline, \a -> \x07)
      out = out
        .replace(/\times\b/g, "\\times")
        .replace(/\to\b/g, "\\to")
        .replace(/\text\{/g, "\\text{")
        .replace(/\theta\b/g, "\\theta")
        .replace(/\tau\b/g, "\\tau")
        .replace(/\$i\r?\neq j\$/g, "$i \\neq j$")
        .replace(/[\x0c\r\n]+rac\{/g, " \\frac{")
        .replace(/\x07pprox\b/g, "\\approx")
        .replace(/\\text\{¢\}/g, "\\text{ cents}")
        .replace(/matrix \$C=\[\.\.\./g, "matrix $C=[c_{ij}]$")
        .replace(/\[\[(QZ|REV|PS|EX|HO|ANS)\]\s+([^\n\]]+)\](?!\])/g, "[[[$1] $2]]");

      // 4. Wrap unbackticked Verilog system tasks ($display, $write, $strobe, $monitor, $finish, $stop, $time, etc.) and jQuery $(...) in inline code
      out = out.replace(
        /(?<!`)\$(display|write|strobe|monitor(?:on|off)?|stop|finish|s?time|realtime|random|exit|end)\b(?!`)/g,
        (m) => `\`${m}\``
      );
      out = out.replace(
        /(?<!`)\$\((?:document|[“"'][^”"'\n]+[”"'])\)(?:\.text\([“"'][^”"'\n]*[”"']\);?)?(?!`)/g,
        (m) => `\`${m}\``
      );

      // 5. Clean up stray HackerRank PDF copy-paste $ artifacts
      out = out
        .replace(/[]\s*(?:Download problem statement|Download all test cases|Suggest Edits|View discussions|View top submissions)\$?/g, "")
        .replace(/(?:RATE THIS CHALLENGE|Copy Download)\$/g, "")
        .replace(/(?:•\s*\$)+/g, "")
        .replace(/query of type \.\$/g, "query of type 3.")
        .replace(/^\s*\.?\$\s*$/gm, "");

      // 6. Replace $\$100$ with \$100 and \$ inside inline math ($...\$...$) with \char"24
      out = out.replace(/\$\\\$(\d[\d,.]*)\$/g, (_m, num) => `\\$${num}`);
      out = out.replace(/(?<!\$)\$((?:\\\$|[^$\n])+)\$(?!\$)/g, (match, inner) => {
        if (inner.includes("\\$")) {
          return `$${inner.replace(/\\\$/g, '\\char"24 ')}$`;
        }
        return match;
      });

      // 7. On Markdown table rows, replace unescaped | inside inline math $...$ with \vert so remark-gfm doesn't split cells
      out = out
        .split("\n")
        .map((line) => {
          if (/^\s*\|.*\|\s*$/.test(line) && line.includes("$")) {
            return line.replace(/(?<!\$)\$((?:\\\$|[^$\n])+)\$(?!\$)/g, (_m, inner) => {
              const safeInner = inner.replace(/(?<!\\)\|/g, " \\vert ");
              return `$${safeInner}$`;
            });
          }
          return line;
        })
        .join("\n");

      return out;
    })
    .join("");
}

const mcqBlockComponents = {
  ...components,
  p: (props: any) => <p className="mb-3 last:mb-0 text-[var(--zen-snow)] leading-relaxed" {...props} />,
  table: ({ children, className, ...props }: any) => (
    <div className="my-3 w-full max-w-full min-w-0 overflow-x-auto rounded-sm border border-[var(--zen-border)] bg-[var(--zen-void)]/70 shadow-md">
      <table className={`w-full border-collapse text-left text-xs sm:text-sm ${className || ""}`} {...props}>
        {children}
      </table>
    </div>
  ),
};

const mcqInlineComponents = {
  ...components,
  p: ({ children }: any) => <span>{children}</span>,
};

export default function MarkdownRender({
  content,
  filePath,
}: {
  content: string;
  filePath?: string;
}) {
  const { cleanContent, mcqItems } = useMemo(() => {
    // Normalize CRLF first, then strip YAML frontmatter and Document Metadata callout
    let cleaned = content.replace(/\r\n?/g, "\n").replace(/\0/g, "");
    cleaned = cleaned.replace(/^---\n[\s\S]*?\n---\n?/, "");
    cleaned = cleaned.replace(/> \[!info\] Document Metadata[\s\S]*?(?=\n\n[^>]|$)/i, "");

    // Slice interactive assessments BEFORE normalizeContentAndMath preserves 4-space option indents
    const { articleContent, mcqItems } = parseMCQSection(cleaned, filePath);

    // Normalize indented lists and math/table edge cases outside fenced code blocks
    const normalizedArticle = normalizeContentAndMath(articleContent);
    return { cleanContent: normalizedArticle, mcqItems };
  }, [content, filePath]);

  const file = useMemo(() => {
    const processor = unified()
      .use(remarkParse)
      .use(remarkWikilink)
      .use(remarkGfm)
      .use(remarkBreaks)
      .use(remarkMath)
      .use(remarkRehype, { allowDangerousHtml: true })
      .use(rehypeRaw)
      .use(rehypeSanitize, ENGRAM_SANITIZE_SCHEMA)
      .use(rehypeSlug)
      .use(rehypeKatex)
      .use(rehypeReact, {
        Fragment: React.Fragment,
        jsx: prod.jsx,
        jsxs: prod.jsxs,
        components,
      } as any);

    return processor.processSync(cleanContent);
  }, [cleanContent]);

  const renderMCQMarkdown = useMemo(() => {
    const blockProcessor = unified()
      .use(remarkParse)
      .use(remarkWikilink)
      .use(remarkGfm)
      .use(remarkBreaks)
      .use(remarkMath)
      .use(remarkRehype, { allowDangerousHtml: true })
      .use(rehypeRaw)
      .use(rehypeSanitize, ENGRAM_SANITIZE_SCHEMA)
      .use(rehypeKatex)
      .use(rehypeReact, {
        Fragment: React.Fragment,
        jsx: prod.jsx,
        jsxs: prod.jsxs,
        components: mcqBlockComponents,
      } as any);

    const inlineProcessor = unified()
      .use(remarkParse)
      .use(remarkWikilink)
      .use(remarkGfm)
      .use(remarkMath)
      .use(remarkRehype, { allowDangerousHtml: true })
      .use(rehypeRaw)
      .use(rehypeSanitize, ENGRAM_SANITIZE_SCHEMA)
      .use(rehypeKatex)
      .use(rehypeReact, {
        Fragment: React.Fragment,
        jsx: prod.jsx,
        jsxs: prod.jsxs,
        components: mcqInlineComponents,
      } as any);

    return (md: string, inline = false) => {
      const normalized = normalizeContentAndMath(md);
      return (inline ? inlineProcessor : blockProcessor).processSync(normalized).result;
    };
  }, []);

  return (
    <article className="max-w-3xl mx-auto w-full min-w-0 overflow-x-hidden print:overflow-visible">
      <div className="markdown-body min-w-0 w-full max-w-full leading-relaxed">{file.result}</div>
      {mcqItems.length > 0 && <MCQSection items={mcqItems} renderMarkdown={renderMCQMarkdown} />}
    </article>
  );
}
