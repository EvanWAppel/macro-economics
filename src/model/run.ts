import { BASE, M, type Measure } from "./baseline";
import { N } from "./params";
import { type SimOut, simOne } from "./simOne";

/** The levers in the page's order (`L`), which fixes the order of `parts`. */
export const LEVER_KEYS = ["fed", "qe", "buy", "give", "tax", "tar", "oil", "priv"] as const;
export type LeverKey = (typeof LEVER_KEYS)[number];

/** A lever's run with the mortgage rate added. */
export type Run = SimOut & { mort: number[] };
/** Adds `mort` (aliasing `l`), as legacy's `done()`; the explainer uses it outside `run()` too. */
export const done = (o: SimOut): Run => Object.assign(o, { mort: o.l });

export interface Scenario {
  /** Lever settings; missing or zero means not moved. */
  v: Partial<Record<string, number>>;
  /** Let the Fed respond (Taylor rule). */
  fed: boolean;
  /** Quarters the levers stay in place. */
  dur: number;
}

export interface Result {
  /** Each moved lever at weak, central and strong. Legacy keeps the lever object here (`p.l`);
   *  this keeps its key, and the page looks the name up in `L`. */
  parts: { k: LeverKey; r: [Run, Run, Run] }[];
  /** The extra support the zero floor withholds, or null when the floor never bites. */
  floor: Run | null;
  mid: Record<Measure, number[]>;
  lo: Record<Measure, number[]>;
  hi: Record<Measure, number[]>;
}

const at = (a: readonly number[], t: number) => a[t] as number;

/**
 * Every moved lever simulated on its own at three strengths, the zero floor, then the central
 * line and the weak-to-strong band per measure. Legacy's `run()`, with `S` passed in; the
 * operation order is legacy's so the lockstep test compares exactly (D-011).
 */
export function run(S: Scenario): Result {
  const val = (k: string) => S.v[k] || 0;
  const mask = (v: number) => Array.from({ length: N }, (_, t) => (t < S.dur ? v : 0));
  const parts = LEVER_KEYS.filter((k) => val(k)).map((k) => ({
    k,
    r: ([0, 1, 2] as const).map((s) => done(simOne(k, mask(val(k)), S.fed, s))) as [Run, Run, Run],
  }));
  // zero floor: add just enough to stop the funds rate going negative
  const off = Array<number>(N).fill(0);
  let floor: Run | null = null;
  const sumff = (t: number) => parts.reduce((a, p) => a + at(p.r[1].ff, t), 0);
  for (let t = 0; t < N; t++) {
    const f = off.some(Boolean) ? at(simOne("fed", off, S.fed, 1).ff, t) : 0;
    const gap = -(at(BASE.ff, t) + sumff(t) + f);
    if (gap > 1e-6) off[t] = at(off, t) + gap;
  }
  if (off.some((v) => v > 0.02)) floor = done(simOne("fed", off, S.fed, 1));
  const mid = {} as Record<Measure, number[]>,
    lo = {} as Record<Measure, number[]>,
    hi = {} as Record<Measure, number[]>;
  for (const [k] of M) {
    const m: number[] = [],
      l: number[] = [],
      h: number[] = [];
    mid[k] = m;
    lo[k] = l;
    hi[k] = h;
    for (let t = 0; t < N; t++) {
      let a = floor ? at(floor[k], t) : 0,
        up = 0,
        dn = 0;
      for (const p of parts) {
        const x = p.r.map((r) => at(r[k], t));
        const x1 = x[1] as number;
        a += x1;
        up += (Math.max(...x) - x1) ** 2;
        dn += (Math.min(...x) - x1) ** 2;
      }
      const b = at(BASE[k], t),
        fl = k === "ff" ? 0 : -1e9;
      m.push(Math.max(fl, b + a));
      h.push(b + a + Math.sqrt(up));
      l.push(Math.max(fl, b + a - Math.sqrt(dn)));
    }
  }
  return { parts, floor, mid, lo, hi };
}
