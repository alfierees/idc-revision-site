// Courses that list which Python examples get Run buttons (the `runnable`
// setting in src/lib/pyrun/subjects.ts): every listed example must still be
// in the course's content, and must run cleanly through the same harness the
// browser uses (src/lib/pyrun/harness.py), under CPython, with earlier listed
// examples on the same page pulled in exactly as the code cell does on a
// NameError. Also covers the notebook-style last-line echo and the one-line
// reasons shown under examples that stay static.
// The harness runs skip when python3 (with numpy, pandas, scikit-learn) isn't installed.
import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, existsSync, mkdtempSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { blockId } from "../src/lib/pyrun/block-id";
import { nextMissing, preludeFor, staticReason } from "../src/lib/pyrun/prelude";
import { PY_SUBJECTS, type PySubjectSettings } from "../src/lib/pyrun/subjects";

const HARNESS = resolve("src/lib/pyrun/harness.py");
const WORKDIR = mkdtempSync(join(tmpdir(), "idc-py-blocks-"));
const hasDataPython = spawnSync("python3", ["-c", "import numpy, pandas, sklearn, scipy"]).status === 0;

interface ContentBlock {
  file: string;
  code: string;
}

function mdFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? mdFiles(join(dir, entry.name)) : entry.name.endsWith(".md") ? [join(dir, entry.name)] : [],
  );
}

