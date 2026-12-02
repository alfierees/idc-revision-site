// Mounts a ```pyexercise block (embedded in a past paper or guide) as a
// test-checked Exercise. All of a course's exercises come from one JSON file,
// fetched once per page.
import { h, render } from "preact";
import Exercise from "../../components/py/Exercise";
import type { ExerciseData } from "./practice";

let all: Promise<Map<string, ExerciseData>> | null = null;

function load(subject: string) {
  all ??= fetch(`/subjects/${subject}/practice/exercises.json`)
    .then((r) => (r.ok ? r.json() : []))
    .then((list: ExerciseData[]) => new Map(list.map((e) => [e.id, e])))
    .catch(() => new Map());
  return all;
}

export async function mountExercise(host: HTMLElement, id: string) {
  const subject = document.documentElement.dataset.pySubject;
  if (!subject) return;
  host.innerHTML = '<p class="py-note">Loading exercise…</p>';
  const data = (await load(subject)).get(id);
  if (!data) {
    host.innerHTML = "";
    return;
  }
  host.innerHTML = "";
  render(h(Exercise, { data, embedded: true }), host);
}
