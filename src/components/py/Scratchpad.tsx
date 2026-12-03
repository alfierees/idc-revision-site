import { useEffect, useRef, useState } from "preact/hooks";
import Editor from "./Editor";
import Console, { useProgram } from "./Console";
import Stepper from "./Stepper";
import { py } from "../../lib/pyrun/runtime";

const KEY = "idc-py:scratchpad";
/** Code handed over by "Open in scratchpad" on a lecture example. */
export const HANDOFF_KEY = "idc-py:scratchpad-handoff";

const EXAMPLES: { label: string; code: string }[] = [
  {
    label: "Hello + input()",
    code: `name = input("What's your name? ")
age = int(input("How old are you? "))
print(f"Hi {name}! Next year you'll be {age + 1}.")
`,
  },
  {
    label: "Loops: times table",
    code: `n = 7
for i in range(1, 11):
    print(f"{n} x {i} = {n * i}")
`,
  },
  {
    label: "Lists: grades",
    code: `grades = [88, 72, 95, 60, 79]
print("Average:", sum(grades) / len(grades))
print("Best:", max(grades))
passed = [g for g in grades if g >= 70]
print("Passed:", passed)
`,
  },
  {
    label: "Dictionaries: word count",
    code: `text = "the cat and the hat and the bat"
counts = {}
for word in text.split():
    counts[word] = counts.get(word, 0) + 1
for word, c in sorted(counts.items(), key=lambda kv: -kv[1]):
    print(word, c)
`,
  },
  {
    label: "Functions",
    code: `def is_prime(n):
    if n < 2:
        return False
    for d in range(2, int(n ** 0.5) + 1):
        if n % d == 0:
            return False
    return True

print([n for n in range(30) if is_prime(n)])
`,
  },
  {
    label: "Classes",
    code: `class BankAccount:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        self.balance += amount

    def withdraw(self, amount):
        if amount > self.balance:
            print("Not enough money!")
        else:
            self.balance -= amount

acc = BankAccount("Noa", 100)
acc.deposit(50)
acc.withdraw(500)
print(acc.owner, acc.balance)
`,
  },
  {
    label: "Files",
    code: `with open("notes.txt", "w") as f:
    f.write("line one\\nline two\\n")

with open("notes.txt") as f:
    for i, line in enumerate(f, start=1):
        print(i, line.strip())
`,
  },
  {
    label: "Chart (matplotlib)",
    code: `import matplotlib.pyplot as plt

xs = list(range(-5, 6))
ys = [x ** 2 for x in xs]
plt.plot(xs, ys, marker="o")
plt.title("y = x squared")
plt.show()
`,
  },
];

const DEFAULT = `# Write any Python here and press Run (or Ctrl/⌘ + Enter).
# input() works: the program pauses and waits for you to type.

name = input("What's your name? ")
print("Hello,", name)
`;

export default function Scratchpad({ subject }: { subject: string }) {
  const [code, setCode] = useState(DEFAULT);
  const [resetKey, setResetKey] = useState(0);
  const [ready, setReady] = useState(false);
  const [stepping, setStepping] = useState(false);
  const prog = useProgram();
  const saveTimer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    let initial: string | null = null;
    try {
      initial = sessionStorage.getItem(HANDOFF_KEY);
      if (initial != null) sessionStorage.removeItem(HANDOFF_KEY);
      initial ??= localStorage.getItem(`${KEY}:${subject}`);
    } catch {}
    if (initial != null) setCode(initial);
    setReady(true);
    py().warm();
  }, []);

  const onChange = (v: string) => {
    setCode(v);
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      try {
        localStorage.setItem(`${KEY}:${subject}`, v);
      } catch {}
    }, 300);
  };
  const load = (v: string) => {
    if (code.trim() && code !== DEFAULT && !confirm("Replace your current code with this example?")) return;
    setCode(v);
    setResetKey((k) => k + 1);
    onChange(v);
    prog.clear();
  };
  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([code], { type: "text/x-python" }));
    a.download = "scratchpad.py";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div class="scratchpad">
      <div class="scratch-toolbar py-light">
        <button type="button" class="py-btn py-btn-run" onClick={() => { setStepping(false); prog.run(code); }} disabled={prog.state.status === "running"}>
          ▶ Run
        </button>
        <button type="button" class="py-btn" onClick={() => setStepping((s) => !s)} aria-pressed={stepping}>
          Step through
        </button>
        <button type="button" class="py-btn" onClick={() => prog.clear()} disabled={prog.state.status === "idle"}>
          Clear output
        </button>
        <span class="py-spacer" />
        <label class="scratch-examples">
          <span class="sr-only">Load an example</span>
          <select
            onChange={(e) => {
              const sel = e.target as HTMLSelectElement;
              const ex = EXAMPLES[Number(sel.value)];
              sel.value = "";
              if (ex) load(ex.code);
            }}
          >
            <option value="">Load an example…</option>
            {EXAMPLES.map((ex, i) => (
              <option value={i}>{ex.label}</option>
            ))}
          </select>
        </label>
        <button type="button" class="py-btn" onClick={download}>
          Download .py
        </button>
      </div>
      <div class="py-editor-wrap">{ready && <Editor value={code} onChange={onChange} onRun={() => prog.run(code)} resetKey={resetKey} errorLine={prog.state.error?.line} minLines={14} autoFocus />}</div>
      <Console state={prog.state} onSubmit={prog.submit} onStop={prog.stop} />
      {stepping && <Stepper key={code} code={code} stdin={prog.inputs()} onClose={() => setStepping(false)} />}
      <details class="scratch-tips">
        <summary>What works here?</summary>
        <ul>
          <li>Everything from the course: variables, loops, lists, dictionaries, functions, classes, exceptions, files.</li>
          <li><code>input()</code> pauses the program and shows a box to type in.</li>
          <li>The standard library (<code>math</code>, <code>random</code>, <code>datetime</code>, <code>csv</code>, ...) plus <code>numpy</code>, <code>pandas</code> and <code>matplotlib</code> (charts appear under the output). The first import of a big library takes a few seconds.</li>
          <li>Files you write with <code>open()</code> live on a small pretend disk in this tab, and vanish when you reload.</li>
          <li><b>Step through</b> walks the program one line at a time and shows every variable. Use it whenever the output surprises you.</li>
          <li>A program that runs longer than 12 seconds is stopped, so a runaway loop can't freeze the page.</li>
        </ul>
      </details>
    </div>
  );
}
