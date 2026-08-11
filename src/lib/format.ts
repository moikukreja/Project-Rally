// Display formatting helpers — kept separate so the finance engine stays
// numeric and locale-agnostic.

export function fmtAED(n: number, dp = 0): string {
  if (!isFinite(n)) return '—';
  return 'AED ' + n.toLocaleString('en-US', { maximumFractionDigits: dp, minimumFractionDigits: dp });
}

/** Compact currency, e.g. AED 1.48M / AED 7.30M. */
export function fmtAEDc(n: number): string {
  if (!isFinite(n)) return '—';
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (abs >= 1_000_000) return `${sign}AED ${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `${sign}AED ${(abs / 1_000).toFixed(0)}K`;
  return `${sign}AED ${abs.toFixed(0)}`;
}

export function fmtPct(n: number, dp = 1): string {
  if (!isFinite(n)) return '—';
  return `${(n * 100).toFixed(dp)}%`;
}

export function fmtNum(n: number, dp = 0): string {
  if (!isFinite(n)) return '—';
  return n.toLocaleString('en-US', { maximumFractionDigits: dp, minimumFractionDigits: dp });
}

export function fmtYears(n: number | null): string {
  if (n === null || !isFinite(n)) return '> life';
  return `${n.toFixed(2)} yrs`;
}
