// A short, stable id for a Python example, computed from its code. Lets a
// course list exactly which of its examples get Run buttons (see subjects.ts)
// without touching the lecture markdown, which ingest may rewrite.

/** Line endings, trailing spaces and trailing blank lines don't count. */
export function normalizeCode(code: string): string {
  return code
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.replace(/\s+$/, ""))
    .join("\n")
    .replace(/\n+$/, "");
}

/** FNV-1a (32-bit) of the normalised code, as 8 hex digits. */
export function blockId(code: string): string {
  let hash = 0x811c9dc5;
  for (const char of normalizeCode(code)) {
    const point = char.codePointAt(0)!;
    hash ^= point;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}
