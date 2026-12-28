// @vitest-environment node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { root } from "./helpers/paths";
import { tsPageHtml } from "./helpers/tsPage";
import { legacyHtml } from "./oracle/legacySource";
import { STATIC_STYLE_CLASS, STATIC_STYLES } from "./oracle/snapshot";

const legacyCss = (() => {
  const h = legacyHtml();
  return h.slice(h.indexOf("<style>") + 7, h.indexOf("</style>")).trim();
})();
const css = readFileSync(resolve(root, "src/styles.css"), "utf8");
const MARK = "/* --- port additions (not in legacy) --- */";

describe("stylesheet parity (D-010)", () => {
  it("starts with legacy's sheet, byte for byte, then the port's additions", () => {
    const at = css.indexOf(MARK);
    expect(at).toBeGreaterThan(0);
    expect(css.slice(0, at).trim()).toBe(legacyCss);
  });

  it("gives every dropped static style a class rule with the same declaration", () => {
    const added = css.slice(css.indexOf(MARK));
    const rules = [...added.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({
      sel: (m[1] ?? "").replace(/\/\*[\s\S]*?\*\//g, "").trim(),
      body: (m[2] ?? "").trim(),
    }));
    for (const st of STATIC_STYLES) {
      const cls = STATIC_STYLE_CLASS[st];
      const r = rules.find((x) => x.body === st && new RegExp(`\\.${cls}$`).test(x.sel));
      expect(r, `${st} -> .${cls}`).toBeDefined();
    }
  });

  it("ships the sheet unminified and unreordered", async () => {
    const html = await tsPageHtml();
    const shipped = html.slice(html.indexOf("<style>") + 7, html.indexOf("</style>"));
    const squash = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, "");
    // The font faces (D-013) come first, from src/fonts.css; the rest is the sheet unchanged.
    const noFaces = shipped.replace(/@font-face\s*\{[^}]*\}/g, "");
    expect(squash(noFaces)).toBe(squash(css));
  });

  it("keeps style= out of index.html and any inline style in the shell", () => {
    const shell = readFileSync(resolve(root, "index.html"), "utf8");
    expect(shell).not.toMatch(/\sstyle=/);
    expect(shell).not.toMatch(/<style/);
    expect(shell).not.toMatch(/\son\w+=/);
  });
});
