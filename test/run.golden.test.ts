import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { run } from "../src/model/run";
import { encode, quantize } from "./oracle/encode";
import { bootExposed, runLegacy } from "./oracle/legacyUi";
import { runStates } from "./oracle/runScenarios";

const { page, ui } = bootExposed();
afterAll(() => page.window.close());

describe("TS run()", () => {
  it.each(runStates.map((x) => [x.id, x] as const))(
    "%s: exact lockstep with legacy",
    (_id, { s }) => {
      const want = runLegacy(ui, s);
      const got = run({ v: s.v ?? {}, fed: s.fed ?? true, dur: s.dur ?? 20 });
      expect(got.parts.map((p) => p.k)).toEqual(want.parts.map((p) => p.l.k));
      got.parts.forEach((p, i) => {
        const w = want.parts[i];
        if (!w) throw new Error("part count");
        expect(encode(p.r)).toBe(encode(w.r));
      });
      expect(encode(got.floor)).toBe(encode(want.floor));
      for (const k of ["mid", "lo", "hi"] as const) expect(encode(got[k])).toBe(encode(want[k]));
    },
  );

  it("matches the committed golden", () => {
    const out = Object.fromEntries(
      runStates.map(({ id, s }) => {
        const R = run({ v: s.v ?? {}, fed: s.fed ?? true, dur: s.dur ?? 20 });
        return [
          id,
          { parts: R.parts.map((p) => p.k), floor: R.floor, mid: R.mid, lo: R.lo, hi: R.hi },
        ];
      }),
    );
    const file = resolve(import.meta.dirname, "golden/run/run.json");
    expect(`${quantize(out)}\n`).toBe(readFileSync(file, "utf8"));
  });
});
