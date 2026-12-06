import { useState } from "preact/hooks";
import type { VNode } from "preact";
import { useSketch, SketchGraph, Toggle, Slider, MARKER, WASH, INK, INK_SOFT, INK_MUTED } from "./sketch";
import { convertSafe, scenarioByKey, SAFE_SCENARIOS, type SafeDeal, type SafeScenario } from "./safe-conversion";

// Accounting, Session 3 / Session 9 Ex 5: a SAFE converting at a priced round.
//   type: accounting-safe-cap-table
//   scenario: ex5 | nimbus | moed     (optional, default ex5)
// Steps: founders → the SAFE is signed (a liability, no shares) → the round's
// price on the pre-SAFE shares → cap price vs discount price, the lower wins →
// the new investor's shares and the final cap table → explore.
// The maths lives in safe-conversion.ts and is unit-tested against the course's
// own numbers.

type HolderColor = "blue" | "amber" | "green";
interface Holder { key: string; label: string; shares: number; color: HolderColor; price: number | null }

const STEP_COUNT = 6;
const EXPLORE_STEP = STEP_COUNT - 1;

const wholeNumber = (value: number) => Math.round(value).toLocaleString("en-US");
const percentText = (fraction: number) => (fraction >= 1 ? "100%" : `${(fraction * 100).toFixed(2)}%`);
const texNumber = (value: number, decimals = 0) =>
  value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).replace(/,/g, "{,}");

function moneyText(value: number, currency: SafeScenario["currency"], decimals = 0): string {
  const amount = value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return currency === "$" ? `$${amount}` : `${amount} NIS`;
}

function millionsText(value: number, currency: SafeScenario["currency"]): string {
  const amount = (value / 1e6).toLocaleString("en-US", { maximumFractionDigits: 2 });
  return currency === "$" ? `$${amount}M` : `${amount}M NIS`;
}

function stepNotes(scenario: SafeScenario, deal: SafeDeal): string[] {
  const result = convertSafe(deal);
  const money = (value: number, decimals = 0) => moneyText(value, scenario.currency, decimals);
  const discountPercent = Math.round(deal.discount * 100);
  const winnerSentence =
    result.winner === "tie"
      ? `Both give ${money(result.safePrice, 2)}`
      : `The ${result.winner} gives the lower price, so it wins`;
  return [
    `1. ${scenario.founderLabel} hold ${wholeNumber(deal.founderShares)} shares: 100% of the company. The bar's length is the number of shares.`,
    `2. ${scenario.safeLabel.replace(" (SAFE)", "")} pays ${money(deal.safeAmount)} for a SAFE: a ${millionsText(deal.valuationCap, scenario.currency)} cap or a ${discountPercent}% discount, whichever is better for them. Until a priced round it is a liability (cash in, shares owed later), so the cap table does not move yet.`,
    `3. ${scenario.investorLabel} invests ${money(deal.roundInvestment)} at ${money(deal.preMoney)} pre-money. The course prices the round on the shares outstanding before the SAFE converts: ${money(deal.preMoney)} ÷ ${wholeNumber(deal.founderShares)} = ${money(result.roundPrice, 2)} a share.`,
    `4. The SAFE converts at the lower of two prices. Discount: ${money(result.roundPrice, 2)} × ${(1 - deal.discount).toFixed(2)} = ${money(result.discountPrice, 2)}. Cap: ${money(deal.valuationCap)} ÷ ${wholeNumber(deal.founderShares)} = ${money(result.capPrice, 2)}. ${winnerSentence}: ${money(deal.safeAmount)} ÷ ${money(result.safePrice, 2)} = ${wholeNumber(result.safeShares)} shares.`,
    `5. ${scenario.investorLabel} gets ${money(deal.roundInvestment)} ÷ ${money(result.roundPrice, 2)} = ${wholeNumber(result.investorShares)} shares, ${wholeNumber(result.totalShares)} in total. ${scenario.investorLabel} ends at ${percentText(result.investorStake)}, below the naive ${money(deal.roundInvestment)} ÷ ${money(result.postMoney)} post-money = ${percentText(result.naiveInvestorStake)}, because the SAFE's shares dilute the new investor too.`,
    `Your turn. Change the SAFE and the round. Push the pre-money down towards the cap and the discount takes over; raise it and the cap wins by more.`,
  ];
}

