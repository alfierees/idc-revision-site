// Copies the Pyodide runtime (Python compiled to WebAssembly) from
// node_modules into public/pyodide so the site serves it itself. Runs before
// `dev` and `build`. Extra packages (numpy, matplotlib, ...) are not bundled:
// the worker fetches them from the Pyodide CDN the first time code imports them.
import { copyFileSync, existsSync, mkdirSync, statSync } from "node:fs";
import { join } from "node:path";

const src = "node_modules/pyodide";
const dest = "public/pyodide";
const files = ["pyodide.mjs", "pyodide.asm.js", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"];

mkdirSync(dest, { recursive: true });
for (const f of files) {
  const from = join(src, f);
  const to = join(dest, f);
  if (!existsSync(from)) throw new Error(`missing ${from}: run npm install`);
  if (existsSync(to) && statSync(to).size === statSync(from).size) continue;
  copyFileSync(from, to);
}
console.log(`pyodide: ${files.length} files in ${dest}`);
