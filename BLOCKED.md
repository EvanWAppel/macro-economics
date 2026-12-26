# BLOCKED — what I need from Evan

- [ ] 🔴 **Merge PRs #2–#7 in order (T-L02).** They're stacked: #2 G1 scaffold, #3 G2 oracle, #4 G3 model, #5 G4 page, #6 G5 polish, #7 G6 deploy. This repo **auto-deletes merged branches**, so after each merge GitHub retargets the next PR to `main` by itself.
  1. For each, in order: check that the PR header reads **base: main** (wait a few seconds after the previous merge), check that CI `check` is green, and merge it.
  2. Merging #7 puts `wrangler.jsonc` on `main`, which the next step needs.
- [ ] 🔴 **Connect Workers Builds and attach the domain (T-L02).** Do this after #7 is on `main`.
  1. Cloudflare dashboard → Workers & Pages → Create → Import a repository → `EvanWAppel/macro-economics`.
  2. Worker name: `macro-economics` (it must match `wrangler.jsonc`). Deploy command: `npx wrangler deploy`. Production branch: `main`. Root: `/`. Build command: `pnpm build`, or leave it empty: `wrangler.jsonc` runs the build itself (D-014).
  3. Under advanced settings, **uncheck "Builds for non-production branches"**. If the import screen doesn't offer it, turn it off after the first deploy: Worker → Settings → Build → Branch control → uncheck **Enable Preview Builds** (D-007).
  4. Once the first deploy is green: Worker → Settings → Domains & Routes → Add → Custom domain → `macro-economics.evanappel.me`.
  5. Tell me, and I'll curl-verify the live domain (T-L04).

  No secrets are involved. It's the same flow as traffic-jam, which is live this way.
- [ ] 🟡 **Confirm D-013 and D-014** in `DECISIONS.md`. D-013: Archivo is self-hosted from fontsource under legacy's family name, latin and latin-ext only. D-014: `wrangler.jsonc` runs `pnpm build` before every deploy. Reply "confirmed" or say what to change. The code already does both.
