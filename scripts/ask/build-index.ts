// Writes one file of searchable passages per course to src/generated/ask/ for the
// "Ask the notes" bot. Runs before `dev` and `build`, so every deploy answers from
// exactly the notes it ships.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chunkDocument, type AskChunk } from "../../src/lib/ask/chunk";
import { collectSiteDocuments } from "../../src/lib/ask/corpus";

const out = "src/generated/ask";
const courses = new Map<string, AskChunk[]>();
for (const doc of collectSiteDocuments(process.cwd())) {
  const chunks = courses.get(doc.subject) ?? [];
  chunks.push(...chunkDocument(doc));
  courses.set(doc.subject, chunks);
}
if (!courses.size) throw new Error("ask: no course content found under src/content");

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
let total = 0;
for (const [subject, chunks] of courses) {
  total += chunks.length;
  writeFileSync(join(out, `${subject}.json`), JSON.stringify(chunks));
}
console.log(`ask: ${total} passages from ${courses.size} courses in ${out}`);
