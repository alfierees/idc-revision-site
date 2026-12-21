import { useEffect, useRef, useState } from "preact/hooks";
import { py, type PyError, type RunResult } from "../../lib/pyrun/runtime";
import { hintFor } from "../../lib/pyrun/hints";
import { nextMissing } from "../../lib/pyrun/prelude";

export interface ProgramState {
  status: "idle" | "running" | "waiting" | "done";
  stdout: string;
  error?: PyError;
  figures: string[];
  prompt?: string;
  /** "Loading numpy…", "Starting Python…" */
  loading?: string;
  stopped?: "user" | "timeout";
  /** "Also ran the earlier example that defines `nums`." */
  note?: string;
}

const IDLE: ProgramState = { status: "idle", stdout: "", figures: [] };

/** Earlier code on the page that defines `name`, for snippets that build on
 * previous ones. Returns code to run silently first, or null. */
export type PreludeFinder = (name: string, already: string[]) => string | null;

/** Runs a program with interactive input(): when the program asks for input
 * the run pauses, the student types a line, and the program reruns from the
 * start with all typed lines queued (same seed, so random is repeatable). */
export function useProgram(findPrelude?: PreludeFinder, options: { notebook?: boolean } = {}) {
  const [state, setState] = useState<ProgramState>(IDLE);
  const session = useRef({ code: "", stdin: [] as string[], prelude: "", used: [] as string[], token: 0, seed: 0 });

  const exec = async (stream: boolean) => {
    const s = session.current;
    const token = ++s.token;
    const live = () => token === s.token;
    setState((prev) => ({
      ...prev,
      status: "running",
      stdout: stream ? "" : prev.stdout,
      error: undefined,
      stopped: undefined,
      figures: stream ? [] : prev.figures,
      loading: py().state === "ready" || py().state === "busy" ? undefined : "Starting Python (the first run takes a few seconds)…",
    }));
    for (let attempt = 0; attempt < 8; attempt++) {
      const res: RunResult = await py().run(
        { code: s.code, stdin: s.stdin, prelude: s.prelude, seed: s.seed, notebook: options.notebook },
        {
          onOut: stream ? (t) => live() && setState((p) => ({ ...p, stdout: p.stdout + t, loading: undefined })) : undefined,
          onStatus: (t) => live() && setState((p) => ({ ...p, loading: t })),
        },
      );
      if (!live()) return;
      const missing = nextMissing(res, s.used);
      if (missing && findPrelude) {
        const extra = findPrelude(missing, s.used);
        if (extra != null) {
          s.used.push(missing);
          s.prelude = extra;
          continue;
        }
      }
      let note = s.used.length
        ? `This example builds on earlier code on the page (it uses ${s.used.map((n) => `\`${n}\``).join(", ")}), so that ran silently first.`
        : undefined;
      if (note && res.error && res.preludeFailure)
        note += ` That earlier code stopped with \`${res.preludeFailure}\` (if you edited it, check or reset it), so this example is missing what it defines.`;
      if (res.stopped) {
        setState((p) => ({ ...p, status: "done", stopped: res.stopped, loading: undefined, note }));
      } else if (res.needInput) {
        setState({ status: "waiting", stdout: res.stdout, figures: [], prompt: res.prompt, note });
      } else {
        setState({ status: "done", stdout: res.stdout, error: res.error, figures: res.figures ?? [], note });
      }
      return;
    }
  };

  return {
    state,
    /** Lines typed into input() during the last run (for the step-through view). */
    inputs: () => [...session.current.stdin],
    /** `setup` runs silently first (e.g. a project's data file). */
    run(code: string, setup = "") {
      session.current = { ...session.current, code, stdin: [], prelude: setup, used: [], seed: Math.floor(Math.random() * 1e9) };
      return exec(true);
    },
    submit(line: string) {
      session.current.stdin.push(line);
      // Show the typed line straight away; the rerun replaces the output.
      setState((p) => ({ ...p, status: "running", stdout: p.stdout + line + "\n", prompt: undefined }));
      return exec(false);
    },
    stop() {
      session.current.token++;
      py().stop("user");
      setState((p) => ({ ...p, status: "done", stopped: "user", loading: undefined }));
    },
    clear() {
      session.current.token++;
      setState(IDLE);
    },
  };
}

function InputLine({ onSubmit }: { onSubmit: (v: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);
  return (
    <form
      class="py-input-form"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(ref.current?.value ?? "");
      }}
    >
      <input ref={ref} class="py-input" type="text" autocomplete="off" autocapitalize="off" spellcheck={false} aria-label="Program input" placeholder="type here, then Enter" />
      <button class="py-btn py-btn-small" type="submit">Enter ↵</button>
    </form>
  );
}

export function ErrorBlock({ error }: { error: PyError }) {
  const hint = hintFor(error);
  return (
    <div class="py-error">
      <pre class="py-error-text">{error.text}</pre>
      {hint && <p class="py-hint" dangerouslySetInnerHTML={{ __html: "<b>What this means:</b> " + inlineMd(hint) }} />}
    </div>
  );
}

/** Tiny markdown for hints: `code` and *em* only, escaped first. */
export function inlineMd(s: string): string {
  const esc = s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return esc.replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*([^*]+)\*/g, "<em>$1</em>");
}

export default function Console({ state, onSubmit, onStop, label = "Output" }: { state: ProgramState; onSubmit: (v: string) => void; onStop: () => void; label?: string }) {
  if (state.status === "idle") return null;
  const empty = state.status === "done" && !state.stdout && !state.error && state.figures.length === 0 && !state.stopped;
  return (
    <div class="py-console" aria-live="polite">
      <div class="py-console-bar">
        <span>{label}</span>
        {state.status === "running" && (
          <button type="button" class="py-stop" onClick={onStop}>
            ■ Stop
          </button>
        )}
      </div>
      {state.loading && <p class="py-loading"><span class="py-spinner" aria-hidden="true" />{state.loading}</p>}
      {(state.stdout || state.status === "waiting") && (
        <pre class="py-out">
          {state.stdout}
          {state.status === "waiting" && <InputLine onSubmit={onSubmit} />}
        </pre>
      )}
      {state.status === "waiting" && <p class="py-input-note">The program is waiting for <code>input()</code>. Type a value and press Enter.</p>}
      {state.figures.map((b64, i) => (
        <img key={i} class="py-figure" src={`data:image/png;base64,${b64}`} alt={`Figure ${i + 1} drawn by the program`} />
      ))}
      {state.error && <ErrorBlock error={state.error} />}
      {state.stopped && (
        <p class="py-stopped">
          {state.stopped === "timeout"
            ? "Stopped after 12 seconds. Is there a loop that never ends? Check that the loop condition eventually becomes False."
            : "Stopped."}
        </p>
      )}
      {empty && <p class="py-empty">(The program ran and printed nothing.)</p>}
      {state.note && <p class="py-note" dangerouslySetInnerHTML={{ __html: inlineMd(state.note) }} />}
    </div>
  );
}
