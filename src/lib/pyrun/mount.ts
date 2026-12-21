// Turns the static Python examples on a page into runnable CodeCells, and
// mounts ```pyexercise blocks as test-checked exercises. Runs on pages of the
// courses listed in PY_SUBJECTS (see PyRunner.astro); a course with a
// `runnable` list only gets Run buttons on those examples, and the others
// stay static (with a one-line reason when one is obvious). Problem-set and
// past-paper solutions are added to the DOM only when opened, so a
// MutationObserver picks those up too.
import { h, render } from "preact";
import CodeCell from "../../components/py/CodeCell";
import type { PreludeFinder } from "../../components/py/Console";
import { blockId } from "./block-id";
import { preludeFor, staticReason } from "./prelude";
import { pySettings, type PySubjectSettings } from "./subjects";

const PY_LANGS = new Set(["python", "py", "python3"]);
const cells: { el: Element; code: string }[] = [];

/** For the cell at `el`: earlier cells (in page order) that define the names. */
function preludeFinder(el: Element): PreludeFinder {
  return (name, already) => {
    const earlier = cells.filter((c) => c.el !== el && c.el.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING);
    return preludeFor(earlier.map((c) => c.code), name, already);
  };
}

function langOf(block: Element): string {
  return (block.querySelector(":scope > .code-bar .lang")?.textContent ?? "").trim().toLowerCase();
}

/** Code in a multiple-choice question's prompt stays static: running it
 * would give the answer away. The same code in the working (shown after
 * answering) is runnable. */
function inMcqPrompt(block: Element): boolean {
  const card = block.closest(".question-body")?.parentElement;
  return !!card?.querySelector(':scope > astro-island[component-url*="McQuestion"], :scope > .mc');
}

const escapeHtml = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Leave an example static, saying why: the course's own note for it, or the
 * obvious reason in its code. A setup cell with a stand-in also shows the
 * lines that run in its place, and later examples can pull those in. */
function keepStatic(block: Element, code: string, settings: PySubjectSettings) {
  block.classList.add("py-static");
  const id = blockId(code);
  const standIn = settings.standIns?.[id];
  const reason = standIn?.note ?? settings.notes?.[id] ?? staticReason(code);
  if (!reason) return;
  const note = document.createElement("div");
  note.className = "py-static-note";
  note.innerHTML = `<p>${escapeHtml(reason).replace(/`([^`]+)`/g, "<code>$1</code>")}</p>`;
  if (standIn) {
    const lines = standIn.code.split("\n").length;
    note.innerHTML += `<details class="py-standin"><summary>The ${lines} lines that run in its place</summary><pre><code>${escapeHtml(standIn.code)}</code></pre></details>`;
    cells.push({ el: block, code: standIn.code });
  }
  block.after(note);
}

function mountCells(root: ParentNode, settings: PySubjectSettings) {
  const blocks = Array.from(root.querySelectorAll(".codeblock:not(.pycell-box):not(.py-static)")).filter((b) => PY_LANGS.has(langOf(b)));
  for (const block of blocks) {
    if (!block.isConnected || block.closest(".pycell") || inMcqPrompt(block)) continue;
    const codeEl = block.querySelector("pre > code");
    if (!codeEl) continue;
    const code = (codeEl.textContent ?? "").replace(/\n$/, "");
    if (settings.runnable && !(blockId(code) in settings.runnable)) {
      keepStatic(block, code, settings);
      continue;
    }
    const host = document.createElement("div");
    host.className = "pycell-host";
    block.replaceWith(host);
    const cell = { el: host, code };
    cells.push(cell);
    render(
      h(CodeCell, {
        code,
        html: codeEl.innerHTML,
        lang: langOf(block),
        findPrelude: preludeFinder(host),
        notebook: settings.notebook,
        scratchpad: settings.practice,
        onEdit: settings.liveEdits ? (edited: string) => (cell.code = edited) : undefined,
      }),
      host,
    );
  }
}

async function mountExercises(root: ParentNode) {
  const blocks = Array.from(root.querySelectorAll("code.language-pyexercise"));
  if (!blocks.length) return;
  const { mountExercise } = await import("./mount-exercise");
  for (const code of blocks) {
    if (!code.isConnected) continue;
    const id = (code.textContent ?? "").match(/id:\s*(\S+)/)?.[1];
    const host = document.createElement("div");
    host.className = "pyex-embed";
    (code.closest("pre") ?? code).replaceWith(host);
    if (id) mountExercise(host, id);
  }
}

export function mountPython(subject: string) {
  const settings = pySettings(subject);
  if (!settings) return;
  document.documentElement.dataset.pySubject = subject;
  const scan = (root: ParentNode) => {
    mountExercises(root);
    mountCells(root, settings);
  };
  scan(document);
  new MutationObserver((mutations) => {
    for (const m of mutations)
      for (const node of m.addedNodes)
        if (node instanceof Element && (node.matches(".codeblock, code.language-pyexercise") || node.querySelector(".codeblock, code.language-pyexercise")))
          scan(node.parentElement ?? document);
  }).observe(document.body, { childList: true, subtree: true });
}
