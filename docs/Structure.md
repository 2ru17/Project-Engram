# Project Engram: Repository & Vault Structure

> **Location:** `docs/Structure.md` | **Pattern:** Feature-Sliced Application + Hierarchical Academic Vault

## 1. Structural Philosophy
**Project Engram** follows **Screaming Architecture**: the repository root cleanly separates application source code (`src/`), living architectural documentation (`docs/`), automated validation scripts (`scripts/`), and the in-repo academic monograph vault (`content/Main Notes/`).

---

## 2. Repository Directory Tree

```text
Project-Engram/
├── .github/
│   └── workflows/
│       └── engram-governance.yml      # Automated CI gate (Notes validation, Typecheck, Lint, Build)
├── content/
│   └── Main Notes/                    # In-repo academic monograph vault (source of truth; read-only at runtime)
│       ├── 1st Year/                  # Term 1 (CCICOMP, CCPROG1), Term 2 (CCDSTRU, CSMATH1), Term 3 (CCDSALG, CCPROG2, CSMATH2, STT101A)
│       ├── 2nd Year/                  # Term 1 (CCINFOM, CCPROG3, CSINTSY, CSNETWK), Term 2 (CCAPDEV, CSARCH1, NSCOM01, NSSECU1), Term 3 (...)
│       ├── 3rd Year/                  # Term 1 (CSOPESY, CSSWENG, NSCOM03, NSETRON), Term 2 (NSAPDEV, NSEMBED, NSRESME, NSSECU3), Term 3 (...)
│       ├── 4th Year/                  # Intentional curriculum placeholder directories
│       └── Strands/                   # Non-year Special Strands (e.g., CTF/<Category>/<Note>.md)
├── docs/
│   ├── DESIGN.md                      # System design, 5-Universe tokens, & scalability principles
│   ├── Structure.md                   # This document (Repository & Vault topology)
│   └── Implementation-guide.md        # Developer workflows, simulator guide, & parser contracts
├── public/                            # Static assets, search-index.json, compressed media, & fonts
├── scripts/
│   ├── validate-notes.mjs             # Fast async CLI gatekeeper (Gates 0–6) for vault & MCQ standards
│   ├── generate-search-index.mjs      # Builds lazy Command Palette index (public/search-index.json)
│   ├── generate-changelog.mjs         # Emits changelog.generated.json & tiny changelog-meta.generated.ts
│   └── ts-test-loader.mjs             # Node 22 ESM hook for extensionless TS & @/* imports in `npm test`
├── src/
│   ├── app/                           # Next.js App Router entrypoints & layouts
│   │   ├── layout.tsx                 # Root layout, 5-Universe provider, & Person JSON-LD schema
│   │   ├── page.tsx                   # Landing page & Knowledge Graph showcase
│   │   ├── graph/
│   │   │   └── page.tsx               # Server redirect to /notes?view=graph&focus=...
│   │   ├── notes/
│   │   │   ├── page.tsx               # Graph + Directory Archive workspace
│   │   │   └── [...slug]/
│   │   │       └── page.tsx           # Dynamic academic & Strands monograph reader + BreadcrumbList JSON-LD
│   │   └── simulators/
│   │       └── page.tsx               # Interactive Simulator Suite hub & workbench launcher
│   ├── components/
│   │   ├── ClientNoteLayout.tsx       # 3-column monograph studio, TOC scroll-spy, Zen mode, & Explorer
│   │   ├── MarkdownRender.tsx         # Unified/Remark/Rehype + rehype-sanitize + KaTeX/Mermaid renderer
│   │   ├── MCQSection.tsx             # Interactive Canvas-style assessment component (MCQ/MSQ/INPUT/BLANK)
│   │   ├── MermaidBlock.tsx           # Client-side Mermaid v12 diagram renderer (antiscript) & lightbox
│   │   ├── ObsidianGraph.tsx          # Engram Knowledge Graph canvas, offscreen sprites, & HUD drawer
│   │   ├── DirectoryView.tsx          # Searchable academic & Special Strands directory tree
│   │   ├── TopNav.tsx                 # Global navigation, Universe Warp Jump switcher, & modal triggers
│   │   ├── modals/                    # Lazy-loaded CommandPalette, FeatureGuide, UpdateLog, ContributeHelp
│   │   ├── diagrams/                  # Data-driven circuit scenes (`circuit:` fence)
│   │   │   ├── CircuitDiagram.tsx     # Part tabs, value pickers, current flow, info cards
│   │   │   ├── BreadboardDiagram.tsx  # 830-hole connectivity map
│   │   │   └── symbols.tsx            # Schematic symbol set
│   │   ├── simulators/                # Interactive Pedagogical Workbenches (29 workbenches)
│   │   │   ├── CourseSimulatorDock.tsx# Lazy-loaded contextual simulator launcher on course/strand notes
│   │   │   ├── shared/
│   │   │   │   └── SimulatorWorkbenchShell.tsx # Unified transport controls, presets, & telemetry shell
│   │   │   ├── SimulatorRenderer.tsx  # Dynamic next/dynamic switch dispatcher for registered simulators
│   │   │   └── *Workbench.tsx         # Domain-specific interactive simulator implementations
│   │   └── ui/                        # Reusable primitives (Skeleton, BorderBeam, NumberTicker)
│   └── lib/                           # Domain & Content Parsing Layer (Zero React dependencies)
│       ├── vault-index.ts             # Async fs.promises academic & Strands/ loader + content-hash cache
│       ├── strands.ts                 # Typed STRAND_REGISTRY for Special Strands (CTF, Coming Soon shells)
│       ├── simulator-links.ts         # Bidirectional Course/Strand <-> Simulator context mapper
│       ├── mcq-parser.ts              # Deterministic MCQ/MSQ/INPUT/BLANK block slicer & grader
│       ├── progress-code.ts           # Stateless EG2 study-plan sync codec & path guards
│       ├── sanitize.ts                # DOMPurify + pure-JS SSR HTML/SVG sanitizer
│       ├── simulator-registry.ts      # Canonical SIMULATOR_REGISTRY & SIMULATOR_ALIASES
│       └── __tests__/                 # Node.js unit & regression tests (`*.spec.ts`)
├── CONTRIBUTING.md                    # Contributor guidelines & pre-PR checklist
├── README.md                          # Project entrypoint & quick start
├── next.config.ts                     # Next.js configuration
├── package.json                       # Dependencies & npm scripts
└── tsconfig.json                      # Strict TypeScript configuration
```

