import { useEffect, useRef, useState } from "preact/hooks";
import Editor from "../py/Editor";
import type { StatementResult } from "../../lib/sqlrun/engine";
import { formatCell, rowCountText } from "../../lib/sqlrun/format";
import { runQuery, sqlLoaded, warmSql, type RunResult } from "../../lib/sqlrun/runtime";

interface Props {
  code: string;
  /** The page's own server-rendered, syntax-tinted <pre> (shown until the student edits). */
  staticCode: HTMLElement;
}

type CellState = { status: "idle" } | { status: "running"; firstLoad: boolean } | RunResult;

// A lecture SQL example, made runnable: Run, Edit, Reset. Replaces the static
// .codeblock in place and keeps its look; results appear underneath.
export default function SqlCell({ code, staticCode }: Props) {
  const [editing, setEditing] = useState(false);
  const [src, setSrc] = useState(code);
  const [resetKey, setResetKey] = useState(0);
  const [state, setState] = useState<CellState>({ status: "idle" });
  const running = state.status === "running";
  const changed = src !== code;

  const run = async () => {
    if (running) return;
    setState({ status: "running", firstLoad: !sqlLoaded() });
    setState(await runQuery(src));
  };

  return (
    <div class="pycell sqlcell">
      <div class="codeblock pycell-box">
        <div class="code-bar">
          <span class="lang">sql{changed ? " · edited" : ""}</span>
          <div class="py-actions">
            <button type="button" class="py-btn py-btn-run" onClick={run} onPointerEnter={warmSql} onFocus={warmSql} aria-disabled={running} title="Run (Ctrl/⌘ + Enter while editing)">
              ▶ Run
            </button>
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
                  setResetKey((key) => key + 1);
                }}
              >
                Reset
              </button>
            )}
          </div>
        </div>
        {editing ? (
          <Editor value={src} onChange={setSrc} onRun={run} autoFocus resetKey={resetKey} language="sql" minLines={Math.min(code.split("\n").length, 12)} />
        ) : (
          <StaticCode pre={staticCode} />
        )}
      </div>
      {state.status !== "idle" && <Results state={state} />}
      <p class="sr-only" aria-live="polite">
        {announcement(state)}
      </p>
    </div>
  );
}

/** A short line for screen readers after each run (the table itself isn't read out). */
function announcement(state: CellState): string {
  if (state.status === "idle") return "";
  if (state.status === "running") return "Running";
  if (state.status === "timeout") return "Stopped: the query ran for more than 15 seconds";
  if (state.status === "interrupted") return "Stopped because another query on this page ran too long";
  if (state.status === "load-error") return `Couldn't start SQLite: ${state.message}`;
  const parts = state.outcome.results.map((result) => (result.kind === "rows" ? rowCountText(result.rows.length, result.total) : "done"));
  if (state.outcome.error) parts.push(`error: ${state.outcome.error.message}`);
  return `Result: ${parts.join("; ")}`;
}

/** Shows the page's original <pre> node (moved in, not re-rendered). */
function StaticCode({ pre }: { pre: HTMLElement }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    host.current?.appendChild(pre);
  }, [pre]);
  return <div ref={host} />;
}

function Results({ state }: { state: Exclude<CellState, { status: "idle" }> }) {
  return (
    <div class="py-console sql-results">
      <div class="py-console-bar">
        <span>Result</span>
        <span class="sql-engine">SQLite · Sakila</span>
      </div>
      {state.status === "running" && (
        <p class="py-loading">
          <span class="py-spinner" aria-hidden="true" />
          {state.firstLoad ? "Loading SQLite and the Sakila database (about 2 MB, once per visit)…" : "Running…"}
        </p>
      )}
      {state.status === "timeout" && <p class="py-stopped">Stopped: the query ran for more than 15 seconds. Try narrowing it with WHERE or LIMIT.</p>}
      {state.status === "load-error" && <p class="py-stopped">Couldn't start SQLite: {state.message}. Check your connection and press Run again.</p>}
      {state.status === "interrupted" && <p class="py-stopped">Stopped because another example's query on this page ran too long. Press Run again.</p>}
      {state.status === "ok" && <Outcome outcome={state.outcome} />}
    </div>
  );
}

function Outcome({ outcome }: { outcome: Extract<RunResult, { status: "ok" }>["outcome"] }) {
  const statementCount = outcome.results.length + (outcome.error ? 1 : 0);
  return (
    <>
      {outcome.results.map((result, index) => (
        <StatementOutput key={index} result={result} label={statementCount > 1 ? `Statement ${index + 1}` : ""} />
      ))}
      {outcome.error && (
        <div class="py-error">
          <p class="py-error-text">
            {statementCount > 1 ? `Statement ${outcome.error.statement}: ` : ""}
            {outcome.error.message}
          </p>
        </div>
      )}
      {statementCount === 0 && <p class="py-empty">Nothing to run: the code is only comments.</p>}
      <p class="sql-footnote">
        Runs in your browser on SQLite with the course's Sakila data, starting from a fresh copy each time. A few MySQL-only functions (e.g. <code>DATEDIFF</code>, <code>YEAR</code>, <code>NOW</code>) don't exist here.
      </p>
    </>
  );
}

function StatementOutput({ result, label }: { result: StatementResult; label: string }) {
  if (result.kind === "done") {
    const what = result.changes ? `${result.changes.toLocaleString("en-US")} row${result.changes === 1 ? "" : "s"} changed` : "done, no rows returned";
    return <p class="py-note sql-done">{label ? `${label}: ${what}` : `✓ ${what}`}</p>;
  }
  // A column is numeric (right-aligned, header too) when every shown value is a number or NULL.
  const numericColumns = result.columns.map((_, index) => result.rows.some((row) => typeof row[index] === "number") && result.rows.every((row) => row[index] === null || typeof row[index] === "number"));
  return (
    <div class="sql-result">
      <p class="sql-rowcount">
        {label && <strong>{label} · </strong>}
        {rowCountText(result.rows.length, result.total)}
      </p>
      {result.total > 0 && (
        <div class="sql-table-wrap" tabIndex={0} role="region" aria-label={label ? `${label} result table` : "Result table"}>
          <table class="sql-table">
            <thead>
              <tr>
                {result.columns.map((column, index) => (
                  <th key={index} scope="col" class={numericColumns[index] ? "sql-num-col" : undefined}>
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {result.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((value, columnIndex) => {
                    const { text, kind } = formatCell(value);
                    return (
                      <td key={columnIndex} class={`sql-${kind}${numericColumns[columnIndex] ? " sql-num-col" : ""}`}>
                        {text}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
