import { describe, expect, it } from "vitest";
import { cellsEqual, index, match, vlookup, xlookup } from "../src/lib/excel-lookup";
import { HA7_APPS, LEC6_BONUS_BANDS, LEC6_EMPLOYEES } from "../src/data/excel-lookup";

// Every expected value below is a number the course itself prints: the HA 7
// official solution, the Lecture 6 class workbook, or the HA 7 Q3 note.

const apps = HA7_APPS.map((row) => row.app);
const divisions = HA7_APPS.map((row) => row.division);
const profits = HA7_APPS.map((row) => row.profit);
const revenues = HA7_APPS.map((row) => row.revenue);
const appTable = HA7_APPS.map((row) => [row.app, row.revenue, row.profit]); // B3:D12
const bandKeys = LEC6_BONUS_BANDS.map((band) => band.salaryFrom);
const bandBonuses = LEC6_BONUS_BANDS.map((band) => band.bonus);

describe("exact lookups on the HA 7 apps table", () => {
  it("reproduces HA 7 Q4: Linkedin is in Social with profit 3,292,228", () => {
    expect(index(divisions, match("Linkedin", apps, 0).value).value).toBe("Social");
    expect(index(profits, match("Linkedin", apps, 0).value).value).toBe(3292228);
    expect(xlookup("Linkedin", apps, profits).value).toBe(3292228);
    expect(vlookup("Linkedin", appTable, 3, false).value).toBe(3292228);
  });

  it("reproduces HA 7 Q5: Shazam's profit is 3,194,357", () => {
    expect(xlookup("Shazam", apps, profits).value).toBe(3194357);
    expect(match("Shazam", apps, 0).value).toBe(7);
  });

  it("matches text case-insensitively but counts spaces", () => {
    expect(cellsEqual("shazam", "Shazam")).toBe(true);
    expect(xlookup("shazam", apps, revenues).value).toBe(8918683);
    expect(xlookup("Shazam ", apps, revenues).value).toBe("#N/A");
  });

  it("returns #N/A, or if_not_found, for a value that is not there", () => {
    expect(xlookup("TikTok", apps, profits).value).toBe("#N/A");
    expect(xlookup("TikTok", apps, profits, "not found").value).toBe("not found");
    expect(match("TikTok", apps, 0).value).toBe("#N/A");
    expect(index(profits, match("TikTok", apps, 0).value).value).toBe("#N/A");
    expect(vlookup("TikTok", appTable, 2, false).value).toBe("#N/A");
  });

  it("can't look left with VLOOKUP: starting the table at Division searches the divisions", () => {
    const tableFromColumnA = HA7_APPS.map((row) => [row.division, row.app, row.revenue, row.profit]);
    expect(vlookup("Linkedin", tableFromColumnA, 1, false).value).toBe("#N/A");
    expect(vlookup("Linkedin", appTable, 4, false).value).toBe("#REF!");
  });

  it("treats * and ? as wildcards in MATCH 0 and VLOOKUP FALSE, but not in XLOOKUP's exact match", () => {
    expect(match("Face*", apps, 0).value).toBe(1);
    expect(vlookup("?hazam", appTable, 3, false).value).toBe(3194357);
    expect(xlookup("Face*", apps, profits).value).toBe("#N/A");
    expect(match("Clash Royal~*", ["Clash Royal*", "Clash Royal"], 0).value).toBe(1);
    expect(match("Apple Music", apps, 0).value).toBe(9);
  });

  it("never matches text against a number (the final assignment Q4 trap)", () => {
    expect(xlookup("5", [1, 3, 5, 7], ["a", "b", "c", "d"]).value).toBe("#N/A");
    expect(xlookup(5, [1, 3, 5, 7], ["a", "b", "c", "d"]).value).toBe("c");
  });
});

describe("band lookups on the Lecture 6 bonus table", () => {
  it("gives every listed employee the bonus stored in the workbook (match mode -1)", () => {
    for (const employee of LEC6_EMPLOYEES) {
      expect(xlookup(employee.salary, bandKeys, bandBonuses, undefined, -1).value).toBe(employee.bonus);
    }
  });

  it("pays 800, not 1000, at exactly 5,000", () => {
    expect(xlookup(5000, bandKeys, bandBonuses, undefined, -1).value).toBe(800);
  });

  it("gives #N/A with exact match, and when the 0 row is missing", () => {
    expect(xlookup(6210, bandKeys, bandBonuses).value).toBe("#N/A");
    expect(xlookup(4095, bandKeys.slice(1), bandBonuses.slice(1), undefined, -1).value).toBe("#N/A");
  });

  it("steps up a band with match mode 1, and runs out above the top key", () => {
    expect(xlookup(6210, bandKeys, bandBonuses, undefined, 1).value).toBe(400);
    expect(xlookup(12060, bandKeys, bandBonuses, undefined, 1).value).toBe("#N/A");
  });

  it("agrees with VLOOKUP TRUE and MATCH type 1 on the sorted table", () => {
    const bandTable = LEC6_BONUS_BANDS.map((band) => [band.salaryFrom, band.bonus]);
    for (const salary of [0, 4095, 4999, 5000, 6210, 8851, 9999, 10000, 12060]) {
      const expected = xlookup(salary, bandKeys, bandBonuses, undefined, -1).value;
      expect(vlookup(salary, bandTable, 2, true).value).toBe(expected);
      expect(index(bandBonuses, match(salary, bandKeys, 1).value).value).toBe(expected);
    }
  });

  it("reproduces the HA 7 Q3 official file's mistake: mode 1 on bounds 1, 11, 20, 30 gives 7% at seniority 10", () => {
    expect(xlookup(10, [1, 11, 20, 30], [0, 0.07, 0.08, 0.09], undefined, 1).value).toBe(0.07);
    expect(xlookup(10, [1, 11, 21, 31], [0, 0.07, 0.08, 0.09], 0, -1).value).toBe(0);
    expect(xlookup(29, [1, 11, 21, 31], [0, 0.07, 0.08, 0.09], 0, -1).value).toBe(0.08);
  });
});
