// Turns the model's Markdown into safe HTML for the chat panel. Raw HTML is
// dropped by remark-rehype; links and images are unwrapped, so the only links in
// an answer are the citation numbers added here.
import type { Element, ElementContent, Root } from "hast";
import rehypeKatex from "rehype-katex";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { SKIP, visit } from "unist-util-visit";
import { protectLiteralDollars, restoreEscapedDollars } from "../literal-dollars";
import type { Source } from "./prompt";

function safeLinksAndCitations(sources: Source[]) {
  return (tree: Root) => {
    visit(tree, "element", (node: Element, index, parent) => {
      if (!parent || index === undefined) return;
      if (node.tagName === "img") { parent.children.splice(index, 1); return [SKIP, index]; }
      if (node.tagName === "a") { parent.children.splice(index, 1, ...node.children); return [SKIP, index]; }
    });
    visit(tree, "text", (node, index, parent) => {
      if (!parent || index === undefined) return;
      const el = parent as Element;
      const classes = [el.properties?.className ?? []].flat().map(String);
      if (["code", "pre"].includes(el.tagName) || classes.some((c) => c.includes("math"))) return SKIP;
      const parts: ElementContent[] = [];
      let last = 0;
      for (const match of node.value.matchAll(/\[(\d+(?:\s*,\s*\d+)*)\]/g)) {
        const numbers = match[1].split(",").map(Number).filter((n) => sources[n - 1]);
        if (!numbers.length) continue;
        parts.push({ type: "text", value: node.value.slice(last, match.index) });
        for (const n of numbers) {
          parts.push({
            type: "element", tagName: "a",
            properties: { href: sources[n - 1].url, className: ["ask-cite"], title: sources[n - 1].title },
            children: [{ type: "text", value: String(n) }],
          });
        }
        last = match.index + match[0].length;
      }
      if (!parts.length) return;
      parts.push({ type: "text", value: node.value.slice(last) });
      parent.children.splice(index, 1, ...(parts as typeof parent.children));
      return [SKIP, index + parts.length];
    });
  };
}

export async function renderAnswer(markdown: string, sources: Source[]): Promise<string> {
  // Models sometimes use LaTeX's own delimiters despite the instructions.
  const normalised = markdown
    .replace(/\\\[([\s\S]+?)\\\]/g, (_m, tex) => `\n$$\n${tex.trim()}\n$$\n`)
    .replace(/\\\((.+?)\\\)/g, (_m, tex) => `$${tex.trim()}$`)
    .replace(/^[ \t]*\$\$([^$\n]+)\$\$[ \t]*$/gm, (_m, tex) => `$$\n${tex.trim()}\n$$`);
  const html = await unified()
    .use(remarkParse).use(remarkGfm).use(remarkMath)
    .use(remarkRehype)
    .use(() => safeLinksAndCitations(sources))
    .use(restoreEscapedDollars)
    .use(rehypeKatex)
    .use(rehypeStringify)
    .process(protectLiteralDollars(normalised));
  return String(html);
}
