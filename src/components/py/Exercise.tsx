import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import Editor from "./Editor";
import Console, { ErrorBlock, inlineMd, useProgram } from "./Console";
import Stepper from "./Stepper";
import { py, type TestOutcome, type TestResult } from "../../lib/pyrun/runtime";
import { highlightPy } from "../../lib/pyrun/highlight";
import {
  BLANK_RE,
  KIND_LABEL,
  LEVEL_LABEL,
  isSolved,
  loadDraft,
  markSolved,
  normOutput,
  saveDraft,
  seededShuffle,
  type ExerciseData,
} from "../../lib/pyrun/practice";

interface Props {
  data: ExerciseData;
  /** Embedded in a past paper / guide: smaller header, link to its page. */
  embedded?: boolean;
  /** Timed mock: no hints or solution, report results upward. */
  mock?: boolean;
  onResult?: (passed: boolean, code: string) => void;
}

function Html({ html, class: cls }: { html: string; class?: string }) {
  return <div class={cls} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function Chips({ data }: { data: Pick<ExerciseData, "kind" | "level"> }) {
  return (
    <>
      <span class={`py-chip py-chip-${data.level}`}>{LEVEL_LABEL[data.level]}</span>
      <span class="py-chip py-chip-kind">{KIND_LABEL[data.kind]}</span>
    </>
  );
}

// ------------------------------------------------------------ test results

function TestRow({ r, i }: { r: TestOutcome; i: number }) {
  const [open, setOpen] = useState(!r.pass);
  return (
    <div class={`pyex-test ${r.pass ? "pyex-test-pass" : "pyex-test-fail"}`}>
      <button type="button" class="pyex-test-head" style={{ all: "unset", display: "flex", gap: "0.5rem", padding: "0.4rem 0.7rem", cursor: "pointer", width: "100%", boxSizing: "border-box" }} onClick={() => setOpen(!open)} aria-expanded={open}>
        <span class="pyex-test-icon">{r.pass ? "✓" : "✗"}</span>
        <span class="pyex-test-name" style={{ fontFamily: "var(--font-mono)", fontSize: "0.78rem" }}>{r.hidden && !r.pass ? `Hidden test ${i + 1}` : r.name}</span>
      </button>
      {open && (
        <div class="pyex-test-detail">
          <dl>
            {r.stdin && r.stdin.length > 0 && (
              <>
                <dt>Input typed</dt>
                <dd>{r.stdin.join("\n")}</dd>
              </>
            )}
            {r.expected !== undefined && (
              <>
                <dt>Expected</dt>
                <dd>{r.expected}</dd>
                <dt>Your code gave</dt>
                <dd>{r.got ?? "—"}</dd>
              </>
            )}
            {r.expectedOut !== undefined && (
              <>
                <dt>Expected output</dt>
                <dd>{r.expectedOut || "(nothing)"}</dd>
                <dt>Your output</dt>
                <dd>{normOutput(r.stdout) || "(nothing)"}</dd>
              </>
            )}
            {r.expectedOut === undefined && r.stdout && (
              <>
                <dt>Printed</dt>
                <dd>{r.stdout.replace(/\n$/, "")}</dd>
              </>
            )}
          </dl>
          {r.printedInstead && (
            <p class="py-hint" style={{ padding: "0.4rem 0 0" }} dangerouslySetInnerHTML={{ __html: inlineMd("Your function **printed** the answer but returned `None`. Use `return` to hand the value back to the caller.").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>") }} />
          )}
          {r.detail && <p class="py-hint" style={{ padding: "0.4rem 0 0" }}>{r.detail}</p>}
          {r.error && <ErrorBlock error={r.error} />}
        </div>
      )}
    </div>
  );
}

export function TestResults({ res }: { res: TestResult }) {
  if (res.stopped)
    return (
      <div class="pyex-banner pyex-banner-fail">
        <b>Stopped.</b> {res.stopped === "timeout" ? "The tests took too long. Is there a loop that never ends?" : ""}
      </div>
    );
  if (res.syntax)
    return (
      <div class="pyex-results">
        <div class="pyex-banner pyex-banner-fail">
          <b>Python can't read your code yet.</b> Fix this first:
        </div>
        <div class="py-console">
          <ErrorBlock error={res.syntax} />
        </div>
      </div>
    );
  const passed = res.results.filter((r) => r.pass).length;
  return (
    <div class="pyex-results">
      <div class={`pyex-banner ${res.ok ? "pyex-banner-pass" : "pyex-banner-fail"}`}>
        {res.ok ? (
          <>
            <b>All {res.results.length} tests pass.</b> Nice work.
          </>
        ) : (
          <>
            <b>
              {passed} of {res.results.length} tests pass.
            </b>{" "}
            Open a failing test to see what went wrong.
          </>
        )}
      </div>
      {res.results.map((r, i) => (
        <TestRow key={i + (r.pass ? "p" : "f")} r={r} i={i} />
      ))}
    </div>
  );
}

// ------------------------------------------------------------- hints etc.

function Hints({ hints }: { hints: string[] }) {
  const [shown, setShown] = useState(0);
  if (!hints.length) return null;
  return (
    <>
      {shown > 0 && (
        <div class="pyex-hints">
          {hints.slice(0, shown).map((h, i) => (
            <div class="pyex-hint" key={i}>
              <b>Hint {i + 1}.</b> <span dangerouslySetInnerHTML={{ __html: h }} />
            </div>
          ))}
        </div>
      )}
      {shown < hints.length && (
        <button type="button" class="py-btn py-light" style={{ marginTop: "0.75rem" }} onClick={() => setShown(shown + 1)}>
          💡 {shown === 0 ? "Get a hint" : "Another hint"} ({hints.length - shown} left)
        </button>
      )}
    </>
  );
}

function Solution({ data, solved, attempted }: { data: ExerciseData; solved: boolean; attempted: boolean }) {
  const [state, setState] = useState<"hidden" | "confirm" | "shown">("hidden");
  useEffect(() => {
    if (solved) setState("shown");
  }, [solved]);
  const code = data.kind === "predict" ? "" : data.solution;
  if (state === "hidden")
    return (
      <button type="button" class="py-btn py-light" style={{ marginTop: "0.75rem", marginLeft: "0.4rem" }} onClick={() => setState(attempted ? "shown" : "confirm")}>
        Show solution
      </button>
    );
  if (state === "confirm")
    return (
      <div class="pyex-hint" style={{ marginTop: "0.75rem" }}>
        You haven't checked an attempt yet. Struggling for a few minutes is where the learning happens: try a hint first?{" "}
        <button type="button" class="py-link" onClick={() => setState("shown")}>
          Show it anyway
        </button>
      </div>
    );
  return (
    <div>
      {!solved && code && <div class="pyex-section-label">One possible solution</div>}
      {solved && code && <div class="pyex-section-label">Model solution (yours may differ and still be right)</div>}
      {code && (
        <pre class="pycode-static">
          <code dangerouslySetInnerHTML={{ __html: highlightPy(code.replace(/\s+$/, "")) }} />
        </pre>
      )}
      {data.explanationHtml && <Html class="pyex-explain prose-card" html={data.explanationHtml} />}
    </div>
  );
}

// ------------------------------------------------------------------ kinds

function useCheck(data: ExerciseData, onPass: (code: string) => void, onResult?: (passed: boolean, code: string) => void) {
  const [res, setRes] = useState<TestResult | null>(null);
  const [checking, setChecking] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const check = async (code: string) => {
    setChecking(true);
    setAttempted(true);
    const r = await py().test({ code, tests: data.tests, setup: data.setup });
    setChecking(false);
    setRes(r);
    onResult?.(r.ok, code);
    if (r.ok) onPass(code);
  };
  return { res, setRes, checking, attempted, check };
}

function WriteKind({ data, mock, onPass, onResult }: { data: ExerciseData; mock?: boolean; onPass: () => void; onResult?: Props["onResult"] }) {
  const [code, setCode] = useState(() => (mock ? null : loadDraft(data.id)) ?? data.starter);
  const [resetKey, setResetKey] = useState(0);
  const [stepping, setStepping] = useState(false);
  const prog = useProgram();
  const { res, setRes, checking, attempted, check } = useCheck(data, onPass, onResult);
  const saveTimer = useRef<ReturnType<typeof setTimeout>>();
  const onChange = (v: string) => {
    setCode(v);
    if (mock) return;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => saveDraft(data.id, v === data.starter ? null : v), 400);
  };
  const errLine = res?.syntax?.line ?? prog.state.error?.line ?? null;
  return (
    <>
      <div class="py-editor-wrap">
        <Editor value={code} onChange={onChange} onRun={() => check(code)} resetKey={resetKey} errorLine={errLine} minLines={Math.max(4, Math.min(data.starter.split("\n").length + 1, 14))} />
      </div>
      <div class="pyex-toolbar py-light">
        <button type="button" class="py-btn py-btn-check" onClick={() => check(code)} disabled={checking} onPointerEnter={() => py().warm()}>
          {checking ? "Checking…" : "✓ Check"}
        </button>
        <button type="button" class="py-btn" onClick={() => { setRes(null); prog.run(code); }} onPointerEnter={() => py().warm()}>
          ▶ Run
        </button>
        <button type="button" class="py-btn" onClick={() => setStepping((s) => !s)} aria-pressed={stepping}>
          Step through
        </button>
        <span class="py-spacer" />
        <button
          type="button"
          class="py-btn"
          disabled={code === data.starter}
          onClick={() => {
            setCode(data.starter);
            setResetKey((k) => k + 1);
            saveDraft(data.id, null);
            setRes(null);
            prog.clear();
          }}
        >
          Reset
        </button>
      </div>
      <Console state={prog.state} onSubmit={prog.submit} onStop={prog.stop} />
      {stepping && <Stepper key={code} code={code} onClose={() => setStepping(false)} />}
      {checking && !res && <p class="py-loading"><span class="py-spinner" aria-hidden="true" />Running the tests…</p>}
      {res && <TestResults res={res} />}
      {!mock && (
        <>
          <Hints hints={data.hintsHtml} />
          <Solution data={data} solved={false} attempted={attempted} />
        </>
      )}
    </>
  );
}

function FillKind({ data, mock, onPass, onResult }: { data: ExerciseData; mock?: boolean; onPass: () => void; onResult?: Props["onResult"] }) {
  const parts = useMemo(() => data.starter.replace(/\s+$/, "").split(BLANK_RE), [data.starter]);
  const [vals, setVals] = useState<string[]>(() => Array(parts.length - 1).fill(""));
  const { res, checking, attempted, check } = useCheck(data, onPass, onResult);
  const prog = useProgram();
  const assembled = parts.map((p, i) => p + (i < vals.length ? vals[i] : "")).join("");
  return (
    <>
      <pre class="pyfill">
        <code>
          {parts.map((p, i) => (
            <>
              <span dangerouslySetInnerHTML={{ __html: highlightPy(p) }} />
              {i < vals.length && (
                <input
                  class="pyfill-blank"
                  aria-label={`Blank ${i + 1}`}
                  value={vals[i]}
                  spellcheck={false}
                  autocomplete="off"
                  autocapitalize="off"
                  style={{ width: `${Math.max(4, vals[i].length + 2)}ch` }}
                  onInput={(e) => {
                    const v = (e.target as HTMLInputElement).value;
                    setVals((old) => old.map((o, k) => (k === i ? v : o)));
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") check(assembled);
                  }}
                />
              )}
            </>
          ))}
        </code>
      </pre>
      <div class="pyex-toolbar py-light">
        <button type="button" class="py-btn py-btn-check" onClick={() => check(assembled)} disabled={checking || vals.some((v) => !v.trim())} onPointerEnter={() => py().warm()}>
          {checking ? "Checking…" : "✓ Check"}
        </button>
        <button type="button" class="py-btn" onClick={() => prog.run(assembled)} disabled={vals.some((v) => !v.trim())}>
          ▶ Run
        </button>
      </div>
      <Console state={prog.state} onSubmit={prog.submit} onStop={prog.stop} />
      {res && <TestResults res={res} />}
      {!mock && (
        <>
          <Hints hints={data.hintsHtml} />
          <Solution data={data} solved={false} attempted={attempted} />
        </>
      )}
    </>
  );
}

function PredictKind({ data, mock, onPass, onResult }: { data: ExerciseData; mock?: boolean; onPass: () => void; onResult?: Props["onResult"] }) {
  const code = data.code ?? "";
  const expected = data.output ?? "";
  const options = useMemo(() => (data.options ? seededShuffle([expected, ...data.options], data.id) : null), [data.id]);
  const [guess, setGuess] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const [verdict, setVerdict] = useState<boolean | null>(null);
  const [stepping, setStepping] = useState(false);
  const decide = (answer: string) => {
    const ok = normOutput(answer) === normOutput(expected);
    setVerdict(ok);
    onResult?.(ok, answer);
    if (ok) onPass();
  };
  return (
    <>
      <pre class="pycode-static">
        <code dangerouslySetInnerHTML={{ __html: highlightPy(code.replace(/\s+$/, "")) }} />
      </pre>
      {options ? (
        <ul class="pypredict-options">
          {options.map((o, i) => {
            const right = normOutput(o) === normOutput(expected);
            const cls = picked == null ? "" : right ? "is-right" : picked === o ? "is-wrong" : "";
            return (
              <li key={i}>
                <button type="button" class={`pypredict-opt ${cls}`} disabled={picked != null} onClick={() => { setPicked(o); decide(o); }}>
                  <span class="pypredict-key">{String.fromCharCode(65 + i)}</span>
                  <pre>{o}</pre>
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <>
          <label class="pyex-section-label" style={{ display: "block" }}>
            What will it print? Type the exact output, one line per line.
            <textarea class="pypredict-answer" rows={Math.min(8, Math.max(2, expected.split("\n").length))} value={guess} spellcheck={false} disabled={verdict === true} onInput={(e) => setGuess((e.target as HTMLTextAreaElement).value)} />
          </label>
          <div class="pyex-toolbar py-light">
            <button type="button" class="py-btn py-btn-check" disabled={!guess.trim() || verdict === true} onClick={() => decide(guess)}>
              ✓ Check my prediction
            </button>
            {verdict === false && !mock && (
              <button type="button" class="py-btn" onClick={() => setVerdict(null)}>
                Try again
              </button>
            )}
          </div>
        </>
      )}
      {verdict != null && (
        <div class={`pyex-banner ${verdict ? "pyex-banner-pass" : "pyex-banner-fail"}`}>
          {verdict ? <b>Correct, that's exactly what Python prints.</b> : <><b>Not quite.</b> {options ? "" : "Compare line by line below, or try again."}</>}
        </div>
      )}
      {verdict != null && !mock && (
        <>
          {!options && verdict === false && (
            <div class="pypredict-compare">
              <div>
                <div class="py-console-bar">Your prediction</div>
                <pre class="py-out">{guess}</pre>
              </div>
              <div>
                <div class="py-console-bar">Python prints</div>
                <pre class="py-out">{expected}</pre>
              </div>
            </div>
          )}
          {(options || verdict) && (
            <div class="py-console" style={{ marginTop: "0.6rem" }}>
              <div class="py-console-bar">Python prints</div>
              <pre class="py-out">{expected}</pre>
            </div>
          )}
          <div class="pyex-toolbar py-light">
            <button type="button" class="py-btn" onClick={() => setStepping((s) => !s)} aria-pressed={stepping}>
              Step through to see why
            </button>
          </div>
          {stepping && <Stepper code={code} onClose={() => setStepping(false)} />}
          {data.explanationHtml && <Html class="pyex-explain prose-card" html={data.explanationHtml} />}
        </>
      )}
      {!mock && verdict == null && <Hints hints={data.hintsHtml} />}
    </>
  );
}

function ParsonsKind({ data, mock, onPass, onResult }: { data: ExerciseData; mock?: boolean; onPass: () => void; onResult?: Props["onResult"] }) {
  type Line = { k: number; text: string };
  const all = useMemo<Line[]>(() => {
    const lines = data.solution.replace(/\s+$/, "").split("\n").filter((l) => l.trim());
    return seededShuffle([...lines, ...data.distractors].map((text, k) => ({ k, text })), data.id);
  }, [data.id]);
  const [prog, setProg] = useState<Line[]>([]);
  const pool = all.filter((l) => !prog.includes(l));
  const { res, checking, attempted, check } = useCheck(data, onPass, onResult);
  const [orderVerdict, setOrderVerdict] = useState<boolean | null>(null);
  const code = prog.map((l) => l.text).join("\n");
  const solLines = data.solution.replace(/\s+$/, "").split("\n").filter((l) => l.trim());

  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= prog.length) return;
    const next = prog.slice();
    [next[i], next[j]] = [next[j], next[i]];
    setProg(next);
  };
  const submit = () => {
    if (data.tests.length) return check(code);
    const ok = code === solLines.join("\n");
    setOrderVerdict(ok);
    onResult?.(ok, code);
    if (ok) onPass();
  };
  return (
    <>
      <div class="pyparsons">
        <div class="pyparsons-col pyparsons-pool">
          <h4>Lines (tap to add)</h4>
          {pool.length === 0 && <div class="pyparsons-empty">All lines used.</div>}
          {pool.map((l) => (
            <div class="pyparsons-line" key={l.k}>
              <button type="button" class="pyparsons-main" onClick={() => setProg([...prog, l])} aria-label={`Add line: ${l.text.trim()}`}>
                <code dangerouslySetInnerHTML={{ __html: highlightPy(l.text) }} />
              </button>
            </div>
          ))}
        </div>
        <div class="pyparsons-col pyparsons-prog">
          <h4>Your program (tap a line to remove it)</h4>
          {prog.length === 0 && <div class="pyparsons-empty">Tap lines on the left in the order they should run.</div>}
          {prog.map((l, i) => (
            <div class="pyparsons-line" key={l.k}>
              <button type="button" class="pyparsons-main" onClick={() => setProg(prog.filter((x) => x !== l))} aria-label={`Remove line: ${l.text.trim()}`}>
                <code dangerouslySetInnerHTML={{ __html: highlightPy(l.text) }} />
              </button>
              <span class="pyparsons-move">
                <button type="button" onClick={() => move(i, -1)} aria-label="Move up">▲</button>
                <button type="button" onClick={() => move(i, 1)} aria-label="Move down">▼</button>
              </span>
            </div>
          ))}
        </div>
      </div>
      <div class="pyex-toolbar py-light">
        <button type="button" class="py-btn py-btn-check" disabled={!prog.length || checking} onClick={submit} onPointerEnter={() => py().warm()}>
          {checking ? "Checking…" : "✓ Check"}
        </button>
        <button type="button" class="py-btn" disabled={!prog.length} onClick={() => { setProg([]); setOrderVerdict(null); }}>
          Start again
        </button>
      </div>
      {res && <TestResults res={res} />}
      {orderVerdict != null && (
        <div class={`pyex-banner ${orderVerdict ? "pyex-banner-pass" : "pyex-banner-fail"}`}>
          {orderVerdict ? <b>That's the right order.</b> : <><b>Not quite.</b> Some lines are out of place (or a distractor slipped in).</>}
        </div>
      )}
      {data.distractors.length > 0 && <p class="py-note" style={{ padding: "0.5rem 0 0" }}>Careful: {data.distractors.length === 1 ? "one line doesn't belong" : `${data.distractors.length} lines don't belong`}.</p>}
      {!mock && (
        <>
          <Hints hints={data.hintsHtml} />
          <Solution data={data} solved={false} attempted={attempted || orderVerdict != null} />
        </>
      )}
    </>
  );
}

// ------------------------------------------------------------------- shell

export default function Exercise({ data, embedded, mock, onResult }: Props) {
  const [solved, setSolved] = useState(false);
  const [justSolved, setJustSolved] = useState(false);
  useEffect(() => {
    if (!mock) setSolved(isSolved(data.subject, data.id));
  }, [data.id]);
  const onPass = () => {
    if (mock) return;
    setSolved(true);
    setJustSolved(true);
    markSolved(data.subject, data.id);
  };
  const Kind = { write: WriteKind, fix: WriteKind, fill: FillKind, predict: PredictKind, parsons: ParsonsKind }[data.kind];
  return (
    <section class="pyex">
      <header class="pyex-head">
        {embedded && <span class="pyex-embed-label">Try it yourself</span>}
        {embedded ? <span style={{ flex: 1 }} /> : <h2 class="pyex-title">{data.title}</h2>}
        <Chips data={data} />
        {solved && !mock && <span class="pyex-solved">✓ Solved</span>}
      </header>
      <div class="pyex-body">
        {!embedded && <Html class="pyex-prompt prose-card" html={data.promptHtml} />}
        {embedded && (
          <>
            <p class="py-note" style={{ padding: "0 0 0.6rem" }}>
              {data.kind === "predict"
                ? "Work out the output, type it in, then run the code to check."
                : "Write your answer and press Check to run it against tests."}{" "}
              <a href={data.href}>Open on its own page</a>.
            </p>
            <details class="pyex-embed-task">
              <summary>Exactly what the checker expects</summary>
              <Html class="pyex-prompt prose-card" html={data.promptHtml} />
            </details>
          </>
        )}
        <Kind data={data} mock={mock} onPass={onPass} onResult={onResult} />
        {justSolved && data.kind !== "predict" && data.explanationHtml && (
          <>
            <div class="pyex-section-label">Why it works</div>
            <Html class="pyex-explain prose-card" html={data.explanationHtml} />
          </>
        )}
      </div>
    </section>
  );
}
