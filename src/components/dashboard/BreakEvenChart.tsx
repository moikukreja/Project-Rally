import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useRally } from '../../state/store';
import { breakEvenAnalysis, utilizationSweep } from '../../finance/sensitivity';
import { fmtAEDc, fmtPct } from '../../lib/format';

const W = 760;
const H = 300;
const PAD = { top: 24, right: 20, bottom: 40, left: 58 };
const FROM = 0.25;
const TO = 0.75;

/** NPV as a function of steady-state utilization, with the base point and the
 *  break-even (NPV = 0) crossing marked. */
export default function BreakEvenChart() {
  const inputs = useRally((s) => s.inputs);
  const points = useMemo(() => utilizationSweep(inputs, FROM, TO, 60), [inputs]);
  const be = useMemo(() => breakEvenAnalysis(inputs), [inputs]);

  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const npvs = points.map((p) => p.npv);
  const nMax = Math.max(...npvs, 0);
  const nMin = Math.min(...npvs, 0);
  const nRange = nMax - nMin || 1;

  const xOf = (u: number) => PAD.left + ((u - FROM) / (TO - FROM)) * plotW;
  const yOf = (v: number) => PAD.top + ((nMax - v) / nRange) * plotH;
  const zeroY = yOf(0);

  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(p.steadyUtilization).toFixed(1)} ${yOf(p.npv).toFixed(1)}`).join(' ');

  const baseU = inputs.steadyUtilization;
  const baseNpv = points.reduce((closest, p) =>
    Math.abs(p.steadyUtilization - baseU) < Math.abs(closest.steadyUtilization - baseU) ? p : closest,
  points[0]).npv;
  const beU = be.breakEvenSteadyUtilization;

  return (
    <div style={{ overflowX: 'auto' }}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block', minWidth: 560 }} role="img"
        aria-label="Break-even chart: NPV versus utilization">
        <defs>
          <linearGradient id="be-line" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--rose)" />
            <stop offset="50%" stopColor="var(--amber)" />
            <stop offset="100%" stopColor="var(--ball)" />
          </linearGradient>
        </defs>

        {/* zero line */}
        <line x1={PAD.left} y1={zeroY} x2={W - PAD.right} y2={zeroY} stroke="var(--rose)" strokeWidth={1} strokeDasharray="4 4" opacity={0.6} />
        <text x={PAD.left - 8} y={zeroY + 3} textAnchor="end" fontSize={10} fill="var(--rose)">0</text>

        {/* y extremes */}
        <text x={PAD.left - 8} y={PAD.top + 6} textAnchor="end" fontSize={10} fill="var(--text-faint)">{fmtAEDc(nMax)}</text>
        <text x={PAD.left - 8} y={H - PAD.bottom} textAnchor="end" fontSize={10} fill="var(--text-faint)">{fmtAEDc(nMin)}</text>

        {/* x-axis ticks */}
        {[0.3, 0.4, 0.5, 0.6, 0.7].map((u) => (
          <text key={u} x={xOf(u)} y={H - 14} textAnchor="middle" fontSize={11} fill="var(--text-faint)">
            {fmtPct(u, 0)}
          </text>
        ))}
        <text x={PAD.left + plotW / 2} y={H - 2} textAnchor="middle" fontSize={10.5} fill="var(--text-dim)">
          steady-state utilization
        </text>

        {/* the NPV curve */}
        <motion.path
          d={path}
          fill="none"
          stroke="url(#be-line)"
          strokeWidth={2.5}
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.1, ease: 'easeInOut' }}
        />

        {/* break-even marker */}
        {beU !== null && beU >= FROM && beU <= TO && (
          <g>
            <line x1={xOf(beU)} y1={PAD.top} x2={xOf(beU)} y2={zeroY} stroke="var(--amber)" strokeWidth={1} strokeDasharray="3 3" />
            <circle cx={xOf(beU)} cy={zeroY} r={5} fill="var(--amber)" stroke="#06070c" strokeWidth={1.5} />
            <text x={xOf(beU)} y={PAD.top - 6} textAnchor="middle" fontSize={11} fill="var(--amber)" fontWeight={600}>
              break-even {fmtPct(beU, 1)}
            </text>
          </g>
        )}

        {/* base-case marker */}
        <g>
          <line x1={xOf(baseU)} y1={yOf(baseNpv)} x2={xOf(baseU)} y2={H - PAD.bottom} stroke="var(--court)" strokeWidth={1} strokeDasharray="3 3" opacity={0.7} />
          <circle cx={xOf(baseU)} cy={yOf(baseNpv)} r={5.5} fill="var(--court)" stroke="#06070c" strokeWidth={1.5} />
          <text x={xOf(baseU)} y={yOf(baseNpv) - 10} textAnchor="middle" fontSize={11} fill="var(--court)" fontWeight={600}>
            base {fmtPct(baseU, 0)}
          </text>
        </g>
      </svg>
    </div>
  );
}
