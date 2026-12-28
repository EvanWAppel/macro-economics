// @vitest-environment node
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { encode, quantize } from "./encode";
import { loadLegacyModel } from "./legacyModel";
import { legacyHtml, legacyScripts } from "./legacySource";
import { modelGroups, playRun } from "./modelScenarios";

describe("the oracle", () => {
  it("is the imported artifact, byte for byte", () => {
    const sha = createHash("sha256").update(legacyHtml()).digest("hex");
    expect(sha).toBe("9f72905c0a35bb11dd3e53f4836f90e8ea6b7189a5f9bf1ca6ea46a54a6ed1b8");
  });

  it("has exactly two inline scripts: the model, then a bare UI block", () => {
    const s = legacyScripts();
    expect(s).toHaveLength(2);
    expect(s[0]).toMatch(/function simOne\(/);
    expect(s[1]?.trimStart().startsWith("{")).toBe(true);
    expect(s[1]?.trimEnd().endsWith("}")).toBe(true);
  });

  it("exposes the model's constants", () => {
    const m = loadLegacyModel();
    expect(m.N).toBe(20);
    expect(Object.keys(m.P)).toHaveLength(14);
    expect([m.LONG, m.DEBT_BP, m.STAB, m.ROLL]).toEqual([0.45, 0.02, 0.27, 0.07]);
  });

  it("runs deterministically: two runs are bit-identical", () => {
    const a = loadLegacyModel();
    const b = loadLegacyModel();
    for (const runs of Object.values(modelGroups()))
      for (const r of runs) expect(encode(playRun(a.simOne, r))).toBe(encode(playRun(b.simOne, r)));
  });

  it("moves something in every lever run, and nothing for an unknown lever", () => {
    const m = loadLegacyModel();
    const g = modelGroups();
    for (const r of g.fed ?? []) expect(playRun(m.simOne, r).y?.some((v) => v !== 0)).toBe(true);
    const none = (g.odd ?? []).find((r) => r.id === "unknown-lever");
    if (!none) throw new Error("missing unknown-lever run");
    for (const s of Object.values(playRun(m.simOne, none)))
      expect(s.every((v) => v === 0)).toBe(true);
  });

  it("quantizes to 9 significant digits and keeps -0", () => {
    expect(quantize([0.1362348330220434, -0, 1 / 3])).toBe(
      '[\n 0.136234833,\n "-0",\n 0.333333333\n]',
    );
  });
});
