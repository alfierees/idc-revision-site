# IDC Revision Site

Astro 6 static site that turns the IDC Obsidian vault into a per-subject exam-revision tool (Dictionary, Lectures, Problem Sets, Past Papers, Recipes, Exam Prep). Shared with classmates via Vercel: **deployment protection is OFF** — handing out the `.vercel.app` URL just works, no login/invite needed, and it auto-updates on every merge to `main`. (This has caused confusion twice: there is nothing extra to configure to "share" it.)

## Commands

Package manager is **npm** (package-lock.json).

- `npm run dev` — Astro dev server, default port **4321**. `.claude/launch.json` pins it to **4322** (`npm run dev -- --port 4322`).
- `npm run build` — static build (500+ pages).
- `npm test` — vitest run.
- `npm run verify -- <slug> [--skip-build]` — machine check for one course: build, ingest audit, static scan of `dist/subjects/<slug>` (KaTeX errors, leaked `==highlights==`/`^block-ids`), headless Playwright sweep of every subject page at 390px and 1280px (console errors, overflow, raw `$$`/graph fences, unmounted graphs, broken images, dead internal links). Writes `.verify/<slug>/report.json` + `summary.md`; exit 1 on failure. Serves `dist/` on a random port, so it's safe in parallel worktrees. Playwright is pinned to the version whose Chromium is in the local cache; bumping it means `npx playwright install chromium-headless-shell`.

**Port quirk (bit us for weeks):** stale node processes squat ports 4321/4322 and make dev silently start on the wrong port or fail. Kill them first:

```sh
lsof -ti :4321 :4322 | xargs kill
```

## Content ingestion

Ingestion is driven by the user-level **`/ingest <subject-slug>`** slash command (`~/.claude/commands/ingest.md`) — it holds the full workflow and conventions; don't duplicate or improvise around it. Its machinery lives in `scripts/ingest/`:

- `npx tsx scripts/ingest/cli.ts <subject-slug>` — deterministic scan/copy pass (lectures, assets, glossary, term stubs, queue of pending AI drafts).
- `npx tsx scripts/ingest/audit.ts <subject-slug>` — post-ingest audit (muted tags, broken wiki-links, missing images). Exit 1 = issues.
- Per-course config is **one file per course**: `scripts/ingest/subjects/<key>.json` (vault/source paths, folder names, the course's own `mutedTags`), auto-discovered by `scripts/ingest/config.ts`. When assignment PDFs aren't all in one `assignmentsDir` folder, list them in `assignmentFiles` (relative to `sourceDocPath`); only those files are queued and copied to `public/papers`, so student submissions or solutions in the same folders stay out. Graph swaps likewise: `src/data/graph-swaps/<subject>.ts`. Never re-centralise these: parallel `ingest/<course>` branches would conflict.
- Whole-course overnight runs use the user-level **`/ingest-course <slug>`** (`~/.claude/commands/ingest-course.md`), which calls `/ingest` for the site stage.

## Architecture facts (non-obvious)

- **Heading IDs use the local slugify, NOT `rehype-slug`.** `src/lib/slugify.ts` is the single canonical slug algorithm; a local rehype plugin in `src/lib/render-markdown-string.ts` applies it to headings so `[[Page#Section]]` fragments and anchors agree (em-dashes/punctuation collapse to single hyphens). Never assume rehype-slug defaults.
- **Wiki-link resolution** lives in `src/lib/known-links.ts` (`resolveLink`): slugify-then-lookup, plus a **prefix fallback** (`cournot` → `cournot-competition` when unambiguous) and problem-set name fallbacks (`[[PS_04-…]]` → `ps-4`). Unresolvable links render muted, not broken.
- **Obsidian image embeds** (`![[Foo.png|300]]`) are rewritten by a pre-pass in `src/lib/render-markdown-string.ts` to `/images/<subject>/<slug>.<ext>` — keep them verbatim in lecture copies; ingest copies the bytes.
- **Content collections** (subjects, terms, recipes, lectures, problem-sets, past-papers, glossary, exam-prep) are defined in `src/content.config.ts` under `src/content/`.

## "Ask the notes" bot

- `POST /api/ask` (`src/pages/api/ask.ts`) is the site's only server function; every page stays prerendered. With the Vercel adapter the static site lands in `dist/client/`.
- Search is in-memory keyword search (BM25, `src/lib/ask/search.ts`) over one course at a time. `scripts/ask/build-index.ts` regenerates the passages in `src/generated/ask/` before every `dev` and `build`, so there is nothing to re-index by hand. `tests/ask/questions.json` holds reference questions with the pages that should be found.
- The model and its prices are constants in `src/lib/ask/model.ts` (change both together: the monthly cap is computed from the prices). Limits are in `src/lib/ask/limits.ts`.
- Needs `RAG_REDIS_KV_REST_API_URL` and `RAG_REDIS_KV_REST_API_TOKEN` (Upstash Redis via Vercel). Without them it answers "isn't switched on here yet" rather than running without limits. The AI Gateway signs in by itself on Vercel. Requests ask for zero data retention, which the Gateway only allows on a paid Vercel plan or with purchased Gateway credits.

## Vault mapping

- **Project notes** (overview, decisions, build log, specs, plans): `~/Documents/Obsidian/Projects/projects/idc-revision/` — Title Case em-dash filenames, e.g. `IDC Revision — Build Log.md`.
- **Content source** (read-only): `~/Documents/Obsidian/IDC notes/Year 2/Semester 2/<Subject>/`; source PDFs under `~/Desktop/IDC/IDC subjects/Year 2/Semester 2/`.

## Recurring failure mode: KaTeX / squished math

Math rendering breaks subtly (single-line `$$…$$` treated as inline, `\|` in tables, em-dashes inside math, squished display blocks). For any change touching math-heavy pages (econometrics/macro problem sets especially), **load the page in a browser and eyeball the equations before claiming done** — a clean build does not mean the math renders correctly.
