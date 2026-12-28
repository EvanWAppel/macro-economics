import { describe, expect, it } from "vitest";
import { legacyHtml } from "./legacySource";
import { bootExposed, exposedHtml, runLegacy } from "./legacyUi";
import { boot } from "./page";
import { pageScenarios } from "./pageScenarios";
import { playPage } from "./playPage";
import { STATIC_STYLES, snapshot } from "./snapshot";

const html = legacyHtml();

describe("page harness", () => {
  it("pins STATIC_STYLES to the oracle: exactly the fixed style attributes written as markup", () => {
    // Fixed = no `${` inside the attribute. Computed ones stay in the snapshot as property maps.
    const fixed = [...html.matchAll(/style="([^"$]*)"/g)].map((m) => m[1]);
    expect([...new Set(fixed)].sort()).toEqual([...STATIC_STYLES].sort());
  });

  it("boots the legacy page with no script errors and draws every chart", () => {
    const p = boot(html);
    expect(p.errors).toEqual([]);
    expect(p.document.querySelectorAll("svg path").length).toBeGreaterThan(9);
    expect(p.document.getElementById("big")?.getAttribute("viewBox")).toBe("0 0 960 250");
    p.window.close();
  });

  it("round-trips custom properties from markup and from setProperty, so those maps aren't vacuous", () => {
    const p = boot(html);
    const fd = p.document.querySelector<HTMLElement>("#lv-fed .fd");
    expect(fd?.style.getPropertyValue("--z")).toBe("0.5");
    expect(fd?.style.getPropertyValue("--v")).not.toBe("");
    const h1 = p.document.querySelector("h1") as HTMLElement;
    expect(h1.style.getPropertyValue("--dx")).toMatch(/em$/);
    p.window.close();
  });

  it("glides only when motion is allowed and the tab is visible", () => {
    const still = boot(html);
    expect(still.flushFrames()).toBe(0);
    still.window.close();
    const moving = boot(html, { reducedMotion: false });
    expect(moving.flushFrames()).toBeGreaterThan(10);
    moving.window.close();
  });

  it("exposes the UI block's internals from an in-memory copy, leaving the oracle untouched", () => {
    expect(exposedHtml()).not.toBe(html);
    expect(exposedHtml().replace(/;window\.__legacy = [^\n]*\n/, "")).toBe(html);
    const { page, ui } = bootExposed();
    expect(ui.qn(7)).toBe("Q4 2028");
    expect(ui.BASE.ff).toHaveLength(20);
    const R = runLegacy(ui, { v: { fed: -3, priv: -4, buy: -2 } });
    expect(R.floor).not.toBeNull();
    expect(R.mid.ff?.every((v) => v >= 0)).toBe(true);
    expect(runLegacy(ui, {}).parts).toEqual([]);
    page.window.close();
  });

  it("refuses an oracle whose UI block no longer ends the file", () => {
    expect(() => exposedHtml(`${html}\n<!-- x -->`)).toThrow(/oracle edited/);
  });

  it("takes scenario text from the snapshot, not the scripts' source", () => {
    const sc = pageScenarios().find((s) => s.id === "boot");
    if (!sc) throw new Error("no boot scenario");
    const { text } = playPage(html, sc);
    expect(text).toContain("Pull a lever");
    expect(text).not.toContain("function simOne");
    expect(text).not.toContain("run out of room");
  });

  it("gives every scenario a unique id", () => {
    const ids = pageScenarios().map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("snapshots ignore script elements and keep input state", () => {
    const p = boot(html);
    const s = JSON.stringify(snapshot(p.document));
    expect(s).not.toContain('"t":"script"');
    expect(s).toContain('"checked":true');
    p.window.close();
  });
});
