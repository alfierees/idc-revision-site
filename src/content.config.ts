import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const subjects = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/subjects" }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    // Where the course sits in the degree — drives home-page grouping.
    year: z.union([z.literal(1), z.literal(2)]),
    semester: z.union([z.literal(1), z.literal(2)]),
    /** One student-facing line for the home-page card. */
    tagline: z.string().optional(),
    exam_date: z.string().optional(),
    must_revise: z.array(z.string()).default([]),
    placeholder: z.boolean().default(false),
  }),
});

const terms = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/terms" }),
  schema: z.object({
    title: z.string(),
    subject: z.string(),
    aliases: z.array(z.string()).default([]),
    related: z.array(z.string()).default([]),
    source_folder: z.string().optional(),
    in_scope: z.boolean().default(true),
    ai_drafted: z.boolean().default(false),
  }),
});

const recipes = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/recipes" }),
  schema: z.object({
    title: z.string(),
    subject: z.string(),
    related_terms: z.array(z.string()).default([]),
    source_folder: z.string().optional(),
    in_scope: z.boolean().default(true),
    ai_drafted: z.boolean().default(false),
  }),
});

const lectures = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/lectures" }),
  schema: z.object({
    title: z.string(),
    subject: z.string(),
    tags: z.array(z.string()).default([]),
    aliases: z.array(z.string()).default([]),
    week: z.number().optional(),
    // Optional display label ("Part 1") overriding the one derived from the slug.
    kicker: z.string().optional(),
    // Vault lecture frontmatter uses `lecture:` as either a number (e.g. `2`)
    // or a descriptive string — coerce so verbatim copies validate either way.
    lecture: z.coerce.string().optional(),
    instructor: z.string().optional(),
    in_scope: z.boolean().default(true),
  }),
});

const question = z.object({
  id: z.string(),
  // Optional display label for the card header + sidebar TOC. Problem sets omit
  // it (the bold lead-in inside `text` carries the title); past papers set it.
  title: z.string().optional(),
  text: z.string(),
  solution: z.string(),
  // When present, the question renders as an interactive multiple-choice block:
  // each option is a clickable box; the first click commits and reveals every
  // option's verdict + per-option `why`, with the full derivation (`solution`)
  // behind a "Show working" toggle. Absent → the plain "Show solution" toggle.
  options: z
    .array(
      z.object({
        label: z.string(),
        text: z.string(),
        correct: z.boolean().default(false),
        why: z.string().default(""),
      }),
    )
    .optional(),
  related_terms: z.array(z.string()).default([]),
  source_doc_page: z.number().optional(),
});

const problemSets = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/problem-sets" }),
  schema: z.object({
    title: z.string(),
    subject: z.string(),
    source_doc: z.string().optional(),
    // The lecturer's official solution file (path under /public, e.g.
    // "/papers/accounting/assignment-1-solution.xlsx"). Rendered as a download
    // link beside the original brief so the marked answers are one click away.
    official_solution: z.string().optional(),
    official_solution_note: z.string().optional(),
    tags: z.array(z.string()).default([]),
    questions: z.array(question),
    ai_drafted: z.boolean().default(false),
  }),
});

const pastPapers = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/past-papers" }),
  schema: z.object({
    title: z.string(),
    // Optional overrides for the short list label ("2022 Moed A") and the
    // one-line "what it tests" subline; derived from title/exam when absent
    // (see src/lib/paper-label.ts).
    label: z.string().optional(),
    topics: z.string().optional(),
    subject: z.string(),
    type: z.string().optional(),
    exam: z.string().optional(),
    dataset: z.string().optional(),
    instructor: z.string().optional(),
    status: z.string().optional(),
    course: z.string().optional(),
    semester: z.number().optional(),
    year: z.number().optional(),
    week: z.number().optional(),
    source_doc: z.string().optional(),
    // When present, the paper renders as per-question cards (question shown,
    // worked solution behind a "Show solution" toggle) instead of a flat body.
    questions: z.array(question).optional(),
    tags: z.array(z.string()).default([]),
    aliases: z.array(z.string()).default([]),
    in_scope: z.boolean().default(true),
  }),
});

const glossary = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/glossary" }),
  schema: z.object({
    title: z.string(),
    subject: z.string(),
    description: z.string().optional(),
    tags: z.array(z.string()).default([]),
    aliases: z.array(z.string()).default([]),
  }),
});

