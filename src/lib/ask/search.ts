// Keyword search (BM25) over one course's passages. Runs in memory inside the
// API function, so the bot needs no search database and always matches the notes
// in the same deploy.
import type { AskChunk } from "./chunk";

const STOP = new Set(("a an and are as at be been but by can could did do does for from had has have how i if in into is it its " +
  "me my of on or our should so than that the their them then there these they this to was we were what when where which " +
  "who why will with would you your explain tell help please mean means").split(" "));

const K1 = 1.2;
const B = 0.75;
/** Title and section words count this many times. */
const HEAD_WEIGHT = 3;

/** Light suffix stripping, applied to both sides, so "conversions" finds "conversion". */
function stem(word: string): string {
  if (word.length <= 3 || /\d/.test(word)) return word;
  let w = word;
  if (w.endsWith("ies") && w.length > 4) w = `${w.slice(0, -3)}y`;
  else if (/(ss|us|is)$/.test(w)) return w;
  else if (/(sses|xes|ches|shes)$/.test(w)) w = w.slice(0, -2);
  else if (w.endsWith("s")) w = w.slice(0, -1);
  if (w.length > 5 && w.endsWith("ing")) w = w.slice(0, -3);
  else if (w.length > 4 && w.endsWith("ed")) w = w.slice(0, -2);
  if (w.length > 4 && w.endsWith("e")) w = w.slice(0, -1);
  if (w.length > 4 && w.at(-1) === w.at(-2) && !/[ls]$/.test(w)) w = w.slice(0, -1);
  return w;
}

export function tokenize(text: string): string[] {
  const words = text.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/['’]s\b/g, "").toLowerCase()
    .match(/[a-z0-9\u0590-\u05ff\u0370-\u03ff]+/g) ?? [];
  return words.filter((w) => !STOP.has(w)).map(stem);
}

export interface SearchIndex { chunks: AskChunk[]; postings: Map<string, [number, number][]>; lengths: number[]; average: number }

export function buildIndex(chunks: AskChunk[]): SearchIndex {
  const postings = new Map<string, [number, number][]>();
  const lengths = chunks.map((chunk, i) => {
    const counts = new Map<string, number>();
    let length = 0;
    const add = (text: string, weight: number) => {
      for (const token of tokenize(text)) { counts.set(token, (counts.get(token) ?? 0) + weight); length += weight; }
    };
    add(chunk.text, 1);
    add(`${chunk.title} ${chunk.section}`, HEAD_WEIGHT);
    for (const [token, count] of counts) {
      const list = postings.get(token);
      if (list) list.push([i, count]); else postings.set(token, [[i, count]]);
    }
    return length;
  });
  return { chunks, postings, lengths, average: lengths.reduce((a, b) => a + b, 0) / Math.max(1, lengths.length) };
}

export interface SearchOptions { maxChunks?: number; maxPerDoc?: number; maxChars?: number }

/** Best passages first. `context` (the previous question in a follow-up) counts at a lower weight. */
export function search(index: SearchIndex, question: string, context = "", options: SearchOptions = {}): AskChunk[] {
  const { maxChunks = 12, maxPerDoc = 2, maxChars = 16_000 } = options;
  const weights = new Map<string, number>();
  for (const token of tokenize(context)) weights.set(token, 0.4);
  for (const token of tokenize(question)) weights.set(token, 1);

  const scores = new Map<number, number>();
  for (const [token, weight] of weights) {
    const list = index.postings.get(token);
    if (!list) continue;
    const idf = Math.log(1 + (index.chunks.length - list.length + 0.5) / (list.length + 0.5));
    for (const [i, count] of list) {
      const norm = count + K1 * (1 - B + (B * index.lengths[i]) / index.average);
      scores.set(i, (scores.get(i) ?? 0) + (weight * idf * count * (K1 + 1)) / norm);
    }
  }

  const picked: AskChunk[] = [];
  const perDoc = new Map<string, number>();
  let chars = 0;
  for (const [i] of [...scores].sort((a, b) => b[1] - a[1] || a[0] - b[0])) {
    const chunk = index.chunks[i];
    const used = perDoc.get(chunk.docId) ?? 0;
    if (used >= maxPerDoc || chars + chunk.text.length > maxChars) continue;
    picked.push(chunk);
    perDoc.set(chunk.docId, used + 1);
    chars += chunk.text.length;
    if (picked.length >= maxChunks) break;
  }
  return picked;
}
