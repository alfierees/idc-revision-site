// A small model of Excel's lookup functions, for the lookup explorer
// (src/components/graphs/ExcelLookup.tsx). It follows Excel's rules closely
// enough to answer "what would this cell show, and why":
//   - text matches text case-insensitively ("shazam" finds "Shazam"), but
//     spaces count ("Shazam " does not), and text never equals a number;
//   - XLOOKUP match_mode 0 / -1 / 1 search the whole list (no sort needed);
//   - MATCH type 1 and VLOOKUP TRUE assume the keys are sorted ascending and
//     take the last key that is not larger than the value;
//   - a failed lookup is #N/A, a column or position outside the range is #REF!.
//   - MATCH type 0 and VLOOKUP FALSE treat * and ? in text as wildcards (~ escapes
//     them); XLOOKUP's default exact match does not (only its match_mode 2 does).

export type CellValue = string | number;
export type ExcelError = "#N/A" | "#REF!";
export type LookupResult = { value: CellValue | ExcelError; position: number | null };
export type XlookupMatchMode = 0 | -1 | 1;

export const isExcelError = (value: unknown): value is ExcelError => value === "#N/A" || value === "#REF!";

/** Excel's equality for lookups: case-insensitive text, exact numbers, never text = number. */
export function cellsEqual(left: CellValue, right: CellValue): boolean {
  if (typeof left === "number" && typeof right === "number") return left === right;
  if (typeof left === "string" && typeof right === "string") return left.toLowerCase() === right.toLowerCase();
  return false;
}

/** Ordering for approximate matches; null when the two can't be compared (text against a number). */
function compareCells(left: CellValue, right: CellValue): number | null {
  if (typeof left === "number" && typeof right === "number") return left - right;
  if (typeof left === "string" && typeof right === "string") return left.toLowerCase().localeCompare(right.toLowerCase());
  return null;
}

/** 1-based position XLOOKUP would pick in `lookupArray`, or null for not found. */
export function xlookupPosition(lookupValue: CellValue, lookupArray: CellValue[], matchMode: XlookupMatchMode = 0): number | null {
  const exactIndex = lookupArray.findIndex((item) => cellsEqual(item, lookupValue));
  if (exactIndex >= 0) return exactIndex + 1;
  if (matchMode === 0) return null;
  let bestIndex: number | null = null;
  lookupArray.forEach((item, index) => {
    const difference = compareCells(item, lookupValue);
    if (difference === null) return;
    const onTheRightSide = matchMode === -1 ? difference < 0 : difference > 0;
    if (!onTheRightSide) return;
    if (bestIndex === null) { bestIndex = index; return; }
    const versusBest = compareCells(item, lookupArray[bestIndex])!;
    // -1 wants the largest of the smaller keys, 1 the smallest of the larger ones.
    if ((matchMode === -1 && versusBest > 0) || (matchMode === 1 && versusBest < 0)) bestIndex = index;
  });
  return bestIndex === null ? null : bestIndex + 1;
}

/** =XLOOKUP(lookup_value, lookup_array, return_array, [if_not_found], [match_mode]) */
export function xlookup(
  lookupValue: CellValue,
  lookupArray: CellValue[],
  returnArray: CellValue[],
  ifNotFound?: CellValue,
  matchMode: XlookupMatchMode = 0,
): LookupResult {
  const position = xlookupPosition(lookupValue, lookupArray, matchMode);
  if (position === null) return { value: ifNotFound ?? "#N/A", position: null };
  return { value: returnArray[position - 1], position };
}

/** =MATCH(lookup_value, lookup_array, [match_type]); type 1 (Excel's default) assumes an ascending list. */
export function match(lookupValue: CellValue, lookupArray: CellValue[], matchType: 0 | 1 = 1): LookupResult {
  if (matchType === 0) {
    const pattern = typeof lookupValue === "string" ? wildcardPattern(lookupValue) : null;
    const index = lookupArray.findIndex((item) => (pattern ? typeof item === "string" && pattern.test(item) : cellsEqual(item, lookupValue)));
    return index < 0 ? { value: "#N/A", position: null } : { value: index + 1, position: index + 1 };
  }
  let lastNotLarger: number | null = null;
  lookupArray.forEach((item, index) => {
    const difference = compareCells(item, lookupValue);
    if (difference !== null && difference <= 0) lastNotLarger = index + 1;
  });
  return lastNotLarger === null ? { value: "#N/A", position: null } : { value: lastNotLarger, position: lastNotLarger };
}

/** Excel wildcards for MATCH type 0 and VLOOKUP FALSE: * any run, ? one character, ~ escapes. Null when the text has none. */
export function wildcardPattern(text: string): RegExp | null {
  return /[*?~]/.test(text) ? new RegExp(`^${escapeWildcards(text)}$`, "i") : null;
}

function escapeWildcards(text: string): string {
  let pattern = "";
  for (let position = 0; position < text.length; position++) {
    const character = text[position];
    if (character === "~" && position + 1 < text.length && "*?~".includes(text[position + 1])) {
      pattern += "\\" + text[++position];
    } else if (character === "*") pattern += ".*";
    else if (character === "?") pattern += ".";
    else pattern += character.replace(/[.+^${}()|[\]\\\/]/g, "\\$&");
  }
  return pattern;
}

/** =INDEX(array, row_num) on a single column. Errors pass straight through, as in Excel. */
export function index(array: CellValue[], rowNumber: CellValue | ExcelError): LookupResult {
  if (isExcelError(rowNumber)) return { value: rowNumber, position: null };
  if (typeof rowNumber !== "number" || rowNumber < 1 || rowNumber > array.length) return { value: "#REF!", position: null };
  return { value: array[rowNumber - 1], position: rowNumber };
}

/** =VLOOKUP(lookup_value, table_array, col_index_num, range_lookup); the table is a list of rows. */
export function vlookup(lookupValue: CellValue, table: CellValue[][], columnIndex: number, rangeLookup: boolean): LookupResult {
  const firstColumn = table.map((row) => row[0]);
  const found = match(lookupValue, firstColumn, rangeLookup ? 1 : 0);
  if (found.position === null) return found;
  if (columnIndex < 1 || columnIndex > table[0].length) return { value: "#REF!", position: found.position };
  return { value: table[found.position - 1][columnIndex - 1], position: found.position };
}
