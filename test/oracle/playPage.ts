import { type BootOptions, boot } from "./page";
import { apply, type PageScenario } from "./pageScenarios";
import { type Node, snapshot } from "./snapshot";

/** Visible text of a snapshot. `body.textContent` would include the inline scripts' source. */
export function textOf(n: Node): string {
  return typeof n === "string" ? n : n.c.map(textOf).join("");
}

export interface PageTrace {
  id: string;
  /** One snapshot after boot, then one after each op. */
  snaps: Node[];
  /** Animation frames each op ran, and frames still queued at the end. */
  frames: number[];
  pending: number;
  text: string;
}

/** Boot `html` under the shared contract, run the scenario, snapshot after every step. */
export function playPage(html: string, sc: PageScenario, boot0: BootOptions = {}): PageTrace {
  const page = boot(html, { ...boot0, ...sc.boot });
  const snaps: Node[] = [snapshot(page.document)];
  const frames: number[] = [];
  for (const op of sc.ops) {
    frames.push(apply(page, op));
    snaps.push(snapshot(page.document));
  }
  const pending = page.pending();
  if (page.errors.length)
    throw new Error(`${sc.id}: page errors: ${page.errors.map(String).join("; ")}`);
  const text = textOf(snaps.at(-1) ?? "");
  page.window.close();
  return { id: sc.id, snaps, frames, pending, text };
}
