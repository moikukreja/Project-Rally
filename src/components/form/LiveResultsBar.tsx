import { motion } from 'framer-motion';
import { quickSignal, useModel, useRally } from '../../state/store';
import { fmtAED, fmtPct, fmtYears } from '../../lib/format';

const toneVar: Record<string, string> = { pos: 'var(--pos)', neg: 'var(--neg)', warn: 'var(--warn)' };

function Stat({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="stat" style={{ minWidth: 96 }}>
      <span className="stat-label">{label}</span>
      <span className="stat-value tnum" style={{ color: tone ?? 'var(--text)', fontSize: 22 }}>
        {value}
      </span>
    </div>
  );
}

/** Sticky live strip that recomputes as the user drags any slider. A temporary
 *  stand-in for the full results dashboard (Part 3). */
export default function LiveResultsBar() {
  const model = useModel();
  const r = useRally((s) => s.inputs.costOfCapital);
  const { npv, irr, profitabilityIndex, paybackPeriod } = model.metrics;
  const signal = quickSignal(npv, irr, r);
  const tone = toneVar[signal.tone];

  return (
    <div style={{ position: 'sticky', top: 12, zIndex: 20 }} className="container">
      <div
        className="glass"
        style={{
          padding: '16px 22px',
          display: 'flex',
          alignItems: 'center',
          gap: 26,
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          borderColor: `color-mix(in srgb, ${tone} 30%, var(--border))`,
        }}
      >
        <div className="row" style={{ gap: 26, flexWrap: 'wrap' }}>
          <Stat label="NPV @ r" value={fmtAED(npv)} tone={npv >= 0 ? 'var(--pos)' : 'var(--neg)'} />
          <Stat label="IRR" value={fmtPct(irr)} tone={irr >= r ? 'var(--pos)' : 'var(--neg)'} />
          <Stat label="PI" value={profitabilityIndex.toFixed(3)} tone={profitabilityIndex >= 1 ? 'var(--pos)' : 'var(--neg)'} />
          <Stat label="Payback" value={fmtYears(paybackPeriod)} />
        </div>

        <motion.div
          key={signal.label}
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 400, damping: 24 }}
          className="row"
          style={{
            gap: 10,
            padding: '10px 18px',
            borderRadius: 999,
            border: `1px solid color-mix(in srgb, ${tone} 45%, transparent)`,
            background: `color-mix(in srgb, ${tone} 14%, transparent)`,
          }}
        >
          <span className="dot" style={{ background: tone, boxShadow: `0 0 12px ${tone}` }} />
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: tone }}>{signal.label}</span>
          <span className="faint" style={{ fontSize: 12 }}>signal</span>
        </motion.div>
      </div>
    </div>
  );
}
