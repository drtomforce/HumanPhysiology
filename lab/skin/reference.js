// Anatomy and daily inputs copied from organs/skin.html with lab stand-ins.
const $ = s=>document.querySelector(s), NS="http://www.w3.org/2000/svg";
const P={barrier:"healthy",stype:3,hour:12}, V={labels:true};
const O={color:n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim(),
  state:()=>({phase:P.hour<7 || P.hour>=23?"sleep":"awake"}), bindParts(){}};
const thermoChanged=()=>false;
let snapshot;
const skinNow=()=>snapshot;
function el(tag, attrs = {}, parent){ const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const seeded = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const C = n => O.color(n);
const f0 = x => String(Math.round(x)), f1 = x => (Math.round(x * 10) / 10).toFixed(1), f2 = x => (Math.round(x * 100) / 100).toFixed(2);
const TEWL = { healthy: 6, eczema: 16, emollient: 10 };
const DAY = {
  coreTemp: [[0,36.7],[4.5,36.35],[7,36.6],[10,36.85],[14,37.0],[16.8,37.1],[17.5,37.9],[18,38.2],[18.5,37.5],[19.5,37.2],[21,37.05],[23,36.85]],
  sweat: [[0,0],[16.9,0],[17.3,.6],[17.9,1],[18.4,.2],[18.8,0],[23.99,0]],
  sbf: [[0,.32],[4,.28],[6.5,.24],[7,.22],[12.5,.24],[13.5,.27],[16.8,.24],[17.15,.6],[17.5,.9],[17.95,1.03],[18.3,.7],[18.8,.4],[19.5,.28],[22.5,.26],[23.2,.36],[23.99,.33]],
  tsk: [[0,34.6],[6.5,34.4],[7,33.2],[16.8,33.1],[17.15,31.8],[17.5,30.8],[17.95,30.6],[18.3,32.2],[18.8,33],[22.5,33.2],[23.2,34.4],[23.99,34.6]]
};
function keyAt(arr, h){
  h = ((h % 24) + 24) % 24;
  for (let i = 0; i < arr.length; i++){
    const a = arr[i], b = arr[(i + 1) % arr.length];
    const ta = a[0], tb = i + 1 < arr.length ? b[0] : b[0] + 24, hh = h < ta && i === 0 ? h + 24 : h;
    if (hh >= ta && hh <= tb){ const k = (hh - ta) / Math.max(1e-6, tb - ta), s = k * k * (3 - 2 * k); return lerp(a[1], b[1], s); }
  }
  const last = arr[arr.length - 1], first = arr[0], span = first[0] + 24 - last[0], k = (((h - last[0]) % 24) + 24) % 24 / span;
  return lerp(last[1], first[1], k * k * (3 - 2 * k));
}
const dayState = h => ({ tc: keyAt(DAY.coreTemp, h), sw: .52 * keyAt(DAY.sweat, h), sbf: keyAt(DAY.sbf, h), tsk: keyAt(DAY.tsk, h), shiv: 0, drip: 0 });
function label(L, x, y, s, ax, ay, anchor = "start", cls = "p-label halo sm"){
  if (ax !== undefined) el("path", { d: `M${ax} ${ay} L${x + (anchor === "start" ? -3 : anchor === "end" ? 3 : 0)} ${y - 4}`, class: "p-lead" }, L);
  const t = el("text", { x, y, class: cls, "text-anchor": anchor }, L); t.textContent = s; return t;
}
const setA = (n, k, v) => { if (n.__a === undefined) n.__a = {}; if (n.__a[k] !== v){ n.setAttribute(k, v); n.__a[k] = v; } };
const hit = (g, part, d, w = 12) => el("path", { "data-part": part, d, class: "p-hit", "stroke-width": w }, g);
function along(pts, u){
  const L = []; let tot = 0; for (let i = 1; i < pts.length; i++){ const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
  let s = clamp(u) * tot; for (let i = 0; i < L.length; i++){ if (s <= L[i]) { const k = L[i] ? s / L[i] : 0; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; } s -= L[i]; }
  return pts[pts.length - 1];
}
function flow(g, pts, n, col, r = 2.4){ return { pts, dots: Array.from({ length: n }, (_, i) => ({ u: i / n, n: el("circle", { r, fill: col, "pointer-events": "none" }, g) })), rate: 0, on: 1 }; }
function runFlow(F, dt){ F.dots.forEach((d, i) => { d.u = (d.u + dt * F.rate) % 1; const [x, y] = along(F.pts, d.u); setA(d.n, "cx", x.toFixed(1)); setA(d.n, "cy", y.toFixed(1)); setA(d.n, "opacity", i < F.on * F.dots.length ? "1" : "0"); }); }
const pathOf = pts => "M" + pts.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L");
const mixHex = (a, b, k) => { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16), ch = s => [(s >> 16) & 255, (s >> 8) & 255, s & 255]; const A = ch(pa), B = ch(pb); return "#" + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k))).toString(16).padStart(2, "0")).join(""); };
const hexOf = n => { const v = C(n).trim(); if (/^#[0-9a-f]{6}$/i.test(v)) return v; if (/^#[0-9a-f]{3}$/i.test(v)) return "#" + v.slice(1).split("").map(c => c + c).join(""); return "#888888"; };
const sFig = $("#skinFig");
let A = {};
const SURF = 72, EPI_B = x => 106 + 7 * Math.sin((x - 16) / 27 * Math.PI);   /* the wavy dermal–epidermal junction */
function buildSkin(){
  sFig.innerHTML = "";
  sFig.classList.toggle("hide-labels", !V.labels);
  const g = el("g", {}, sFig), L = el("g", {}, sFig), rnd = seeded(7);
  A = { flows: [], duct: null, bead: null, bead2: null, hair: null, arrector: null, tint: [], symp: null, flakes: [], water: [], lumen: null, ring: null, ach: null };
  const box = (x, y, w, h, s) => { el("rect", { x, y, width: w, height: h, rx: 12, fill: "none", stroke: C("--line"), "stroke-width": 1 }, g); const t = el("text", { x: x + 10, y: y + 17, class: "p-label in" }, L); t.textContent = s; };
  box(6, 6, 356, 458, "1 · A block of skin"); box(372, 6, 222, 230, "2 · The epidermis"); box(372, 248, 222, 216, "3 · Sweat gland and vessels");
  const cl = el("clipPath", { id: "sClip1" }, g); el("rect", { x: 16, y: 26, width: 336, height: 430, rx: 6 }, cl);
  const g1 = el("g", { "clip-path": "url(#sClip1)" }, g);
  const X0 = 16, X1 = 352, DERM_P = 142, HYPO = 336, BOT = 456;
  /* hypodermis: fat lobules with septa */
  el("rect", { "data-part": "hypodermis", x: X0, y: HYPO, width: X1 - X0, height: BOT - HYPO, fill: C("--fat-bg") }, g1);
  for (let i = 0; i < 46; i++){
    const x = X0 + 8 + (i % 12) * 28 + (Math.floor(i / 12) % 2) * 14 + (rnd() - .5) * 6, y = HYPO + 18 + Math.floor(i / 12) * 30 + (rnd() - .5) * 6;
    el("circle", { "data-part": "adipocyte", cx: x.toFixed(1), cy: y.toFixed(1), r: (11 + rnd() * 3).toFixed(1), fill: C("--fat"), stroke: C("--fat-line"), "stroke-width": .8 }, g1);
  }
  for (const x of [96, 210, 300]) el("path", { d: `M${x} ${HYPO} q${-8 + rnd() * 16} 60 ${-4 + rnd() * 8} 120`, fill: "none", stroke: C("--fat-line"), "stroke-width": 1.6, "pointer-events": "none" }, g1);
  /* dermis */
  const dermD = `M${X0} ${HYPO} L${X0} ${DERM_P} L${X1} ${DERM_P} L${X1} ${HYPO} Z`;
  A.tint.push(el("path", { "data-part": "reticular", d: dermD, fill: C("--derm") }, g1));
  let pap = `M${X0} ${DERM_P}`; for (let x = X0; x <= X1; x += 4) pap += ` L${x} ${EPI_B(x).toFixed(1)}`; pap += ` L${X1} ${DERM_P} Z`;
  A.tint.push(el("path", { "data-part": "papillary", d: pap, fill: C("--derm-2") }, g1));
  /* collagen bundles in the reticular dermis */
  for (let i = 0; i < 16; i++){ const y = 160 + i * 11 + rnd() * 4, x = X0 + rnd() * 120; el("path", { "data-part": "collagen", d: `M${x.toFixed(0)} ${y.toFixed(0)} q30 ${(-5 + rnd() * 10).toFixed(0)} 60 0 t60 0 t60 0`, fill: "none", stroke: C("--collagen"), "stroke-width": 2.4, "stroke-linecap": "round", opacity: .7 }, g1); }
  el("path", { "data-part": "fibroblast", d: "M222 196 c8 -6 22 -6 30 0 c-8 6 -22 6 -30 0 z", fill: C("--fib"), stroke: C("--line-strong"), "stroke-width": .6 }, g1);
  el("circle", { cx: 237, cy: 196, r: 2.6, fill: C("--nuc"), "pointer-events": "none" }, g1);
  const mc = el("g", { "data-part": "mastcell" }, g1);
  el("circle", { cx: 292, cy: 166, r: 7, fill: C("--mast"), stroke: C("--line-strong"), "stroke-width": .6 }, mc);
  for (let i = 0; i < 7; i++){ const a = i / 7 * 6.28; el("circle", { cx: 292 + Math.cos(a) * 4, cy: 166 + Math.sin(a) * 4, r: 1.2, fill: C("--nuc"), "pointer-events": "none" }, mc); }
  /* epidermis */
  let epi = `M${X0} ${SURF}`; for (let x = X0; x <= X1; x += 4) epi += ` L${x} ${SURF}`; for (let x = X1; x >= X0; x -= 4) epi += ` L${x} ${EPI_B(x).toFixed(1)}`; epi += " Z";
  el("path", { "data-part": "spinosum", d: epi, fill: C("--epi") }, g1);
  el("rect", { "data-part": "corneum", x: X0, y: SURF, width: X1 - X0, height: 6, fill: C("--corneum") }, g1);
  el("rect", { "data-part": "granulosum", x: X0, y: SURF + 6, width: X1 - X0, height: 5, fill: C("--gran") }, g1);
  let bas = ""; for (let x = X0; x <= X1; x += 4) bas += `${x === X0 ? "M" : "L"}${x} ${(EPI_B(x) - 3).toFixed(1)} `;
  el("path", { "data-part": "basale", d: bas, fill: "none", stroke: C("--basal"), "stroke-width": 6, "stroke-linejoin": "round" }, g1);
  el("path", { "data-part": "basement", d: bas.replace(/ (\d+\.\d) /g, " $1 "), fill: "none", stroke: C("--line-strong"), "stroke-width": .8, transform: "translate(0 3)" }, g1);
  /* melanocyte and Langerhans cell in the epidermis */
  const mx = 282, my = EPI_B(mx) - 4, mg = el("g", { "data-part": "melanocyte" }, g1);
  el("circle", { cx: mx, cy: my, r: 4.5, fill: C("--mel") }, mg);
  for (const [dx, dy] of [[-12, -12], [10, -14], [16, -6], [-16, -4]]) el("path", { d: `M${mx} ${my} l${dx} ${dy}`, stroke: C("--mel"), "stroke-width": 1.6, "stroke-linecap": "round" }, mg);
  const lx = 186, ly = 88, lg = el("g", { "data-part": "langerhans" }, g1);
  for (let i = 0; i < 6; i++){ const a = i / 6 * 6.28 + .3; el("path", { d: `M${lx} ${ly} l${(Math.cos(a) * 10).toFixed(1)} ${(Math.sin(a) * 6).toFixed(1)}`, stroke: C("--lang"), "stroke-width": 1.6, "stroke-linecap": "round" }, lg); }
  el("circle", { cx: lx, cy: ly, r: 3.6, fill: C("--lang") }, lg);
  /* vessels: the superficial plexus, capillary loops into each papilla, the deep plexus, a perforating artery and vein, an AV anastomosis */
  const art = [[X0, 146], [X1, 146]], ven = [[X1, 152], [X0, 152]];
  el("path", { "data-part": "arteriole", d: pathOf(art), fill: "none", stroke: C("--art"), "stroke-width": 3.2 }, g1);
  el("path", { "data-part": "venule", d: pathOf(ven), fill: "none", stroke: C("--vein"), "stroke-width": 3.6 }, g1);
  const tips = []; for (let x = X0 + 40; x < X1; x += 54) tips.push(x);
  tips.forEach(x => {
    const top = EPI_B(x) + 5, pts = [[x - 4, 146], [x - 4, top + 4], [x, top], [x + 4, top + 4], [x + 4, 152]];
    el("path", { "data-part": "capillary", d: pathOf(pts), fill: "none", stroke: C("--cap"), "stroke-width": 2.4, "stroke-linejoin": "round" }, g1);
    A.flows.push(flow(g1, pts, 3, C("--rbc"), 1.5));
  });
  el("path", { "data-part": "plexus", d: `M${X0} ${HYPO - 4} L${X1} ${HYPO - 4}`, fill: "none", stroke: C("--art"), "stroke-width": 4.2 }, g1);
  el("path", { "data-part": "plexus", d: `M${X1} ${HYPO + 4} L${X0} ${HYPO + 4}`, fill: "none", stroke: C("--vein"), "stroke-width": 4.6 }, g1);
  const perfA = [[334, BOT], [334, HYPO - 4], [334, 146]], perfV = [[30, 152], [30, HYPO + 4], [30, BOT]];
  el("path", { d: pathOf(perfA), fill: "none", stroke: C("--art"), "stroke-width": 4, "pointer-events": "none" }, g1); hit(g1, "plexus", pathOf(perfA), 10);
  el("path", { d: pathOf(perfV), fill: "none", stroke: C("--vein"), "stroke-width": 4.4, "pointer-events": "none" }, g1); hit(g1, "plexus", pathOf(perfV), 10);
  A.flows.push(flow(g1, [[334, BOT], [334, 146], [X0, 146]], 10, C("--rbc"), 2));
  A.flows.push(flow(g1, [[X1, 152], [30, 152], [30, BOT]], 10, C("--rbc"), 2));
  const ava = [[70, HYPO - 4], [76, HYPO + 10], [84, HYPO + 18], [92, HYPO + 10], [98, HYPO + 4]];
  el("path", { "data-part": "ava", d: pathOf(ava), fill: "none", stroke: C("--ava"), "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" }, g1);
  A.avaFlow = flow(g1, ava, 3, C("--rbc"), 1.8); A.flows.push(A.avaFlow);
  /* hair follicle, hair, sebaceous gland, arrector pili */
  const fol = [[118, SURF], [150, 300]];
  el("path", { "data-part": "follicle", d: `M${fol[0][0] - 7} ${SURF} L${fol[1][0] - 12} ${fol[1][1]} Q${fol[1][0]} ${fol[1][1] + 22} ${fol[1][0] + 12} ${fol[1][1]} L${fol[0][0] + 7} ${SURF} Z`, fill: C("--follicle"), stroke: C("--line-strong"), "stroke-width": .8 }, g1);
  el("circle", { cx: 150, cy: 304, r: 5, fill: C("--derm-2"), "pointer-events": "none" }, g1);   /* the dermal papilla of the hair bulb */
  el("path", { "data-part": "hair", d: `M150 300 L118 ${SURF}`, stroke: C("--hair"), "stroke-width": 3, "stroke-linecap": "round" }, g1);
  A.hair = el("path", { "data-part": "hair", d: "", stroke: C("--hair"), "stroke-width": 3, "stroke-linecap": "round" }, g);
  const sb = el("g", { "data-part": "sebaceous" }, g1);
  [[138, 128, 9], [146, 142, 10], [137, 152, 8]].forEach(([x, y, r]) => el("circle", { cx: x, cy: y, r, fill: C("--seb"), stroke: C("--line-strong"), "stroke-width": .6 }, sb));
  A.arrector = el("path", { "data-part": "arrector", d: "M140 188 C160 168 184 140 204 116", fill: "none", stroke: C("--arrector"), "stroke-width": 4, "stroke-linecap": "round" }, g1);
  /* apocrine gland, opening into the follicle (armpits and groin only) */
  const apo = el("g", { "data-part": "apocrine", opacity: .75 }, g1);
  el("path", { d: "M74 352 c-10 -6 -2 -16 8 -12 c10 4 18 -4 8 -12 c-8 -6 -16 2 -10 8", fill: "none", stroke: C("--apo"), "stroke-width": 6, "stroke-linecap": "round" }, apo);
  el("path", { d: "M84 330 C84 260 110 180 124 118", fill: "none", stroke: C("--apo"), "stroke-width": 2.4 }, apo);
  /* eccrine sweat gland: a coil deep in the dermis, a duct up to a pore, corkscrewing through the epidermis */
  const ec = el("g", { "data-part": "eccrine" }, g1);
  el("path", { d: "M262 318 c-14 -2 -16 -14 -4 -16 c12 -2 18 10 6 14 c-12 4 -20 -6 -10 -12 c10 -6 22 2 16 10", fill: "none", stroke: C("--sweat-g"), "stroke-width": 7, "stroke-linecap": "round" }, ec);
  const duct = [[262, 304], [258, 260], [254, 200], [252, 150], [250, EPI_B(250)], [256, 98], [246, 90], [256, 82], [250, SURF]];
  el("path", { "data-part": "sweatduct", d: pathOf(duct), fill: "none", stroke: C("--sweat-g"), "stroke-width": 2.6, "stroke-linejoin": "round" }, g1);
  A.duct = flow(g1, duct, 6, C("--sweat"), 1.8);
  A.bead = el("path", { d: "", fill: C("--sweat"), opacity: .9, "pointer-events": "none" }, g);
  A.drip = el("circle", { r: 0, fill: C("--sweat"), "pointer-events": "none" }, g);
  /* nerves: a cutaneous nerve, free endings into the epidermis, the sympathetic fibre to the gland */
  const nerve = [[X1, 268], [296, 262], [238, 270], [X0, 282]];
  el("path", { d: pathOf(nerve), fill: "none", stroke: C("--nerve"), "stroke-width": 2.6, "pointer-events": "none" }, g1);
  const fne = el("g", { "data-part": "freenerve" }, g1);
  el("path", { d: `M300 262 C304 200 296 150 306 ${EPI_B(306) - 2} M306 ${EPI_B(306) - 2} l-4 -12 M306 ${EPI_B(306) - 2} l6 -10`, fill: "none", stroke: C("--nerve"), "stroke-width": 1.6 }, fne);
  hit(g1, "freenerve", pathOf(nerve), 8);
  const symp = [[X1, 290], [300, 300], [274, 310]];
  el("path", { "data-part": "symp", d: pathOf(symp), fill: "none", stroke: C("--symp"), "stroke-width": 1.8, "stroke-dasharray": "4 2" }, g1);
  A.symp = flow(g1, symp, 4, C("--symp"), 2.2);
  /* receptors */
  const mt = tips[3], mtY = EPI_B(mt) + 8;
  const meis = el("g", { "data-part": "meissner" }, g1);
  el("ellipse", { cx: mt + 12, cy: mtY + 6, rx: 4, ry: 7, fill: C("--meiss"), stroke: C("--nerve"), "stroke-width": .8 }, meis);
  for (let i = 0; i < 3; i++) el("path", { d: `M${mt + 8} ${mtY + 2 + i * 4} l8 0`, stroke: C("--nerve"), "stroke-width": .8 }, meis);
  el("path", { d: `M${mt + 12} ${mtY + 13} C${mt + 14} 200 ${mt + 20} 240 ${mt + 30} 266`, fill: "none", stroke: C("--nerve"), "stroke-width": 1.2 }, meis);
  const mkx = tips[1] + 22, mky = EPI_B(mkx) - 4, mk = el("g", { "data-part": "merkel" }, g1);
  el("circle", { cx: mkx, cy: mky, r: 3.2, fill: C("--merkel") }, mk);
  el("path", { d: `M${mkx - 4} ${mky + 4} l8 0 M${mkx} ${mky + 4} C${mkx + 4} 160 ${mkx + 20} 230 ${mkx + 40} 272`, fill: "none", stroke: C("--nerve"), "stroke-width": 1.2 }, mk);
  const pac = el("g", { "data-part": "pacinian" }, g1);
  for (let i = 4; i >= 0; i--) el("ellipse", { cx: 232, cy: 404, rx: 6 + i * 3.2, ry: 10 + i * 4, fill: i % 2 ? C("--pacini") : C("--pacini-2"), stroke: C("--line-strong"), "stroke-width": .5 }, pac);
  el("path", { d: "M232 426 L232 456", stroke: C("--nerve"), "stroke-width": 1.6 }, pac);
  const ruf = el("g", { "data-part": "ruffini" }, g1);
  el("path", { d: "M184 226 c10 -6 30 -6 40 0 c-10 6 -30 6 -40 0 z", fill: C("--ruff"), stroke: C("--nerve"), "stroke-width": .8 }, ruf);
  el("path", { d: "M190 226 l28 0 M196 223 l16 6 M196 229 l16 -6", stroke: C("--nerve"), "stroke-width": .7 }, ruf);
  el("path", { d: "M224 226 C232 240 236 252 240 268", fill: "none", stroke: C("--nerve"), "stroke-width": 1.2 }, ruf);
  /* labels */
  label(L, 22, 48, "Hair", 108, 60); label(L, 262, 48, "Sweat pore", 252, 66);
  label(L, 320, 62, "Stratum corneum", 330, 74, "end"); label(L, 22, 96, "Epidermis", 40, 92);
  label(L, 22, 124, "Papillary dermis", 40, 126); label(L, 296, 112, "Melanocyte", 284, 102);
  label(L, 22, 172, "Sebaceous gland", 128, 140); label(L, 206, 162, "Arrector pili", 184, 150);
  label(L, 348, 190, "Capillary loop", tips[5], EPI_B(tips[5]) + 30, "end"); label(L, 22, 216, "Hair follicle", 136, 214);
  label(L, 166, 244, "Ruffini ending", 200, 230); label(L, 314, 214, "Free nerve", 302, 210, "end");
  label(L, 22, 252, "Reticular dermis", 40, 250); label(L, 282, 344, "Eccrine gland", 266, 322, "end");
  label(L, 22, 318, "Apocrine gland", 76, 336); label(L, 314, 300, "Sympathetic", 320, 294, "end");
  label(L, 104, 362, "AV anastomosis", 92, HYPO + 12); label(L, 22, 444, "Hypodermis (fat)", 40, 430);
  label(L, 256, 400, "Pacinian", 246, 404); label(L, 22, 142, "Superficial plexus", 40, 147, "start", "p-label halo sm");
  label(L, mt + 26, mtY + 22, "Meissner", mt + 16, mtY + 10); label(L, mkx + 16, 120, "Merkel", mkx + 2, mky + 2);

  /* --- 2 · the epidermis close up --- */
  const cl2 = el("clipPath", { id: "sClip2" }, g); el("rect", { x: 382, y: 28, width: 202, height: 200, rx: 6 }, cl2);
  const g2 = el("g", { "clip-path": "url(#sClip2)" }, g);
  el("rect", { "data-part": "papillary", x: 382, y: 214, width: 202, height: 20, fill: C("--derm-2") }, g2);
  el("line", { "data-part": "basement", x1: 382, y1: 213, x2: 584, y2: 213, stroke: C("--line-strong"), "stroke-width": 1.4 }, g2);
  const eczema = P.barrier === "eczema", emol = P.barrier === "emollient";
  for (let i = 0; i < 13; i++){
    const x = 384 + i * 16, stem = i === 6;
    el("rect", { "data-part": stem ? "stemcell" : "basale", x, y: 194, width: 15, height: 18, rx: 4, fill: stem ? C("--stem") : C("--basal"), stroke: C("--line-strong"), "stroke-width": .5 }, g2);
    el("ellipse", { cx: x + 7.5, cy: 204, rx: 3.6, ry: 4.4, fill: C("--nuc"), "pointer-events": "none" }, g2);
    el("path", { d: `M${x + 3} 200 q4.5 -4 9 0`, stroke: C("--mel"), "stroke-width": 2, fill: "none", "pointer-events": "none", opacity: (.25 + .12 * P.stype).toFixed(2) }, g2);   /* melanin caps over the nucleus */
  }
  const m2 = el("g", { "data-part": "melanocyte" }, g2);
  el("ellipse", { cx: 430, cy: 206, rx: 6, ry: 7, fill: C("--mel") }, m2);
  for (const [dx, dy] of [[-18, -26], [14, -30], [26, -14], [-26, -10]]){ el("path", { d: `M430 204 q${dx / 2} ${dy / 3} ${dx} ${dy}`, stroke: C("--mel"), "stroke-width": 2, fill: "none", "stroke-linecap": "round" }, m2); el("circle", { cx: 430 + dx, cy: 204 + dy, r: 1.8, fill: C("--mel") }, m2); }
  const mk2 = el("g", { "data-part": "merkel" }, g2);
  el("circle", { cx: 548, cy: 204, r: 5.5, fill: C("--merkel"), stroke: C("--line-strong"), "stroke-width": .5 }, mk2);
  el("path", { d: "M540 211 q8 4 16 0 M548 213 L548 236", stroke: C("--nerve"), "stroke-width": 1.6, fill: "none" }, mk2);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++){
    const x = 384 + i * 23 + (r % 2) * 11, y = 144 + r * 17;
    el("path", { "data-part": "keratinocyte", d: `M${x} ${y + 8} l5 -8 h12 l5 8 l-5 8 h-12 z`, fill: C("--epi"), stroke: C("--line-strong"), "stroke-width": .5 }, g2);
    el("circle", { cx: x + 11, cy: y + 8, r: 3, fill: C("--nuc"), opacity: .8, "pointer-events": "none" }, g2);
  }
  const lg2 = el("g", { "data-part": "langerhans" }, g2);
  for (let i = 0; i < 7; i++){ const a = i / 7 * 6.28; el("path", { d: `M486 166 q${(Math.cos(a + .4) * 8).toFixed(1)} ${(Math.sin(a + .4) * 8).toFixed(1)} ${(Math.cos(a) * 17).toFixed(1)} ${(Math.sin(a) * 12).toFixed(1)}`, stroke: C("--lang"), "stroke-width": 2, fill: "none", "stroke-linecap": "round" }, lg2); }
  el("circle", { cx: 486, cy: 166, r: 5, fill: C("--lang") }, lg2);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++){
    const x = 382 + i * 26 + (r % 2) * 13, y = 116 + r * 12;
    el("rect", { "data-part": "granulosum", x, y, width: 24, height: 10, rx: 4, fill: C("--gran"), stroke: C("--line-strong"), "stroke-width": .5 }, g2);
    for (let k = 0; k < 3; k++) el("circle", { cx: x + 5 + k * 7, cy: y + 5, r: 1.4, fill: C("--keratohyalin"), "pointer-events": "none" }, g2);
  }
  const rows = eczema ? 6 : 8;
  for (let r = 0; r < rows; r++) for (let i = 0; i < 6; i++){
    const x = 380 + i * 36 + (r % 2) * 18, y = 110 - (r + 1) * 9;
    if (eczema && rnd() < .2) continue;
    el("rect", { "data-part": "corneocyte", x, y, width: 33, height: 6.2, rx: 1.5, fill: C("--corneum"), stroke: C("--line-strong"), "stroke-width": .4 }, g2);
  }
  for (let r = 0; r <= rows; r++){
    const y = 110 - r * 9 + 1.6;
    el("path", { "data-part": "lipids", d: `M382 ${y} L584 ${y}`, stroke: C("--lipid"), "stroke-width": eczema ? 1 : emol ? 1.8 : 2.2, "stroke-dasharray": eczema ? "6 6" : null, opacity: .9 }, g2);
  }
  for (let i = 0; i < 4; i++) A.flakes.push({ n: el("rect", { "data-part": "corneocyte", x: 0, y: 0, width: 30, height: 5.5, rx: 1.5, fill: C("--corneum"), stroke: C("--line-strong"), "stroke-width": .4 }, g2), x: 392 + i * 48, u: i / 4 });
  const nWater = eczema ? 14 : emol ? 8 : 5;
  for (let i = 0; i < nWater; i++) A.water.push({ n: el("circle", { r: 1.9, fill: C("--sweat"), "pointer-events": "none" }, g2), x: 388 + rnd() * 190, u: rnd() });
  label(L, 586, 50, "Stratum corneum", 560, 58, "end"); label(L, 586, 112, "Granular layer", 566, 120, "end");
  label(L, 586, 140, "Spinous layer", 566, 150, "end"); label(L, 394, 228, "Basal layer", 400, 212);
  label(L, 586, 228, "Merkel cell", 552, 210, "end"); label(L, 500, 186, "Langerhans", 492, 170);
  label(L, 448, 190, "Melanocyte", 436, 200, "start");

  /* --- 3 · a sweat gland and an arteriole --- */
  const cl3 = el("clipPath", { id: "sClip3" }, g); el("rect", { x: 382, y: 270, width: 202, height: 186, rx: 6 }, cl3);
  const g3 = el("g", { "clip-path": "url(#sClip3)" }, g);
  A.tint.push(el("rect", { "data-part": "reticular", x: 382, y: 270, width: 202, height: 186, fill: C("--derm") }, g3));
  el("rect", { "data-part": "spinosum", x: 382, y: 270, width: 110, height: 14, fill: C("--epi") }, g3);
  const coil = el("g", { "data-part": "eccrine" }, g3);
  el("path", { d: "M432 410 c-24 -4 -28 -26 -6 -28 c22 -2 30 20 8 24 c-22 4 -34 -14 -16 -24 c18 -10 36 4 26 18 c-8 10 -28 10 -34 0", fill: "none", stroke: C("--sweat-g"), "stroke-width": 11, "stroke-linecap": "round" }, coil);
  el("path", { d: "M432 410 c-24 -4 -28 -26 -6 -28 c22 -2 30 20 8 24 c-22 4 -34 -14 -16 -24 c18 -10 36 4 26 18 c-8 10 -28 10 -34 0", fill: "none", stroke: C("--sweat"), "stroke-width": 3, "stroke-linecap": "round", opacity: .6, "pointer-events": "none" }, coil);
  const duct3 = [[428, 384], [432, 350], [426, 320], [434, 296], [430, 270]];
  el("path", { "data-part": "sweatduct", d: pathOf(duct3), fill: "none", stroke: C("--sweat-g"), "stroke-width": 5, "stroke-linejoin": "round" }, g3);
  A.duct3 = flow(g3, duct3, 6, C("--sweat"), 2.2);
  A.bead2 = el("path", { d: "", fill: C("--sweat"), opacity: .9, "pointer-events": "none" }, g);
  const sy3 = [[584, 440], [500, 430], [452, 414]];
  el("path", { "data-part": "symp", d: pathOf(sy3), fill: "none", stroke: C("--symp"), "stroke-width": 2, "stroke-dasharray": "5 3" }, g3);
  A.symp3 = flow(g3, sy3, 5, C("--symp"), 2.6);
  A.ach = el("g", { "pointer-events": "none" }, g3);
  for (let i = 0; i < 6; i++) el("circle", { cx: 444 + (i % 3) * 5, cy: 404 + Math.floor(i / 3) * 6, r: 1.5, fill: C("--symp") }, A.ach);
  /* the arteriole, in cross-section: its lumen widens with skin blood flow (flow ∝ r⁴, so 16× flow is only 2× the radius) */
  el("circle", { "data-part": "arteriole", cx: 540, cy: 330, r: 30, fill: C("--smooth"), stroke: C("--line-strong"), "stroke-width": .8 }, g3);
  A.lumen = el("circle", { "data-part": "arteriole", cx: 540, cy: 330, r: 10, fill: C("--blood") }, g3);
  A.flowT = el("text", { x: 540, y: 376, class: "p-num", "text-anchor": "middle" }, L);
  const cap3 = [[382, 432], [460, 436], [520, 428], [584, 432]];
  el("path", { "data-part": "capillary", d: pathOf(cap3), fill: "none", stroke: C("--cap"), "stroke-width": 6, "stroke-linecap": "round" }, g3);
  A.cap3 = flow(g3, cap3, 9, C("--rbc"), 2.4);
  A.flows.push(A.cap3);
  label(L, 450, 292, "Sweat duct", 434, 300); label(L, 392, 372, "Secretory coil", 410, 392);
  label(L, 584, 292, "Arteriole", 560, 306, "end"); label(L, 584, 452, "Capillary", 560, 436, "end");
  label(L, 586, 412, "Sympathetic fibre (ACh)", 520, 428, "end");
  O.bindParts(sFig);
}
let clockT = 0, beadV = 0, beadV2 = 0, dripY = -1;
function animateSkin(dt){
  const N = skinNow(), st = O.state();
  const sbf = N.sbf, sw = N.sw;
  /* blood: faster and redder with more skin flow, pale when the vessels clamp down */
  const fr = clamp(sbf / 1.2, .05, 3);
  A.flows.forEach(F => { F.rate = .06 + .14 * fr; F.on = clamp(.25 + .5 * fr, .2, 1); });
  if (A.avaFlow){ const open = clamp((sbf - .3) / 1.5) + (st.phase === "sleep" && !thermoChanged() ? .5 : 0); A.avaFlow.on = clamp(open, .05, 1); A.avaFlow.rate = .1 + .5 * clamp(open); }
  A.flows.forEach(F => runFlow(F, dt));
  const flush = clamp((sbf - .3) / 2.5), pale = clamp((.2 - sbf) / .18);
  const base = hexOf("--derm"), base2 = hexOf("--derm-2"), red = hexOf("--flush"), wh = hexOf("--pale");
  A.tint.forEach((n, i) => setA(n, "fill", mixHex(mixHex(i === 1 ? base2 : base, red, flush * .55), wh, pale * .5)));
  /* sweat: up the duct, a bead at the pore that grows and drips */
  const swr = clamp(sw / 1.5);
  [A.duct, A.duct3].forEach(F => { if (!F) return; F.rate = .05 + .5 * swr; F.on = swr > .01 ? clamp(.3 + swr) : 0; runFlow(F, dt); });
  beadV = swr > .01 ? beadV + dt * (.5 + 2.5 * swr) : Math.max(0, beadV - dt * .3);
  if (beadV > 4.5){ beadV = 1; dripY = 0; }
  const bead = (n, x, y, r) => setA(n, "d", r > .3 ? `M${x} ${y} c${-r * 1.4} 0 ${-r * 1.6} ${-r * 2} 0 ${-r * 2.4} c${r * 1.6} ${r * .4} ${r * 1.4} ${r * 2.4} 0 ${r * 2.4} z` : "");
  bead(A.bead, 250, SURF, beadV); bead(A.bead2, 430, 270, beadV * 1.2);
  if (dripY >= 0){ dripY += dt * 40; setA(A.drip, "cx", "262"); setA(A.drip, "cy", (SURF - 4 + dripY * .2).toFixed(1)); setA(A.drip, "r", dripY < 30 ? "1.6" : "0"); if (dripY > 30) dripY = -1; }
  /* the sympathetic fibre fires when sweating (acetylcholine onto the gland) */
  [A.symp, A.symp3].forEach(F => { if (!F) return; F.rate = .3 + 1.2 * swr; F.on = swr > .01 ? 1 : 0; runFlow(F, dt); });
  if (A.ach) setA(A.ach, "opacity", swr > .01 ? (.4 + .6 * Math.abs(Math.sin(clockT * 6))).toFixed(2) : "0");
  /* goosebumps: the arrector pili pulls the hair upright when cold or shivering */
  const gb = clamp(Math.max(N.shiv / 120, (30 - N.tsk) / 4, 0));
  const ang = lerp(-2.35, -1.8, gb), len = 34;      /* lying along the skin, or standing up */
  setA(A.hair, "d", `M118 ${SURF} l${(Math.cos(ang) * len).toFixed(1)} ${(Math.sin(ang) * len).toFixed(1)}`);
  setA(A.arrector, "d", gb > .1 ? `M140 188 C156 170 172 150 ${(198 - 10 * gb).toFixed(1)} ${(116 + 4 * gb).toFixed(1)}` : "M140 188 C160 168 184 140 204 116");
  setA(A.arrector, "stroke-width", (4 + 2.5 * gb).toFixed(1));
  /* the arteriole's lumen */
  if (A.lumen){ const r = 7 + 14 * Math.pow(clamp(sbf / 7, .003, 1), .25); setA(A.lumen, "r", r.toFixed(1)); A.flowT.textContent = `${f2(sbf)} L/min`; }
  /* the stratum corneum sheds, and water diffuses out through it (more through a leaky barrier) */
  A.flakes.forEach(f => { f.u = (f.u + dt * .012) % 1; const y = 38 - f.u * 30; setA(f.n, "x", (f.x + 8 * f.u).toFixed(1)); setA(f.n, "y", y.toFixed(1)); setA(f.n, "opacity", (1 - f.u).toFixed(2)); });
  const wr = TEWL[P.barrier] / 6;
  A.water.forEach(w => { w.u = (w.u + dt * .05 * wr) % 1; setA(w.n, "cx", w.x.toFixed(1)); setA(w.n, "cy", (140 - w.u * 120).toFixed(1)); setA(w.n, "opacity", (w.u < .85 ? .8 : 0).toString()); });
  clockT += dt;
}
