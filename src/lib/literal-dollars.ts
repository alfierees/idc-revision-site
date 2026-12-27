// Tells money apart from math in Markdown, for every pipeline that uses remark-math:
// protectLiteralDollars before parsing, restoreEscapedDollars before rehype-katex.
import type { Root, Element } from "hast";
import { visit } from "unist-util-visit";

// Private-use sentinel standing in for an escaped dollar `\$` while remark-math
// runs. Currency written inside inline math (`$P = \$10$`, `$\Delta P = \$75$`)
// would otherwise break: remark-math treats the `$` in `\$` as a closing
// delimiter, so KaTeX receives a dangling `\` and the rest leaks out as text.
const ESCAPED_DOLLAR_SENTINEL = "\uE000";

// Stands in for a bare currency-style `$10`. It is kept apart from the escaped
// sentinel because code must get back exactly what the author typed: `$B$10` in
// an Excel formula has no backslash, while `\$HOME` in a shell snippet does.
const BARE_DOLLAR_SENTINEL = "\uE001";

// Sentinels bracketing a stashed inline-math span while currency is neutralised.
const MATH_OPEN = "\uE003";
const MATH_CLOSE = "\uE004";

// A valid (Pandoc-style) inline-math span: a single `$` — not `$$`, not escaped
// — that is NOT followed by whitespace, up to a closing `$` that is NOT preceded
// by whitespace and NOT followed by a digit. This is the discriminator between
// real math like `$1-\alpha$` (closed by a tight `$`) and currency like
// `$250 … for the $150` (whose next `$` is preceded by a space, so it never
// validly closes — those dollars fall through to the currency pass below).
const INLINE_MATH = /(?<![$\\])\$(?![\s$])[^$\n]*?(?<![\s$])\$(?!\d)/g;

/**
 * Pre-pass: replace literal dollar signs with a sentinel so remark-math only
 * sees the dollars that genuinely delimit math.
 *
 *   1. Escaped `\$` — a dollar the author escaped, including currency inside
 *      inline math (`$P = \$10$`). remark-math treats the `$` in `\$` as a
 *      closing delimiter, leaving KaTeX a dangling `\`.
 *   2. Bare currency `$2,000`, `$50K`, `$1M` — without protection, prose like
 *      `($2,000) and … for the $250` pairs the two `$` into a math span and
 *      swallows everything between them (words run together, `**bold**` shows
 *      as `∗∗`).
 *
 * To avoid misreading real math like `$1-\alpha$` as currency, valid inline
 * math spans are stashed FIRST, then only the leftover `$<digits>` is treated
 * as currency, then the spans are restored. Pure-number math (`$0.68$`,
 * `$200$`) is a valid span and survives; `$$…$$` display math is untouched.
 * `restoreEscapedDollars` puts the sentinel back once parsing is done.
 */
export function protectLiteralDollars(md: string): string {
  md = md.replace(/\\\$/g, ESCAPED_DOLLAR_SENTINEL);
  const spans: string[] = [];
  md = md.replace(INLINE_MATH, (m) => `${MATH_OPEN}${spans.push(m) - 1}${MATH_CLOSE}`);
  md = md.replace(/(?<!\$)\$(?=[\d][\d.,]*(?:[^\d.,$]|$))/g, BARE_DOLLAR_SENTINEL);
  md = md.replace(new RegExp(`${MATH_OPEN}(\\d+)${MATH_CLOSE}`, "g"), (_m, i) => spans[Number(i)]);
  return md;
}

/**
 * rehype plugin (after remark-rehype, before rehype-katex): restore the dollar
 * sentinels now that math spans are delimited. It must run on hast, not mdast —
 * remark-math freezes each math node's rendered children into `data.hChildren`
 * at parse time, so a later mdast mutation of `node.value` is ignored. Here the
 * immediate parent tells us the context: inside a `math` span both become `\$`
 * (KaTeX renders a literal dollar); inside `code`/`pre` each goes back to what
 * the author typed; everywhere else (prose) both become a plain `$`.
 */
export function restoreEscapedDollars() {
  return (tree: Root) => {
    visit(tree, "text", (node: { value: string }, _i, parent) => {
      if (!node.value.includes(ESCAPED_DOLLAR_SENTINEL) && !node.value.includes(BARE_DOLLAR_SENTINEL)) return;
      const el = parent as Element | undefined;
      const cls = el?.properties?.className;
      const classList = Array.isArray(cls) ? cls.map(String) : [];
      const inMath = classList.some((c) => c.includes("math"));
      const inCode = el?.tagName === "code" || el?.tagName === "pre";
      node.value = node.value
        .split(ESCAPED_DOLLAR_SENTINEL).join(inMath || inCode ? "\\$" : "$")
        .split(BARE_DOLLAR_SENTINEL).join(inMath ? "\\$" : "$");
    });
  };
}
