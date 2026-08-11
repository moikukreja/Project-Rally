// ---------------------------------------------------------------------------
// Project Rally — INDEPENDENT verification harness
//
// The point of this script is trust. It takes the engine's output for the base
// case and re-derives every discounting metric with a SECOND, deliberately
// different implementation (brute-force grid search for IRR/MIRR instead of the
// engine's Newton–Raphson, hand-rolled loops for NPV / payback / PI). If the
// two independent code paths agree to tolerance, the maths is sound.
//
// Run with:  npm run verify
// ---------------------------------------------------------------------------

import { computeModel } from '../src/finance/engine';
import { breakEvenAnalysis, sensitivityAnalysis } from '../src/finance/sensitivity';
import { compareScenarios } from '../src/finance/scenarios';
import {
  INDOOR_BASE,
  INDOOR_BEST,
  INDOOR_WORST,
  OUTDOOR_ALTERNATIVE,
} from '../src/scenario/presets';

const AED = (n: number) =>
  'AED ' + Math.round(n).toLocaleString('en-US');
const PCT = (n: number) => (n * 100).toFixed(2) + '%';

// --- Independent re-implementations (intentionally naive / brute force) -----
function indepNpv(rate: number, cfs: number[]): number {
  let s = 0;
  for (let t = 0; t < cfs.length; t++) s += cfs[t] / (1 + rate) ** t;
  return s;
}

function indepIrr(cfs: number[]): number {
  // Brute-force fine grid search + local refinement — no calculus involved.
  let prevR = -0.5;
  let prevV = indepNpv(prevR, cfs);
  for (let r = -0.5 + 1e-4; r <= 1.5; r += 1e-4) {
    const v = indepNpv(r, cfs);
    if (prevV * v <= 0) {
      // linear interpolation between the two bracketing points
      return prevR + (r - prevR) * (prevV / (prevV - v));
    }
    prevR = r;
    prevV = v;
  }
  return NaN;
}

function indepPayback(cfs: number[]): number | null {
  let cum = cfs[0];
  for (let t = 1; t < cfs.length; t++) {
    const prev = cum;
    cum += cfs[t];
    if (cum >= 0) return t - 1 + -prev / cfs[t];
  }
  return null;
}

function indepDiscPayback(rate: number, cfs: number[]): number | null {
  return indepPayback(cfs.map((cf, t) => cf / (1 + rate) ** t));
}

function indepPI(rate: number, cfs: number[]): number {
  let pvIn = 0;
  for (let t = 1; t < cfs.length; t++) pvIn += cfs[t] / (1 + rate) ** t;
  return pvIn / -cfs[0];
}

function indepMirr(cfs: number[], fin: number, rei: number): number {
  const n = cfs.length - 1;
  let pvOut = 0;
  let fvIn = 0;
  for (let t = 0; t < cfs.length; t++) {
    if (cfs[t] < 0) pvOut += cfs[t] / (1 + fin) ** t;
    else fvIn += cfs[t] * (1 + rei) ** (n - t);
  }
  return (fvIn / -pvOut) ** (1 / n) - 1;
}

// --- Comparison helper ------------------------------------------------------
let failures = 0;
function check(name: string, engine: number, independent: number, tol: number, fmt = (x: number) => x.toFixed(4)) {
  const diff = Math.abs(engine - independent);
  const pass = diff <= tol;
  if (!pass) failures++;
  const flag = pass ? 'PASS' : 'FAIL';
  console.log(
    `  [${flag}]  ${name.padEnd(26)} engine=${fmt(engine).padStart(16)}  independent=${fmt(independent).padStart(16)}  Δ=${diff.toExponential(2)}`,
  );
}

// ===========================================================================
console.log('\n============================================================');
console.log(' PROJECT RALLY — INDEPENDENT VERIFICATION (base case, indoor)');
console.log('============================================================\n');

const model = computeModel(INDOOR_BASE);
const r = INDOOR_BASE.costOfCapital;
const cfs = model.netCashFlows;

// 1) The three explicit cash flows (brief items 1-3)
console.log('CASH-FLOW STRUCTURE');
console.log('  (1) Initial cash flow (Y0)      :', AED(model.initialCashFlow));
console.log('  (2) Annual operating cash flows :');
model.annualOperatingCashFlows.forEach((v, i) =>
  console.log(`        Year ${String(i + 1).padStart(2)}  ${AED(v)}`),
);
console.log('  (3) Terminal-year cash flow     :', AED(model.terminalCashFlow), '(salvage after tax + WC recovery)');
console.log('\n  Net cash-flow vector [Y0..Y10]:');
console.log('   ', cfs.map((v) => Math.round(v).toLocaleString('en-US')).join('  |  '));

