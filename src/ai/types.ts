// ---------------------------------------------------------------------------
// Project Rally — AI layer shared types
// The compact "facts" payload sent to Claude. The deterministic engine computes
// every number; Claude only interprets them. This keeps computation and
// interpretation cleanly separated (a requirement of the brief).
// ---------------------------------------------------------------------------

export interface AnalysisFacts {
  project: string;
  currency: string;
  costOfCapital: number;
  projectLife: number;
  metrics: {
    npv: number;
    irr: number;
    mirr: number;
    pi: number;
    payback: number | null;
    discountedPayback: number | null;
    arr: number;
  };
  cashflow: {
    initial: number;
    terminalYear: number;
    year1Operating: number;
    steadyOperating: number;
  };
  breakEven: {
    utilization: number | null;
    hourlyRate: number | null;
    baseUtilization: number;
    baseHourlyRate: number;
  };
  sensitivity: { driver: string; swing: number }[];
  scenarios: { label: string; npv: number; irr: number }[];
}

export type Verdict = 'Accept' | 'Reject' | 'Delay' | 'Review Further';
export type VerdictTone = 'pos' | 'neg' | 'warn';

export interface ParsedVerdict {
  verdict: Verdict | null;
  confidence: string | null;
  body: string; // markdown with the verdict token stripped
}
