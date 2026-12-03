// One small helper for practice events. It never throws and does nothing when PostHog is not on the
// page (local dev, previews, ad blockers), so callers never need their own checks.
//
// Properties must be slugs, ids and flags only. Never pass anything a student typed.
export function track(eventName: string, properties: Record<string, string | number | boolean> = {}): void {
  try {
    const posthog = (globalThis as { posthog?: { capture?: (name: string, props?: object) => void } }).posthog;
    posthog?.capture?.(eventName, properties);
  } catch {
    // Analytics must never break studying.
  }
}
