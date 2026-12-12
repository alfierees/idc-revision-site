// Runnable SQL (src/lib/sqlrun): every example listed in SQL_SUBJECTS must
// still be in the course's content and must run cleanly on the committed
// Sakila database, through the same engine the browser worker uses.
import { beforeAll, describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import initSqlJs from "sql.js";
import { blockId } from "../src/lib/pyrun/block-id";
import { MAX_SHOWN_ROWS, runSql, type SqlJsStatic } from "../src/lib/sqlrun/engine";
import { formatCell, formatNumber, rowCountText } from "../src/lib/sqlrun/format";
import { SQL_SUBJECTS } from "../src/lib/sqlrun/subjects";

const databaseBytes = gunzipSync(readFileSync("public/sql/sakila.sqlite.gz"));
let SQL: SqlJsStatic;
beforeAll(async () => {
  SQL = (await initSqlJs()) as SqlJsStatic;
});
const run = (code: string) => runSql(SQL, databaseBytes, code);

function mdFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? mdFiles(join(dir, entry.name)) : entry.name.endsWith(".md") ? [join(dir, entry.name)] : [],
  );
}

/** Every ```sql block in the course's content, by blockId. */
function courseSqlBlocks(subject: string): Map<string, string> {
  const blocks = new Map<string, string>();
  const files = readdirSync("src/content", { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .flatMap((collection) => mdFiles(join("src/content", collection.name, subject)));
  for (const file of files)
    for (const match of readFileSync(file, "utf8").matchAll(/^```sql[ \t]*\n([\s\S]*?)^```/gm)) {
      const code = match[1].replace(/\n$/, "");
      blocks.set(blockId(code), code);
    }
  return blocks;
}

for (const [subject, settings] of Object.entries(SQL_SUBJECTS)) {
  describe(`${subject}: runnable SQL examples`, () => {
    const blocks = courseSqlBlocks(subject);
    for (const [id, where] of Object.entries(settings.runnable)) {
      it(`${where} (${id}) runs cleanly`, () => {
        const code = blocks.get(id);
        expect(code, `example ${id} is no longer in the course content`).toBeDefined();
        const outcome = run(code!);
        expect(outcome.error).toBeUndefined();
        expect(outcome.results.some((result) => result.kind === "rows")).toBe(true);
      });
      it(`${where} (${id}) doesn't sort by the ENUM column rating`, () => {
        // MySQL sorts an ENUM in its defined order, SQLite sorts the text: different answer.
        const withoutWindows = (blocks.get(id) ?? "").replace(/OVER\s*\([^)]*\)/gi, "");
        expect(withoutWindows).not.toMatch(/ORDER BY[^;]*?\b(\w+\.)?rating\b/i);
      });
    }
  });
}

describe("the Sakila database", () => {
  it("has the course dump's row counts", () => {
    const counts = run("SELECT COUNT(*) FROM actor; SELECT COUNT(*) FROM film; SELECT COUNT(*) FROM payment; SELECT COUNT(*) FROM rental;");
    expect(counts.results.map((result) => (result.kind === "rows" ? result.rows[0][0] : null))).toEqual([200, 1000, 16044, 16044]);
  });

  it("compares text ignoring case, as MySQL does (lecture 5's first query)", () => {
    const outcome = run("SELECT actor_id, first_name, last_name\nFROM sakila.actor\nWHERE first_name = 'Tom';");
    expect(outcome.results[0]).toMatchObject({ kind: "rows", total: 2, rows: [[38, "TOM", "MCKELLEN"], [42, "TOM", "MIRANDA"]] });
  });

  it("starts every run from a fresh copy", () => {
    const deleted = run("DELETE FROM payment; SELECT COUNT(*) FROM payment;");
    expect(deleted.results[1]).toMatchObject({ rows: [[0]] });
    expect(run("SELECT COUNT(*) FROM payment;").results[0]).toMatchObject({ rows: [[16044]] });
  });

  it("enforces foreign keys, as MySQL's InnoDB does", () => {
    const outcome = run("DELETE FROM actor WHERE actor_id = 1;");
    expect(outcome.error?.message).toMatch(/FOREIGN KEY/);
  });
});

describe("runSql results", () => {
  it("shows at most MAX_SHOWN_ROWS rows but counts them all", () => {
    const [result] = run("SELECT * FROM rental;").results;
    expect(result).toMatchObject({ kind: "rows", total: 16044 });
    if (result.kind === "rows") expect(result.rows).toHaveLength(MAX_SHOWN_ROWS);
  });

  it("numbers the failing statement and keeps the earlier results", () => {
    const outcome = run("SELECT 1 + 1;\nSELECT * FROM no_such_table;\nSELECT 3;");
    expect(outcome.results).toHaveLength(1);
    expect(outcome.error).toEqual({ statement: 2, message: "no such table: no_such_table" });
  });

  it("rejects MySQL-only syntax instead of guessing", () => {
    expect(run("USE sakila;").error?.message).toMatch(/syntax error/);
    expect(run("SELECT DATEDIFF('2005-05-30', '2005-05-25');").error?.message).toMatch(/no such function/);
  });

  it("reports statements that return no rows", () => {
    const outcome = run("CREATE VIEW actor_name AS SELECT actor_id, first_name, last_name FROM actor; UPDATE actor SET last_name = 'X' WHERE actor_id <= 3;");
    expect(outcome.results).toEqual([
      { kind: "done", changes: 0 },
      { kind: "done", changes: 3 },
    ]);
  });

  it("sends BLOBs as their size", () => {
    const [result] = run("SELECT picture FROM staff WHERE staff_id = 1;").results;
    expect(result.kind === "rows" && result.rows[0][0]).toMatchObject({ blobBytes: expect.any(Number) });
  });
});

describe("result formatting", () => {
  it("shows floating-point money the way MySQL prints it", () => {
    expect(formatNumber(67406.56000000001)).toBe("67406.56");
    expect(formatNumber(4.20135627025679)).toBe("4.201356");
    expect(formatNumber(16044)).toBe("16044");
  });

  it("marks NULLs and binary data", () => {
    expect(formatCell(null)).toEqual({ text: "NULL", kind: "null" });
    expect(formatCell({ blobBytes: 36 * 1024 })).toEqual({ text: "(binary data, 36 KB)", kind: "blob" });
    expect(formatCell("PENELOPE")).toEqual({ text: "PENELOPE", kind: "text" });
  });

  it("says when rows are cut off", () => {
    expect(rowCountText(1, 1)).toBe("1 row");
    expect(rowCountText(100, 16044)).toBe("16,044 rows · showing the first 100");
  });
});
