# PRD — macro-economics

**Status:** drafted from the Requirements interview, 2026-12-25. **Target:** live at
`https://macro-economics.evanappel.me` by Sunday 2026-12-27, and listed on the evanappel.me
Interactives tab.

## What it is

An interactive explorer of the US economy, styled as a two-colour print poster. The reader moves
eight faders (Fed interest rate, Fed bond holdings, federal purchases, transfer payments, income
taxes, average tariff rate, oil price, private spending mood) and watches nine linked measures
respond quarter by quarter from 2027 to 2031: size of the economy, unemployment, inflation,
growth, the Fed funds rate, the 10-year yield, the 30-year mortgage rate, the deficit and the
debt. Blue ink is CBO's December 2026 forecast, red ink is the reader's scenario, and where they
agree they overprint. A dotted band shows the range from weak to strong estimates of each effect.

Below the console: how each lever's effect travels (five steps per lever), a waterfall splitting
the change among the levers, a table of every quarter, where the economy stands in December
2026, the assumptions with their weak/central/strong settings and evidence, a table of tests
against published results, what the model leaves out, how the forecast is set up, and sources.

The page already exists as a claude.ai artifact ("US economy levers"), imported as
`legacy/index.html` (version `1798229701-ad19`, SHA-256 `9f72905c…6ed1b8`): one 57 KB file with
the model, data, copy and styling inline. This project rebuilds it as a TypeScript codebase
without changing what a reader sees.

## Goals

1. **Faithful port.** The rebuilt page matches the artifact's levers, presets, Fed rule toggle,
   duration, quarter scrubber, charts, overprint, slipping headline, explainer tabs, waterfall,
   tables, copy, sources, dark mode, reduced motion and responsive layout.
2. **Proof of faithfulness.** The legacy page is the oracle. Its model (`simOne`) is
   deterministic, so a harness drives it directly across levers, strengths and settings and
   records every series. A second harness boots the page in jsdom and records what it renders.
   The TypeScript build must reproduce both.
3. **Real unit tests.** The model, the baseline, the scenario runner (including the zero floor
   and the weak/strong band), the formatters and the chart geometry live in pure TypeScript
   modules that can be tested without a browser.
4. **Shipped.** Served from Cloudflare Workers static assets at the subdomain, with HTTPS,
   strict security headers, social previews and cookieless analytics. A card on the
   evanappel.me Interactives tab follows launch.

## Non-goals (v1)

- New levers, new measures, retuned parameters, new copy or a redesign. Bug fixes the port
  uncovers are allowed, and each one is logged in `DECISIONS.md` (D-005).
- Updating the December 2026 figures or re-verifying them against the cited sources. They are
  ported verbatim; Evan spot-checks them (D-004).
- Persistence, shareable scenario URLs, accounts or server-side code (D-006).
- PR preview URLs. The custom domain is the only URL (D-007).

## Users

Curious general readers arriving from a shared link, on phones as often as desktops. They hear
"the Fed raised rates" or "tariffs are inflationary" and want to see what that does.

## Functional requirements

Carried over from the artifact unchanged:

