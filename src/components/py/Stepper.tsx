import { useEffect, useMemo, useState } from "preact/hooks";
import { py, type TraceResult, type TraceStep } from "../../lib/pyrun/runtime";
import { ErrorBlock, type PreludeFinder } from "./Console";
import { highlightPy } from "../../lib/pyrun/highlight";

interface Props {
  code: string;
  stdin?: string[];
  findPrelude?: PreludeFinder;
  onClose?: () => void;
}

// Step-through view: runs the program once with a line tracer, then lets the
// student walk the recorded steps forwards and backwards, seeing which line
// runs next, every variable's value, and the output so far.
//
// Two ways to step when the code has a loop:
//   * "Loop pass" (the default): one step per pass through a loop, with a list
//     of what each line in that pass did, worked with the real values.
//   * "Line": one step per line, as Python runs it.
type Mode = "pass" | "line";
interface View {
  first: number;
  last: number;
}
interface WorkedLine {
  line: number | null;
  stages: string[];
  note?: string;
}
export default function Stepper({ code, stdin = [], findPrelude, onClose }: Props) {
  const [res, setRes] = useState<TraceResult | null>(null);
  const [loading, setLoading] = useState<string>("Tracing…");
  const [position, setPosition] = useState(0);
  const [mode, setMode] = useState<Mode>("pass");
  const [inputs, setInputs] = useState<string>(stdin.join("\n"));
  const needsInput = /\binput\s*\(/.test(code);

  const go = async (lines: string[]) => {
    setRes(null);
    setLoading(py().state === "ready" ? "Tracing…" : "Starting Python…");
    const used: string[] = [];
    let prelude = "";
    for (let attempt = 0; attempt < 8; attempt++) {
      const r = await py().trace({ code, stdin: lines, prelude, seed: 1 }, { onStatus: setLoading });
      const missing = r.error?.type === "NameError" ? r.error.message.match(/name '(\w+)' is not defined/)?.[1] : undefined;
      const extra = missing && findPrelude && !used.includes(missing) ? findPrelude(missing, used) : null;
      if (missing && extra != null) {
        used.push(missing);
        prelude = extra;
        continue;
      }
      setRes(r);
      setPosition(0);
      return;
    }
  };
  useEffect(() => {
    go(stdin);
  }, [code]);

  const steps = res?.steps ?? [];
  const hasLoops = steps.some((s) => s.loop);
  const activeMode: Mode = hasLoops ? mode : "line";
  const views = useMemo<View[]>(() => {
    if (activeMode === "line") return steps.map((_, k) => ({ first: k, last: k }));
    const grouped: View[] = [];
    steps.forEach((s, k) => {
      if (k === 0 || s.group) grouped.push({ first: k, last: k });
      else grouped[grouped.length - 1].last = k;
    });
    return grouped;
  }, [steps, activeMode]);
  const viewIndex = Math.max(0, views.findIndex((v) => v.first <= position && position <= v.last));
  const view: View | undefined = views[viewIndex];
  const lastView = views.length - 1;
  const goToView = (k: number) => {
    const target = views[Math.min(Math.max(k, 0), lastView)];
    if (target) setPosition(target.first);
  };

  // Line mode shows the state just before the highlighted line runs. Pass mode
  // shows the state after the whole pass, compared with the state before it.
  const step: TraceStep | undefined = !view ? undefined : activeMode === "line" ? steps[view.first] : (steps[view.last + 1] ?? steps[view.last]);
  const prev: TraceStep | undefined = !view ? undefined : activeMode === "line" ? steps[view.first - 1] : steps[view.first];
  const firstStep: TraceStep | undefined = view ? steps[view.first] : undefined;
  const lines = useMemo(() => code.replace(/\s+$/, "").split("\n"), [code]);
  const hl = useMemo(() => highlightPy(code.replace(/\s+$/, "")).split("\n"), [code]);
  const ranLines = new Set<number>();
  if (view && activeMode === "pass") {
    for (let k = view.first; k <= view.last; k++) {
      const s = steps[k];
      if (s.event === "line" && s.line != null) ranLines.add(s.line);
    }
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, .cm-editor")) return;
      if (!t.closest(".py-stepper") && document.activeElement !== document.body) return;
      if (e.key === "ArrowRight") goToView(viewIndex + 1);
      if (e.key === "ArrowLeft") goToView(viewIndex - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [views, viewIndex]);

  const changed = (frameIdx: number, name: string, value: string) => {
    if (!prev) return false;
    const pf = prev.frames[frameIdx];
    if (!pf) return true;
    const pv = pf.vars.find((v) => v.name === name);
    return !pv || pv.value !== value;
  };

  const out = res ? res.stdout.slice(0, step?.out ?? 0) : "";
  const printedBy = (k: number) => (res ? res.stdout.slice(steps[k].out, steps[k + 1]?.out ?? steps[k].out).replace(/\n$/, "") : "");
  const workedLine = (k: number, showPlainLines: boolean): WorkedLine | null => {
    const s = steps[k];
    if (s.event === "return") {
      const name = s.frames[s.frames.length - 1]?.name;
      return s.ret !== undefined ? { line: null, stages: [], note: `${name} returns ${s.ret}` } : null;
    }
    if (s.event !== "line" || s.line == null) return null;
    const printed = printedBy(k);
    const printNote = printed ? `prints ${printed.length > 60 ? printed.slice(0, 59) + "…" : printed}` : undefined;
    if (s.explain) {
      const note = [s.explain.note, printNote].filter(Boolean).join("; ");
      return { line: s.line, stages: s.explain.stages ?? [], note: note || undefined };
    }
    if (!showPlainLines && !printNote) return null;
    return { line: s.line, stages: [(lines[s.line - 1] ?? "").trim()], note: printNote };
  };
  const worked: WorkedLine[] = [];
  if (view && firstStep?.event !== "end") {
    if (activeMode === "line") {
      const w = workedLine(view.first, false);
      if (w && (w.stages.length > 1 || w.note) && firstStep?.event === "line") worked.push(w);
    } else {
      for (let k = view.first; k <= view.last; k++) {
        const w = workedLine(k, true);
        if (w) worked.push(w);
      }
    }
  }
  const caption = !firstStep
    ? ""
    : firstStep.event === "end"
      ? "Finished. These are the final values."
      : activeMode === "line"
        ? firstStep.event === "return"
          ? `${firstStep.frames[firstStep.frames.length - 1]?.name} returns ${firstStep.ret}`
          : `Line ${firstStep.line} runs next`
        : firstStep.loop === "pass"
          ? `Pass ${firstStep.pass} through the loop on line ${firstStep.line}`
          : firstStep.loop === "exit"
            ? `The loop on line ${firstStep.line} ends`
            : `Line ${firstStep.line}`;

  return (
    <div class="py-stepper" tabIndex={-1}>
      <div class="py-stepper-bar">
        <span>Step through</span>
        {onClose && (
          <button type="button" class="py-link" onClick={onClose}>
            Close
          </button>
        )}
      </div>
      {needsInput && (
        <div class="py-stepper-inputs">
          <label>
            Inputs for <code>input()</code>, one per line:
            <textarea rows={2} value={inputs} onInput={(e) => setInputs((e.target as HTMLTextAreaElement).value)} />
          </label>
          <button type="button" class="py-btn py-btn-small" onClick={() => go(inputs.split("\n").filter((l, k, a) => l !== "" || k < a.length - 1))}>
            Re-trace
          </button>
        </div>
      )}
      {!res && <p class="py-loading"><span class="py-spinner" aria-hidden="true" />{loading}</p>}
      {res && res.error && steps.length <= 1 && <ErrorBlock error={res.error} />}
      {res && steps.length > 0 && (
        <>
          <div class="py-stepper-controls">
            <button type="button" class="py-btn py-btn-small" onClick={() => goToView(0)} disabled={viewIndex === 0} aria-label="First step">⏮</button>
            <button type="button" class="py-btn py-btn-small" onClick={() => goToView(viewIndex - 1)} disabled={viewIndex === 0}>◀ Back</button>
            <button type="button" class="py-btn py-btn-small py-btn-primary" onClick={() => goToView(viewIndex + 1)} disabled={viewIndex === lastView}>Next ▶</button>
            <button type="button" class="py-btn py-btn-small" onClick={() => goToView(lastView)} disabled={viewIndex === lastView} aria-label="Last step">⏭</button>
            {hasLoops && (
              <div class="py-step-mode" role="group" aria-label="Step by">
                <span>Step by</span>
                <button type="button" aria-pressed={activeMode === "pass"} onClick={() => setMode("pass")}>Loop pass</button>
                <button type="button" aria-pressed={activeMode === "line"} onClick={() => setMode("line")}>Line</button>
              </div>
            )}
            <span class="py-step-count">Step {viewIndex + 1} of {views.length}</span>
          </div>
          <input class="py-step-slider" type="range" min={0} max={lastView} value={viewIndex} onInput={(e) => goToView(Number((e.target as HTMLInputElement).value))} aria-label="Step" />
          <p class="py-step-caption">{caption}</p>
          {worked.length > 0 && (
            <ol class={`py-worked${activeMode === "line" ? " py-worked-single" : ""}`} aria-label="What Python works out">
              {worked.map((w, k) => (
                <li key={k}>
                  {activeMode === "pass" && <span class="py-worked-line">{w.line != null ? `Line ${w.line}` : ""}</span>}
                  <span class="py-worked-body">
                    {w.stages.flatMap((stage, si) => [
                      si > 0 ? <span key={`arrow-${si}`} class="py-worked-arrow" aria-label="becomes">→</span> : null,
                      <code key={`stage-${si}`}>{stage}</code>,
                    ])}
                    {w.note && <span class="py-worked-note">{w.stages.length > 0 ? `, ${w.note}` : w.note}</span>}
                  </span>
                </li>
              ))}
            </ol>
          )}
          <div class="py-stepper-grid">
            <div class="py-stepper-code">
              {lines.map((_, n) => {
                const ln = n + 1;
                const passMode = activeMode === "pass";
                const cur = passMode ? ranLines.has(ln) : step?.line === ln;
                const was = !passMode && !cur && prev?.line === ln && step?.event !== "end";
                return (
                  <div class={`py-sline${cur ? " py-sline-cur" : ""}${was ? " py-sline-prev" : ""}`} key={n}>
                    <span class="py-sline-mark" aria-hidden="true">{cur ? (passMode ? "•" : "➜") : was ? "·" : ""}</span>
                    <span class="py-sline-no">{ln}</span>
                    <code dangerouslySetInnerHTML={{ __html: hl[n] || " " }} />
                  </div>
                );
              })}
            </div>
            <div class="py-stepper-state">
              {step?.frames.map((f, fi) => (
                <div class="py-frame" key={fi}>
                  <div class="py-frame-name">{f.name === "Global" ? "Variables" : `Inside ${f.name}`}</div>
                  {f.vars.length === 0 ? (
                    <p class="py-frame-empty">(none yet)</p>
                  ) : (
                    <table>
                      <tbody>
                        {f.vars.map((v) => (
                          <tr key={v.name} class={changed(fi, v.name, v.value) && (activeMode === "pass" || viewIndex > 0) ? "py-var-changed" : ""}>
                            <th>{v.name}</th>
                            <td>
                              <code>{v.value}</code>
                              <span class="py-var-type">{v.type}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              ))}
              <div class="py-frame">
                <div class="py-frame-name">Output so far</div>
                <pre class="py-out py-out-mini">{out || " "}</pre>
              </div>
            </div>
          </div>
          {res.limit && <p class="py-note">Showing the first {steps.length - 1} steps only.</p>}
          {res.error && viewIndex === lastView && <ErrorBlock error={res.error} />}
        </>
      )}
    </div>
  );
}
