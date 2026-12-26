import { createContext, runInContext } from "node:vm";
import { legacyScripts } from "./legacySource";

export type Series = number[];
/** What `simOne` returns: one series per measure, `debt` aliasing `cum`. */
export interface SimOut {
  y: Series;
  u: Series;
  pi: Series;
  ff: Series;
  l: Series;
  def: Series;
  price: Series;
  core: Series;
  eff: Series;
  cum: Series;
  debt: Series;
  g: Series;
}
export type SimOne = (k: string, mask: number[], fed: boolean, s: number, n?: number) => SimOut;

export interface LegacyModel {
  N: number;
  P: Record<string, [number, number, number]>;
  LONG: number;
  DEBT_BP: number;
  STAB: number;
  ROLL: number;
  simOne: SimOne;
}

/**
 * Evaluate the model script (the first inline block) in its own vm context. Its top-level
 * `const`s are lexical bindings, not context properties, so the appended expression hands them
 * back as the completion value.
 */
export function loadLegacyModel(): LegacyModel {
  const [model] = legacyScripts();
  if (!model) throw new Error("legacy/index.html has no model <script> block");
  const code = `${model}\n;({ N, P, LONG, DEBT_BP, STAB, ROLL, simOne })`;
  return runInContext(code, createContext({}), { filename: "legacy-model.js" }) as LegacyModel;
}
