import { beforeEach, describe, expect, it, vi } from "vitest";
import { LIMITS } from "../../src/lib/ask/limits";

const counts = vi.hoisted(() => new Map<string, number>());
const generateText = vi.hoisted(() => vi.fn());

vi.mock("ai", () => ({ generateText }));
vi.mock("../../src/lib/ask/courses", () => ({
  isCourse: (slug: string) => slug === "micro",
  findPassages: async (_s: string, question: string) => question.includes("nothing") ? []
    : [{ docId: "a", title: "Moral hazard", section: "", url: "/a", text: "Hidden action." }],
}));
vi.mock("@upstash/redis", () => ({
  Redis: class {
    async incrby(key: string, by: number) { counts.set(key, (counts.get(key) ?? 0) + by); return counts.get(key)!; }
    async decrby(key: string, by: number) { return this.incrby(key, -by); }
    multi() {
      const steps: (() => Promise<number>)[] = [];
      const chain = {
        incr: (key: string) => (steps.push(() => this.incrby(key, 1)), chain),
        incrby: (key: string, by: number) => (steps.push(() => this.incrby(key, by)), chain),
        expire: () => (steps.push(async () => 1), chain),
        exec: () => Promise.all(steps.map((step) => step())),
      };
      return chain;
    }
  },
}));

import { POST } from "../../src/pages/api/ask";

const ask = (body: unknown, headers: Record<string, string> = {}) => POST({
  request: new Request("https://site.test/api/ask", {
    method: "POST", body: JSON.stringify(body),
    headers: { "x-vercel-forwarded-for": "1.2.3.4", "user-agent": "Test", ...headers },
  }),
} as never) as Promise<Response>;
const good = { question: "What is moral hazard?", subject: "micro" };
const spend = () => [...counts].find(([key]) => key.startsWith("ask:spend:"))?.[1] ?? 0;

beforeEach(() => {
  counts.clear();
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubEnv("RAG_REDIS_KV_REST_API_URL", "https://redis.test");
  vi.stubEnv("RAG_REDIS_KV_REST_API_TOKEN", "token");
  generateText.mockReset().mockResolvedValue({ text: "Hidden action [1].", finishReason: "stop", usage: { inputTokens: 4000, outputTokens: 600 } });
});

describe("POST /api/ask", () => {
  it("answers with linked sources and records the real cost", async () => {
    const response = await ask(good);
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.html).toContain('href="/a"');
    expect(body.sources).toEqual([{ number: 1, title: "Moral hazard", url: "/a", section: "" }]);
    expect(spend()).toBe(700);
  });

  it("only allows providers that don't keep or train on questions", async () => {
    await ask(good);
    expect(generateText.mock.calls[0][0].providerOptions.gateway).toEqual({ zeroDataRetention: true, disallowPromptTraining: true });
  });

  it("rejects bad input, unknown courses and other websites without calling the model", async () => {
    expect((await ask({ ...good, question: " " })).status).toBe(400);
    expect((await ask({ ...good, question: "x".repeat(601) })).status).toBe(400);
    expect((await ask({ ...good, subject: "../secrets" })).status).toBe(400);
    expect((await ask(good, { "sec-fetch-site": "cross-site" })).status).toBe(403);
    expect(generateText).not.toHaveBeenCalled();
  });

  it("stays off when the limit store is missing", async () => {
    vi.stubEnv("RAG_REDIS_KV_REST_API_URL", "");
    expect((await ask(good)).status).toBe(503);
    expect(generateText).not.toHaveBeenCalled();
  });

  it("doesn't spend when the notes have nothing relevant", async () => {
    expect((await (await ask({ ...good, question: "nothing here" })).json()).sources).toEqual([]);
    expect(generateText).not.toHaveBeenCalled();
  });

  it("limits a network per minute, without storing its address", async () => {
    for (let i = 0; i < LIMITS.networkPerMinute; i++) expect((await ask(good, { "user-agent": `T${i}` })).status).toBe(200);
    expect((await ask(good)).status).toBe(429);
    expect([...counts.keys()].join()).not.toContain("1.2.3.4");
  });

  it("limits one person per day but not a classmate on the same network", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-27T08:00:00Z") });
    for (let i = 0; i < LIMITS.personPerDay; i++) {
      vi.setSystemTime(Date.now() + 60_000);
      expect((await ask(good)).status).toBe(200);
    }
    vi.setSystemTime(Date.now() + 60_000);
    expect((await ask(good)).status).toBe(429);
    expect((await ask(good, { "user-agent": "Classmate" })).status).toBe(200);
    vi.useRealTimers();
  });

  it("stops at the monthly budget and leaves the counter at the cap", async () => {
    const cap = LIMITS.monthlyUsd * 1_000_000;
    counts.set(`ask:spend:${new Date().toISOString().slice(0, 7)}`, cap);
    expect((await ask(good)).status).toBe(429);
    expect(spend()).toBe(cap);
    expect(generateText).not.toHaveBeenCalled();
  });

  it("reports failures and cut-off answers instead of showing them", async () => {
    generateText.mockResolvedValueOnce({ text: "Half an", finishReason: "length", usage: { inputTokens: 1000, outputTokens: 4000 } });
    expect((await ask(good)).status).toBe(502);
    expect(spend()).toBe(2100);
    generateText.mockRejectedValueOnce(new Error("down"));
    expect((await ask(good)).status).toBe(502);
  });
});