// Exam-prep references: cross-lecture revision material (formula/cheat sheets,
// question playbooks) that doesn't fit a single lecture/term/recipe. Long-form,
// rendered like a past paper. `pinned`/`order` float the headline docs to the
// top of the section index.
const examPrep = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/exam-prep" }),
  schema: z.object({
    title: z.string(),
    subject: z.string(),
    type: z.string().optional(),
    description: z.string().optional(),
    course: z.string().optional(),
    instructor: z.string().optional(),
    semester: z.number().optional(),
    year: z.number().optional(),
    tags: z.array(z.string()).default([]),
    aliases: z.array(z.string()).default([]),
    source_doc: z.string().optional(),
    // When set (a path under /public, e.g. "/papers/micro/foo.pdf"), the doc
    // renders as an embedded PDF viewer instead of a markdown body.
    pdf: z.string().optional(),
    pinned: z.boolean().default(false),
    order: z.number().optional(),
    in_scope: z.boolean().default(true),
    // Optional self-test: same shape as problem-set questions. Rendered as
    // interactive MCQ / show-answer cards after the markdown body.
    questions: z.array(question).optional(),
  }),
});


// ---- Python practice (courses in src/lib/pyrun/subjects.ts) ----
// A test run against the student's code in the browser. `call` + `expect`:
// evaluate an expression and compare with a Python literal. `stdin` feeds
// input(); `stdout` / `contains` check what was printed; `check` is raw
// Python with asserts. Every exercise's solution is run against its own tests
// by tests/practice-exercises.test.ts.
const pyTest = z.object({
  name: z.string().optional(),
  call: z.string().optional(),
  expect: z.string().optional(),
  stdin: z.array(z.coerce.string()).optional(),
  stdout: z.string().optional(),
  contains: z.array(z.string()).optional(),
  check: z.string().optional(),
  hidden: z.boolean().optional(),
});

const practice = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/practice" }),
  schema: z.object({
    title: z.string(),
    subject: z.string(),
    kind: z.enum(["write", "fill", "fix", "predict", "parsons"]),
    level: z.enum(["warm-up", "core", "exam"]),
    /** Lecture number this practises (groups the index). */
    lecture: z.number().optional(),
    order: z.number().default(0),
    topics: z.array(z.string()).default([]),
    /** Past-paper origin, e.g. "2022 Moed A, Part Two (a)", and the paper's slug. */
    source: z.string().optional(),
    paper: z.string().optional(),
    starter: z.string().default(""),
    solution: z.string().default(""),
    /** predict: the code to read, its exact output, and optional wrong options. */
    code: z.string().optional(),
    output: z.string().optional(),
    options: z.array(z.string()).optional(),
    /** parsons: extra lines that don't belong. */
    distractors: z.array(z.string()).default([]),
    tests: z.array(pyTest).default([]),
    setup: z.string().optional(),
    hints: z.array(z.string()).default([]),
    explanation: z.string().default(""),
    /** Eligible for the timed mock. */
    mock: z.boolean().default(false),
  }),
});

// Guided projects: one program built up over stages, each with its own tests.
const practiceProjects = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/practice-projects" }),
  schema: z.object({
    title: z.string(),
    subject: z.string(),
    order: z.number().default(0),
    level: z.enum(["warm-up", "core", "exam"]),
    summary: z.string(),
    lectures: z.array(z.number()).default([]),
    topics: z.array(z.string()).default([]),
    starter: z.string().default(""),
    /** Runs before every test, e.g. to create a data file. */
    setup: z.string().default(""),
    stages: z.array(
      z.object({
        title: z.string(),
        task: z.string(),
        tests: z.array(pyTest).default([]),
        hints: z.array(z.string()).default([]),
        /** The whole program as it should look after this stage. */
        solution: z.string(),
      }),
    ),
  }),
});

// Long-form practice pages: walkthroughs, the project idea bank, how-to guides.
const practiceGuides = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/practice-guides" }),
  schema: z.object({
    title: z.string(),
    subject: z.string(),
    kind: z.enum(["walkthrough", "guide"]),
    order: z.number().default(0),
    description: z.string().optional(),
  }),
});

export const collections = {
  subjects,
  terms,
  recipes,
  lectures,
  "problem-sets": problemSets,
  "past-papers": pastPapers,
  glossary,
  "exam-prep": examPrep,
  practice,
  "practice-projects": practiceProjects,
  "practice-guides": practiceGuides,
};
