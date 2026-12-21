import { useState } from "preact/hooks";
import Editor from "./Editor";
import Console, { useProgram, type PreludeFinder } from "./Console";
import Stepper from "./Stepper";
import { py } from "../../lib/pyrun/runtime";

interface Props {
  code: string;
  /** The server-rendered, syntax-tinted code (shown until the student edits). */
  html: string;
  lang: string;
  findPrelude?: PreludeFinder;
  /** Show the last line's value after a run, as a notebook does. */
  notebook?: boolean;
  /** Offer "open in scratchpad" (only courses with a Practice section have one). */
  scratchpad?: boolean;
  /** Told the code whenever the student edits or resets it, so later
   * examples on the page can build on the edited version. */
  onEdit?: (code: string) => void;
}

// A code example in a lecture/paper, made runnable: Run, Step through, Edit,
// Reset. Replaces the static .codeblock in place and keeps its look.
export default function CodeCell({ code, html, lang, findPrelude, notebook = false, scratchpad = true, onEdit }: Props) {
  const [editing, setEditing] = useState(false);
  const [src, setSrcState] = useState(code);
  const setSrc = (next: string) => {
    setSrcState(next);
    onEdit?.(next);
  };
  const [resetKey, setResetKey] = useState(0);
  const [stepping, setStepping] = useState(false);
  const prog = useProgram(findPrelude, { notebook });
  const running = prog.state.status === "running";
  const changed = src !== code;

  const run = () => {
    setStepping(false);
    prog.run(src);
  };

  return (
    <div class="pycell">
      <div class="codeblock pycell-box">
        <div class="code-bar">
          <span class="lang">{lang}{changed ? " · edited" : ""}</span>
          <div class="py-actions">
            <button type="button" class="py-btn py-btn-run" onClick={run} onPointerEnter={() => py().warm()} disabled={running} title="Run (Ctrl/⌘ + Enter while editing)">
              ▶ Run
            </button>
            <button type="button" class="py-btn" onClick={() => setStepping((s) => !s)} onPointerEnter={() => py().warm()} aria-pressed={stepping}>
              Step through
            </button>
            {scratchpad && (
              <button
                type="button"
                class="py-btn"
                title="Open this code in the scratchpad"
                onClick={() => {
                  const subject = document.documentElement.dataset.pySubject;
                  if (!subject) return;
                  try {
                    sessionStorage.setItem("idc-py:scratchpad-handoff", src);
                  } catch {}
                  location.href = `/subjects/${subject}/practice/scratchpad`;
                }}
              >
                ↗ Scratchpad
              </button>
            )}
            {!editing ? (
              <button type="button" class="py-btn" onClick={() => setEditing(true)}>
                Edit
              </button>
            ) : (
              <button
                type="button"
                class="py-btn"
                disabled={!changed}
                onClick={() => {
                  setSrc(code);
                  setResetKey((k) => k + 1);
                }}
              >
                Reset
              </button>
            )}
          </div>
        </div>
        {editing ? (
          <Editor value={src} onChange={setSrc} onRun={run} autoFocus resetKey={resetKey} errorLine={prog.state.error?.line} minLines={Math.min(code.split("\n").length, 12)} />
        ) : (
          <pre>
            <code dangerouslySetInnerHTML={{ __html: html }} />
          </pre>
        )}
      </div>
      <Console state={prog.state} onSubmit={prog.submit} onStop={prog.stop} />
      {stepping && <Stepper key={src} code={src} stdin={prog.inputs()} findPrelude={findPrelude} onClose={() => setStepping(false)} />}
    </div>
  );
}
