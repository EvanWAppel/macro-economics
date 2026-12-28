import { JSDOM } from "jsdom";

/**
 * The boot contract shared by the legacy page and the TS page (PRD, "Page oracle"). Both run
 * as classic scripts in jsdom's own realm, and every stub goes in before parsing, because the
 * scripts run while the document parses.
 */
export interface BootOptions {
  /** Width of the big chart and the mini-chart grid, in CSS pixels. */
  width?: number;
  /** `prefers-reduced-motion: reduce`. On by default, so boot draws without gliding. */
  reducedMotion?: boolean;
  /** `document.hidden`. jsdom says true; a glide needs it false. */
  hidden?: boolean;
  /** Runs in `beforeParse`, after the stubs, e.g. to instrument the DOM. */
  instrument?: (window: JSDOM["window"]) => void;
}

export const BIG_H = 250;
export const MINI_H = 44;
/** `#big`'s page offset: nonzero, so a port that forgets `- left` in the pointer scrub fails. */
export const BIG_LEFT = 37;
export const BIG_TOP = 23;

/** Chart sizes the stubbed layout reports. The minis sit three to a row in the grid. */
export function layout(width: number) {
  return { big: width, charts: width, mini: Math.floor(width / 3) - 12 };
}

export interface Page {
  dom: JSDOM;
  window: JSDOM["window"];
  document: Document;
  /** Run every queued animation frame, `ms` apart, until the queue is empty. */
  flushFrames(ms?: number, limit?: number): number;
  /** Run up to `count` animation frames, `ms` apart; returns how many ran. */
  stepFrames(count: number, ms?: number): number;
  /** Frames waiting to run. */
  pending(): number;
  /** Change the mini-chart grid's width and fire the ResizeObserver callbacks. */
  resize(width: number): void;
  /** Uncaught errors from page scripts. A scenario fails if any appear. */
  errors: unknown[];
}

export function boot(html: string, opts: BootOptions = {}): Page {
  const state = {
    width: opts.width ?? 960,
    reduced: opts.reducedMotion ?? true,
    hidden: opts.hidden ?? !(opts.reducedMotion === false),
    now: 1000,
  };
  const frames: { id: number; cb: (t: number) => void }[] = [];
  const observers: { cb: () => void }[] = [];
  const errors: unknown[] = [];
  let nextFrame = 1;

  const dom = new JSDOM(html, {
    url: "http://localhost/",
    runScripts: "dangerously",
    pretendToBeVisual: false,
    beforeParse(window) {
      window.addEventListener("error", (e) => errors.push(e.error ?? e.message));
      const w = window as unknown as Record<string, unknown>;
      w.requestAnimationFrame = (cb: (t: number) => void) => {
        const id = nextFrame++;
        frames.push({ id, cb });
        return id;
      };
      w.cancelAnimationFrame = (id: number) => {
        const i = frames.findIndex((f) => f.id === id);
        if (i >= 0) frames.splice(i, 1);
      };
      Object.defineProperty(window.performance, "now", { value: () => state.now });
      w.ResizeObserver = class {
        cb: () => void;
        constructor(cb: () => void) {
          this.cb = cb;
          observers.push(this);
        }
        observe() {}
        unobserve() {}
        disconnect() {}
      };
      w.matchMedia = (q: string) => ({
        matches: /prefers-reduced-motion:\s*reduce/.test(q) ? state.reduced : false,
        media: q,
        addEventListener() {},
        removeEventListener() {},
        addListener() {},
        removeListener() {},
      });
      Object.defineProperty(window.document, "hidden", { get: () => state.hidden });
      const size = (el: Element): [number, number] => {
        const L = layout(state.width);
        if (el.id === "big") return [L.big, BIG_H];
        if (el.id === "charts") return [L.charts, 0];
        if (el.id.startsWith("s-")) return [L.mini, MINI_H];
        return [0, 0];
      };
      const proto = window.Element.prototype;
      Object.defineProperty(proto, "clientWidth", {
        configurable: true,
        get(this: Element) {
          return size(this)[0];
        },
      });
      Object.defineProperty(proto, "clientHeight", {
        configurable: true,
        get(this: Element) {
          return size(this)[1];
        },
      });
      const rect = proto.getBoundingClientRect;
      proto.getBoundingClientRect = function (this: Element) {
        const [w0, h0] = size(this);
        if (!w0) return rect.call(this);
        const x = this.id === "big" ? BIG_LEFT : 0,
          y = this.id === "big" ? BIG_TOP : 0;
        return {
          x,
          y,
          left: x,
          top: y,
          right: x + w0,
          bottom: y + h0,
          width: w0,
          height: h0,
          toJSON() {},
        } as DOMRect;
      };
      opts.instrument?.(window as unknown as JSDOM["window"]);
    },
  });

  return {
    dom,
    window: dom.window,
    document: dom.window.document,
    errors,
    flushFrames(ms = 16, limit = 1000) {
      let n = 0;
      while (frames.length) {
        if (++n > limit) throw new Error(`flushFrames: more than ${limit} frames`);
        state.now += ms;
        const batch = frames.splice(0);
        for (const f of batch) f.cb(state.now);
      }
      return n;
    },
    stepFrames(count, ms = 16) {
      let n = 0;
      while (frames.length && n < count) {
        n++;
        state.now += ms;
        const batch = frames.splice(0);
        for (const f of batch) f.cb(state.now);
      }
      return n;
    },
    pending: () => frames.length,
    resize(width) {
      state.width = width;
      for (const o of observers) o.cb();
    },
  };
}
