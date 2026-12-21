// How result values are shown in the table.
import type { CellValue } from "./engine";

export type CellKind = "null" | "number" | "text" | "blob";

/** SQLite stores Sakila's DECIMAL money columns as floating point, so sums
 * and averages come back as e.g. 67406.56000000001 or 4.20135627025679.
 * Rounding to 6 decimals (MySQL's own precision for AVG of a 2-decimal
 * column) and dropping trailing zeros shows 67406.56 and 4.201356, as MySQL does. */
export function formatNumber(value: number): string {
  if (Number.isInteger(value)) return String(value);
  return String(Number(value.toFixed(6)));
}

export function formatCell(value: CellValue): { text: string; kind: CellKind } {
  if (value === null || value === undefined) return { text: "NULL", kind: "null" };
  if (typeof value === "number") return { text: formatNumber(value), kind: "number" };
  if (typeof value === "object") {
    const kilobytes = Math.max(1, Math.round(value.blobBytes / 1024));
    return { text: `(binary data, ${kilobytes} KB)`, kind: "blob" };
  }
  return { text: value, kind: "text" };
}

export function rowCountText(shown: number, total: number): string {
  const rows = total === 1 ? "1 row" : `${total.toLocaleString("en-US")} rows`;
  return shown < total ? `${rows} · showing the first ${shown}` : rows;
}
