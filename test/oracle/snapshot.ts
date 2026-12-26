/**
 * A normalized snapshot of everything under `<body>` (PRD, "Page oracle"). Inline styles are
 * recorded as sorted property maps, never raw text, so a style written as markup (legacy) and
 * one set through the CSSOM (the port, D-008) compare equal.
 */

/**
 * Legacy's fixed inline styles, each paired with the class the port uses in its place (D-010).
 * A legacy element carrying one of these exact style attributes is snapshotted as if it had the
 * paired class instead, so both pages must put the right class on the same element. The
 * harness test pins the keys to the oracle; the CSS-parity test checks each class carries the
 * same declaration.
 */
export const STATIC_STYLE_CLASS = {
  "left:0.0%": "y0",
  "left:21.1%": "y1",
  "left:42.1%": "y2",
  "left:63.2%": "y3",
  "left:84.2%": "y4",
  "padding-top:0": "flush",
  "padding:18px 0": "empty",
} as const;
export type StaticStyle = keyof typeof STATIC_STYLE_CLASS;
export const STATIC_STYLES = Object.keys(STATIC_STYLE_CLASS) as StaticStyle[];
const staticClass = (raw: string | null) =>
  raw !== null && Object.hasOwn(STATIC_STYLE_CLASS, raw)
    ? STATIC_STYLE_CLASS[raw as StaticStyle]
    : undefined;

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
  if (raw === null || staticClass(raw)) return undefined;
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
    if (name === "class") continue;
    out.push([name, value]);
  }
  // Class tokens sorted, with a legacy static style standing in as its paired class.
  const cls = (el.getAttribute("class") ?? "").split(/\s+/).filter(Boolean);
  const extra = staticClass(el.getAttribute("style"));
  if (extra) cls.push(extra);
  if (cls.length) out.push(["class", [...new Set(cls)].sort().join(" ")]);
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
