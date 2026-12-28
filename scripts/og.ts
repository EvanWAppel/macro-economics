// Renders public/og.png (1200×630) from a hand-written SVG in the page's two-ink style:
// blue plate under a red plate, overprinted. Run: node scripts/og.ts
// resvg can't read woff2 and no Archivo TTF is installed, so it renders with the first system
// fallback in `font` (Helvetica Neue on macOS), as traffic-jam's card does. Regenerating it on
// another machine may pick a different fallback.
import { writeFileSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";

const ink = "#00171a",
  blue = "#0066f0",
  red = "#f5391b";
const font = "Archivo, Helvetica Neue, Arial, sans-serif";
// Two plates of the headline, the red one slipped sideways and down, multiplied over the blue.
const plate = (color: string, dx: number, dy: number) =>
  `<g transform="translate(${dx} ${dy})" fill="${color}" style="mix-blend-mode:multiply">
    <text x="64" y="250" font-family="${font}" font-weight="900" font-size="210" letter-spacing="-10">Pull a</text>
    <text x="64" y="440" font-family="${font}" font-weight="900" font-size="210" letter-spacing="-10">lever</text>
  </g>`;
// A forecast line and a scenario line that part ways, as on the page's charts.
const pts = (f: (t: number) => number) =>
  Array.from({ length: 20 }, (_, t) => `${(700 + t * 23).toFixed(1)} ${f(t).toFixed(1)}`).join("L");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#fff"/>
  <g style="isolation:isolate">
    ${plate(blue, 0, 0)}
    ${plate(red, 10, 6)}
    <path d="M${pts((t) => 300 - t * 2)}" fill="none" stroke="${blue}" stroke-width="9" stroke-linejoin="round" style="mix-blend-mode:multiply"/>
    <path d="M${pts((t) => 300 - t * 2 + 70 * Math.sin(Math.min(t, 10) / 6.4))}" fill="none" stroke="${red}" stroke-width="9" stroke-linejoin="round" style="mix-blend-mode:multiply"/>
  </g>
  <rect x="64" y="500" width="1072" height="4" fill="${ink}"/>
  <text x="64" y="560" font-family="${font}" font-weight="600" font-size="34" fill="${ink}">Eight levers on the US economy, against CBO's forecast, 2027–2031</text>
</svg>`;
const png = new Resvg(svg, { font: { loadSystemFonts: true } }).render().asPng();
writeFileSync(new URL("../public/og.png", import.meta.url), png);
console.debug(`og.png: ${png.length} bytes`);
