# DECISIONS — the Ledger

The durable *why*. One entry per decision with a **real trade-off** — what was chosen, what was rejected, and why. Append-only; newest at the bottom. The agent drafts the entry; the human confirms it.

## D-001 · 2026-12-25 · Rebuild in TypeScript, not ship the artifact as-is *(confirmed by Evan 2026-12-25)*
**Chose:** a faithful rewrite to Vite + vanilla strict TypeScript, with pnpm, Vitest, Biome, tsc and prek, the same stack as traffic-jam and consumer-credit.
**Rejected:** shipping the single-file artifact with light hardening (faster, but no unit tests and a CSP that needs `'unsafe-inline'`); a UI framework (the page is SVG and plain DOM).
**Why:** a model in pure modules can be unit-tested, and one stack across the interactive pages keeps them maintainable. This overrides the portfolio's uv/pytest/ruff/ty defaults for this project only.

## D-002 · 2026-12-25 · Golden master: model recordings plus page snapshots *(confirmed by Evan 2026-12-25)*
**Chose:** keep the artifact as `legacy/index.html`. Run its `simOne` directly in `node:vm` across levers, strengths and settings, and boot the page in jsdom to snapshot what it renders. The TS build must match both.
**Rejected:** unit tests against hand-computed expectations only.
**Why:** "faithful" needs an oracle, and this one is cheap: the model is deterministic (no random numbers), so its recordings are exact. Cost: the port must keep the original order of floating-point operations, and jsdom needs layout, `matchMedia` and animation-frame stubs.

## D-003 · 2026-12-25 · Linear groups, CI as a required check *(drafted — awaiting Evan's confirmation)*
**Chose:** one branch and PR per task group (G1–G6), a fresh-context review before each merge, and GitHub Actions (lint, typecheck, test, build) required on `main`.
**Rejected:** fanning G4 out to worktree subagents.
**Why:** model → chart → paint/draw → events is a chain, and the UI tasks share `src/ui/`, so parallel worktrees would mostly add merge work. Same call as traffic-jam D-007.

## D-004 · 2026-12-25 · Port the figures verbatim; Evan spot-checks *(drafted — awaiting Evan's confirmation)*
**Chose:** port the strength table, constants, CBO baseline, December 2026 figures and sources exactly as the artifact has them. Evan spot-checks them against the cited sources.
**Rejected:** the agent re-verifying every figure; refreshing the data before launch.
**Why:** these are public numbers already in the code, so porting them keeps the "agent never inspects raw data" rule, and re-verification doesn't fit the weekend. Risk: an error carried over from the artifact survives the port, and the golden master can't catch it, by design. One source is weak and worth Evan's eye: the oil price cites a trading firm's morning brief (`SRC.wti`).

## D-005 · 2026-12-25 · Bugs the port finds: fix, log, keep out of the oracle *(drafted — awaiting Evan's confirmation)*
**Chose:** each fix gets a DECISIONS entry Evan confirms and its own unit test. A model fix branches on `legacyCompat` so golden runs keep legacy behavior; a page fix is excluded from the page goldens by name. No other changes to behavior, copy or design.
**Rejected:** bug-for-bug faithfulness with fixes deferred.
**Why:** a crash or a visible glitch is not a behavior worth keeping, and a fix in the model would otherwise turn exact-match goldens red for good. Same rule as traffic-jam D-005 and D-008.

## D-006 · 2026-12-25 · No persistence *(confirmed by Evan 2026-12-25)*
**Chose:** drop the `self.claude.hot` hooks and add nothing in their place. Every visit opens on the default "Fed hikes two points" scenario, as legacy does outside the claude.ai runtime.
**Rejected:** `localStorage` (consumer-credit's approach; adds a restore path and its edge cases, cf. its D-010 and D-012); a shareable URL hash (new behavior beyond the artifact).
**Why:** the artifact has no persistence of its own, so this is the faithful choice and the smallest one. Cost: a reader who reloads loses their scenario.

## D-007 · 2026-12-25 · Cloudflare Workers static assets; custom domain is the only URL *(drafted — awaiting Evan's confirmation)*
**Chose:** an assets-only Worker serving `dist/`, connected through Workers Builds, `main` deploys. `workers_dev: false` and `preview_urls: false`; Evan attaches `macro-economics.evanappel.me` in the dashboard.
**Rejected:** Vercel (the general TS-frontend rule, but DNS is on Cloudflare and no interactive sibling uses it); Workers preview URLs per PR; declaring the domain in `wrangler.jsonc` `routes`.
**Why:** same host and deploy path as traffic-jam (its D-003 and D-012) and federal-budget. One public address means analytics see all traffic and nothing stray needs closing later. Cost: merging to `main` is deploying, so required CI and the goldens are the gate, and Evan's visual check happens on the live domain right after the deploy merge.

## D-008 · 2026-12-25 · Strict CSP, no `'unsafe-inline'` *(confirmed by Evan 2026-12-25)*
**Chose:** move legacy's static inline styles (year labels, two `padding-top:0` sections, the waterfall's empty-state padding) to classes, and set computed ones (fader `--z`/`--v`, waterfall `left`/`width`, range-mark `left`) through the CSSOM after rendering. Goldens record inline styles as sorted property maps, so both forms compare equal.
**Rejected:** allowing `style-src-attr 'unsafe-inline'` to keep the markup closer to legacy.
**Why:** CSSOM writes and SVG presentation attributes are allowed under a strict CSP, so the page keeps its look with a self-only policy plus the analytics beacon. Cost: rendering becomes "write markup, then set styles", and a page test must assert no `style=` reaches markup.

## D-009 · 2026-12-25 · Exact lockstep, quantized golden files *(drafted — awaiting Evan's confirmation)*
**Chose:** the proof of faithfulness is a lockstep run: TS against legacy on the same machine, compared exactly. The committed golden files hash numbers rounded to 9 significant digits, so they pass on any platform and serve as the alarm for harness changes.
**Rejected:** exact golden files (traffic-jam's CI went red on 25 of 26 sim goldens from a 1-ulp `**` difference between macOS arm64 and ubuntu x64, its D-009).
**Why:** the model uses `**` (`run()` squares deviations; `nice()` uses `10 **`), so exact hashes can't be portable. Trade-off: a drift across a rounding boundary could still flip one golden; the lockstep stays exact either way.
