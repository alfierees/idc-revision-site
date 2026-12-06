import { useState } from "preact/hooks";
import type { VNode } from "preact";
import { useSketch, SketchGraph, Toggle, Slider, MARKER, WASH, INK, INK_SOFT, INK_MUTED } from "./sketch";
import {
  ATTRIBUTION_MODELS,
  HEALTH_INSURANCE_JOURNEY,
  creditRange,
  creditShares,
  journeyOfLength,
  modelByKey,
  percentLabel,
  type FunnelStage,
  type ModelKey,
} from "./attribution-models";

// Digital Marketing, lec-02a (Buhalis & Volchek) and lec-10 (data & measurement):
// who gets the credit for a sale?
//   type: dm-attribution
// Steps: the reading's Fig. 4 journey → first click → last click → linear
// (fair share) → U-shape → time-decay → explore (any rule, shorter journeys,
// all five rules side by side). The credit maths lives in attribution-models.ts.

const STEP_MODELS: (ModelKey | null)[] = [null, "first-click", "last-click", "linear", "u-shape", "time-decay"];
const STEP_COUNT = STEP_MODELS.length + 1;
const EXPLORE_STEP = STEP_COUNT - 1;
const FULL_LENGTH = HEALTH_INSURANCE_JOURNEY.length;

const STAGE_COLOR: Record<FunnelStage, keyof typeof MARKER> = {
  Awareness: "blue",
  Interest: "purple",
  Desire: "amber",
  Action: "green",
};

const texPercent = (share: number) => percentLabel(share).replace("%", "\\%");

function modelTex(model: ModelKey | null, length: number, narrow: boolean): string {
  if (model === null) return narrow ? "\\textstyle\\sum_i \\text{credit}_i = 100\\%" : "\\text{credit}_1 + \\text{credit}_2 + \\dots + \\text{credit}_n = 100\\%";
  if (length === 1) return "\\text{one touchpoint: credit} = 100\\%";
  if (model === "first-click") return "\\text{credit}_{\\text{first}} = 100\\%,\\ \\text{the rest } 0\\%";
  if (model === "last-click") return "\\text{credit}_{\\text{last}} = 100\\%,\\ \\text{the rest } 0\\%";
  if (model === "linear") return `\\text{credit}_i = \\dfrac{100\\%}{n} = \\dfrac{100\\%}{${length}} = ${texPercent(1 / length)}`;
  if (model === "u-shape") {
    if (length === 2) return "\\text{no middle: } 50\\% + 50\\%";
    const middleCount = length - 2;
    return `40\\% + ${middleCount === 1 ? "20\\%" : `${middleCount} \\times ${texPercent(0.2 / middleCount)}`} + 40\\% = 100\\%`;
  }
  const weights = Array.from({ length }, (_, index) => Math.pow(2, index));
  const weightSum = weights.reduce((sum, weight) => sum + weight, 0);
  const lastShare = `\\tfrac{${weights[length - 1]}}{${weightSum}} = ${texPercent(weights[length - 1] / weightSum)}`;
  return narrow ? `${weights.join(":")} \\Rightarrow ${lastShare}` : `\\text{weights } ${weights.join(":")} \\Rightarrow \\text{last} = ${lastShare}`;
}

