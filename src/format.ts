// Number and label formatting, verbatim from legacy/index.html.

/** Signed, with a true minus sign; no sign when it rounds to zero. */
export const sg = (v: number, d = 1) => {
  const r = Math.abs(v).toFixed(d);
  return (+r === 0 ? "" : v < 0 ? "−" : "+") + r;
};

/** Quarter label: 0 → "Q1 2027". */
export const qn = (t: number) => `Q${(t % 4) + 1} ${2027 + ((t / 4) | 0)}`;

/** A measure's value: GDP signed, the rest as levels with a minus below −0.05. */
export const pct = (k: string, v: number, d: number) =>
  k === "y" ? `${sg(v, d)}%` : `${(v < -0.05 ? "−" : "") + Math.abs(v).toFixed(d)}%`;

export const cap = (s: string) => (s[0] ?? "").toUpperCase() + s.slice(1);

/** The next 1, 2, 2.5, 5 or 10 step at or above `r`. */
export const nice = (r: number) => {
  const p = 10 ** Math.floor(Math.log10(r));
  return [1, 2, 2.5, 5, 10].map((x) => x * p).find((x) => x >= r - 1e-9) as number;
};
