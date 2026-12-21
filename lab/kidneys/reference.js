// Settled outputs from organs/kidneys.html with default settings and kf = 1 or .35.
const cases = [
  {G:124.66257, Ast:[300,400,500,600,700,800], cin:60,
   I:[400,500,614.162,742.487,880.252,1022.739], V:1.200003, e:.472073},
  {G:64.77239, Ast:[300,358.333,416.667,475,533.333,591.667], cin:151.667,
   I:[358.333,416.667,485.674,565.354,652.151,742.505], V:1.203738, e:.609924}
];
const Kid = {K:{D:cases[0]}, stat:()=>Kid.K.D};
const P = ()=>({loop:false});
const O = {vitals:()=>({hr:72}), bindParts(){}};
const nFig = document.querySelector("#nephronFig");
const LEVELS_N = 6, NS = "http://www.w3.org/2000/svg";
const clamp = (x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const lerp = (a,b,t)=>a+(b-a)*t, f0 = x=>String(Math.round(x));
const C = name=>"var("+name+")";

// SVG construction, sampling, bands and particle simulation from the organ page.
function el(tag, attrs = {}, parent){ const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
const rnd = (s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(41);
const OSM_STOPS = [[50, [159, 212, 240]], [300, [108, 195, 201]], [740, [232, 207, 90]], [1250, [217, 130, 43]]];
function osmColor(o, a = 1){
  let i = 0; while (i < OSM_STOPS.length - 2 && o > OSM_STOPS[i + 1][0]) i++;
  const [o0, c0] = OSM_STOPS[i], [o1, c1] = OSM_STOPS[i + 1], t = clamp((o - o0) / (o1 - o0));
  const c = c0.map((v, k) => Math.round(lerp(v, c1[k], t)));
  return a < 1 ? `rgba(${c[0]},${c[1]},${c[2]},${a})` : `rgb(${c[0]},${c[1]},${c[2]})`;
}
function sample(path, stepPx = 2){
  const L = path.getTotalLength(), n = Math.max(2, Math.ceil(L / stepPx)), pts = [];
  for (let i = 0; i <= n; i++){ const q = path.getPointAtLength(L * i / n); pts.push([q.x, q.y]); }
  return withNormals(pts);
}
function withNormals(pts){
  return pts.map((q, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [q[0], q[1], -dy / l, dx / l]; });
}
const NY = { cortex: 120, lvl: i => 120 + 50 * i, bottom: 420 };
const NSEG = [
  { id: "bowman", part: "bowman", d: "M112 72 L96 96" },
  { id: "pct", part: "pct", d: "M96 96 C80 114 100 128 130 114 S170 82 186 100 S176 132 210 120 S242 86 250 110 L250 122" },
  { id: "tdl", part: "tdl", d: "M250 122 L250 396 C250 414 280 414 280 396" },
  { id: "atl", part: "atl", d: "M280 396 L280 270" },
  { id: "tal", part: "tal", d: "M280 270 L280 112 C280 72 206 42 156 54" },
  { id: "dct", part: "dct", d: "M156 54 C178 32 232 20 262 42 S302 82 332 62 S364 32 384 52 L400 72" },
  { id: "cd", part: "cd", d: "M400 72 L400 430" }
];
let neph = null;
function buildNephron(){
  nFig.innerHTML = "";
  const bands = el("g", {}, nFig);
  const bandRects = [el("rect", { x: 0, y: 0, width: 560, height: NY.cortex, fill: C("--interstit") }, bands)];
  for (let i = 0; i < LEVELS_N; i++) bandRects.push(el("rect", { x: 0, y: NY.lvl(i), width: 560, height: 50, fill: C("--interstit") }, bands));
  el("rect", { x: 0, y: 420, width: 560, height: 20, fill: C("--interstit") }, bands);
  const bl = (t, y) => { const n = el("text", { x: 552, y, class: "k-band", "text-anchor": "end" }, nFig); n.textContent = t; };
  bl("Cortex", 100); bl("Outer medulla", NY.cortex + 16); bl("Inner medulla", NY.lvl(3) + 16);
  const nums = [];
  for (let i = 0; i <= LEVELS_N; i++){ const n = el("text", { x: 552, y: (i ? NY.lvl(i - 1) + 36 : 114), class: "k-num sm", "text-anchor": "end" }, nFig); nums.push(n); }
  /* blood: afferent, glomerulus, efferent, vasa recta, peritubular capillaries */
  const blood = el("g", {}, nFig);
  const ptc = el("g", { "data-part": "ptc" }, blood);
  ["M70 128 C110 140 150 132 190 136 S240 128 262 140", "M150 70 C190 60 220 74 240 64", "M300 90 C320 100 350 96 372 84", "M226 96 C236 108 232 118 240 130"].forEach(d => el("path", { d, fill: "none", stroke: C("--art"), "stroke-width": 1.4, opacity: .45 }, ptc));
  const aff = el("path", { d: "M40 6 C70 18 104 26 128 44", fill: "none", stroke: C("--art"), "stroke-width": 7, "stroke-linecap": "round", "data-part": "afferent" }, blood);
  const eff = el("path", { d: "M134 40 C150 22 168 18 174 34 L174 400 C174 412 186 412 186 400 L186 150", fill: "none", stroke: C("--art"), "stroke-width": 4, "stroke-linecap": "round", "data-part": "efferent" }, blood);
  el("path", { d: "M174 60 L174 400 C174 412 186 412 186 400 L186 60", class: "k-hit", "data-part": "vasa" }, blood);
  const vasaUp = el("path", { d: "M186 400 L186 140", fill: "none", stroke: C("--vein"), "stroke-width": 4, "stroke-linecap": "round", "data-part": "vasa" }, blood);
  const jga = el("g", { "data-part": "jga" }, blood);
  [[110, 30], [117, 35], [104, 26]].forEach(([x, y]) => el("circle", { cx: x, cy: y, r: 3.6, fill: C("--s4"), stroke: C("--surface"), "stroke-width": 1 }, jga));
  /* Bowman's capsule and the tuft */
  el("circle", { cx: 112, cy: 70, r: 30, fill: C("--tubule"), stroke: C("--tubule-line"), "stroke-width": 2.5, "data-part": "bowman" }, nFig);
  const tuft = el("g", { "data-part": "glomerulus" }, nFig);
  [[104, 62], [118, 60], [124, 74], [110, 82], [98, 76], [112, 70]].forEach(([x, y]) => el("circle", { cx: x, cy: y, r: 8, fill: "none", stroke: C("--art"), "stroke-width": 3 }, tuft));
  /* tubules */
  const tub = el("g", {}, nFig);
  el("path", { d: "M470 40 C450 90 420 120 402 160", fill: "none", stroke: C("--tubule-line"), "stroke-width": 9, opacity: .35, "stroke-linecap": "round" }, tub);
  el("path", { d: "M470 40 C450 90 420 120 402 160", fill: "none", stroke: C("--tubule"), "stroke-width": 6, opacity: .5, "stroke-linecap": "round" }, tub);
  const segEls = NSEG.map(sg => {
    const g = el("g", { "data-part": sg.part }, tub);
    if (sg.id !== "bowman"){
      el("path", { d: sg.d, fill: "none", stroke: C("--tubule-line"), "stroke-width": sg.id === "tal" || sg.id === "pct" || sg.id === "cd" ? 12 : 9, "stroke-linecap": "round", "stroke-linejoin": "round" }, g);
      el("path", { d: sg.d, fill: "none", stroke: C("--tubule"), "stroke-width": sg.id === "tal" || sg.id === "pct" || sg.id === "cd" ? 9 : 6, "stroke-linecap": "round", "stroke-linejoin": "round" }, g);
      el("path", { d: sg.d, class: "k-hit" }, g);
    }
    return el("path", { d: sg.d, fill: "none", stroke: "none" }, g);
  });
  el("path", { d: "M156 54 C166 50 176 48 186 50", fill: "none", stroke: C("--s4"), "stroke-width": 4, "stroke-linecap": "round", "data-part": "macula" }, tub);
  /* labels */
  const lab = (t, x, y, part, anchor = "start") => { const n = el("text", { x, y, class: "k-label", "text-anchor": anchor }, nFig); n.textContent = t; n.dataset.for = part; };
  lab("Glomerulus", 64, 112, "glomerulus", "end"); lab("Afferent", 30, 30, "afferent"); lab("Efferent", 170, 12, "efferent");
  lab("Proximal tubule", 40, 150, "pct"); lab("Macula densa", 292, 104, "macula"); el("path", { d: "M290 100 L182 54", class: "k-lead" }, nFig); lab("Distal tubule", 300, 30, "dct");
  lab("Descending limb", 166, 250, "tdl", "end"); lab("Thin ascending", 286, 360, "atl"); lab("Thick ascending", 286, 200, "tal");
  lab("Collecting duct", 408, 300, "cd"); lab("Vasa recta", 168, 330, "vasa", "end");
  /* particle path */
  const segs = segEls.map((n, i) => ({ ...NSEG[i], pts: sample(n, 2) }));
  let s0 = 0; segs.forEach(sg => { sg.s0 = s0; s0 += sg.pts.length - 1; sg.s1 = s0; });
  neph = { segs, total: s0, bandRects, nums, dots: [], pool: [], acc: 0, layer: el("g", {}, nFig), tuft, t: 0 };
  O.bindParts(nFig);
}
/* fraction of filtrate still in the tubule, and its osmolality, along the path */
const SEG_END = { bowman: 1, pct: .35, tdl: .2, atl: .2, tal: .2, dct: .19 };
function nephronState(){
  const R = Kid.stat(), D = Kid.K.D;
  const fEnd = clamp(D.V / Math.max(.5, R.G), .0005, .19);
  const I = D.I, A = R.Ast, e = D.e;
  const Iy = y => { if (y <= NY.cortex) return 300; const k = clamp((y - NY.cortex) / 50 - .5, 0, LEVELS_N - 1), i = Math.floor(k), t = k - i; return lerp(I[i], I[Math.min(LEVELS_N - 1, i + 1)], t); };
  const Ay = y => { if (y <= NY.cortex) return lerp(110, A[0], clamp(y / NY.cortex)); const k = clamp((y - NY.cortex) / 50 - .5, 0, LEVELS_N - 1), i = Math.floor(k), t = k - i; return lerp(A[i], A[Math.min(LEVELS_N - 1, i + 1)], t); };
  const loop = P().loop;
  return { fEnd, Iy, Ay, e, cin: R.cin, talEnd: loop ? 285 : 110, dctEnd: loop ? 290 : Math.max(70, R.cin + 30) };
}
function fracOsm(sg, t, y, NS){
  const prevEnd = { bowman: 1, pct: 1, tdl: .35, atl: .2, tal: .2, dct: .2, cd: .19 }[sg.id];
  const end = sg.id === "cd" ? NS.fEnd : SEG_END[sg.id];
  const f = sg.id === "cd" ? prevEnd * Math.pow(end / prevEnd, t) : lerp(prevEnd, end, t);
  let o = 290;
  if (sg.id === "tdl") o = Math.max(290, NS.Iy(y));
  else if (sg.id === "atl") o = NS.Iy(y) - 60;
  else if (sg.id === "tal") o = y > NY.cortex ? Math.max(NS.talEnd, NS.Ay(y) - 40) : lerp(Math.max(NS.talEnd, NS.Ay(NY.cortex) - 40), NS.talEnd, clamp((NY.cortex - y) / 66));
  else if (sg.id === "dct") o = lerp(NS.talEnd, NS.dctEnd, t);
  else if (sg.id === "cd") o = NS.cin + (.97 * Math.max(300, NS.Iy(y)) - NS.cin) * NS.e;
  return { f, o };
}
function animateNephron(dt){
  if (!neph) return;
  const R = Kid.stat(), NS = nephronState(), D = Kid.K.D;
  neph.t += dt;
  const hr = O.vitals().hr / 60, pulse = 1 + .04 * Math.max(0, Math.sin(neph.t * hr * 2 * Math.PI));
  neph.tuft.setAttribute("transform", `translate(112 70) scale(${pulse.toFixed(3)}) translate(-112 -70)`);
  /* spawn */
  neph.acc += dt * 30 * R.G / 125;
  while (neph.acc > 1 && neph.dots.length < 320){
    neph.acc -= 1;
    const n = neph.pool.pop() || el("circle", { r: 2.2 }, neph.layer);
    n.style.display = ""; n.setAttribute("opacity", 1);
    neph.dots.push({ s: rnd() * 3, u: rnd(), j: (rnd() - .5) * 4.5, n, fade: 0 });
  }
  const base = 52 * clamp(Math.sqrt(R.G / 125), .25, 1.5);
  neph.dots = neph.dots.filter(d => {
    if (d.fade > 0){ d.fade -= dt; d.n.setAttribute("opacity", Math.max(0, d.fade / .4).toFixed(2)); if (d.fade <= 0){ d.n.style.display = "none"; neph.pool.push(d.n); return false; } return true; }
    let sg = neph.segs.find(x => d.s < x.s1) || null;
    if (!sg){ d.n.style.display = "none"; neph.pool.push(d.n); return false; }
    const loc = Math.floor(d.s - sg.s0), q = sg.pts[Math.min(sg.pts.length - 1, loc)], t = (d.s - sg.s0) / (sg.s1 - sg.s0);
    const { f, o } = fracOsm(sg, t, q[1], NS);
    if (d.u > f){ d.fade = .4; return true; }
    const sp = base * clamp(Math.pow(f, .35), .25, 1) * (sg.id === "bowman" ? .5 : 1);
    d.s += sp * dt / 2;
    d.n.setAttribute("cx", (q[0] + q[2] * d.j).toFixed(1)); d.n.setAttribute("cy", (q[1] + q[3] * d.j).toFixed(1));
    const c = osmColor(o); if (d.c !== c){ d.c = c; d.n.setAttribute("fill", c); }
    return true;
  });
}
function renderNephronBands(){
  if (!neph) return;
  const D = Kid.K.D; if (!D) return;
  const key = D.I.map(Math.round).join(",");
  if (neph.bkey === key) return; neph.bkey = key;
  neph.bandRects.forEach((r, i) => r.setAttribute("fill", i === 0 ? osmColor(300, .22) : osmColor(D.I[i - 1], .3)));
  neph.nums.forEach((n, i) => { n.textContent = i === 0 ? "300" : f0(D.I[i - 1]); });
}
