/**
 * A normalized snapshot of everything under `<body>` (PRD, "Page oracle"). Inline styles are
 * recorded as sorted property maps, never raw text, so a style written as markup (legacy) and
 * one set through the CSSOM (the port, D-008) compare equal.
 */

/**
 * Legacy's fixed inline styles, matched against the whole raw attribute and dropped (D-010).
 * The port moves them into classes; a CSS-parity test guards the rules instead. The harness
 * test pins this list to the oracle.
 */
export const STATIC_STYLES = [
  "left:0.0%",
  "left:21.1%",
  "left:42.1%",
  "left:63.2%",
  "left:84.2%",
  "padding-top:0",
  "padding:18px 0",
] as const;

/** Classes the port adds in place of STATIC_STYLES, left out of the class comparison (D-010). */
export const REPLACEMENT_CLASSES: readonly string[] = [
  "y0",
  "y1",
  "y2",
  "y3",
  "y4",
  "flush",
  "empty",
];

/** New markup the port adds that legacy lacks, excluded by id (the theme toggle, D-012). */
export const EXCLUDED_IDS: readonly string[] = ["theme"];

export type Node =
  | string
  | {
      t: string;
      a: Record<string, string>;
      s?: Record<string, string>;
      p?: Record<string, string | boolean>;
      c: Node[];
    };

function styleMap(el: Element): Record<string, string> | undefined {
  const raw = el.getAttribute("style");
  if (raw === null || (STATIC_STYLES as readonly string[]).includes(raw)) return undefined;
  const st = (el as HTMLElement).style;
  const names: string[] = [];
  for (let i = 0; i < st.length; i++) names.push(st.item(i));
  names.sort();
  return Object.fromEntries(names.map((n) => [n, st.getPropertyValue(n)]));
}

function attrs(el: Element): Record<string, string> {
  const out: [string, string][] = [];
  for (const { name, value } of [...el.attributes]) {
    if (name === "style") continue;
    if (name === "class") {
      const cls = value
        .split(/\s+/)
        .filter((c) => c && !REPLACEMENT_CLASSES.includes(c))
        .join(" ");
      if (cls) out.push([name, cls]);
      continue;
    }
    out.push([name, value]);
  }
  out.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return Object.fromEntries(out);
}

/** Live state that attributes don't show: what scripts set on form controls. */
function props(el: Element): Record<string, string | boolean> | undefined {
  const tag = el.tagName.toLowerCase();
  if (tag === "input") {
    const i = el as HTMLInputElement;
    return i.type === "checkbox"
      ? { checked: i.checked, disabled: i.disabled }
      : { value: i.value, disabled: i.disabled };
  }
  if (tag === "select") return { value: (el as HTMLSelectElement).value };
  if (tag === "button") return { disabled: (el as HTMLButtonElement).disabled };
  if (tag === "details") return { open: (el as HTMLDetailsElement).open };
  return undefined;
}

export function project(node: globalThis.Node): Node | null {
  if (node.nodeType === 3) {
    const t = (node.textContent ?? "").replace(/\s+/g, " ");
    return t === "" ? null : t;
  }
  if (node.nodeType !== 1) return null;
  const el = node as Element;
  const tag = el.tagName.toLowerCase();
  if (tag === "script" || EXCLUDED_IDS.includes(el.id)) return null;
  const out: Node = { t: tag, a: attrs(el), c: [] };
  const s = styleMap(el);
  if (s) out.s = s;
  const p = props(el);
  if (p) out.p = p;
  for (const ch of el.childNodes) {
    const x = project(ch);
    // Whitespace between <body>'s block children depends only on where each page puts its
    // scripts, and renders as nothing.
    if (x === null || (tag === "body" && typeof x === "string" && !x.trim())) continue;
    out.c.push(x);
  }
  return out;
}

export function snapshot(doc: Document): Node {
  const body = project(doc.body);
  if (!body) throw new Error("snapshot: no body");
  return body;
}

/** Numeric tokens rounded to 9 significant digits, for committed page goldens (D-009). */
export function quantizeText(s: string): string {
  return s.replace(/-?\d*\.\d+(?:e[-+]?\d+)?/g, (tok) =>
    String(Number(Number(tok).toPrecision(9))),
  );
}
