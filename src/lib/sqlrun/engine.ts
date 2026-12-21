// Runs a student's SQL against a fresh copy of the course database and
// returns what each statement produced. Shared by the browser worker
// (sql.worker.ts) and the tests, so both run examples exactly the same way.

/** The parts of sql.js this file uses (the package ships no types). */
export interface SqlJsStatement {
  step(): boolean;
  get(): unknown[];
  getColumnNames(): string[];
  free(): boolean;
}
export interface SqlJsDatabase {
  filename: string;
  run(sql: string): unknown;
  iterateStatements(sql: string): Iterable<SqlJsStatement>;
  getRowsModified(): number;
  close(): void;
}
export interface SqlJsStatic {
  Database: new (data?: Uint8Array) => SqlJsDatabase;
}

/** Rows sent back per result table; the rest are only counted. */
export const MAX_SHOWN_ROWS = 100;

/** A BLOB value, sent as its size only (Sakila's staff.picture is a 36 KB PNG). */
export interface BlobValue {
  blobBytes: number;
}
export type CellValue = string | number | null | BlobValue;

export type StatementResult =
  | { kind: "rows"; columns: string[]; rows: CellValue[][]; total: number }
  | { kind: "done"; changes: number };

export interface RunOutcome {
  results: StatementResult[];
  /** Set when a statement failed; `statement` is 1-based. Earlier results are kept. */
  error?: { message: string; statement: number };
}

function cell(value: unknown): CellValue {
  if (value instanceof Uint8Array) return { blobBytes: value.length };
  if (typeof value === "bigint") return Number(value);
  return value as string | number | null;
}

/** Open a private copy of the database. sql.js writes into the array it is
 * given, so each run gets its own copy: nothing a student does (DELETE,
 * DROP TABLE) survives into the next run. */
export function openFresh(SQL: SqlJsStatic, databaseBytes: Uint8Array): SqlJsDatabase {
  const db = new SQL.Database(new Uint8Array(databaseBytes));
  // MySQL (InnoDB) enforces foreign keys; SQLite only does when asked.
  db.run("PRAGMA foreign_keys = ON");
  // The lectures sometimes name the schema (`FROM sakila.actor`), as MySQL
  // allows. Attaching the same file as `sakila` makes that work unchanged.
  db.run(`ATTACH DATABASE '/${db.filename}' AS sakila`);
  return db;
}

export function runSql(SQL: SqlJsStatic, databaseBytes: Uint8Array, code: string): RunOutcome {
  const db = openFresh(SQL, databaseBytes);
  const results: StatementResult[] = [];
  try {
    for (const statement of db.iterateStatements(code)) {
      try {
        const columns = statement.getColumnNames();
        const rows: CellValue[][] = [];
        let total = 0;
        while (statement.step()) {
          total++;
          if (rows.length < MAX_SHOWN_ROWS) rows.push(statement.get().map(cell));
        }
        results.push(columns.length ? { kind: "rows", columns, rows, total } : { kind: "done", changes: db.getRowsModified() });
      } finally {
        statement.free();
      }
    }
    return { results };
  } catch (error) {
    // Whether it failed while being prepared or while running, the failing
    // statement is the one after the last that produced a result.
    return { results, error: { message: error instanceof Error ? error.message : String(error), statement: results.length + 1 } };
  } finally {
    db.close();
  }
}
