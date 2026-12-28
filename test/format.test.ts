import { afterAll, describe, expect, it } from "vitest";
import { cap, nice, pct, qn, sg } from "../src/format";
import { bootExposed } from "./oracle/legacyUi";

const { page, ui } = bootExposed();
afterAll(() => page.window.close());

// A grid around every threshold the formatters branch on: ±0.05 (pct), values that round to
// zero (sg), -0, and the 1/2/2.5/5/10 steps (nice).
const values = [
  0, -0, 1e-9, -1e-9, 0.004, -0.004, 0.005, -0.005, 0.0049, -0.0049, 0.0451, -0.0451, 0.05, -0.05,
  0.0500001, -0.0500001, 0.049, -0.049, 0.25, -0.25, 0.5, -0.5, 1, -1, 1.25, 2.345, -2.345, 12.4,
  -12.4, 100.6, 108.0000001, -3, 3,
];

describe("formatters match legacy", () => {
  it("sg at 0, 1 and 2 digits", () => {
    for (const v of values)
      for (const d of [0, 1, 2]) expect(sg(v, d), `${v} ${d}`).toBe(ui.sg(v, d));
    for (const v of values) expect(sg(v)).toBe(ui.sg(v));
  });

  it("pct for GDP and for levels", () => {
    for (const k of ["y", "u", "debt"])
      for (const v of values)
        for (const d of [0, 1]) expect(pct(k, v, d), `${k} ${v} ${d}`).toBe(ui.pct(k, v, d));
  });

  it("nice across magnitudes", () => {
    for (const e of [-3, -2, -1, 0, 1, 2])
      for (const m of [0.9, 1, 1.01, 1.9, 2, 2.1, 2.4, 2.5, 2.6, 4.9, 5, 5.1, 9.9, 10])
        expect(nice(m * 10 ** e), `${m}e${e}`).toBe(ui.nice(m * 10 ** e));
  });

  it("qn and cap", () => {
    for (let t = 0; t < 20; t++) expect(qn(t)).toBe(ui.qn(t));
    for (const s of ["real GDP", "of the workforce", "x"]) expect(cap(s)).toBe(ui.cap(s));
  });
});
