// ---------------------------------------------------------------------------
// Project Rally — sensitivity analysis and break-even solvers
// One-at-a-time (OAT) sensitivity produces the tornado chart; the break-even
// solvers find the driver value at which NPV crosses zero.
// ---------------------------------------------------------------------------

import type { ProjectInputs } from './types';
import { computeModel } from './engine';

export interface SensitivityBar {
  driver: string;
  lowValue: number; // NPV when the driver is shifted down
  highValue: number; // NPV when the driver is shifted up
  baseValue: number; // NPV at the base case
  swing: number; // |high - low| — used to rank the tornado
}

type Adjuster = (inputs: ProjectInputs, factor: number) => ProjectInputs;

/** Each driver knows how to apply a multiplicative shock to a clone of inputs. */
const DRIVERS: { driver: string; adjust: Adjuster }[] = [
  {
    driver: 'Utilization',
    adjust: (i, f) => ({ ...i, utilization: i.utilization.map((u) => u * f) }),
  },
  {
    driver: 'Hourly rate',
    adjust: (i, f) => ({ ...i, blendedHourlyRate: i.blendedHourlyRate * f }),
  },
  {
    driver: 'Capex (initial)',
    adjust: (i, f) => ({ ...i, initialInvestment: i.initialInvestment * f }),
  },
  {
    driver: 'Variable cost %',
    adjust: (i, f) => ({ ...i, variableCostPctOfRevenue: i.variableCostPctOfRevenue * f }),
  },
  {
    driver: 'Fixed costs',
    adjust: (i, f) => ({ ...i, fixedOperatingCosts: i.fixedOperatingCosts * f }),
  },
  {
    driver: 'Cost of capital',
    adjust: (i, f) => ({ ...i, costOfCapital: i.costOfCapital * f }),
  },
];

/**
 * One-at-a-time sensitivity: shock each driver by ±`pct` and record the NPV.
 * Returned sorted by swing, descending — exactly the tornado-chart order.
 */
export function sensitivityAnalysis(inputs: ProjectInputs, pct = 0.15): SensitivityBar[] {
  const baseValue = computeModel(inputs).metrics.npv;
  const bars = DRIVERS.map(({ driver, adjust }) => {
    const down = computeModel(adjust(inputs, 1 - pct)).metrics.npv;
    const up = computeModel(adjust(inputs, 1 + pct)).metrics.npv;
    return {
      driver,
      lowValue: down,
      highValue: up,
      baseValue,
      swing: Math.abs(up - down),
    };
  });
  return bars.sort((a, b) => b.swing - a.swing);
}

/** Generic bisection root-finder for NPV(driver) = 0 over [lo, hi]. */
function solveForZeroNpv(
  inputs: ProjectInputs,
  lo: number,
  hi: number,
  apply: (value: number) => ProjectInputs,
): number | null {
  const npvAt = (v: number) => computeModel(apply(v)).metrics.npv;
  let fLo = npvAt(lo);
  let fHi = npvAt(hi);
  if (isNaN(fLo) || isNaN(fHi) || fLo * fHi > 0) return null; // not bracketed
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    const fMid = npvAt(mid);
    if (Math.abs(fMid) < 1) return mid; // within AED 1 of zero NPV
    if (fLo * fMid < 0) {
      hi = mid;
      fHi = fMid;
    } else {
      lo = mid;
      fLo = fMid;
    }
  }
  return (lo + hi) / 2;
}

/** Sweep steady-state utilization across a range, returning the NPV curve.
 *  Used to draw the break-even chart (NPV vs utilization). */
export function utilizationSweep(
  inputs: ProjectInputs,
  from = 0.25,
  to = 0.75,
  steps = 48,
): { steadyUtilization: number; npv: number }[] {
  const points: { steadyUtilization: number; npv: number }[] = [];
  for (let i = 0; i <= steps; i++) {
    const u = from + ((to - from) * i) / steps;
    const scale = u / inputs.steadyUtilization;
    const scaled: ProjectInputs = {
      ...inputs,
      steadyUtilization: u,
      utilization: inputs.utilization.map((x) => x * scale),
    };
    points.push({ steadyUtilization: u, npv: computeModel(scaled).metrics.npv });
  }
  return points;
}

export interface BreakEven {
  utilizationMultiplier: number | null; // scale on the utilization curve for NPV = 0
  breakEvenSteadyUtilization: number | null; // resulting steady-state utilization
  breakEvenHourlyRate: number | null; // hourly rate for NPV = 0
}

/** Financial (NPV) break-even on the two most decision-relevant drivers. */
export function breakEvenAnalysis(inputs: ProjectInputs): BreakEven {
  const utilizationMultiplier = solveForZeroNpv(inputs, 0.2, 3, (m) => ({
    ...inputs,
    utilization: inputs.utilization.map((u) => u * m),
  }));

  const breakEvenHourlyRate = solveForZeroNpv(inputs, 10, 1000, (rate) => ({
    ...inputs,
    blendedHourlyRate: rate,
  }));

  return {
    utilizationMultiplier,
    breakEvenSteadyUtilization:
      utilizationMultiplier === null ? null : inputs.steadyUtilization * utilizationMultiplier,
    breakEvenHourlyRate,
  };
}
