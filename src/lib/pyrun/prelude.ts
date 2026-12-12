// Examples often build on earlier ones on the same page (`plate` defined in
// one box, filtered in the next). When a run fails with NameError, the code
// cell asks for the earlier examples that define the missing names and runs
// them silently first. Pure functions, shared by mount.ts and the tests.

/** Does `code` define `name` at the top level (assignment, def, class, import, for)? */
export function defines(code: string, name: string): boolean {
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

/** From the runnable examples earlier on the page (in page order), the code
 * that defines `name` plus every name already pulled in, joined in page
 * order; null when no earlier example defines `name`. */
export function preludeFor(earlier: string[], name: string, already: string[]): string | null {
  const pick = new Set<number>();
  for (const wanted of [...already, name]) {
    for (let k = earlier.length - 1; k >= 0; k--) {
      if (defines(earlier[k], wanted)) {
        pick.add(k);
        break;
      }
    }
  }
  if (!pick.size || ![...pick].some((k) => defines(earlier[k], name))) return null;
  return [...pick].sort((a, b) => a - b).map((k) => earlier[k]).join("\n\n");
}

const NAME_ERROR_RE = /name '(\w+)' is not defined/;

/** After a run, the name to look up among the earlier examples, or undefined
 * to stop and show the result. Normally the name the example itself was
 * missing. When that name was already pulled in but the earlier example that
 * defines it couldn't run because it needs something further up the page
 * (`preludeMissing`, reported by the harness), that name instead, so chains
 * like split -> clean -> load data resolve one link per run. */
export function nextMissing(
  result: { error?: { type: string; message: string }; preludeMissing?: string },
  used: string[],
): string | undefined {
  const own = result.error?.type === "NameError" ? result.error.message.match(NAME_ERROR_RE)?.[1] : undefined;
  if (!own) return undefined;
  if (!used.includes(own)) return own;
  const further = result.preludeMissing;
  return further && !used.includes(further) ? further : undefined;
}

const DATA_FILE_RE = /\bread_(?:csv|excel|json|parquet|table)\(\s*(?:os\.path\.join\([^)]*?,\s*)?["']([^"']+)["']/g;
const UNAVAILABLE_MODULES = ["tensorflow", "keras", "torch", "gradio", "kagglehub", "nltk"];

/** Why an example can't run in the browser, in one line, or null if nothing
 * obvious stops it (it may still just build on code that can't run). */
export function staticReason(code: string): string | null {
  const files = [...new Set([...code.matchAll(DATA_FILE_RE)].map((m) => m[1]))];
  if (files.length) {
    const named = files.map((f) => `\`${f}\``).join(", ");
    return `Read-only: this example loads ${named}, ${files.length === 1 ? "a data file" : "data files"} from the course that ${files.length === 1 ? "isn't" : "aren't"} on this site, so it can't run here.`;
  }
  const modules = UNAVAILABLE_MODULES.filter((m) => new RegExp(`^\\s*(?:import|from)\\s+${m}\\b`, "m").test(code));
  if (modules.length) {
    const named = modules.map((m) => `\`${m}\``).join(", ");
    return `Read-only: this example uses ${named}, which doesn't run in the browser.`;
  }
  return null;
}
