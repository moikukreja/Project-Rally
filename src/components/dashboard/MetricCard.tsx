import { useState } from 'react';
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

export interface MetricCardProps {
  label: string;
  value: string;
  tone?: string; // colour for the value
  context?: string; // small line under the value
  accent: string;
  formula: ReactNode;
  explanation: string;
}

/** A metric tile that flips on click to reveal its formula and a plain-English
 *  explanation — so a non-finance user can learn what each number means. */
export default function MetricCard({
  label,
  value,
  tone = 'var(--text)',
  context,
  accent,
  formula,
  explanation,
}: MetricCardProps) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div
      style={{ perspective: 1400, cursor: 'pointer', minHeight: 158 }}
      onClick={() => setFlipped((f) => !f)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setFlipped((f) => !f)}
      aria-label={`${label}. ${value}. Activate to see the formula.`}
    >
      <motion.div
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformStyle: 'preserve-3d', position: 'relative', height: '100%', minHeight: 158 }}
      >
        {/* Front */}
        <div
          className="glass glass-pad"
          style={{ backfaceVisibility: 'hidden', height: '100%', minHeight: 158, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
        >
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <span className="stat-label">{label}</span>
            <span className="dot" style={{ background: accent, boxShadow: `0 0 10px ${accent}` }} />
          </div>
          <div>
            <div className="stat-value tnum" style={{ color: tone }}>
              {value}
            </div>
            {context && (
              <div className="faint" style={{ fontSize: 12, marginTop: 6 }}>
                {context}
              </div>
            )}
          </div>
          <div className="faint" style={{ fontSize: 11, letterSpacing: '0.04em' }}>
            tap for formula ↻
          </div>
        </div>

        {/* Back */}
        <div
          className="glass glass-pad"
          style={{
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
            position: 'absolute',
            inset: 0,
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            borderColor: `color-mix(in srgb, ${accent} 40%, var(--border))`,
          }}
        >
          <span className="stat-label" style={{ color: accent }}>
            {label}
          </span>
          <div className="formula">{formula}</div>
          <p className="muted" style={{ fontSize: 12.5, margin: 0, lineHeight: 1.5 }}>
            {explanation}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
