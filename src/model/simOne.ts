import { DEBT_BP, type Effect, LONG, N, P, ROLL, STAB, type Strength } from "./params";

export type Series = number[];

/** One lever's run. `debt` aliases `cum`, as in legacy. */
export interface SimOut {
  y: Series;
  u: Series;
  pi: Series;
  ff: Series;
  l: Series;
  def: Series;
  price: Series;
  core: Series;
  eff: Series;
  cum: Series;
  debt: Series;
  g: Series;
}

const at = (a: Series, i: number) => a[i] as number;
const prev = (a: Series, t: number, j: number) => (t - j >= 0 ? at(a, t - j) : 0);

/**
 * One lever, one strength. `mask[t]` is the lever's setting in quarter t; `fed` turns the
 * Taylor rule on. Every expression keeps legacy's order of floating-point operations, so the
 * lockstep test can compare results exactly (D-002).
 */
export function simOne(k: string, mask: readonly number[], fed: boolean, s: number, n = N): SimOut {
  const p = Object.fromEntries(Object.entries(P).map(([a, v]) => [a, v[s as Strength]])) as Record<
    Effect,
    number
  >;
  const o = {
    y: [] as Series,
    u: [] as Series,
    pi: [] as Series,
    ff: [] as Series,
    l: [] as Series,
    def: [] as Series,
    price: [] as Series,
    core: [] as Series,
    eff: [] as Series,
    cum: [] as Series,
  };
  let F = 0,
    M = 0,
    z = 0,
    S = 0,
    u = 0,
    pd = 0,
    rule = 0,
    tp = 0,
    oh = 0,
    oc = 0,
    price = 0,
    core = 0,
    eff = 0,
    debt = 0;
  for (let t = 0; t < n; t++) {
    const x = mask[t] as number;
    const yl = t ? at(o.y, t - 1) : 0;
    // the Fed: Taylor (1993) weights on core inflation and output, phased in
    const coreYoY = t ? at(o.core, t - 1) - prev(o.core, t, 5) : 0;
    rule = fed ? 0.7 * rule + 0.3 * (1.5 * coreYoY + 0.5 * yl) : 0;
    const ff = rule + (k === "fed" ? x : 0);
    const l = LONG * ff - (k === "qe" ? p.qe * x : 0) + DEBT_BP * debt;
    // rates to spending, with a lag
    z = 0.7 * z + 0.3 * (0.5 * ff + 0.5 * l);
    M = 0.75 * M - 0.25 * p.rate * z;
    // direct spending effects
    const d =
      k === "buy"
        ? p.buy * x
        : k === "give"
          ? p.give * x
          : k === "tax"
            ? -p.tax * x
            : k === "priv"
              ? p.priv * x
              : 0;
    F = 0.4 * F + 0.6 * d;
    // supply shocks
    const sd = k === "tar" ? -p.tarY * x : k === "oil" ? -p.oilY * x : 0;
    S = 0.75 * S + 0.25 * sd;
    const y = F + M + S;
    u = 0.5 * u - 0.5 * p.okun * y;
    pd = 0.7 * pd - 0.3 * p.phil * u; // annualised demand-driven inflation
    const tp0 = tp,
      oh0 = oh,
      oc0 = oc;
    if (k === "tar") tp = 0.55 * tp + 0.45 * p.tarP * x;
    if (k === "oil") {
      oh = 0.4 * oh + 0.6 * (p.oilP - p.oilC) * x;
      oc = 0.75 * oc + 0.25 * p.oilC * x;
    }
    core += pd / 4 + (tp - tp0) + (oc - oc0);
    price += pd / 4 + (tp - tp0) + (oc - oc0) + (oh - oh0);
    // the budget, % of GDP at an annual rate; positive = bigger deficit
    eff = (1 - ROLL) * eff + ROLL * 0.5 * (ff + l);
    const prim =
      (k === "buy" || k === "give" ? x : 0) -
      (k === "tax" ? x : 0) -
      (k === "tar" ? p.tarRev * x : 0) -
      STAB * y;
    const def = prim + eff * 1.05 + 0.036 * debt;
    const y0 = yl,
      p0 = t ? at(o.price, t - 1) : 0;
    debt += def / 4 - 1.05 * (y - y0 + (price - p0)); // a bigger economy shrinks the ratio
    o.y.push(y);
    o.u.push(u);
    o.ff.push(ff);
    o.l.push(l);
    o.def.push(def);
    o.price.push(price);
    o.core.push(core);
    o.cum.push(debt);
    o.eff.push(eff);
    o.pi.push(price - prev(o.price, t, 4));
  }
  const debtS = o.cum;
  const g = o.y.map((v, t) => v - prev(o.y, t, 4));
  return { ...o, debt: debtS, g };
}
