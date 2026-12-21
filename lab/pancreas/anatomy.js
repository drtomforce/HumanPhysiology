// Whole-organ reference and flow paths from organs/pancreas.html.
const seeded = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const C=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
O.vitals=()=>({hr:68});
function samplePath(svg, d, stepPx = 2){
  const p = el("path", { d, fill: "none", stroke: "none" }, svg), L = p.getTotalLength(), n = Math.max(2, Math.ceil(L / stepPx)), pts = [];
  for (let i = 0; i <= n; i++){ const q = p.getPointAtLength(L * i / n); pts.push([q.x, q.y]); }
  p.remove();
  return pts;
}
const atPts = (pts, u) => { const x = clamp(u) * (pts.length - 1), i = Math.floor(x), k = x - i, a = pts[i], b = pts[Math.min(pts.length - 1, i + 1)]; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; };
/* dots that ride a path: rate (dots per second entering), speed (path lengths per second) */
function flow(g, pts, color, { n = 12, r = 3, opacity = .9 } = {}){
  const f = { pts, color, r, dots: [], u: [], acc: 0 };
  for (let i = 0; i < n; i++){ const c = el("circle", { r, fill: color, opacity: 0, "pointer-events": "none" }, g); f.dots.push(c); f.u.push(-1); }
  f.step = (dt, rate, speed, stop = 1) => {
    f.acc += dt * rate;
    for (let i = 0; i < n; i++){
      if (f.u[i] < 0 && f.acc >= 1){ f.u[i] = 0; f.acc -= 1; }
      if (f.u[i] >= 0){
        f.u[i] += dt * speed;
        if (f.u[i] > stop){ f.u[i] = stop >= 1 ? -1 : stop; }
        if (f.u[i] > 1) f.u[i] = -1;
      }
      const c = f.dots[i];
      if (f.u[i] < 0){ if (c.__o !== 0){ c.setAttribute("opacity", 0); c.__o = 0; } continue; }
      const [x, y] = atPts(pts, f.u[i]);
      c.setAttribute("cx", x.toFixed(1)); c.setAttribute("cy", y.toFixed(1));
      if (c.__o !== opacity){ c.setAttribute("opacity", opacity); c.__o = opacity; }
    }
    if (f.acc > 2) f.acc = 2;
  };
  return f;
}
function label(L, x, y, s, ax, ay, anchor = "start", cls = "p-label halo"){
  if (ax !== undefined) el("path", { d: `M${ax} ${ay} L${x + (anchor === "start" ? -3 : anchor === "end" ? 3 : 0)} ${y - 4}`, class: "p-lead" }, L);
  const t = el("text", { x, y, class: cls, "text-anchor": anchor }, L); t.textContent = s; return t;
}
function ion(g, x, y, s, col){ const t = el("text", { x, y, class: "p-ion", fill: col, "text-anchor": "middle" }, g); t.textContent = s; return t; }
/* mix two #rrggbb colours (exported SVGs keep plain colours) */
function hexRGB(c){ const m = /^#?([0-9a-f]{6})$/i.exec(String(c).trim()); if (!m) return [128, 128, 128]; const n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function mix(a, b, t){ const x = hexRGB(a), y = hexRGB(b); return "#" + x.map((v, i) => Math.round(lerp(v, y[i], clamp(t))).toString(16).padStart(2, "0")).join(""); }
/* the heartbeat for figures that pulse: phase of the current beat, 0–1 */
let beatT = 0;
const beatPulse = () => { const x = beatT % 1; return x < .15 ? Math.sin(x / .15 * Math.PI) : 0; };
/* "now" on each clock */
const gNow = (M, t = V.tt) => k => M[k][Math.round(clamp(t, 0, TEST))];

/* =========================================================================
   ANATOMY: the pancreas from the front, in the curve of the duodenum
   ========================================================================= */
const pFig = $("#pancFig");
const PANC_D = "M128 170 C150 150 195 150 220 175 C240 190 262 196 290 188 C340 170 400 150 450 138 C490 128 530 120 548 132 C560 142 550 160 530 166 C480 182 420 200 360 220 C320 232 290 245 270 262 C258 290 250 318 232 330 C214 340 200 336 190 324 C176 330 150 330 135 310 C118 288 112 250 116 215 C118 195 120 180 128 170 Z";
const DUO_D = "M228 96 C160 90 100 100 94 160 C88 220 88 300 120 340 C160 374 250 374 300 352 C318 344 332 322 334 298";
const DUCT_D = "M534 148 C470 162 410 178 350 196 C310 208 280 214 255 222 C225 232 195 250 170 270 C150 285 130 290 111 292";
const ACC_D = "M206 236 C180 228 150 220 112 216";
const CBD_D = "M150 0 C152 60 150 120 152 180 C153 230 140 270 111 292";
const PV_D = "M258 234 C255 170 248 100 238 0";
const SMV_D = "M262 430 C262 380 260 300 258 236";
const SPV_D = "M560 150 C500 168 430 196 360 214 C320 224 285 230 258 234";
const SPA_D = "M300 114 C330 100 345 128 370 120 C395 112 405 98 430 104 C455 110 470 92 495 98 C515 103 530 110 550 118";
const LUMEN_D = "M111 292 C104 312 108 330 124 342 C164 370 250 372 298 352 C318 344 330 322 333 300";
let pDyn = {};
function buildPanc(){
  pFig.innerHTML = "";
  pFig.classList.toggle("hide-labels", !V.labels);
  const J = Sim.J, mass = J.cfMass, dpts = samplePath(pFig, DUCT_D, 4);
  const defs = el("defs", {}, pFig);
  const cp = el("clipPath", { id: "pcClip" }, defs); el("path", { d: PANC_D }, cp);
  const back = el("g", {}, pFig), g = el("g", {}, pFig), front = el("g", {}, pFig), F = el("g", {}, pFig), L = el("g", {}, pFig);
  /* the aorta behind, with the coeliac trunk */
  el("path", { "data-part":"aorta", d: "M300 0 L300 176 M300 258 L300 430", stroke: C("--artery"), "stroke-width": 20, opacity: .22, fill: "none" }, back);   /* drawn round the gland, which lies in front of it */
  el("path", { d: "M300 114 L300 120", stroke: C("--artery"), "stroke-width": 7, fill: "none" }, back);
  /* the spleen */
  el("ellipse", { cx: 575, cy: 128, rx: 26, ry: 50, transform: "rotate(18 575 128)", fill: C("--spleen"), opacity: .85, "data-part": "spleen" }, back);
  /* peripancreatic fluid in pancreatitis */
  if (P.panc) el("path", { d: PANC_D, fill: C("--inflam"), opacity: .3, stroke: C("--inflam"), "stroke-width": 44, "stroke-opacity": .3, "stroke-linejoin": "round" }, back);
  /* the duodenum: a tube around the head */
  el("path", { d: DUO_D, stroke: C("--duo-line"), "stroke-width": 38, "stroke-linecap": "round", fill: "none", opacity: .9, "data-part": "duodenum" }, g);
  el("path", { d: DUO_D, stroke: C("--duo"), "stroke-width": 34, "stroke-linecap": "round", fill: "none", "data-part": "duodenum" }, g);
  el("path", { d: "M228 96 L250 98", stroke: C("--duo-line"), "stroke-width": 2, fill: "none" }, g);
  /* the gland, region by region (each clipped to the outline) */
  const tint = P.panc ? mix(C("--panc"), C("--inflam"), .45) : mass < .6 ? mix(C("--panc"), C("--fibro"), clamp((.6 - mass) / .6) * .8) : C("--panc");
  if (P.panc) el("path", { d: PANC_D, fill: tint, stroke: tint, "stroke-width": 14, "stroke-linejoin": "round", "data-part": "body" }, g);   /* swollen */
  const rg = el("g", { "clip-path": "url(#pcClip)" }, g);
  [["head", "M0 0 H232 V302 H0 Z"], ["uncinate", "M150 302 H262 V430 H150 Z"], ["neck", "M232 0 H284 V302 H232 Z"], ["body", "M284 0 H446 V430 H284 Z"], ["tail", "M446 0 H600 V430 H446 Z"]]
    .forEach(([id, d]) => el("path", { d, fill: tint, "data-part": id }, rg));
  /* lobules: the gland's bumpy texture */
  const rnd = seeded(7);
  for (let i = 0; i < 70; i++){
    const u = rnd(), [x, y] = atPts(dpts, u), off = (rnd() - .5) * 46;
    el("circle", { cx: x + (rnd() - .5) * 18, cy: y + off * .9, r: 5 + rnd() * 6, fill: "none", stroke: C("--panc-line"), "stroke-width": .6, opacity: .35, "pointer-events": "none" }, rg);
  }
  /* cystic fibrosis: fat and scar replace the acini */
  if (mass < .6){
    const r2 = seeded(11);
    for (let i = 0; i < Math.round(40 * (1 - mass)); i++){
      const [x, y] = atPts(dpts, r2());
      el("circle", { cx: x + (r2() - .5) * 30, cy: y + (r2() - .5) * 40, r: 4 + r2() * 4, fill: C("--fatty"), opacity: .75, "pointer-events": "none" }, rg);
    }
  }
  el("path", { d: PANC_D, fill: "none", stroke: C("--panc-line"), "stroke-width": P.panc ? 2.4 : 1.3 }, g);
  /* islets: more of them in the tail */
  const ig = el("g", { "data-part": "islets" }, g), ri = seeded(3);
  const bfrac = clamp(Sim.E.beta / 100, 0, 1.6);
  for (let i = 0; i < 46; i++){
    const u = Math.pow(ri(), .7), [x, y] = atPts(dpts, u), off = (ri() - .5) * (u < .5 ? 26 : 50);
    el("circle", { cx: x + (ri() - .5) * 14, cy: y + off, r: 2.6 + ri() * 1.4, fill: bfrac < .2 ? C("--gcg") : C("--ins"), opacity: bfrac < .2 ? .7 : .85, stroke: C("--surface"), "stroke-width": .8 }, ig);
  }
  /* vessels: splenic vein behind the body, SMV and portal vein, splenic artery along the top */
  const vessel = (d, col, w, part, op = .9, parent = front) => { el("path", { d, stroke: col, "stroke-width": w, "stroke-linecap": "round", fill: "none", opacity: op, "data-part": part }, parent); el("path", { d, class: "p-hit", "stroke-width": w + 10, "data-part": part }, parent); };
  vessel(SPV_D, C("--portal"), 8, "splenicVein", .5);
  vessel(SMV_D, C("--portal"), 10, "smv");
  vessel(PV_D, C("--portal"), 13, "portalVein");
  vessel(SPA_D, C("--artery"), 5, "splenicArtery");
  /* ducts */
  const dw = mass < .6 ? 4.5 : 3.4;
  vessel(DUCT_D, C("--duct"), dw, "mainDuct", 1);
  vessel(ACC_D, C("--duct"), 2.4, "accDuct", 1);
  vessel(CBD_D, C("--bile"), 5, "cbd", 1);
  if (mass < .6){
    const r3 = seeded(5);
    for (let i = 0; i < 9; i++){ const [x, y] = atPts(dpts, .08 + .1 * i + r3() * .04); el("rect", { x: x - 3, y: y - 3, width: 6, height: 6, rx: 1.5, fill: C("--mucus"), stroke: C("--panc-line"), "stroke-width": .6, "data-part": "mucusPlug" }, front); }
  }
  /* the ampulla and the sphincter of Oddi */
  el("circle", { cx: 111, cy: 292, r: 7, fill: C("--duo"), stroke: C("--duo-line"), "stroke-width": 3, "data-part": "oddi" }, front);
  el("circle", { cx: 112, cy: 216, r: 3.5, fill: C("--duo"), stroke: C("--duo-line"), "stroke-width": 2, "data-part": "accDuct" }, front);
  /* flows */
  F.id="particles";
  const sp = d => samplePath(pFig, d, 3);
  pDyn = {
    juice: flow(F, sp(DUCT_D + " " + LUMEN_D.replace(/^M[\d. ]+/, "L111 292 ")), C("--juice"), { n: 18, r: 2.6 }),
    acc: flow(F, sp(ACC_D), C("--juice"), { n: 4, r: 2.2 }),
    bile: flow(F, sp(CBD_D + " " + LUMEN_D.replace(/^M[\d. ]+/, "L111 292 ")), C("--bile"), { n: 12, r: 2.4 }),
    ins: flow(F, sp("M470 160 " + SPV_D.replace(/^M[\d. ]+/, "L430 196 ") + " " + PV_D.replace(/^M[\d. ]+/, "L258 234 ")), C("--ins"), { n: 14, r: 2.6 }),
    gcg: flow(F, sp("M500 150 " + SPV_D.replace(/^M[\d. ]+/, "L470 180 ") + " " + PV_D.replace(/^M[\d. ]+/, "L258 234 ")), C("--gcg"), { n: 10, r: 2.6 }),
    pv: flow(F, sp(SMV_D + " " + PV_D.replace(/^M[\d. ]+/, "L258 234 ")), C("--portal"), { n: 12, r: 3 }),
    art: flow(F, sp(SPA_D), C("--artery"), { n: 8, r: 2.2 })
  };
  /* labels */
  label(L, 168, 238, "Head", undefined, undefined, "middle", "p-label in halo");
  label(L, 206, 322, "Uncinate", undefined, undefined, "middle", "p-label sm halo");
  label(L, 262, 284, "Neck", undefined, undefined, "middle", "p-label sm halo");
  label(L, 370, 196, "Body", undefined, undefined, "middle", "p-label in halo");
  label(L, 505, 160, "Tail", undefined, undefined, "middle", "p-label in halo");
  label(L, 46, 400, "Duodenum", 88, 330, "start");
  label(L, 256, 84, "From the stomach", 236, 96, "start", "p-label sm halo");
  label(L, 22, 264, "Sphincter", 104, 292, "start", "p-label sm halo"); label(L, 22, 277, "of Oddi", undefined, undefined, "start", "p-label sm halo");
  label(L, 22, 200, "Minor papilla", 108, 216, "start", "p-label sm halo");
  label(L, 160, 18, "Common bile duct", 152, 40, "start");
  label(L, 246, 54, "Portal vein (to the liver)", 244, 70, "start");
  label(L, 270, 420, "Superior mesenteric vein", 262, 400, "start", "p-label sm halo");
  label(L, 420, 260, "Main pancreatic duct", 400, 186, "start");
  label(L, 470, 236, "Splenic vein (behind)", 470, 180, "start", "p-label sm halo");
  label(L, 330, 76, "Splenic artery", 380, 116, "start");
  label(L, 596, 214, "Spleen", undefined, undefined, "end", "p-label sm halo");
  label(L, 548, 60, "Islets", 520, 146, "end", "p-label sm halo");
  label(L, 308, 14, "Aorta", undefined, undefined, "start", "p-label sm halo");
  if (P.panc) label(L, 420, 300, "Inflamed, swollen gland", 400, 230, "start", "p-label in halo");
  if (mass < .6) label(L, 420, 300, "Plugged ducts, fat and scar", 400, 214, "start", "p-label in halo");
  O.bindParts(pFig);
}
function animatePanc(dt){
  if (!pDyn.juice) return;
  const J = Sim.J, i = mi(V.tm), F = J.F[i], M = Sim.G, k = gNow(M), S = k("S"), N = k("N"), vt = O.vitals();
  pDyn.juice.step(dt, 2.2 * F, .22); pDyn.acc.step(dt, .4 * F, .4);
  pDyn.bile.step(dt, 1.2 * (.3 + J.cck[i] / 8), .2);
  pDyn.ins.step(dt, .6 + .35 * S, .3); pDyn.gcg.step(dt, N / 60, .3);
  pDyn.pv.step(dt, 2.4, .25);
  pDyn.art.step(dt, 1.2 * (.4 + .6 * vt.hr / 68), .35 + 1.4 * beatPulse());
}
