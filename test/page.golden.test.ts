import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { tsPageHtml } from "./helpers/tsPage";
import { firstDiff } from "./oracle/diff";
import { legacyHtml } from "./oracle/legacySource";
import { pageScenarios } from "./oracle/pageScenarios";
import { playPage } from "./oracle/playPage";
import { quantizeText } from "./oracle/snapshot";

const legacy = legacyHtml();
const sha = (s: string) => createHash("sha256").update(s).digest("hex").slice(0, 16);

describe("TS page reproduces the legacy page", () => {
  it.each(pageScenarios().map((s) => [s.id, s] as const))("%s", async (id, sc) => {
    const html = await tsPageHtml();
    const want = playPage(legacy, sc);
    const got = playPage(html, sc);
    // Lockstep, exact: every snapshot after every op, and the frames each op ran.
    expect(got.frames).toEqual(want.frames);
    expect(got.pending).toBe(want.pending);
    want.snaps.forEach((w, i) => {
      const g = got.snaps[i];
      if (g === undefined) throw new Error(`${id}: no snapshot ${i}`);
      expect(firstDiff(w, g), `${id} snapshot ${i}`).toBeNull();
    });
    // And the committed golden (read-only here; only the legacy test records them).
    const file = JSON.parse(
      readFileSync(resolve(import.meta.dirname, `golden/page/${id}.json`), "utf8"),
    );
    expect(got.snaps.map((n) => sha(quantizeText(JSON.stringify(n))))).toEqual(file.hashes);
  });
});
