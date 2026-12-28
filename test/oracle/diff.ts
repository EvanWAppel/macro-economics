import type { Node } from "./snapshot";

/** The first place two snapshots differ, as a readable path, or null if they're equal. */
export function firstDiff(a: Node, b: Node, path = "body"): string | null {
  if (typeof a === "string" || typeof b === "string")
    return a === b ? null : `${path}: ${JSON.stringify(a)} vs ${JSON.stringify(b)}`;
  if (a.t !== b.t) return `${path}: <${a.t}> vs <${b.t}>`;
  const here = `${path}>${a.t}${a.a.id ? `#${a.a.id}` : ""}`;
  for (const f of ["a", "s", "p"] as const) {
    const x = JSON.stringify(a[f] ?? null),
      y = JSON.stringify(b[f] ?? null);
    if (x !== y) return `${here} ${f}: ${x} vs ${y}`;
  }
  const n = Math.max(a.c.length, b.c.length);
  for (let i = 0; i < n; i++) {
    const x = a.c[i],
      y = b.c[i];
    if (x === undefined || y === undefined)
      return `${here}[${i}]: ${JSON.stringify(x ?? null).slice(0, 200)} vs ${JSON.stringify(y ?? null).slice(0, 200)}`;
    const d = firstDiff(x, y, `${here}[${i}]`);
    if (d) return d;
  }
  return null;
}
