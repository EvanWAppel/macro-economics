import { N } from "./params";

/** Annual values to quarters, easing from each year's value toward the next. */
export const yrs = (a: readonly number[]): number[] =>
  Array.from({ length: N }, (_, t) => {
    const y = (t / 4) | 0,
      f = ((t % 4) + 1) / 4;
    const ay = a[y] as number;
    return ay + ((a[y + 1] as number) - ay) * f;
  });

const ten = [5, 5, 5, ...yrs([5, 4.9, 4.8, 4.7, 4.7, 4.7]).slice(3)];

/** CBO's December 2026 path for each measure, by quarter (see "How the forecast is set up"). */
export const BASE: Record<Measure, number[]> = {
  y: Array<number>(N).fill(0),
  g: [2.5, 2.6, 2.05, 2.25, ...yrs([2.6, 2.2, 2.2, 2, 2, 2]).slice(4)],
  u: yrs([4, 4, 4.1, 4.1, 4.1, 4.1]),
  pi: [3.35, 3, 2.65, 2.4, ...yrs([3.7, 2.4, 2.2, 2.1, 2.1, 2.1]).slice(4)],
  ff: [4.2, 4.5, 4.5, 4.4, ...yrs([3.9, 4.4, 4.2, 4.1, 4.1, 4.1]).slice(4)],
  l: ten,
  mort: ten.map((v) => v + 2.2),
  def: Array<number>(N).fill(6.2),
  debt: Array.from({ length: N }, (_, t) => {
    const y = (t + 1) / 4;
    return y <= 4 ? 100.6 + (7.4 * y) / 4 : 108 + 2 * (y - 4);
  }),
};

export type Measure = "y" | "u" | "pi" | "g" | "ff" | "l" | "mort" | "def" | "debt";

/** [key, title, short name in the splitter, min axis span, digits] */
export type MeasureRow = readonly [Measure, string, string, number, number];
export const M: readonly MeasureRow[] = [
  ["y", "Size of the economy", "the size of the economy", 2, 1],
  ["u", "Unemployment", "unemployment", 1.5, 1],
  ["pi", "Inflation", "inflation", 2, 1],
  ["g", "Economic growth", "growth", 2, 1],
  ["ff", "Fed funds rate", "the Fed funds rate", 2, 1],
  ["l", "10-year Treasury yield", "the 10-year yield", 1.5, 1],
  ["mort", "30-year mortgage rate", "the mortgage rate", 1.5, 1],
  ["def", "Federal deficit", "the deficit", 2, 1],
  ["debt", "Federal debt", "the debt", 12, 0],
];

export const SUB: Record<Measure, string> = {
  y: "real GDP against forecast",
  u: "of the workforce",
  pi: "PCE prices, year on year",
  g: "real GDP, year on year",
  ff: "overnight rate",
  l: "benchmark long rate",
  mort: "10-year yield plus 2.2",
  def: "share of GDP, annual rate",
  debt: "held by public, share of GDP",
};
