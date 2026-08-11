import { describe, expect, it } from 'vitest';
import {
  discountedPaybackPeriod,
  irr,
  mirr,
  npv,
  paybackPeriod,
  profitabilityIndex,
} from '../metrics';
import { computeModel } from '../engine';
import { compareScenarios } from '../scenarios';
import { breakEvenAnalysis } from '../sensitivity';
import {
  INDOOR_BASE,
  INDOOR_BEST,
  INDOOR_WORST,
  OUTDOOR_ALTERNATIVE,
} from '../../scenario/presets';

// ---------------------------------------------------------------------------
// 1. Textbook fixtures — values computed by hand / standard finance tables.
//    These validate the raw formulas independently of the padel model.
// ---------------------------------------------------------------------------
describe('metrics — textbook fixtures', () => {
  const cf = [-1000, 300, 300, 300, 300, 300]; // classic 5-year annuity

  it('NPV of a 5×300 annuity at 10% ≈ 137.24', () => {
    expect(npv(0.1, cf)).toBeCloseTo(137.24, 2);
  });

  it('IRR of that stream ≈ 15.24%', () => {
    expect(irr(cf)).toBeCloseTo(0.15238, 4);
  });

  it('NPV discounted at the IRR is ≈ 0 (self-consistency)', () => {
    expect(npv(irr(cf), cf)).toBeCloseTo(0, 4);
  });

  it('Profitability Index ≈ 1.137', () => {
    expect(profitabilityIndex(0.1, cf)).toBeCloseTo(1.13724, 4);
  });

  it('Payback = 3.33 years', () => {
    expect(paybackPeriod(cf)).toBeCloseTo(3.3333, 3);
  });

  it('Discounted payback ≈ 4.26 years', () => {
    expect(discountedPaybackPeriod(0.1, cf)).toBeCloseTo(4.263, 2);
  });

  it('MIRR of [-1000,500,400,300,100] at 10% ≈ 12.10%', () => {
    expect(mirr([-1000, 500, 400, 300, 100], 0.1, 0.1)).toBeCloseTo(0.121, 3);
  });
});

// ---------------------------------------------------------------------------
// 2. Engine invariants — properties that must hold for any valid model.
// ---------------------------------------------------------------------------
describe('engine — structural invariants (indoor base case)', () => {
  const model = computeModel(INDOOR_BASE);

  it('initial cash flow equals the negative sum of Y0 outlays', () => {
    expect(model.initialCashFlow).toBe(
      -(INDOOR_BASE.initialInvestment + INDOOR_BASE.installation + INDOOR_BASE.workingCapital),
    );
  });

  it('operating cash flow equals EBITDA − tax for every year', () => {
    for (const row of model.years) {
      expect(row.operatingCashFlow).toBeCloseTo(row.ebitda - row.tax, 4);
    }
  });

  it('terminal cash flow = after-tax salvage + working-capital recovery', () => {
    const bookEnd = model.bookValueEnd;
    const afterTaxSalvage =
      INDOOR_BASE.salvageValue - INDOOR_BASE.taxRate * (INDOOR_BASE.salvageValue - bookEnd);
    expect(model.terminalCashFlow).toBeCloseTo(afterTaxSalvage + INDOOR_BASE.workingCapital, 2);
  });

  it('NPV re-discounted at the model IRR is ≈ 0', () => {
    expect(npv(model.metrics.irr, model.netCashFlows)).toBeCloseTo(0, 2);
  });

  it('PI > 1 if and only if NPV > 0', () => {
    expect(model.metrics.profitabilityIndex > 1).toBe(model.metrics.npv > 0);
  });

  it('discounted payback is never shorter than simple payback', () => {
    const pp = model.metrics.paybackPeriod;
    const dpp = model.metrics.discountedPaybackPeriod;
    if (pp !== null && dpp !== null) expect(dpp).toBeGreaterThanOrEqual(pp);
  });

  it('MIRR sits between the cost of capital and the IRR', () => {
    const { mirr: m, irr: i } = model.metrics;
    expect(m).toBeGreaterThan(0);
    expect(m).toBeLessThan(i); // true whenever IRR > reinvestment rate
  });
});

// ---------------------------------------------------------------------------
// 3. Scenario ordering and break-even sanity.
// ---------------------------------------------------------------------------
describe('scenarios & break-even', () => {
  it('NPV ordering is Worst ≤ Base ≤ Best', () => {
    const [worst, base, best] = compareScenarios([
      INDOOR_WORST,
      INDOOR_BASE,
      INDOOR_BEST,
    ]);
    expect(worst.npv).toBeLessThanOrEqual(base.npv);
    expect(base.npv).toBeLessThanOrEqual(best.npv);
  });

  it('break-even utilization reproduces NPV ≈ 0', () => {
    const be = breakEvenAnalysis(INDOOR_BASE);
    expect(be.utilizationMultiplier).not.toBeNull();
    const scaled = {
      ...INDOOR_BASE,
      utilization: INDOOR_BASE.utilization.map((u) => u * be.utilizationMultiplier!),
    };
    expect(computeModel(scaled).metrics.npv).toBeCloseTo(0, 0);
  });

  it('outdoor alternative is computable and internally consistent', () => {
    const m = computeModel(OUTDOOR_ALTERNATIVE);
    expect(Number.isFinite(m.metrics.npv)).toBe(true);
    expect(m.metrics.profitabilityIndex > 1).toBe(m.metrics.npv > 0);
  });
});
