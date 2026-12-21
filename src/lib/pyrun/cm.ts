// CodeMirror setup for the Python boxes (and the SQL ones, which pass their
// own language). Imported lazily (only when a student
// edits code), so pages that are only read never download the editor.
import { EditorState, StateEffect, StateField, type Extension } from "@codemirror/state";
import {
  EditorView,
  Decoration,
  keymap,
  lineNumbers,
  highlightActiveLine,
  highlightActiveLineGutter,
  drawSelection,
  type DecorationSet,
} from "@codemirror/view";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { python } from "@codemirror/lang-python";
import { HighlightStyle, syntaxHighlighting, indentOnInput, bracketMatching, indentUnit } from "@codemirror/language";
import { closeBrackets, closeBracketsKeymap } from "@codemirror/autocomplete";
import { tags as t } from "@lezer/highlight";

// Matches the site's static code tint (globals.css .codeblock .tok-*).
const tint = HighlightStyle.define([
  { tag: t.comment, color: "#5b9fd8", fontStyle: "italic" },
  { tag: [t.string, t.special(t.string)], color: "#4ed954" },
  { tag: [t.number, t.bool, t.null], color: "#ff628c" },
  { tag: [t.keyword, t.controlKeyword, t.definitionKeyword, t.moduleKeyword, t.operatorKeyword, t.self], color: "#ff9d00" },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: "#ffdd66" },
  { tag: t.definition(t.function(t.variableName)), color: "#ffdd66" },
  { tag: t.className, color: "#ffdd66" },
]);

const theme = EditorView.theme(
  {
    "&": { color: "#e7eef5", backgroundColor: "transparent", fontSize: "0.84rem" },
    ".cm-content": { fontFamily: "var(--font-mono)", padding: "0.85rem 0", caretColor: "#ffdd66", lineHeight: "1.65", fontVariantLigatures: "none" },
    ".cm-scroller": { fontFamily: "var(--font-mono)", overflow: "auto" },
    ".cm-gutters": { backgroundColor: "transparent", color: "#4f7396", border: "none" },
    ".cm-lineNumbers .cm-gutterElement": { padding: "0 0.6rem 0 0.8rem" },
    "&.cm-focused": { outline: "none" },
    "&.cm-focused .cm-cursor": { borderLeftColor: "#ffdd66" },
    ".cm-activeLine": { backgroundColor: "rgba(255,255,255,0.04)" },
    ".cm-activeLineGutter": { backgroundColor: "transparent", color: "#8fb0cc" },
    "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection": { backgroundColor: "rgba(120,170,220,0.3) !important" },
    ".cm-matchingBracket": { backgroundColor: "rgba(255,221,102,0.18)", outline: "none" },
    ".cm-line.cm-err-line": { backgroundColor: "rgba(255, 98, 140, 0.16)" },
  },
  { dark: true },
);

const setErrorLine = StateEffect.define<number | null>();
const errorLine = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(deco, tr) {
    deco = deco.map(tr.changes);
    for (const e of tr.effects) {
      if (e.is(setErrorLine)) {
        if (e.value == null || e.value < 1 || e.value > tr.state.doc.lines) deco = Decoration.none;
        else deco = Decoration.set([Decoration.line({ class: "cm-err-line" }).range(tr.state.doc.line(e.value).from)]);
      }
    }
    if (tr.docChanged) deco = Decoration.none;
    return deco;
  },
  provide: (f) => EditorView.decorations.from(f),
});

export interface EditorHandle {
  view: EditorView;
  getValue(): string;
  setValue(v: string): void;
  markError(line: number | null): void;
  focus(): void;
  destroy(): void;
}

export function createEditor(
  parent: HTMLElement,
  doc: string,
  opts: { onChange?: (v: string) => void; onRun?: () => void; readOnly?: boolean; language?: Extension; label?: string } = {},
): EditorHandle {
  const extensions: Extension[] = [
    lineNumbers(),
    highlightActiveLineGutter(),
    history(),
    drawSelection(),
    indentOnInput(),
    bracketMatching(),
    closeBrackets(),
    highlightActiveLine(),
    indentUnit.of("    "),
    EditorState.tabSize.of(4),
    opts.language ?? python(),
    syntaxHighlighting(tint),
    theme,
    errorLine,
    keymap.of([
      { key: "Mod-Enter", run: () => (opts.onRun?.(), true) },
      { key: "Shift-Enter", run: () => (opts.onRun?.(), true) },
      ...closeBracketsKeymap,
      ...defaultKeymap,
      ...historyKeymap,
      indentWithTab,
    ]),
    EditorView.updateListener.of((u) => {
      if (u.docChanged) opts.onChange?.(u.state.doc.toString());
    }),
    EditorView.contentAttributes.of({ "aria-label": opts.label ?? "Python code editor", autocapitalize: "off", autocorrect: "off", spellcheck: "false" }),
  ];
  if (opts.readOnly) extensions.push(EditorState.readOnly.of(true), EditorView.editable.of(false));
  const view = new EditorView({ state: EditorState.create({ doc, extensions }), parent });
  return {
    view,
    getValue: () => view.state.doc.toString(),
    setValue: (v) => view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: v } }),
    markError: (line) => view.dispatch({ effects: setErrorLine.of(line) }),
    focus: () => view.focus(),
    destroy: () => view.destroy(),
  };
}
