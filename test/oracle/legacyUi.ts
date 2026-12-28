import { legacyHtml } from "./legacySource";
import { type BootOptions, boot, type Page } from "./page";

/**
 * D-011: the UI script is a bare `{ … }` block, so its `const`s are block-scoped. An
 * in-memory copy of the page gets one line before the block's closing brace that hands the
 * internals out on `window.__legacy`. The file on disk is never changed.
 */
const CLOSE = "}\n</script></body></html>";
const EXPOSE =
  ";window.__legacy = { BASE, M, L, PRE, SRC, A, PAD, SUB, run, nice, sg, pct, qn, cap, chart," +
  " get R() { return R; }, get S() { return S; }, set S(v) { S = v; } };\n";

export function exposedHtml(html = legacyHtml()): string {
  const at = html.lastIndexOf(CLOSE);
  if (at < 0 || at + CLOSE.length !== html.trimEnd().length)
    throw new Error(
      "legacy UI block no longer ends in `}</script></body></html>`; was the oracle edited?",
    );
  return html.slice(0, at) + EXPOSE + html.slice(at);
}

export interface LegacyState {
  v: Record<string, number>;
  fed: boolean;
  dur: number;
  q: number;
  act: string;
  met: string;
}
export interface LegacyR {
  parts: { l: { k: string }; r: Record<string, number[]>[] }[];
  floor: Record<string, number[]> | null;
  mid: Record<string, number[]>;
  lo: Record<string, number[]>;
  hi: Record<string, number[]>;
}
export interface LegacyUi {
  BASE: Record<string, number[]>;
  M: [string, string, string, number, number][];
  run: () => void;
  nice: (r: number) => number;
  sg: (v: number, d?: number) => string;
  pct: (k: string, v: number, d: number) => string;
  qn: (t: number) => string;
  cap: (s: string) => string;
  R: LegacyR;
  S: LegacyState;
}

export function bootExposed(opts?: BootOptions): { page: Page; ui: LegacyUi } {
  const page = boot(exposedHtml(), opts);
  const ui = (page.window as unknown as { __legacy?: LegacyUi }).__legacy;
  if (!ui) throw new Error("exposer did not run");
  return { page, ui };
}

/** Set the scenario state and recompute, as `paint()` does before drawing. */
export function runLegacy(ui: LegacyUi, s: Partial<LegacyState>): LegacyR {
  ui.S = { v: {}, fed: true, dur: 20, q: 7, act: "fed", met: "y", ...s };
  ui.run();
  return ui.R;
}
