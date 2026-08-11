// ---------------------------------------------------------------------------
// Project Rally — scenario analysis (best / base / worst) and alternative
// comparison. Thin orchestration over computeModel; the heavy lifting lives
// in the engine so every scenario is computed by exactly the same code path.
// ---------------------------------------------------------------------------

import type { ProjectInputs } from './types';
import { computeModel } from './engine';

export interface ScenarioResult {
  id: string;
  label: string;
  npv: number;
  irr: number;
  mirr: number;
  paybackPeriod: number | null;
  discountedPaybackPeriod: number | null;
  profitabilityIndex: number;
  arr: number;
}

export function summariseScenario(inputs: ProjectInputs): ScenarioResult {
  const { metrics } = computeModel(inputs);
  return {
    id: inputs.id,
    label: inputs.label,
    npv: metrics.npv,
    irr: metrics.irr,
    mirr: metrics.mirr,
    paybackPeriod: metrics.paybackPeriod,
    discountedPaybackPeriod: metrics.discountedPaybackPeriod,
    profitabilityIndex: metrics.profitabilityIndex,
    arr: metrics.arr,
  };
}

/** Compare a set of cases (e.g. best/base/worst, or indoor vs outdoor). */
export function compareScenarios(cases: ProjectInputs[]): ScenarioResult[] {
  return cases.map(summariseScenario);
}
