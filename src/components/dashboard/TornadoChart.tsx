import { motion } from 'framer-motion';
import { useRally } from '../../state/store';
import { sensitivityAnalysis } from '../../finance/sensitivity';
import { fmtAEDc } from '../../lib/format';
import { useMemo } from 'react';

const W = 760;
const LABEL_W = 148;
const ROW_H = 40;
const TOP = 34;
const BOTTOM = 26;

/** Tornado chart: NPV swing when each driver is shocked ±15%, ranked by impact. */
export default function TornadoChart() {
  const inputs = useRally((s) => s.inputs);
  const bars = useMemo(() => sensitivityAnalysis(inputs, 0.15), [inputs]);

  const base = bars[0]?.baseValue ?? 0;
  const allVals = bars.flatMap((b) => [b.lowValue, b.highValue]).concat([0, base]);
  const dmin = Math.min(...allVals);
  const dmax = Math.max(...allVals);
  const span = dmax - dmin || 1;

  const plotX0 = LABEL_W + 10;
  const plotX1 = W - 96; // leave room for the ±swing labels on the right
  const plotW = plotX1 - plotX0;
  const xOf = (v: number) => plotX0 + ((v - dmin) / span) * plotW;

  const H = TOP + bars.length * ROW_H + BOTTOM;
  const baseX = xOf(base);
  const zeroX = xOf(0);

  return (
    <div style={{ overflowX: 'auto' }}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block', minWidth: 560 }} role="img"
        aria-label="Sensitivity tornado chart">
        {/* NPV = 0 reference */}
        <line x1={zeroX} y1={TOP - 8} x2={zeroX} y2={H - BOTTOM + 4} stroke="var(--rose)" strokeWidth={1} strokeDasharray="4 4" opacity={0.7} />
        <text x={zeroX} y={H - 6} textAnchor="middle" fontSize={10} fill="var(--rose)">NPV = 0</text>

        {/* base reference */}
        <line x1={baseX} y1={TOP - 8} x2={baseX} y2={H - BOTTOM + 4} stroke="var(--text-dim)" strokeWidth={1} />
        <text x={baseX} y={TOP - 14} textAnchor="middle" fontSize={10} fill="var(--text-dim)">base</text>

        {bars.map((b, i) => {
          const y = TOP + i * ROW_H + 6;
          const barH = ROW_H - 18;
          const left = Math.min(b.lowValue, b.highValue);
          const right = Math.max(b.lowValue, b.highValue);
          const xLeft = xOf(left);
          const xRight = xOf(right);
          const downW = Math.max(0, baseX - xLeft);
          const upW = Math.max(0, xRight - baseX);
          return (
            <g key={b.driver}>
              <text x={LABEL_W} y={y + barH / 2 + 4} textAnchor="end" fontSize={12.5} fill="var(--text)">
                {b.driver}
              </text>
              {/* downside (below base → rose) */}
              <motion.rect
                initial={{ width: 0, x: baseX }}
                whileInView={{ width: downW, x: xLeft }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.05 * i, ease: [0.22, 1, 0.36, 1] }}
                y={y}
                height={barH}
                rx={4}
                fill="var(--rose)"
                opacity={0.85}
              />
              {/* upside (above base → lime) */}
              <motion.rect
                initial={{ width: 0, x: baseX }}
                whileInView={{ width: upW, x: baseX }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.05 * i, ease: [0.22, 1, 0.36, 1] }}
                y={y}
                height={barH}
                rx={4}
                fill="var(--ball)"
                opacity={0.85}
              />
              <text x={xRight + 6} y={y + barH / 2 + 4} fontSize={10.5} fill="var(--text-faint)">
                ±{fmtAEDc(b.swing)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
