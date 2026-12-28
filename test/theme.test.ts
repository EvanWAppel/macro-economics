import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { applyTheme, initTheme, KEY, savedTheme } from "../src/ui/theme";
import { root } from "./helpers/paths";

const shell = () => {
  document.documentElement.removeAttribute("data-theme");
  document.body.innerHTML =
    '<div id="theme"><button data-theme-set="auto"></button><button data-theme-set="light"></button><button data-theme-set="dark"></button></div>';
};
const pressed = () =>
  [...document.querySelectorAll<HTMLElement>("[data-theme-set]")]
    .filter((b) => b.getAttribute("aria-pressed") === "true")
    .map((b) => b.dataset.themeSet);
const click = (t: string) =>
  document
    .querySelector<HTMLElement>(`[data-theme-set="${t}"]`)
    ?.dispatchEvent(new MouseEvent("click", { bubbles: true }));

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
  shell();
});

describe("theme toggle (D-012)", () => {
  it("starts on Auto with no data-theme", () => {
    initTheme();
    expect(document.documentElement.dataset.theme).toBeUndefined();
    expect(pressed()).toEqual(["auto"]);
  });

  it("Light and Dark set data-theme and are remembered; Auto clears both", () => {
    initTheme();
    click("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(localStorage.getItem(KEY)).toBe("dark");
    expect(pressed()).toEqual(["dark"]);
    click("light");
    expect(document.documentElement.dataset.theme).toBe("light");
    click("auto");
    expect(document.documentElement.dataset.theme).toBeUndefined();
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it("restores a saved choice and ignores junk", () => {
    localStorage.setItem(KEY, "dark");
    initTheme();
    expect(pressed()).toEqual(["dark"]);
    localStorage.setItem(KEY, "toString");
    expect(savedTheme()).toBe("auto");
  });

  it("falls back to Auto and keeps working when storage is blocked", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    initTheme();
    expect(pressed()).toEqual(["auto"]);
    click("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("applyTheme presses exactly one button", () => {
    applyTheme("light");
    expect(pressed()).toEqual(["light"]);
  });

  it("public/theme.js applies a saved choice before paint", () => {
    localStorage.setItem(KEY, "light");
    new Function(readFileSync(resolve(root, "public/theme.js"), "utf8"))();
    expect(document.documentElement.dataset.theme).toBe("light");
  });

  it("index.html loads theme.js as a blocking classic script before the module", () => {
    const html = readFileSync(resolve(root, "index.html"), "utf8");
    const t = html.indexOf('<script src="/theme.js"></script>');
    expect(t).toBeGreaterThan(0);
    expect(t).toBeLessThan(html.indexOf('type="module"'));
  });
});
