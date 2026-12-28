import type { SimOne, SimOut } from "./legacyModel";

export const N = 20;
/** The lever keys and ranges, as the page's `L` table sets its faders. */
export const LEVERS = {
  fed: { min: -3, max: 3, ex: 1 },
  qe: { min: -2, max: 2, ex: 1 },
  buy: { min: -2, max: 2, ex: 1 },
  give: { min: -2, max: 3, ex: 1 },
  tax: { min: -2, max: 2, ex: 1 },
  tar: { min: -8, max: 15, ex: 10 },
  oil: { min: -50, max: 100, ex: 50 },
  priv: { min: -4, max: 3, ex: -2 },
} as const;
export type Lever = keyof typeof LEVERS;
export const LEVER_KEYS = Object.keys(LEVERS) as Lever[];

export interface ModelRun {
  id: string;
  k: string;
  mask: number[];
  fed: boolean;
  s: number;
  n?: number;
}

const con = (v: number, n = N) => Array<number>(n).fill(v);
/** The page's `mask()`: the setting for the first `dur` quarters, then zero. */
export const held = (v: number, dur: number) =>
  Array.from({ length: N }, (_, t) => (t < dur ? v : 0));

/** Every lever at its min, max and example setting, for 5, 2 and 1 years, Fed on and off, at each strength. */
function leverRuns(k: Lever): ModelRun[] {
  const { min, max, ex } = LEVERS[k];
  const runs: ModelRun[] = [];
  for (const [tag, v] of [
    ["min", min],
    ["max", max],
    ["ex", ex],
  ] as const)
    for (const dur of [20, 8, 4])
      for (const fed of [true, false])
        for (const s of [0, 1, 2])
          runs.push({
            id: `${tag}-d${dur}-${fed ? "fed" : "hold"}-s${s}`,
            k,
            mask: held(v, dur),
            fed,
            s,
          });
  return runs;
}

/** The masks the checks table builds, verbatim (`.85 ** t` built with the same expression). */
function checkRuns(): ModelRun[] {
  const fade = Array.from({ length: N }, (_, t) => 0.85 ** t);
  return [
    ...[0, 1, 2].map((s) => ({ id: `fade-s${s}`, k: "fed", mask: fade, fed: false, s })),
    { id: "buy-con", k: "buy", mask: con(1), fed: true, s: 1 },
    { id: "buy-oneoff-n8", k: "buy", mask: [1, ...con(0, 7)], fed: true, s: 1, n: 8 },
    { id: "tar-12.4", k: "tar", mask: con(12.4), fed: false, s: 1 },
    { id: "oil-10", k: "oil", mask: con(10), fed: false, s: 1 },
  ];
}

/** Masks shaped like the zero floor's offsets: uneven, partly zero, any lever key ignored. */
function oddRuns(): ModelRun[] {
  const ragged = [0, 0, 0.4, 1.2, 0.05, 0, 0, 2.5, ...con(0, 12)];
  return [
    { id: "floor-like-fed", k: "fed", mask: ragged, fed: true, s: 1 },
    { id: "floor-like-hold", k: "fed", mask: ragged, fed: false, s: 1 },
    { id: "unknown-lever", k: "none", mask: con(1), fed: true, s: 1 },
    { id: "fractional", k: "tax", mask: held(0.75, 20), fed: true, s: 1 },
  ];
}

export function modelGroups(): Record<string, ModelRun[]> {
  return {
    ...Object.fromEntries(LEVER_KEYS.map((k) => [k, leverRuns(k)])),
    checks: checkRuns(),
    odd: oddRuns(),
  };
}

/** Every series `simOne` returns, by name, in a fixed order. `debt` aliases `cum`. */
export const SERIES = [
  "y",
  "u",
  "pi",
  "g",
  "ff",
  "l",
  "def",
  "price",
  "core",
  "eff",
  "cum",
] as const;

export function project(o: SimOut): Record<string, number[]> {
  if (o.debt !== o.cum) throw new Error("simOne: debt no longer aliases cum");
  return Object.fromEntries(SERIES.map((k) => [k, [...o[k]]]));
}

export function playRun(simOne: SimOne, r: ModelRun) {
  return project(
    r.n === undefined ? simOne(r.k, r.mask, r.fed, r.s) : simOne(r.k, r.mask, r.fed, r.s, r.n),
  );
}