function stepTex(step: number, deal: SafeDeal, narrow: boolean): string {
  const result = convertSafe(deal);
  if (step === 0) return "\\text{Ownership} = \\dfrac{\\text{shares held}}{\\text{total shares}}";
  if (step === 1) return "\\text{Dr Cash},\\ \\text{Cr SAFE liability}";
  if (step === 2)
    return `P_{\\text{round}} = ${narrow ? "" : "\\dfrac{\\text{Pre-money}}{\\text{pre-SAFE shares}} = "}\\dfrac{${texNumber(deal.preMoney)}}{${texNumber(deal.founderShares)}} = ${texNumber(result.roundPrice, 2)}`;
  const liveSafePrice = `\\min(${texNumber(result.discountPrice, 2)},\\ ${texNumber(result.capPrice, 2)}) = ${texNumber(result.safePrice, 2)}`;
  if (step === 3 || step === EXPLORE_STEP)
    return narrow
      ? `P_{\\text{SAFE}} = ${liveSafePrice}`
      : `P_{\\text{SAFE}} = \\min\\!\\left(P_{\\text{round}}(1-d),\\ \\dfrac{\\text{Cap}}{\\text{pre-SAFE shares}}\\right) = ${liveSafePrice}`;
  if (step === 4)
    return `\\text{New shares} = ${narrow ? "" : "\\dfrac{\\text{Investment}}{P_{\\text{round}}} = "}\\dfrac{${texNumber(deal.roundInvestment)}}{${texNumber(result.roundPrice, 2)}} = ${texNumber(result.investorShares)}`;
  return "";
}

