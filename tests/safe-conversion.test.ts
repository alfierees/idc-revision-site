import { describe, expect, it } from "vitest";
import { convertSafe, scenarioByKey, SAFE_SCENARIOS } from "../src/components/graphs/safe-conversion";

const percent2 = (fraction: number) => (fraction * 100).toFixed(2);
const percent1 = (fraction: number) => (fraction * 100).toFixed(1);

describe("SAFE conversion (the course's pre-SAFE pricing method)", () => {
  it("reproduces Session 9 Ex 5 / Assignment 1 exactly", () => {
    const result = convertSafe(scenarioByKey("ex5").deal);
    expect(result.roundPrice).toBe(80);
    expect(result.discountPrice).toBeCloseTo(56, 10);
    expect(result.capPrice).toBe(50);
    expect(result.winner).toBe("cap");
    expect(result.safeShares).toBe(10_000);
    expect(result.investorShares).toBe(37_500);
    expect(result.totalShares).toBe(147_500);
    expect(percent2(result.founderStake)).toBe("67.80");
    expect(percent2(result.safeStake)).toBe("6.78");
    expect(percent2(result.investorStake)).toBe("25.42");
    expect(percent1(result.naiveInvestorStake)).toBe("27.3");
  });

  it("reproduces Sample Final A Q2 (NimbusAI)", () => {
    const result = convertSafe(scenarioByKey("nimbus").deal);
    expect(result.roundPrice).toBe(32);
    expect(result.discountPrice).toBeCloseTo(25.6, 10);
    expect(result.capPrice).toBe(16);
    expect(result.winner).toBe("cap");
    expect(result.safeShares).toBe(62_500);
    expect(result.investorShares).toBe(125_000);
    expect(result.totalShares).toBe(687_500);
    expect(percent1(result.founderStake)).toBe("72.7");
    expect(percent1(result.safeStake)).toBe("9.1");
    expect(percent1(result.investorStake)).toBe("18.2");
    expect(percent1(result.naiveInvestorStake)).toBe("20.0");
  });

  it("reproduces the Moed A 2026 Q2 illustration", () => {
    const result = convertSafe(scenarioByKey("moed").deal);
    expect(result.roundPrice).toBe(9);
    expect(result.discountPrice).toBeCloseTo(6.3, 10);
    expect(result.capPrice).toBe(4);
    expect(result.safeShares).toBe(62_500);
    expect(result.investorShares).toBe(111_111);
    expect(result.totalShares).toBe(1_173_611);
    expect(percent1(result.safeStake)).toBe("5.3");
    expect(percent1(result.investorStake)).toBe("9.5");
    expect(result.postMoney).toBe(10_000_000);
  });

  it("switches to the discount when the round is priced close to the cap", () => {
    const deal = { ...scenarioByKey("ex5").deal, preMoney: 6_000_000 };
    const result = convertSafe(deal);
    // round $60, discount $42, cap $50: the discount is now the lower price
    expect(result.winner).toBe("discount");
    expect(result.safePrice).toBeCloseTo(42, 10);
  });

  it("calls a tie when both terms give the same price", () => {
    // round $100, 50% discount = $50 = the cap price
    const deal = { ...scenarioByKey("ex5").deal, discount: 0.5, preMoney: 10_000_000 };
    expect(convertSafe(deal).winner).toBe("tie");
  });

  it("falls back to the first scenario for an unknown key", () => {
    expect(scenarioByKey("nope")).toBe(SAFE_SCENARIOS[0]);
  });
});
