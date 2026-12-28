import { nice } from "../format";
import { BASE, type MeasureRow } from "../model/baseline";
import { N } from "../model/params";
import type { Result } from "../model/run";

export const PAD = { l: 40, r: 20, t: 14, b: 4 };

/**
 * One chart, two inks: blue forecast, red scenario, overprinted. The big chart adds the axis,
 * the weak-to-strong band and the two dots. Markup and number formatting are legacy's, byte
 * for byte; SVG presentation attributes pass the strict CSP (D-008).
 */
export function chart(R: Result, q: number, m: MeasureRow, svg: Element, big?: boolean): void {
  const [k, , , span] = m,
    w = svg.clientWidth || 200,
    h = svg.clientHeight || 44,
    pad = big ? PAD : { l: 0, r: 7, t: 7, b: 5 };
  const all = [...R.lo[k], ...R.hi[k], ...BASE[k]];
  let a = Math.min(...all),
    b = Math.max(...all),
    st = 1;
  if (b - a < span) {
    const e = (span - b + a) / 2;
    a -= e;
    b += e;
  }
  if (k === "ff" && a < 0) a = 0;
  if (big) {
    st = nice((b - a) / 4);
    a = Math.floor(a / st + 1e-9) * st;
    b = Math.ceil(b / st - 1e-9) * st;
  }
  const X = (t: number) => pad.l + ((w - pad.l - pad.r) * t) / (N - 1),
    Y = (v: number) => pad.t + ((h - pad.t - pad.b) * (b - v)) / (b - a);
  const pts = (d: readonly number[], rev?: boolean) => {
    const p = d.map((v, t) => `${X(t).toFixed(1)} ${Y(v).toFixed(1)}`);
    return (rev ? p.reverse() : p).join("L");
  };
  const sw = big ? 7 : 4,
    x = X(q);
  let s = "";
  if (big) {
    s +=
      '<defs><pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="3" cy="3" r="1.35" fill="var(--red)"/></pattern></defs>';
    for (let v = a; v <= b + 1e-9; v += st)
      s += `<line x1="${pad.l}" x2="${w}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="0" y="${Y(v) + 5}">${k === "y" && v > 1e-9 ? "+" : v < -1e-9 ? "−" : ""}${+Math.abs(v).toFixed(2)}</text>`;
    s += `<path d="M${pts(R.hi[k])}L${pts(R.lo[k], true)}Z" fill="url(#dots)"/>`;
  }
  s += `<line x1="${x}" x2="${x}" y1="${big ? 0 : 2}" y2="${h}" stroke="var(--ink)" stroke-width="${big ? 2 : 1}"/>`;
  s += `<path class="mx" d="M${pts(BASE[k])}" fill="none" stroke="var(--blue)" stroke-width="${sw}" stroke-linejoin="round"/><path class="mx" d="M${pts(R.mid[k])}" fill="none" stroke="var(--red)" stroke-width="${sw}" stroke-linejoin="round"/>`;
  if (big)
    s += `<circle class="mx" cx="${x}" cy="${Y(BASE[k][q] as number)}" r="11" fill="var(--blue)"/><circle class="mx" cx="${x}" cy="${Y(R.mid[k][q] as number)}" r="11" fill="var(--red)"/>`;
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  svg.innerHTML = s;
}
