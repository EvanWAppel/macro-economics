import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { quantize } from "./encode";
import { legacyHtml } from "./legacySource";
import { bootExposed, runLegacy } from "./legacyUi";
import { pageScenarios } from "./pageScenarios";
import { playPage } from "./playPage";
import { runStates } from "./runScenarios";
import { quantizeText } from "./snapshot";

// The only writer of test/golden/page and test/golden/run (`vitest -u`). Port tests only read them.
const html = legacyHtml();
const FULL = new Set(["boot", "boot-narrow", "zero-floor"]);
const sha = (s: string) => createHash("sha256").update(s).digest("hex").slice(0, 16);

describe("legacy page matches its goldens", () => {
  it.each(pageScenarios().map((s) => [s.id, s] as const))("%s", async (id, sc) => {
    const trace = playPage(html, sc);
    for (const t of sc.expectText ?? []) expect(trace.text).toContain(t);
    const snaps = trace.snaps.map((n) => quantizeText(JSON.stringify(n)));
    const golden = {
      frames: trace.frames,
      pending: trace.pending,
      hashes: snaps.map(sha),
      ...(FULL.has(id) ? { final: JSON.parse(snaps.at(-1) ?? "null") } : {}),
    };
    await expect(`${JSON.stringify(golden, null, 1)}\n`).toMatchFileSnapshot(
      `../golden/page/${id}.json`,
    );
  });
});

describe("legacy run() matches its goldens", () => {
  it("records every run state", async () => {
    const { page, ui } = bootExposed();
    const out = Object.fromEntries(
      runStates.map(({ id, s }) => {
        const R = runLegacy(ui, s);
        return [
          id,
          { parts: R.parts.map((p) => p.l.k), floor: R.floor, mid: R.mid, lo: R.lo, hi: R.hi },
        ];
      }),
    );
    page.window.close();
    await expect(`${quantize(out)}\n`).toMatchFileSnapshot("../golden/run/run.json");
  });
});
