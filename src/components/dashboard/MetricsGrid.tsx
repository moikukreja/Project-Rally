import MetricCard from './MetricCard';
import type { MetricCardProps } from './MetricCard';
import { useModel, useRally } from '../../state/store';
import { fmtAED, fmtPct, fmtYears } from '../../lib/format';

/** Small typographic formula helper. */
function F({ children }: { children: React.ReactNode }) {
  return <span className="formula-line">{children}</span>;
}

export default function MetricsGrid() {
  const model = useModel();
  const r = useRally((s) => s.inputs.costOfCapital);
  const n = useRally((s) => s.inputs.projectLife);
  const m = model.metrics;

  const cards: MetricCardProps[] = [
    {
      label: 'NPV',
      value: fmtAED(m.npv),
      tone: m.npv >= 0 ? 'var(--pos)' : 'var(--neg)',
      context: `at a ${fmtPct(r, 0)} discount rate`,
      accent: 'var(--court)',
      formula: (
        <F>
          NPV = Σ<sub>t=0..N</sub> CF<sub>t</sub> ÷ (1+r)<sup>t</sup>
        </F>
      ),
      explanation:
        "Today's value of every future cash flow minus the upfront cost. Positive means the project creates value beyond the required return.",
    },
    {
      label: 'IRR',
      value: fmtPct(m.irr),
      tone: m.irr >= r ? 'var(--pos)' : 'var(--neg)',
      context: `${m.irr >= r ? 'above' : 'below'} the ${fmtPct(r, 0)} hurdle`,
      accent: 'var(--ball)',
      formula: <F>rate r* such that NPV(r*) = 0</F>,
      explanation:
        'The annualised return the project earns. If it beats the cost of capital, the project adds value.',
    },
    {
      label: 'MIRR',
      value: fmtPct(m.mirr),
      tone: m.mirr >= r ? 'var(--pos)' : 'var(--neg)',
      context: 'reinvestment-adjusted',
      accent: 'var(--night)',
      formula: (
        <F>
          MIRR = (FV<sub>inflows</sub> ÷ −PV<sub>outflows</sub>)<sup>1/N</sup> − 1
        </F>
      ),
      explanation:
        'Like IRR, but assumes cash is reinvested at the cost of capital rather than the IRR — a more realistic return measure.',
    },
    {
      label: 'Profitability Index',
      value: m.profitabilityIndex.toFixed(3),
      tone: m.profitabilityIndex >= 1 ? 'var(--pos)' : 'var(--neg)',
      context: m.profitabilityIndex >= 1 ? 'value-accretive' : 'value-destructive',
      accent: 'var(--magenta)',
      formula: (
        <F>
          PI = PV(inflows) ÷ |CF<sub>0</sub>|
        </F>
      ),
      explanation:
        'Value created per AED invested. Above 1.0 is equivalent to a positive NPV; useful for ranking under a capital budget.',
    },
    {
      label: 'Payback',
      value: fmtYears(m.paybackPeriod),
      context: `of a ${n}-yr life`,
      accent: 'var(--amber)',
      formula: <F>years until Σ CF<sub>t</sub> ≥ 0 (undiscounted)</F>,
      explanation:
        'How long until the initial outlay is recovered. Simple and intuitive, but ignores the time value of money.',
    },
    {
      label: 'Discounted Payback',
      value: fmtYears(m.discountedPaybackPeriod),
      tone: m.discountedPaybackPeriod === null ? 'var(--neg)' : 'var(--text)',
      context: m.discountedPaybackPeriod === null ? 'not recovered in life' : 'time-value adjusted',
      accent: 'var(--court-2)',
      formula: (
        <F>
          years until Σ [CF<sub>t</sub> ÷ (1+r)<sup>t</sup>] ≥ 0
        </F>
      ),
      explanation:
        'Payback after discounting each cash flow. Always longer than simple payback; if it exceeds the project life, the NPV is negative.',
    },
    {
      label: 'ARR',
      value: fmtPct(m.arr),
      context: 'on average investment',
      accent: 'var(--emerald)',
      formula: <F>ARR = avg net income ÷ avg investment</F>,
      explanation:
        'An accounting return based on profits, not cash flows. Shown for completeness; it ignores cash timing, so it is a secondary measure.',
    },
  ];

  return (
    <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 16 }}>
      {cards.map((c) => (
        <MetricCard key={c.label} {...c} />
      ))}
    </div>
  );
}
