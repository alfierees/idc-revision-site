// Runs SQL off the main thread, so a slow query never freezes the page (and
// can be stopped by terminating this worker). Loads SQLite (sql.js, served
// by the site itself) and the course database on first use.
import initSqlJs from "sql.js";
import wasmUrl from "sql.js/dist/sql-wasm-browser.wasm?url";
import { runSql, type SqlJsStatic } from "./engine";

export type WorkerRequest = { id: number; code: string };
export type WorkerReply =
  | { id: number; running: true }
  | { id: number; outcome: import("./engine").RunOutcome }
  | { id: number; loadError: string };

const DATABASE_URL = "/sql/sakila.sqlite.gz";

async function fetchDatabase(): Promise<Uint8Array> {
  const response = await fetch(DATABASE_URL);
  if (!response.ok) throw new Error(`could not download the database (HTTP ${response.status})`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  // Some servers unzip .gz files on the way (Content-Encoding: gzip); only
  // unzip here if the bytes still start with the gzip signature.
  if (bytes[0] !== 0x1f || bytes[1] !== 0x8b) return bytes;
  const unzipped = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
  return new Uint8Array(await new Response(unzipped).arrayBuffer());
}

let ready: Promise<{ SQL: SqlJsStatic; databaseBytes: Uint8Array }> | null = null;
function load() {
  ready ??= Promise.all([initSqlJs({ locateFile: () => wasmUrl }) as Promise<SqlJsStatic>, fetchDatabase()]).then(
    ([SQL, databaseBytes]) => ({ SQL, databaseBytes }),
  );
  return ready;
}

self.onmessage = async (event: MessageEvent<WorkerRequest | { warm: true }>) => {
  const message = event.data;
  if ("warm" in message) {
    load().catch(() => {
      ready = null; // a failed warm-up shouldn't stick: the first Run tries again
    });
    return;
  }
  let loaded;
  try {
    loaded = await load();
  } catch (error) {
    ready = null; // let the next Run try again
    self.postMessage({ id: message.id, loadError: error instanceof Error ? error.message : String(error) } satisfies WorkerReply);
    return;
  }
  self.postMessage({ id: message.id, running: true } satisfies WorkerReply);
  const outcome = runSql(loaded.SQL, loaded.databaseBytes, message.code);
  self.postMessage({ id: message.id, outcome } satisfies WorkerReply);
};
