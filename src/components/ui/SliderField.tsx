import type { CSSProperties } from 'react';

interface SliderFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  accent?: string; // CSS colour for the fill + thumb glow
  format: (v: number) => string;
  onChange: (v: number) => void;
}

/** A labelled range input with a gradient fill that tracks the value. */
export default function SliderField({
  label,
  value,
  min,
  max,
  step = 1,
  accent = 'var(--court)',
  format,
  onChange,
}: SliderFieldProps) {
  const fill = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  const style = { '--accent': accent, '--fill': `${fill}%` } as CSSProperties;

  return (
    <div className="field">
      <div className="field-head">
        <span className="field-label">{label}</span>
        <span className="field-value" style={{ color: accent }}>
          {format(value)}
        </span>
      </div>
      <input
        className="slider"
        style={style}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        aria-label={label}
      />
    </div>
  );
}
