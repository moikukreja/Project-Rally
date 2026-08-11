import { useId } from 'react';
import { motion } from 'framer-motion';

interface Option {
  id: string;
  label: string;
}

interface SegmentedControlProps {
  options: Option[];
  value: string | null;
  onChange: (id: string) => void;
}

/** Glass pill segmented control with an animated active indicator. */
export default function SegmentedControl({ options, value, onChange }: SegmentedControlProps) {
  const groupId = useId();
  return (
    <div className="segmented" role="tablist">
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            role="tab"
            aria-selected={active}
            data-active={active}
            onClick={() => onChange(opt.id)}
          >
            {active && (
              <motion.span
                layoutId={`seg-${groupId}`}
                className="seg-indicator"
                style={{ left: 0, right: 0 }}
                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              />
            )}
            <span style={{ position: 'relative', zIndex: 1 }}>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
