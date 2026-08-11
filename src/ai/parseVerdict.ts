import type { ParsedVerdict, Verdict, VerdictTone } from './types';

// Claude (and the demo generator) begin the response with a machine-readable
// token line: @@VERDICT: <verdict> @@CONFIDENCE: <level>@@
const TOKEN = /@@VERDICT:\s*(Accept|Reject|Delay|Review Further)\s*@@CONFIDENCE:\s*(Low|Medium|High)@@/i;

export function parseVerdict(text: string): ParsedVerdict {
  const m = text.match(TOKEN);
  if (m) {
    const verdict = normaliseVerdict(m[1]);
    const confidence = m[2].charAt(0).toUpperCase() + m[2].slice(1).toLowerCase();
    const body = text.slice(m.index! + m[0].length).replace(/^\s+/, '');
    return { verdict, confidence, body };
  }
  // Token not fully streamed yet: hide a partial token line, else show text.
  if (text.includes('@@')) return { verdict: null, confidence: null, body: '' };
  return { verdict: null, confidence: null, body: text };
}

function normaliseVerdict(raw: string): Verdict {
  const v = raw.trim().toLowerCase();
  if (v === 'accept') return 'Accept';
  if (v === 'reject') return 'Reject';
  if (v === 'delay') return 'Delay';
  return 'Review Further';
}

export function verdictTone(v: Verdict | null): VerdictTone {
  if (v === 'Accept') return 'pos';
  if (v === 'Reject') return 'neg';
  return 'warn'; // Delay / Review Further
}
