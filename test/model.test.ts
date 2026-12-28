import { afterAll, describe, expect, it } from "vitest";
import { BASE, M, SUB } from "../src/model/baseline";
import { N } from "../src/model/params";
import { LEVER_KEYS, run } from "../src/model/run";
import { simOne } from "../src/model/simOne";
import { encode } from "./oracle/encode";
import { bootExposed } from "./oracle/legacyUi";

const { page, ui } = bootExposed();
afterAll(() => page.window.close());
const zeros = Array<number>(N).fill(0);

describe("baseline", () => {
  it("is legacy's BASE, M and SUB exactly", () => {
    expect(encode(BASE)).toBe(encode(ui.BASE));
    expect(encode(M)).toBe(encode(ui.M));
    const legacySub = (ui as unknown as { SUB: unknown }).SUB;
    expect(encode(SUB)).toBe(encode(legacySub));
  });

  it("has 20 quarters for every measure, mortgage = 10-year + 2.2", () => {
    for (const [k] of M) expect(BASE[k]).toHaveLength(N);
    BASE.l.forEach((v, t) => {
      expect(BASE.mort[t]).toBe(v + 2.2);
    });
  });
});

describe("simOne", () => {
  it("does nothing when the lever is at zero", () => {
    for (const k of LEVER_KEYS)
      for (const fed of [true, false]) {
        const o = simOne(k, zeros, fed, 1);
        for (const s of Object.values(o)) expect(s.every((v: number) => v === 0)).toBe(true);
      }
  });

  it("with the Fed rule off, the funds rate is just the Fed lever", () => {
    const mask = [1, 2, -1, ...zeros.slice(3)];
    expect(simOne("fed", mask, false, 1).ff).toEqual(mask);
    expect(simOne("buy", mask, false, 1).ff.every((v) => v === 0)).toBe(true);
  });

  it("runs n quarters, and debt aliases cum", () => {
    const o = simOne("buy", [1, ...zeros], true, 1, 8);
    expect(o.y).toHaveLength(8);
    expect(o.debt).toBe(o.cum);
  });

  it("orders strengths: stronger purchases move GDP more", () => {
    const peak = (s: number) => Math.max(...simOne("buy", Array(N).fill(1), false, s).y);
    expect(peak(0)).toBeLessThan(peak(1));
    expect(peak(1)).toBeLessThan(peak(2));
  });
});

describe("run", () => {
  it("leaves the forecast alone when nothing is moved", () => {
    const R = run({ v: {}, fed: true, dur: 20 });
    expect(R.parts).toEqual([]);
    expect(R.floor).toBeNull();
    for (const [k] of M) {
      expect(R.mid[k]).toEqual(BASE[k]);
      expect(R.lo[k]).toEqual(BASE[k]);
      expect(R.hi[k]).toEqual(BASE[k]);
    }
  });

  it("keeps parts in lever order and skips zeroed levers", () => {
    const R = run({ v: { priv: -1, fed: 1, oil: 0 }, fed: true, dur: 20 });
    expect(R.parts.map((p) => p.k)).toEqual(["fed", "priv"]);
  });

  it("holds the funds rate at or above zero and reports the floor", () => {
    const R = run({ v: { fed: -3, priv: -4, buy: -2 }, fed: true, dur: 20 });
    expect(R.floor).not.toBeNull();
    for (const k of ["mid", "lo"] as const) expect(R[k].ff.every((v) => v >= 0)).toBe(true);
  });

  it("brackets the central line with the band", () => {
    const R = run({ v: { tar: 10, oil: 40, give: 1 }, fed: true, dur: 20 });
    for (const [k] of M)
      for (let t = 0; t < N; t++) {
        expect(R.lo[k][t]).toBeLessThanOrEqual(R.mid[k][t] as number);
        expect(R.hi[k][t]).toBeGreaterThanOrEqual(R.mid[k][t] as number);
      }
  });

  it("drops the levers after dur quarters", () => {
    const short = run({ v: { buy: 1 }, fed: false, dur: 4 });
    const p = short.parts[0];
    if (!p) throw new Error("no part");
    expect(p.r[1].def.slice(0, 4).every((v) => v !== 0)).toBe(true);
  });
});
