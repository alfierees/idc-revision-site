// The page's side of the SQL worker: one worker per page, created on first
// use. A query that runs longer than RUN_TIMEOUT_MS is stopped by
// terminating the worker; the next Run starts a fresh one.
import type { RunOutcome } from "./engine";
import type { WorkerReply } from "./sql.worker";

export const RUN_TIMEOUT_MS = 15_000;

export type RunResult =
  | { status: "ok"; outcome: RunOutcome; milliseconds: number }
  | { status: "load-error"; message: string }
  | { status: "timeout" };

let worker: Worker | null = null;
let nextId = 1;
const pending = new Map<number, (reply: WorkerReply) => void>();
let loadedOnce = false;

function getWorker(): Worker {
  if (worker) return worker;
  worker = new Worker(new URL("./sql.worker.ts", import.meta.url), { type: "module" });
  worker.onmessage = (event: MessageEvent<WorkerReply>) => {
    pending.get(event.data.id)?.(event.data);
    pending.delete(event.data.id);
  };
  return worker;
}

/** Start downloading SQLite and the database (e.g. when the pointer nears Run). */
export function warmSql() {
  getWorker().postMessage({ warm: true });
}

/** True once a run has finished, i.e. the next one won't need the download. */
export const sqlLoaded = () => loadedOnce;

export function runQuery(code: string): Promise<RunResult> {
  const id = nextId++;
  const started = performance.now();
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      worker?.terminate();
      worker = null;
      for (const [otherId, settle] of pending) settle({ id: otherId, loadError: "stopped with another query" });
      pending.clear();
      resolve({ status: "timeout" });
    }, RUN_TIMEOUT_MS + (loadedOnce ? 0 : 30_000)); // first run also downloads ~2 MB
    pending.set(id, (reply) => {
      clearTimeout(timer);
      if ("loadError" in reply) return resolve({ status: "load-error", message: reply.loadError });
      loadedOnce = true;
      resolve({ status: "ok", outcome: reply.outcome, milliseconds: Math.round(performance.now() - started) });
    });
    getWorker().postMessage({ id, code });
  });
}
