import { sg } from "../format";
import type { Measure } from "../model/baseline";
import type { LeverKey } from "../model/run";
import { c } from "./sources";

// The eight levers, their explainer steps and the presets. Ported verbatim from
// legacy/index.html (D-004).

export interface Step {
  /** The measure whose change the step shows. */
  m: Measure;
  h: string;
  b: string;
}
export interface Lever {
  k: LeverKey;
  n: string;
  min: number;
  max: number;
  s: number;
  /** Example setting the explainer uses when the lever is not moved. */
  ex: number;
  f: (v: number) => string;
  h: string;
  steps: readonly Step[];
}
/** [label, lever settings, duration in quarters, quarter to show (default 7)] */
export type Preset = readonly [string, Partial<Record<LeverKey, number>>, number, number?];

const gdpD = (v: number) => (v ? `${sg(v, 2)}% GDP` : "no change");
const step = (m: Measure, h: string, b: string): Step => ({ m, h, b });
const jobs = `Firms adjust hiring to sales. Each 1% of GDP moves unemployment by 0.4 to 0.5 points (${c("okun")}).`;
const prices = `A tighter job market pushes up pay and prices, and a weaker one cools them. The link is modest: about a third of a point of inflation per point of unemployment (${c("hazell")}).`;
const fedR = `If you let the Fed respond, it leans against the change by moving rates (${c("rules")}). That claws back part of the effect on output.`;
export const L: readonly Lever[] = [
  {
    k: "fed",
    n: "Fed interest rate",
    min: -3,
    max: 3,
    s: 0.25,
    ex: 1,
    f: (v: number) => (v ? `${sg(v, 2)} points` : "no change"),
    h: "On top of the path CBO expects",
    steps: [
      step(
        "ff",
        "Overnight rate",
        `The Fed moves the rate banks charge each other. With the response switched on, it later undoes part of the move as the economy reacts (${c("rules")}).`,
      ),
      step(
        "mort",
        "Mortgages and bonds",
        `Long rates follow only partway, because they reflect where investors think the Fed is heading. Estimates run from 17 basis points on the day to 141 after 50 days per point of surprise (${c("brooks")}).`,
      ),
      step(
        "y",
        "Spending",
        `Homes, cars and factories bought on credit respond first. Lags are long and hard to predict (${c("lags")}), and studies disagree on the size (${c("coibion")}).`,
      ),
      step("u", "Jobs", jobs),
      step("pi", "Prices", prices),
    ],
  },
  {
    k: "qe",
    n: "Fed bond holdings",
    min: -2,
    max: 2,
    s: 0.25,
    ex: 1,
    f: (v: number) => (v ? `${v < 0 ? "−" : "+"}$${Math.abs(v).toFixed(2)}tn` : "no change"),
    h: `Now $6.75tn (${c("h41")})`,
    steps: [
      step(
        "l",
        "Long-term yields",
        `Buying bonds raises their price and lowers their yield. Past purchases of about $4.5 trillion held the 10-year yield down by roughly a point (${c("bonis")}). I scale that by the size of the economy.`,
      ),
      step(
        "mort",
        "Mortgages",
        "Mortgage rates are priced off long yields, so they move about as much.",
      ),
      step(
        "y",
        "Spending",
        "Cheaper long-term credit adds a little spending. At today’s size of economy, even $1 trillion is a small push.",
      ),
      step("u", "Jobs", jobs),
      step("pi", "Prices", prices),
    ],
  },
  {
    k: "buy",
    n: "Federal purchases",
    min: -2,
    max: 2,
    s: 0.25,
    ex: 1,
    f: gdpD,
    h: "Defense, roads, salaries",
    steps: [
      step(
        "y",
        "Output",
        `A dollar the government spends on goods is a dollar of GDP straight away. Most estimates of the full effect lie between $0.60 and $1 (${c("ramey19")}).`,
      ),
      step("u", "Jobs", jobs),
      step("pi", "Prices", prices),
      step("ff", "The Fed answers", fedR),
      step(
        "debt",
        "Debt",
        `The bill is borrowed. Growth offsets some of it at first, then interest builds. Each point of debt adds about 0.02 points to long rates (${c("schafer")}).`,
      ),
    ],
  },
  {
    k: "give",
    n: "Transfer payments",
    min: -2,
    max: 3,
    s: 0.25,
    ex: 1,
    f: gdpD,
    h: "Checks, benefits, Social Security",
    steps: [
      step(
        "y",
        "Output",
        `Only the part that people spend adds to GDP. Low-income households spend about $0.85 of each dollar, high-income ones about $0.29 (${c("mpc")}).`,
      ),
      step("u", "Jobs", jobs),
      step("pi", "Prices", prices),
      step("ff", "The Fed answers", fedR),
      step(
        "debt",
        "Debt",
        `A transfer adds to the deficit like a purchase but raises output less, so the debt ratio climbs faster (${c("wr")}).`,
      ),
    ],
  },
  {
    k: "tax",
    n: "Income taxes",
    min: -2,
    max: 2,
    s: 0.25,
    ex: 1,
    f: gdpD,
    h: "Change in revenue collected",
    steps: [
      step(
        "y",
        "Output",
        `Higher taxes leave households less to spend. This is a real dispute: many models say $1 of tax moves GDP by less than $1, while historical studies find $2 to $3 (${c("ramey19")}).`,
      ),
      step("u", "Jobs", jobs),
      step("pi", "Prices", prices),
      step("ff", "The Fed answers", fedR),
      step(
        "debt",
        "Debt",
        `Revenue cuts borrowing, and interest savings build on that. A smaller economy gives some of it back (${c("stab")}).`,
      ),
    ],
  },
  {
    k: "tar",
    n: "Average tariff rate",
    min: -8,
    max: 15,
    s: 1,
    ex: 10,
    f: (v: number) => (v ? `${sg(v, 0)} points` : "no change"),
    h: `About 11% in July (${c("tarJul")})`,
    steps: [
      step(
        "pi",
        "Prices",
        `Importers pass much of the tax on to shoppers. It raises the price level once, so inflation jumps for about a year and then fades (${c("tarJan")}).`,
      ),
      step(
        "ff",
        "The Fed’s dilemma",
        `Prices are up while output is down. This rule reacts to the prices. A real Fed might wait for the jump to pass (${c("rules")}).`,
      ),
      step(
        "y",
        "Output",
        `Higher costs and lower real incomes shrink spending. The 2025–26 tariffs were estimated to take 0.4 points off 2026 growth (${c("tarJan")}).`,
      ),
      step("u", "Jobs", jobs),
      step(
        "debt",
        "Debt",
        `Tariffs do raise money, about $205 billion for 2026 after economic drag in the same estimate (${c("tarJan")}), so debt falls a little.`,
      ),
    ],
  },
  {
    k: "oil",
    n: "Oil price",
    min: -50,
    max: 100,
    s: 5,
    ex: 50,
    f: (v: number) => (v ? `${sg(v, 0)}%, $${Math.round(81 * (1 + v / 100))}` : "$81 a barrel"),
    h: `US crude, December 23 (${c("wti")})`,
    steps: [
      step(
        "pi",
        "Prices",
        `Gasoline moves first, then airfares and shipping. A 10% rise adds about 0.15 points to inflation in a year in a Fed staff model (${c("oilFed")}), and more in recent data (${c("oilBos")}).`,
      ),
      step(
        "ff",
        "The Fed",
        `I have the rule react to core prices, which leave out fuel, so its response is mild (${c("rules")}).`,
      ),
      step(
        "y",
        "Output",
        `Drivers have less left to spend, while US producers earn more. The Chicago Fed puts a 50% rise at about −0.17% of GDP (${c("oilChi")}). Yale’s estimate is larger (${c("oilYale")}).`,
      ),
      step("u", "Jobs", jobs),
      step(
        "debt",
        "Debt",
        "The debt ratio dips at first, because higher prices inflate the dollar value of GDP.",
      ),
    ],
  },
  {
    k: "priv",
    n: "Private spending mood",
    min: -4,
    max: 3,
    s: 0.25,
    ex: -2,
    f: gdpD,
    h: "Confidence, investment, stocks. Your own guess",
    steps: [
      step(
        "y",
        "Output",
        "Households or firms decide to spend more or less at the same income. No study sets this lever. It lets you create a boom or a slump.",
      ),
      step("u", "Jobs", jobs),
      step("pi", "Prices", prices),
      step("ff", "The Fed answers", fedR),
      step(
        "debt",
        "Debt",
        `Nobody passes a law, yet the deficit moves: tax receipts and jobless benefits shift with the economy (${c("stab")}).`,
      ),
    ],
  },
];
export const PRE: readonly Preset[] = [
  ["Fed hikes two points", { fed: 2 }, 20],
  ["Oil spike", { oil: 60 }, 4, 3],
  ["Stimulus checks", { give: 2 }, 4, 3],
  ["Trade war", { tar: 10 }, 20],
  ["Recession", { priv: -3 }, 8],
  ["Austerity", { buy: -1, tax: 1 }, 20],
];

export const SHORT: Record<LeverKey, string> = {
  fed: "Fed rate",
  qe: "Fed bonds",
  buy: "Purchases",
  give: "Transfers",
  tax: "Income taxes",
  tar: "Tariffs",
  oil: "Oil price",
  priv: "Spending mood",
};
