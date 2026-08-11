// ---------------------------------------------------------------------------
// Project Rally — application state (Zustand)
// Holds the current input set; the computed Model is derived (memoised) via
// useModel() so there is a single source of truth and every view stays in sync.
// ---------------------------------------------------------------------------

import { useMemo } from 'react';
import { create } from 'zustand';
import type { ProjectInputs } from '../finance/types';
import { computeModel } from '../finance/engine';
import { ALL_PRESETS, INDOOR_BASE } from '../scenario/presets';

/** Resize the utilization ramp when the project life changes. */
function resizeRamp(ramp: number[], n: number, steady: number): number[] {
  if (n <= ramp.length) return ramp.slice(0, n);
  const extended = [...ramp];
  while (extended.length < n) extended.push(steady);
  return extended;
}

interface RallyState {
  inputs: ProjectInputs;
  activePresetId: string | null; // null once the user has hand-edited
  setInput: <K extends keyof ProjectInputs>(key: K, value: ProjectInputs[K]) => void;
  setSteadyUtilization: (value: number) => void; // scales the whole ramp
  setRecapexAmount: (value: number) => void;
  loadPreset: (id: string) => void;
  reset: () => void;
}

export const useRally = create<RallyState>((set) => ({
  inputs: INDOOR_BASE,
  activePresetId: INDOOR_BASE.id,

  setInput: (key, value) =>
    set((s) => {
      const inputs: ProjectInputs = { ...s.inputs, [key]: value };
      if (key === 'projectLife') {
        inputs.utilization = resizeRamp(s.inputs.utilization, value as number, s.inputs.steadyUtilization);
        if (inputs.midlifeRecapex && inputs.midlifeRecapex.year >= (value as number)) {
          inputs.midlifeRecapex = { ...inputs.midlifeRecapex, year: Math.max(1, (value as number) - 1) };
        }
      }
      return { inputs, activePresetId: null };
    }),

  setSteadyUtilization: (value) =>
    set((s) => {
      const current = s.inputs.steadyUtilization || 0.5;
      const scale = value / current;
      return {
        inputs: {
          ...s.inputs,
          steadyUtilization: value,
          utilization: s.inputs.utilization.map((u) => Math.min(0.98, +(u * scale).toFixed(4))),
        },
        activePresetId: null,
      };
    }),

  setRecapexAmount: (value) =>
    set((s) => ({
      inputs: {
        ...s.inputs,
        midlifeRecapex: s.inputs.midlifeRecapex
          ? { ...s.inputs.midlifeRecapex, amount: value }
          : { year: Math.min(6, s.inputs.projectLife - 1), amount: value, label: 'Mid-life recapex' },
      },
      activePresetId: null,
    })),

  loadPreset: (id) => set(() => ({ inputs: ALL_PRESETS[id], activePresetId: id })),
  reset: () => set(() => ({ inputs: INDOOR_BASE, activePresetId: INDOOR_BASE.id })),
}));

/** Derived, memoised model for the current inputs. */
export function useModel() {
  const inputs = useRally((s) => s.inputs);
  return useMemo(() => computeModel(inputs), [inputs]);
}

/** A quick deterministic signal (NOT the AI verdict) used for live UI tinting. */
export type Tone = 'pos' | 'neg' | 'warn';
export function quickSignal(npv: number, irr: number, r: number): { label: string; tone: Tone } {
  if (npv > 0 && irr > r + 0.02) return { label: 'Accept', tone: 'pos' };
  if (npv < 0 && irr < r - 0.01) return { label: 'Reject', tone: 'neg' };
  return { label: 'Review Further', tone: 'warn' };
}
