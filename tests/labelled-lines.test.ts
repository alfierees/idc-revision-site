import { describe, it, expect } from "vitest";
import { renderMarkdownString } from "../src/lib/render-markdown-string";

const render = (md: string) => renderMarkdownString(md, "maths-for-economists-a", new Map());

describe("sub-question lines written one under another", () => {
  it("each lettered line starts on its own line", async () => {
    const html = await render("**Question.** Data.\n\na. Write $x$.\nb. For $y$.\nc. Third.");
    expect((html.match(/<br>/g) ?? []).length).toBe(2);
  });

  it("works inside a callout", async () => {
    const html = await render("> [!question] Q\n> Pick one.\n> a. x\n> b. y");
    expect((html.match(/<br>/g) ?? []).length).toBe(2);
  });

  it("leaves lists, prose and display math alone", async () => {
    const html = await render("- a. list\n- b. list\n\nThe price is normal.\n\n$$\nx\n$$\n\ni. one");
    expect(html).not.toContain("<br>");
  });
});
