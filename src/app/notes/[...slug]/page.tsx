import { promises as fs } from "fs";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import MarkdownRender from "@/components/MarkdownRender";
import ClientNoteLayout from "@/components/ClientNoteLayout";
import CourseDirectoryFilter from "@/components/CourseDirectoryFilter";
import Link from "next/link";
import GithubSlugger from "github-slugger";
import { execFile } from "child_process";
import { promisify } from "util";
import { resolveVaultSlug } from "@/lib/vault-index";
import { getCourseInfo } from "@/lib/course-registry";
import { slugifyStrandSegment } from "@/lib/strands";
import { parseMCQSection } from "@/lib/mcq-parser";

const execFileAsync = promisify(execFile);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }> | { slug: string[] };
}): Promise<Metadata> {
  const resolvedParams = await params;
  const slugArray = (resolvedParams?.slug || []).map(decodeURIComponent);
  if (slugArray.length === 0) {
    return { title: "Monograph" };
  }

  const resolved = await resolveVaultSlug(slugArray);

  if (resolved.kind === "redirect") {
    return { title: "Redirecting..." };
  }

  const title = resolved.title;
  const description =
    resolved.kind === "virtual"
      ? `Structural Virtual Concept Hub connecting relational records in Project Engram for ${title}.`
      : resolved.kind === "directory"
      ? (resolved.strandInfo?.desc ||
        getCourseInfo(resolved.courseCode)?.desc ||
        `Directory and module index in Project Engram for ${title}.`)
      : resolved.note?.excerpt ||
        `Curated technical monograph and study reference in Project Engram for ${title}.`;

  const canonicalPath = `/notes/${resolved.canonicalSlugArray
    .map(encodeURIComponent)
    .join("/")}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: `${title} | PROJECT ENGRAM`,
      description,
      type: "article",
      url: canonicalPath,
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: `${title} - Project Engram`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | PROJECT ENGRAM`,
      description,
      images: ["/twitter-image"],
    },
  };
}

