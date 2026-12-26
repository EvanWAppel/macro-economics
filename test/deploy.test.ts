// @vitest-environment node
// The Worker serves exactly what Vite builds, on the custom domain only (D-007), and builds
// dist/ itself before every deploy (D-014).
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { type ParseError, parse } from "jsonc-parser";
import { describe, expect, it } from "vitest";
import { root } from "./helpers/paths";

const jsonc = (path: string) => {
  const errors: ParseError[] = [];
  const out = parse(readFileSync(resolve(root, path), "utf8"), errors);
  if (errors.length) throw new Error(`${path}: invalid JSONC at offset ${errors[0]?.offset}`);
  return out;
};

describe("Worker config", () => {
  const cfg = jsonc("wrangler.jsonc");

  it("targets the macro-economics Worker", () => {
    expect(cfg.name).toBe("macro-economics");
  });

  it("serves Vite's output directory as static assets, with no Worker script", () => {
    // No script means public/_headers applies to every response.
    expect(cfg.assets?.directory).toBe("./dist");
    expect(cfg.main).toBeUndefined();
    expect(cfg.assets?.run_worker_first).toBeUndefined();
  });

  it("uses a compatibility date no later than the bundled workerd", () => {
    // workerd is wrangler's dependency, not hoisted, so resolve it from wrangler's location.
    const req = createRequire(resolve(root, "package.json"));
    const fromWrangler = createRequire(req.resolve("wrangler/package.json"));
    const v = JSON.parse(
      readFileSync(fromWrangler.resolve("workerd/package.json"), "utf8"),
    ).version;
    const m = v.match(/^1\.(\d{4})(\d{2})(\d{2})\./);
    expect(m).not.toBeNull();
    expect(cfg.compatibility_date <= `${m[1]}-${m[2]}-${m[3]}`).toBe(true);
  });

  it("builds the site before every deploy (D-014)", () => {
    expect(cfg.build?.command).toBe("pnpm build");
  });

  it("a dry-run deploy from a tree without dist/ builds it, then reads the assets (D-014)", () => {
    // superfund's Workers Builds failure: deploy straight after install, no dist/ yet. Ported
    // from its worker test (PR #9 review).
    const dir = mkdtempSync(join(tmpdir(), "me-deploy-"));
    try {
      for (const p of [
        "index.html",
        "src",
        "public",
        "package.json",
        "vite.config.ts",
        "tsconfig.json",
        "wrangler.jsonc",
      ])
        cpSync(resolve(root, p), join(dir, p), { recursive: true });
      symlinkSync(resolve(root, "node_modules"), join(dir, "node_modules"));
      expect(existsSync(join(dir, "dist"))).toBe(false);
      const out = execFileSync(
        resolve(root, "node_modules/.bin/wrangler"),
        ["deploy", "--dry-run"],
        {
          cwd: dir,
          encoding: "utf8",
          env: { ...process.env, WRANGLER_HIDE_BANNER: "true", WRANGLER_SEND_METRICS: "false" },
        },
      );
      expect(out).toContain("[custom build]");
      expect(existsSync(join(dir, "dist", "index.html"))).toBe(true);
      expect(out).toMatch(/Read \d+ files from the assets directory/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 120_000);

  it("answers only on the custom domain, attached in the dashboard (D-007)", () => {
    expect(cfg.workers_dev).toBe(false);
    expect(cfg.preview_urls).toBe(false);
    expect(cfg.routes).toBeUndefined();
  });
});