function stepNote(step: number, exploreModel: ModelKey, length: number): string {
  const notes = [
    "Fig. 4 of the Buhalis & Volchek reading: someone buys health insurance after five touchpoints, from a magazine ad (Awareness) to the insurer's own website (Action). Which one earned the sale? An attribution rule decides how 100% of the credit is split.",
    "First click: the first contact, the magazine ad, gets 100%. Simple, but it ignores everything that happened after the first touch. (lec-10 adds that click-based tracking misses offline touches like this ad; it is counted here so you can see the rule.)",
    "Last click: the last touch before the sale, the insurer's own website, gets 100%. Also simple, but it ignores all earlier activity and treats every click as equal. Single-touch rules suit short journeys; this one has five touches.",
    "Linear, the course's fair or weighted share: every touchpoint gets an equal 20%. Closer to reality, since every touch can add value, but not every interaction is equally valuable.",
    "U-shape, a rule-based weighting: 40% to the first touch, 40% to the last, and the remaining 20% split across the three in between (6.7% each).",
    "Time-decay: the closer a touchpoint is to conversion, the more weight it gets. Here each step back from the sale halves the weight, so the own website gets 51.6% and the magazine ad 3.2%.",
  ];
  if (step < EXPLORE_STEP) return notes[step];
  const journey = journeyOfLength(HEALTH_INSURANCE_JOURNEY, length);
  if (length === 1) return `Your turn. With one touchpoint (${journey[0].shortLabel.toLowerCase()}) every rule gives it 100%: attribution only becomes a choice once the journey has more than one touch. Lengthen the journey again.`;
  const range = creditRange(0, length);
  return `Your turn. Same sale, ${length} touchpoints: depending on the rule, the ${journey[0].shortLabel.toLowerCase()} gets anywhere from ${percentLabel(range.low)} to ${percentLabel(range.high)}. Pick a rule (now: ${modelByKey(exploreModel).name.toLowerCase()}) or drop the earliest touches.`;
}

