import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { remarkCalloutsLocal } from "./remark-callouts";
import { remarkLineDisplayMath } from "./remark-line-display-math";
import remarkRehype from "remark-rehype";
import type { Root, Element } from "hast";
import { toString as hastToString } from "hast-util-to-string";
import { visit } from "unist-util-visit";
import rehypeKatex from "rehype-katex";
import { rehypeGraphSwaps } from "./graph-swaps";
import rehypeStringify from "rehype-stringify";
import wikiLinkPlugin from "remark-wiki-link";
import { rewriteWikiHrefs } from "./wikilink-rewrite";
import { rehypePaint } from "./rehype-paint";
import type { LinkMap } from "./known-links";
import { slugify } from "./slugify";

/** Rehype plugin: set heading ids using the project slugify, matching wiki-link fragments. */
function rehypeSlugLocal() {
  return (tree: Root) => {
    visit(tree, "element", (node: Element) => {
      if (/^h[1-6]$/.test(node.tagName) && !node.properties?.id) {
        node.properties = node.properties ?? {};
        node.properties.id = slugify(hastToString(node));
      }
    });
  };
}

/**
 * Pre-pass: convert Obsidian image embeds `![[basename.ext|alias]]` into standard
 * markdown image syntax pointing at /images/<subject>/<slug>.<ext>. The site's
 * ingest scan has already copied each vault image to that path using the same
 * slug algorithm. Alias is treated as alt text when non-numeric, dropped when
 * numeric (Obsidian's width hint).
 */
function rewriteObsidianEmbeds(md: string, subject: string): string {
  return md.replace(/!\[\[([^\]|]+?)(?:\|([^\]]+))?\]\]/g, (_match, fname: string, alias: string | undefined) => {
    // Strip any folder prefix (e.g. `attachments/foo.png`) — the ingest copies
    // attachments by basename, so the rewritten URL must use the basename too.
    const fileName = fname.split("/").pop() ?? fname;
    const extMatch = fileName.match(/\.[^.]+$/);
    const ext = extMatch ? extMatch[0] : "";
    const stem = ext ? fileName.slice(0, -ext.length) : fileName;
    const slug = slugify(stem) + ext;
    const alt = alias && !/^\d+$/.test(alias.trim()) ? alias.trim() : stem;
    return `![${alt}](/images/${subject}/${slug})`;
  });
}

/**
 * Pre-pass: drop Obsidian block IDs (` ^some-id` at the end of a line, or `^some-id`
 * alone on a line). Obsidian
 * uses them as targets for `[[Note#^id]]`; the site has no use for them. Left in,
 * they show as stray "^id" text, and after a `$$…$$` line they stop
 * promoteDisplayMath from matching, which ends in a KaTeX parse error.
 * The ID must contain a letter (so `x ^2` survives) and fenced code is skipped.
 */
function stripBlockIds(md: string): string {
  let inFence = false;
  return md
    .split("\n")
    .map((line) => {
      if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
      if (inFence) return line;
      // `(?:^|[ \t]+)`: the ID either ends a line of text or sits on its own
      // line (Obsidian's form after a table, list or callout).
      return line.replace(/(?:^|[ \t]+)\^(?=[A-Za-z0-9-]*[A-Za-z])[A-Za-z0-9-]+[ \t]*$/, "");
    })
    .join("\n");
}

// Obsidian `==highlight==`. Rendered as bold, as in the Digital Marketing port
// (the site has no highlight style). Text nodes only, so code and math are never
// touched; no space just inside the markers, so `x == y` stays as it is.
const HIGHLIGHT = /==(?=\S)([^=\n]+?)(?<=\S)==/g;

type MdNode = { type: string; value?: string; children?: MdNode[] };

function remarkObsidianHighlights() {
  const walk = (node: MdNode) => {
    if (!node.children) return;
    const next: MdNode[] = [];
    for (const child of node.children) {
      if (child.type === "text" && child.value && HIGHLIGHT.test(child.value)) {
        HIGHLIGHT.lastIndex = 0;
        let last = 0;
        for (const m of child.value.matchAll(HIGHLIGHT)) {
          if (m.index! > last) next.push({ type: "text", value: child.value.slice(last, m.index) });
          next.push({ type: "strong", children: [{ type: "text", value: m[1] }] });
          last = m.index! + m[0].length;
        }
        if (last < child.value.length) next.push({ type: "text", value: child.value.slice(last) });
      } else {
        walk(child);
        next.push(child);
      }
      HIGHLIGHT.lastIndex = 0;
    }
    node.children = wrapSpanningHighlights(next);
  };
  return (tree: MdNode) => walk(tree);
}

