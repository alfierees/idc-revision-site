import type { AskChunk } from "./chunk";
import { buildIndex, search, type SearchIndex } from "./search";

// Bundled into the API function as one lazily loaded chunk per course.
const files = import.meta.glob<{ default: AskChunk[] }>("../../generated/ask/*.json");
const indexes = new Map<string, Promise<SearchIndex>>();

const pathFor = (subject: string) => `../../generated/ask/${subject}.json`;

export const isCourse = (subject: string) => Object.hasOwn(files, pathFor(subject));

export async function findPassages(subject: string, question: string, context: string): Promise<AskChunk[]> {
  let index = indexes.get(subject);
  if (!index) {
    index = files[pathFor(subject)]().then((file) => buildIndex(file.default));
    indexes.set(subject, index);
    index.catch(() => indexes.delete(subject));
  }
  return search(await index, question, context);
}
