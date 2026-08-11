import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { compareScenarios } from '../../finance/scenarios';
import { INDOOR_BASE, INDOOR_BEST, INDOOR_WORST, OUTDOOR_ALTERNATIVE } from '../../scenario/presets';
import { fmtAED, fmtAEDc, fmtPct, fmtYears } from '../../lib/format';

const COLORS: Record<string, string> = {
  'indoor-worst': 'var(--rose)',
  'indoor-base': 'var(--amber)',
  'indoor-best': 'var(--ball)',
  'outdoor-alt': 'var(--court)',
};

// Short chart labels so nothing clips; full names appear in the table below.
const SHORT: Record<string, string> = {
  'indoor-worst': 'Indoor · Worst',
  'indoor-base': 'Indoor · Base',
  'indoor-best': 'Indoor · Best',
  'outdoor-alt': 'Outdoor',
};

const W = 820;
const ROW_H = 48;
const LABEL_W = 168;
const VAL_W = 110;

export default function ScenarioCompare() {
  const results = useMemo(
    () => compareScenarios([INDOOR_WORST, INDOOR_BASE, INDOOR_BEST, OUTDOOR_ALTERNATIVE]),
    [],
  );

  const npvs = results.map((r) => r.npv);
  const rawMin = Math.min(...npvs, 0);
  const rawMax = Math.max(...npvs, 0);
  const pad = (rawMax - rawMin) * 0.04 || 1;
  const dmin = rawMin - pad;
  const dmax = rawMax + pad;
  const span = dmax - dmin;
  const plotX0 = LABEL_W;
  const plotX1 = W - VAL_W;
  const plotW = plotX1 - plotX0;
  const xOf = (v: number) => plotX0 + ((v - dmin) / span) * plotW;
  const zeroX = xOf(0);
  const H = results.length * ROW_H + 16;

  return (
    <div className="grid" style={{ gap: 18 }}>
      {/* NPV bars */}
      <div style={{ overflowX: 'auto' }}>
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block', minWidth: 560 }} role="img"
          aria-label="Scenario NPV comparison">
          <line x1={zeroX} y1={6} x2={zeroX} y2={H - 6} stroke="var(--border-2)" strokeWidth={1} />
          {results.map((rr, i) => {
            const y = i * ROW_H + 10;
            const barH = ROW_H - 22;
            const color = COLORS[rr.id] ?? 'var(--court)';
            const x = Math.min(zeroX, xOf(rr.npv));
            const w = Math.abs(xOf(rr.npv) - zeroX);
            return (
              <g key={rr.id}>
                <text x={LABEL_W - 14} y={y + barH / 2 + 4} textAnchor="end" fontSize={13} fill="var(--text)">
                  {SHORT[rr.id] ?? rr.label}
                </text>
                <motion.rect
                  initial={{ width: 0, x: zeroX }}
                  whileInView={{ width: w, x }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, delay: 0.06 * i, ease: [0.22, 1, 0.36, 1] }}
                  y={y}
                  height={barH}
                  rx={5}
                  fill={color}
                  opacity={0.9}
                />
                <text x={W - 12} y={y + barH / 2 + 4} textAnchor="end" fontSize={12.5} fontWeight={700} fill={color}>
                  {fmtAEDc(rr.npv)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* metrics table */}
      <div style={{ overflowX: 'auto' }}>
        <table className="compare">
          <thead>
            <tr>
              <th>Scenario</th>
              <th>NPV</th>
              <th>IRR</th>
              <th>MIRR</th>
              <th>PI</th>
              <th>Payback</th>
            </tr>
          </thead>
          <tbody>
            {results.map((rr) => (
              <tr key={rr.id}>
                <td>
                  <span className="dot" style={{ background: COLORS[rr.id], display: 'inline-block', marginRight: 8 }} />
                  {rr.label}
                </td>
                <td className="tnum" style={{ color: rr.npv >= 0 ? 'var(--pos)' : 'var(--neg)' }}>{fmtAED(rr.npv)}</td>
                <td className="tnum">{fmtPct(rr.irr)}</td>
                <td className="tnum">{fmtPct(rr.mirr)}</td>
                <td className="tnum">{rr.profitabilityIndex.toFixed(2)}</td>
                <td className="tnum">{fmtYears(rr.paybackPeriod)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* key finding callout */}
      <div className="callout">
        <span className="dot" style={{ background: 'var(--court)', marginTop: 6 }} />
        <p style={{ margin: 0 }}>
          <strong>The alternative dominates on paper.</strong> The lean <em>outdoor</em> build shows a higher NPV
          <em> and</em> a higher IRR than the premium indoor base case — it is far more capital-efficient. But the
          model does not price outdoor's Dubai-summer closure, weather and experience risk. That gap between the
          numbers and reality is exactly why the honest call is <strong>Review Further</strong>, not a reflex Accept.
        </p>
      </div>
    </div>
  );
}
