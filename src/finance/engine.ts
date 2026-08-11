// ---------------------------------------------------------------------------
// Project Rally — the finance engine
// Turns a ProjectInputs record into a fully-populated Model: a year-by-year
// projection plus every headline metric the assignment brief requires.
//
// Accounting conventions (stated as assumptions in the report):
//   - Depreciation: straight-line to zero over the project life on the
//     capital base (initial investment + installation). Working capital is
//     NOT depreciated. A mid-life recapex is depreciated straight-line over
//     the remaining life.
//   - Tax: applied to positive taxable income only (losses are not assumed to
//     generate an immediate refund) at the flat UAE rate provided.
//   - Terminal year: after-tax salvage = S - tax * (S - book value) plus full
//     recovery of working capital.
// ---------------------------------------------------------------------------

import type { Metrics, Model, ProjectInputs, YearRow } from './types';
import {
  discountedPaybackPeriod,
  irr,
  mirr,
  npv,
  paybackPeriod,
  profitabilityIndex,
} from './metrics';

/** Build the straight-line depreciation schedule (length === projectLife). */
function buildDepreciation(inputs: ProjectInputs): { perYear: number[]; bookValueEnd: number } {
  const { projectLife: n, initialInvestment, installation, midlifeRecapex } = inputs;
  const capitalBase = initialInvestment + installation;
  const baseDep = capitalBase / n;
  const perYear = Array.from({ length: n }, () => baseDep);

  let recapexResidual = 0;
  if (midlifeRecapex && midlifeRecapex.amount > 0) {
    const remaining = n - midlifeRecapex.year;
    if (remaining > 0) {
      const recapexDep = midlifeRecapex.amount / remaining;
      for (let y = midlifeRecapex.year + 1; y <= n; y++) {
        perYear[y - 1] += recapexDep;
      }
    } else {
      // No years left to depreciate over — carry as residual book value.
      recapexResidual = midlifeRecapex.amount;
    }
  }

  const baseBookEnd = capitalBase - baseDep * n; // ~0 by construction
  const bookValueEnd = baseBookEnd + recapexResidual;
  return { perYear, bookValueEnd };
}

/** Compute the full model (projection + all metrics) for one investment case. */
export function computeModel(inputs: ProjectInputs): Model {
  const n = inputs.projectLife;
  const capacityHours = inputs.courts * inputs.hoursPerDay * inputs.daysPerYear;
  const { perYear: depreciationPerYear, bookValueEnd } = buildDepreciation(inputs);

  const initialCashFlow = -(inputs.initialInvestment + inputs.installation + inputs.workingCapital);

  const afterTaxSalvage =
    inputs.salvageValue - inputs.taxRate * (inputs.salvageValue - bookValueEnd);
  const terminalCashFlow = afterTaxSalvage + inputs.workingCapital;

  const years: YearRow[] = [];
  for (let y = 1; y <= n; y++) {
    const utilization = inputs.utilization[y - 1];
    const courtRevenue = capacityHours * utilization * inputs.blendedHourlyRate;
    // Ancillary income scales with activity relative to the steady reference.
    const ancillaryRevenue =
      inputs.ancillaryRevenueSteady * (utilization / inputs.steadyUtilization);
    const revenue = courtRevenue + ancillaryRevenue;

    const variableCosts = revenue * inputs.variableCostPctOfRevenue;
    const fixedCosts = inputs.fixedOperatingCosts;
    const ebitda = revenue - variableCosts - fixedCosts;

    const depreciation = depreciationPerYear[y - 1];
    const ebit = ebitda - depreciation;
    const tax = ebit > 0 ? ebit * inputs.taxRate : 0;
    const netIncome = ebit - tax;
    const operatingCashFlow = netIncome + depreciation; // === ebitda - tax

    let capitalCashFlow = 0;
    if (inputs.midlifeRecapex && inputs.midlifeRecapex.year === y) {
      capitalCashFlow -= inputs.midlifeRecapex.amount;
    }
    if (y === n) {
      capitalCashFlow += terminalCashFlow;
    }

    years.push({
      year: y,
      utilization,
      courtRevenue,
      ancillaryRevenue,
      revenue,
      variableCosts,
      fixedCosts,
      ebitda,
      depreciation,
      ebit,
      tax,
      netIncome,
      operatingCashFlow,
      capitalCashFlow,
      netCashFlow: operatingCashFlow + capitalCashFlow,
    });
  }

  const annualOperatingCashFlows = years.map((r) => r.operatingCashFlow);
  const netCashFlows = [initialCashFlow, ...years.map((r) => r.netCashFlow)];

  const metrics = computeMetrics(inputs, years, netCashFlows);

  return {
    inputs,
    years,
    depreciationPerYear,
    bookValueEnd,
    initialCashFlow,
    annualOperatingCashFlows,
    terminalCashFlow,
    netCashFlows,
    metrics,
  };
}

/** Assemble the headline metrics from the projection + net cash-flow vector. */
function computeMetrics(
  inputs: ProjectInputs,
  years: YearRow[],
  netCashFlows: number[],
): Metrics {
  const r = inputs.costOfCapital;
  const financeRate = inputs.financeRate ?? r;
  const reinvestRate = inputs.reinvestRate ?? r;

  // Accounting Rate of Return.
  const avgNetIncome = years.reduce((s, y) => s + y.netIncome, 0) / years.length;
  const initialOutlay = -netCashFlows[0];
  const avgInvestment = (initialOutlay + inputs.salvageValue) / 2;

  return {
    paybackPeriod: paybackPeriod(netCashFlows),
    discountedPaybackPeriod: discountedPaybackPeriod(r, netCashFlows),
    arr: avgNetIncome / avgInvestment,
    arrOnInitial: avgNetIncome / initialOutlay,
    npv: npv(r, netCashFlows),
    irr: irr(netCashFlows),
    mirr: mirr(netCashFlows, financeRate, reinvestRate),
    profitabilityIndex: profitabilityIndex(r, netCashFlows),
  };
}
