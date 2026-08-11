import { motion } from 'framer-motion';
import { useModel, useRally } from '../../state/store';
import { fmtAED, fmtAEDc } from '../../lib/format';

const W = 760;
const H = 300;
const PAD = { top: 30, right: 16, bottom: 34, left: 16 };

/** Animated year-by-year net cash-flow chart. Year 0 is the outflow; the
 *  mid-life recapex shows as a dip and the terminal year as a spike. */
export default function CashflowTimeline() {
  const model = useModel();
  const recapexYear = useRally((s) => s.inputs.midlifeRecapex?.year);
  const values = model.netCashFlows;
  const n = values.length;

  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const vMax = Math.max(...values, 0);
  const vMin = Math.min(...values, 0);
  const range = vMax - vMin || 1;

  const yFor = (v: number) => PAD.top + ((vMax - v) / range) * plotH;
  const zeroY = yFor(0);
  const slot = plotW / n;
  const barW = Math.min(46, slot * 0.62);

  return (
    <div style={{ overflowX: 'auto' }}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block', minWidth: 560 }} role="img"
        aria-label="Net cash flow by year">
        <defs>
          <linearGradient id="cf-pos" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--ball)" />
            <stop offset="100%" stopColor="var(--court)" />
          </linearGradient>
          <linearGradient id="cf-neg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--rose)" />
            <stop offset="100%" stopColor="#7f1d3a" />
          </linearGradient>
        </defs>

        {/* zero baseline */}
        <line x1={PAD.left} y1={zeroY} x2={W - PAD.right} y2={zeroY} stroke="var(--border-2)" strokeWidth={1} />

        {values.map((v, i) => {
          const cx = PAD.left + slot * i + slot / 2;
          const x = cx - barW / 2;
          const top = v >= 0 ? yFor(v) : zeroY;
          const h = Math.abs(yFor(v) - zeroY);
          const isRecapex = recapexYear !== undefined && i === recapexYear;
          const isTerminal = i === n - 1;
          const label = i === 0 ? 'Y0' : `Y${i}`;
          return (
            <g key={i}>
              <motion.rect
                initial={{ height: 0, y: zeroY }}
                whileInView={{ height: h, y: top }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.7, delay: 0.03 * i, ease: [0.22, 1, 0.36, 1] }}
                x={x}
                width={barW}
                rx={5}
                fill={v >= 0 ? 'url(#cf-pos)' : 'url(#cf-neg)'}
              >
                <title>{`${label}: ${fmtAED(v)}`}</title>
              </motion.rect>

              {/* compact value label */}
              <text
                x={cx}
                y={v >= 0 ? top - 6 : top + h + 12}
                textAnchor="middle"
                fontSize={9.5}
                fill="var(--text-dim)"
                fontFamily="var(--font-display)"
              >
                {fmtAEDc(v).replace('AED ', '')}
              </text>

              {/* x-axis year label */}
              <text x={cx} y={H - 12} textAnchor="middle" fontSize={11} fill="var(--text-faint)">
                {label}
              </text>

              {(isRecapex || isTerminal) && (
                <text
                  x={cx}
                  y={PAD.top - 12}
                  textAnchor="middle"
                  fontSize={9}
                  fill={isRecapex ? 'var(--amber)' : 'var(--night)'}
                  fontWeight={600}
                >
                  {isRecapex ? 'turf ↓' : 'terminal ↑'}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
