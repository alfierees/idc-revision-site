// Build-time: turns practice collection entries into the data the browser
// components take (markdown rendered to HTML, links resolved).
import { getCollection, type CollectionEntry } from "astro:content";
import { renderMarkdownString } from "../render-markdown-string";
import { buildLinkMap } from "../known-links";
import { entrySlug } from "../entry-slug";
import type { ExerciseData, ExerciseLevel, ProjectData } from "./practice";

export const LEVEL_ORDER: Record<ExerciseLevel, number> = { "warm-up": 0, core: 1, exam: 2 };

export interface LectureRef {
  n: number;
  slug: string;
  title: string;
  href: string;
}

export async function lectureRefs(subject: string): Promise<Map<number, LectureRef>> {
  const lectures = await getCollection("lectures", (l) => l.data.subject === subject && l.data.in_scope);
  const map = new Map<number, LectureRef>();
  for (const l of lectures) {
    const slug = entrySlug(l.id);
    const n = Number(slug.match(/^lec-(\d+)/)?.[1]);
    if (!Number.isFinite(n)) continue;
    map.set(n, {
      n,
      slug,
      title: l.data.title.replace(/^Lec(?:ture)?\s*\d+\s*[:.\-–]\s*/i, ""),
      href: `/subjects/${subject}/lectures/${slug}`,
    });
  }
  return map;
}

export function sortExercises<T extends CollectionEntry<"practice">>(list: T[]): T[] {
  return list.slice().sort(
    (a, b) =>
      (a.data.paper ? 1 : 0) - (b.data.paper ? 1 : 0) ||
      (a.data.lecture ?? 99) - (b.data.lecture ?? 99) ||
      LEVEL_ORDER[a.data.level] - LEVEL_ORDER[b.data.level] ||
      a.data.order - b.data.order ||
      a.data.title.localeCompare(b.data.title),
  );
}

export async function exercisesFor(subject: string) {
  return sortExercises(await getCollection("practice", (e) => e.data.subject === subject));
}

export async function toExerciseData(e: CollectionEntry<"practice">): Promise<ExerciseData> {
  const subject = e.data.subject;
  const links = await buildLinkMap(subject);
  const md = (s: string) => renderMarkdownString(s, subject, links);
  const lectures = await lectureRefs(subject);
  const lec = e.data.lecture != null ? lectures.get(e.data.lecture) : undefined;
  const id = entrySlug(e.id);
  return {
    id,
    subject,
    title: e.data.title,
    kind: e.data.kind,
    level: e.data.level,
    href: `/subjects/${subject}/practice/${id}`,
    lecture: e.data.lecture,
    lectureTitle: lec?.title,
    lectureHref: lec?.href,
    source: e.data.source,
    paperHref: e.data.paper ? `/subjects/${subject}/past-papers/${e.data.paper}` : undefined,
    promptHtml: await md(e.body ?? ""),
    starter: e.data.starter,
    solution: e.data.solution,
    code: e.data.code,
    output: e.data.output,
    options: e.data.options,
    distractors: e.data.distractors,
    tests: e.data.tests,
    setup: e.data.setup,
    hintsHtml: await Promise.all(e.data.hints.map((h) => md(h).then((html) => html.replace(/^<p>([\s\S]*)<\/p>\s*$/, "$1")))),
    explanationHtml: e.data.explanation ? await md(e.data.explanation) : "",
  };
}

export async function toProjectData(p: CollectionEntry<"practice-projects">): Promise<ProjectData> {
  const subject = p.data.subject;
  const links = await buildLinkMap(subject);
  const md = (s: string) => renderMarkdownString(s, subject, links);
  const inline = (s: string) => md(s).then((html) => html.replace(/^<p>([\s\S]*)<\/p>\s*$/, "$1"));
  return {
    id: entrySlug(p.id),
    subject,
    title: p.data.title,
    level: p.data.level,
    starter: p.data.starter,
    setup: p.data.setup,
    stages: await Promise.all(
      p.data.stages.map(async (s) => ({
        title: s.title,
        taskHtml: await md(s.task),
        hintsHtml: await Promise.all(s.hints.map(inline)),
        tests: s.tests,
        solution: s.solution,
      })),
    ),
  };
}
