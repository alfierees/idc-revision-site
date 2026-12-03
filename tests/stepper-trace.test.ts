// The step-through view's trace (src/lib/pyrun/harness.py `trace`), run under
// CPython: loop passes are grouped, each line's work is shown with real values,
// and explaining a line never runs code with side effects a second time.
// Skips when python3 isn't installed.
import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

const HARNESS = resolve("src/lib/pyrun/harness.py");
const hasPython = spawnSync("python3", ["--version"]).status === 0;

function trace(code: string, stdin: string[] = []): any {
  const result = spawnSync("python3", ["-I", HARNESS, "trace"], { input: JSON.stringify({ code, stdin }), encoding: "utf8", timeout: 20_000 });
  if (result.status !== 0) throw new Error(`harness failed: ${result.stderr}`);
  return JSON.parse(result.stdout);
}

// Lecture 4, 1.1: test every m from 2 to 12.
const PRIME_13 = `n = 13
n_is_prime = True
m = 2
while m < n:
    if n % m == 0:
        n_is_prime = False
    m += 1
print(n, "is prime" if n_is_prime else "is not prime")
`;

describe.skipIf(!hasPython)("step-through trace", () => {
  it("groups the lecture 4 prime check into one step per loop pass", () => {
    const result = trace(PRIME_13);
    expect(result.steps).toHaveLength(39);
    // 3 setup lines + 11 passes + the final check + print + end
    expect(result.steps.filter((s: any) => s.group)).toHaveLength(17);
    const passes = result.steps.filter((s: any) => s.loop === "pass").map((s: any) => s.pass);
    expect(passes).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    expect(result.steps.filter((s: any) => s.loop === "exit")).toHaveLength(1);
  });

  it("works each line out with the real values", () => {
    const steps = trace(PRIME_13).steps;
    const thirdPass = steps.findIndex((s: any) => s.pass === 3);
    expect(steps[thirdPass].explain).toEqual({ stages: ["m < n", "4 < 13", "True"], note: "so the loop body runs" });
    expect(steps[thirdPass + 1].explain).toEqual({ stages: ["n % m == 0", "13 % 4 == 0", "1 == 0", "False"], note: "so line 6 is skipped" });
    expect(steps[thirdPass + 2].explain).toEqual({ stages: ["m += 1", "m = 4 + 1", "m = 5"] });
    const exit = steps.find((s: any) => s.loop === "exit");
    expect(exit.explain).toEqual({ stages: ["m < n", "13 < 13", "False"], note: "so the loop ends" });
  });

  it("explains for loops, elif and else", () => {
    const steps = trace("total = 0\nfor x in [3, -1, 0]:\n    if x > 0:\n        total += x\n    elif x < 0:\n        total -= x\n    else:\n        print('zero')\n").steps;
    const notes = steps.filter((s: any) => s.explain?.note).map((s: any) => s.explain.note);
    expect(notes).toEqual([
      "takes the next value: x = 3",
      "so line 4 runs",
      "takes the next value: x = -1",
      "so Python checks the elif",
      "so line 6 runs",
      "takes the next value: x = 0",
      "so Python checks the elif",
      "so the else block runs",
      "no values left, so the loop ends",
    ]);
  });

  it("never re-runs calls with side effects to explain them", () => {
    const code = `def shout(text):
    print("called", text)
    return True
answer = input("n? ")
if shout(answer) and len(answer) > 1:
    print("long")
numbers = iter([1, 2])
if sum(numbers) > 0:
    print(list(numbers))
`;
    const result = trace(code, ["hello"]);
    expect(result.stdout).toBe("n? hello\ncalled hello\nlong\n[]\n");
    const conditionSteps = result.steps.filter((s: any) => s.line === 5 || s.line === 8);
    for (const s of conditionSteps) {
      expect(s.explain.stages).toBeUndefined();
      expect(s.explain.note).toBe("The condition is True, so line " + (s.line + 1) + " runs");
    }
  });

  it("stops at a failing part of a condition without crashing the trace", () => {
    const steps = trace("x = 0\nif x != 0 and 10 / x > 1:\n    print('big')\n").steps;
    expect(steps[1].explain.stages.at(-1)).toBe("False");
    expect(steps[1].explain.note).toBe("so line 3 is skipped");
  });
});