---

## 3. Academic Vault Topology (`content/Main Notes/`)

Every course inside `content/Main Notes/<Year>/<Term>/<COURSE_CODE>/` adheres to a strict module hierarchy to ensure clean Next.js URL slugs and accurate Knowledge Graph edges:

```text
<COURSE_CODE>/ (e.g., CCDSTRU, CSOPESY, CSARCH2)
├── Module 01 - Logic/                 # Clean space-hyphen-space module naming
│   ├── Propositional Logic.md         # Standard Note (Option 3 Stripped Clean Title at module root)
│   ├── Logical Equivalences.md        # Standard Note (Contains Interactive MCQs & Prev/Next links)
│   ├── Exercises/                     # Direct utility subfolder (No nested Exercises/Exercises/)
│   │   └── [EX] Truth Tables.md       # Bracket-prefixed Practical Exercise (0 MCQs)
│   ├── Resources/                     # Direct utility subfolder for supplemental references
│   │   └── [HO] Laws of Logic Cheat Sheet.md
│   └── Assessments/                   # Direct utility subfolder for problem sets & quizzes
│       ├── [PS] Logic Problem Set.md
│       └── [ANS] Logic Problem Set Answers.md
└── Reviewers/
    └── [REV] Comprehensive Course Reviewer.md
```

### 3.1 Structural Invariants for `content/Main Notes/`
1. **Clean Module Hyphenation**: Module and Chapter folders must always use `Module XX - Topic Name` (with spaces on both sides of the hyphen). Malformed names like `Module 03- Propositional Functions` are rejected by `npm run validate:notes`.
2. **No "Hollow Modules" (Trapped `[HO]` Core Notes)**: Every populated Module folder must contain at least one **Standard Note** at its root. Placing a module's sole core lecture note inside `Resources/[HO] <Topic>.md` while leaving the module root empty is strictly prohibited.
3. **No Redundant Subfolder Nesting or Empty Wrappers**: Utility subfolders (`Exercises/`, `Resources/`, `Assessments/`) sit directly inside the module folder. Never create `Resources/Resources/` or leave empty utility folders.
4. **Intentional Exceptions**:
   * Empty `3rd Year/` and `4th Year/` course folders are preserved as curriculum placeholders.
   * `CCDSTRU Module 02` is intentionally absent (lab-only module).

