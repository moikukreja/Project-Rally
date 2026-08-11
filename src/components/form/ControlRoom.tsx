import GlassCard from '../ui/GlassCard';
import SliderField from '../ui/SliderField';
import SegmentedControl from '../ui/SegmentedControl';
import { useRally } from '../../state/store';
import { fmtAEDc, fmtNum, fmtPct } from '../../lib/format';

const PRESETS = [
  { id: 'indoor-base', label: 'Indoor · Base' },
  { id: 'outdoor-alt', label: 'Outdoor' },
  { id: 'indoor-best', label: 'Best' },
  { id: 'indoor-worst', label: 'Worst' },
];

function GroupTitle({ color, children }: { color: string; children: string }) {
  return (
    <div className="row" style={{ gap: 9, marginBottom: 16 }}>
      <span className="dot" style={{ background: color, boxShadow: `0 0 12px ${color}` }} />
      <h3 style={{ fontSize: 15.5 }}>{children}</h3>
    </div>
  );
}

/** The "Control Room": every user-editable input, grouped and colour-coded,
 *  each driving a live recomputation of the whole model. */
export default function ControlRoom() {
  const { inputs, activePresetId, setInput, setSteadyUtilization, setRecapexAmount, loadPreset, reset } =
    useRally();

  const recapex = inputs.midlifeRecapex?.amount ?? 0;

  return (
    <section id="control-room" style={{ paddingTop: 26 }}>
      <div className="container">
        <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, marginBottom: 18 }}>
          <div>
            <div className="eyebrow">Control Room</div>
            <h2 className="section-title">Model the investment</h2>
          </div>
          <div className="row" style={{ gap: 12, flexWrap: 'wrap' }}>
            <SegmentedControl options={PRESETS} value={activePresetId} onChange={loadPreset} />
            <button className="btn btn-ghost" onClick={reset}>
              Reset
            </button>
          </div>
        </div>

        <div
          className="grid"
          style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 18 }}
        >
          {/* --- Capital & setup --- */}
          <GlassCard delay={0.02}>
            <GroupTitle color="var(--court)">Capital &amp; Setup</GroupTitle>
            <div className="stack" style={{ gap: 18 }}>
              <SliderField
                label="Initial investment"
                value={inputs.initialInvestment}
                min={1_000_000}
                max={12_000_000}
                step={50_000}
                accent="var(--court)"
                format={fmtAEDc}
                onChange={(v) => setInput('initialInvestment', v)}
              />
              <SliderField
                label="Installation & transport"
                value={inputs.installation}
                min={0}
                max={1_500_000}
                step={20_000}
                accent="var(--court)"
                format={fmtAEDc}
                onChange={(v) => setInput('installation', v)}
              />
              <SliderField
                label="Working capital"
                value={inputs.workingCapital}
                min={0}
                max={1_000_000}
                step={10_000}
                accent="var(--court)"
                format={fmtAEDc}
                onChange={(v) => setInput('workingCapital', v)}
              />
              <SliderField
                label="Project life"
                value={inputs.projectLife}
                min={5}
                max={15}
                step={1}
                accent="var(--court)"
                format={(v) => `${fmtNum(v)} yrs`}
                onChange={(v) => setInput('projectLife', v)}
              />
              <SliderField
                label="Number of courts"
                value={inputs.courts}
                min={2}
                max={12}
                step={1}
                accent="var(--court)"
                format={(v) => fmtNum(v)}
                onChange={(v) => setInput('courts', v)}
              />
            </div>
          </GlassCard>

          {/* --- Revenue drivers --- */}
          <GlassCard delay={0.06}>
            <GroupTitle color="var(--ball)">Revenue Drivers</GroupTitle>
            <div className="stack" style={{ gap: 18 }}>
              <SliderField
                label="Blended hourly rate"
                value={inputs.blendedHourlyRate}
                min={80}
                max={300}
                step={5}
                accent="var(--ball)"
                format={(v) => `AED ${fmtNum(v)}`}
                onChange={(v) => setInput('blendedHourlyRate', v)}
              />
              <SliderField
                label="Steady-state utilization"
                value={inputs.steadyUtilization}
                min={0.2}
                max={0.8}
                step={0.01}
                accent="var(--ball)"
                format={(v) => fmtPct(v, 0)}
                onChange={(v) => setSteadyUtilization(v)}
              />
              <SliderField
                label="Operating hours / day"
                value={inputs.hoursPerDay}
                min={8}
                max={20}
                step={1}
                accent="var(--ball)"
                format={(v) => `${fmtNum(v)} h`}
                onChange={(v) => setInput('hoursPerDay', v)}
              />
              <SliderField
                label="Operating days / year"
                value={inputs.daysPerYear}
                min={300}
                max={365}
                step={1}
                accent="var(--ball)"
                format={(v) => fmtNum(v)}
                onChange={(v) => setInput('daysPerYear', v)}
              />
              <SliderField
                label="Ancillary revenue (steady)"
                value={inputs.ancillaryRevenueSteady}
                min={0}
                max={1_500_000}
                step={10_000}
                accent="var(--ball)"
                format={fmtAEDc}
                onChange={(v) => setInput('ancillaryRevenueSteady', v)}
              />
            </div>
          </GlassCard>

          {/* --- Operating costs --- */}
          <GlassCard delay={0.1}>
            <GroupTitle color="var(--amber)">Operating Costs</GroupTitle>
            <div className="stack" style={{ gap: 18 }}>
              <SliderField
                label="Fixed operating costs / yr"
                value={inputs.fixedOperatingCosts}
                min={400_000}
                max={3_000_000}
                step={25_000}
                accent="var(--amber)"
                format={fmtAEDc}
                onChange={(v) => setInput('fixedOperatingCosts', v)}
              />
              <SliderField
                label="Variable cost (% of revenue)"
                value={inputs.variableCostPctOfRevenue}
                min={0.05}
                max={0.35}
                step={0.005}
                accent="var(--amber)"
                format={(v) => fmtPct(v, 1)}
                onChange={(v) => setInput('variableCostPctOfRevenue', v)}
              />
              <SliderField
                label="Mid-life recapex (turf)"
                value={recapex}
                min={0}
                max={800_000}
                step={10_000}
                accent="var(--amber)"
                format={fmtAEDc}
                onChange={(v) => setRecapexAmount(v)}
              />
            </div>
          </GlassCard>

          {/* --- Financing & tax --- */}
          <GlassCard delay={0.14}>
            <GroupTitle color="var(--night)">Financing &amp; Tax</GroupTitle>
            <div className="stack" style={{ gap: 18 }}>
              <SliderField
                label="Cost of capital"
                value={inputs.costOfCapital}
                min={0.05}
                max={0.2}
                step={0.005}
                accent="var(--night)"
                format={(v) => fmtPct(v, 1)}
                onChange={(v) => setInput('costOfCapital', v)}
              />
              <SliderField
                label="Corporate tax rate"
                value={inputs.taxRate}
                min={0}
                max={0.25}
                step={0.005}
                accent="var(--night)"
                format={(v) => fmtPct(v, 1)}
                onChange={(v) => setInput('taxRate', v)}
              />
              <SliderField
                label="Salvage value"
                value={inputs.salvageValue}
                min={0}
                max={1_500_000}
                step={10_000}
                accent="var(--night)"
                format={fmtAEDc}
                onChange={(v) => setInput('salvageValue', v)}
              />
            </div>
          </GlassCard>
        </div>
      </div>
    </section>
  );
}
