// All of a course's exercises as JSON, for exercises embedded in past papers
// and guides (```pyexercise blocks) and for the timed mock.
import type { APIRoute, GetStaticPaths } from "astro";
import { PRACTICE_SUBJECTS } from "../../../../lib/pyrun/subjects";
import { exercisesFor, toExerciseData } from "../../../../lib/pyrun/practice-data";

export const getStaticPaths: GetStaticPaths = () => [...PRACTICE_SUBJECTS].map((subject) => ({ params: { subject } }));

export const GET: APIRoute = async ({ params }) => {
  const list = await exercisesFor(params.subject!);
  const data = await Promise.all(list.map(toExerciseData));
  return new Response(JSON.stringify(data), { headers: { "Content-Type": "application/json" } });
};
