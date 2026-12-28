import type { LegacyState } from "./legacyUi";

/** States fed to `run()` for the D-011 lockstep: single levers, mixes, the floor, Fed off, durations. */
export const runStates: { id: string; s: Partial<LegacyState> }[] = [
  { id: "none", s: {} },
  { id: "default", s: { v: { fed: 2 } } },
  { id: "oil-spike", s: { v: { oil: 60 }, dur: 4 } },
  { id: "stimulus", s: { v: { give: 2 }, dur: 4 } },
  { id: "trade-war", s: { v: { tar: 10 } } },
  { id: "recession", s: { v: { priv: -3 }, dur: 8 } },
  { id: "austerity", s: { v: { buy: -1, tax: 1 } } },
  { id: "mix", s: { v: { tar: 10, oil: 40, buy: -1, qe: 1.5, give: 0.5 } } },
  { id: "floor", s: { v: { fed: -3, priv: -4, buy: -2 } } },
  { id: "floor-hold", s: { v: { fed: -3, priv: -4, buy: -2 }, fed: false } },
  { id: "floor-short", s: { v: { fed: -3, priv: -4, buy: -2 }, dur: 4 } },
  { id: "fed-off", s: { v: { fed: 2, tar: 5 }, fed: false } },
  {
    id: "extremes",
    s: { v: { fed: 3, qe: -2, buy: 2, give: 3, tax: -2, tar: 15, oil: 100, priv: 3 } },
  },
  { id: "fractional", s: { v: { fed: 1.37, oil: 12.5 } } },
];
