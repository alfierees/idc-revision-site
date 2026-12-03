// PostHog product analytics, mirrored from the Tapit Daily site. It runs only on the live site, so
// local runs, Vercel preview deploys and the Cloudflare pilot never count as visits.
//
// What it records: page views and page leaves (which give time on page and scroll depth), errors,
// the practice events in track.ts, and PostHog's usual referrer, rough location and device details.
// What it never records: what anyone types. Autocapture, heatmaps, session replay and surveys are
// all off here, whatever the PostHog project settings say.
//
// Cookieless: nothing is stored on the device to recognise a visitor. Needs "Cookieless server hash
// mode" switched on in the PostHog project.
//
// Requests go through this site's own /ingest path (rewritten to PostHog's EU cloud in vercel.json).

/** The project's public API key (phc_...). It is meant to sit in page source; it can only send events. */
export const POSTHOG_PROJECT_KEY = "phc_yiRydBPFH55zZptMNqB3w7t9LhBjAbkN7gt52qAc4nzm";

/** Splits this site's events from the other sites that share the one PostHog project. */
export const APP_NAME = "idc-revision";

/** The production Vercel domain. The project has no custom domain; add one here if it gets one. */
export const LIVE_HOSTNAMES = ["idc-revision-site.vercel.app"];

export function isLiveHostname(hostname: string): boolean {
  return LIVE_HOSTNAMES.includes(hostname);
}

export function buildInitOptions(origin: string) {
  return {
    api_host: `${origin}/ingest`,
    ui_host: "https://eu.posthog.com",
    defaults: "2025-05-24",
    cookieless_mode: "always",
    person_profiles: "identified_only",
    capture_pageview: true,
    // Page leave events carry the time on page and how far down the page the reader got.
    capture_pageleave: true,
    capture_exceptions: true,
    autocapture: false,
    disable_session_recording: true,
    disable_surveys: true,
    enable_heatmaps: false,
  } as const;
}

// The minimal slice of the browser that the loader touches, so tests can pass a pretend page.
export interface PageLike {
  window: { location: { hostname: string; origin: string }; posthog?: any };
  document: Document;
}

/** PostHog's official loader stub, unchanged except for the globals: it queues calls until array.js loads. */
function installPostHogStub(page: PageLike) {
  const { document: t, window: win } = page;
  !function (t: any, e: any) { var o: any, n: any, p: any, r: any; e.__SV || (win.posthog = e, e._i = [], e.init = function (i: any, s: any, a?: any) { function g(t: any, e: any) { var o = e.split("."); 2 == o.length && (t = t[o[0]], e = o[1]), t[e] = function () { t.push([e].concat(Array.prototype.slice.call(arguments, 0))) } } (p = t.createElement("script")).type = "text/javascript", p.crossOrigin = "anonymous", p.async = !0, p.src = s.api_host.replace(".i.posthog.com", "-assets.i.posthog.com") + "/static/array.js", (r = t.getElementsByTagName("script")[0]).parentNode.insertBefore(p, r); var u = e; for (void 0 !== a ? u = e[a] = [] : a = "posthog", u.people = u.people || [], Object.defineProperty(u, "toString", { configurable: !0, enumerable: !0, writable: !0, value: function (t: any) { var e = "posthog"; return "posthog" !== a && (e += "." + a), t || (e += " (stub)"), e } }), Object.defineProperty(u.people, "toString", { configurable: !0, enumerable: !0, writable: !0, value: function () { return u.toString(1) + ".people (stub)" } }), o = "init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagResult isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "), n = 0; n < o.length; n++)g(u, o[n]); e._i.push([i, s, a]) }, e.__SV = 1) }(t, win.posthog || []);
}

/** Starts PostHog if this is the live site. Returns whether it started. */
export function startPostHog(page: PageLike = { window, document }): boolean {
  const { hostname, origin } = page.window.location;
  if (!POSTHOG_PROJECT_KEY || !isLiveHostname(hostname)) return false;

  installPostHogStub(page);
  page.window.posthog.init(POSTHOG_PROJECT_KEY, buildInitOptions(origin));
  // Registered after init so every event, including the first page view, says which site it came from.
  page.window.posthog.register({ app: APP_NAME });
  return true;
}
