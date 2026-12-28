# macro-economics

US economy levers: eight faders (Fed rate, Fed bonds, purchases, transfers, income taxes,
tariffs, oil, spending mood) drive a small quarterly model of nine linked measures over five
years against CBO's forecast, drawn as a two-ink print poster with cited sources. Live at
<https://macro-economics.evanappel.me> once deployed.

A TypeScript port of a claude.ai artifact, which lives frozen at `legacy/index.html`. The port
is proven faithful against that file: both run side by side under test, and every number and
every rendered element has to match.

## Develop

```sh
pnpm install
pnpm dev        # Vite dev server
pnpm check      # lint, typecheck, tests, build: what CI runs
```

## Layout

| Path | What |
|---|---|
| `src/model/` | `simOne`, the CBO baseline and `run()` (zero floor, weak-to-strong band), in legacy's order of float operations |
| `src/content/` | Sources, levers and assumptions, extracted verbatim from legacy |
| `src/ui/` | Charts, the page (legacy's UI block in its original order), the theme toggle |
| `src/styles.css`, `src/fonts.css`, `index.html` | Legacy's sheet and markup, plus marked port additions; self-hosted Archivo |
| `test/oracle/` | The harnesses: legacy's model in `node:vm`, both pages in jsdom under one boot contract |
| `test/golden/` | Recordings of legacy, quantized so they pass on any platform (D-009) |
| `public/` | `_headers` (strict CSP), `theme.js`, favicon, `og.png` (from `scripts/og.ts`) |

## How faithfulness is checked

- **Model:** TS `simOne` and `run()` against legacy's own, exactly, on about 800 runs and 15
  scenario states.
- **Page:** both pages boot in jsdom with layout, timing and motion stubbed; 58 scenarios compare
  every element, attribute, style and SVG path after every step, mid-animation included.
- **Goldens:** only `test/oracle/legacy.*.golden.test.ts` records them (`vitest -u`).

Deploys: Cloudflare Workers static assets via Workers Builds on push to `main` (D-007, D-014).
Departures from the artifact: no claude.ai runtime hooks or persistence (D-006), strict CSP
(D-008), an Auto / Light / Dark theme toggle (D-012).
