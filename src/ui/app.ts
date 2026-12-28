import { A, type Range } from "../content/evidence";
import { L, type Lever, PRE, SHORT } from "../content/levers";
import { c, SRC } from "../content/sources";
import { cap, pct, qn, sg } from "../format";
import { BASE, M, type Measure, SUB } from "../model/baseline";
import { N, ROLL } from "../model/params";
import { done, type Result, run as runModel } from "../model/run";
import { simOne } from "../model/simOne";
import { chart, PAD } from "./chart";

// The page: legacy's UI block, ported in its original order. Two departures, both for the
// strict CSP (D-008): computed styles are set through the CSSOM after the markup is written,
// and the fixed ones are classes in styles.css (D-010). The claude.ai runtime hooks are gone,
// with nothing persisted in their place (D-006).

interface State {
  v: Partial<Record<string, number>>;
  fed: boolean;
  dur: number;
  q: number;
  act: string;
  met: Measure;
}

const $ = <T extends HTMLElement = HTMLElement>(i: string) => {
  const el = document.getElementById(i);
  if (!el) throw new Error(`#${i} missing from index.html`);
  return el as T;
};
const lever = (k: string) => L.find((l) => l.k === k) as Lever;
const row = (k: string) => M.find((m) => m[0] === k) as (typeof M)[number];
const at = (a: readonly number[] | undefined, t: number) => (a as number[])[t] as number;