| Area | Behavior |
|---|---|
| Masthead | "Pull a lever" in two plates; the red plate slips sideways with GDP and up or down with inflation (`--dx`/`--dy`, clamped to ±0.17em); a live say-line summarizing the scenario |
| Presets | Six: Fed hikes two points, Oil spike, Stimulus checks, Trade war, Recession, Austerity; each sets levers, duration and quarter (default Q4 2028); pressed when the moved levers and the duration match (the Fed rule and quarter are not compared) |
| Levers | Eight vertical faders (horizontal below 640 px) with blue zero mark and red value mark, output text, `aria-valuetext`, hint line; `on` state when moved |
| Settings | "Let the Fed respond" (Taylor rule) toggle, default on; levers stay for 5 / 2 / 1 years; Undo (60 deep; restores state but keeps the current quarter; one entry per fader drag, from the first `input` to `change`) and Reset all |
| Model | `simOne` per lever × three strengths; Fed rule; zero floor on the funds rate shown as its own part; band = root-sum-square of weak/strong deviations |
| Results | Big chart of the chosen measure with axis, band, scrub line and two dots; quarter scrubber (and pointer drag on the chart); nine mini charts that pick the big one; sticky strip of four figures below 1020 px |
| Glide | Boot, presets, Undo and Reset animate from the old lever values to the new for 650 ms (ease-out quartic), re-running everything `paint()` draws each frame; skipped under reduced motion or a hidden tab |
| Explainer | Eight tabs; five steps each with this lever's own effect in the chosen quarter; an example setting when the lever is not moved |
| Waterfall | Split the change in any measure among the moved levers, sorted by size, plus "Fed rate stuck at zero" and a total |
| Tables | All results by quarter (in a `<details>`); assumptions with weak/central/strong range marks; checks against published results, computed live |
| Copy | Where the economy stands, what it leaves out, how the forecast is set up, sources (32 entries), all verbatim |
| Theme | Light and dark via `light-dark()`; overprint via `mix-blend-mode` multiply/screen. Legacy's `data-theme` override rules are kept; the claude.ai host set the attribute, and the port's new toggle sets it (below) |
| Layout | Breakpoints at 1020 px and 640 px; mobile stacks tables (`.stack`) with `data-l` labels |
| Resize | `ResizeObserver` on the mini-chart grid redraws charts when its width changes |

Changes from the artifact, all chosen in the interview:

- Drop the `self.claude.hot` hooks (`ready`, `snapshot`, `data`) and the `claude:search` meta.
  The page boots directly into the default scenario, as legacy does without the runtime. No
  persistence replaces them (D-006).
- Self-host Archivo (variable, `wdth` 62–125 and `wght` 400–900) instead of Google Fonts.
- Add Open Graph and Twitter meta, an `og:image`, a favicon and a meta description.
- Cloudflare Web Analytics by zone injection on the custom domain, no snippet (as traffic-jam
  D-011).
- **Theme toggle (D-012), new.** An Auto / Light / Dark segmented control in the footer band,
  next to "Data checked December 25, 2026", styled like the existing `.bar` buttons (pressed =
  underline). Auto removes `data-theme` and follows the OS; Light and Dark set it. The choice is
  saved in `localStorage` under `macro-theme` (the only thing persisted; D-006 still holds for
  the scenario) and applied before first paint by a small blocking external `/theme.js` in
  `<head>`, since the CSP forbids inline script. Storage reads and writes are wrapped so a
  blocked `localStorage` falls back to Auto. Copy for the label: "Theme".
- Strict CSP without `'unsafe-inline'` (D-008). Legacy writes inline `style` attributes in six
  places: the year labels under the scrubber (`left`), two sections' `padding-top:0`, each
  fader's `--z`/`--v`, the waterfall's `<u>`/`<i>` (`left`, `width`) and empty-state padding,
  and the assumption range marks (`left`). Static ones become classes; computed ones are set
  through the CSSOM after rendering. SVG presentation attributes and the masthead's
  `style.setProperty` already pass a strict CSP and stay as they are.

## Technical approach

- **Stack:** Vite + vanilla TypeScript (strict), pnpm, Vitest (jsdom for DOM tests), Biome,
  `tsc --noEmit`, prek, GitHub Actions CI as a required check on `main`. No UI framework.
  Versions match traffic-jam.
- **Layout:**
  - `legacy/index.html`: the artifact, frozen. It is the oracle and never edited.
  - `src/model/`: the `P` strength table, constants, `simOne`, the baseline (`BASE`, `yrs`),
    measures (`M`, `SUB`) and `run()` (parts, zero floor, band). No DOM.
  - `src/content/`: sources (`SRC`), levers (`L`, steps, formatters), presets (`PRE`),
    assumptions (`A`) and checks (`T`), ported verbatim.
  - `src/format.ts`: `sg`, `qn`, `pct`, `cap`, `nice`.
  - `src/ui/`: chart SVG, paint/draw, explainer, waterfall, tables, events, glide, boot.
  - `src/styles.css`: the artifact's CSS verbatim, plus classes replacing static inline styles.
  - `test/golden/`: recordings taken from the legacy page.
