// The Auto / Light / Dark toggle in the footer (D-012). Auto removes `data-theme`, so the page
// follows the OS; Light and Dark set it, which switches on legacy's override rules. The choice
// is saved under KEY; public/theme.js applies it before first paint.

export const KEY = "macro-theme";
export type Theme = "auto" | "light" | "dark";
const isTheme = (t: unknown): t is Theme => t === "auto" || t === "light" || t === "dark";

/** The saved choice, or Auto when nothing valid is saved or storage is blocked. */
export function savedTheme(): Theme {
  try {
    const t = localStorage.getItem(KEY);
    return isTheme(t) ? t : "auto";
  } catch (e) {
    console.debug("macro-economics: theme storage unavailable", e);
    return "auto";
  }
}

export function applyTheme(t: Theme): void {
  const root = document.documentElement;
  if (t === "auto") delete root.dataset.theme;
  else root.dataset.theme = t;
  for (const b of document.querySelectorAll<HTMLElement>("[data-theme-set]"))
    b.setAttribute("aria-pressed", `${b.dataset.themeSet === t}`);
}

export function initTheme(): void {
  const group = document.getElementById("theme");
  if (!group) throw new Error("#theme missing from index.html");
  applyTheme(savedTheme());
  group.addEventListener("click", (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>("[data-theme-set]")?.dataset.themeSet;
    if (!isTheme(t)) return;
    applyTheme(t);
    try {
      if (t === "auto") localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, t);
    } catch (err) {
      console.debug("macro-economics: theme not saved", err);
    }
  });
}
