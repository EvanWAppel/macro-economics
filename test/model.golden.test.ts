// @vitest-environment node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { simOne } from "../src/model/simOne";
import { encode, quantize } from "./oracle/encode";
import { loadLegacyModel } from "./oracle/legacyModel";
import { modelGroups, playRun } from "./oracle/modelScenarios";

const legacy = loadLegacyModel();
const golden = (group: string) =>
  readFileSync(resolve(import.meta.dirname, `golden/model/${group}.json`), "utf8");

describe("TS simOne", () => {
  it.each(Object.entries(modelGroups()))("%s: exact lockstep with legacy", (_g, runs) => {
    for (const r of runs) {
      const want = playRun(legacy.simOne, r);
      const got = playRun(simOne, r);
      for (const k of Object.keys(want))
        expect(encode(got[k]), `${r.id} ${k}`).toBe(encode(want[k]));
    }
  });

  it.each(Object.entries(modelGroups()))("%s: matches the committed golden", (group, runs) => {
    const out = Object.fromEntries(runs.map((r) => [r.id, playRun(simOne, r)]));
    expect(`${quantize(out)}\n`).toBe(golden(group));
  });
});