// A highlight around inline math (`==labour $L$==`) is split across sibling
// nodes, so the opener and closer sit in different text nodes. Pair them up and
// wrap everything between in one bold node.
function wrapSpanningHighlights(children: MdNode[]): MdNode[] {
  const out = [...children];
  for (let i = 0; i < out.length; i++) {
    const opener = out[i];
    if (opener.type !== "text" || !opener.value) continue;
    const open = opener.value.search(/==(?=\S)/);
    if (open === -1 || opener.value.indexOf("==", open + 2) !== -1) continue;
    for (let j = i + 1; j < out.length; j++) {
      const closer = out[j];
      if (closer.type !== "text" || !closer.value) continue;
      const m = closer.value.match(/(^|\S)==/);
      if (!m) continue;
      const close = m.index! + m[1].length;
      const inner: MdNode[] = [];
      const afterOpen = opener.value.slice(open + 2);
      if (afterOpen) inner.push({ type: "text", value: afterOpen });
      inner.push(...out.slice(i + 1, j));
      if (close > 0) inner.push({ type: "text", value: closer.value.slice(0, close) });
      const replacement: MdNode[] = [];
      if (open > 0) replacement.push({ type: "text", value: opener.value.slice(0, open) });
      replacement.push({ type: "strong", children: inner });
      const rest = closer.value.slice(close + 2);
      if (rest) replacement.push({ type: "text", value: rest });
      out.splice(i, j - i + 1, ...replacement);
      break;
    }
  }
  return out;
}

/**
 * Pre-pass: normalise a `$$…$$` display block that STARTS a line so its
 * delimiters sit on their own lines. Handles both single-line `$$…$$`
 * (Obsidian's style — remark-math would otherwise read it as inline math in a
 * paragraph) and a `$$<content>` block whose body begins on the opening line
 * and closes on a later line (micromark treats that trailing text as a
 * code-fence-style *info string* and then fails to find a close, swallowing the
 * rest of the block).
 *
 * The `^\$\$` anchor (column 0, no indent) is deliberate. Math indented under a
 * list item begins with spaces and is left untouched, because promoting an
 * indented block corrupts it. `$$` never appears in unquoted fenced code in the
 * content, so this never touches code. Callouts and blockquotes are handled
 * line by line in promoteQuotedDisplayMath, which keeps the `> ` prefix.
 */
function promoteDisplayMath(md: string): string {
  return promoteQuotedDisplayMath(md).replace(
    /^\$\$([^$][\s\S]*?)\$\$[ \t]*$/gm,
    (_m, inner: string) => `$$\n${inner.trim()}\n$$`,
  );
}

