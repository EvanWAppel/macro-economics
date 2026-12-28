// Apply the saved theme before first paint (D-012). A classic, blocking script from 'self',
// because the CSP forbids inline script. A blocked localStorage falls back to Auto.
(() => {
  try {
    const t = localStorage.getItem("macro-theme");
    if (t === "light" || t === "dark") document.documentElement.dataset.theme = t;
  } catch (e) {
    console.debug("macro-economics: theme storage unavailable", e);
  }
})();
