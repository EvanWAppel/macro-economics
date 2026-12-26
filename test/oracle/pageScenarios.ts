import { LEVER_KEYS, LEVERS } from "./modelScenarios";
import type { BootOptions, Page } from "./page";

export type Op =
  /** A fader drag: one `input` per value, then `change`, as a real drag fires them. */
  | { op: "slide"; key: string; values: number[] }
  | { op: "click"; sel: string }
  | { op: "check"; id: string; checked: boolean }
  | { op: "select"; id: string; value: string }
  | { op: "scrub"; value: number }
  | {
      op: "pointer";
      type: "pointerdown" | "pointermove";
      x: number;
      pointerType?: string;
      buttons?: number;
    }
  /** Run `count` frames (all of them if omitted); the trace records how many ran. */
  | { op: "frames"; count?: number }
  | { op: "resize"; width: number };

export interface PageScenario {
  id: string;
  boot?: BootOptions;
  ops: Op[];
  /** Text the final page must contain, so a scenario can't pass vacuously (e.g. the zero floor). */
  expectText?: string[];
}

/** Apply one op. Returns the number of animation frames it ran (0 for all but `frames`). */
export function apply(page: Page, op: Op): number {
  const { document: d, window: w } = page;
  const get = <T extends Element>(sel: string): T => {
    const el = d.querySelector<T>(sel);
    if (!el) throw new Error(`no element ${sel}`);
    return el;
  };
  const fire = (el: Element, type: string) =>
    el.dispatchEvent(new w.Event(type, { bubbles: true }));
  switch (op.op) {
    case "slide": {
      const r = get<HTMLInputElement>(`#r-${op.key}`);
      for (const v of op.values) {
        r.value = String(v);
        fire(r, "input");
      }
      fire(r, "change");
      return 0;
    }
    case "click":
      get<HTMLElement>(op.sel).dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
      return 0;
    case "check": {
      const c = get<HTMLInputElement>(`#${op.id}`);
      c.checked = op.checked;
      fire(c, "change");
      return 0;
    }
    case "select": {
      const s = get<HTMLSelectElement>(`#${op.id}`);
      s.value = op.value;
      fire(s, "change");
      return 0;
    }
    case "scrub": {
      const q = get<HTMLInputElement>("#q");
      q.value = String(op.value);
      fire(q, "input");
      return 0;
    }
    case "pointer":
      get("#big").dispatchEvent(
        new w.PointerEvent(op.type, {
          bubbles: true,
          clientX: op.x,
          pointerType: op.pointerType ?? "touch",
          buttons: op.buttons ?? 1,
        }),
      );
      return 0;
    case "frames":
      return op.count === undefined ? page.flushFrames() : page.stepFrames(op.count);
    case "resize":
      page.resize(op.width);
      return 0;
  }
}

const MEASURES = ["y", "u", "pi", "g", "ff", "l", "mort", "def", "debt"];

