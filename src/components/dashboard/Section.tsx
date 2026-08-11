import type { ReactNode } from 'react';

interface SectionProps {
  eyebrow: string;
  title: string;
  intro?: string;
  id?: string;
  children: ReactNode;
}

/** Consistent section header + container for every dashboard block. */
export default function Section({ eyebrow, title, intro, id, children }: SectionProps) {
  return (
    <section id={id} style={{ paddingTop: 54 }}>
      <div className="container">
        <div style={{ marginBottom: 22, maxWidth: 640 }}>
          <div className="eyebrow">{eyebrow}</div>
          <h2 className="section-title">{title}</h2>
          {intro && (
            <p className="muted" style={{ marginTop: 10, fontSize: 14.5 }}>
              {intro}
            </p>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}
