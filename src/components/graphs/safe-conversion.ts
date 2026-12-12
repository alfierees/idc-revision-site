// Accounting, SAFE conversion at a priced round, using the course's method
// (professor-confirmed, see Session 9 Ex 5 and Assignment 1):
//   - the new round's price = pre-money ÷ shares outstanding BEFORE the SAFE
//     converts (the founders' shares);
//   - the SAFE converts at the lower of the discounted round price and the cap
//     price (cap ÷ the same pre-SAFE shares);
//   - the SAFE's shares then dilute everyone, the new investor included, so the
//     new investor ends below the naive investment ÷ post-money stake.
// Share counts are whole shares, rounded down (111,111 in the Moed A example).

export interface SafeDeal {
  founderShares: number;
  safeAmount: number;
  valuationCap: number;
  discount: number; // a fraction: 0.3 for a 30% discount
  roundInvestment: number;
  preMoney: number;
}

export type SafeWinner = "cap" | "discount" | "tie";

export interface SafeConversion {
  roundPrice: number;
  discountPrice: number;
  capPrice: number;
  safePrice: number;
  winner: SafeWinner;
  safeShares: number;
  investorShares: number;
  totalShares: number;
  founderStake: number;
  safeStake: number;
  investorStake: number;
  postMoney: number;
  naiveInvestorStake: number;
}

export function convertSafe(deal: SafeDeal): SafeConversion {
  const roundPrice = deal.preMoney / deal.founderShares;
  const discountPrice = roundPrice * (1 - deal.discount);
  const capPrice = deal.valuationCap / deal.founderShares;
  const safePrice = Math.min(discountPrice, capPrice);
  const priceGap = capPrice - discountPrice;
  const winner: SafeWinner = Math.abs(priceGap) < 1e-9 ? "tie" : priceGap < 0 ? "cap" : "discount";
  const safeShares = Math.floor(deal.safeAmount / safePrice + 1e-9);
  const investorShares = Math.floor(deal.roundInvestment / roundPrice + 1e-9);
  const totalShares = deal.founderShares + safeShares + investorShares;
  const postMoney = deal.preMoney + deal.roundInvestment;
  return {
    roundPrice,
    discountPrice,
    capPrice,
    safePrice,
    winner,
    safeShares,
    investorShares,
    totalShares,
    founderStake: deal.founderShares / totalShares,
    safeStake: safeShares / totalShares,
    investorStake: investorShares / totalShares,
    postMoney,
    naiveInvestorStake: deal.roundInvestment / postMoney,
  };
}

export interface SafeScenario {
  key: string;
  label: string;
  source: string;
  currency: "$" | "NIS";
  founderLabel: string;
  safeLabel: string;
  investorLabel: string;
  deal: SafeDeal;
}

// The course's three SAFE conversions, with the numbers exactly as set.
export const SAFE_SCENARIOS: SafeScenario[] = [
  {
    key: "ex5",
    label: "Session 9 Ex 5",
    source: "Session 9 Ex 5 and Assignment 1 (ABC Inc.)",
    currency: "$",
    founderLabel: "Founders",
    safeLabel: "Investor A (SAFE)",
    investorLabel: "Investor B",
    deal: { founderShares: 100_000, safeAmount: 500_000, valuationCap: 5_000_000, discount: 0.3, roundInvestment: 3_000_000, preMoney: 8_000_000 },
  },
  {
    key: "nimbus",
    label: "Sample Final A",
    source: "Sample Final A, Q2 (NimbusAI)",
    currency: "$",
    founderLabel: "Founders",
    safeLabel: "Investor A (SAFE)",
    investorLabel: "Investor B",
    deal: { founderShares: 500_000, safeAmount: 1_000_000, valuationCap: 8_000_000, discount: 0.2, roundInvestment: 4_000_000, preMoney: 16_000_000 },
  },
  {
    key: "moed",
    label: "Moed A 2026",
    source: "Moed A 2026, Q2 (the illustration under the official answer)",
    currency: "NIS",
    founderLabel: "Founders",
    safeLabel: "Angel (SAFE)",
    investorLabel: "VC (Series A)",
    deal: { founderShares: 1_000_000, safeAmount: 250_000, valuationCap: 4_000_000, discount: 0.3, roundInvestment: 1_000_000, preMoney: 9_000_000 },
  },
];

export function scenarioByKey(key: string | undefined): SafeScenario {
  return SAFE_SCENARIOS.find((scenario) => scenario.key === key) ?? SAFE_SCENARIOS[0];
}