export function boot(): void {
  console.debug("macro-economics: boot");
  document.querySelectorAll<HTMLAnchorElement>("[data-c]").forEach((a) => {
    const s = SRC[a.dataset.c as keyof typeof SRC];
    a.href = s[2];
    a.target = "_blank";
    a.rel = "noopener";
    a.title = s[1];
    if (!a.textContent) a.textContent = s[0];
  });
  $("src").innerHTML = Object.values(SRC)
    .map(
      (s) =>
        `<li><a href="${s[2]}" target="_blank" rel="noopener">${s[1]}</a>. ${s[0]}.${s[3] ? ` <span>${s[3]}</span>` : ""}</li>`,
    )
    .join("");

  // ---------- state
  let S: State = { v: { fed: 2 }, fed: true, dur: 20, q: 7, act: "fed", met: "y" },
    undo: string[] = [];
  const val = (k: string) => S.v[k] || 0;
  const keep = () => {
    undo.push(JSON.stringify(S));
    if (undo.length > 60) undo.shift();
  };

  // ---------- run
  const mask = (v: number) => Array.from({ length: N }, (_, t) => (t < S.dur ? v : 0));
  let R: Result;
  const run = () => {
    R = runModel(S);
  };

  // ---------- draw
  $("presets").innerHTML =
    '<span class="try">Try</span>' +
    PRE.map((p, i) => `<button data-p="${i}" aria-pressed="false">${p[0]}</button>`).join("");
  $("levers").innerHTML = L.map(
    (l) =>
      `<div class="lev" id="lv-${l.k}"><label for="r-${l.k}">${SHORT[l.k]}</label><output id="o-${l.k}" for="r-${l.k}"></output><div class="fd"><i class="z"></i><i class="v"></i><input type="range" id="r-${l.k}" min="${l.min}" max="${l.max}" step="${l.s}" value="0"></div><small>${l.h}</small></div>`,
  ).join("");
  for (const l of L) {
    const z = -l.min / (l.max - l.min);
    const fd = $(`lv-${l.k}`).querySelector(".fd") as HTMLElement;
    fd.style.setProperty("--z", `${z}`);
    fd.style.setProperty("--v", `${z}`);
  }
  $("charts").innerHTML = M.map(
    (m) =>
      `<button class="mini" id="m-${m[0]}" data-m="${m[0]}"><strong>${m[1]}</strong><span><b class="fig" id="c-${m[0]}"></b><em id="d-${m[0]}"></em></span><svg id="s-${m[0]}" aria-hidden="true"></svg></button>`,
  ).join("");
  $("tabs").innerHTML = L.map((l) => `<button data-t="${l.k}">${l.n}</button>`).join("");
  $("met").innerHTML = M.map((m) => `<option value="${m[0]}">${m[2]}</option>`).join("");

  const dv = (k: Measure) => at(R.mid[k], S.q) - at(BASE[k], S.q);
  const charts = () => {
    for (const m of M) chart(R, S.q, m, $(`s-${m[0]}`));
    chart(R, S.q, row(S.met), $("big"), true);
  };
  function paint() {
    // everything that moves while a lever moves
    run();
    const q = S.q;
    for (const l of L) {
      const v = val(l.k),
        r = $<HTMLInputElement>(`r-${l.k}`),
        sn = Math.round(v / l.s) * l.s;
      if (+r.value !== sn) r.value = `${sn}`;
      $(`o-${l.k}`).textContent = l.f(sn);
      r.setAttribute("aria-valuetext", l.f(sn));
      (r.parentNode as HTMLElement).style.setProperty("--v", `${(v - l.min) / (l.max - l.min)}`);
      $(`lv-${l.k}`).classList.toggle("on", !!sn);
    }
    charts();
    for (const [k, , , , d] of M) {
      $(`c-${k}`).textContent = pct(k, at(R.mid[k], q), d);
      $(`d-${k}`).textContent =
        k === "y" ? "vs. forecast" : Math.abs(dv(k)) < 0.05 ? "as forecast" : `${sg(dv(k))} pts`;
      $(`m-${k}`).setAttribute("aria-pressed", `${k === S.met}`);
    }
    const m = row(S.met),
      k = m[0];
    $("ht").textContent = m[1];
    $("hs").textContent = cap(SUB[k]);
    $("hv").textContent = pct(k, at(R.mid[k], q), m[4]);
    $("hb").textContent = k === "y" ? "0%" : pct(k, at(BASE[k], q), m[4]);
    $("big").setAttribute(
      "aria-label",
      `${m[1]}: ${at(R.mid[k], q).toFixed(1)} percent in ${qn(q)}, against ${at(BASE[k], q).toFixed(1)} in the forecast`,
    );
    $<HTMLInputElement>("q").value = `${q}`;
    $("qo").textContent = qn(q);
    $("q").setAttribute("aria-valuetext", qn(q));
    const lim = (v: number) => Math.max(-0.17, Math.min(0.17, v)),
      slip = (document.querySelector("h1") as HTMLElement).style;
    slip.setProperty("--dx", `${lim(dv("y") * 0.045)}em`);
    slip.setProperty("--dy", `${lim(-dv("pi") * 0.07)}em`);
    $("strip").innerHTML = (
      [
        ["y", "GDP"],
        ["u", "Jobless"],
        ["pi", "Inflation"],
        ["debt", "Debt"],
      ] as const
    )
      .map(([k, n]) => `<span>${n}<b>${pct(k, at(R.mid[k], q), k === "debt" ? 0 : 1)}</b></span>`)
      .join("");
  }
  function draw() {
    paint();
    $<HTMLInputElement>("fedrule").checked = S.fed;
    $<HTMLSelectElement>("dur").value = `${S.dur}`;
    $<HTMLSelectElement>("met").value = S.met;
    $<HTMLButtonElement>("undo").disabled = !undo.length;
    const now = L.filter((l) => val(l.k))
      .map((l) => l.k + val(l.k))
      .sort()
      .join();
    document.querySelectorAll("#presets button").forEach((b, i) => {
      const p = PRE[i] as (typeof PRE)[number];
      b.setAttribute(
        "aria-pressed",
        `${
          S.dur === p[2] &&
          Object.entries(p[1])
            .map((e) => e.join(""))
            .sort()
            .join() === now
        }`,
      );
    });
    const w = (k: Measure, up: string, dn: string, same: string) => {
      const x = dv(k),
        n = Math.abs(x).toFixed(1);
      return +n === 0 ? same : `${n} points ${x > 0 ? up : dn}`;
    };
    const y = dv("y"),
      yn = Math.abs(y).toFixed(1);
    $("say").textContent = !R.parts.length
      ? "Nothing is moved yet, so the two inks line up. Pull a lever to change the US economy."
      : `By ${qn(S.q)}, the US economy is ${+yn === 0 ? "about the size forecast" : `${yn}% ${y > 0 ? "bigger" : "smaller"} than forecast`}. Unemployment is ${w("u", "higher", "lower", "unchanged")}, inflation is ${w("pi", "higher", "lower", "unchanged")}, and federal debt is ${w("debt", "higher", "lower", "unchanged")} as a share of GDP.${R.floor ? " The Fed has run out of room: its rate has hit zero." : ""}`;
    explain();
    split();
    table();
  }
  // glide from the levers' old positions to the new ones
  let raf = 0;
  function glide(from: State["v"]) {
    cancelAnimationFrame(raf);
    if (matchMedia("(prefers-reduced-motion:reduce)").matches || document.hidden) return draw();
    const to = { ...S.v },
      t0 = performance.now(),
      ks = L.map((l) => l.k);
    draw();
    const tick = (n: number) => {
      const p = Math.min(1, Math.max(0, (n - t0) / 650)),
        e = 1 - (1 - p) ** 4;
      if (p === 1) {
        S.v = to;
        paint();
        return;
      }
      const keepV = S.v;
      S.v = Object.fromEntries(
        ks.map((k) => [k, (from[k] || 0) + ((to[k] || 0) - (from[k] || 0)) * e]),
      );
      paint();
      S.v = keepV;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }
  function explain() {
    const l = lever(S.act),
      v = val(l.k) || l.ex,
      r = done(simOne(l.k, mask(v), S.fed, 1));
    document.querySelectorAll<HTMLElement>("#tabs button").forEach((b) => {
      b.setAttribute("aria-pressed", `${b.dataset.t === S.act}`);
    });
    $("howp").textContent =
      `${l.n}, ${l.f(v)}${val(l.k) ? "" : " (an example, since this lever is not moved)"}. The figures show this lever’s own effect in ${qn(S.q)}.`;
    $("steps").innerHTML = l.steps
      .map(
        (s) =>
          `<li><h3>${s.h}</h3><b class="fig">${sg(at(r[s.m], S.q), 2)}<small>${s.m === "y" ? "%" : "pts"}</small></b><p>${s.b}</p></li>`,
      )
      .join("");
  }
  function split() {
    const k = S.met,
      q = S.q,
      rows: [string, number][] = R.parts.map((p) => [lever(p.k).n, at(p.r[1][k], q)]);
    if (R.floor) rows.push(["Fed rate stuck at zero", at(R.floor[k], q)]);
    rows.sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
    let at0 = 0;
    const seg = rows.map(([n, v]) => {
      const s = [n, v, at0, at0 + v] as const;
      at0 += v;
      return s;
    });
    const ends = [0, ...seg.map((s) => s[3])],
      lo = Math.min(...ends),
      hi = Math.max(...ends),
      m = Math.max(0.1, hi - lo) * 0.06,
      X = (v: number) => ((v - lo + m) / (hi - lo + 2 * m)) * 100;
    $("split").textContent = `in ${qn(q)}`;
    const bars = $("bars");
    if (!rows.length) {
      bars.innerHTML =
        '<p class="empty">Move two or more levers to see how their effects add up or cancel out.</p>';
      return;
    }
    const all = [...seg, ["Total change", at0, 0, at0, 1] as const];
    bars.innerHTML = all
      .map(
        ([n, v, , , tot]) =>
          `<div class="${tot ? "tot" : ""}"><span class="nm">${n}</span><span class="tr"><u></u><i></i></span><output class="fig">${sg(v, 2)}</output></div>`,
      )
      .join("");
    all.forEach(([, , a, b], i) => {
      const tr = bars.children[i]?.querySelector(".tr") as HTMLElement;
      (tr.querySelector("u") as HTMLElement).style.left = `${X(0)}%`;
      const bar = (tr.querySelector("i") as HTMLElement).style;
      bar.left = `${X(Math.min(a, b))}%`;
      bar.width = `${Math.abs(X(b) - X(a))}%`;
    });
  }
  function table() {
    $("full").innerHTML =
      `<thead><tr><th>Quarter</th>${M.map((m) => `<th>${m[1]}, %</th>`).join("")}</tr></thead><tbody>${Array.from(
        { length: N },
        (_, t) =>
          `<tr><td>${qn(t)}</td>${M.map((m) => `<td>${(at(R.mid[m[0]], t) < -0.005 ? "−" : "") + Math.abs(at(R.mid[m[0]], t)).toFixed(2)}</td>`).join("")}</tr>`,
      ).join("")}</tbody>`;
  }

  // ---------- evidence and checks
  const lab = (id: string, heads: string[]) => {
    document.querySelectorAll<HTMLTableRowElement>(`#${id} tr`).forEach((r) => {
      [...r.cells].forEach((d, i) => {
        d.dataset.l = heads[i];
      });
    });
  };
  const place = (rg: Range) => {
    const [a, b, z] = rg as [number | "", number, number | ""];
    return a === "" ? 50 : ((b - a) / ((z as number) - a)) * 100;
  };
  const rng = (rg: Range) => {
    const [a, b, z] = rg as [number | "", number, number | ""],
      n = (v: number) => +v.toFixed(3);
    return `<span class="rg">${a === "" ? "" : "<s></s>"}<b></b></span><span class="rl"><span>${a === "" ? "" : n(a)}</span><b>${n(b)}</b><span>${a === "" || z === "" ? "" : n(z)}</span></span>`;
  };
  $("ass").innerHTML = A.map(
    (a) => `<tr><td>${a[0]}</td><td>${rng(a[1])}</td><td>${a[2]}</td></tr>`,
  ).join("");
  $("ass")
    .querySelectorAll("tr")
    .forEach((tr, i) => {
      const p = place((A[i] as (typeof A)[number])[1]);
      for (const b of tr.querySelectorAll<HTMLElement>(".rg > b, .rl > b")) b.style.left = `${p}%`;
    });
  lab("ass", ["Effect", "Range", "Evidence"]);
  {
    const far = (a: number[]) => a.reduce((m, v) => (Math.abs(v) > Math.abs(m) ? v : m), 0),
      con = (v: number, n = N) => Array<number>(n).fill(v);
    const fade = Array.from({ length: N }, (_, t) => 0.85 ** t),
      f = [0, 1, 2].map((s) => simOne("fed", fade, false, s));
    const [f0, f1, f2] = f as [
      ReturnType<typeof simOne>,
      ReturnType<typeof simOne>,
      ReturnType<typeof simOne>,
    ];
    const g = simOne("buy", con(1), true, 1),
      mult = g.y.reduce((a, b) => a + b) / N;
    const one = simOne("buy", [1, ...con(0, 7)], true, 1, 8).y.reduce((a, b) => a + b);
    const tr = simOne("tar", con(12.4), false, 1),
      oil = simOne("oil", con(10), false, 1);
    let e = 0,
      D = 0;
    for (let t = 0; t < 42; t++) {
      e = (1 - ROLL) * e + ROLL * 1.5;
      D += (e * 1.05 + 0.036 * D) / 4;
    }
    const T = [
      [
        "Fed raises its rate one point, then lets it fade: largest GDP effect",
        `−0.4% in the Fed’s own model (${c("frbus")}). A drop of less than 0.5% in one classic study (${c("ramey16")})`,
        `${sg(far(f1.y))}% (${sg(far(f0.y))} to ${sg(far(f2.y))})`,
      ],
      [
        "The same rate rise: largest unemployment effect",
        `About +0.5 points (${c("coibion")})`,
        `${sg(far(f1.u))} points (${sg(far(f0.u))} to ${sg(far(f2.u))})`,
      ],
      [
        "$1 of lasting federal purchases, Fed responding",
        `$0.60 to $1 of GDP (${c("ramey19")})`,
        `$${mult.toFixed(2)}, averaged over five years`,
      ],
      [
        "$1 of one-off demand near full capacity, Fed responding, after eight quarters",
        `$0.17 to $0.83 (${c("wr")})`,
        `$${one.toFixed(2)}`,
      ],
      [
        "All interest rates 1.5 points higher through 2036: federal debt",
        `+12.9 points of GDP (${c("rates")})`,
        `${sg(D)} points`,
      ],
      [
        "Tariffs up 12.4 points: price level",
        `+0.9% to +1.0% (${c("tarJan")})`,
        `${sg(Math.max(...tr.price))}%`,
      ],
      [
        "The same tariffs: unemployment",
        `+0.6 to +0.7 points (${c("tarJan")})`,
        `${sg(far(tr.u))} points, well short`,
      ],
      [
        "Oil up 10%: first-year prices and lowest GDP",
        `+0.15% and −0.08% (${c("oilFed")})`,
        `${sg(at(oil.price, 3), 2)}% and ${sg(far(oil.y), 2)}%`,
      ],
    ];
    $("chk").innerHTML = T.map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join("")}</tr>`).join(
      "",
    );
    lab("chk", ["Test", "Published", "This model"]);
  }

  // ---------- events
  let grab = false;
  for (const l of L) {
    const r = $<HTMLInputElement>(`r-${l.k}`);
    r.addEventListener("input", () => {
      cancelAnimationFrame(raf);
      if (!grab) {
        keep();
        grab = true;
      }
      S.v[l.k] = +r.value;
      S.act = l.k;
      draw();
    });
    r.addEventListener("change", () => {
      grab = false;
    });
  }
  $("presets").addEventListener("click", (e) => {
    const i = (e.target as HTMLElement).dataset?.p;
    const p = i === undefined ? undefined : PRE[+i];
    if (!p) return;
    const old = S.v;
    keep();
    S.v = { ...p[1] };
    S.dur = p[2];
    S.q = p[3] ?? 7;
    S.act = Object.keys(p[1])[0] as string;
    glide(old);
  });
  $("tabs").addEventListener("click", (e) => {
    const t = (e.target as HTMLElement).dataset.t;
    if (t) {
      S.act = t;
      explain();
    }
  });
  $("fedrule").addEventListener("change", (e) => {
    cancelAnimationFrame(raf);
    keep();
    S.fed = (e.target as HTMLInputElement).checked;
    draw();
  });
  $("dur").addEventListener("change", (e) => {
    cancelAnimationFrame(raf);
    keep();
    S.dur = +(e.target as HTMLSelectElement).value;
    draw();
  });
  $("q").addEventListener("input", (e) => {
    cancelAnimationFrame(raf);
    S.q = +(e.target as HTMLInputElement).value;
    draw();
  });
  $("met").addEventListener("change", (e) => {
    S.met = (e.target as HTMLSelectElement).value as Measure;
    draw();
  });
  $("charts").addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>("[data-m]");
    if (b) {
      S.met = b.dataset.m as Measure;
      draw();
    }
  });
  $("undo").addEventListener("click", () => {
    if (undo.length) {
      const old = S.v,
        q = S.q;
      S = JSON.parse(undo.pop() as string) as State;
      S.q = q;
      glide(old);
    }
  });
  $("reset").addEventListener("click", () => {
    const old = S.v;
    keep();
    S.v = {};
    S.dur = 20;
    glide(old);
  });
  for (const ev of ["pointermove", "pointerdown"] as const)
    $("big").addEventListener(ev, (e) => {
      if (ev === "pointermove" && e.pointerType === "mouse" && !e.buttons) return;
      const b = (e.currentTarget as HTMLElement).getBoundingClientRect(),
        t = Math.round(((e.clientX - b.left - PAD.l) / (b.width - PAD.l - PAD.r)) * (N - 1));
      const n = Math.max(0, Math.min(N - 1, t));
      if (n !== S.q) {
        cancelAnimationFrame(raf);
        S.q = n;
        draw();
      }
    });

  // start: legacy's `start()` without saved state, so it always glides in from zero (D-006)
  glide({});
  let w0 = 0;
  const ro = new ResizeObserver(() => {
    const w = $("charts").clientWidth;
    if (w !== w0) {
      w0 = w;
      charts();
    }
  });
  ro.observe($("charts"));
}
