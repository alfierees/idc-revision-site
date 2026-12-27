import { describe, expect, it } from "vitest";
import { chunkDocument } from "../../src/lib/ask/chunk";
import { collectSiteDocuments, type AskDocument } from "../../src/lib/ask/corpus";
import { buildIndex, search, tokenize } from "../../src/lib/ask/search";
import questions from "./questions.json";

const doc = (over: Partial<AskDocument>): AskDocument => ({
  id: "lectures/micro/x", title: "X", subject: "micro", kind: "lectures", url: "/subjects/micro/lectures/x", text: "", ...over,
});

describe("chunkDocument", () => {
  it("splits at headings and links lecture passages to their section", () => {
    const chunks = chunkDocument(doc({ text: "# Insurance\n\nIntro.\n\n## Moral hazard\n\nHidden action." }));
    expect(chunks.map((c) => [c.section, c.url])).toEqual([
      ["Insurance", "/subjects/micro/lectures/x#insurance"],
      ["Insurance › Moral hazard", "/subjects/micro/lectures/x#moral-hazard"],
    ]);
  });

  it("does not treat comments in code as headings", () => {
    const chunks = chunkDocument(doc({ text: "## Loop\n\n```python\n# count up\nfor i in range(3): pass\n```" }));
    expect(chunks).toHaveLength(1);
    expect(chunks[0].section).toBe("Loop");
  });

  it("keeps the question with every part of a long solution, and loses no text", () => {
    const text = `Why reject fair insurance?\n\n${"The premium reflects consumption. ".repeat(120)}\n\nThe eight-shekel wedge explains it.`;
    const chunks = chunkDocument(doc({ kind: "problem-sets-question", url: "/p#1", text }));
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.every((c) => c.text.includes("Why reject fair insurance?") && c.url === "/p#1")).toBe(true);
    expect(chunks.at(-1)!.text).toContain("eight-shekel wedge");
  });
});

describe("search", () => {
  const index = buildIndex([
    { docId: "a", title: "Moral hazard", section: "", url: "/a", text: "Hidden action after signing a contract." },
    { docId: "b", title: "Adverse selection", section: "", url: "/b", text: "Hidden type before signing a contract." },
  ]);

  it("matches word variants", () => {
    expect(tokenize("conversions studies")).toEqual(tokenize("conversion study"));
  });
  it("ranks the matching page first and returns nothing for unrelated questions", () => {
    expect(search(index, "What is adverse selection?")[0].docId).toBe("b");
    expect(search(index, "photosynthesis")).toEqual([]);
  });
  it("uses the previous question for a follow-up that names no topic", () => {
    expect(search(index, "What about it?", "Explain moral hazard")[0].docId).toBe("a");
  });
});

describe("search over the real notes", () => {
  it("finds a hand-picked source page in the passages sent to the model for most reference questions", () => {
    const docs = collectSiteDocuments(process.cwd());
    const missed = questions.filter((q) => {
      const index = buildIndex(docs.filter((d) => d.subject === q.subject).flatMap(chunkDocument));
      return !search(index, q.question).some((c) => q.relevantDocs.includes(c.docId));
    });
    // 22 of 24 when written. New pages can legitimately outrank a named one, hence the slack.
    expect(missed.length, missed.map((q) => q.id).join(", ")).toBeLessThanOrEqual(5);
  }, 30_000);
});
