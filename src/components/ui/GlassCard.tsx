import type { CSSProperties, ReactNode } from 'react';
import { motion } from 'framer-motion';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  pad?: boolean;
  delay?: number;
}

/** A translucent glass surface with a subtle entrance animation. */
export default function GlassCard({ children, className = '', style, pad = true, delay = 0 }: GlassCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      className={`glass ${pad ? 'glass-pad' : ''} ${className}`}
      style={style}
    >
      {children}
    </motion.div>
  );
}
