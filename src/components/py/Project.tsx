// A guided project: one program built over several stages. The editor holds
// the whole program; "Check stage" runs this stage's tests plus every earlier
// stage's, so later work can't quietly break earlier features. Progress and
// code are saved on this device.
import { useEffect, useRef, useState } from "preact/hooks";
import Editor from "./Editor";
import Console, { useProgram } from "./Console";
import Stepper from "./Stepper";
import { TestResults } from "./Exercise";
import { py, type TestResult } from "../../lib/pyrun/runtime";
import { highlightPy } from "../../lib/pyrun/highlight";
import { loadProject, markSolved, saveProject, type ProjectData } from "../../lib/pyrun/practice";

function Html({ html, class: cls }: { html: string; class?: string }) {
  return <div class={cls} dangerouslySetInnerHTML={{ __html: html }} />;
}

export default function Project({ data }: { data: ProjectData }) {
  const total = data.stages.length;
  const [code, setCode] = useState(data.starter);
  const [done, setDone] = useState(0); // stages passed
  const [view, setView] = useState(0); // stage shown
  const [resetKey, setResetKey] = useState(0);
  const [res, setRes] = useState<TestResult | null>(null);
  const [checking, setChecking] = useState(false);
  const [hints, setHints] = useState(0);
  const [showSol, setShowSol] = useState(false);
  const [stepping, setStepping] = useState(false);
  const prog = useProgram();
  const saveTimer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    const st = loadProject(data.id);
    if (st) {
      setCode(st.code);
      setDone(Math.min(st.stage, total));
      setView(Math.min(st.stage, total - 1));
      setResetKey((k) => k + 1);
    }
  }, []);

  const persist = (c: string, d: number) => {
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => saveProject(data.id, c === data.starter && d === 0 ? null : { code: c, stage: d }), 300);
  };
  const onChange = (v: string) => {
    setCode(v);
    persist(v, done);
  };
  const goTo = (i: number) => {
    setView(i);
    setRes(null);
    setHints(0);
    setShowSol(false);
  };

  const stage = data.stages[view];
  const check = async () => {
    setChecking(true);
    setRes(null);
    // This stage's tests first, then the earlier ones (named so it's clear which feature broke).
    const tests = [
      ...stage.tests,
      ...data.stages.slice(0, view).flatMap((s, i) =>
        s.tests.map((t, k) => ({ ...t, name: `Stage ${i + 1}: ${t.name ?? t.call ?? `test ${k + 1}`}` })),
      ),
    ];
    const r = await py().test({ code, tests, setup: data.setup });
    setChecking(false);
    setRes(r);
    if (r.ok && view + 1 > done) {
      const d = view + 1;
      setDone(d);
      persist(code, d);
      if (d === total) markSolved(data.subject, `project:${data.id}`);
    }
  };
  const loadSolution = () => {
    if (!confirm("Replace your code with the model program for this stage? Your current code will be lost.")) return;
    setCode(stage.solution);
    setResetKey((k) => k + 1);
    persist(stage.solution, done);
    setRes(null);
  };
  const restart = () => {
    if (!confirm("Start the project again from the beginning? Your code and progress will be cleared.")) return;
    setCode(data.starter);
    setDone(0);
    setResetKey((k) => k + 1);
    saveProject(data.id, null);
    goTo(0);
    prog.clear();
  };

  const passedThis = done > view;
  return (
    <section class="pyproj">
      <ol class="pyproj-stages" aria-label="Stages">
        {data.stages.map((s, i) => {
          const state = i < done ? "done" : i === done ? "next" : "locked";
          return (
            <li key={i}>
              <button
                type="button"
                class={`pyproj-stage pyproj-stage-${state}${i === view ? " is-current" : ""}`}
                disabled={i > done}
                aria-current={i === view ? "step" : undefined}
                onClick={() => goTo(i)}
              >
                <span class="pyproj-stage-n">{i < done ? "✓" : i + 1}</span>
                <span class="pyproj-stage-title">{s.title}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <div class="pyproj-task">
        <div class="pyex-section-label">
          Stage {view + 1} of {total}: {stage.title}
        </div>
        <Html class="prose-card" html={stage.taskHtml} />
      </div>

      <div class="py-editor-wrap">
        <Editor value={code} onChange={onChange} onRun={check} resetKey={resetKey} errorLine={res?.syntax?.line ?? prog.state.error?.line ?? null} minLines={14} />
      </div>
      <div class="pyex-toolbar py-light">
        <button type="button" class="py-btn py-btn-check" onClick={check} disabled={checking} onPointerEnter={() => py().warm()}>
          {checking ? "Checking…" : `✓ Check stage ${view + 1}`}
        </button>
        <button type="button" class="py-btn" onClick={() => { setRes(null); prog.run(code, data.setup); }} onPointerEnter={() => py().warm()}>
          ▶ Run
        </button>
        <button type="button" class="py-btn" onClick={() => setStepping((s) => !s)} aria-pressed={stepping}>
          Step through
        </button>
        <span class="py-spacer" />
        <button type="button" class="py-btn" onClick={restart} disabled={code === data.starter && done === 0}>
          Start again
        </button>
      </div>
      {data.setup && (
        <p class="py-note">This project's data file is created fresh before every check. Run uses it too.</p>
      )}
      <Console state={prog.state} onSubmit={prog.submit} onStop={prog.stop} />
      {stepping && <Stepper key={code} code={code} onClose={() => setStepping(false)} />}
      {checking && <p class="py-loading"><span class="py-spinner" aria-hidden="true" />Running the tests…</p>}
      {res && <TestResults res={res} />}

      {res?.ok && (
        <div class="pyproj-next">
          {view + 1 < total ? (
            <button type="button" class="py-btn py-btn-check" onClick={() => goTo(view + 1)}>
              On to stage {view + 2}: {data.stages[view + 1].title} →
            </button>
          ) : (
            <p>
              <b>Project finished.</b> You've written a complete program. Try one of the ideas below to make it your own.
            </p>
          )}
        </div>
      )}

      {hints > 0 && (
        <div class="pyex-hints">
          {stage.hintsHtml.slice(0, hints).map((h, i) => (
            <div class="pyex-hint" key={i}>
              <b>Hint {i + 1}.</b> <span dangerouslySetInnerHTML={{ __html: h }} />
            </div>
          ))}
        </div>
      )}
      <div class="pyex-toolbar">
        {hints < stage.hintsHtml.length && (
          <button type="button" class="py-btn py-light" onClick={() => setHints(hints + 1)}>
            💡 {hints === 0 ? "Get a hint" : "Another hint"} ({stage.hintsHtml.length - hints} left)
          </button>
        )}
        <button type="button" class="py-btn py-light" onClick={() => setShowSol((s) => !s)}>
          {showSol ? "Hide" : "Show"} the program after this stage
        </button>
      </div>
      {showSol && (
        <div>
          <div class="pyex-section-label">{passedThis ? "Model program (yours may differ and still be right)" : "One way to write it"}</div>
          <pre class="pycode-static">
            <code dangerouslySetInnerHTML={{ __html: highlightPy(stage.solution.replace(/\s+$/, "")) }} />
          </pre>
          <button type="button" class="py-btn py-light" onClick={loadSolution}>
            Load it into the editor
          </button>
        </div>
      )}
    </section>
  );
}
