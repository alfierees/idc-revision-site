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
export default function Stepper({ code, stdin = [], findPrelude, onClose }: Props) {
  const [res, setRes] = useState<TraceResult | null>(null);
  const [loading, setLoading] = useState<string>("Tracing…");
  const [i, setI] = useState(0);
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
      setI(0);
      return;
    }
  };
  useEffect(() => {
    go(stdin);
  }, [code]);

  const steps = res?.steps ?? [];
  const step: TraceStep | undefined = steps[i];
  const prev: TraceStep | undefined = steps[i - 1];
  const lines = useMemo(() => code.replace(/\s+$/, "").split("\n"), [code]);
  const hl = useMemo(() => highlightPy(code.replace(/\s+$/, "")).split("\n"), [code]);
  const last = steps.length - 1;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, .cm-editor")) return;
      if (!t.closest(".py-stepper") && document.activeElement !== document.body) return;
      if (e.key === "ArrowRight") setI((n) => Math.min(n + 1, last));
      if (e.key === "ArrowLeft") setI((n) => Math.max(n - 1, 0));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [last]);

  const changed = (frameIdx: number, name: string, value: string) => {
    if (!prev) return false;
    const pf = prev.frames[frameIdx];
    if (!pf) return true;
    const pv = pf.vars.find((v) => v.name === name);
    return !pv || pv.value !== value;
  };

  const out = res ? res.stdout.slice(0, step?.out ?? 0) : "";
  const caption = !step
    ? ""
    : step.event === "end"
      ? "Finished. These are the final values."
      : step.event === "return"
        ? `${step.frames[step.frames.length - 1]?.name} returns ${step.ret}`
        : `Line ${step.line} runs next`;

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
            <button type="button" class="py-btn py-btn-small" onClick={() => setI(0)} disabled={i === 0} aria-label="First step">⏮</button>
            <button type="button" class="py-btn py-btn-small" onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0}>◀ Back</button>
            <button type="button" class="py-btn py-btn-small py-btn-primary" onClick={() => setI(Math.min(last, i + 1))} disabled={i === last}>Next ▶</button>
            <button type="button" class="py-btn py-btn-small" onClick={() => setI(last)} disabled={i === last} aria-label="Last step">⏭</button>
            <span class="py-step-count">Step {i + 1} of {steps.length}</span>
          </div>
          <input class="py-step-slider" type="range" min={0} max={last} value={i} onInput={(e) => setI(Number((e.target as HTMLInputElement).value))} aria-label="Step" />
          <p class="py-step-caption">{caption}</p>
          <div class="py-stepper-grid">
            <div class="py-stepper-code">
              {lines.map((_, n) => {
                const ln = n + 1;
                const cur = step?.line === ln;
                const was = !cur && prev?.line === ln && step?.event !== "end";
                return (
                  <div class={`py-sline${cur ? " py-sline-cur" : ""}${was ? " py-sline-prev" : ""}`} key={n}>
                    <span class="py-sline-mark" aria-hidden="true">{cur ? "➜" : was ? "·" : ""}</span>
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
                          <tr key={v.name} class={changed(fi, v.name, v.value) && i > 0 ? "py-var-changed" : ""}>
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
          {res.error && i === last && <ErrorBlock error={res.error} />}
        </>
      )}
    </div>
  );
}
