import type { AnalysisFacts, Verdict } from './types';
import { fmtAED, fmtAEDc, fmtPct, fmtYears } from '../lib/format';

/**
 * Deterministic, model-aware fallback analysis. Used when the live Claude
 * endpoint is unavailable (local dev, or a deploy without an API key) so the
 * public link always shows a meaningful, numbers-grounded analysis. It mirrors
 * the exact format Claude is asked to produce.
 */
export function demoAnalysis(f: AnalysisFacts): string {
  const r = f.costOfCapital;
  const { npv, irr, pi } = f.metrics;
  const margin = irr - r;

  let verdict: Verdict;
  let confidence: 'Low' | 'Medium' | 'High';
  if (npv > 0 && margin > 0.03 && pi > 1.1) {
    verdict = 'Accept';
    confidence = 'High';
  } else if (npv < -100_000 && irr < r) {
    verdict = 'Reject';
    confidence = 'High';
  } else {
    verdict = 'Review Further';
    confidence = 'Medium';
  }

  const topDriver = f.sensitivity[0]?.driver ?? 'utilization';
  const outdoor = f.scenarios.find((s) => /outdoor/i.test(s.label));
  const base = f.scenarios.find((s) => /base/i.test(s.label));
  const best = f.scenarios.find((s) => /best/i.test(s.label));
  const worst = f.scenarios.find((s) => /worst/i.test(s.label));
  const outdoorDominates = outdoor && base && outdoor.npv > base.npv && outdoor.irr > base.irr;

  const beU = f.breakEven.utilization;
  const cushion = beU !== null ? f.breakEven.baseUtilization - beU : null;

  return `@@VERDICT: ${verdict} @@CONFIDENCE: ${confidence}@@

## In plain English
The ${f.project} needs about ${fmtAEDc(-f.cashflow.initial)} upfront. Against a ${fmtPct(r, 0)} required return, it produces an NPV of **${fmtAED(npv)}** and an IRR of **${fmtPct(irr)}** — ${margin >= 0 ? `${fmtPct(margin, 1)} above the hurdle` : `${fmtPct(-margin, 1)} below the hurdle`}. It recovers the outlay in about ${fmtYears(f.metrics.payback)} undiscounted, and ${f.metrics.discountedPayback === null ? 'does not fully recover on a discounted basis within its life' : `${fmtYears(f.metrics.discountedPayback)} once the time value of money is applied`}. A profitability index of ${pi.toFixed(2)} means roughly ${fmtAED((pi - 1) * -f.cashflow.initial)} of value ${pi >= 1 ? 'created' : 'destroyed'} per project.

## Key risks
**Financial.** The result is ${Math.abs(npv) < 400_000 ? 'marginal' : npv > 0 ? 'positive but not comfortable' : 'negative'} — small assumption changes move it a lot. **${topDriver}** is the single biggest swing factor${cushion !== null ? `, and the break-even utilization of ${fmtPct(beU!, 1)} sits only ${fmtPct(Math.max(0, cushion), 1)} below the base case, so the margin of safety is thin` : ''}. Energy (air-conditioning) and rent are large fixed commitments regardless of demand.
**Non-financial.** Demand depends on a fast-growing but young padel market; new competitor courts, softer-than-expected membership uptake, and Dubai's summer heat (a direct hit to any outdoor concept) all sit outside the base numbers.

## Alternatives & scenarios
The scenario spread is wide: ${worst ? `worst ${fmtAEDc(worst.npv)}` : ''}${base ? ` · base ${fmtAEDc(base.npv)}` : ''}${best ? ` · best ${fmtAEDc(best.npv)}` : ''}. ${outdoorDominates ? `Notably, the leaner **outdoor** alternative shows a higher NPV (${fmtAEDc(outdoor!.npv)}) *and* a higher IRR (${fmtPct(outdoor!.irr)}) than the indoor base case — it is more capital-efficient. But those numbers do not price outdoor's summer-closure and weather risk, so the two are not directly comparable.` : `The alternatives should be weighed on both absolute value (NPV) and capital efficiency (IRR), not one alone.`}

## Recommendation
**${verdict}.** ${verdict === 'Accept' ? 'The returns clear the hurdle with a genuine cushion.' : verdict === 'Reject' ? 'The economics do not support proceeding as configured.' : 'The base case clears its hurdle only narrowly, and a more capital-efficient alternative exists, so the decision turns on assumptions rather than a clear margin.'} Before committing, pressure-test **${topDriver}** and pricing, and consider a phased or hybrid build. This is advisory — the deterministic figures above are the source of truth, and the final call rests with the analyst.`;
}
