// ---------------------------------------------------------------------------
// Project Rally — the padel-club dataset
// Realistic, defensible base-case assumptions for a 6-court indoor padel club
// in Dubai (AED), the outdoor alternative, and the best / worst scenario
// bundles. Sources for these figures are documented in the Part B report's
// assumptions table (DEWA tariffs, Dubai court rates, fit-out benchmarks,
// UAE 9% corporate tax).
// ---------------------------------------------------------------------------

import type { ProjectInputs } from '../finance/types';

/** Base case: 6-court air-conditioned indoor club. The primary decision. */
export const INDOOR_BASE: ProjectInputs = {
  id: 'indoor-base',
  label: 'Indoor (air-conditioned) — Base Case',
  mode: 'indoor',

  initialInvestment: 6_500_000, // 6 glass courts + building fit-out + HVAC + clubhouse/tech
  installation: 500_000, // installation & transportation
  workingCapital: 300_000,

  projectLife: 10,

  courts: 6,
  hoursPerDay: 16,
  daysPerYear: 360,
  blendedHourlyRate: 170,
  utilization: [0.41, 0.47, 0.51, 0.53, 0.53, 0.53, 0.53, 0.53, 0.53, 0.53],
  steadyUtilization: 0.53,
  ancillaryRevenueSteady: 750_000, // memberships + coaching + F&B / pro-shop

  fixedOperatingCosts: 1_625_000, // rent + base staff + insurance + software + marketing
  variableCostPctOfRevenue: 0.18, // AC energy + consumables + payment fees

  midlifeRecapex: { year: 6, amount: 350_000, label: 'Court turf replacement' },

  taxRate: 0.09,
  salvageValue: 500_000,
  costOfCapital: 0.12,
  financeRate: 0.12,
  reinvestRate: 0.12,
};

/** Alternative: outdoor / shaded club — cheaper to build, but Dubai's summer
 *  heat suppresses utilization for ~4 months of the year. */
export const OUTDOOR_ALTERNATIVE: ProjectInputs = {
  id: 'outdoor-alt',
  label: 'Outdoor (shaded) — Alternative',
  mode: 'outdoor',

  initialInvestment: 2_600_000, // courts + light canopy/lighting, no building or HVAC
  installation: 300_000,
  workingCapital: 250_000,

  projectLife: 10,

  courts: 6,
  hoursPerDay: 15,
  daysPerYear: 360,
  blendedHourlyRate: 150,
  // Lower annual average utilization — summer months are largely lost outdoors.
  utilization: [0.30, 0.34, 0.36, 0.37, 0.37, 0.37, 0.37, 0.37, 0.37, 0.37],
  steadyUtilization: 0.37,
  ancillaryRevenueSteady: 450_000,

  fixedOperatingCosts: 1_150_000, // lower rent, leaner staff, minimal cooling
  variableCostPctOfRevenue: 0.12, // far less energy without full AC

  midlifeRecapex: { year: 5, amount: 300_000, label: 'Turf replacement (faster sun wear)' },

  taxRate: 0.09,
  salvageValue: 250_000,
  costOfCapital: 0.12,
  financeRate: 0.12,
  reinvestRate: 0.12,
};

/** Best case: strong demand, premium pricing, on-budget build. */
export const INDOOR_BEST: ProjectInputs = {
  ...INDOOR_BASE,
  id: 'indoor-best',
  label: 'Indoor — Best Case',
  initialInvestment: 6_300_000,
  installation: 480_000,
  blendedHourlyRate: 190,
  utilization: [0.46, 0.54, 0.60, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62],
  steadyUtilization: 0.62,
  ancillaryRevenueSteady: 850_000,
  fixedOperatingCosts: 1_575_000,
  variableCostPctOfRevenue: 0.16,
  salvageValue: 650_000,
};

/** Worst case: soft demand, price competition, cost overrun, energy spike. */
export const INDOOR_WORST: ProjectInputs = {
  ...INDOOR_BASE,
  id: 'indoor-worst',
  label: 'Indoor — Worst Case',
  initialInvestment: 7_000_000,
  installation: 560_000,
  blendedHourlyRate: 150,
  utilization: [0.34, 0.38, 0.40, 0.42, 0.42, 0.42, 0.42, 0.42, 0.42, 0.42],
  steadyUtilization: 0.42,
  ancillaryRevenueSteady: 620_000,
  fixedOperatingCosts: 1_750_000,
  variableCostPctOfRevenue: 0.21,
  salvageValue: 350_000,
};

export const ALL_PRESETS: Record<string, ProjectInputs> = {
  [INDOOR_BASE.id]: INDOOR_BASE,
  [OUTDOOR_ALTERNATIVE.id]: OUTDOOR_ALTERNATIVE,
  [INDOOR_BEST.id]: INDOOR_BEST,
  [INDOOR_WORST.id]: INDOOR_WORST,
};
