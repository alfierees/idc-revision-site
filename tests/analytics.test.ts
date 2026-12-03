import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { buildInitOptions, isLiveHostname, startPostHog, type PageLike } from "../src/lib/analytics/posthog";
import { track } from "../src/lib/analytics/track";
import { createProgressStore } from "../src/lib/progress/store";

/** A pretend page: records the scripts PostHog tries to load and the calls it queues. */
function pretendPage(hostname: string) {
  const loadedScripts: string[] = [];
  const firstScript = { parentNode: { insertBefore: (script: { src: string }) => loadedScripts.push(script.src) } };
  const window = { location: { hostname, origin: `https://${hostname}` }, posthog: undefined as any };
  const document = { createElement: () => ({}), getElementsByTagName: () => [firstScript] };
  const page = { window, document } as unknown as PageLike;
  return { page, window, loadedScripts };
}

describe("hostname gate", () => {
  it("starts on the live host", () => {
    const { page, loadedScripts } = pretendPage("idc-revision-site.vercel.app");
    expect(startPostHog(page)).toBe(true);
    expect(loadedScripts).toEqual(["https://idc-revision-site.vercel.app/ingest/static/array.js"]);
  });

  it.each([
    "localhost",
    "127.0.0.1",
    "idc-revision-site-git-feat-posthog-alfierees-projects.vercel.app",
    "idc-revision-site-3o4p5c8zp-alfierees-projects.vercel.app",
    "idc-revision.alfie.workers.dev",
  ])("stays off on %s", (hostname) => {
    const { page, loadedScripts, window } = pretendPage(hostname);
    expect(isLiveHostname(hostname)).toBe(false);
    expect(startPostHog(page)).toBe(false);
    expect(loadedScripts).toEqual([]);
    expect(window.posthog).toBeUndefined();
  });
});

describe("init options and registration", () => {
  it("is cookieless, records no replay or autocapture, and keeps pageleave and exceptions on", () => {
    const { page, window } = pretendPage("idc-revision-site.vercel.app");
    startPostHog(page);
    const [projectKey, options] = window.posthog._i[0];
    expect(projectKey).toMatch(/^phc_/);
    expect(options).toMatchObject({
      api_host: "https://idc-revision-site.vercel.app/ingest",
      ui_host: "https://eu.posthog.com",
      defaults: "2025-05-24",
      cookieless_mode: "always",
      person_profiles: "identified_only",
      capture_pageview: true,
      capture_pageleave: true,
      capture_exceptions: true,
      autocapture: false,
      disable_session_recording: true,
      disable_surveys: true,
      enable_heatmaps: false,
    });
  });

  it("registers the app name so this site's events can be split out", () => {
    const { page, window } = pretendPage("idc-revision-site.vercel.app");
    startPostHog(page);
    expect(window.posthog.__SV).toBe(1);
    // The stub queues register() until the real library loads.
    expect(window.posthog.register).toBeTypeOf("function");
    const queuedCalls = window.posthog.slice();
    expect(queuedCalls).toContainEqual(["register", { app: "idc-revision" }]);
  });

  it("builds the proxy host from the page origin", () => {
    expect(buildInitOptions("https://example.test").api_host).toBe("https://example.test/ingest");
  });
});

describe("track", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("does nothing when PostHog is not on the page", () => {
    expect(() => track("anything", { a: 1 })).not.toThrow();
  });

  it("sends the event name and properties to posthog.capture", () => {
    const capture = vi.fn();
    vi.stubGlobal("posthog", { capture });
    track("mcq_answered", { correct: true });
    expect(capture).toHaveBeenCalledWith("mcq_answered", { correct: true });
  });

  it("never throws, even if capture does", () => {
    vi.stubGlobal("posthog", { capture: () => { throw new Error("boom"); } });
    expect(() => track("anything")).not.toThrow();
  });
});

describe("practice events from the progress store", () => {
  let capture: ReturnType<typeof vi.fn>;
  const memoryStorage = () => {
    const map = new Map<string, string>();
    return {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => void map.set(k, v),
      removeItem: (k: string) => void map.delete(k),
      key: (i: number) => [...map.keys()][i] ?? null,
      get length() { return map.size; },
    };
  };
  beforeEach(() => {
    capture = vi.fn();
    vi.stubGlobal("posthog", { capture });
  });
  afterEach(() => vi.unstubAllGlobals());

  const questionKey = "idc-revision:econometrics:past-paper:2023-exam:Q1b";

  it("question_marked fires with course, item type, item, question and status", () => {
    const store = createProgressStore(memoryStorage());
    store.writeStatusRaw(questionKey, "done");
    expect(capture).toHaveBeenCalledWith("question_marked", {
      course: "econometrics", item_type: "past-paper", item: "2023-exam", question: "Q1b", status: "done",
    });
    store.writeStatusRaw(questionKey, "wrong");
    store.writeStatusRaw(questionKey, "skipped");
    expect(capture.mock.calls.map(([, props]) => props.status)).toEqual(["done", "wrong", "skipped"]);
  });

  it("fires status cleared when a mark is removed, but not when nothing changed", () => {
    const store = createProgressStore(memoryStorage());
    store.writeStatusRaw(questionKey, "untried"); // already untried: no event
    expect(capture).not.toHaveBeenCalled();
    store.writeStatusRaw(questionKey, "done");
    store.writeStatusRaw(questionKey, "untried");
    expect(capture).toHaveBeenLastCalledWith("question_marked", expect.objectContaining({ status: "cleared" }));
  });

  it("lecture_marked_read fires on read only, not on undo", () => {
    const store = createProgressStore(memoryStorage());
    store.setLectureRead("micro", "l1", true);
    expect(capture).toHaveBeenCalledWith("lecture_marked_read", { course: "micro", lecture: "l1" });
    store.setLectureRead("micro", "l1", false);
    expect(capture).toHaveBeenCalledTimes(1);
  });
});
