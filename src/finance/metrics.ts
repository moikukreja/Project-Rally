// ---------------------------------------------------------------------------
// Project Rally — pure capital-budgeting math
// Every function here is a pure function of an explicit cash-flow array
// (index 0 === Year 0). Keeping them dependency-free is what lets the test
// suite and the independent verify script check them in isolation.
// ---------------------------------------------------------------------------

/** Net Present Value: sum of CF_t / (1+r)^t for t = 0..N. */
export function npv(rate: number, cashflows: number[]): number {
  return cashflows.reduce((acc, cf, t) => acc + cf / Math.pow(1 + rate, t), 0);
}

/** NPV of a slice starting at `start` (used for PV-of-inflows in PI). */
export function npvFrom(rate: number, cashflows: number[], start: number): number {
  let acc = 0;
  for (let t = start; t < cashflows.length; t++) {
    acc += cashflows[t] / Math.pow(1 + rate, t);
  }
  return acc;
}

/** NPV and its first derivative w.r.t. rate — used by Newton's method. */
function npvAndDerivative(rate: number, cashflows: number[]): [number, number] {
  let f = 0;
  let df = 0;
  for (let t = 0; t < cashflows.length; t++) {
    const denom = Math.pow(1 + rate, t);
    f += cashflows[t] / denom;
    if (t > 0) df += (-t * cashflows[t]) / Math.pow(1 + rate, t + 1);
  }
  return [f, df];
}

/**
 * Internal Rate of Return.
 * Newton–Raphson from a sensible guess, falling back to a robust bracketed
 * bisection scan so we never return a spurious root or diverge.
 */
export function irr(cashflows: number[], guess = 0.1): number {
  // --- Newton–Raphson ---
  let rate = guess;
  for (let i = 0; i < 80; i++) {
    const [f, df] = npvAndDerivative(rate, cashflows);
    if (!isFinite(f) || !isFinite(df) || df === 0) break;
    const next = rate - f / df;
    if (!isFinite(next)) break;
    if (Math.abs(next - rate) < 1e-10) return next;
    rate = next <= -0.999999 ? -0.999999 + 1e-7 : next;
  }
  // --- Bisection fallback: scan a grid for a sign change, then bisect ---
  return bisectionIrr(cashflows);
}

function bisectionIrr(cashflows: number[]): number {
  let lo = -0.9999;
  let fLo = npv(lo, cashflows);
  const step = 0.01;
  for (let hi = lo + step; hi <= 10; hi += step) {
    const fHi = npv(hi, cashflows);
    if (isFinite(fLo) && isFinite(fHi) && fLo * fHi < 0) {
      // bracket found — bisect to tolerance
      let a = lo;
      let b = hi;
      for (let i = 0; i < 200; i++) {
        const m = (a + b) / 2;
        const fm = npv(m, cashflows);
        if (Math.abs(fm) < 1e-7) return m;
        if (fLo * fm < 0) b = m;
        else {
          a = m;
          fLo = fm;
        }
      }
      return (a + b) / 2;
    }
    lo = hi;
    fLo = fHi;
  }
  return NaN; // no sign change: IRR undefined
}

/**
 * Modified IRR.
 * Outflows are discounted to Y0 at the finance rate; inflows are compounded
 * to Year N at the reinvestment rate.
 */
export function mirr(cashflows: number[], financeRate: number, reinvestRate: number): number {
  const n = cashflows.length - 1;
  let pvOutflows = 0;
  let fvInflows = 0;
  cashflows.forEach((cf, t) => {
    if (cf < 0) pvOutflows += cf / Math.pow(1 + financeRate, t);
    else if (cf > 0) fvInflows += cf * Math.pow(1 + reinvestRate, n - t);
  });
  if (pvOutflows === 0 || fvInflows === 0) return NaN;
  return Math.pow(fvInflows / -pvOutflows, 1 / n) - 1;
}

/** Undiscounted payback period (years), linearly interpolating the final year. */
export function paybackPeriod(cashflows: number[]): number | null {
  let cumulative = cashflows[0];
  for (let t = 1; t < cashflows.length; t++) {
    const previous = cumulative;
    cumulative += cashflows[t];
    if (cumulative >= 0) {
      return t - 1 + -previous / cashflows[t];
    }
  }
  return null; // investment never recovered within project life
}

/** Discounted payback period: same logic applied to discounted cash flows. */
export function discountedPaybackPeriod(rate: number, cashflows: number[]): number | null {
  const discounted = cashflows.map((cf, t) => cf / Math.pow(1 + rate, t));
  return paybackPeriod(discounted);
}

/**
 * Profitability Index = PV of future cash inflows (t >= 1) / initial outlay.
 * PI > 1 is mathematically equivalent to NPV > 0.
 */
export function profitabilityIndex(rate: number, cashflows: number[]): number {
  const initialOutlay = -cashflows[0];
  if (initialOutlay <= 0) return NaN;
  return npvFrom(rate, cashflows, 1) / initialOutlay;
}