export default async function NotePage({
  params,
}: {
  params: Promise<{ slug: string[] }> | { slug: string[] };
}) {
  const resolvedParams = await params;
  const slugArray = (resolvedParams?.slug || []).map(decodeURIComponent);

  if (slugArray.length === 0) {
    notFound();
  }

  const resolved = await resolveVaultSlug(slugArray);

  // 1. Automatic 308 Permanent Redirect for legacy 4-Year / Term URLs
  if (resolved.kind === "redirect") {
    permanentRedirect(resolved.redirectUrl);
  }

  const title = resolved.title;
  const parentUrl = "/notes";

  let fileContent = "";
  let lastUpdated: string | null = null;
  let wordCount: number | undefined;
  let estimatedMinutes: number | undefined;
  let noteStatus: string | undefined;
  const toc: { text: string; depth: number; slug: string }[] = [];

  if (resolved.kind === "note") {
    try {
      fileContent = await fs.readFile(
        /*turbopackIgnore: true*/ resolved.fullPath,
        "utf-8"
      );
    } catch (err) {
      console.warn(`[NOTE_READ_ERROR]: Unable to load ${resolved.fullPath}:`, err);
      notFound();
    }

    try {
      const { stdout } = await execFileAsync("git", [
        "log",
        "-1",
        "--format=%cd",
        "--date=short",
        "--",
        resolved.fullPath,
      ]);
      const gitDate = stdout.trim();
      lastUpdated = gitDate || new Date().toISOString().split("T")[0];
    } catch {
      lastUpdated = new Date().toISOString().split("T")[0];
    }

    const { articleContent } = parseMCQSection(
      fileContent,
      resolved.canonicalSlugArray.join("/")
    );

    if (resolved.note) {
      wordCount = resolved.note.wordCount;
      estimatedMinutes = resolved.note.estimatedMinutes;
      noteStatus = resolved.note.frontmatter?.status || "completed";
    } else {
      const plain = articleContent
        .replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "")
        .replace(/```[\s\S]*?```/g, " ")
        .replace(/[#>*_`[\]()]/g, " ")
        .trim();
      const computedWords = plain ? plain.split(/\s+/).filter(Boolean).length : 0;
      wordCount = computedWords;
      estimatedMinutes = Math.max(1, Math.ceil(computedWords / 220));
      noteStatus = "completed";
    }
    const slugger = new GithubSlugger();
    const lines = articleContent.split("\n");
    let inCodeBlock = false;
    for (const line of lines) {
      if (line.trim().startsWith("```")) inCodeBlock = !inCodeBlock;
      if (!inCodeBlock) {
        const match = line.match(/^(#{1,3})\s+(.+)$/);
        if (match) {
          const depth = match[1].length;
          let text = match[2].trim();
          text = text.replace(/\[(.*?)\]\(.*?\)/g, "$1").replace(/[*_~`]/g, "");
          const slug = slugger.slug(text);
          toc.push({ text, depth, slug });
        }
      }
    }
  }

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://2ru17-project-engram.vercel.app";
  const breadcrumbs = resolved.canonicalSlugArray.map((slug, idx) => ({
    "@type": "ListItem",
    position: idx + 1,
    name: slug,
    item: `${siteUrl}/notes/${resolved.canonicalSlugArray
      .slice(0, idx + 1)
      .map(encodeURIComponent)
      .join("/")}`,
  }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbs,
  };

  const courseMeta =
    resolved.kind === "directory" || resolved.kind === "note"
      ? getCourseInfo(resolved.courseCode)
      : undefined;
  const strandMeta =
    resolved.kind === "directory" || resolved.kind === "note"
      ? resolved.strandInfo
      : undefined;

  const strandSlug =
    (resolved.kind === "directory" || resolved.kind === "note") && resolved.isStrand
      ? resolved.strandInfo?.slug ||
        (resolved.kind === "note" ? resolved.note?.strandSlug : undefined)
      : undefined;
  const categoryName =
    (resolved.kind === "directory" || resolved.kind === "note") && resolved.isStrand
      ? resolved.categoryName ||
        (resolved.kind === "note" ? resolved.note?.category : undefined)
      : undefined;
  const categorySlug =
    resolved.kind === "note" && resolved.note?.categorySlug
      ? resolved.note.categorySlug
      : categoryName
      ? slugifyStrandSegment(categoryName)
      : undefined;

  return (
    <ClientNoteLayout
      title={title}
      parentUrl={parentUrl}
      toc={toc}
      lastUpdated={lastUpdated}
      isMonograph={resolved.kind === "note"}
      courseCode={resolved.kind !== "virtual" ? resolved.courseCode : undefined}
      strandSlug={strandSlug}
      categorySlug={categorySlug}
      categoryName={categoryName}
      wordCount={wordCount}
      estimatedMinutes={estimatedMinutes}
      noteStatus={noteStatus}
      rawMarkdown={resolved.kind === "note" ? fileContent : undefined}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {resolved.kind === "virtual" ? (
        <div className="py-8">
          <div className="flex flex-col items-center justify-center text-center mb-12">
            <div className="w-12 h-12 rounded-full border border-[var(--zen-cyan)]/40 bg-[var(--zen-cyan)]/10 flex items-center justify-center mb-6">
              <span className="text-[var(--zen-cyan)] text-xl">◇</span>
            </div>
            <h1
              className="text-2xl sm:text-3xl font-semibold text-[var(--zen-snow)] mb-3 tracking-[0.2em] uppercase"
              style={{ fontFamily: "var(--font-zen-display, serif)" }}
            >
              {title}
            </h1>
            <p className="text-[var(--zen-ink-muted)] max-w-lg leading-relaxed text-sm">
              Structural Virtual Concept Hub connecting relational records across the
              Project Engram Knowledge Graph.
            </p>
          </div>

          {resolved.backlinks.length > 0 ? (
            <div>
              <div className="flex items-center justify-between mb-6 border-b border-[var(--zen-border)] pb-3">
                <span className="text-xs font-mono tracking-widest text-[var(--zen-cyan)] uppercase font-semibold">
                  CONNECTED ARCHIVE ENTRIES ({resolved.backlinks.length})
                </span>
                <span className="text-[10px] font-mono text-[var(--zen-ink-muted)]">
                  RELATIONAL INDEX
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 universe-bento-grid">
                {resolved.backlinks.map((item) => (
                  <Link
                    key={item.path}
                    href={item.path}
                    aria-label={`Open note ${item.name} in ${item.courseCode}`}
                    className="block rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zen-cyan)]"
                  >
                    <div
                      aria-hidden="true"
                      className="universe-card p-4 rounded-lg border border-[var(--zen-border)] hover:border-[var(--zen-cyan)]/60 bg-[var(--zen-card)] hover:bg-[var(--zen-card-hover)] transition-all duration-300 group flex items-center justify-between shadow-lg hover:-translate-y-0.5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="px-1.5 py-0.5 text-[9px] font-mono rounded border border-[var(--zen-cyan)]/40 text-[var(--zen-cyan)] shrink-0">
                          {item.courseCode}
                        </span>
                        <span className="text-sm font-medium text-[var(--zen-snow)] group-hover:text-[var(--zen-cyan)] transition-colors truncate">
                          {item.name}
                        </span>
                      </div>
                      <span className="text-[var(--zen-cyan)] text-xs opacity-0 group-hover:opacity-100 transition-opacity pl-2">
                        →
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-12 border border-[var(--zen-border)] bg-[var(--zen-card)] rounded-xl p-8">
              <p className="text-[var(--zen-ink-muted)] text-sm mb-6">
                No connected records currently backlinked to this concept hub.
              </p>
              <Link
                href="/notes?view=graph"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded border border-[var(--zen-cyan)]/40 hover:border-[var(--zen-cyan)] bg-[var(--zen-cyan)]/10 text-xs font-mono tracking-wider text-[var(--zen-cyan)] hover:text-[var(--zen-snow)] transition-all"
              >
                <span>RETURN TO KNOWLEDGE GRAPH</span>
                <span>→</span>
              </Link>
            </div>
          )}
        </div>
      ) : resolved.kind === "directory" ? (
        <div className="space-y-6">
          {/* Course / Strand Header Banner */}
          <div className="border-b border-[var(--zen-border)] pb-6 mb-6">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="px-2.5 py-0.5 text-[10px] font-mono tracking-widest text-[var(--zen-cyan)] border border-[var(--zen-cyan)]/50 bg-[var(--zen-cyan)]/10 font-bold uppercase">
                {resolved.isStrand ? `STRAND // ${resolved.courseCode}` : resolved.courseCode}
              </span>
              {strandMeta && (
                <>
                  <span className="px-2 py-0.5 text-[10px] font-mono tracking-wider text-[var(--zen-ink-muted)] border border-[var(--zen-border)] bg-[var(--zen-card)] uppercase">
                    {strandMeta.domain}
                  </span>
                  <span className="px-2 py-0.5 text-[10px] font-mono tracking-wider text-[var(--zen-frost)] border border-[var(--zen-border)] bg-[var(--zen-card)] uppercase">
                    {strandMeta.status === "coming-soon"
                      ? "STATUS: COMING SOON"
                      : `${strandMeta.categories.length} CATEGORIES`}
                  </span>
                  {resolved.categoryName && (
                    <span className="px-2 py-0.5 text-[10px] font-mono tracking-wider text-[var(--zen-cyan)] border border-[var(--zen-cyan)]/30 bg-[var(--zen-cyan)]/5 uppercase">
                      CATEGORY: {resolved.categoryName}
                    </span>
                  )}
                </>
              )}
              {courseMeta && (
                <>
                  <span className="px-2 py-0.5 text-[10px] font-mono tracking-wider text-[var(--zen-ink-muted)] border border-[var(--zen-border)] bg-[var(--zen-card)] uppercase">
                    {courseMeta.categoryLabel}
                  </span>
                  <span className="px-2 py-0.5 text-[10px] font-mono tracking-wider text-[var(--zen-frost)] border border-[var(--zen-border)] bg-[var(--zen-card)] uppercase">
                    TRACK: {courseMeta.track}
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center justify-between gap-4">
              <h1
                className="text-2xl sm:text-3xl font-semibold text-[var(--zen-snow)] tracking-wider uppercase"
                style={{ fontFamily: "var(--font-zen-display, serif)" }}
              >
                {title.toUpperCase()}
              </h1>
              <span className="text-xs font-mono text-[var(--zen-ink-muted)] uppercase shrink-0">
                {resolved.isStrand
                  ? resolved.categoryName
                    ? "STRAND CATEGORY"
                    : "SPECIAL STRAND"
                  : "COURSE DIRECTORY"}
              </span>
            </div>

            {strandMeta && !resolved.categoryName && (
              <p className="mt-3 text-sm text-[var(--zen-ink-muted)] leading-relaxed max-w-2xl">
                {strandMeta.desc}
              </p>
            )}

            {courseMeta && resolved.canonicalSlugArray.length === 1 && (
              <p className="mt-3 text-sm text-[var(--zen-ink-muted)] leading-relaxed max-w-2xl">
                {courseMeta.desc}
              </p>
            )}

            {/* External Resources for Active Strands */}
            {strandMeta && strandMeta.resources.length > 0 && (
              <div className="mt-4 pt-4 border-t border-[var(--zen-border)]/50 flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-mono tracking-widest text-[var(--zen-ink-muted)] uppercase mr-1">
                  EXTERNAL REFERENCES:
                </span>
                {strandMeta.resources.map((res) => (
                  <a
                    key={res.url}
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1 text-[10px] font-mono tracking-wider rounded border border-[var(--zen-cyan)]/40 hover:border-[var(--zen-cyan)] bg-[var(--zen-cyan)]/10 text-[var(--zen-cyan)] hover:text-[var(--zen-snow)] transition-all"
                  >
                    {res.label} ↗
                  </a>
                ))}
              </div>
            )}

            {/* Related Courses (Academic or Strand cross-links) */}
            {((courseMeta &&
              courseMeta.relatedCourses.length > 0 &&
              resolved.canonicalSlugArray.length === 1) ||
              (strandMeta &&
                strandMeta.relatedCourses.length > 0 &&
                !resolved.categoryName)) && (
              <div className="mt-4 pt-4 border-t border-[var(--zen-border)]/50 flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-mono tracking-widest text-[var(--zen-ink-muted)] uppercase mr-1">
                  RELATED COURSES:
                </span>
                {(courseMeta?.relatedCourses || strandMeta?.relatedCourses || []).map(
                  (relCode) => (
                    <Link
                      key={relCode}
                      href={`/notes/${relCode}`}
                      className="px-2.5 py-1 text-[10px] font-mono tracking-wider rounded border border-[var(--zen-border)] hover:border-[var(--zen-cyan)] bg-[var(--zen-card)] text-[var(--zen-frost)] hover:text-[var(--zen-cyan)] transition-all"
                    >
                      {relCode} →
                    </Link>
                  )
                )}
              </div>
            )}
          </div>

          {strandMeta?.status === "coming-soon" ? (
            <div className="universe-card rounded-xl border border-dashed border-[var(--zen-border)] bg-[var(--zen-card)] p-8 text-center space-y-3">
              <span className="inline-block px-2.5 py-0.5 text-[10px] font-mono tracking-widest uppercase border border-[var(--zen-border)] text-[var(--zen-ink-muted)]">
                COMING SOON
              </span>
              <p className="text-sm text-[var(--zen-frost)] max-w-lg mx-auto leading-relaxed">
                {strandMeta.title} is registered as an upcoming Special Strand in Project Engram. Monographs and category indexes will appear here once authored.
              </p>
              <Link
                href="/notes?view=graph"
                className="inline-flex items-center gap-2 px-4 py-2 rounded border border-[var(--zen-cyan)]/40 hover:border-[var(--zen-cyan)] bg-[var(--zen-cyan)]/10 text-xs font-mono tracking-wider text-[var(--zen-cyan)] transition-all"
              >
                <span>RETURN TO KNOWLEDGE GRAPH</span>
                <span>→</span>
              </Link>
            </div>
          ) : resolved.items.length === 0 && resolved.isStrand ? (
            <div className="universe-card rounded-xl border border-dashed border-[var(--zen-border)] bg-[var(--zen-card)] p-8 text-center space-y-3">
              <span className="inline-block px-2.5 py-0.5 text-[10px] font-mono tracking-widest uppercase border border-[var(--zen-cyan)]/40 text-[var(--zen-cyan)]">
                CATEGORY INITIALIZED // 0 NOTES
              </span>
              <p className="text-sm text-[var(--zen-ink-muted)] max-w-lg mx-auto leading-relaxed">
                This {strandMeta?.shortTitle || "Special Strand"} category is indexed and ready for monographs. Add notes under <code className="text-[var(--zen-cyan)]">Strands/{strandMeta?.folderName || resolved.courseCode}/{resolved.categoryName || ""}</code> to populate this view.
              </p>
              {strandMeta && (
                <Link
                  href={strandMeta.href}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded border border-[var(--zen-border)] hover:border-[var(--zen-cyan)] bg-[var(--zen-void)] text-xs font-mono tracking-wider text-[var(--zen-frost)] hover:text-[var(--zen-cyan)] transition-all"
                >
                  <span>← BACK TO {strandMeta.shortTitle.toUpperCase()}</span>
                </Link>
              )}
            </div>
          ) : (
            <CourseDirectoryFilter
              courseCode={resolved.courseCode}
              items={resolved.items}
            />
          )}
        </div>
      ) : (
        <>
          <MarkdownRender
            content={fileContent}
            filePath={resolved.canonicalSlugArray.join("/")}
          />
          {resolved.siblingDirectoryItems &&
            resolved.siblingDirectoryItems.length > 0 && (
              <section
                aria-label="Subtopics in this folder"
                className="mt-12 pt-8 border-t border-[var(--zen-border)] space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2
                    className="text-base sm:text-lg font-semibold text-[var(--zen-snow)] tracking-wider uppercase"
                    style={{ fontFamily: "var(--font-zen-display, serif)" }}
                  >
                    Subtopics in This Module ({resolved.siblingDirectoryItems.length})
                  </h2>
                  <span className="text-[10px] font-mono tracking-widest text-[var(--zen-ink-muted)] uppercase">
                    FOLDER INDEX
                  </span>
                </div>
                <CourseDirectoryFilter
                  courseCode={resolved.courseCode}
                  items={resolved.siblingDirectoryItems}
                />
              </section>
            )}
        </>
      )}
    </ClientNoteLayout>
  );
}
