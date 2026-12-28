# TASKS — macro-economics

`[ ]` todo · `[~]` in progress · `[x]` done · `[!]` blocked.

All groups run **linear** (D-003). There is one branch and one PR per group, and a
fresh-context review before each merge to `main`. Deadline: live by Sunday 2026-12-27.

## G0 · Requirements
- [x] T-R01 Interview; PRD, TASKS and DECISIONS drafted 2026-12-25
- [x] T-R02 Import the artifact as `legacy/index.html` (frozen oracle, version `1798229701-ad19`)
- [x] T-R03 Create public repo `EvanWAppel/macro-economics`, protect `main`, auto-delete merged branches
- [x] T-R04 Switch `CLAUDE.md`/`AGENTS.md` toolchain rules from Python to TypeScript
- [x] T-R05 Fold in the PR #1 review: STATIC_STYLES drop list (D-010), UI-block exposer and `run()` lockstep (D-011), `cancelAnimationFrame` and chart-height stubs, custom-property self-test, quantized page goldens, theme toggle (D-012), dist smoke test

## G1 · Scaffold
- [x] T-S01 pnpm + Vite + strict TS + Vitest (jsdom) + Biome; scripts `dev build test lint typecheck check`
- [x] T-S02 prek hooks: Biome, tsc, Vitest
- [x] T-S03 GitHub Actions CI (lint, typecheck, test, build); `check` required on `main` (2026-12-26, after CI went green on PR #2)
- [x] T-S04 `project.toml` `[commands]` to pnpm (done in G0); `.gitignore` Python entries out, Node in
- [x] T-S05 Pin Node (`.node-version`, `engines`) and pnpm (`packageManager`); Vite `assetsInlineLimit: 0`

## G2 · Oracle
- [x] T-O01 Model harness: extract the first `<script>` block, evaluate in `node:vm` with the export shim; test pins the file's SHA-256 and its two script blocks
- [x] T-O01b UI-block exposer (D-011): in-memory copy with one line before the block's closing `}` exporting `BASE`, `M`, `run`, `nice`, `sg`, `pct`, `qn`, `chart`, an `R` getter and an `S` setter; booted in jsdom
- [x] T-O02 Model runs: 8 levers × 3 strengths × Fed on/off × settings and masks (5 y, 2 y, 1 y, fading, one-off, `n = 8`); JSON round-trip, `-0` encoded; quantized golden files plus exact lockstep (D-009)
- [x] T-O03 Page harness and boot contract shared by legacy and TS: classic scripts in jsdom's realm (TS bundled to an inlined IIFE, CSS inlined); stubs in `beforeParse` (`ResizeObserver` with a fire handle, SVG/`#charts` sizes with `#big` at 250 high, `getBoundingClientRect`, `matchMedia`, `document.hidden`, manual `requestAnimationFrame`/`cancelAnimationFrame` and `performance.now`); real URL; self-test that custom properties round-trip
- [x] T-O04 Snapshot projection of `<body>`: text, attributes listed in the PRD, input state, styles as property maps, SVG markup with sorted attributes, masthead `--dx`/`--dy`; `STATIC_STYLES` dropped by exact match and pinned to the oracle (D-010); theme toggle excluded by id; numeric tokens quantized in committed files (D-009)
- [x] T-O05 Page scenarios: boot, presets, levers at min/mid/max (`input` then `change`), combinations, Fed rule off, durations, scrubber and chart scrub, mini charts and splitter, explainer tabs, zero floor (asserted to trigger), Undo/Reset with glide, resize via the observer, two chart widths
- [x] T-O06 Record goldens; legacy harness tests assert legacy matches its own goldens

- [x] T-O07 Scenario text comes from the snapshot, not `body.textContent` (which includes the inline scripts' source, so text checks passed vacuously); zero floor reached with Fed −3, spending mood −4, purchases −2
- [x] T-O08 Fold in the PR #3 review: mid-glide snapshots and frame counts, Undo glide, reduced motion and hidden tab decoupled, nonzero `#big` offset and an off-left pointer, `tab-moved` really switches tabs, multi-lever split scenarios, jsdom's 6-digit style precision noted

## G3 · Model (test-first, against goldens)
- [x] T-M01 `src/model/`: `P`, constants, `simOne` typed, float-operation order preserved
- [x] T-M02 Baseline (`yrs`, `BASE`), measures (`M`, `SUB`), `run()` with zero floor and band
- [x] T-M03 Model golden test: TS `simOne` matches every recorded run exactly; TS `run()` matches legacy `run()` unrounded in lockstep (D-011)
- [x] T-M04 Unit tests: zero lever is all zeros, Fed rule off leaves `ff` at the lever, floor keeps `ff ≥ 0`, band brackets the central line, lever order, `dur`, strengths ordered (the checks table values move to T-U04, since `T` is built in the UI block)

- [x] T-M05 Fold in the PR #4 review: export `done` for the explainer; document `parts[].k` vs legacy's `p.l` (a Fed-off floor can't occur: with the rule off the funds rate is the baseline plus a cut of at most 3)

## G4 · UI (test-first, against goldens)
- [x] T-U01 `src/styles.css` ported verbatim plus classes for the static inline styles (D-008); `index.html` shell
- [x] T-U02 `src/content/` (SRC, L, PRE, A, T) and `src/format.ts`; lockstep `sg`/`pct`/`nice`/`qn` against legacy on a grid of values (PR #3 review)
- [x] T-U03 Chart SVG (`chart`, `nice`, `PAD`), mini charts, big chart and strip
- [x] T-U04 paint/draw, say-line, presets' pressed state, explainer, waterfall, quarter table, assumptions and checks tables
- [x] T-U05 Events, glide, undo/reset, pointer scrub, resize observer, boot without `claude.hot`
- [x] T-U06 Page golden test: TS page reproduces every snapshot; CSS-parity test (legacy sheet + replacement classes, D-010)
- [x] T-U07 Theme toggle (D-012): Auto / Light / Dark in the footer, `macro-theme` in `localStorage`, blocking `/theme.js` in `<head>`; unit tests for each mode, stored value, blocked storage, pressed state
- [x] T-U08 Harness fixes found by the port: `tsPage` inlines with replacer functions (a replacement *string* turned the bundle's `$$` into `$`, latent in traffic-jam too); `<body>`-level whitespace dropped from snapshots
- [x] T-U09 Fold in the PR #5 review: each static style is paired with its replacement class per element (`STATIC_STYLE_CLASS`), so a class on the wrong element fails; mutation-checked

## G5 · Launch polish
- [x] T-P01 Self-host Archivo variable with both `wdth` and `wght` axes (check that `@fontsource-variable/archivo` ships the `wdth` axis; fall back to a self-hosted woff2 if not)
- [x] T-P02 Meta description, OG/Twitter meta, favicon; `og:image` from a hand-written SVG via `@resvg/resvg-js`
- [x] T-P03 `public/_headers`: strict CSP (self + `static.cloudflareinsights.com` script, `connect-src 'self'`), HSTS, nosniff, referrer, permissions, COOP, `frame-ancestors 'none'`; immutable `/assets/*`
- [x] T-P04 CSP guard test over `dist/` and every rendered scenario
- [x] T-P05 Shipped-page smoke test: boot `dist/index.html` (module script + `theme.js`) in jsdom and check the boot scenario renders
- [x] T-P06 Font decision: confirm `@fontsource-variable/archivo` ships the `wdth` axis, else self-host the woff2; log it
- [x] T-P07 Fold in the PR #6 review: runtime CSP guard intercepts every `innerHTML`/`outerHTML`/`insertAdjacentHTML`/`setAttribute` write across all 58 scenarios (mutation-checked against legacy); og.png's fallback font stated honestly; meta description trimmed to 136 characters

## G6 · Deploy
- [x] T-L01 `wrangler.jsonc`: assets `./dist`, no script, `workers_dev` and `preview_urls` off (D-007), `build.command` (D-014); wrangler pinned; deploy test; `wrangler dev` curl check of headers on `/`, `/assets/*`, `og.png`, `theme.js`, `favicon.svg` and the 404 (2026-12-26, all present)
- [x] T-L01b Fold in the PR #7 review: dry-run deploy from a tree without `dist/`, merge-commit instructions, dashboard build command required, DNS note
- [ ] T-L02 Evan merges the group PRs, connects the repo in Workers Builds and attaches `macro-economics.evanappel.me` (BLOCKED.md)
- [ ] T-L03 Evan checks the live domain by eye on a phone and a desktop
- [ ] T-L04 curl smoke test of the live domain: headers, HTTP→HTTPS, injected beacon, `*.workers.dev` closed
- [ ] T-L05 Update `project.toml` (`deploy`, `origin_urls_closed`) and README; refresh the domain atlas
- [~] T-L06 enki PR (EvanWAppel/enki#101 open; merge after launch): `macro-economics` project card in `data/projects.ts`, id added to `data/interactives.ts`, screenshot; Evan merges
