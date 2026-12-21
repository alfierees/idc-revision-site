import { describe, expect, it } from "vitest";
import { splitPaper } from "../src/lib/split-paper";

const q = (md: string) => splitPaper(md)!.items.filter((x) => x.kind === "question") as any[];

describe("splitPaper sub-parts", () => {
  it("keeps sub-parts separate when an AI-written warning sits above them", () => {
    const md = `## Q1 — One

Stem.

> [!success] Answer
> 1.

## Q2 — Composites

**Question.** g(0)=0.5.

a. Write the data.
b. Find the slope.

> [!warning] AI-written answers for a and b, not official.
> Working is mine.

### a. The data

> [!success] Answer (AI-written)
> g(0)=0.5.

### b. The slope

> [!success] Answer (AI-written)
> 6.
`;
    const q2 = q(md)[1];
    expect(q2.parts.map((p: any) => p.title)).toEqual(["a. The data", "b. The slope"]);
    expect(q2.stem).toContain("AI-written answers");
  });

  it("treats a labelled heading with an answer word as a sub-part", () => {
    const md = `## Q1 — Systems

### a. How many solutions when a=0?

> [!success] Answer
> None.

### b. Which k gives infinitely many solutions

> [!success] Answer
> k=2.

### f. Tangent lines (the key calls it d)

> [!success] Answer
> y=3.

## Q2 — Other

> [!success] Answer
> 1.
`;
    expect(q(md)[0].parts.map((p: any) => p.title.slice(0, 2))).toEqual(["a.", "b.", "f."]);
  });

  it("still folds a pure answer heading into the part above", () => {
    const md = `## Q1 — One

### a. Find x

### b. Solution

x = 2.

## Q2 — Two

> [!success] Answer
> 1.
`;
    expect(q(md)[0].parts).toHaveLength(1);
  });
});