export function pageScenarios(): PageScenario[] {
  const s: PageScenario[] = [
    { id: "boot", ops: [] },
    { id: "boot-narrow", boot: { width: 360 }, ops: [] },
  ];
  for (let i = 0; i < 6; i++)
    s.push({ id: `preset-${i}`, ops: [{ op: "click", sel: `#presets [data-p="${i}"]` }] });
  for (const k of LEVER_KEYS) {
    const { min, max, ex } = LEVERS[k];
    s.push({
      id: `lever-${k}`,
      ops: [
        { op: "click", sel: "#reset" },
        { op: "slide", key: k, values: [min] },
        { op: "slide", key: k, values: [max] },
        { op: "slide", key: k, values: [ex / 2, ex] },
      ],
    });
  }
  s.push(
    {
      id: "combo",
      ops: [
        { op: "slide", key: "tar", values: [5, 10] },
        { op: "slide", key: "oil", values: [40] },
        { op: "slide", key: "buy", values: [-1] },
        { op: "slide", key: "qe", values: [1.5] },
      ],
    },
    { id: "fed-off", ops: [{ op: "check", id: "fedrule", checked: false }] },
    { id: "dur-8", ops: [{ op: "select", id: "dur", value: "8" }] },
    { id: "dur-4", ops: [{ op: "select", id: "dur", value: "4" }] },
    {
      id: "scrub-ends",
      ops: [
        { op: "scrub", value: 0 },
        { op: "scrub", value: 19 },
      ],
    },
    {
      id: "chart-pointer",
      ops: [
        { op: "pointer", type: "pointerdown", x: 400 },
        { op: "pointer", type: "pointermove", x: 120 },
        { op: "pointer", type: "pointermove", x: 700, pointerType: "mouse", buttons: 0 },
        { op: "pointer", type: "pointermove", x: 9999, pointerType: "mouse", buttons: 1 },
        // left of the plot (BIG_LEFT + 10 < BIG_LEFT + PAD.l): clamps to the first quarter
        { op: "pointer", type: "pointerdown", x: 47 },
      ],
    },
    ...MEASURES.map((m) => ({ id: `mini-${m}`, ops: [{ op: "click", sel: `#m-${m}` }] as Op[] })),
    ...MEASURES.map((m) => ({
      id: `split-${m}`,
      ops: [
        // several levers, so the waterfall sorts and stacks rows of both signs
        { op: "slide", key: "oil", values: [60] },
        { op: "slide", key: "tar", values: [10] },
        { op: "slide", key: "buy", values: [-1] },
        { op: "slide", key: "give", values: [1] },
        { op: "select", id: "met", value: m },
      ] as Op[],
    })),
    ...LEVER_KEYS.map((k) => ({
      id: `tab-${k}`,
      ops: [{ op: "click", sel: `#tabs [data-t="${k}"]` }] as Op[],
    })),
    {
      id: "tab-moved",
      ops: [
        { op: "slide", key: "tar", values: [12] },
        { op: "click", sel: '#tabs [data-t="oil"]' },
        { op: "click", sel: '#tabs [data-t="tar"]' },
      ],
    },
    {
      id: "zero-floor",
      ops: [
        { op: "slide", key: "fed", values: [-3] },
        { op: "slide", key: "priv", values: [-4] },
        { op: "slide", key: "buy", values: [-2] },
        { op: "select", id: "met", value: "ff" },
      ],
      expectText: ["The Fed has run out of room", "Fed rate stuck at zero"],
    },
    {
      id: "undo-reset",
      ops: [
        { op: "slide", key: "give", values: [1, 2, 3] },
        { op: "slide", key: "tax", values: [1] },
        { op: "scrub", value: 15 },
        { op: "click", sel: "#undo" },
        { op: "click", sel: "#undo" },
        { op: "click", sel: "#reset" },
        { op: "click", sel: "#undo" },
      ],
    },
    {
      id: "glide",
      boot: { reducedMotion: false },
      // Snapshots mid-glide (frames 1, 10, 20, then the rest), so easing, duration and the
      // interpolation from the old settings are all checked, not just the end state.
      ops: [
        { op: "frames", count: 1 },
        { op: "frames", count: 9 },
        { op: "frames", count: 10 },
        { op: "frames" },
        { op: "click", sel: '#presets [data-p="3"]' },
        { op: "frames", count: 1 },
        { op: "frames", count: 15 },
        { op: "frames" },
        { op: "click", sel: "#reset" },
        { op: "frames", count: 5 },
        { op: "frames" },
      ],
    },
    {
      id: "glide-undo",
      boot: { reducedMotion: false },
      ops: [
        { op: "frames" },
        { op: "slide", key: "oil", values: [40, 80] },
        { op: "click", sel: "#undo" },
        { op: "frames", count: 3 },
        { op: "frames", count: 12 },
        { op: "frames" },
      ],
    },
    {
      // Motion allowed but the tab hidden: legacy draws at once and queues no frames.
      id: "glide-hidden",
      boot: { reducedMotion: false, hidden: true },
      ops: [{ op: "frames" }, { op: "click", sel: '#presets [data-p="2"]' }, { op: "frames" }],
    },
    {
      // Visible tab but reduced motion: likewise no frames.
      id: "glide-reduced-visible",
      boot: { reducedMotion: true, hidden: false },
      ops: [{ op: "frames" }, { op: "click", sel: '#presets [data-p="2"]' }, { op: "frames" }],
    },
    {
      id: "glide-interrupted",
      boot: { reducedMotion: false },
      ops: [
        { op: "frames" },
        { op: "click", sel: '#presets [data-p="1"]' },
        { op: "frames", count: 4 },
        { op: "slide", key: "fed", values: [1] },
        { op: "frames" },
      ],
    },
    {
      id: "resize",
      ops: [
        { op: "resize", width: 520 },
        { op: "resize", width: 520 },
        { op: "resize", width: 1300 },
      ],
    },
    { id: "empty-waterfall", ops: [{ op: "click", sel: "#reset" }] },
  );
  return s;
}
