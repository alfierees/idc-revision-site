import { describe, expect, it } from "vitest";
import { buildPrompt, citedSources } from "../../src/lib/ask/prompt";
import { renderAnswer } from "../../src/lib/ask/render-answer";

const sources = [
  { title: "Bonds", url: "/subjects/f/lectures/bonds#price", section: "" },
  { title: "Loans", url: "/subjects/f/lectures/loans", section: "" },
];

describe("buildPrompt", () => {
  it("gives passages from the same page one citation number", () => {
    const chunk = (docId: string, text: string) => ({ docId, title: docId, section: "", url: `/${docId}`, text });
    const { prompt, sources } = buildPrompt("Why?", [{ role: "user", content: "Earlier" }], [chunk("a", "one"), chunk("b", "two"), chunk("a", "three")]);
    expect(sources.map((s) => s.title)).toEqual(["a", "b"]);
    expect(prompt).toContain("[1] a\nthree");
    expect(prompt).toContain("Student: Earlier");
  });

  it("drops old citation numbers from earlier replies but keeps code", () => {
    const { prompt } = buildPrompt("Next?", [{ role: "assistant", content: "Use `x[1]` here [2][3]. Also this [1, 4]." }], []);
    expect(prompt).toContain("Tutor: Use `x[1]` here. Also this.");
  });
});

describe("citedSources", () => {
  it("lists only cited pages under their own numbers", () => {
    expect(citedSources("Yes [2]. Also [9].", sources).map((s) => [s.number, s.title])).toEqual([[2, "Loans"]]);
    expect(citedSources("Both [1, 2].", sources)).toHaveLength(2);
  });
});

describe("renderAnswer", () => {
  it("renders inline, display and LaTeX-delimited math", async () => {
    for (const md of ["Price $P = \\frac{C}{r}$.", "$$P = C/r$$", "$$\nP = C/r\n$$", "\\(P\\) and \\[P = C/r\\]"]) {
      const html = await renderAnswer(md, sources);
      expect(html).toContain('class="katex"');
      expect(html).not.toContain("katex-error");
    }
    expect(await renderAnswer("$$P = C/r$$", sources)).toContain("katex-display");
  });
  it("keeps money as money", async () => {
    const html = await renderAnswer("It costs \\$50 now and $60 later.", sources);
    expect(html).toContain("It costs $50 now and $60 later.");
  });
  it("links citations, but not ones without a source or inside code and math", async () => {
    const html = await renderAnswer("See [1] and [7]. `x[1]` and $a[1]$", sources);
    expect(html.match(/class="ask-cite"/g)).toHaveLength(1);
    expect(html).toContain('href="/subjects/f/lectures/bonds#price"');
    expect(html).toContain("[7]");
  });
  it("drops HTML, links and images from the model", async () => {
    const html = await renderAnswer('<script>x</script>\n\nHi <img src=x onerror=y> [click](javascript:alert(1)) ![p](https://evil.test/a.png) https://evil.test', sources);
    expect(html).not.toMatch(/<script|<img|href|onerror/);
    expect(html).toContain("click");
  });
});