// `> $$x$$`, optionally followed by punctuation or prose on the same line.
const QUOTED_ONE_LINE_DISPLAY = /^([ \t]{0,3}(?:>[ \t]?)+)\$\$((?:(?!\$\$).)+)\$\$([.,;:]?)[ \t]*(.*)$/;
const QUOTED_CODE_FENCE = /^[ \t]{0,3}(?:>[ \t]?)*[ \t]{0,3}(?:`{3,}|~{3,})/;

/**
 * Pre-pass: give a one-line `$$…$$` inside a callout or blockquote its own
 * delimiter lines, so remark-math reads it as display math rather than cramped
 * inline math. Each new line keeps the original `> ` prefix. Multi-line blocks
 * already work and don't match; a line holding two `$$…$$` spans is left alone
 * because it can't be one equation; quoted code fences are skipped.
 */
function promoteQuotedDisplayMath(md: string): string {
  let insideCodeFence = false;
  const output: string[] = [];
  for (const line of md.split("\n")) {
    if (QUOTED_CODE_FENCE.test(line)) insideCodeFence = !insideCodeFence;
    const match = insideCodeFence ? null : line.match(QUOTED_ONE_LINE_DISPLAY);
    if (!match || match[4].includes("$$")) {
      output.push(line);
      continue;
    }
    const [, prefix, equation, punctuation, trailingProse] = match;
    const blankQuotedLine = prefix.trimEnd();
    const previousLine = output[output.length - 1] ?? "";
    if (previousLine.replace(/[>\s]/g, "") !== "") output.push(blankQuotedLine);
    output.push(`${prefix}$$`, `${prefix}${equation.trim()}${punctuation}`, `${prefix}$$`);
    if (trailingProse) output.push(blankQuotedLine, `${prefix}${trailingProse}`);
  }
  return output.join("\n");
}

// A line that opens with a sub-question or option label: "a. …", "(b) …",
// "ii. …", "**c.** …", "D) …", optionally inside a blockquote/callout.
const LABELLED_LINE = /^[ \t]{0,3}(?:>[ \t]?)*(?:\*\*)?(?:\(?(?:[a-hA-H]|i{1,3}|iv|vi{0,3}|ix|x)\)|(?:[a-hA-H]|i{1,3}|iv|vi{0,3}|ix|x)\.)(?:\*\*)?[ \t]+\S/;
const FENCE_LINE = /^[ \t]{0,3}(?:>[ \t]?)*[ \t]{0,3}(?:`{3,}|~{3,}|\$\$)/;

/**
 * Pre-pass: papers write sub-questions and options on consecutive lines
 * ("a. Write…\nb. For y1…\nc. …") with no blank line between, which markdown
 * folds into one run-on paragraph. Give each labelled line a hard break in
 * front of it (two trailing spaces on the line above) so each sits on its own
 * line. Only joins with a plain prose line above it; lists, tables, headings,
 * fences and display math are left alone.
 */
function breakLabelledLines(md: string): string {
  const lines = md.split("\n");
  let fenced = false;
  for (let i = 0; i < lines.length; i++) {
    if (FENCE_LINE.test(lines[i])) {
      fenced = !fenced;
      continue;
    }
    if (fenced || i === 0 || !LABELLED_LINE.test(lines[i])) continue;
    const prev = lines[i - 1];
    const prevBody = prev.replace(/^[ \t]{0,3}(?:>[ \t]?)*/, "");
    const prevPrefix = prev.slice(0, prev.length - prevBody.length).replace(/\s/g, "");
    const curPrefix = (/^[ \t]{0,3}((?:>[ \t]?)*)/.exec(lines[i])?.[1] ?? "").replace(/\s/g, "");
    if (!prevBody.trim() || prevPrefix !== curPrefix) continue;
    if (/^(?:[-*+][ \t]|\d+[.)][ \t]|\||#|\[!|<)/.test(prevBody.trimStart())) continue;
    if (/(?: {2}|\\)$/.test(prev) || FENCE_LINE.test(prev)) continue;
    lines[i - 1] = prev.replace(/[ \t]*$/, "  ");
  }
  return lines.join("\n");
}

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
function protectLiteralDollars(md: string): string {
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
function restoreEscapedDollars() {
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

const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkMath)
  .use(remarkCalloutsLocal)
  .use(remarkLineDisplayMath)
  .use(remarkObsidianHighlights)
  .use(wikiLinkPlugin, {
    pageResolver: (n: string) => {
      const [page, fragment] = n.split("#", 2);
      const pageSlug = slugify(page);
      return [fragment ? `${pageSlug}#${slugify(fragment)}` : pageSlug];
    },
    hrefTemplate: (p: string) => `__WIKI__${p}`,
    aliasDivider: "|",
  })
  .use(remarkRehype, { allowDangerousHtml: false })
  .use(rehypeSlugLocal)
  .use(restoreEscapedDollars)
  .use(rehypeKatex)
  .use(rehypePaint)
  .use(rehypeGraphSwaps)
  .use(rehypeStringify);

export async function renderMarkdownString(
  md: string,
  subject: string,
  links: LinkMap | Set<string>,
): Promise<string> {
  const pre = breakLabelledLines(promoteDisplayMath(protectLiteralDollars(stripBlockIds(rewriteObsidianEmbeds(md, subject)))));
  const file = await processor.process(pre);
  return rewriteWikiHrefs(String(file), subject, links);
}
