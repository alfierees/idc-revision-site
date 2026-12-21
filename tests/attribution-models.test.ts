import { describe, expect, it } from "vitest";
import {
  ATTRIBUTION_MODELS,
  HEALTH_INSURANCE_JOURNEY,
  creditRange,
  creditShares,
  journeyOfLength,
  modelByKey,
  percentLabel,
} from "../src/components/graphs/attribution-models";

const total = (shares: number[]) => shares.reduce((sum, share) => sum + share, 0);

describe("attribution models (lec-02a and lec-10 rules)", () => {
  it("every model hands out exactly 100% of the sale, for every journey length", () => {
    for (const model of ATTRIBUTION_MODELS) {
      for (let length = 1; length <= HEALTH_INSURANCE_JOURNEY.length; length++) {
        const shares = creditShares(model.key, length);
        expect(shares).toHaveLength(length);
        expect(total(shares)).toBeCloseTo(1, 12);
        shares.forEach((share) => expect(share).toBeGreaterThanOrEqual(0));
      }
    }
  });

  it("single-touch rules give one touchpoint 100%", () => {
    expect(creditShares("first-click", 5)).toEqual([1, 0, 0, 0, 0]);
    expect(creditShares("last-click", 5)).toEqual([0, 0, 0, 0, 1]);
  });

  it("linear (fair share) splits the sale equally", () => {
    creditShares("linear", 5).forEach((share) => expect(share).toBeCloseTo(0.2, 12));
  });

  it("U-shape is 40% first, 40% last, 20% across the middle (Buhalis & Volchek)", () => {
    const shares = creditShares("u-shape", 5);
    expect(shares[0]).toBeCloseTo(0.4, 12);
    expect(shares[4]).toBeCloseTo(0.4, 12);
    expect(total(shares.slice(1, 4))).toBeCloseTo(0.2, 12);
    expect(percentLabel(shares[2])).toBe("6.7%");
    expect(creditShares("u-shape", 3).map(percentLabel)).toEqual(["40%", "20%", "40%"]);
    expect(creditShares("u-shape", 2)).toEqual([0.5, 0.5]);
  });

  it("time-decay gives more weight the closer a touchpoint is to conversion", () => {
    const shares = creditShares("time-decay", 5);
    for (let index = 1; index < shares.length; index++) expect(shares[index]).toBeGreaterThan(shares[index - 1]);
    expect(shares.map(percentLabel)).toEqual(["3.2%", "6.5%", "12.9%", "25.8%", "51.6%"]);
  });

  it("with one touchpoint every rule agrees", () => {
    for (const model of ATTRIBUTION_MODELS) expect(creditShares(model.key, 1)).toEqual([1]);
    expect(creditRange(0, 1)).toEqual({ low: 1, high: 1 });
  });

  it("with the full journey the first touch gets anywhere from 0% to 100%", () => {
    expect(creditRange(0, 5)).toEqual({ low: 0, high: 1 });
  });

  it("shortening the journey keeps the touchpoints nearest the sale", () => {
    expect(journeyOfLength(HEALTH_INSURANCE_JOURNEY, 2).map((touch) => touch.key)).toEqual(["comparison", "own-site"]);
    expect(journeyOfLength(HEALTH_INSURANCE_JOURNEY, 0)).toHaveLength(1);
    expect(journeyOfLength(HEALTH_INSURANCE_JOURNEY, 9)).toHaveLength(5);
  });

  it("the journey follows the funnel order of Fig. 4", () => {
    expect(HEALTH_INSURANCE_JOURNEY.map((touch) => touch.stage)).toEqual(["Awareness", "Interest", "Interest", "Desire", "Action"]);
  });

  it("falls back to first click for an unknown model key", () => {
    expect(modelByKey("nope").key).toBe("first-click");
    expect(modelByKey("u-shape").name).toBe("U-shape");
  });
});
