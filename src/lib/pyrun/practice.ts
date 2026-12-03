// Practice data shapes shared by the build (pages) and the browser
// (Exercise, Project, Mock), plus per-device progress for exercises.
import type { TestSpec } from "./runtime";

export type ExerciseKind = "write" | "fill" | "fix" | "predict" | "parsons";
export type ExerciseLevel = "warm-up" | "core" | "exam";

export interface ExerciseData {
  id: string;
  subject: string;
  title: string;
  kind: ExerciseKind;
  level: ExerciseLevel;
  href: string;
  lecture?: number;
  lectureTitle?: string;
  lectureHref?: string;
  source?: string;
  paperHref?: string;
  promptHtml: string;
  starter: string;
  solution: string;
  code?: string;
  output?: string;
  options?: string[];
  distractors: string[];
  tests: TestSpec[];
  setup?: string;
  hintsHtml: string[];
  explanationHtml: string;
}

export const KIND_LABEL: Record<ExerciseKind, string> = {
  write: "Write the code",
  fill: "Fill the blanks",
  fix: "Fix the bug",
  predict: "Predict the output",
  parsons: "Order the lines",
};

export const LEVEL_LABEL: Record<ExerciseLevel, string> = {
  "warm-up": "Warm-up",
  core: "Core",
  exam: "Exam level",
};

// ---------------------------------------------------------------- progress

const SOLVED_KEY = (subject: string) => `idc-py:${subject}:solved`;
export const SOLVED_EVENT = "idc-py-solved";

function readSolved(subject: string): Record<string, number> {
  try {
    const v = JSON.parse(localStorage.getItem(SOLVED_KEY(subject)) ?? "{}");
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}

export function solvedIds(subject: string): Set<string> {
  return new Set(Object.keys(readSolved(subject)));
}

export function isSolved(subject: string, id: string): boolean {
  return id in readSolved(subject);
}

export async function markSolved(subject: string, id: string) {
  const all = readSolved(subject);
  if (id in all) return;
  all[id] = Date.now();
  try {
    localStorage.setItem(SOLVED_KEY(subject), JSON.stringify(all));
  } catch {}
  window.dispatchEvent(new CustomEvent(SOLVED_EVENT, { detail: { subject, id } }));
  // Practising counts as a revision day for the streak.
  try {
    const [{ progressStore }, { localDay }] = await Promise.all([import("../progress/store"), import("../progress/days")]);
    progressStore().recordActivity(localDay(new Date()));
  } catch {}
}

const DRAFT_KEY = (id: string) => `idc-py:draft:${id}`;
export function loadDraft(id: string): string | null {
  try {
    return localStorage.getItem(DRAFT_KEY(id));
  } catch {
    return null;
  }
}
export function saveDraft(id: string, code: string | null) {
  try {
    if (code == null) localStorage.removeItem(DRAFT_KEY(id));
    else localStorage.setItem(DRAFT_KEY(id), code);
  } catch {}
}

/** Deterministic shuffle (same order on every visit, different per exercise). */
export function seededShuffle<T>(items: T[], seed: string): T[] {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const rand = () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const normOutput = (s: string) =>
  s
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.replace(/\s+$/, ""))
    .join("\n")
    .replace(/\n+$/, "")
    .replace(/^\n+/, "");

/** Splits fill-the-blank starter code on runs of 3+ underscores. */
export const BLANK_RE = /_{3,}/g;

export interface ProjectStage {
  title: string;
  taskHtml: string;
  hintsHtml: string[];
  tests: TestSpec[];
  solution: string;
}

export interface ProjectData {
  id: string;
  subject: string;
  title: string;
  level: ExerciseLevel;
  starter: string;
  setup: string;
  stages: ProjectStage[];
}

/** Saved progress on a guided project: the code, and how many stages pass. */
export interface ProjectState {
  code: string;
  stage: number;
}
const PROJECT_KEY = (id: string) => `idc-py:project:${id}`;
export function loadProject(id: string): ProjectState | null {
  try {
    const v = JSON.parse(localStorage.getItem(PROJECT_KEY(id)) ?? "null");
    return v && typeof v.code === "string" && typeof v.stage === "number" ? v : null;
  } catch {
    return null;
  }
}
export function saveProject(id: string, st: ProjectState | null) {
  try {
    if (st) localStorage.setItem(PROJECT_KEY(id), JSON.stringify(st));
    else localStorage.removeItem(PROJECT_KEY(id));
  } catch {}
}
