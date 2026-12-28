import { DEBT_BP, LONG, P, STAB } from "../model/params";
import { c } from "./sources";

// "Where the numbers come from": each effect's weak, central and strong setting and its
// evidence. Ported verbatim from legacy/index.html (D-004). A range of ['', x, ''] has only a
// central value.

export type Range = readonly [number | "", number, number | ""] | readonly number[];
export type Assumption = readonly [string, Range, string];

export const A: readonly Assumption[] = [
  [
    "GDP per $1 of federal purchases, Fed on hold",
    P.buy,
    `${c("ramey19")} finds most estimates between 0.6 and 1. ${c("wr")} allow more in a slump.`,
  ],
  [
    "GDP per $1 of transfers",
    P.give,
    `Between middle-income and low-income spending rates in ${c("mpc")}.`,
  ],
  [
    "GDP lost per $1 of income tax",
    P.tax,
    `Weak and central follow ${c("mpc")}. Strong is the low end of the historical studies in ${c("ramey19")}.`,
  ],
  ["GDP per $1 of private spending", P.priv, "My assumption, matched to purchases."],
  [
    "GDP lost (%) per point of borrowing cost, held",
    P.rate,
    `Set so a brief one-point rise matches ${c("frbus")}. Strong is set to match ${c("coibion")}.`,
  ],
  [
    "Points off the 10-year yield per $1tn of Fed buying",
    P.qe,
    `${c("bonis")}, scaled to today’s GDP. The range is my judgment.`,
  ],
  [
    "Price level (%) per point of tariff",
    P.tarP,
    `Total effects divided by the tariff increase, from ${c("tarJan")} and ${c("tarJul")}.`,
  ],
  ["GDP lost (%) per point of tariff", P.tarY, `Long-run and 2026 effects in ${c("tarJan")}.`],
  [
    "Prices (%) per 10% on oil, first year",
    P.oilP.map((v) => v * 10),
    `Weak is ${c("oilFed")}. Strong is ${c("oilBos")}, a correlation and not proof of cause.`,
  ],
  [
    "GDP lost (%) per 10% on oil",
    P.oilY.map((v) => v * 10),
    `Weak is ${c("oilChi")}. Central sits below ${c("oilFed")} and ${c("oilYale")}, both near 0.08.`,
  ],
  ["Unemployment points per 1% of GDP", P.okun, c("okun")],
  [
    "Inflation points per point of unemployment",
    P.phil,
    `Central is ${c("hazell")}. The range is my judgment.`,
  ],
  [
    "10-year yield per point on the Fed rate",
    ["", LONG, ""],
    `Within the wide range in ${c("brooks")}.`,
  ],
  ["10-year yield points per point of debt", ["", DEBT_BP, ""], c("schafer")],
  [
    "Deficit (% of GDP) per 1% on output",
    ["", STAB, ""],
    `Ratio of the effect to the output gap in ${c("stab")}.`,
  ],
];
