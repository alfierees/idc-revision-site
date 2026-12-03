// Plain-English hints for the errors beginners hit most. Shown under the
// traceback; the traceback itself is always shown too, because reading it is
// a skill the exam expects.
import type { PyError } from "./runtime";

const RULES: { type?: string; re?: RegExp; hint: (m: RegExpMatchArray | null, e: PyError) => string }[] = [
  {
    type: "NameError",
    re: /name '(\w+)' is not defined/,
    hint: (m) =>
      `Python doesn't know a name called \`${m?.[1]}\`. Check the spelling (capitals count), make sure it's defined *above* the line that uses it, and remember a variable made inside a function doesn't exist outside it. If it's text, it needs quotes.`,
  },
  {
    type: "IndentationError",
    hint: () =>
      "The indentation (spaces at the start of a line) doesn't match. Every line inside an `if`, `for`, `while` or `def` block must be indented by the same amount, usually 4 spaces.",
  },
  {
    type: "TabError",
    hint: () => "This file mixes tabs and spaces for indentation. Use spaces only.",
  },
  {
    type: "SyntaxError",
    re: /expected ':'/,
    hint: () => "Lines that start a block (`if`, `elif`, `else`, `for`, `while`, `def`, `class`) must end with a colon `:`.",
  },
  {
    type: "SyntaxError",
    re: /never closed|unmatched|does not match/,
    hint: () => "A bracket or quote isn't closed. Count the `(`, `[`, `{` and quotes on this line or the one above.",
  },
  {
    type: "SyntaxError",
    re: /Maybe you meant '==' or ':=' instead of '='|cannot assign to/,
    hint: () => "`=` stores a value; `==` compares two values. Inside an `if` or `while` condition you almost always want `==`.",
  },
  {
    type: "SyntaxError",
    re: /unterminated string/,
    hint: () => "A string is missing its closing quote.",
  },
  {
    type: "SyntaxError",
    hint: () => "Python couldn't read this line. Look at the line shown (and the one above it) for a missing colon, bracket, quote or comma.",
  },
  {
    type: "TypeError",
    re: /can only concatenate str \(not "(\w+)"\) to str|unsupported operand type\(s\) for \+: '(int|float)' and 'str'/,
    hint: () => "You're joining text and a number with `+`. Convert the number with `str(x)`, or use an f-string: `f\"Total: {x}\"`.",
  },
  {
    type: "TypeError",
    re: /'(\w+)' object is not callable/,
    hint: (m) => `Something is being called with \`()\` that isn't a function. Did you name a variable \`${m?.[1] === "int" || m?.[1] === "str" || m?.[1] === "list" ? "the same as a built-in like " + m?.[1] : "the same as a function"}\`, or put brackets after a value?`,
  },
  {
    type: "TypeError",
    re: /'(\w+)' object is not subscriptable/,
    hint: (m) => `You used \`[ ]\` on a value of type \`${m?.[1]}\`, which doesn't support indexing. Check what type the variable really holds (\`print(type(x))\`).`,
  },
  {
    type: "TypeError",
    re: /missing \d+ required positional argument|takes \d+ positional argument/,
    hint: () => "The function was called with the wrong number of arguments. Compare the call with the `def` line.",
  },
  {
    type: "TypeError",
    re: /'str' object does not support item assignment/,
    hint: () => "Strings are immutable: you can't change one character in place. Build a new string instead (e.g. with slicing or `+`).",
  },
  {
    type: "TypeError",
    re: /'NoneType'/,
    hint: () => "A value is `None`. Usually a function forgot to `return` its result, or a list method like `.sort()` / `.append()` (which return `None`) was assigned to a variable.",
  },
  {
    type: "IndexError",
    hint: () => "The index is outside the list or string. Valid indices run from `0` to `len(x) - 1`. Check the loop's `range` for an off-by-one.",
  },
  {
    type: "KeyError",
    hint: (_m, e) => `The dictionary has no key ${e.message}. Check spelling, or use \`d.get(key, default)\` / \`if key in d:\` first.`,
  },
  {
    type: "ValueError",
    re: /invalid literal for int\(\)/,
    hint: () => "`int()` was given text that isn't a whole number (maybe a decimal or a space). Use `float()` for decimals, or check the input first.",
  },
  {
    type: "ZeroDivisionError",
    hint: () => "Something was divided by zero. Check the divisor before dividing (e.g. an empty list's length).",
  },
  {
    type: "AttributeError",
    re: /'(\w+)' object has no attribute '(\w+)'/,
    hint: (m) => `A \`${m?.[1]}\` doesn't have \`.${m?.[2]}\`. Check the spelling, and whether the variable holds the type you think.`,
  },
  {
    type: "UnboundLocalError",
    hint: () => "Inside a function you assign to this variable, so Python treats it as local, but you read it before assigning. Pass it in as a parameter instead.",
  },
  {
    type: "RecursionError",
    hint: () => "A function keeps calling itself forever. Check the base case (the `if` that stops the recursion).",
  },
  {
    type: "EOFError",
    hint: () => "The program asked for more `input()` than this test provides.",
  },
  {
    type: "ModuleNotFoundError",
    hint: () => "That module isn't available in the browser. The standard library, numpy, pandas and matplotlib work.",
  },
  {
    type: "FileNotFoundError",
    hint: () => "That file doesn't exist here. The browser has its own small disk: write the file first (with `open(name, \"w\")`) and then read it.",
  },
];

export function hintFor(e: PyError): string | null {
  for (const r of RULES) {
    if (r.type && r.type !== e.type) continue;
    if (r.re) {
      const m = e.message.match(r.re) ?? e.text.match(r.re);
      if (!m) continue;
      return r.hint(m, e);
    }
    return r.hint(null, e);
  }
  return null;
}
