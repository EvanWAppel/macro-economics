// @vitest-environment node
import { describe, expect, it } from "vitest";
import { quantize } from "./encode";
import { loadLegacyModel } from "./legacyModel";
import { modelGroups, playRun } from "./modelScenarios";

const legacy = loadLegacyModel();

// The only writer of test/golden/model (run with `vitest -u`). Port tests only read them.
describe("legacy model matches its goldens", () => {
  it.each(Object.entries(modelGroups()))("%s", async (group, runs) => {
    const out = Object.fromEntries(runs.map((r) => [r.id, playRun(legacy.simOne, r)]));
    await expect(`${quantize(out)}\n`).toMatchFileSnapshot(`../golden/model/${group}.json`);
  });
});
