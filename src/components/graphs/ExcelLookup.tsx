import { useState } from "preact/hooks";
import type { VNode } from "preact";
import { Toggle } from "./sketch";
import { index, isExcelError, match, vlookup, xlookup, xlookupPosition, type CellValue, type LookupResult, type XlookupMatchMode } from "../../lib/excel-lookup";
import { HA7_APPS, HA7_APPS_FIRST_ROW, HA7_APPS_HEADERS, LEC6_BONUS_BANDS, LEC6_BONUS_FIRST_ROW, LEC6_EMPLOYEES } from "../../data/excel-lookup";

// Excel for Data Analysis, Lecture 6 (and HA 7): what VLOOKUP, XLOOKUP and
// INDEX/MATCH return for the same lookup value, and why.
//   type: excel-lookup
//   mode: exact   the HA 7 "Index&Match" apps table (A2:D12): pick or type an
//                 app, pick the column to return, compare the three functions,
//                 including the #N/A cases (not there, a stray space, VLOOKUP
//                 asked to look left).
//   mode: bands   the Lecture 6 bonus table (F216:G220): move the salary and
//                 switch XLOOKUP's match mode 0 / -1 / 1, or drop the 0 row.
// All values are the workbooks' own; the logic is src/lib/excel-lookup.ts.

const formatNumber = (value: number) => value.toLocaleString("en-US");
const show = (value: CellValue | LookupResult["value"]) => (typeof value === "number" ? formatNumber(value) : value);
const quoted = (text: string) => `"${text}"`;

