// Web worker that owns the Python interpreter (Pyodide). Running Python off the
// main thread keeps the page responsive, and an infinite loop can be stopped by
// terminating the worker (see runtime.ts).
import harnessSource from "./harness.py?raw";

const VERSION = "0.29.3";
// Extra packages (numpy, matplotlib, pandas...) come from the Pyodide CDN the
// first time a program imports them; the core runtime is served by the site.
const PACKAGE_CDN = `https://cdn.jsdelivr.net/pyodide/v${VERSION}/full/`;

type Op = "run" | "trace" | "test";
interface Job {
  id: number;
  op: Op;
  req: { code: string; [k: string]: unknown };
}

let pyodide: any = null;
let harness: any = null;

const ready = (async () => {
  const url = new URL("/pyodide/pyodide.mjs", self.location.origin).href;
  const mod = await import(/* @vite-ignore */ url);
  pyodide = await mod.loadPyodide({
    indexURL: new URL("/pyodide/", self.location.origin).href,
    packageBaseUrl: PACKAGE_CDN,
    env: { MPLBACKEND: "Agg", HOME: "/home/pyodide" },
  });
  pyodide.FS.writeFile("/home/pyodide/idc_harness.py", harnessSource);
  pyodide.runPython(`
import sys, warnings
sys.path.insert(0, "/home/pyodide")
warnings.filterwarnings("ignore", message=".*non-interactive.*")
import idc_harness
`);
  harness = pyodide.pyimport("idc_harness");
  self.postMessage({ type: "ready" });
})().catch((e) => {
  self.postMessage({ type: "fatal", message: String(e?.message ?? e) });
  throw e;
});

// Batch output so a tight print loop doesn't flood the main thread.
function makeSink(id: number) {
  let buf = "";
  let last = 0;
  const flush = () => {
    if (buf) self.postMessage({ type: "out", id, text: buf });
    buf = "";
    last = Date.now();
  };
  return {
    write: (s: string) => {
      buf += s;
      if (Date.now() - last > 60) flush();
    },
    flush,
  };
}

const BUILTIN_PKGS = new Set(["numpy", "matplotlib", "pandas", "scipy", "sklearn", "scikit-learn", "sympy", "statsmodels", "seaborn", "pyyaml"]);

async function loadPackages(id: number, code: string) {
  // Only fetch packages Pyodide knows about; a student's own module (e.g.
  // `import patient`) must not trigger a network lookup.
  const imports: string[] = pyodide.pyodide_py.code.find_imports(code).toJs();
  const wanted = imports.filter((m) => BUILTIN_PKGS.has(m));
  if (wanted.length === 0) return;
  self.postMessage({ type: "status", id, text: `Loading ${wanted.join(", ")} (first time only)…` });
  await pyodide.loadPackagesFromImports(code, { messageCallback: () => {}, errorCallback: () => {} });
}

self.onmessage = async (event: MessageEvent<Job>) => {
  const { id, op, req } = event.data;
  try {
    await ready;
    await loadPackages(id, [req.code, (req.prelude as string) ?? ""].join("\n"));
    const json = JSON.stringify(req);
    let out: string;
    if (op === "run") {
      const sink = makeSink(id);
      out = harness.run(json, sink.write);
      sink.flush();
    } else if (op === "trace") {
      out = harness.trace(json);
    } else {
      out = harness.run_tests(json);
    }
    self.postMessage({ type: "done", id, result: JSON.parse(out) });
  } catch (e: any) {
    self.postMessage({
      type: "done",
      id,
      result: {
        ok: false,
        stdout: "",
        error: { type: "InternalError", message: String(e?.message ?? e), text: String(e?.message ?? e), line: null },
      },
    });
  }
};
