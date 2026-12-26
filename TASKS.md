# TASKS — macro-economics

`[ ]` todo · `[~]` in progress · `[x]` done · `[!]` blocked.

All groups run **linear** (D-003). There is one branch and one PR per group, and a
fresh-context review before each merge to `main`. Deadline: live by Sunday 2026-12-27.

## G0 · Requirements
- [x] T-R01 Interview; PRD, TASKS and DECISIONS drafted 2026-12-25
- [x] T-R02 Import the artifact as `legacy/index.html` (frozen oracle, version `1798229701-ad19`)
- [x] T-R03 Create public repo `EvanWAppel/macro-economics`, protect `main`, auto-delete merged branches
- [x] T-R04 Switch `CLAUDE.md`/`AGENTS.md` toolchain rules from Python to TypeScript

## G1 · Scaffold
- [ ] T-S01 pnpm + Vite + strict TS + Vitest (jsdom) + Biome; scripts `dev build test lint typecheck check`
- [ ] T-S02 prek hooks: Biome, tsc, Vitest
- [ ] T-S03 GitHub Actions CI (lint, typecheck, test, build); make `check` a required status on `main`
- [ ] T-S04 `project.toml` `[commands]` to pnpm; `.gitignore` Python entries out, Node in
- [ ] T-S05 Pin Node (`.node-version`, `engines`) and pnpm (`packageManager`); Vite `assetsInlineLimit: 0`

## G2 · Oracle
- [ ] T-O01 Model harness: extract the first `<script>` block, evaluate in `node:vm` with the export shim; test pins the file's SHA-256 and its two script blocks
- [ ] T-O02 Model runs: 8 levers × 3 strengths × Fed on/off × settings and masks (5 y, 2 y, 1 y, fading, one-off, `n = 8`); JSON round-trip, `-0` encoded; quantized golden files plus exact lockstep (D-009)
- [ ] T-O03 Page harness and boot contract shared by legacy and TS: classic scripts in jsdom's realm (TS bundled to an inlined IIFE, CSS inlined); stubs in `beforeParse` (`ResizeObserver`, SVG/`#charts` sizes at two widths, `getBoundingClientRect`, `matchMedia`, `document.hidden`, manual RAF and `performance.now`); real URL
- [ ] T-O04 Snapshot projection of `<body>`: text, attributes listed in the PRD, input state, styles as property maps, SVG markup with sorted attributes, masthead `--dx`/`--dy`
- [ ] T-O05 Page scenarios: boot, presets, levers at min/mid/max, combinations, Fed rule off, durations, scrubber and chart scrub, mini charts and splitter, explainer tabs, zero floor, Undo/Reset with glide, two widths, dark via `matchMedia` and `data-theme`
- [ ] T-O06 Record goldens; legacy harness tests assert legacy matches its own goldens

## G3 · Model (test-first, against goldens)
- [ ] T-M01 `src/model/`: `P`, constants, `simOne` typed, float-operation order preserved
- [ ] T-M02 Baseline (`yrs`, `BASE`), measures (`M`, `SUB`), `run()` with zero floor and band
- [ ] T-M03 Model golden test: TS matches every recorded run exactly
- [ ] T-M04 Unit tests: zero lever is all zeros, Fed rule off leaves `ff` at the lever, floor keeps `ff ≥ 0`, band brackets the central line, the checks table values

## G4 · UI (test-first, against goldens)
- [ ] T-U01 `src/styles.css` ported verbatim plus classes for the static inline styles (D-008); `index.html` shell
- [ ] T-U02 `src/content/` (SRC, L, PRE, A, T) and `src/format.ts`
- [ ] T-U03 Chart SVG (`chart`, `nice`, `PAD`), mini charts, big chart and strip
- [ ] T-U04 paint/draw, say-line, presets' pressed state, explainer, waterfall, quarter table, assumptions and checks tables
- [ ] T-U05 Events, glide, undo/reset, pointer scrub, resize observer, boot without `claude.hot`
- [ ] T-U06 Page golden test: TS page reproduces every snapshot

## G5 · Launch polish
- [ ] T-P01 Self-host Archivo variable with both `wdth` and `wght` axes (check that `@fontsource-variable/archivo` ships the `wdth` axis; fall back to a self-hosted woff2 if not)
- [ ] T-P02 Meta description, OG/Twitter meta, favicon; `og:image` from a hand-written SVG via `@resvg/resvg-js`
- [ ] T-P03 `public/_headers`: strict CSP (self + `static.cloudflareinsights.com` script, `connect-src 'self'`), HSTS, nosniff, referrer, permissions, COOP, `frame-ancestors 'none'`; immutable `/assets/*`
- [ ] T-P04 CSP guard test over `dist/` and every rendered scenario

## G6 · Deploy
- [ ] T-L01 `wrangler.jsonc`: assets `./dist`, no script, `workers_dev` and `preview_urls` off (D-007); wrangler pinned; deploy test; `wrangler dev` curl check of headers on `/`, `/assets/*`, `og.png` and the 404
- [ ] T-L02 Evan merges the group PRs, connects the repo in Workers Builds and attaches `macro-economics.evanappel.me` (BLOCKED.md)
- [ ] T-L03 Evan checks the live domain by eye on a phone and a desktop
- [ ] T-L04 curl smoke test of the live domain: headers, HTTP→HTTPS, injected beacon, `*.workers.dev` closed
- [ ] T-L05 Update `project.toml` (`deploy`, `origin_urls_closed`) and README; refresh the domain atlas
- [ ] T-L06 enki PR: `macro-economics` project card in `data/projects.ts`, id added to `data/interactives.ts`, screenshot; Evan merges