function ResultCard(props: { name: string; formula: string; result: LookupResult["value"]; why: string }): VNode {
  const failed = isExcelError(props.result);
  return (
    <div class={`xl-card${failed ? " xl-card-error" : ""}`}>
      <div class="xl-card-name">{props.name}</div>
      <code class="xl-formula">{props.formula}</code>
      <div class="xl-result">{show(props.result)}</div>
      <p class="xl-why">{props.why}</p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Exact match: the HA 7 apps table.
// ---------------------------------------------------------------------------
type ReturnKey = "division" | "revenue" | "profit";
const RETURN_COLUMNS: Record<ReturnKey, { letter: string; label: string; vlookupIndex: number | null }> = {
  division: { letter: "A", label: "Division", vlookupIndex: null },
  revenue: { letter: "C", label: "Revenue (K)", vlookupIndex: 2 },
  profit: { letter: "D", label: "Profit (K)", vlookupIndex: 3 },
};
const COLUMN_LETTERS = ["A", "B", "C", "D"];
const LAST_ROW = HA7_APPS_FIRST_ROW + HA7_APPS.length - 1;
const range = (letter: string) => `${letter}${HA7_APPS_FIRST_ROW}:${letter}${LAST_ROW}`;

const PRESETS: { label: string; value: string }[] = [
  { label: "Linkedin", value: "Linkedin" },
  { label: "Shazam", value: "Shazam" },
  { label: "Youtube", value: "Youtube" },
  { label: "TikTok (not in the table)", value: "TikTok" },
  { label: "\"Shazam \" (trailing space)", value: "Shazam " },
  { label: "shazam (lower case)", value: "shazam" },
];

function ExactExplorer(): VNode {
  const [lookupValue, setLookupValue] = useState("Linkedin");
  const [returnKey, setReturnKey] = useState<ReturnKey>("profit");
  const [withIfNotFound, setWithIfNotFound] = useState(false);

  const apps = HA7_APPS.map((row) => row.app);
  const returnColumn = RETURN_COLUMNS[returnKey];
  const returnValues = HA7_APPS.map((row) => row[returnKey]);
  const ifNotFound = withIfNotFound ? "not found" : undefined;

  const xlookupResult = xlookup(lookupValue, apps, returnValues, ifNotFound);
  const matchResult = match(lookupValue, apps, 0);
  const indexResult = index(returnValues, matchResult.value);
  const vlookupResult = returnColumn.vlookupIndex
    ? vlookup(lookupValue, HA7_APPS.map((row) => [row.app, row.revenue, row.profit]), returnColumn.vlookupIndex, false)
    : vlookup(lookupValue, HA7_APPS.map((row) => [row.division, row.app, row.revenue, row.profit]), 1, false);

  const position = matchResult.position;
  const sheetRow = position === null ? null : HA7_APPS_FIRST_ROW + position - 1;
  const typed = quoted(lookupValue);
  const closeMatch = position === null ? apps.find((app) => app.trim().toLowerCase() === lookupValue.trim().toLowerCase()) : undefined;
  const notFoundReason = lookupValue === ""
    ? "H2 is empty, so there is nothing to find."
    : closeMatch
      ? `${typed} is not ${quoted(closeMatch)}: Excel ignores capitals but not spaces.`
      : `${typed} is not anywhere in ${range("B")}.`;

  // MATCH 0 and VLOOKUP FALSE read * and ? as wildcards; XLOOKUP's exact match doesn't.
  const usedWildcard = position !== null && xlookupResult.position === null;
  const note = position === null
    ? `Not found, so each lookup fails. ${notFoundReason}`
    : usedWildcard
      ? `${typed} has a wildcard. VLOOKUP and MATCH read * and ? as a pattern and find ${apps[position - 1]} in row ${sheetRow}; XLOOKUP looks for those exact characters.`
      : lookupValue !== apps[position - 1]
      ? `${typed} still finds ${apps[position - 1]} in row ${sheetRow}: lookups ignore capitals.`
      : returnKey === "division"
        ? `${lookupValue} is in row ${sheetRow}. XLOOKUP and INDEX/MATCH return ${show(returnValues[position - 1])}, but VLOOKUP can't reach a column to the left of the key.`
        : `${lookupValue} is in row ${sheetRow}, so all three return ${show(returnValues[position - 1])}.`;

  const vlookupFormula = returnColumn.vlookupIndex
    ? `=VLOOKUP(H2,B${HA7_APPS_FIRST_ROW}:D${LAST_ROW},${returnColumn.vlookupIndex},FALSE)`
    : `=VLOOKUP(H2,A${HA7_APPS_FIRST_ROW}:D${LAST_ROW},1,FALSE)`;
  const vlookupWhy = !returnColumn.vlookupIndex
    ? `VLOOKUP always searches the first column of its table. To reach Division (column A) the table has to start at A, so it searches the division names for ${typed} and finds nothing. VLOOKUP can't look left; use XLOOKUP or INDEX/MATCH.`
    : position === null
      ? `Searches the first column, B, for ${typed}. Not there, so #N/A. VLOOKUP has no if_not_found: wrap it in IFERROR to hide the error.`
      : `Searches the first column, B, and finds it in position ${position}. Column ${returnColumn.vlookupIndex} of B:D, counted by hand, is ${returnColumn.letter}. FALSE means exact match${usedWildcard ? ", but * and ? still work as wildcards" : ""}.`;

  const xlookupFormula = `=XLOOKUP(H2,${range("B")},${range(returnColumn.letter)}${withIfNotFound ? `,"not found"` : ""})`;
  const xlookupWhy = usedWildcard
    ? `Exact match (the default) treats * and ? as ordinary characters, and no app is called ${typed}. Match mode 2 would use them as wildcards.${withIfNotFound ? " It shows the if_not_found text." : ""}`
    : xlookupResult.position === null
    ? withIfNotFound
      ? `Not found in ${range("B")}, so it shows the if_not_found text instead of #N/A.`
      : `Not found in ${range("B")}. With no if_not_found argument the cell shows #N/A; add one to show your own text.`
    : `Finds it in position ${position} of ${range("B")} and reads position ${position} of ${range(returnColumn.letter)}. Exact match is the default.`;

  const indexFormula = `=INDEX(${range(returnColumn.letter)},MATCH(H2,${range("B")},0))`;
  const indexWhy = position === null
    ? `MATCH(H2,${range("B")},0) is #N/A, and INDEX passes the error on. Wrap it in IFERROR to show something else.`
    : `MATCH gives position ${position}. INDEX reads position ${position} of ${range(returnColumn.letter)}. The 0 makes MATCH exact${usedWildcard ? " (* and ? still act as wildcards)" : ""}; without it MATCH assumes a sorted list.`;

  const columnRole = (letter: string) =>
    letter === "B" ? "xl-col-lookup" : letter === returnColumn.letter ? "xl-col-return" : "";

  return (
    <div class="sk xl">
      <div class="sk-top">
        <label class="xl-input">
          <span>Selected App (<code>H2</code>)</span>
          <input type="text" value={lookupValue} spellcheck={false} autocomplete="off"
            onInput={(event) => setLookupValue((event.currentTarget as HTMLInputElement).value)} />
        </label>
        <div class="sk-presets" role="group" aria-label="Try a value">
          {PRESETS.map((preset) => (
            <button type="button" class={`sk-chip${preset.value === lookupValue ? " xl-chip-on" : ""}`} aria-pressed={preset.value === lookupValue} onClick={() => setLookupValue(preset.value)}>{preset.label}</button>
          ))}
        </div>
        <div class="xl-row">
          <span class="xl-label">Return</span>
          <Toggle label="Column to return" active={returnKey} onPick={(key) => setReturnKey(key as ReturnKey)}
            options={(Object.keys(RETURN_COLUMNS) as ReturnKey[]).map((key) => ({ key, label: RETURN_COLUMNS[key].label }))} />
        </div>
      </div>
      <p class="sk-note" key={note}>{note}</p>

      <div class="xl-table-wrap">
        <table class="xl-table" aria-label="HA 7, sheet Index&Match, cells A2 to D12">
          <thead>
            <tr><th class="xl-corner"></th>{COLUMN_LETTERS.map((letter) => <th class={`xl-letter ${columnRole(letter)}`}>{letter}</th>)}</tr>
          </thead>
          <tbody>
            <tr class="xl-headrow">
              <th class="xl-rownum">{HA7_APPS_FIRST_ROW - 1}</th>
              {HA7_APPS_HEADERS.map((header, column) => <td class={columnRole(COLUMN_LETTERS[column])}>{header}</td>)}
            </tr>
            {HA7_APPS.map((row, rowIndex) => {
              const matched = position === rowIndex + 1;
              const cells: CellValue[] = [row.division, row.app, row.revenue, row.profit];
              return (
                <tr class={matched ? "xl-matched" : ""} aria-current={matched ? "true" : undefined}>
                  <th class="xl-rownum">{HA7_APPS_FIRST_ROW + rowIndex}</th>
                  {cells.map((value, column) => {
                    const letter = COLUMN_LETTERS[column];
                    const hit = matched && (letter === "B" || letter === returnColumn.letter);
                    return <td class={`${columnRole(letter)}${typeof value === "number" ? " xl-num" : ""}${hit ? " xl-hit" : ""}`}>{show(value)}</td>;
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p class="xl-legend"><span class="xl-swatch xl-col-lookup"></span>searched (App) <span class="xl-swatch xl-col-return"></span>returned ({returnColumn.label})</p>

      <p class="xl-sr" role="status">{`VLOOKUP ${show(vlookupResult.value)}, XLOOKUP ${show(xlookupResult.value)}, INDEX/MATCH ${show(indexResult.value)}.`}</p>
      <div class="xl-cards">
        <ResultCard name="VLOOKUP" formula={vlookupFormula} result={vlookupResult.value} why={vlookupWhy} />
        <ResultCard name="XLOOKUP" formula={xlookupFormula} result={xlookupResult.value} why={xlookupWhy} />
        <ResultCard name="INDEX / MATCH" formula={indexFormula} result={indexResult.value} why={indexWhy} />
      </div>
      <label class="xl-check">
        <input type="checkbox" checked={withIfNotFound} onChange={(event) => setWithIfNotFound((event.currentTarget as HTMLInputElement).checked)} />
        Give XLOOKUP an if_not_found argument ("not found")
      </label>
      <p class="sk-footnote">Data: HA 7 data file, sheet Index&amp;Match, A2:D12 (the table behind HA 7 Q4 and Q5). Type any value in H2 to test it, wildcards * and ? included.</p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Bands: the Lecture 6 bonus table and XLOOKUP's match mode.
// ---------------------------------------------------------------------------
const MODES: { key: string; label: string }[] = [
  { key: "0", label: "0 exact" },
  { key: "-1", label: "-1 exact or next smaller" },
  { key: "1", label: "1 exact or next larger" },
];
const BAND_LAST_ROW = LEC6_BONUS_FIRST_ROW + LEC6_BONUS_BANDS.length - 1;

function BandsExplorer(): VNode {
  const [salary, setSalary] = useState(LEC6_EMPLOYEES[0].salary);
  const [mode, setMode] = useState<XlookupMatchMode>(-1);
  const [dropZeroRow, setDropZeroRow] = useState(false);

  const bands = dropZeroRow ? LEC6_BONUS_BANDS.slice(1) : LEC6_BONUS_BANDS;
  const firstRow = dropZeroRow ? LEC6_BONUS_FIRST_ROW + 1 : LEC6_BONUS_FIRST_ROW;
  const keys = bands.map((band) => band.salaryFrom);
  const bonuses = bands.map((band) => band.bonus);
  const keysRange = `$F$${firstRow}:$F$${BAND_LAST_ROW}`;
  const bonusRange = `$G$${firstRow}:$G$${BAND_LAST_ROW}`;

  const position = xlookupPosition(salary, keys, mode);
  const xlookupResult = xlookup(salary, keys, bonuses, undefined, mode);
  const olderWayPosition = match(salary, keys, 1).position;
  const vlookupResult = vlookup(salary, bands.map((band) => [band.salaryFrom, band.bonus]), 2, true);
  const indexResult = index(bonuses, match(salary, keys, 1).value);
  const correctBonus = xlookup(salary, LEC6_BONUS_BANDS.map((band) => band.salaryFrom), LEC6_BONUS_BANDS.map((band) => band.bonus), undefined, -1).value;

  const salaryText = formatNumber(salary);
  const exactKey = keys.includes(salary);
  const chosenKey = position === null ? null : keys[position - 1];
  const employee = LEC6_EMPLOYEES.find((person) => person.salary === salary);

  let note: string;
  if (position === null) {
    note = mode === 0
      ? `#N/A: ${salaryText} is not literally ${keys.slice(0, -1).map(formatNumber).join(", ")} or ${formatNumber(keys[keys.length - 1])}. Exact match can't do bands.`
      : mode === -1
        ? `#N/A: nothing in the table is smaller than ${salaryText}, so there is nothing to step down to. The table needs its 0 row.`
        : `#N/A: no key is larger than ${salaryText}, so there is nothing to step up to.`;
  } else if (exactKey) {
    note = `${salaryText} is a key itself, so every mode matches it exactly: bonus ${formatNumber(bonuses[position - 1])}.`;
  } else if (mode === -1) {
    note = `${salaryText} is not a key, so -1 steps down to ${formatNumber(chosenKey!)}: bonus ${formatNumber(bonuses[position - 1])}.`;
  } else {
    note = `1 steps up to ${formatNumber(chosenKey!)}: bonus ${formatNumber(bonuses[position - 1])}. Wrong band: this table lists where each band starts, so it needs -1.`;
  }

  const xlookupWhy = mode === 0
    ? "Match mode 0 is exact only: right for IDs and names, wrong for bands."
    : mode === -1
      ? "Match mode -1: the exact key, else the largest key below the salary. The table lists lower limits, so this is the lecture's formula."
      : "Match mode 1: the exact key, else the smallest key above. That suits a table of upper limits. HA 7's official Q3 file uses 1 on a lower-limit table and pays the wrong band.";

  return (
    <div class="sk xl">
      <div class="sk-top">
        <label class="graph-slider">
          <span class="graph-slider-lab">Monthly salary (<code>J2</code>)</span>
          <input type="range" min={0} max={15000} step={1} value={salary}
            onInput={(event) => setSalary(Number((event.currentTarget as HTMLInputElement).value))} />
          <span class="graph-slider-val">{salaryText}</span>
        </label>
        <div class="sk-presets" role="group" aria-label="Real employees and boundary values">
          {LEC6_EMPLOYEES.map((person) => (
            <button type="button" class={`sk-chip${person.salary === salary ? " xl-chip-on" : ""}`} aria-pressed={person.salary === salary} onClick={() => setSalary(person.salary)}>{person.name}, {formatNumber(person.salary)}</button>
          ))}
          <button type="button" class={`sk-chip${salary === 5000 ? " xl-chip-on" : ""}`} aria-pressed={salary === 5000} onClick={() => setSalary(5000)}>exactly 5,000</button>
        </div>
        <div class="xl-row">
          <span class="xl-label">match_mode</span>
          <Toggle label="XLOOKUP match mode" active={String(mode)} onPick={(key) => setMode(Number(key) as XlookupMatchMode)} options={MODES} />
        </div>
      </div>
      <p class="sk-note" key={note}>{note}</p>

      <div class="xl-bands">
        <div class="xl-table-wrap">
          <table class="xl-table xl-table-small" aria-label="Lecture 6 bonus table, cells F216 to G220">
            <thead><tr><th class="xl-corner"></th><th class="xl-letter xl-col-lookup">F</th><th class="xl-letter xl-col-return">G</th></tr></thead>
            <tbody>
              <tr class="xl-headrow"><th class="xl-rownum">{LEC6_BONUS_FIRST_ROW - 1}</th><td class="xl-col-lookup">Salary</td><td class="xl-col-return">Bonus</td></tr>
              {LEC6_BONUS_BANDS.map((band, bandIndex) => {
                const dropped = dropZeroRow && bandIndex === 0;
                const matched = !dropped && chosenKey === band.salaryFrom;
                return (
                  <tr class={`${matched ? "xl-matched" : ""}${dropped ? " xl-dropped" : ""}`} aria-current={matched ? "true" : undefined}>
                    <th class="xl-rownum">{LEC6_BONUS_FIRST_ROW + bandIndex}</th>
                    <td class={`xl-col-lookup xl-num${matched ? " xl-hit" : ""}`}>{dropped ? "(deleted)" : formatNumber(band.salaryFrom)}</td>
                    <td class={`xl-col-return xl-num${matched ? " xl-hit" : ""}`}>{dropped ? "" : formatNumber(band.bonus)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p class="xl-bandnote">
          Each row reads "from this salary up to just before the next row". By the table, {salaryText} earns a bonus of <strong>{show(correctBonus)}</strong>
          {employee ? ` (the workbook stores ${formatNumber(employee.bonus)} for ${employee.name}).` : "."}
        </p>
      </div>

      <p class="xl-sr" role="status">{`XLOOKUP ${show(xlookupResult.value)}, VLOOKUP ${show(vlookupResult.value)}, INDEX/MATCH ${show(indexResult.value)}.`}</p>
      <div class="xl-cards">
        <ResultCard name={`XLOOKUP, match_mode ${mode}`} formula={`=XLOOKUP(J2,${keysRange},${bonusRange},,${mode})`} result={xlookupResult.value} why={xlookupWhy} />
        <ResultCard name="VLOOKUP, TRUE" formula={`=VLOOKUP(J2,$F$${firstRow}:$G$${BAND_LAST_ROW},2,TRUE)`} result={vlookupResult.value}
          why={`The older way to do -1, whatever the toggle says: TRUE takes the last key not above the salary${olderWayPosition === null ? ", and there is none" : ""}. It needs the keys sorted ascending.`} />
        <ResultCard name="INDEX / MATCH, 1" formula={`=INDEX(${bonusRange},MATCH(J2,${keysRange},1))`} result={indexResult.value}
          why="MATCH type 1 (its default) also means 'largest key not above', and also needs sorted keys. The 0 you write for names would give #N/A here." />
      </div>
      <label class="xl-check">
        <input type="checkbox" checked={dropZeroRow} onChange={(event) => setDropZeroRow((event.currentTarget as HTMLInputElement).checked)} />
        Delete the 0 row (a common mistake)
      </label>
      <p class="sk-footnote">Data: Lecture 6 class workbook feedback.xlsx, sheet employees: the bonus table in F216:G220 and real salaries from column J.</p>
    </div>
  );
}

export default function ExcelLookup(props: { mode?: string }): VNode {
  return props.mode === "bands" ? <BandsExplorer /> : <ExactExplorer />;
}
