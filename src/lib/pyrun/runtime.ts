// Main-thread client for the Python worker. One worker per tab, shared by every
// code box; jobs run one at a time. `stop()` kills the worker (the only way to
// interrupt Python without cross-origin isolation) and the next job starts a
// fresh one.

export interface PyError {
  type: string;
  message: string;
  text: string;
  line: number | null;
}

export interface RunResult {
  ok: boolean;
  stdout: string;
  figures?: string[];
  error?: PyError;
  needInput?: boolean;
  prompt?: string;
  /** The earlier code run first (the prelude) itself hit a NameError for this name. */
  preludeMissing?: string;
  /** The earlier code run first stopped with another error ("SyntaxError: ..."). */
  preludeFailure?: string;
  /** set by the client when the job was stopped or timed out */
  stopped?: "user" | "timeout";
}

export interface TraceVar {
  name: string;
  value: string;
  type: string;
}
export interface TraceStep {
  line: number | null;
  event: "line" | "return" | "end";
  frames: { name: string; vars: TraceVar[] }[];
  out: number;
  ret?: string;
  /** Starts a new group: a loop pass, or a line outside every loop. */
  group?: boolean;
  /** On a loop header: whether the loop runs another pass or ends here. */
  loop?: "pass" | "exit";
  /** On a loop header that runs another pass: which pass (1, 2, ...). */
  pass?: number;
  /** What the line does, worked with real values: n % m == 0 → 13 % 4 == 0 → 1 == 0 → False. */
  explain?: { stages?: string[]; note?: string };
}
export interface TraceResult extends RunResult {
  steps?: TraceStep[];
  limit?: boolean;
}

export interface TestSpec {
  name?: string;
  call?: string;
  expect?: string;
  stdin?: string[];
  stdout?: string;
  contains?: string[];
  check?: string;
  hidden?: boolean;
}
export interface TestOutcome {
  name: string;
  pass: boolean;
  call?: string;
  stdin?: string[];
  got?: string;
  expected?: string;
  expectedOut?: string;
  printedInstead?: boolean;
  detail?: string;
  error?: PyError;
  stdout: string;
  hidden?: boolean;
}
export interface TestResult {
  ok: boolean;
  syntax?: PyError;
  results: TestOutcome[];
  stopped?: "user" | "timeout";
}

type Listener = (state: RuntimeState) => void;
export type RuntimeState = "idle" | "loading" | "ready" | "busy" | "failed";

interface Pending {
  id: number;
  resolve: (r: any) => void;
  onOut?: (text: string) => void;
  onStatus?: (text: string) => void;
  timer?: ReturnType<typeof setTimeout>;
}

const TIMEOUT_MS = 12_000;

class StoppedWhileLoading extends Error {}

class PyRuntime {
  private worker: Worker | null = null;
  private ready: Promise<void> | null = null;
  /** Rejects a load still in progress, so Stop during start-up frees the queue. */
  private abortLoad: ((e: Error) => void) | null = null;
  private nextId = 1;
  private current: Pending | null = null;
  private queue: Promise<unknown> = Promise.resolve();
  private listeners = new Set<Listener>();
  state: RuntimeState = "idle";

  subscribe(fn: Listener) {
    this.listeners.add(fn);
    fn(this.state);
    return () => this.listeners.delete(fn);
  }
  private setState(s: RuntimeState) {
    this.state = s;
    this.listeners.forEach((fn) => fn(s));
  }

  /** Start loading Python in the background (e.g. on first hover of Run). */
  warm() {
    this.ensure().catch(() => {});
  }

