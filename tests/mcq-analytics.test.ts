// @vitest-environment node
import { describe, it, expect, vi, afterEach } from "vitest";

// McQuestion is a Preact island; this checks its tracking call in isolation by rendering
// the component function with hooks stubbed, then clicking an option.
const capturedHandlers: Array<(label: string) => void> = [];
vi.mock("preact/hooks", () => {
  let picked: string | null = null;
  return {
    useState: (initial: unknown) => [initial === null ? picked : initial, (v: string | null) => { picked = v; }],
    useEffect: () => {},
    useRef: () => ({ current: null }),
  };
});
vi.mock("preact/jsx-runtime", () => ({
  jsx: (type: unknown, props: any) => ({ type, props }),
  jsxDEV: (type: unknown, props: any) => ({ type, props }),
  jsxs: (type: unknown, props: any) => ({ type, props }),
  Fragment: "fragment",
}));

describe("mcq_answered", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("fires once per question per page view with course, item, question and correctness", async () => {
    const capture = vi.fn();
    const storage = new Map<string, string>();
    vi.stubGlobal("posthog", { capture });
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => storage.get(k) ?? null, setItem: (k: string, v: string) => void storage.set(k, v),
      removeItem: (k: string) => void storage.delete(k), key: () => null, length: 0,
    });
    const { default: McQuestion } = await import("../src/components/McQuestion");
    const options = [
      { label: "A", html: "", correct: true, whyHtml: "" },
      { label: "B", html: "", correct: false, whyHtml: "" },
    ];
    const tree: any = McQuestion({ subject: "micro", refSlug: "2023-exam", questionId: "Q3", options, workingHtml: "" });
    const buttons: any[] = [];
    const walk = (node: any) => {
      if (!node || typeof node !== "object") return;
      if (node.type === "button" && node.props.onClick) buttons.push(node);
      for (const child of [].concat(node.props?.children ?? [])) walk(child);
    };
    walk(tree);
    expect(buttons.length).toBe(2);

    buttons[1].props.onClick(); // answer B: wrong
    const answered = capture.mock.calls.filter(([name]) => name === "mcq_answered");
    expect(answered).toEqual([["mcq_answered", { course: "micro", item: "2023-exam", question: "Q3", correct: false }]]);
    expect(capture.mock.calls.some(([name]) => name === "question_marked")).toBe(true);

    // Re-answering after "Try again" in the same page view is not counted again.
    storage.clear();
    buttons[0].props.onClick();
    expect(capture.mock.calls.filter(([name]) => name === "mcq_answered")).toHaveLength(1);
  });
});
