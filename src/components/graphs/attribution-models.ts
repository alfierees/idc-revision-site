// Digital Marketing: how each attribution rule splits the credit for one sale.
//
// The journey is Fig. 4 of the course reading, Buhalis & Volchek (2021),
// "Bridging marketing theory and big data analytics: the taxonomy of marketing
// attribution" (lec-02a): a customer buying health insurance. The touchpoints,
// channels and funnel stages are read off that figure; only the touchpoints the
// figure joins into the path to conversion are used.
//
// The rules are the ones the course names (lec-02a and the lec-10 class deck):
//   first click, last click  - single-touch: one touchpoint gets 100%
//   linear (fair/weighted share) - every touchpoint gets an equal share
//   U-shape   - 40% first, 40% last, 20% split across the middle (lec-02a)
//   time-decay - more weight the closer to conversion (lec-02a). The course
//                gives no decay rate, so this file halves the weight for each
//                step back from the sale: an illustrative choice, said so on
//                the page.

export type FunnelStage = "Awareness" | "Interest" | "Desire" | "Action";

export interface Touchpoint {
  key: string;
  shortLabel: string;
  label: string;
  channel: string;
  stage: FunnelStage;
}

export const HEALTH_INSURANCE_JOURNEY: Touchpoint[] = [
  { key: "magazine-ad", shortLabel: "Magazine ad", label: "Banner ad in a magazine or flyer", channel: "Magazines, flyers (offline)", stage: "Awareness" },
  { key: "referral", shortLabel: "Referral link", label: "Referral link from another website", channel: "Affiliated website", stage: "Interest" },
  { key: "paid-search", shortLabel: "Paid search", label: "Paid search result (SEM)", channel: "Search engine", stage: "Interest" },
  { key: "comparison", shortLabel: "Price comparison", label: "Price/service comparison", channel: "Affiliated website", stage: "Desire" },
  { key: "own-site", shortLabel: "Own website", label: "Content on the insurer's own website", channel: "Own website", stage: "Action" },
];

export type ModelKey = "first-click" | "last-click" | "linear" | "u-shape" | "time-decay";

export interface AttributionModel {
  key: ModelKey;
  name: string;
  shortName: string;
  family: "single-touch" | "multi-touch";
}

export const ATTRIBUTION_MODELS: AttributionModel[] = [
  { key: "first-click", name: "First click", shortName: "First", family: "single-touch" },
  { key: "last-click", name: "Last click", shortName: "Last", family: "single-touch" },
  { key: "linear", name: "Linear (fair share)", shortName: "Linear", family: "multi-touch" },
  { key: "u-shape", name: "U-shape", shortName: "U-shape", family: "multi-touch" },
  { key: "time-decay", name: "Time-decay", shortName: "Decay", family: "multi-touch" },
];

export const U_SHAPE_END_SHARE = 0.4;

export function modelByKey(key: string | undefined): AttributionModel {
  return ATTRIBUTION_MODELS.find((model) => model.key === key) ?? ATTRIBUTION_MODELS[0];
}

/** The last `length` touchpoints: a shorter journey keeps the touches nearest the sale. */
export function journeyOfLength(journey: Touchpoint[], length: number): Touchpoint[] {
  const kept = Math.max(1, Math.min(journey.length, Math.round(length)));
  return journey.slice(journey.length - kept);
}

/** Share of the sale (fractions summing to 1) for each of `touchpointCount` touchpoints, in journey order. */
export function creditShares(model: ModelKey, touchpointCount: number): number[] {
  const count = Math.max(1, Math.round(touchpointCount));
  if (count === 1) return [1];
  const shares = new Array<number>(count).fill(0);
  switch (model) {
    case "first-click":
      shares[0] = 1;
      return shares;
    case "last-click":
      shares[count - 1] = 1;
      return shares;
    case "linear":
      return shares.map(() => 1 / count);
    case "u-shape": {
      // With two touchpoints there is no middle: the 20% has nowhere to go, so
      // the two ends split the sale evenly.
      if (count === 2) return [0.5, 0.5];
      const middleShare = (1 - 2 * U_SHAPE_END_SHARE) / (count - 2);
      return shares.map((_, index) => (index === 0 || index === count - 1 ? U_SHAPE_END_SHARE : middleShare));
    }
    case "time-decay": {
      const weights = shares.map((_, index) => Math.pow(2, index - (count - 1)));
      const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
      return weights.map((weight) => weight / totalWeight);
    }
  }
}

/** The lowest and highest share one touchpoint gets across all five models. */
export function creditRange(touchpointIndex: number, touchpointCount: number): { low: number; high: number } {
  const sharesForTouch = ATTRIBUTION_MODELS.map((model) => creditShares(model.key, touchpointCount)[touchpointIndex] ?? 0);
  return { low: Math.min(...sharesForTouch), high: Math.max(...sharesForTouch) };
}

/** "40%", "6.7%", "51.6%": whole numbers without decimals, otherwise one decimal. */
export function percentLabel(share: number): string {
  const percent = share * 100;
  const rounded = Math.round(percent * 10) / 10;
  return Number.isInteger(rounded) ? `${rounded}%` : `${rounded.toFixed(1)}%`;
}