  private ensure(): Promise<void> {
    if (this.ready) return this.ready;
    this.setState("loading");
    const worker = new Worker(new URL("./py.worker.ts", import.meta.url), { type: "module" });
    this.worker = worker;
    this.ready = new Promise<void>((resolve, reject) => {
      this.abortLoad = reject;
      worker.addEventListener("message", (e: MessageEvent) => {
        const msg = e.data;
        if (msg.type === "ready") {
          this.abortLoad = null;
          this.setState("ready");
          resolve();
        } else if (msg.type === "fatal") {
          this.setState("failed");
          reject(new Error(msg.message));
          this.reset();
        } else if (this.current && msg.id === this.current.id) {
          if (msg.type === "out") this.current.onOut?.(msg.text);
          else if (msg.type === "status") this.current.onStatus?.(msg.text);
          else if (msg.type === "done") {
            const p = this.current;
            this.current = null;
            if (p.timer) clearTimeout(p.timer);
            this.setState("ready");
            p.resolve(msg.result);
          }
        }
      });
      worker.addEventListener("error", (e) => {
        this.setState("failed");
        reject(new Error(e.message || "Python failed to start"));
        this.reset();
      });
    });
    return this.ready;
  }

  private reset() {
    const abort = this.abortLoad;
    this.abortLoad = null;
    abort?.(new StoppedWhileLoading());
    this.worker?.terminate();
    this.worker = null;
    this.ready = null;
  }

  /** Kill the running program. Python restarts on the next run. */
  stop(reason: "user" | "timeout" = "user") {
    const p = this.current;
    this.current = null;
    this.reset();
    this.setState("idle");
    if (p) {
      if (p.timer) clearTimeout(p.timer);
      p.resolve({ ok: false, stdout: "", results: [], stopped: reason });
    }
  }

  private job<T>(op: "run" | "trace" | "test", req: object, opts: { onOut?: (t: string) => void; onStatus?: (t: string) => void; timeoutMs?: number } = {}): Promise<T> {
    const exec = async (): Promise<T> => {
      try {
        await this.ensure();
      } catch (e) {
        if (e instanceof StoppedWhileLoading) return { ok: false, stdout: "", results: [], stopped: "user" } as T;
        return {
          ok: false,
          stdout: "",
          results: [],
          error: {
            type: "LoadError",
            message: String((e as Error).message),
            text: "Python couldn't start. Check your internet connection and reload the page.",
            line: null,
          },
        } as T;
      }
      return new Promise<T>((resolve) => {
        const id = this.nextId++;
        const pending: Pending = { id, resolve, onOut: opts.onOut, onStatus: opts.onStatus };
        this.current = pending;
        this.setState("busy");
        // The clock starts once Python is loaded; package downloads reset it.
        const arm = () => {
          if (pending.timer) clearTimeout(pending.timer);
          pending.timer = setTimeout(() => {
            if (this.current === pending) this.stop("timeout");
          }, opts.timeoutMs ?? TIMEOUT_MS);
        };
        const onStatus = pending.onStatus;
        pending.onStatus = (t) => {
          arm();
          onStatus?.(t);
        };
        arm();
        this.worker!.postMessage({ id, op, req });
      });
    };
    const next = this.queue.then(exec, exec);
    this.queue = next.catch(() => {});
    return next;
  }

  /** `notebook`: also print the value of the last line, as Jupyter does. */
  run(req: { code: string; stdin?: string[]; prelude?: string; seed?: number; notebook?: boolean }, opts?: { onOut?: (t: string) => void; onStatus?: (t: string) => void }) {
    return this.job<RunResult>("run", { interactive: true, ...req }, opts);
  }
  trace(req: { code: string; stdin?: string[]; prelude?: string; seed?: number }, opts?: { onStatus?: (t: string) => void }) {
    return this.job<TraceResult>("trace", req, opts);
  }
  test(req: { code: string; tests: TestSpec[]; setup?: string; seed?: number }, opts?: { onStatus?: (t: string) => void }) {
    return this.job<TestResult>("test", req, { ...opts, timeoutMs: 15_000 });
  }
}

let instance: PyRuntime | null = null;
export function py(): PyRuntime {
  return (instance ??= new PyRuntime());
}
