// The deep dive's 2D figures of the muscle and of contraction, copied line for line from organs/muscles.html.
const $$=s=>[...document.querySelectorAll(s)];
const C=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const Sim={};
/* copy */
function label(L, x, y, s, ax, ay, anchor = "start", cls = "p-label halo"){
  if (ax !== undefined) el("path", { d: `M${ax} ${ay} L${x + (anchor === "start" ? -3 : anchor === "end" ? 3 : 0)} ${y - 4}`, class: "p-lead" }, L);
  const t = el("text", { x, y, class: cls, "text-anchor": anchor }, L); t.textContent = s; return t;
}
const setA = (n, k, v) => { if (n.__a === undefined) n.__a = {}; if (n.__a[k] !== v){ n.setAttribute(k, v); n.__a[k] = v; } };
const mFig = $("#musFig");
let A = {};
function buildMus(){
  mFig.innerHTML = "";
  mFig.classList.toggle("hide-labels", !V.labels);
  const Cc = Sim.C, thick = Math.sqrt(Cc.mass), g = el("g", {}, mFig), L = el("g", {}, mFig);
  A = { thick, rbc: [], gly: [], belly: null };
  const panelBox = (x, y, w, h, s) => { el("rect", { x, y, width: w, height: h, rx: 12, fill: "none", stroke: C("--line"), "stroke-width": 1 }, g); const t = el("text", { x: x + 10, y: y + 17, class: "p-label in" }, L); t.textContent = s; };
  panelBox(6, 6, 288, 222, "1 · A muscle"); panelBox(306, 6, 288, 222, "2 · A fascicle");
  panelBox(6, 240, 288, 224, "3 · One muscle fibre"); panelBox(306, 240, 288, 224, "4 · One sarcomere");
  /* zoom connectors */
  const zl = d => el("path", { d, fill: "none", stroke: C("--line-strong"), "stroke-width": 1, "stroke-dasharray": "3 3" }, g);
  zl("M206 92 L306 40"); zl("M206 132 L306 222"); zl("M470 128 L294 262"); zl("M470 142 L294 458"); zl("M150 330 L306 300"); zl("M150 342 L306 420");

  /* --- 1 · the muscle between its tendons --- */
  const cy = 120, hh = 44 * thick;
  el("rect", { x: 14, y: cy - 18, width: 16, height: 36, rx: 6, fill: C("--surface-2"), stroke: C("--line-strong") }, g);       /* bone stubs */
  el("rect", { x: 270, y: cy - 18, width: 16, height: 36, rx: 6, fill: C("--surface-2"), stroke: C("--line-strong") }, g);
  el("path", { "data-part": "tendon", d: `M28 ${cy - 7} L66 ${cy - 9} L66 ${cy + 9} L28 ${cy + 7} Z M234 ${cy - 9} L272 ${cy - 7} L272 ${cy + 7} L234 ${cy + 9} Z`, fill: C("--tendon"), stroke: C("--tendon-line"), "stroke-width": 1.2 }, g);
  A.belly = el("path", { "data-part": "muscle", fill: C("--mus"), stroke: C("--mus-line"), "stroke-width": 1.4 }, g);
  A.epi = el("path", { "data-part": "epimysium", fill: "none", stroke: C("--sheath"), "stroke-width": 3, opacity: .9 }, g);
  A.bellyStripes = el("g", { "pointer-events": "none" }, g);
  for (let k = -2; k <= 2; k++) el("path", { d: "", stroke: C("--mus-2"), "stroke-width": 1, fill: "none", opacity: .7 }, A.bellyStripes);
  /* the cut face: fascicles inside their perimysium */
  A.cut = el("g", { "data-part": "fascicle" }, g);
  const cutRx = 16 * thick, cutRy = hh * .92;
  el("ellipse", { cx: 196, cy, rx: cutRx, ry: cutRy, fill: C("--fasc"), stroke: C("--sheath"), "stroke-width": 2.5 }, A.cut);
  const rf = seeded(11);
  for (let k = 0; k < 16; k++){ const a = rf() * 6.28, r = Math.sqrt(rf()) * .78; el("circle", { cx: 196 + Math.cos(a) * r * cutRx, cy: cy + Math.sin(a) * r * cutRy, r: 4.2 * thick, fill: C("--mus"), stroke: C("--sheath"), "stroke-width": 1 }, A.cut); }
  el("ellipse", { "data-part": "perimysium", cx: 196, cy, rx: cutRx * .55, ry: cutRy * .5, fill: "none", stroke: C("--sheath"), "stroke-width": 1.4, opacity: .9 }, g);
  /* muscle spindle, tendon organ, motor nerve */
  el("path", { "data-part": "spindle", d: `M92 ${cy - 10} C104 ${cy - 17} 132 ${cy - 17} 144 ${cy - 10} C132 ${cy - 3} 104 ${cy - 3} 92 ${cy - 10} Z`, fill: C("--mus-pale"), stroke: C("--nerve"), "stroke-width": 1.4 }, g);
  el("path", { d: `M118 ${cy - 10} C118 ${cy - 40} 110 ${cy - 62} 100 ${cy - 84}`, fill: "none", stroke: C("--nerve"), "stroke-width": 1.4, "stroke-dasharray": "3 2", "pointer-events": "none" }, g);
  el("path", { "data-part": "gto", d: `M232 ${cy - 6} q4 -4 8 0 q4 4 8 0`, fill: "none", stroke: C("--nerve"), "stroke-width": 2.4, "stroke-linecap": "round" }, g);
  el("path", { "data-part": "motornerve", d: `M150 ${cy - 90} C148 ${cy - 70} 150 ${cy - 55} 150 ${cy - hh + 4} M150 ${cy - hh + 6} l-14 14 M150 ${cy - hh + 6} l14 12`, fill: "none", stroke: C("--nerve"), "stroke-width": 2.2, "stroke-linecap": "round" }, g);
  A.nerveDots = Array.from({ length: 4 }, () => el("circle", { r: 2.6, fill: C("--nerve"), opacity: 0, "pointer-events": "none" }, g));
  label(L, 24, 190, "Tendon", 40, 128); label(L, 88, 58, "Belly", 100, cy - 20); label(L, 64, 40, "Spindle", 104, cy - 16);
  label(L, 158, 34, "Motor nerve", 150, 40); label(L, 226, 190, "Tendon organ", 238, cy);
  label(L, 214, 72, "Fascicles", 200, cy - cutRy * .5); label(L, 150, 214, "Epimysium", 150, cy + hh - 2);

  /* --- 2 · a fascicle: fibres with capillaries between them --- */
  const fx0 = 322, fx1 = 584, fy = [60, 92, 124, 156, 188].map(y => 0.5 * (y - 124) * thick + 124);
  el("rect", { "data-part": "perimysium", x: fx0 - 6, y: fy[0] - 22 * thick, width: fx1 - fx0 + 12, height: fy[4] - fy[0] + 44 * thick, rx: 18, fill: C("--sheath"), opacity: .55, stroke: C("--tendon-line"), "stroke-width": 1 }, g);
  fy.forEach((y, k) => {
    const r = 13 * thick;
    el("rect", { "data-part": "fibre", x: fx0, y: y - r, width: fx1 - fx0, height: 2 * r, rx: r, fill: C(k % 2 ? "--mus" : "--fasc"), stroke: C("--mus-line"), "stroke-width": .8 }, g);
    for (let x = fx0 + 6; x < fx1 - 4; x += 5) el("line", { x1: x, y1: y - r + 3, x2: x, y2: y + r - 3, stroke: C("--mus-line"), "stroke-width": .5, opacity: .35, "pointer-events": "none" }, g);
    el("rect", { "data-part": "endomysium", x: fx0, y: y - r, width: fx1 - fx0, height: 2 * r, rx: r, fill: "none", stroke: C("--sheath"), "stroke-width": 1.6 }, g);
  });
  const capN = Math.round(4 * Cc.capil);
  for (let k = 0; k < capN; k++){
    const y = (fy[k % 4] + fy[k % 4 + 1]) / 2 + (k >= 4 ? 4 : 0), d = `M${fx0} ${y} C${fx0 + 70} ${y - 5} ${fx0 + 150} ${y + 5} ${fx1} ${y}`;
    el("path", { "data-part": "capillary", d, fill: "none", stroke: C("--cap"), "stroke-width": 2.2, opacity: .85 }, g);
    for (let j = 0; j < 4; j++){ const c = el("circle", { r: 2, fill: C("--cap"), stroke: C("--surface"), "stroke-width": .6, "pointer-events": "none" }, g); c.__y = y; c.__u = j / 4 + k * .13; A.rbc.push(c); }
  }
  label(L, 324, 222, "Muscle fibres (cells)", 380, fy[4] + 8); label(L, 470, 32, "Capillaries", 470, (fy[0] + fy[1]) / 2); label(L, 520, 222, "Endomysium", 540, fy[4] + 12 * thick);

  /* --- 3 · one fibre --- */
  const ry = 52 * thick, cx3 = 150, cy3 = 352;
  el("rect", { "data-part": "fibre", x: 26, y: cy3 - ry, width: 240, height: 2 * ry, rx: 10, fill: C("--mus"), stroke: C("--mus-line"), "stroke-width": 1 }, g);
  /* striations: A bands dark, with triads (T-tubule between two SR cisternae) at each A–I junction */
  for (let x = 34; x < 262; x += 20){
    el("rect", { "data-part": "aband", x, y: cy3 - ry + 2, width: 10, height: 2 * ry - 4, fill: C("--mus-2"), opacity: .55 }, g);
    el("line", { "data-part": "ttubule", x1: x - .5, y1: cy3 - ry, x2: x - .5, y2: cy3 + ry, stroke: C("--tt"), "stroke-width": 1.6 }, g);
    el("line", { "data-part": "sr", x1: x - 3, y1: cy3 - ry + 4, x2: x - 3, y2: cy3 + ry - 4, stroke: C("--sr-line"), "stroke-width": 1.2, "stroke-dasharray": "4 2" }, g);
  }
  /* myofibrils (darker rows), mitochondria between them, glycogen granules */
  for (let k = 1; k < 6; k++){ const y = cy3 - ry + k * 2 * ry / 6; el("line", { "data-part": "myofibril", x1: 28, y1: y, x2: 264, y2: y, stroke: C("--mus-line"), "stroke-width": 3.2, opacity: .45 }, g); }
  const rm = seeded(5), nMito = Math.round(14 * Cc.mito);
  for (let k = 0; k < nMito; k++){ const y = cy3 - ry + (1 + Math.floor(rm() * 5)) * 2 * ry / 6 + ry / 6; el("rect", { "data-part": "mito", x: 32 + rm() * 220, y: y - 3, width: 11, height: 6, rx: 3, fill: C("--mito"), stroke: C("--mus-line"), "stroke-width": .5 }, g); }
  for (let k = 0; k < 40; k++){ const c = el("circle", { "data-part": "glycogen", cx: 32 + rm() * 228, cy: cy3 - ry + 6 + rm() * (2 * ry - 12), r: 1.7, fill: C("--gly") }, g); A.gly.push(c); }
  /* nuclei just under the sarcolemma, a satellite cell outside it */
  [[60, -1], [130, 1], [205, -1], [245, 1]].forEach(([x, s]) => el("ellipse", { "data-part": "nuclei", cx: x, cy: cy3 + s * (ry - 7), rx: 12, ry: 4, fill: C("--nuc") }, g));
  el("ellipse", { "data-part": "satellite", cx: 100, cy: cy3 - ry - 5, rx: 13, ry: 5, fill: C("--nuc"), stroke: C("--surface"), "stroke-width": 1.2, opacity: .85 }, g);
  el("rect", { "data-part": "sarcolemma", x: 26, y: cy3 - ry, width: 240, height: 2 * ry, rx: 10, fill: "none", stroke: C("--ink"), "stroke-width": 1.2 }, g);
  label(L, 18, 280, "Satellite cell", 100, cy3 - ry - 8); label(L, 150, 274, "Sarcolemma", 170, cy3 - ry); label(L, 20, 455, "Nuclei", 60, cy3 + ry - 8);
  label(L, 92, 455, "T-tubule + SR", 114, cy3 + ry - 2); label(L, 194, 455, "Mitochondria", 200, cy3 + ry - 14);

  /* --- 4 · one sarcomere, to scale --- */
  A.sarc = el("g", {}, g);
  A.sarcLabels = el("g", {}, L);
  drawSarc(slOf(activation().act));
  O.bindParts(mFig);
}
/* the sarcomere (redrawn as it shortens): 60 px per µm */
const PX = 60, SCX = 450, SCY = 360, THIN = 1.32, THICK = 1.6, BARE = .16;
function drawSarc(sl){
  if (!A.sarc) return;
  const g = A.sarc, L = A.sarcLabels; g.innerHTML = ""; L.innerHTML = "";
  const half = sl / 2 * PX, zl = SCX - half, zr = SCX + half, top = SCY - 72, bot = SCY + 72, rows = [-48, -16, 16, 48];
  /* bands */
  const aL = SCX - THICK / 2 * PX, aR = SCX + THICK / 2 * PX;
  el("rect", { "data-part": "aband", x: aL, y: top, width: aR - aL, height: bot - top, fill: C("--myosin"), opacity: .1 }, g);
  el("rect", { "data-part": "iband", x: zl, y: top, width: aL - zl, height: bot - top, fill: C("--actin"), opacity: .08 }, g);
  el("rect", { "data-part": "iband", x: aR, y: top, width: zr - aR, height: bot - top, fill: C("--actin"), opacity: .08 }, g);
  const hzL = Math.max(aL, zl + THIN * PX), hzR = Math.min(aR, zr - THIN * PX);
  if (hzR > hzL) el("rect", { "data-part": "hzone", x: hzL, y: top, width: hzR - hzL, height: bot - top, fill: C("--surface"), opacity: .55 }, g);
  /* titin from each Z-line to the M-line */
  rows.forEach(y => {
    el("path", { "data-part": "titin", d: `M${zl} ${y + SCY + 8} q${(aL - zl) / 4} -6 ${(aL - zl) / 2} 0 t${(aL - zl) / 2} 0 L${SCX} ${y + SCY + 8}`, fill: "none", stroke: C("--titin"), "stroke-width": 1.2 }, g);
    el("path", { "data-part": "titin", d: `M${zr} ${y + SCY + 8} q${-(zr - aR) / 4} -6 ${-(zr - aR) / 2} 0 t${-(zr - aR) / 2} 0 L${SCX} ${y + SCY + 8}`, fill: "none", stroke: C("--titin"), "stroke-width": 1.2 }, g);
  });
  /* thick filaments with heads, thin filaments from each Z */
  rows.forEach(y => {
    const yy = SCY + y;
    el("line", { "data-part": "myosin", x1: aL, y1: yy, x2: aR, y2: yy, stroke: C("--myosin"), "stroke-width": 5, "stroke-linecap": "round" }, g);
    for (let x = aL + 6; x < aR - 4; x += 9){ if (Math.abs(x - SCX) < BARE / 2 * PX) continue; const s = x < SCX ? -1 : 1; el("path", { d: `M${x} ${yy - 2} l${s * 4} -6 M${x} ${yy + 2} l${s * 4} 6`, stroke: C("--myosin"), "stroke-width": 1.6, "pointer-events": "none" }, g); }
    [yy - 14, yy + 14].forEach(ty => {
      el("line", { "data-part": "actin", x1: zl, y1: ty, x2: zl + THIN * PX, y2: ty, stroke: C("--actin"), "stroke-width": 2.6, "stroke-linecap": "round" }, g);
      el("line", { "data-part": "actin", x1: zr, y1: ty, x2: zr - THIN * PX, y2: ty, stroke: C("--actin"), "stroke-width": 2.6, "stroke-linecap": "round" }, g);
    });
  });
  el("line", { "data-part": "mline", x1: SCX, y1: top + 4, x2: SCX, y2: bot - 4, stroke: C("--myosin"), "stroke-width": 2.4, "stroke-dasharray": "2 2" }, g);
  [zl, zr].forEach(x => el("path", { "data-part": "zline", d: `M${x} ${top} l-5 9 l10 9 l-10 9 l10 9 l-10 9 l10 9 l-10 9 l10 9 l-10 9 l10 9 l-10 9 l10 9 l-10 9 l10 9 l-10 9 l5 9`, fill: "none", stroke: C("--zline"), "stroke-width": 2.6, "stroke-linejoin": "round" }, g));
  /* labels */
  const yl = top - 6;
  label(L, zl, yl, "Z", undefined, undefined, "middle", "p-label in halo"); label(L, zr, yl, "Z", undefined, undefined, "middle", "p-label in halo");
  label(L, SCX, yl, "M", undefined, undefined, "middle", "p-label in halo");
  label(L, (zl + aL) / 2, bot + 14, "I", undefined, undefined, "middle", "p-label halo"); label(L, (aR + zr) / 2, bot + 14, "I", undefined, undefined, "middle", "p-label halo");
  label(L, SCX - 26, bot + 14, "A band", undefined, undefined, "middle", "p-label halo");
  if (hzR - hzL > 14) label(L, SCX + 18, bot + 14, "H", undefined, undefined, "middle", "p-label halo");
  const t = el("text", { x: SCX, y: bot + 32, class: "p-num", "text-anchor": "middle" }, L); t.textContent = `${f2(sl)} µm`;
  label(L, 318, 456, "Actin", zl + 10, SCY + 34); label(L, 548, 456, "Myosin", aR - 10, SCY + 50, "end"); label(L, 560, 268, "Titin", zr - 14, SCY - 40, "end");
}
let lastSL = 0, nerveU = 0;
function animateMus(dt){
  if (!A.belly) return;
  const { act, locked } = activation(), sl = locked ? 2.35 : slOf(act), thick = A.thick, cy = 120;
  const short = (2.85 - sl) / .55, hh = 44 * thick * (1 + .16 * short), x0 = 66 + 10 * short, x1 = 234 - 10 * short;
  const d = `M${x0} ${cy - 9} C${x0 + 30} ${cy - hh} ${x1 - 30} ${cy - hh} ${x1} ${cy - 9} L${x1} ${cy + 9} C${x1 - 30} ${cy + hh} ${x0 + 30} ${cy + hh} ${x0} ${cy + 9} Z`;
  setA(A.belly, "d", d); setA(A.epi, "d", d);
  [...A.bellyStripes.children].forEach((p, k) => { const y = cy + k * 14 - 28; setA(p, "d", `M${x0 + 8} ${cy + (y - cy) * .2} C${x0 + 40} ${y} ${x1 - 40} ${y} ${x1 - 8} ${cy + (y - cy) * .2}`); });
  if (Math.abs(sl - lastSL) > .005){ drawSarc(sl); lastSL = sl; O.bindParts(A.sarc); }
  /* impulses down the motor nerve, as often as the muscle is driven */
  nerveU += dt * (act > .03 ? 1.2 + 3 * act : 0);
  A.nerveDots.forEach((c, k) => { const u = (nerveU + k / 4) % 1, on = act > .03; setA(c, "opacity", on ? .9 : 0); setA(c, "cx", f1(150)); setA(c, "cy", f1(cy - 90 + u * (90 - 44 * thick + 4))); });
  /* blood in the capillaries, faster with more flow */
  const day = Sim.day || { flow: 1 }, sp = .05 + .03 * day.flow;
  A.rbc.forEach(c => { c.__u = (c.__u + dt * sp) % 1; const x = 322 + c.__u * 262; setA(c, "cx", f1(x)); setA(c, "cy", f1(c.__y + 5 * Math.sin(c.__u * 6.28 - 1.6) * (c.__u < .5 ? -1 : 1) * .2)); });
  /* glycogen granules: as many as there is glycogen */
  const share = clamp((day.gly || 420) / (GLY_PER_KG * MUSCLE_KG * 1.6));
  const n = Math.round(A.gly.length * clamp(share * 1.6));
  A.gly.forEach((c, k) => setA(c, "opacity", k < n ? .9 : 0));
}
const eFig = $("#ecFig");
let E = {};
const HEADS = 8, HX0 = 150, HDX = 46, AY = 318, MY = 392, STROKE = 14;
function buildEc(){
  eFig.innerHTML = "";
  eFig.classList.toggle("hide-labels", !V.labels);
  const g = el("g", {}, eFig), L = el("g", {}, eFig);
  E = { heads: [], ca: [], atp: [], tn: [], off: 0 };
  /* sarcolemma and a T-tubule dipping into the fibre */
  el("rect", { x: 0, y: 0, width: 560, height: 30, fill: C("--bg"), opacity: .6 }, g);
  el("path", { "data-part": "sarcolemma", d: "M0 30 L118 30 L118 220 L134 220 L134 30 L560 30", fill: "none", stroke: C("--ink"), "stroke-width": 2 }, g);
  el("rect", { "data-part": "ttubule", x: 118, y: 30, width: 16, height: 190, fill: C("--tt"), opacity: .35 }, g);
  E.ap = el("rect", { x: 0, y: 26, width: 30, height: 8, rx: 4, fill: C("--nerve"), opacity: 0, "pointer-events": "none" }, g);
  E.apT = el("rect", { x: 118, y: 30, width: 16, height: 26, rx: 4, fill: C("--nerve"), opacity: 0, "pointer-events": "none" }, g);
  /* SR cisternae either side, the longitudinal SR running right */
  el("path", { "data-part": "sr", d: "M30 90 C30 70 60 66 100 72 C112 74 114 90 114 120 C114 170 112 196 100 200 C60 206 30 196 30 176 Z", fill: C("--sr"), stroke: C("--sr-line"), "stroke-width": 1.4 }, g);
  el("path", { "data-part": "sr", d: "M138 120 C138 90 140 74 152 72 C190 66 230 70 250 82 L540 82 L540 108 L250 108 C232 120 226 190 214 198 C190 206 152 200 146 196 C140 190 138 170 138 120 Z", fill: C("--sr"), stroke: C("--sr-line"), "stroke-width": 1.4 }, g);
  /* DHPR on the T-tubule facing RyR1 on the SR (every other one coupled) */
  for (let k = 0; k < 5; k++){
    const y = 96 + k * 22;
    el("rect", { "data-part": "dhpr", x: 115, y: y - 4, width: 6, height: 8, rx: 1.5, fill: C("--tn") }, g);
    el("rect", { "data-part": "dhpr", x: 131, y: y - 4, width: 6, height: 8, rx: 1.5, fill: C("--tn") }, g);
    el("rect", { "data-part": "ryr1", x: 106, y: y - 5, width: 8, height: 10, rx: 2, fill: C("--zline") }, g);
    el("rect", { "data-part": "ryr1", x: 138, y: y - 5, width: 8, height: 10, rx: 2, fill: C("--zline") }, g);
  }
  /* SERCA pumps along the longitudinal SR */
  E.serca = [];
  for (let k = 0; k < 6; k++){ const x = 276 + k * 44; const s = el("circle", { "data-part": "serca", cx: x, cy: 108, r: 6, fill: C("--atp"), stroke: C("--surface"), "stroke-width": 1 }, g); E.serca.push(s); }
  /* Ca²⁺ ions: inside the SR when stored, in the cytosol when released */
  const rc = seeded(3);
  for (let k = 0; k < 34; k++){
    const c = el("circle", { r: 2.6, fill: C("--ca"), "pointer-events": "none" }, g);
    c.__home = [k % 2 ? 40 + rc() * 66 : 150 + rc() * 380, k % 2 ? 84 + rc() * 106 : (rc() < .5 ? 88 + rc() * 14 : 120 + rc() * 70)];
    if (!(k % 2) && c.__home[0] > 240) c.__home[1] = 87 + rc() * 17;
    c.__out = [150 + rc() * 390, 140 + rc() * 150]; c.__u = 0; c.__j = rc();
    E.ca.push(c);
  }
  label(L, 6, 20, "Action potential →", undefined, undefined, "start", "p-label in");
  label(L, 140, 242, "T-tubule", 126, 214); label(L, 20, 228, "SR (calcium store)", 60, 198);
  label(L, 280, 70, "SERCA pumps (use ATP)", 300, 100); label(L, 150, 58, "DHPR → RyR1", 128, 96);
  /* the thin filament: actin beads, tropomyosin, troponin */
  E.thin = el("g", {}, g);
  for (let k = 0; k < 44; k++){ const x = 20 + k * 12; el("circle", { "data-part": "actin", cx: x, cy: AY + (k % 2 ? 4 : -4), r: 6.2, fill: C("--actin"), stroke: C("--surface"), "stroke-width": .8 }, E.thin); }
  E.tm = el("path", { "data-part": "tropomyosin", d: "", fill: "none", stroke: C("--tm"), "stroke-width": 3.2, "stroke-linecap": "round" }, E.thin);
  for (let k = 0; k < 12; k++){ const t = el("circle", { "data-part": "troponin", cx: 34 + k * 46, cy: AY - 9, r: 4.4, fill: C("--tn"), stroke: C("--surface"), "stroke-width": .8 }, E.thin); E.tn.push(t); }
  /* the thick filament with eight heads */
  el("rect", { "data-part": "myosin", x: 90, y: MY - 7, width: 460, height: 14, rx: 7, fill: C("--myosin"), opacity: .85 }, g);
  const rh = seeded(17);
  for (let k = 0; k < HEADS; k++){
    const x = HX0 + k * HDX, hg = el("g", { "data-part": "crossbridge" }, g);
    const arm = el("path", { d: "", fill: "none", stroke: C("--myosin"), "stroke-width": 4, "stroke-linecap": "round" }, hg);
    const head = el("ellipse", { rx: 9, ry: 6, fill: C("--myosin"), stroke: C("--surface"), "stroke-width": 1.2 }, hg);
    const nuc = el("circle", { r: 3.4, fill: C("--atp"), stroke: C("--surface"), "stroke-width": .8, "pointer-events": "none" }, hg);
    E.heads.push({ x, arm, head, nuc, st: "D", t: rh() });
  }
  label(L, 6, AY - 22, "Thin filament", undefined, undefined, "start", "p-label in");
  label(L, 6, MY + 26, "Thick filament (myosin)", undefined, undefined, "start", "p-label in");
  E.state = ecInit(Sim.K); E.state.t = 0; E.nextSpike = 0; E.trace = [];
  O.bindParts(eFig);
}
const HEAD_ANGLE = { D: 0, A1: 0, A2: 1, R: 1 };
let ecFigT = 0;
function animateEc(dt){
  if (!E.state) return;
  /* physiological time runs 20× slower than the figure's */
  const K = Sim.K, s = E.state, tp = dt / SLOW, steps = Math.max(1, Math.ceil(tp / .0005)), h = tp / steps;
  const period = V.stim === "tetanus" ? .02 : V.stim === "twitch" ? .2 : Infinity;
  let spiked = false;
  for (let i = 0; i < steps; i++){
    s.t += h; let sp = false;
    if (s.t >= E.nextSpike && Number.isFinite(period)){ sp = true; spiked = true; E.nextSpike = s.t + period; }
    if (!Number.isFinite(period)) E.nextSpike = s.t;
    ecStep(s, K, h, sp);
  }
  ecFigT += dt;
  if (spiked) E.apAt = ecFigT;
  /* the action potential running along the membrane and into the T-tubule */
  const ap = E.apAt !== undefined ? (ecFigT - E.apAt) / .3 : 9;
  setA(E.ap, "opacity", ap < 1 ? .9 : 0); setA(E.ap, "x", f1(ap * 118 - 15));
  setA(E.apT, "opacity", ap >= .6 && ap < 1.3 ? .9 : 0); setA(E.apT, "y", f1(30 + clamp((ap - .6) / .7) * 160));
  /* Ca²⁺ dots: share outside the SR follows the cytosolic Ca²⁺ */
  const out = clamp(s.ca / 1.6);
  E.ca.forEach((c, k) => {
    const want = k / E.ca.length < out ? 1 : 0;
    c.__u += (want - c.__u) * Math.min(1, dt * (want ? 6 : 2.5));
    const wob = Math.sin(ecFigT * 2 + c.__j * 6) * 3;
    setA(c, "cx", f1(lerp(c.__home[0], c.__out[0], c.__u) + wob)); setA(c, "cy", f1(lerp(c.__home[1], c.__out[1], c.__u)));
  });
  E.serca.forEach((p, k) => setA(p, "opacity", f2(.35 + .65 * clamp(Sim.K.serca / SERCA_V) * clamp(s.ca / .4 + .2))));
  /* tropomyosin rolls off the binding sites as troponin binds Ca²⁺ */
  const th = s.th, ty = AY - 1 - 7 * th;
  let dpath = `M14 ${ty}`; for (let x = 14; x <= 546; x += 12) dpath += ` L${x} ${f1(ty + Math.sin(x / 19) * 2)}`;
  setA(E.tm, "d", dpath);
  E.tn.forEach((t, k) => setA(t, "fill", th > .2 + .05 * (k % 4) ? C("--ca") : C("--tn")));
  /* each head runs the same kinetic scheme stochastically, in figure time */
  const rate = (st) => st === "D" ? K.f1 * th : st === "A1" ? K.k2 + K.g1 : st === "A2" ? K.k3 : K.k4 * K.atpF;
  let strokes = 0;
  E.heads.forEach(hd => {
    const r = rate(hd.st) / SLOW;
    if (Math.random() < 1 - Math.exp(-r * dt)){
      if (hd.st === "D") hd.st = "A1";
      else if (hd.st === "A1") hd.st = Math.random() < K.k2 / (K.k2 + K.g1) ? "A2" : "D";
      else if (hd.st === "A2"){ hd.st = "R"; }
      else hd.st = "D";
      if (hd.st === "A2") strokes++;
    }
  });
  /* the thin filament slides when heads stroke, and creeps back when they let go */
  const bound = E.heads.filter(hd => hd.st !== "D").length;
  E.off = Math.max(-60, Math.min(0, E.off - strokes * 4 + (bound === 0 ? dt * 25 : 0)));
  setA(E.thin, "transform", `translate(${f1(E.off)} 0)`);
  E.heads.forEach(hd => {
    const a = HEAD_ANGLE[hd.st], att = hd.st !== "D", bx = hd.x, by = MY - 7;
    const hx = bx + (att ? -STROKE * a : 6), hy = att ? AY + 10 : AY + 32;
    setA(hd.arm, "d", `M${bx} ${by} Q${f1(bx + 4)} ${f1(by - 14)} ${f1(hx)} ${f1(hy + 4)}`);
    setA(hd.head, "cx", f1(hx)); setA(hd.head, "cy", f1(hy)); setA(hd.head, "transform", `rotate(${att ? -40 * a : 20} ${f1(hx)} ${f1(hy)})`);
    setA(hd.nuc, "cx", f1(hx + 4)); setA(hd.nuc, "cy", f1(hy + 5));
    setA(hd.nuc, "fill", hd.st === "R" ? C("--surface") : hd.st === "A2" ? C("--adp") : C("--atp"));
    setA(hd.nuc, "opacity", hd.st === "R" ? 0 : 1);
  });
  /* the cycle list follows the spotlight head */
  const spot = E.heads[3].st, idx = { R: 0, D: 1, A1: 2, A2: 3 }[spot];
  if (E.spot !== spot){ E.spot = spot; $$("#cycleList li").forEach((li, i) => li.classList.toggle("on", i === idx)); }
}
function ecNow(){
  const s = E.state || ecInit(Sim.K);
  return { ca: s.ca, th: s.th, att: s.A1 + s.A2 + s.R, force: (s.A2 + FORCE_R * s.R) / XB_NORM.force * Sim.C.strength, atp: s.atpUse };
}
/* end of copy */
