// The page's side of the SQL worker: one worker per page, created on first
// use. A query gets RUN_TIMEOUT_MS from the moment it starts running (the
// worker says so); past that the worker is terminated and the next Run
// starts a fresh one. Downloading SQLite and the database first has its own,
// longer allowance.
import type { RunOutcome } from "./engine";
import type { WorkerReply } from "./sql.worker";

export const RUN_TIMEOUT_MS = 15_000;
const LOAD_TIMEOUT_MS = 60_000;

export type RunResult =
  | { status: "ok"; outcome: RunOutcome; milliseconds: number }
  | { status: "load-error"; message: string }
  | { status: "timeout" }
  /** Queued behind another example's query that was stopped. */
  | { status: "interrupted" };

interface Pending {
  settle: (result: RunResult) => void;
  timer: ReturnType<typeof setTimeout>;
  started: number;
}

let worker: Worker | null = null;
let nextId = 1;
const pending = new Map<number, Pending>();
let loadedOnce = false;

/** Stop the worker and settle every query still waiting on it. */
function stopWorker(resultForOthers: RunResult) {
  worker?.terminate();
  worker = null;
  for (const entry of pending.values()) {
    clearTimeout(entry.timer);
    entry.settle(resultForOthers);
  }
  pending.clear();
}

function getWorker(): Worker {
  if (worker) return worker;
  worker = new Worker(new URL("./sql.worker.ts", import.meta.url), { type: "module" });
  worker.onmessage = (event: MessageEvent<WorkerReply>) => {
    const reply = event.data;
    const entry = pending.get(reply.id);
    if (!entry) return;
    clearTimeout(entry.timer);
    if ("running" in reply) {
      // Loaded; the query itself starts now.
      loadedOnce = true;
      entry.timer = setTimeout(() => timeOut(reply.id), RUN_TIMEOUT_MS);
      return;
    }
    pending.delete(reply.id);
    if ("loadError" in reply) entry.settle({ status: "load-error", message: reply.loadError });
    else entry.settle({ status: "ok", outcome: reply.outcome, milliseconds: Math.round(performance.now() - entry.started) });
  };
  // The worker script itself failed to load or crashed.
  worker.onerror = (event) => {
    event.preventDefault();
    stopWorker({ status: "load-error", message: "the SQL runner failed to start" });
  };
  return worker;
}

function timeOut(id: number) {
  const entry = pending.get(id);
  if (!entry) return;
  pending.delete(id);
  clearTimeout(entry.timer);
  entry.settle({ status: "timeout" });
  // Other cells queued behind the runaway query: they never got to run.
  stopWorker({ status: "interrupted" });
}

/** Start downloading SQLite and the database (e.g. when the pointer nears Run). */
export function warmSql() {
  getWorker().postMessage({ warm: true });
}

/** True once a query has started, i.e. the next one won't need the download. */
export const sqlLoaded = () => loadedOnce;

export function runQuery(code: string): Promise<RunResult> {
  const id = nextId++;
  return new Promise((settle) => {
    const timer = setTimeout(() => {
      const entry = pending.get(id);
      if (!entry) return;
      pending.delete(id);
      settle({ status: "load-error", message: "downloading SQLite and the database took too long" });
    }, LOAD_TIMEOUT_MS + RUN_TIMEOUT_MS);
    pending.set(id, { settle, timer, started: performance.now() });
    getWorker().postMessage({ id, code });
  });
}
