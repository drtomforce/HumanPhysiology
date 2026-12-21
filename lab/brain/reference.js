// SVG and single-cell integrator from organs/brain.html.
const $ = s=>document.querySelector(s);
const O = {bindParts(){}};
function el(tag,attrs,parent){
  const element = document.createElementNS("http://www.w3.org/2000/svg",tag);
  for(const key in attrs) element.setAttribute(key,attrs[key]);
  parent.append(element);
  return element;
}
const neu = { svg: $("#neuronFig"), spikes: [], acc: 0, flash: 0 };
const NODES_X = [96, 124, 146, 168, 190, 212, 222];
(() => {
  const svg = neu.svg;
  const dend = ["M62 95 C44 80 30 60 14 50", "M44 80 C40 66 42 54 48 40", "M60 92 C40 96 24 104 8 110", "M62 100 C50 118 40 136 26 150", "M40 130 C30 132 20 140 14 150", "M66 78 C66 58 62 40 58 20", "M62 56 C70 44 78 36 90 30"];
  dend.forEach(d => el("path", { d, fill: "none", stroke: "var(--axon)", "stroke-width": 3.5, "stroke-linecap": "round", "data-part": "dendrites" }, svg));
  [[22, 55], [36, 101], [30, 141], [52, 30], [80, 34], [18, 108]].forEach(([x, y]) => el("circle", { cx: x, cy: y, r: 2.4, fill: "var(--axon)", "data-part": "dendrites" }, svg));
  el("path", { d: "M222 95 C232 85 240 76 250 70 M222 95 C234 95 244 96 254 98 M222 95 C232 106 240 116 250 124", fill: "none", stroke: "var(--axon)", "stroke-width": 2.5, "stroke-linecap": "round", "data-part": "terminal" }, svg);
  neu.bulbs = [[250, 70], [254, 98], [250, 124]].map(([x, y]) => el("circle", { cx: x, cy: y, r: 4.5, fill: "var(--axon)", stroke: "var(--cortex-line)", "data-part": "terminal" }, svg));
  el("path", { d: "M96 95 L222 95", stroke: "var(--axon)", "stroke-width": 4, "data-part": "axon" }, svg);
  for (let k = 0; k < 5; k++) el("rect", { x: 104 + k * 22, y: 88, width: 18, height: 14, rx: 6, fill: "var(--myelin)", stroke: "var(--myelin-line)", "data-part": "myelin" }, svg);
  neu.nodes = NODES_X.slice(1, 6).map(x => el("circle", { cx: x - 1, cy: 95, r: 3.2, fill: "var(--spike)", opacity: .35, "data-part": "nodes" }, svg));
  el("path", { d: "M80 88 L97 91 L97 99 L80 102 Z", fill: "var(--axon)", stroke: "var(--cortex-line)", "stroke-width": .8, "data-part": "axonHillock" }, svg);
  neu.soma = el("circle", { cx: 66, cy: 95, r: 17, fill: "var(--axon)", stroke: "var(--cortex-line)", "stroke-width": 1.2, "data-part": "soma" }, svg);
  el("circle", { cx: 64, cy: 93, r: 6, fill: "var(--cortex-line)", opacity: .6, "pointer-events": "none" }, svg);
  neu.dot = el("circle", { r: 6, fill: "var(--spike)", opacity: 0, style: "filter:drop-shadow(0 0 4px var(--spike))", "pointer-events": "none" }, svg);
  for (const [t, x, y, a] of [["Dendrites", 8, 178, "start"], ["Cell body", 66, 128, "middle"], ["Myelin", 159, 80, "middle"], ["Axon", 159, 120, "middle"], ["Terminals", 252, 150, "end"]]){
    const n = el("text", { x, y, class: "b-label", "text-anchor": a, style: "font-size:10.5px" }, svg); n.textContent = t;
  }
  O.bindParts(svg);
})();
const HH_N = 1000, HH_DT = .01, HH_REC = .05, HH_SLOW = 40;
const HH = (() => {
  const S = { V: -65, m: .053, h: .596, n: .318, t: 0, Iss: 0, amp: 10, period: 25, naB: false, kB: false, Ko: 4, one: -1, spikes: [], peak: null, cur: -99, up: false, dV: 0, Istim: 0 };
  const rec = { i: 0, n: 0, t: new Float64Array(HH_N), v: new Float32Array(HH_N), gna: new Float32Array(HH_N), gk: new Float32Array(HH_N), st: new Float32Array(HH_N) };
  const am = V => { const x = V + 40; return Math.abs(x) < 1e-6 ? 1 : .1 * x / (1 - Math.exp(-x / 10)); };
  const bm = V => 4 * Math.exp(-(V + 65) / 18);
  const ah = V => .07 * Math.exp(-(V + 65) / 20);
  const bh = V => 1 / (1 + Math.exp(-(V + 35) / 10));
  const an = V => { const x = V + 55; return Math.abs(x) < 1e-6 ? .1 : .01 * x / (1 - Math.exp(-x / 10)); };
  const bn = V => .125 * Math.exp(-(V + 65) / 80);
  const EK = () => -77 + 25 * Math.log(S.Ko / 4);
  const gate = (x, a, b, dt) => { const inf = a / (a + b); return inf + (x - inf) * Math.exp(-dt * (a + b)); };
  let recAcc = 0;
  function step(dt){
    const V = S.V;
    const ph = S.t % S.period;
    let I = S.Iss + (S.amp > 0 && ph < 1 ? S.amp : 0);
    if (S.one >= 0 && S.t - S.one < 1) I += 15;
    S.Istim = I;
    const gNa = 120 * (S.naB ? .08 : 1) * S.m * S.m * S.m * S.h, gK = 36 * (S.kB ? .3 : 1) * Math.pow(S.n, 4);
    const dV = I - gNa * (V - 50) - gK * (V - EK()) - .3 * (V + 54.387);
    S.m = gate(S.m, am(V), bm(V), dt); S.h = gate(S.h, ah(V), bh(V), dt); S.n = gate(S.n, an(V), bn(V), dt);
    S.V = V + dV * dt; S.dV = dV; S.t += dt; S.gNa = gNa; S.gK = gK;
    if (S.V > 0 && !S.up){ S.up = true; S.spikes.push(S.t); S.cur = S.V; }
    if (S.up){ S.cur = Math.max(S.cur, S.V); if (S.V < -30){ S.up = false; S.peak = S.cur; } }
    recAcc += dt;
    if (recAcc >= HH_REC){ recAcc -= HH_REC; const i = rec.i; rec.t[i] = S.t; rec.v[i] = S.V; rec.gna[i] = gNa; rec.gk[i] = gK; rec.st[i] = I; rec.i = (i + 1) % HH_N; rec.n = Math.min(HH_N, rec.n + 1); }
  }
  function advance(ms){ if (!(ms > 0)) return; let n = Math.min(4000, Math.ceil(ms / HH_DT)); while (n-- > 0) step(HH_DT); S.spikes = S.spikes.filter(t => S.t - t < 400); }
  function phase(){
    const recent = S.spikes.length && S.t - S.spikes[S.spikes.length - 1] < 12;
    if (S.V > -50 && S.dV > 0) return 1;
    if (S.V > -50 && S.dV <= 0) return 2;
    if (recent && S.V < -64) return 3;
    return 0;
  }
  /* run silently to a steady state */
  function settle(){ const a = S.amp; S.amp = 0; advance(60); S.amp = a; }
  return { S, rec, advance, EK, phase, settle };
})();