// 2) Metric-by-metric independent cross-check (brief items 4-10)
console.log('\nMETRIC CROSS-CHECK  (engine vs independent implementation)');
check('NPV', model.metrics.npv, indepNpv(r, cfs), 1, (x) => Math.round(x).toString());
check('IRR', model.metrics.irr, indepIrr(cfs), 1e-3, PCT);
check('MIRR', model.metrics.mirr, indepMirr(cfs, r, r), 1e-3, PCT);
check('Payback (yrs)', model.metrics.paybackPeriod ?? NaN, indepPayback(cfs) ?? NaN, 1e-3);
check(
  'Discounted payback (yrs)',
  model.metrics.discountedPaybackPeriod ?? 99,
  indepDiscPayback(r, cfs) ?? 99,
  1e-3,
);
check('Profitability Index', model.metrics.profitabilityIndex, indepPI(r, cfs), 1e-4);
check('NPV @ IRR (should be 0)', indepNpv(model.metrics.irr, cfs), 0, 1, (x) => x.toFixed(2));

// 3) Headline results table
console.log('\nHEADLINE RESULTS (base case)');
console.log('  NPV @ 12%          :', AED(model.metrics.npv));
console.log('  IRR                :', PCT(model.metrics.irr));
console.log('  MIRR               :', PCT(model.metrics.mirr));
console.log('  Payback            :', model.metrics.paybackPeriod?.toFixed(2), 'yrs');
console.log('  Discounted payback :', model.metrics.discountedPaybackPeriod?.toFixed(2) ?? '> life', 'yrs');
console.log('  ARR (avg invest)   :', PCT(model.metrics.arr));
console.log('  ARR (initial)      :', PCT(model.metrics.arrOnInitial));
console.log('  Profitability Index:', model.metrics.profitabilityIndex.toFixed(3));

// 4) Break-even (brief item 11)
const be = breakEvenAnalysis(INDOOR_BASE);
console.log('\nBREAK-EVEN (NPV = 0)');
console.log('  Break-even steady utilization:', be.breakEvenSteadyUtilization ? PCT(be.breakEvenSteadyUtilization) : 'n/a',
  `(base ${PCT(INDOOR_BASE.steadyUtilization)})`);
console.log('  Break-even hourly rate       :', be.breakEvenHourlyRate ? AED(be.breakEvenHourlyRate) : 'n/a',
  `(base ${AED(INDOOR_BASE.blendedHourlyRate)})`);

// 5) Sensitivity (brief item 12)
console.log('\nSENSITIVITY — NPV swing at ±15% (tornado order)');
for (const bar of sensitivityAnalysis(INDOOR_BASE, 0.15)) {
  console.log(
    `  ${bar.driver.padEnd(18)}  low=${AED(bar.lowValue).padStart(16)}  high=${AED(bar.highValue).padStart(16)}  swing=${AED(bar.swing)}`,
  );
}

// 6) Scenario + alternative comparison (brief items 7, 13)
console.log('\nSCENARIO & ALTERNATIVE COMPARISON');
console.log('  ' + 'Case'.padEnd(34) + 'NPV'.padStart(16) + 'IRR'.padStart(10) + 'PI'.padStart(8) + '  Payback');
for (const s of compareScenarios([INDOOR_WORST, INDOOR_BASE, INDOOR_BEST, OUTDOOR_ALTERNATIVE])) {
  console.log(
    '  ' +
      s.label.padEnd(34) +
      AED(s.npv).padStart(16) +
      PCT(s.irr).padStart(10) +
      s.profitabilityIndex.toFixed(2).padStart(8) +
      '  ' +
      (s.paybackPeriod ? s.paybackPeriod.toFixed(2) + ' yrs' : '> life'),
  );
}

console.log('\n============================================================');
if (failures === 0) {
  console.log(' ✅  ALL INDEPENDENT CROSS-CHECKS PASSED');
} else {
  console.log(` ❌  ${failures} CROSS-CHECK(S) FAILED`);
}
console.log('============================================================\n');

process.exit(failures === 0 ? 0 : 1);
