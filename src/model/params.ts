// A small linear quarterly model. Everything is a deviation from CBO's December 2026 baseline.
// Ported verbatim from legacy/index.html (D-004).

/** Quarters: 2027 Q1 to 2031 Q4. */
export const N = 20;

/** Strength index: weak, central, strong. */
export type Strength = 0 | 1 | 2;
export type Triple = readonly [number, number, number];

// [weak, central, strong] strength for each effect
export const P = {
  buy: [0.6, 1.0, 1.5], // GDP per $1 of federal purchases, no Fed response
  give: [0.3, 0.6, 1.3], // GDP per $1 of transfers
  tax: [0.3, 0.6, 2.0], // GDP lost per $1 of income tax
  priv: [0.7, 1.0, 1.3], // GDP per $1 of private spending shift
  rate: [0.7, 1.4, 3.5], // GDP lost per point of borrowing cost, held
  qe: [0.06, 0.13, 0.2], // points off the 10-year yield per $1tn bought
  tarP: [0.05, 0.08, 0.1], // price level per point of tariff
  tarY: [0.02, 0.03, 0.045], // GDP lost per point of tariff
  tarRev: [0.045, 0.053, 0.063], // revenue, % of GDP, per point of tariff
  oilP: [0.015, 0.02, 0.045], // headline price level per 1% on oil
  oilC: [0.004, 0.006, 0.01], // of which core
  oilY: [0.0034, 0.006, 0.01], // GDP lost per 1% on oil
  okun: [0.4, 0.45, 0.5], // unemployment points per 1% of GDP
  phil: [0.2, 0.34, 0.6], // inflation points per point of unemployment
} as const satisfies Record<string, Triple>;
export type Effect = keyof typeof P;

export const LONG = 0.45; // 10-year yield move per point on the funds rate
export const DEBT_BP = 0.02; // 10-year yield points per point of debt/GDP
export const STAB = 0.27; // automatic stabilisers, % of GDP per 1% output gap
export const ROLL = 0.07; // share of federal debt repriced each quarter