export default function AccountingSafeCapTable(props: { scenario?: string }): VNode {
  const initial = scenarioByKey(props.scenario);
  const [scenarioKey, setScenarioKey] = useState(initial.key);
  const [safeMillions, setSafeMillions] = useState(initial.deal.safeAmount / 1e6);
  const [capMillions, setCapMillions] = useState(initial.deal.valuationCap / 1e6);
  const [discountPercent, setDiscountPercent] = useState(initial.deal.discount * 100);
  const [investMillions, setInvestMillions] = useState(initial.deal.roundInvestment / 1e6);
  const [preMillions, setPreMillions] = useState(initial.deal.preMoney / 1e6);
  const scenario = scenarioByKey(scenarioKey);

  const pickScenario = (key: string) => {
    const next = scenarioByKey(key);
    setScenarioKey(next.key);
    setSafeMillions(next.deal.safeAmount / 1e6);
    setCapMillions(next.deal.valuationCap / 1e6);
    setDiscountPercent(next.deal.discount * 100);
    setInvestMillions(next.deal.roundInvestment / 1e6);
    setPreMillions(next.deal.preMoney / 1e6);
  };

  const sketch = useSketch({ stepCount: STEP_COUNT, domains: [{ xMin: 0, xMax: 1, yMin: 0, yMax: 1 }], maxWidth: 620, aspect: 0.52, minHeight: 318, maxHeight: 330, padding: { left: 6, right: 6, top: 8, bottom: 6 } });
  const { step, narrow } = sketch;
  const frame = sketch.frames[0];
  const exploring = step === EXPLORE_STEP;
  const deal: SafeDeal = exploring
    ? {
        founderShares: scenario.deal.founderShares,
        safeAmount: safeMillions * 1e6,
        valuationCap: capMillions * 1e6,
        discount: discountPercent / 100,
        roundInvestment: investMillions * 1e6,
        preMoney: preMillions * 1e6,
      }
    : scenario.deal;
  const result = convertSafe(deal);
  const scenarioFinal = convertSafe(scenario.deal);
  const roundDone = exploring || step >= 2;
  const safeConverted = exploring || step >= 3;
  const investorIn = exploring || step >= 4;
  const money = (value: number, decimals = 0) => moneyText(value, scenario.currency, decimals);

  const width = frame.right - frame.left;
  const left = frame.left;
  const fontSize = narrow ? 11.5 : 12.5;
  const parts: VNode[] = [];
  const text = (x: number, y: number, content: string, options: { color?: string; weight?: number; size?: number; anchor?: string; mono?: boolean } = {}) => (
    <text x={x} y={y} text-anchor={options.anchor ?? "start"} style={`font:${options.weight ?? 400} ${options.size ?? fontSize}px var(${options.mono ? "--font-mono" : "--font-ui"});fill:${options.color ?? INK}`}>{content}</text>
  );
  // A bar that glides: a unit rect scaled and moved by a CSS transform.
  const glidingBar = (x: number, y: number, barWidth: number, barHeight: number, fill: string, key: string, opacity = 1) => (
    <rect key={key} x={0} y={0} width={1} height={barHeight} style={`fill:${fill};opacity:${opacity};transform:translate(${x}px,${y}px) scaleX(${Math.max(0, barWidth)});transform-origin:0 0;transition:transform 520ms ease, opacity 300ms`} />
  );

  // 1. Price per share: the round's price, then the SAFE's two candidate prices.
  const priceTop = frame.top + 14;
  parts.push(text(left, priceTop, "Price per share", { weight: 700, size: 13 }));
  const labelWidth = narrow ? 96 : 128;
  const valueWidth = narrow ? 78 : 92;
  const barLeft = left + labelWidth;
  const barSpace = width - labelWidth - valueWidth;
  const priceRows = [
    { key: "round", label: "Round price", price: result.roundPrice, color: "green" as const, show: roundDone, winner: false, loser: false },
    { key: "discount", label: "SAFE: discount", price: result.discountPrice, color: "amber" as const, show: safeConverted, winner: result.winner !== "cap", loser: result.winner === "cap" },
    { key: "cap", label: "SAFE: cap", price: result.capPrice, color: "amber" as const, show: safeConverted, winner: result.winner !== "discount", loser: result.winner === "discount" },
  ];
  const maxPrice = Math.max(...priceRows.map((row) => row.price));
  if (!roundDone) {
    parts.push(text(left, priceTop + 26, "not set until a priced round", { color: INK_SOFT }));
    if (step === 1) parts.push(text(left, priceTop + 50, `SAFE: ${money(deal.safeAmount)} owed as shares later (a liability)`, { weight: 600, color: MARKER.amber }));
  }
  priceRows.forEach((row, index) => {
    if (!row.show) return;
    const y = priceTop + 10 + index * 24;
    const barWidth = (row.price / maxPrice) * barSpace;
    parts.push(text(left, y + 13, row.label, { weight: 600, color: MARKER[row.color] }));
    parts.push(glidingBar(barLeft, y, barWidth, 17, WASH[row.color], `p-${row.key}`, row.loser ? 0.45 : 1));
    parts.push(<rect x={barLeft} y={y} width={Math.max(0, barWidth)} height={17} style={`fill:none;stroke:${MARKER[row.color]};stroke-width:${row.winner ? 2 : 0.8};opacity:${row.loser ? 0.45 : 1};transition:all 520ms`} />);
    const valueLabel = `${money(row.price, 2)}${row.winner ? " ✓" : ""}`;
    parts.push(text(left + width, y + 13, valueLabel, { mono: true, anchor: "end", weight: row.winner ? 700 : 400, color: row.loser ? INK_SOFT : row.winner ? MARKER.amber : INK }));
  });

  // 2. Shares bar: length proportional to the share count.
  const holders: Holder[] = [
    { key: "founders", label: scenario.founderLabel, shares: deal.founderShares, color: "blue", price: null },
    { key: "safe", label: scenario.safeLabel, shares: safeConverted ? result.safeShares : 0, color: "amber", price: safeConverted ? result.safePrice : null },
    { key: "investor", label: scenario.investorLabel, shares: investorIn ? result.investorShares : 0, color: "green", price: investorIn ? result.roundPrice : null },
  ];
  const totalShares = holders.reduce((sum, holder) => sum + holder.shares, 0);
  // The SAFE converts as the round closes, so there is no real cap table with
  // the SAFE in and the new investor out: hide the % until both are in.
  const showPercents = !safeConverted || investorIn;
  const sharesTop = priceTop + 98;
  const barHeight = 30;
  const scaleMax = (exploring ? result.totalShares : scenarioFinal.totalShares) * 1.02;
  const pixels = (shares: number) => (shares / scaleMax) * width;
  parts.push(text(left, sharesTop, showPercents ? `Shares outstanding: ${wholeNumber(totalShares)}` : `Shares so far: ${wholeNumber(totalShares)} (round still to add)`, { weight: 700, size: 13 }));
  let cursor = left;
  const barTop = sharesTop + 8;
  holders.forEach((holder) => {
    const segmentWidth = pixels(holder.shares);
    parts.push(glidingBar(cursor, barTop, segmentWidth, barHeight, WASH[holder.color], `s-${holder.key}`));
    if (segmentWidth > 1) parts.push(<rect x={cursor} y={barTop} width={segmentWidth} height={barHeight} style={`fill:none;stroke:${MARKER[holder.color]};stroke-width:1;transition:all 520ms`} />);
    if (showPercents && segmentWidth > 46) parts.push(<g style="pointer-events:none">{text(cursor + segmentWidth / 2, barTop + 20, percentText(holder.shares / totalShares), { anchor: "middle", weight: 700, size: 12, color: MARKER[holder.color] })}</g>);
    cursor += segmentWidth;
  });
  if (step === 1) {
    // The SAFE is signed but has no shares yet: an empty, dashed slot.
    const slotWidth = Math.max(0, left + width - cursor - 2);
    parts.push(<rect x={cursor + 2} y={barTop} width={slotWidth} height={barHeight} style={`fill:none;stroke:${MARKER.amber};stroke-width:1.2;stroke-dasharray:5 4`} />);
    parts.push(text(cursor + 2 + slotWidth / 2, barTop + 20, "?", { anchor: "middle", weight: 700, size: 13, color: MARKER.amber }));
  }

  // 3. The cap table.
  const tableTop = barTop + barHeight + 26;
  const rowHeight = 21;
  const sharesColumn = left + width * (narrow ? 0.55 : 0.56);
  const percentColumn = left + width * (narrow ? 0.75 : 0.76);
  const priceColumn = left + width;
  parts.push(text(left, tableTop, "holder", { size: 11.5, weight: 600, color: INK_SOFT }));
  parts.push(text(sharesColumn, tableTop, "shares", { size: 11.5, weight: 600, color: INK_SOFT, anchor: "end" }));
  parts.push(text(percentColumn, tableTop, "%", { size: 11.5, weight: 600, color: INK_SOFT, anchor: "end" }));
  parts.push(text(priceColumn, tableTop, narrow ? "price" : "price paid", { size: 11.5, weight: 600, color: INK_SOFT, anchor: "end" }));
  const rows = holders.filter((holder) => holder.shares > 0);
  rows.forEach((holder, rowIndex) => {
    const y = tableTop + (rowIndex + 1) * rowHeight;
    parts.push(<rect x={left} y={y - 14} width={width} height={rowHeight - 2} style={`fill:${rowIndex % 2 ? "none" : WASH.grey};opacity:0.5`} />);
    parts.push(text(left + 4, y, holder.label, { weight: 600, color: MARKER[holder.color] }));
    parts.push(text(sharesColumn, y, wholeNumber(holder.shares), { mono: true, anchor: "end" }));
    parts.push(text(percentColumn, y, showPercents ? percentText(holder.shares / totalShares) : "…", { mono: true, anchor: "end", color: showPercents ? INK : INK_SOFT }));
    parts.push(text(priceColumn, y, holder.price === null ? "-" : money(holder.price, 2), { mono: true, anchor: "end", color: holder.price === null ? INK_SOFT : INK }));
  });
  const totalY = tableTop + (rows.length + 1) * rowHeight;
  parts.push(<line x1={left} y1={totalY - 15} x2={left + width} y2={totalY - 15} style={`stroke:${INK_MUTED};stroke-width:0.8`} />);
  parts.push(text(left + 4, totalY, "Total", { weight: 700 }));
  parts.push(text(sharesColumn, totalY, wholeNumber(totalShares), { mono: true, anchor: "end", weight: 700 }));
  if (showPercents) parts.push(text(percentColumn, totalY, "100%", { mono: true, anchor: "end", weight: 700 }));

  if (investorIn) {
    parts.push(text(left, totalY + 24, `${scenario.investorLabel}: ${percentText(result.investorStake)} actual vs ${percentText(result.naiveInvestorStake)} naive${narrow ? "" : " (investment ÷ post-money)"}`, { size: narrow ? 11 : 12, color: MARKER.green, weight: 600 }));
  }

  const note = stepNotes(scenario, deal)[step];
  return (
    <SketchGraph
      sketch={sketch}
      note={note}
      tex={stepTex(step, deal, narrow)}
      footnote={`Numbers from ${scenario.source}. The course's method: the round is priced on the shares before the SAFE converts, and the SAFE takes the lower of the cap and discount prices. Shares are whole shares, rounded down.`}
      ariaLabel={`Cap table, ${scenario.label}. ${rows.map((holder) => `${holder.label}: ${wholeNumber(holder.shares)} shares${showPercents ? `, ${percentText(holder.shares / totalShares)}` : ""}`).join("; ")}.${safeConverted ? ` SAFE converts at ${money(result.safePrice, 2)} (${result.winner === "tie" ? "cap and discount equal" : `the ${result.winner} wins`}).` : ""}`}
      top={<Toggle label="Worked example" active={scenario.key} onPick={pickScenario} options={SAFE_SCENARIOS.map((option) => ({ key: option.key, label: option.label }))} />}
      explore={
        <div class="graph-sliders">
          <Slider label={`SAFE amount (${scenario.currency} M)`} value={safeMillions} min={0.05} max={3} step={0.05} onInput={setSafeMillions} suffix="M" />
          <Slider label={`Valuation cap (${scenario.currency} M)`} value={capMillions} min={0.5} max={30} step={0.5} onInput={setCapMillions} suffix="M" />
          <Slider label="Discount" value={discountPercent} min={0} max={50} step={5} onInput={setDiscountPercent} suffix="%" />
          <Slider label={`Round investment (${scenario.currency} M)`} value={investMillions} min={0.5} max={10} step={0.5} onInput={setInvestMillions} suffix="M" />
          <Slider label={`Pre-money (${scenario.currency} M)`} value={preMillions} min={1} max={40} step={0.5} onInput={setPreMillions} suffix="M" />
        </div>
      }
    >
      {parts}
    </SketchGraph>
  );
}