export default function DmAttribution(): VNode {
  const [exploreModel, setExploreModel] = useState<ModelKey>("u-shape");
  const [journeyLength, setJourneyLength] = useState(FULL_LENGTH);

  const sketch = useSketch({ stepCount: STEP_COUNT, domains: [{ xMin: 0, xMax: 1, yMin: 0, yMax: 1 }], maxWidth: 620, aspect: 0.45, minHeight: 280, maxHeight: 284, padding: { left: 6, right: 6, top: 8, bottom: 6 } });
  const { step, narrow } = sketch;
  const frame = sketch.frames[0];
  const exploring = step === EXPLORE_STEP;
  const model: ModelKey | null = exploring ? exploreModel : STEP_MODELS[step];
  const length = exploring ? journeyLength : FULL_LENGTH;
  const firstKept = FULL_LENGTH - length;
  const shares = model === null ? null : creditShares(model, length);
  const shareFor = (touchIndex: number) => (shares === null || touchIndex < firstKept ? 0 : shares[touchIndex - firstKept]);

  const width = frame.right - frame.left;
  const left = frame.left;
  const fontSize = narrow ? 11.5 : 12.5;
  const parts: VNode[] = [];
  const text = (x: number, y: number, content: string, options: { color?: string; weight?: number; size?: number; anchor?: string; mono?: boolean } = {}) => (
    <text x={x} y={y} text-anchor={options.anchor ?? "start"} style={`font:${options.weight ?? 400} ${options.size ?? fontSize}px var(${options.mono ? "--font-mono" : "--font-ui"});fill:${options.color ?? INK}`}>{content}</text>
  );

  // Header.
  const headerY = frame.top + 14;
  parts.push(text(left, headerY, narrow ? "Touchpoints, in order" : "Touchpoints, in the order the customer met them", { weight: 700, size: 13 }));
  parts.push(text(left + width, headerY, model === null ? "credit: ?" : modelByKey(model).name, { weight: 700, size: 13, anchor: "end", color: model === null ? INK_SOFT : MARKER.red }));

  // One row per touchpoint: label, stage, and a bar for its share of the sale.
  const labelWidth = narrow ? 136 : 240;
  const valueWidth = narrow ? 44 : 56;
  const barLeft = left + labelWidth;
  const barSpace = Math.max(20, width - labelWidth - valueWidth);
  const rowHeight = 42;
  const rowsTop = headerY + 14;
  HEALTH_INSURANCE_JOURNEY.forEach((touch, touchIndex) => {
    const y = rowsTop + touchIndex * rowHeight;
    const inJourney = touchIndex >= firstKept;
    const color = MARKER[STAGE_COLOR[touch.stage]];
    const share = shareFor(touchIndex);
    const opacity = inJourney ? 1 : 0.35;
    parts.push(<rect x={left} y={y} width={width} height={rowHeight - 6} style={`fill:${touchIndex % 2 ? "none" : WASH.grey};opacity:0.6`} />);
    parts.push(<g style={`opacity:${opacity};transition:opacity 300ms`}>
      {text(left + 6, y + 15, `${touchIndex + 1}. ${touch.shortLabel}`, { weight: 700, color })}
      {text(left + 6, y + 30, narrow ? touch.stage : `${touch.stage} · ${touch.channel}`, { size: narrow ? 10.5 : 11, color: INK_SOFT })}
    </g>);
    if (!inJourney) {
      parts.push(text(barLeft + 4, y + 22, "not in this journey", { size: 11, color: INK_SOFT }));
      return;
    }
    const barWidth = share * barSpace;
    parts.push(<rect key={`bar-${touch.key}`} x={0} y={0} width={1} height={20} style={`fill:${WASH.red};transform:translate(${barLeft}px,${y + 8}px) scaleX(${Math.max(0, barWidth)});transform-origin:0 0;transition:transform 520ms ease`} />);
    parts.push(<rect x={barLeft} y={y + 8} width={Math.max(0, barWidth)} height={20} style={`fill:none;stroke:${MARKER.red};stroke-width:${share > 0 ? 1 : 0};transition:all 520ms`} />);
    parts.push(text(left + width - 4, y + 23, shares === null ? "?" : percentLabel(share), { mono: true, anchor: "end", weight: share >= 0.4 ? 700 : 400, color: shares === null ? INK_SOFT : share > 0 ? INK : INK_MUTED }));
  });

  // The sale at the bottom of the funnel.
  const saleY = rowsTop + FULL_LENGTH * rowHeight + 12;
  parts.push(<line x1={left} y1={saleY - 10} x2={left + width} y2={saleY - 10} style={`stroke:${INK_MUTED};stroke-width:0.8`} />);
  parts.push(text(left + 6, saleY + 6, narrow ? "→ Sale: policy bought" : "→ Conversion: the policy is bought (100% of the credit to share out)", { weight: 700, color: MARKER.green }));

  const journey = journeyOfLength(HEALTH_INSURANCE_JOURNEY, length);
  const ariaLabel = `Attribution, ${model === null ? "no rule yet" : modelByKey(model).name}, ${length} touchpoints. ${journey
    .map((touch, index) => `${touch.shortLabel} (${touch.stage}): ${shares === null ? "credit not assigned" : percentLabel(shares[index])}`)
    .join("; ")}.`;

  return (
    <SketchGraph
      sketch={sketch}
      note={stepNote(step, exploreModel, journeyLength)}
      tex={modelTex(model, length, narrow)}
      ariaLabel={ariaLabel}
      footnote="Journey: Fig. 4 of Buhalis & Volchek (2021), the lec-02a reading (it also shows a social-media video ad, an agency visit and a phone chat that are not joined to the path, so they are left out). The course only says time-decay gives more weight closer to conversion; halving per step is an illustrative choice."
      explore={
        <div class="attr-explore">
          <Toggle label="Attribution rule" active={exploreModel} onPick={(key) => setExploreModel(key as ModelKey)} options={ATTRIBUTION_MODELS.map((option) => ({ key: option.key, label: option.name }))} />
          <div class="graph-sliders">
            <Slider label="Touchpoints in the journey" value={journeyLength} min={1} max={FULL_LENGTH} step={1} onInput={setJourneyLength} />
          </div>
          <div class="xl-table-wrap">
            <table class="xl-table attr-table">
              <caption class="attr-caption">All five rules on the same {length === 1 ? "one-touch" : `${length}-touch`} journey</caption>
              <thead>
                <tr>
                  <th scope="col">Touchpoint</th>
                  {ATTRIBUTION_MODELS.map((option) => (
                    <th scope="col" class={`xl-num${option.key === exploreModel ? " attr-col-on" : ""}`}>
                      <abbr title={option.name}>{option.shortName}</abbr>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {journey.map((touch, rowIndex) => (
                  <tr>
                    <th scope="row">{touch.shortLabel}</th>
                    {ATTRIBUTION_MODELS.map((option) => (
                      <td class={`xl-num${option.key === exploreModel ? " attr-col-on" : ""}`}>{percentLabel(creditShares(option.key, length)[rowIndex])}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      }
    >
      {parts}
    </SketchGraph>
  );
}
