import { useEffect, useRef, useState } from "preact/hooks";
import type { EditorHandle } from "../../lib/pyrun/cm";

interface Props {
  value: string;
  onChange?: (v: string) => void;
  onRun?: () => void;
  errorLine?: number | null;
  autoFocus?: boolean;
  /** Bumped by the parent to push `value` into the editor (e.g. Reset). */
  resetKey?: number;
  minLines?: number;
}

// CodeMirror, loaded on first use. Until it arrives the code shows as plain
// text, so the box never jumps.
export default function Editor({ value, onChange, onRun, errorLine, autoFocus, resetKey = 0, minLines = 3 }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const ed = useRef<EditorHandle | null>(null);
  const [loaded, setLoaded] = useState(false);
  const cb = useRef({ onChange, onRun });
  cb.current = { onChange, onRun };
  // Latest value, so an editor that finishes loading after a reset (e.g. a
  // restored project) starts with the restored code, not the first render's.
  const latest = useRef(value);
  latest.current = value;

  useEffect(() => {
    let dead = false;
    import("../../lib/pyrun/cm").then(({ createEditor }) => {
      if (dead || !host.current) return;
      ed.current = createEditor(host.current, latest.current, {
        onChange: (v) => cb.current.onChange?.(v),
        onRun: () => cb.current.onRun?.(),
      });
      setLoaded(true);
      if (autoFocus) ed.current.focus();
    });
    return () => {
      dead = true;
      ed.current?.destroy();
      ed.current = null;
    };
  }, []);

  useEffect(() => {
    if (resetKey && ed.current && ed.current.getValue() !== value) ed.current.setValue(value);
  }, [resetKey]);

  useEffect(() => {
    ed.current?.markError(errorLine ?? null);
  }, [errorLine, loaded]);

  return (
    <div class="py-editor" style={{ minHeight: `${minLines * 1.65 * 0.84 + 1.7}rem` }}>
      {!loaded && <pre class="py-editor-fallback">{value}</pre>}
      <div ref={host} />
    </div>
  );
}
