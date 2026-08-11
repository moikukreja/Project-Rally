// ---------------------------------------------------------------------------
// Project Rally — finance domain types
// A single source of truth for the inputs a user enters and the model the
// engine produces. Every field maps to a line item in the assignment brief.
// ---------------------------------------------------------------------------

/** A one-off capital event during the project's life (e.g. turf replacement). */
export interface CapitalEvent {
  year: number; // 1-indexed project year in which the cash outflow occurs
  amount: number; // positive AED outflow
  label: string;
}

/** The complete set of user-editable inputs for one investment case. */
export interface ProjectInputs {
  id: string;
  label: string;
  mode: 'indoor' | 'outdoor';

  // --- Initial investment (Year 0) --------------------------------------
  initialInvestment: number; // equipment / construction cost
  installation: number; // installation & transportation
  workingCapital: number; // committed at Y0, recovered at end

  // --- Horizon ----------------------------------------------------------
  projectLife: number; // years

  // --- Revenue drivers --------------------------------------------------
  courts: number;
  hoursPerDay: number;
  daysPerYear: number;
  blendedHourlyRate: number; // AED per booked court-hour
  utilization: number[]; // per-year utilization fraction (length === projectLife)
  steadyUtilization: number; // reference utilization used to scale ancillary revenue
  ancillaryRevenueSteady: number; // memberships + coaching + F&B at steady utilization

  // --- Operating costs --------------------------------------------------
  fixedOperatingCosts: number; // rent, base staff, insurance, software, marketing
  variableCostPctOfRevenue: number; // energy, consumables, payment fees (fraction of revenue)

  // --- Capital events ---------------------------------------------------
  midlifeRecapex?: CapitalEvent;

  // --- Accounting / finance --------------------------------------------
  taxRate: number; // UAE corporate tax (fraction)
  salvageValue: number; // economic salvage at end of life
  costOfCapital: number; // required rate of return / discount rate r
  financeRate?: number; // MIRR: rate to discount outflows (defaults to costOfCapital)
  reinvestRate?: number; // MIRR: rate to compound inflows (defaults to costOfCapital)
}

/** One row of the year-by-year projection (years 1..N). */
export interface YearRow {
  year: number;
  utilization: number;
  courtRevenue: number;
  ancillaryRevenue: number;
  revenue: number;
  variableCosts: number;
  fixedCosts: number;
  ebitda: number;
  depreciation: number;
  ebit: number;
  tax: number;
  netIncome: number;
  operatingCashFlow: number;
  capitalCashFlow: number; // recapex (negative) + terminal inflow in final year
  netCashFlow: number;
}

/** The full set of headline capital-budgeting metrics (brief items 4-10). */
export interface Metrics {
  paybackPeriod: number | null;
  discountedPaybackPeriod: number | null;
  arr: number; // on average investment
  arrOnInitial: number; // on initial investment
  npv: number;
  irr: number;
  mirr: number;
  profitabilityIndex: number;
}

/** The complete computed model for one investment case. */
export interface Model {
  inputs: ProjectInputs;
  years: YearRow[];
  depreciationPerYear: number[];
  bookValueEnd: number;

  // Brief items 1-3, surfaced explicitly:
  initialCashFlow: number; // (1) initial project cash flow
  annualOperatingCashFlows: number[]; // (2) operating cash flows, years 1..N
  terminalCashFlow: number; // (3) terminal-year cash flow (salvage + WC recovery)

  netCashFlows: number[]; // [CF0, CF1, ..., CFN] used by all discounting metrics
  metrics: Metrics;
}
