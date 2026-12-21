// Front diagram, lobule and particle paths from organs/liver.html.
const seeded = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const C=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
function samplePath(svg, d, stepPx = 2){
  const p = el("path", { d, fill: "none", stroke: "none" }, svg), L = p.getTotalLength(), n = Math.max(2, Math.ceil(L / stepPx)), pts = [];
  for (let i = 0; i <= n; i++){ const q = p.getPointAtLength(L * i / n); pts.push([q.x, q.y]); }
  p.remove();
  return pts;
}
/* dots that ride a path: rate (dots per second entering), speed (path lengths per second) */
function flow(g, pts, color, { n = 12, r = 3, opacity = .9 } = {}){
  const f = { color, r, pts, dots: [], u: [], rate: 0, speed: .2, stop: 1, acc: 0 };
  for (let i = 0; i < n; i++){ const c = el("circle", { r, fill: color, opacity: 0, "pointer-events": "none" }, g); f.dots.push(c); f.u.push(-1); }
  f.step = (dt, rate, speed, stop = 1) => {
    f.rate=rate; f.speed=speed; f.stop=stop;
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
      const t=f.u[i]*(pts.length-1), j=Math.min(Math.floor(t),pts.length-2);
      const a=pts[j], b=pts[j+1];
      c.setAttribute("cx",lerp(a[0],b[0],t-j).toFixed(1));
      c.setAttribute("cy",lerp(a[1],b[1],t-j).toFixed(1));
      if (c.__o !== opacity){ c.setAttribute("opacity", opacity); c.__o = opacity; }
    }
    if (f.acc > 2) f.acc = 2;
  };
  return f;
}
function label(L, x, y, s, ax, ay, anchor = "start", cls = "l-label halo"){
  if (ax !== undefined) el("path", { d: `M${ax} ${ay} L${x + (anchor === "start" ? -3 : anchor === "end" ? 3 : 0)} ${y - 4}`, class: "l-lead" }, L);
  const t = el("text", { x, y, class: cls, "text-anchor": anchor }, L); t.textContent = s; return t;
}
/* mix two #rrggbb colours (exported SVGs keep plain colours) */
function hexRGB(c){ const m = /^#?([0-9a-f]{6})$/i.exec(String(c).trim()); if (!m) return [128, 128, 128]; const n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function mix(a, b, t){ const x = hexRGB(a), y = hexRGB(b); return "#" + x.map((v, i) => Math.round(lerp(v, y[i], clamp(t))).toString(16).padStart(2, "0")).join(""); }
/* the heartbeat for figures that pulse: phase of the current beat, 0–1 */
let beatT = 0;
const beatPulse = () => { const x = beatT % 1; return x < .15 ? Math.sin(x / .15 * Math.PI) : 0; };

/* =========================================================================
   ANATOMY: the liver from the front, with its vessels and bile ducts
   ========================================================================= */
const lFig = $("#liverFig");
const LIVER_D = "M70 150 C60 108 120 70 222 68 C322 64 420 80 500 110 C545 128 562 150 540 166 C500 192 430 206 380 216 C330 228 300 250 250 268 C190 290 120 302 88 270 C60 242 76 192 70 150 Z";
let lDyn = {};
function buildLiver(){
  lFig.innerHTML = "";
  lFig.classList.toggle("hide-labels", !V.labels);
  const fibN = P.fib / 4, fatN = clamp((P.fat - 3) / 35), hv = Sim.port.hvpg;
  const defs = el("defs", {}, lFig);
  const cp = el("clipPath", { id: "lvClip" }, defs); el("path", { d: LIVER_D }, cp);
  const back = el("g", {}, lFig), g = el("g", {}, lFig), front = el("g", {}, lFig), L = el("g", {}, lFig);
  /* ascites behind everything */
  if (hv >= 12){
    const k = clamp((hv - 12) / 10);
    el("path", { d: `M0 ${440 - 70 * k} C120 ${425 - 70 * k} 220 ${450 - 70 * k} 330 ${432 - 70 * k} S 520 ${428 - 70 * k} 600 ${440 - 70 * k} L600 460 L0 460 Z`, fill: C("--ascites"), opacity: .8, "data-part": "ascites" }, back);
  }
  /* neighbours: oesophagus and stomach (faint), duodenum */
  el("path", { d: "M522 0 L522 186", stroke: C("--line-strong"), "stroke-width": 16, "stroke-linecap": "round", fill: "none", opacity: .35 }, back);
  el("path", { d: "M500 186 C470 230 486 320 560 330 C600 334 610 230 560 190 Z", fill: C("--surface-2"), stroke: C("--line-strong"), "stroke-width": 1, opacity: .7 }, back);
  el("path", { d: "M190 404 C204 452 340 456 380 418", stroke: C("--surface-2"), "stroke-width": 22, "stroke-linecap": "round", fill: "none" }, back);
  el("path", { d: "M190 404 C204 452 340 456 380 418", stroke: C("--line-strong"), "stroke-width": 1, fill: "none", opacity: .5 }, back);
  /* IVC behind the liver */
  el("path", { d: "M300 0 L300 460", stroke: C("--hvein"), "stroke-width": 22, opacity: .55, fill: "none", "data-part": "ivc" }, back);
  /* the liver: fat makes it pale and yellow, scarring makes it smaller and lumpy, hepatitis makes it red and swollen */
  const sc = (1 - .07 * fibN) * (P.hep ? 1.03 : 1) * (1 + .05 * fatN), tr = `translate(${300 * (1 - sc)} ${185 * (1 - sc)}) scale(${sc})`;
  Sim.scale=sc;
  const lg = el("g", { transform: tr }, g);
  let fill = C("--liver");
  if (fatN > 0) fill = mix(fill, C("--fat"), .7 * fatN);
  if (P.hep) fill = mix(fill, C("--artery"), .25);
  el("path", { d: "M300 72 C305 150 310 200 318 224 L540 166 C562 150 545 128 500 110 C420 80 330 66 300 72 Z", fill, "data-part": "leftLobe" }, lg);
  el("path", { d: "M300 72 C222 66 120 72 70 150 C76 192 60 242 88 270 C120 302 190 290 250 268 C290 252 310 238 318 224 C310 200 305 150 300 72 Z", fill, "data-part": "rightLobe" }, lg);
  el("path", { d: LIVER_D, fill: "none", stroke: C("--liver-line"), "stroke-width": 1.4 }, lg);
  /* surface: nodules in cirrhosis */
  if (P.fib >= 2.5){
    const rnd = seeded(11), ng = el("g", { "clip-path": "url(#lvClip)", "pointer-events": "none" }, lg);
    const nN = Math.round(30 + 60 * (fibN - .6));
    for (let i = 0; i < nN; i++){
      const x = 70 + rnd() * 480, y = 70 + rnd() * 230, r = 7 + rnd() * 9;
      el("circle", { cx: x, cy: y, r, fill: C("--nodule"), stroke: C("--scar"), "stroke-width": 1.6 * fibN, opacity: .55 + .3 * fibN }, ng);
    }
  }
  /* falciform ligament and the round ligament */
  el("path", { d: "M300 72 C305 150 310 200 318 224", stroke: C("--line-strong"), "stroke-width": 2, fill: "none", "data-part": "falciform" }, lg);
  el("path", { d: "M300 72 C305 150 310 200 318 224", class: "l-hit", "stroke-width": 12, "data-part": "falciform" }, lg);
  /* caudate lobe, behind (dashed) */
  el("path", { d: "M276 112 C266 140 270 176 288 186 C300 190 312 178 312 160 C312 130 300 108 276 112 Z", fill: C("--liver-2"), opacity: .55, stroke: C("--liver-line"), "stroke-dasharray": "3 3", "data-part": "caudate" }, lg);
  /* gallbladder */
  el("path", { d: "M246 262 C232 292 220 318 236 330 C254 342 270 318 268 290 C266 272 260 262 252 258 Z", fill: C("--gall"), stroke: C("--liver-line"), "stroke-width": 1, "data-part": "gallbladder" }, lg);
  /* vessels on top (see-through) */
  const V1 = el("g", {}, lg);
  if(!V.open){
    const outside=el("clipPath",{id:"outsideLiver"},defs);
    el("path",{d:"M-60 -60H660V520H-60Z "+LIVER_D,"clip-rule":"evenodd"},outside);
    V1.setAttribute("clip-path","url(#outsideLiver)");
    lg.querySelector('[data-part="caudate"]').style.display="none";
  }
  const hvD = ["M160 178 C200 150 250 112 300 86", "M262 196 C276 160 290 120 300 88", "M430 150 C390 128 340 104 302 88"];
  hvD.forEach(d => { el("path", { d, stroke: C("--hvein"), "stroke-width": 7, "stroke-linecap": "round", fill: "none", opacity: .85, "data-part": "hepaticVeins" }, V1); el("path", { d, class: "l-hit", "stroke-width": 14, "data-part": "hepaticVeins" }, V1); });
  const pvIn = ["M290 238 C250 222 210 212 170 206", "M290 238 C330 214 370 196 414 176"];
  const pvTrunk = "M342 352 C322 300 304 268 290 238", spl = "M572 344 C500 352 420 348 342 352", smv = "M352 456 C350 420 346 384 342 352";
  [pvTrunk, ...pvIn, spl, smv].forEach(d => { el("path", { d, stroke: C("--portal"), "stroke-width": d === pvTrunk ? 14 : 9, "stroke-linecap": "round", fill: "none", opacity: .9, "data-part": "portalVein" }, V1); el("path", { d, class: "l-hit", "stroke-width": 18, "data-part": "portalVein" }, V1); });
  const haD = ["M420 392 C380 330 330 290 298 246", "M298 246 C260 232 220 224 180 220", "M298 246 C330 226 370 208 404 192"];
  haD.forEach(d => { el("path", { d, stroke: C("--artery"), "stroke-width": 4, "stroke-linecap": "round", fill: "none", "data-part": "hepaticArtery" }, V1); el("path", { d, class: "l-hit", "stroke-width": 12, "data-part": "hepaticArtery" }, V1); });
  /* bile ducts: wider above a stone */
  const dw = P.stone ? 7 : 3.5;
  const bdD = ["M200 214 C230 226 256 236 280 246", "M392 182 C350 206 310 226 280 246", "M280 246 L278 292", "M256 268 C262 280 270 288 278 292", "M278 292 C282 330 288 370 292 412"];
  bdD.forEach(d => { el("path", { d, stroke: C("--bile"), "stroke-width": dw, "stroke-linecap": "round", fill: "none", "data-part": "bileDucts" }, V1); el("path", { d, class: "l-hit", "stroke-width": 12, "data-part": "bileDucts" }, V1); });
  if (P.stone) el("ellipse", { cx: 289, cy: 372, rx: 7, ry: 9, fill: C("--stone"), stroke: C("--ink"), "stroke-width": .8, "data-part": "bileDucts" }, V1);
  /* portosystemic collaterals: oesophageal varices, the left gastric vein, paraumbilical veins */
  if (hv >= 10){
    const k = clamp((hv - 10) / 10), vg = el("g", { "data-part": "varices" }, front);
    el("path", { d: "M342 352 C400 320 450 260 508 200", stroke: C("--portal"), "stroke-width": 3 + 3 * k, fill: "none", opacity: .85 }, vg);
    for (let i = 0; i < 4; i++){
      const x = 512 + i * 6 - 9;
      el("path", { d: `M${x} 196 C${x - 6} 180 ${x + 6} 166 ${x} 150 S ${x - 6} 124 ${x} 108`, stroke: C("--portal"), "stroke-width": 2.5 + 2.5 * k, fill: "none", "stroke-linecap": "round" }, vg);
    }
    el("path", { d: "M342 352 C400 320 450 260 508 200", class: "l-hit", "stroke-width": 14, "data-part": "varices" }, front);
    if (hv >= 13) el("path", { d: "M318 224 C300 300 260 380 240 452", stroke: C("--portal"), "stroke-width": 2 + 2 * k, fill: "none", "stroke-dasharray": "5 3", "data-part": "varices" }, front);
  }
  /* Couinaud segments (schematic) */
  if (V.seg){
    const sg = el("g", { "data-part": "couinaud" }, front);
    ["M160 178 C200 150 250 112 300 86", "M262 196 C276 160 290 120 300 88", "M300 72 C305 150 310 200 318 224"].forEach(d => el("path", { d, stroke: C("--ink"), "stroke-width": 1.2, "stroke-dasharray": "4 3", fill: "none" }, sg));
    el("path", { d: "M80 196 C160 196 230 200 290 238 C340 214 420 180 520 160", stroke: C("--ink"), "stroke-width": 1.2, "stroke-dasharray": "4 3", fill: "none" }, sg);
    [["VII", 120, 140], ["VI", 120, 240], ["VIII", 222, 132], ["V", 206, 236], ["IV", 312, 150], ["II", 430, 120], ["III", 420, 186], ["I", 290, 160]].forEach(([s, x, y]) => {
      el("circle", { cx: x, cy: y - 4, r: 12, fill: C("--surface"), opacity: .85 }, sg);
      const t = el("text", { x, y, class: "l-num", "text-anchor": "middle" }, sg); t.textContent = s;
    });
  }
  /* flows */
  const F = el("g", {id:"particles"}, lFig), sp = d => samplePath(lFig, d, 3);
  lDyn = {
    pv: [flow(F, sp(smv + " " + pvTrunk.replace(/^M[\d. ]+/, "L342 352 ") ), C("--portal"), { n: 10, r: 3.2 }),
         flow(F, sp(spl + " " + pvTrunk.replace(/^M[\d. ]+/, "L342 352 ")), C("--portal"), { n: 10, r: 3.2 }),
         flow(F, sp(pvIn[0]), C("--portal"), { n: 6, r: 2.8 }), flow(F, sp(pvIn[1]), C("--portal"), { n: 6, r: 2.8 })],
    ha: [flow(F, sp(haD[0]), C("--artery"), { n: 8, r: 2.4 }), flow(F, sp(haD[1]), C("--artery"), { n: 5, r: 2.2 }), flow(F, sp(haD[2]), C("--artery"), { n: 5, r: 2.2 })],
    hv: hvD.map(d => flow(F, sp(d), C("--hvein"), { n: 6, r: 2.8 })),
    ivc: flow(F, sp("M300 92 L300 0"), C("--hvein"), { n: 8, r: 3.4 }),
    bd: [flow(F, sp(bdD[0] + " L278 292 C282 330 288 370 292 412"), C("--bile"), { n: 8, r: 2.4 }), flow(F, sp(bdD[1] + " L278 292 C282 330 288 370 292 412"), C("--bile"), { n: 8, r: 2.4 })],
    col: hv >= 10 ? flow(F, sp("M342 352 C400 320 450 260 508 200 L512 108"), C("--portal"), { n: 8, r: 2.6 }) : null
  };
  for(const f of [...lDyn.bd,...lDyn.pv,...lDyn.ha,...lDyn.hv])
    for(const dot of f.dots) dot.setAttribute("transform",tr);
  /* labels */
  label(L, 92, 116, "Right lobe", 120, 150, "end");
  label(L, 520, 92, "Left lobe", 460, 120, "start");
  if(V.open) label(L, 330, 30, "Hepatic veins", 302, 86, "start");
  label(L, 290, 14, "Inferior vena cava", undefined, undefined, "end");
  label(L, 160, 360, "Gallbladder", 236, 318, "end");
  label(L, 214, 434, "Common bile duct", 290, 400, "end");
  label(L, 450, 410, "Hepatic artery", 410, 380, "start");
  label(L, 480, 370, "Portal vein", 360, 352, "start");
  label(L, 560, 300, "Stomach", undefined, undefined, "end", "l-label sm halo");
  label(L, 360, 270, "Falciform ligament", 318, 226, "start", "l-label sm halo");
  if (hv >= 10) label(L, 548, 96, "Varices", 518, 130, "end", "l-label in halo");
  if (hv >= 12) label(L, 40, 448, "Ascites", undefined, undefined, "start", "l-label in halo");
  O.bindParts(lFig);
}
function animateLiver(dt){
  if (!lDyn.pv) return;
  const pt = Sim.port, hp = Sim.hport, pulse = beatPulse(), vt = O.vitals();
  const kp = pt.Ql / 1.1, ka = pt.Qa / .35;
  lDyn.pv.forEach((f, i) => f.step(dt, (i < 2 ? 1.6 : 1.2) * kp, .28 * Math.sqrt(kp)));
  lDyn.ha.forEach(f => f.step(dt, 1.3 * ka * (.4 + .6 * vt.hr / 68), (.35 + 1.4 * pulse) * Math.sqrt(ka)));
  lDyn.hv.forEach(f => f.step(dt, 1.2 * (pt.total / 1.45), .3));
  lDyn.ivc.step(dt, 3, .5);
  const bf = Sim.B.toGut + (P.stone ? .5 : 0);
  lDyn.bd.forEach(f => f.step(dt, .9 * Math.max(.2, bf), .12, P.stone ? .78 : 1));
  if (lDyn.col) lDyn.col.step(dt, 2.5 * pt.shunt, .22);
}
const bFig = $("#lobuleFig");
const LX = 210, LY = 218, LR = 178, NSP = 24;
const hexR = a => { const s = Math.PI / 3, k = ((a % s) + s) % s - s / 2; return LR * Math.cos(Math.PI / 6) / Math.cos(k); };
const corner = i => [LX + LR * Math.cos(i * Math.PI / 3 + Math.PI / 6), LY + LR * Math.sin(i * Math.PI / 3 + Math.PI / 6)];
let bDyn = {};
function zoneColor(s){ return s > .66 ? C("--z1") : s > .36 ? C("--z2") : C("--z3"); }
function buildLobule(){
  bFig.innerHTML = "";
  bFig.classList.toggle("hide-labels", !V.lobLabels);
  const g = el("g", {}, bFig), F = el("g", {id:"particles"}, bFig), L = el("g", {}, bFig);
  const rnd = seeded(5), M = Sim.M, i0 = metIndex(M, O.state().hour), glyF = clamp(M.gly[i0] / 110);
  const fatN = clamp((P.fat - 3) / 35), nec = Sim.nec, fibN = P.fib / 4;
  /* the hexagon */
  const hex = [0, 1, 2, 3, 4, 5].map(corner);
  el("path", { d: "M" + hex.map(p => p.map(v => v.toFixed(1)).join(" ")).join(" L") + " Z", fill: C("--sinus"), stroke: C("--line-strong"), "stroke-width": 1 }, g);
  /* hepatocyte plates along spokes, sinusoids between them */
  const cells = [];
  for (let k = 0; k < NSP; k++){
    const a = (k + .5) / NSP * Math.PI * 2, Rm = hexR(a) - 6;
    for (let r = 26; r < Rm - 4; r += 12){
      const s = r / Rm, x = LX + r * Math.cos(a), y = LY + r * Math.sin(a), w = 10.5 * (.55 + .45 * s * 1.2);
      const zone = s > .66 ? 1 : s > .36 ? 2 : 3;
      cells.push({ x, y, a, s, zone, w });
    }
  }
  const zone3 = cells.filter(c => c.zone === 3), zone2 = cells.filter(c => c.zone === 2);
  const deadSet = new Set();
  const killN3 = Math.round(zone3.length * clamp(nec * 3)), killN2 = Math.round(zone2.length * clamp((nec - .33) * 2));
  [...zone3].sort((p, q) => p.s - q.s).slice(0, killN3).forEach(c => deadSet.add(c));
  [...zone2].sort((p, q) => p.s - q.s).slice(0, killN2).forEach(c => deadSet.add(c));
  Sim.cells=cells;
  const cg = el("g", { "data-part": "hepatocyte" }, g);
  for (const c of cells){
    const dead = deadSet.has(c);
    let fill = V.zones ? zoneColor(c.s) : C("--cell");
    /* glycogen makes cells paler and pinker (a little more pericentrally, where the direct pathway lays it down) */
    const gz = clamp(glyF * (c.zone === 3 ? 1.1 : c.zone === 2 ? 1 : .85));
    fill = mix(fill, C("--gly"), .28 * gz);
    if (dead) fill = C("--s6");
    c.fill=fill;
    const tr = `translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) rotate(${(c.a * 180 / Math.PI).toFixed(1)})`;
    el("rect", { x: -5.5, y: -c.w / 2, width: 11, height: c.w, rx: 2.5, fill, stroke: C("--cell-line"), "stroke-width": .5, transform: tr, opacity: dead ? .75 : 1 }, cg);
    if (!dead) el("circle", { cx: c.x, cy: c.y, r: 1.5, fill: C("--nuc"), "pointer-events": "none" }, cg);
    const pf = fatN * (c.zone === 3 ? 1.5 : c.zone === 2 ? .9 : .35);
    c.fat=!dead && rnd()<pf;
    if (c.fat) el("circle", { cx: c.x + 1.5, cy: c.y + 1.5, r: 2.2 + 2 * fatN, fill: C("--fat"), stroke: C("--cell-line"), "stroke-width": .4, "pointer-events": "none" }, cg);
  }
  /* sinusoids (hit areas) and canaliculi */
  const sinPts = [], canPts = [];
  for (let k = 0; k < NSP; k++){
    const a = k / NSP * Math.PI * 2, Rm = hexR(a) - 4, x1 = LX + Rm * Math.cos(a), y1 = LY + Rm * Math.sin(a), x0 = LX + 18 * Math.cos(a), y0 = LY + 18 * Math.sin(a);
    el("path", { d: `M${x1} ${y1} L${x0} ${y0}`, class: "l-hit", "stroke-width": 6, "data-part": "sinusoid" }, g);
    sinPts.push([[x1, y1], [x0, y0]]);
    const b = (k + .5) / NSP * Math.PI * 2, Rb = hexR(b) - 6;
    canPts.push([[LX + 26 * Math.cos(b), LY + 26 * Math.sin(b)], [LX + Rb * Math.cos(b), LY + Rb * Math.sin(b)]]);
    el("path", { d: `M${canPts[k][0].join(" ")} L${canPts[k][1].join(" ")}`, stroke: C("--bile"), "stroke-width": .9, opacity: .7, fill: "none", "pointer-events": "none" }, g);
    el("path", { d: `M${canPts[k][0].join(" ")} L${canPts[k][1].join(" ")}`, class: "l-hit", "stroke-width": 4, "data-part": "canaliculus" }, g);
  }
  /* Kupffer cells and stellate cells */
  for (let k = 0; k < NSP; k += 3){
    const a = k / NSP * Math.PI * 2, r = 50 + (k * 37) % 90;
    el("ellipse", { cx: LX + r * Math.cos(a), cy: LY + r * Math.sin(a), rx: 4.5, ry: 2.6, transform: `rotate(${a * 180 / Math.PI} ${LX + r * Math.cos(a)} ${LY + r * Math.sin(a)})`, fill: C("--kupffer"), stroke: C("--ink"), "stroke-width": .4, "data-part": "kupffer" }, g);
  }
  for (let k = 1; k < NSP; k += 4){
    const a = k / NSP * Math.PI * 2 + .06, r = 70 + (k * 29) % 70, x = LX + r * Math.cos(a), y = LY + r * Math.sin(a);
    const act = fibN > 0 || P.hep;
    el("path", { d: `M${x - 4} ${y} L${x + 4} ${y} M${x} ${y - 4} L${x} ${y + 4} M${x - 3} ${y - 3} L${x + 3} ${y + 3}`, stroke: act ? C("--stone") : C("--stellate"), "stroke-width": 1.6, "stroke-linecap": "round", "data-part": "stellate" }, g);
  }
  /* scarring: around the triads, then spurs, bridges and nodules */
  if (fibN > 0){
    const sg = el("g", { "pointer-events": "none" }, g);
    hex.forEach(([x, y]) => el("circle", { cx: x, cy: y, r: 14 + 10 * fibN, fill: C("--scar"), opacity: .75 }, sg));
    if (P.fib >= 2) hex.forEach(([x, y]) => { const dx = LX - x, dy = LY - y; el("path", { d: `M${x} ${y} L${x + dx * .3 * fibN} ${y + dy * .3 * fibN}`, stroke: C("--scar"), "stroke-width": 5 * fibN, "stroke-linecap": "round", opacity: .8 }, sg); });
    if (P.fib >= 3) el("path", { d: "M" + hex.map(p => p.join(" ")).join(" L") + " Z", fill: "none", stroke: C("--scar"), "stroke-width": 3 + 5 * (fibN - .5), opacity: .85 }, sg);
    if (P.fib >= 3.5) [0, 2, 4].forEach(i => { const [x, y] = hex[i]; el("path", { d: `M${x} ${y} L${LX} ${LY}`, stroke: C("--scar"), "stroke-width": 6, opacity: .7 }, sg); });
  }
  /* inflammation in hepatitis: lymphocytes in the portal tracts and spilling into the lobule */
  if (P.hep){
    const ig = el("g", { "pointer-events": "none" }, g);
    hex.forEach(([x, y]) => { for (let i = 0; i < 9; i++){ const a = rnd() * 7, r = 10 + rnd() * 26; el("circle", { cx: x + r * Math.cos(a), cy: y + r * Math.sin(a), r: 2.2, fill: C("--lymphocyte") }, ig); } });
    for (let i = 0; i < 26; i++){ const a = rnd() * 7, r = 30 + rnd() * 120; el("circle", { cx: LX + r * Math.cos(a), cy: LY + r * Math.sin(a), r: 2, fill: C("--lymphocyte"), opacity: .8 }, ig); }
  }
  /* portal triads and the central vein */
  hex.forEach(([x, y]) => {
    const t = el("g", { "data-part": "portalTriad" }, g);
    el("circle", { cx: x, cy: y, r: 15, fill: C("--surface"), stroke: C("--line-strong"), "stroke-width": .8 }, t);
    el("circle", { cx: x - 4, cy: y + 2, r: 6.5, fill: C("--portal") }, t);
    el("circle", { cx: x + 6, cy: y - 4, r: 3.2, fill: C("--artery") }, t);
    el("circle", { cx: x + 5, cy: y + 7, r: 3.2, fill: "none", stroke: C("--bile"), "stroke-width": 1.8 }, t);
  });
  el("circle", { cx: LX, cy: LY, r: 17, fill: C("--hvein"), stroke: C("--line-strong"), "data-part": "centralVein" }, g);
  /* zone key */
  const zk = el("g", {}, g);
  [["zone1", "--z1", "1"], ["zone2", "--z2", "2"], ["zone3", "--z3", "3"]].forEach(([id, c, n], i) => {
    el("rect", { x: 412 + i * 44, y: 22, width: 42, height: 18, rx: 4, fill: C(c), stroke: C("--cell-line"), "stroke-width": .6, "data-part": id }, zk);
    const t = el("text", { x: 433 + i * 44, y: 35, class: "l-num", "text-anchor": "middle" }, zk); t.textContent = "Zone " + n;
  });
  label(L, 412, 54, "portal → central", undefined, undefined, "start", "l-label sm");
  /* inset: the space of Disse */
  const ix = 404, iy = 262, iw = 150, ih = 164, ins = el("g", {}, g);
  el("rect", { x: ix, y: iy, width: iw, height: ih, rx: 10, fill: C("--surface"), stroke: C("--line-strong") }, ins);
  el("rect", { x: ix + 6, y: iy + 22, width: iw - 12, height: 40, rx: 4, fill: C("--sinus"), "data-part": "sinusoid" }, ins);
  el("ellipse", { cx: ix + 50, cy: iy + 42, rx: 12, ry: 6, fill: C("--artery"), opacity: .85, "pointer-events": "none" }, ins);
  el("ellipse", { cx: ix + 104, cy: iy + 36, rx: 10, ry: 5, fill: C("--kupffer"), "data-part": "kupffer" }, ins);
  for (let x = ix + 8; x < ix + iw - 10; x += 14) el("path", { d: `M${x} ${iy + 64} l9 0`, stroke: C("--hvein"), "stroke-width": 2, "pointer-events": "none" }, ins);
  el("rect", { x: ix + 6, y: iy + 66, width: iw - 12, height: 14, fill: fibN > .4 ? C("--scar") : C("--bg"), "data-part": "disse" }, ins);
  for (let x = ix + 10; x < ix + iw - 8; x += 6) el("path", { d: `M${x} ${iy + 86} l0 -6`, stroke: C("--cell-line"), "stroke-width": 1, "pointer-events": "none" }, ins);
  el("circle", { cx: ix + 40, cy: iy + 73, r: 5, fill: C("--stellate"), "data-part": "stellate" }, ins);
  el("rect", { x: ix + 6, y: iy + 86, width: iw / 2 - 8, height: 60, rx: 4, fill: C("--cell"), stroke: C("--cell-line"), "data-part": "hepatocyte" }, ins);
  el("rect", { x: ix + iw / 2 + 2, y: iy + 86, width: iw / 2 - 8, height: 60, rx: 4, fill: C("--cell"), stroke: C("--cell-line"), "data-part": "hepatocyte" }, ins);
  el("circle", { cx: ix + iw / 2 - 2, cy: iy + 120, r: 3.5, fill: C("--bile"), "data-part": "canaliculus" }, ins);
  [["Sinusoid", iy + 17], ["Space of Disse", iy + 160]].forEach(([s, y]) => { const t = el("text", { x: ix + 8, y, class: "l-label sm" }, ins); t.textContent = s; });
  /* labels */
  const c0 = hex[5];
  label(L, 430, 86, "Portal triad", c0[0] + 12, c0[1] + 2, "start");
  label(L, 300, 118, "Central vein", LX + 14, LY - 10, "start");
  label(L, 24, 30, "Sinusoids", LX - 60, LY - 72, "start");
  label(L, 24, 420, "Plates of hepatocytes", LX - 70, LY + 80, "start");
  /* flows: blood inwards along sinusoids, bile outwards along canaliculi */
  bDyn = {
    blood: sinPts.map(p => flow(F, p, C("--artery"), { n: 3, r: 2.2, opacity: .85 })),
    bile: canPts.map(p => flow(F, p, C("--bile"), { n: 2, r: 1.6, opacity: .9 }))
  };
  O.bindParts(bFig);
}
function animateLobule(dt){
  if (!bDyn.blood) return;
  const k = Sim.port.total / 1.45, pulse = beatPulse();
  /* a red cell crosses the lobule in ~10 s; the figure is sped up ×3 so it can be seen */
  bDyn.blood.forEach(f => f.step(dt, .5 * k, (.28 + .1 * pulse) * k * (1 - .3 * P.fib / 4)));
  bDyn.bile.forEach(f => f.step(dt, .25 * Math.max(.15, Sim.B.toGut + (P.stone ? .4 : 0)), .08, P.stone ? .95 : 1));
}