- **Model oracle.** The harness reads `legacy/index.html` as text, pulls out the first
  `<script>` block (the model: `N`, `P`, `LONG`, `DEBT_BP`, `STAB`, `ROLL`, `simOne`) and
  evaluates it in a `node:vm` context with `;({N, P, LONG, DEBT_BP, STAB, ROLL, simOne})`
  appended, because top-level `const` and `function` in a script are not all context
  properties. It records `simOne` for each of the eight levers × three strengths × Fed rule on
  and off, at several settings (negative, positive, extremes) and masks (all five years, two
  years, one year, the checks' fading and one-off masks, `n = 8`). Records are JSON
  round-tripped, `-0` encoded with `Object.is`. The TS `simOne` must keep the original order of
  floating-point operations and match exactly in a same-machine lockstep run. `simOne` uses
  only `+ − × ÷`, so its recordings should be portable; the checks' fade mask (`.85 ** t`) is
  built with the identical expression. Committed golden files still hash numbers rounded to 9
  significant digits (D-009).
- **UI-block internals (D-011).** The second `<script>` is a bare `{ … }` block, so its
  `const`s (`BASE`, `yrs`, `M`, `run`, `R`, `S`, `nice`, `sg`, `pct`, `qn`, `chart`) are
  block-scoped and no appended expression can reach them. The harness reads an in-memory copy
  of the page with one line inserted before the block's closing `}` that hands those names out
  (with a getter for `R` and a setter for `S`), boots it in jsdom, and runs `run()` in exact
  lockstep with the TS `run()` across scenarios, comparing `mid`, `lo`, `hi`, `parts` and
  `floor` unrounded. The file on disk is never changed; a test pins its SHA-256 and its two
  script blocks.
- **Page oracle.** One jsdom harness boots both pages under the same stubs, installed in
  `beforeParse` because the scripts run during parsing: `ResizeObserver` (with a handle to fire
  its callback); `clientWidth` and `clientHeight` on SVG elements and `#charts`, with `#big` at
  250 high and the minis at 44 (`chart()` falls back to 200 × 44, which would shrink the big
  chart silently); `requestAnimationFrame` *and* `cancelAnimationFrame` (boot's `glide` calls
  `cancelAnimationFrame` before its reduced-motion check, and jsdom has neither without
  `pretendToBeVisual`);
  `getBoundingClientRect` on `#big` for the pointer scrub; `matchMedia` (reduced motion on, so
  boot draws without gliding; a glide scenario drives `requestAnimationFrame` and
  `performance.now` by hand); `document.hidden`; and a real URL. The TS page is bundled to one
  IIFE and inlined with its CSS, so both run as classic scripts in jsdom's realm. A harness self-test
  asserts that jsdom round-trips custom properties (`--v` from attribute markup and from
  `setProperty`, `--dx`), so those comparisons are not vacuous. Each scenario
  records a normalized snapshot of `<body>`: text, `aria-*`, `role`, `value`, `checked`,
  `disabled`, `data-*`, `id`, `class`, `href`, `title`, inline styles as sorted property maps
  (D-008), the SVGs' markup with attributes sorted, and the masthead's `--dx`/`--dy`. The
  named list of legacy's fixed inline styles (`STATIC_STYLES`: the five year labels, the two
  `padding-top:0` sections, the waterfall's empty-state padding) is dropped from the snapshot by
  exact whole-attribute match, and the port's replacement classes are left out of the class
  comparison; a test pins the list to the oracle, and a CSS-parity test checks the classes carry
  the same rules (D-010). Numeric tokens in the committed page goldens are quantized like the
  model's (D-009); the legacy-vs-TS page lockstep stays exact. Scenarios:
  boot; every preset; each lever at min, max and a middle step; several levers together; Fed
  rule off; each duration; scrubber at each end; chart pointer scrub; each mini chart and each
  splitter measure; each explainer tab, moved and not moved; a zero-floor case that asserts
  the floor triggered (the say-line's "run out of room" clause and the "Fed rate stuck at zero"
  bar); Undo and Reset (with a glide run to completion); a resize that changes the stubbed
  `#charts` width and fires the observer; two stubbed chart widths. Fader scenarios dispatch
  `input` then `change`, as a real drag does, so the undo depth is right. jsdom applies no media
  queries and no script reads `data-theme`, so there are no theme or breakpoint scenarios: the
  CSS-parity test covers those rules, and Evan checks them by eye. The theme toggle (D-012) is
  new markup in the footer, so the snapshot excludes it by id, and its own tests cover it.
  Glide scenarios snapshot mid-animation (after 1, 10 and 20 frames) and record how many frames
  each op ran, so easing, duration and interpolation are checked; two boots separate reduced
  motion from a hidden tab. `#big` sits at a nonzero page offset so the pointer scrub's `- left`
  is exercised. One known limit: jsdom keeps inline style lengths (`left`, `width`) to 6
  significant digits through both markup and the CSSOM, so the waterfall and range-mark
  positions are compared to that precision; custom properties keep full precision.
- **Shipped-page smoke test.** The harness runs the inlined IIFE build; a separate test boots
  `dist/index.html` with its module script and `theme.js` and checks it renders the boot
  scenario, so the shipped bundle is exercised too.
- **Bug fixes vs. the oracle (D-005).** If the port finds one, it lands behind a
  `legacyCompat` branch in the model or as a page divergence excluded from the goldens, with a
  DECISIONS entry Evan confirms and a unit test.
- **CSP guard.** A build-output test scans `dist/` for inline `<script>` or `<style>`,
  `style=` and `on*=` attributes and `data:` URLs, and every rendered page scenario is checked
  for `style` attributes written as markup. Vite's `assetsInlineLimit` is `0`.
- **Hosting:** a Cloudflare Worker that serves `dist/` as static assets, with no Worker
  script, connected to GitHub through Workers Builds. `main` deploys to production.
  `workers_dev` and `preview_urls` are off, and Evan attaches `macro-economics.evanappel.me` in
  the dashboard (D-007). No API token is stored anywhere. `public/_headers` sets a strict CSP
  (`default-src 'none'`, self plus the analytics beacon), HSTS, nosniff, a referrer policy,
  COOP and `frame-ancestors 'none'`; the header set is the one proven live on federal-budget.
- **Node:** pinned in `.node-version` and `engines`. `tsconfig` targets ES2022, so `**` is
  never downleveled.
- **og:image:** a hand-written SVG card rendered to PNG with `@resvg/resvg-js`.

## Data

No external data is fetched. The figures are the strength table, constants, CBO baseline
series, the December 2026 "where the economy stands" numbers, the oil price and the source
list, all already in the artifact's code and copy. They are ported verbatim (D-004), and the
goldens are the check. The page says "Data checked December 25, 2026"; that stays as written.

## Definition of done

- [ ] Model goldens green: the TS `simOne` reproduces every recorded run exactly in lockstep.
- [ ] Page goldens green: snapshots match across every scenario; `dist/` boots.
- [ ] Unit tests, Biome and `tsc` green; prek hooks installed; CI required on `main`.
- [ ] `https://macro-economics.evanappel.me` serves the build over HTTPS (curl-verified: 200,
      title, security headers, font and assets served from self, beacon injected).
- [ ] Evan has looked at the live page on a phone and a desktop, in light and dark, and tried the theme toggle.
- [ ] `*.workers.dev` origin status recorded in `project.toml`.
- [ ] `project.toml`, README and the domain atlas updated.
- [ ] Card PR opened in enki, adding `macro-economics` to the Interactives tab; Evan merges.
