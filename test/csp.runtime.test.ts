import { describe, expect, it } from "vitest";
import { tsPageHtml } from "./helpers/tsPage";
import { pageScenarios } from "./oracle/pageScenarios";
import { playPage } from "./oracle/playPage";

/**
 * T-P04, at runtime: across every page scenario, no markup the TS page writes carries an inline
 * style or handler, which a strict CSP would block (D-008). Styles must arrive through the CSSOM.
 */
describe("runtime CSP guard", () => {
  it.each(pageScenarios().map((s) => [s.id, s] as const))(
    "%s writes no style= or on*= markup",
    async (_id, sc) => {
      const html = await tsPageHtml();
      const bad: string[] = [];
      let writes = 0;
      playPage(html, sc, {
        instrument(w) {
          const check = (s: string) => {
            writes++;
            const m = s.match(/<[^>]*\s(style|on[a-z]+)\s*=[^>]*>/i);
            if (m) bad.push(m[0].slice(0, 120));
          };
          for (const proto of [w.Element.prototype]) {
            const d = Object.getOwnPropertyDescriptor(proto, "innerHTML");
            if (!d?.set) throw new Error("no innerHTML setter to instrument");
            const set = d.set;
            Object.defineProperty(proto, "innerHTML", {
              ...d,
              set(this: Element, v: string) {
                check(String(v));
                set.call(this, v);
              },
            });
            const outer = Object.getOwnPropertyDescriptor(proto, "outerHTML");
            if (outer?.set) {
              const setO = outer.set;
              Object.defineProperty(proto, "outerHTML", {
                ...outer,
                set(this: Element, v: string) {
                  check(String(v));
                  setO.call(this, v);
                },
              });
            }
            const ins = proto.insertAdjacentHTML;
            proto.insertAdjacentHTML = function (this: Element, pos: InsertPosition, v: string) {
              check(String(v));
              ins.call(this, pos, v);
            };
            const sa = proto.setAttribute;
            proto.setAttribute = function (this: Element, k: string, v: string) {
              if (/^(style|on[a-z]+)$/i.test(k)) bad.push(`setAttribute(${k})`);
              sa.call(this, k, v);
            };
          }
        },
      });
      expect(writes).toBeGreaterThan(5);
      expect(bad).toEqual([]);
    },
  );
});
