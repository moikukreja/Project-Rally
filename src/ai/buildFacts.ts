import type { Model } from '../finance/types';
import type { AnalysisFacts } from './types';
import { breakEvenAnalysis, sensitivityAnalysis } from '../finance/sensitivity';
import { compareScenarios } from '../finance/scenarios';
import { INDOOR_BASE, INDOOR_BEST, INDOOR_WORST, OUTDOOR_ALTERNATIVE } from '../scenario/presets';

/** Assemble the compact facts payload from the current model. */
export function buildFacts(model: Model): AnalysisFacts {
  const i = model.inputs;
  const be = breakEvenAnalysis(i);
  const sens = sensitivityAnalysis(i, 0.15).slice(0, 4);
  const scenarios = compareScenarios([INDOOR_WORST, INDOOR_BASE, INDOOR_BEST, OUTDOOR_ALTERNATIVE]);
  const ocf = model.annualOperatingCashFlows;

  return {
    project: `${i.courts}-court ${i.mode} padel club, Dubai`,
    currency: 'AED',
    costOfCapital: i.costOfCapital,
    projectLife: i.projectLife,
    metrics: {
      npv: Math.round(model.metrics.npv),
      irr: model.metrics.irr,
      mirr: model.metrics.mirr,
      pi: model.metrics.profitabilityIndex,
      payback: model.metrics.paybackPeriod,
      discountedPayback: model.metrics.discountedPaybackPeriod,
      arr: model.metrics.arr,
    },
    cashflow: {
      initial: Math.round(model.initialCashFlow),
      terminalYear: Math.round(model.terminalCashFlow),
      year1Operating: Math.round(ocf[0] ?? 0),
      steadyOperating: Math.round(ocf[ocf.length - 1] ?? 0),
    },
    breakEven: {
      utilization: be.breakEvenSteadyUtilization,
      hourlyRate: be.breakEvenHourlyRate,
      baseUtilization: i.steadyUtilization,
      baseHourlyRate: i.blendedHourlyRate,
    },
    sensitivity: sens.map((s) => ({ driver: s.driver, swing: Math.round(s.swing) })),
    scenarios: scenarios.map((s) => ({ label: s.label, npv: Math.round(s.npv), irr: s.irr })),
  };
}
