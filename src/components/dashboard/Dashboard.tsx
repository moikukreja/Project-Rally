import GlassCard from '../ui/GlassCard';
import Section from './Section';
import MetricsGrid from './MetricsGrid';
import CashflowTimeline from './CashflowTimeline';
import TornadoChart from './TornadoChart';
import BreakEvenChart from './BreakEvenChart';
import ScenarioCompare from './ScenarioCompare';
import AIPanel from '../ai/AIPanel';

/** The full results dashboard — every required output, visualised. */
export default function Dashboard() {
  return (
    <>
      <Section
        eyebrow="Results"
        title="Capital budgeting dashboard"
        intro="Every measure below recomputes live from the Control Room. Tap any tile to see its formula and a plain-English explanation."
        id="results"
      >
        <MetricsGrid />
      </Section>

      <Section
        eyebrow="Cash Flows"
        title="The money, year by year"
        id="cashflow"
        intro="Year 0 is the upfront outlay; operating years build up as utilization ramps; the mid-life turf recapex shows as a dip and the terminal year adds salvage plus recovered working capital."
      >
        <GlassCard>
          <CashflowTimeline />
        </GlassCard>
      </Section>

      <Section
        eyebrow="Sensitivity"
        title="What moves the needle"
        id="sensitivity"
        intro="Each driver shocked ±15%, holding the rest constant, ranked by its swing in NPV. The dashed line is the break-even (NPV = 0) — any bar crossing it can flip the decision."
      >
        <GlassCard>
          <TornadoChart />
        </GlassCard>
      </Section>

      <Section
        eyebrow="Break-even"
        title="How much utilization must it earn?"
        id="breakeven"
        intro="NPV as a function of steady-state utilization. The base case sits only just above the break-even point — a thin margin of safety."
      >
        <GlassCard>
          <BreakEvenChart />
        </GlassCard>
      </Section>

      <Section
        eyebrow="Scenarios & Alternatives"
        title="Best, base, worst — and indoor vs outdoor"
        id="scenarios"
        intro="The defined scenario bundles and the outdoor alternative, side by side. NPV spans a wide range, which is the whole reason the recommendation deserves scrutiny."
      >
        <GlassCard>
          <ScenarioCompare />
        </GlassCard>
      </Section>

      <Section
        eyebrow="AI Analyst"
        title="Ask Claude to weigh in"
        intro="Claude interprets the deterministic figures in plain language — it never computes them — then issues a verdict. If the live endpoint isn't configured, a bundled sample analysis stands in so the link always works."
        id="ai"
      >
        <AIPanel />
      </Section>
    </>
  );
}
