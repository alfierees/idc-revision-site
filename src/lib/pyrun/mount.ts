// Turns the static Python examples on a page into runnable CodeCells, and
// mounts ```pyexercise blocks as test-checked exercises. Runs on pages of the
// courses listed in PY_SUBJECTS (see PyRunner.astro). Problem-set and
// past-paper solutions are added to the DOM only when opened, so a
// MutationObserver picks those up too.
import { h, render } from "preact";
import CodeCell from "../../components/py/CodeCell";
import type { PreludeFinder } from "../../components/py/Console";

const PY_LANGS = new Set(["python", "py", "python3"]);
const cells: { el: Element; code: string }[] = [];

function defines(code: string, name: string): boolean {
  const n = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(
    [
      `^\\s*(?:async\\s+)?def\\s+${n}\\s*\\(`,
      `^\\s*class\\s+${n}\\b`,
      `^${n}\\s*(?:,[^=\\n]*)?=(?!=)`,
      `^(?:\\w+\\s*,\\s*)+${n}\\s*=(?!=)`,
      `^\\s*import\\s+(?:[\\w.]+\\s*,\\s*)*${n}\\b`,
      `^\\s*import\\s+[\\w.]+\\s+as\\s+${n}\\b`,
      `^\\s*from\\s+[\\w.]+\\s+import\\s+.*\\b${n}\\b`,
      `^for\\s+(?:\\w+\\s*,\\s*)*${n}\\b`,
    ].join("|"),
    "m",
  );
  return re.test(code);
}

/** For the cell at `el`: earlier cells (in page order) that define the names. */
function preludeFinder(el: Element): PreludeFinder {
  return (name, already) => {
    const before = cells.filter((c) => c.el !== el && c.el.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING);
    const pick = new Set<number>();
    for (const n of [...already, name]) {
      for (let k = before.length - 1; k >= 0; k--) {
        if (defines(before[k].code, n)) {
          pick.add(k);
          break;
        }
      }
    }
    if (!pick.size || ![...pick].some((k) => defines(before[k].code, name))) return null;
    return [...pick].sort((a, b) => a - b).map((k) => before[k].code).join("\n\n");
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

function mountCells(root: ParentNode) {
  const blocks = Array.from(root.querySelectorAll(".codeblock:not(.pycell-box)")).filter((b) => PY_LANGS.has(langOf(b)));
  for (const block of blocks) {
    if (!block.isConnected || block.closest(".pycell") || inMcqPrompt(block)) continue;
    const codeEl = block.querySelector("pre > code");
    if (!codeEl) continue;
    const code = (codeEl.textContent ?? "").replace(/\n$/, "");
    const host = document.createElement("div");
    host.className = "pycell-host";
    block.replaceWith(host);
    cells.push({ el: host, code });
    render(h(CodeCell, { code, html: codeEl.innerHTML, lang: langOf(block), findPrelude: preludeFinder(host) }), host);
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
  document.documentElement.dataset.pySubject = subject;
  const scan = (root: ParentNode) => {
    mountExercises(root);
    mountCells(root);
  };
  scan(document);
  new MutationObserver((mutations) => {
    for (const m of mutations)
      for (const node of m.addedNodes)
        if (node instanceof Element && (node.matches(".codeblock, code.language-pyexercise") || node.querySelector(".codeblock, code.language-pyexercise")))
          scan(node.parentElement ?? document);
  }).observe(document.body, { childList: true, subtree: true });
}