### 3.2 Special Strands Topology (`content/Main Notes/Strands/`)
Non-year practitioner tracks live under `content/Main Notes/Strands/` and route cleanly to `/notes/strands/<strand-slug>/<category-slug>/<note-slug>`:

```text
Strands/
└── CTF/                               # Registered in src/lib/strands.ts (status: "active")
    ├── Binary Exploitation/           # Category folder (slugified to /notes/strands/ctf/binary-exploitation)
    ├── Cryptography/
    ├── Forensics/
    ├── OSINT/
    ├── Reference/
    ├── Reverse Engineering/
    ├── Scripting and Misc/
    ├── Steganography/
    ├── Triage and CLI/
    └── Web Security/
```

Each strand monograph includes `strand: CTF` and `category: <Category Name>` in YAML frontmatter alongside `id`, `type`, `topic`, and `status`. Upcoming tracks (`Competitive Programming`, `Linux & Systems`) are declared as `status: "coming-soon"` shells in `src/lib/strands.ts` and excluded from `sitemap.xml` until notes are published.

### 3.3 Standard In-Repo Authoring Workflow (Mode 1)
1. Edit or create `.md` monographs directly inside `./content/Main Notes/<Year>/<Term>/<COURSE_CODE>/Module XX - <Topic>/` or `./content/Main Notes/Strands/<Strand>/<Category>/` (using any IDE or by opening `./content/Main Notes/` directly as an Obsidian vault — `.obsidian/`, `.trash/`, and `*.excalidraw.bak` are ignored in `.gitignore`).
2. Run `npm run validate:notes` to verify YAML frontmatter, callout metadata, and interactive assessment syntax (`A)-D)`, `[MSQ]`, `[INPUT]`, `[BLANK]`).
3. Run `npm test && npm run build` to verify unit tests, search index, changelog metadata, and static route generation before committing.

---

## 4. Layer Dependency & Import Matrix

To prevent circular dependencies and keep server bundles lightweight, imports must obey the following matrix:

| Source Directory $\downarrow$ \ Target $\rightarrow$ | `src/lib/` | `src/components/ui/` | `src/components/*.tsx` | `src/components/simulators/` | `src/components/modals/` | `src/app/` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **`src/lib/` (Domain/Parsers)** | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **`src/components/ui/`** | ✅ (Types/Utils) | ✅ | ❌ | ❌ | ❌ | ❌ |
| **`src/components/*.tsx` (Reader/Graph/Nav)** | ✅ | ✅ | ✅ | ✅ (`CourseSimulatorDock`, `SimulatorRenderer`) | ✅ (Dynamic) | ❌ |
| **`src/components/simulators/`** | ✅ (`simulator-registry`, `simulator-links`) | ✅ | ❌ | ✅ | ❌ | ❌ |
| **`src/components/modals/`** | ✅ (`vault-index` types, `changelog`) | ✅ | ❌ | ❌ | ✅ | ❌ |
| **`src/app/` (Routes/Pages)** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

---

## 5. File & Component Naming Conventions

| Artifact Type | Naming Pattern | Example |
| :--- | :--- | :--- |
| **Simulator Workbenches** | `PascalCaseWorkbench.tsx` | `PipelineHazardWorkbench.tsx` |
| **UI & Graph Components** | `PascalCase.tsx` | `ObsidianGraph.tsx` |
| **Domain / Parser Modules** | `kebab-case.ts` | `simulator-registry.ts`, `mcq-parser.ts` |
| **Module Directories (Vault)** | `Module XX - Title` | `Module 04 - Sums and Sequences` |
| **Standard Monographs** | `Title Case Clean Topic.md` | `Propositional Functions.md` |
| **Utility Files** | `[ACRONYM] Title.md` | `[PS] Asymptotic Complexity.md` |
| **Unit / Parser Tests** | `<module>.spec.ts` | `mcq-parser.spec.ts` |