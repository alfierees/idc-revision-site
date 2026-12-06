// Runs every Python practice exercise and guided-project stage through the
// same harness the browser uses (src/lib/pyrun/harness.py), under CPython:
//  - write/fix/fill/parsons: the solution passes all of its tests, and the
//    starter code does not (so "Check" on the untouched starter never passes)
//  - predict: the code prints exactly the stated output
// Skips when python3 isn't installed.
import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import yaml from "js-yaml";

const HARNESS = resolve("src/lib/pyrun/harness.py");
// Exercises may write files (projects with a data file), so run in a temp dir.
const WORKDIR = mkdtempSync(join(tmpdir(), "idc-py-"));
const hasPython = spawnSync("python3", ["--version"]).status === 0;

function frontmatter(path: string): any {
  const src = readFileSync(path, "utf8");
  const m = src.match(/^---\n([\s\S]*?)\n---/);
  if (!m) throw new Error(`no frontmatter in ${path}`);
  return yaml.load(m[1]);
}

function harness(op: "run" | "test", req: object): any {
  const r = spawnSync("python3", ["-I", HARNESS, op], { input: JSON.stringify(req), encoding: "utf8", timeout: 20_000, cwd: WORKDIR });
  if (r.status !== 0) throw new Error(`harness failed: ${r.stderr}`);
  return JSON.parse(r.stdout);
}

const norm = (s: string) => s.replace(/\r\n/g, "\n").split("\n").map((l) => l.replace(/\s+$/, "")).join("\n").replace(/\n+$/, "").replace(/^\n+/, "");

function mdFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? mdFiles(join(dir, d.name)) : d.name.endsWith(".md") ? [join(dir, d.name)] : [],
  );
}

const failing = (res: any) => res.results.filter((r: any) => !r.pass).map((r: any) => ({ name: r.name, got: r.got, expected: r.expected, error: r.error?.text, detail: r.detail, out: r.stdout }));

describe.skipIf(!hasPython)("practice exercises", () => {
  for (const file of mdFiles("src/content/practice")) {
    const fm = frontmatter(file);
    it(file.replace("src/content/practice/", ""), () => {
      if (fm.kind === "predict") {
        expect(fm.code, "predict needs code").toBeTruthy();
        expect(fm.output, "predict needs output").toBeDefined();
        const res = harness("run", { code: fm.code, interactive: false, seed: 0 });
        const actual = res.error ? `${res.stdout}${res.error.text.split("\n").pop()}` : res.stdout;
        expect(norm(actual)).toBe(norm(String(fm.output)));
        for (const o of fm.options ?? []) expect(norm(String(o))).not.toBe(norm(String(fm.output)));
        return;
      }
      expect(fm.tests?.length ?? 0, "needs tests").toBeGreaterThan(0);
      const solved = harness("test", { code: fm.solution, tests: fm.tests, setup: fm.setup });
      expect(failing(solved), "solution must pass").toEqual([]);
      expect(solved.ok).toBe(true);
      if (fm.kind === "fill") {
        expect(fm.starter).toMatch(/_{3,}/);
        const parts = String(fm.starter).split(/_{3,}/);
        expect(parts.length).toBeGreaterThan(1);
      } else if (fm.kind !== "parsons") {
        const start = harness("test", { code: fm.starter ?? "", tests: fm.tests, setup: fm.setup });
        expect(start.ok, "starter must not already pass").toBe(false);
      }
    });
  }

  for (const file of mdFiles("src/content/practice-projects")) {
    const fm = frontmatter(file);
    fm.stages.forEach((stage: any, i: number) => {
      it(`${file.replace("src/content/practice-projects/", "")} stage ${i + 1}`, () => {
        const res = harness("test", { code: stage.solution, tests: stage.tests, setup: fm.setup });
        expect(failing(res), "stage solution must pass").toEqual([]);
        expect(res.ok).toBe(true);
        // Later stages' solutions must still pass the earlier stages' tests.
        for (let j = 0; j < i; j++) {
          const back = harness("test", { code: stage.solution, tests: fm.stages[j].tests, setup: fm.setup });
          expect(failing(back), `stage ${i + 1} solution vs stage ${j + 1} tests`).toEqual([]);
        }
        if (i === 0) {
          const start = harness("test", { code: fm.starter ?? "", tests: stage.tests, setup: fm.setup });
          expect(start.ok, "starter must not already pass").toBe(false);
        }
      });
    });
  }
});