/** Every ```python block in the course's content, in file order. */
function courseBlocks(subject: string): ContentBlock[] {
  const files = readdirSync("src/content", { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .flatMap((collection) => mdFiles(join("src/content", collection.name, subject)));
  return files.flatMap((file) =>
    [...readFileSync(file, "utf8").matchAll(/^```(?:python|py|python3)[ \t]*\n([\s\S]*?)^```/gm)].map((match) => ({
      file: file.replace("src/content/", ""),
      code: match[1].replace(/\n$/, ""),
    })),
  );
}

function harnessRun(request: object): any {
  const result = spawnSync("python3", ["-I", HARNESS, "run"], { input: JSON.stringify(request), encoding: "utf8", timeout: 60_000, cwd: WORKDIR });
  if (result.status !== 0) throw new Error(`harness failed: ${result.stderr}`);
  return JSON.parse(result.stdout);
}

/** What the Run button does: run, and on NameError pull in the earlier example that defines the name. */
function runLikeCodeCell(code: string, earlier: string[], notebook: boolean) {
  const used: string[] = [];
  let prelude = "";
  for (let attempt = 0; attempt < 8; attempt++) {
    const result = harnessRun({ code, prelude, notebook, interactive: false, seed: 0 });
    const missing = nextMissing(result, used);
    if (missing) {
      const extra = preludeFor(earlier, missing, used);
      if (extra != null) {
        used.push(missing);
        prelude = extra;
        continue;
      }
    }
    return result;
  }
  throw new Error("too many prelude attempts");
}

/** The code the page offers to the example at `index` as earlier examples:
 * runnable examples above it on the same page, and stand-ins for read-only
 * setup cells above it, in page order (as mount.ts registers them). */
function earlierOnPage(blocks: ContentBlock[], index: number, settings: PySubjectSettings): string[] {
  return blocks.slice(0, index).flatMap((other) => {
    if (other.file !== blocks[index].file) return [];
    const id = blockId(other.code);
    if (settings.runnable && id in settings.runnable) return [other.code];
    const standIn = settings.standIns?.[id];
    return standIn ? [standIn.code] : [];
  });
}

for (const [subject, settings] of Object.entries(PY_SUBJECTS)) {
  if (!settings.runnable) continue;
  const listed = settings.runnable;
  const blocks = courseBlocks(subject);

  describe(`${subject}: runnable examples`, () => {
    it("every listed example is still in the course", () => {
      const present = new Set(blocks.map((block) => blockId(block.code)));
      const missing = Object.entries(listed).filter(([id]) => !present.has(id));
      expect(missing, "listed in subjects.ts but no longer in the content (the code changed?)").toEqual([]);
    });

    it("no example that loads a missing data file is listed", () => {
      const wrong = blocks.filter((block) => blockId(block.code) in listed && staticReason(block.code)).map((block) => block.file);
      expect(wrong).toEqual([]);
    });

    it("each stand-in is its setup cell's own lines, in order, with some left out", () => {
      for (const [id, standIn] of Object.entries(settings.standIns ?? {})) {
        const original = blocks.find((block) => blockId(block.code) === id);
        expect(original, `stand-in ${id}: setup cell no longer in the content`).toBeDefined();
        expect(id in listed, `stand-in ${id}: the setup cell itself is listed as runnable`).toBe(false);
        const originalLines = original!.code.split("\n").map((line) => line.trimEnd());
        let from = 0;
        for (const line of standIn.code.split("\n").filter((l) => l.trim())) {
          const at = originalLines.indexOf(line, from);
          expect(at, `stand-in ${id}: "${line}" isn't a line of the original (after line ${from})`).toBeGreaterThanOrEqual(0);
          from = at + 1;
        }
      }
    });

    it("every course note is for a read-only example still in the course", () => {
      const present = new Set(blocks.map((block) => blockId(block.code)));
      for (const id of Object.keys(settings.notes ?? {})) {
        expect(present.has(id), `note ${id}: example no longer in the content`).toBe(true);
        expect(id in listed, `note ${id}: example is runnable`).toBe(false);
      }
    });

    describe.skipIf(!hasDataPython)("each listed example runs cleanly", () => {
      blocks.forEach((block, index) => {
        const id = blockId(block.code);
        if (!(id in listed)) return;
        it(`${block.file} · ${listed[id]}`, () => {
          const result = runLikeCodeCell(block.code, earlierOnPage(blocks, index, settings), settings.notebook);
          expect(result.error?.text, `${block.file}\n${block.code}`).toBeUndefined();
          expect(result.ok).toBe(true);
        }, 180_000);
      });
    });
  });
}

describe.skipIf(!hasDataPython)("intro-data-science: examples print what the lecture says", () => {
  const blocks = courseBlocks("intro-data-science");
  const listed = PY_SUBJECTS["intro-data-science"].runnable!;
  const run = (label: string) => {
    const index = blocks.findIndex((block) => listed[blockId(block.code)] === label);
    const block = blocks[index];
    const earlier = blocks.slice(0, index).filter((other) => other.file === block.file && blockId(other.code) in listed).map((other) => other.code);
    return runLikeCodeCell(block.code, earlier, true).stdout as string;
  };

  it("lecture 7 convolution: feature_map[1, 1] is 665, the slide's worked example", () => {
    expect(run("lecture 7 · edge filter convolution")).toMatch(/\b665\b/);
  });
  it("lecture 7 preprocessing gives the tokens in the comment", () => {
    expect(run("lecture 7 · text preprocessing")).toContain("['terrible', 'service', 'waited', 'minutes', 'menu']");
  });
  it("lecture 8 forward pass: h = [1.1, 0.56], probability about 0.68", () => {
    const out = run("lecture 8 · forward pass by hand");
    expect(out).toContain("1.1");
    expect(out).toContain("0.56");
    expect(out).toMatch(/0\.679/);
  });
});

describe.skipIf(!hasDataPython)("machine-learning: the loan pipeline gives the notebook's numbers", () => {
  const settings = PY_SUBJECTS["machine-learning"];
  const blocks = courseBlocks("machine-learning");
  const run = (label: string, edit?: (code: string) => string) => {
    const index = blocks.findIndex((block) => settings.runnable![blockId(block.code)] === label);
    const earlier = earlierOnPage(blocks, index, settings);
    return runLikeCodeCell(edit ? edit(blocks[index].code) : blocks[index].code, earlier, true);
  };

  it("cell 3: 6,557 rows from 1,200 customers, about 14% default", () => {
    expect(run("loan pipeline · cell 3, load_data()").stdout).toContain("Data: (6557, 9) | default rate: 13.8%");
  }, 180_000);
  it("cell 8: 5,245 training rows and 1,312 test rows", () => {
    expect(run("loan pipeline · cell 8, split").stdout).toContain("train: 5245 | test: 1312");
  }, 180_000);
  it("cell 10 on its own pulls in cells 8, 6, 3 and the setup, and scores about 98-99%", () => {
    const result = run("loan pipeline · cell 10, random forest");
    expect(result.error).toBeUndefined();
    // 0.9909 in the browser (Pyodide's scikit-learn) and under scikit-learn 1.8.
    expect(result.stdout).toContain("Random Forest accuracy: 0.9909");
  }, 180_000);
});

describe.skipIf(spawnSync("python3", ["--version"]).status !== 0)("an earlier example that breaks", () => {
  it("is reported, so the page can say why names are missing", () => {
    const result = harnessRun({ code: "print(df)", prelude: "df = (1,\n", notebook: true, interactive: false });
    expect(result.error?.type).toBe("NameError");
    expect(result.preludeFailure).toMatch(/^SyntaxError/);
  });
});

describe("following a chain of earlier examples", () => {
  it("looks up the example's own missing name first", () => {
    expect(nextMissing({ error: { type: "NameError", message: "name 'X_train' is not defined" } }, [])).toBe("X_train");
  });
  it("when that name was pulled in but its example needs something further up, looks that up", () => {
    const result = { error: { type: "NameError", message: "name 'X_train' is not defined" }, preludeMissing: "X" };
    expect(nextMissing(result, ["X_train"])).toBe("X");
    expect(nextMissing(result, ["X_train", "X"])).toBeUndefined();
  });
  it("stops on other errors", () => {
    expect(nextMissing({ error: { type: "TypeError", message: "bad" }, preludeMissing: "X" }, [])).toBeUndefined();
    expect(nextMissing({}, [])).toBeUndefined();
  });
});

describe.skipIf(spawnSync("python3", ["--version"]).status !== 0)("notebook mode", () => {
  const stdout = (code: string, notebook: boolean) => harnessRun({ code, notebook, interactive: false }).stdout;

  it("shows the last line's value only in notebook mode", () => {
    expect(stdout("x = 2\nx * 3", true)).toBe("6\n");
    expect(stdout("x = 2\nx * 3", false)).toBe("");
  });
  it("follows Jupyter: no None, and a trailing semicolon hides the value", () => {
    expect(stdout("print('hi')", true)).toBe("hi\n");
    expect(stdout("x = 2\nx * 3;", true)).toBe("");
    expect(stdout("x = 2\nx * 3;  # hidden", true)).toBe("");
    expect(stdout("x = 2\nx * 3  # shown; still shown", true)).toBe("6\n");
    expect(stdout("'text'", true)).toBe("'text'\n");
  });
  it("still reports errors with the right line", () => {
    const result = harnessRun({ code: "a = 1\nb = a +\n", notebook: true, interactive: false });
    expect(result.error?.type).toBe("SyntaxError");
    const runtime = harnessRun({ code: "a = 1\nmissing_name", notebook: true, interactive: false });
    expect(runtime.error?.type).toBe("NameError");
    expect(runtime.error?.line).toBe(2);
  });
});

describe("static example reasons", () => {
  it("names the data file a static example loads", () => {
    expect(staticReason('import pandas as pd\ndf = pd.read_csv("sababa_market.csv")')).toContain("`sababa_market.csv`");
    expect(staticReason('df = pd.read_csv(os.path.join(path, "Mall_Customers.csv"))')).toContain("`Mall_Customers.csv`");
  });
  it("names a library that doesn't run in the browser", () => {
    expect(staticReason("from tensorflow import keras")).toContain("`tensorflow`");
    expect(staticReason("import kagglehub\nimport os")).toContain("`kagglehub`");
  });
  it("says nothing about ordinary examples", () => {
    expect(staticReason("import numpy as np\nx = np.arange(3)")).toBeNull();
    expect(staticReason('df.to_csv("out.csv")')).toBeNull();
  });
});
