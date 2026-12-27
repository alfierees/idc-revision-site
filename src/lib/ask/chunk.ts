import { slugify } from "../slugify";
import type { AskDocument } from "./corpus";

/** One searchable passage. Kept small because every field ships in the server bundle. */
export interface AskChunk {
  docId: string;
  title: string;
  section: string;
  url: string;
  text: string;
}

const MAX_CHARS = 1800;
const OVERLAP = 180;

function clean(text: string): string {
  return text
    .replace(/!\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g, "[Image: $1]")
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2")
    .replace(/\[\[([^\]]+)\]\]/g, "$1")
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function splitAtWords(text: string, size: number): string[] {
  const result: string[] = [];
  let start = 0;
  while (start < text.length) {
    let end = Math.min(start + size, text.length);
    if (end < text.length) {
      const boundary = Math.max(text.lastIndexOf(" ", end), text.lastIndexOf("\n", end));
      if (boundary > start + size * 0.7) end = boundary;
    }
    result.push(text.slice(start, end).trim());
    if (end === text.length) break;
    start = end - OVERLAP;
    while (start < end && !/\s/.test(text[start - 1])) start++;
  }
  return result.filter(Boolean);
}

/** Lecture pages give every heading an id, so a lecture source can link straight to its section. */
function sectionUrl(doc: AskDocument, section: string): string {
  const heading = section.split(" › ").at(-1) ?? "";
  const id = slugify(heading.replace(/[*`]/g, ""));
  // Headings with math get ids from the rendered formula, which can't be rebuilt from the source.
  return doc.kind === "lectures" && id && !heading.includes("$") ? `${doc.url}#${id}` : doc.url;
}

/**
 * Splits a document at its headings (skipping `#` lines inside code fences), then
 * caps each piece. Later pieces of a question carry the question's opening, so a
 * passage from the middle of a worked solution still says what it is solving.
 */
export function chunkDocument(doc: AskDocument): AskChunk[] {
  const text = clean(doc.text);
  if (!text) return [];
  const sections: { section: string; text: string }[] = [];
  let headings: string[] = [];
  let current: string[] = [];
  let inFence = false;
  const flush = () => {
    const body = current.join("\n").trim();
    // A heading with nothing under it adds no information of its own.
    if (body && !/^#{1,6}\s+[^\n]*$/.test(body)) {
      sections.push({ section: headings.filter(Boolean).join(" › "), text: body });
    }
    current = [];
  };
  for (const line of text.split("\n")) {
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
    const match = inFence ? null : line.match(/^(#{1,3})\s+(.+)/);
    if (match) {
      flush();
      const level = match[1].length;
      headings = headings.slice(0, level - 1);
      headings[level - 1] = match[2].trim();
    }
    current.push(line);
  }
  flush();

  const lead = doc.kind.endsWith("-question") ? text.split("\n\n")[0].slice(0, 500) : "";
  return sections.flatMap((part) =>
    splitAtWords(part.text, MAX_CHARS).map((piece) => ({
      docId: doc.id,
      title: doc.title,
      section: part.section,
      url: sectionUrl(doc, part.section),
      text: lead && !piece.includes(lead) ? `Question: ${lead}\n\n${piece}` : piece,
    })));
}
