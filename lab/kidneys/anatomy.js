// Settled outputs from Kid.settle() at kf 1 and .35 on organs/kidneys.html.
const states = {
  normal:{kf:1,pbs:10,G:124.66257,RBF:1065.897,V:1.200003,uosm:499.999},
  reduced:{kf:.35,pbs:10,G:64.77239,RBF:1041.2003,V:1.203738,uosm:498.447}
};
const Kid={K:{D:states.normal},stat:()=>Kid.K.D};
const P=Kid.stat, C=name=>"var("+name+")";
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const kFig=$("#kidneyFig");
// Coronal section and dynamic layers from the organ page.
const rnd = (s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(41);
function urineColor(u, a = 1){
  const t = clamp((u - 80) / 1000), c = [lerp(246, 214, t), lerp(240, 152, t), lerp(206, 40, t)].map(Math.round);
  return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
}
function sample(path, stepPx = 2){
  const L = path.getTotalLength(), n = Math.max(2, Math.ceil(L / stepPx)), pts = [];
  for (let i = 0; i <= n; i++){ const q = path.getPointAtLength(L * i / n); pts.push([q.x, q.y]); }
  return withNormals(pts);
}
function withNormals(pts){
  return pts.map((q, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [q[0], q[1], -dy / l, dx / l]; });
}
function polyline(pts){ /* straight segments → evenly spaced points */
  const out = [];
  for (let i = 0; i < pts.length - 1; i++){ const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2)); for (let k = 0; k < n; k++) out.push([lerp(x0, x1, k / n), lerp(y0, y1, k / n)]); }
  out.push(pts[pts.length - 1]); return withNormals(out);
}
const at = (pts, f) => pts[Math.min(pts.length - 1, Math.max(0, Math.round(f * (pts.length - 1))))];

const KG = { cx: 240, cy: 278, rx: 132, ry: 224, S: [314, 278] };
const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
function edge(phi, k = 1, s = 1){
  const n = 1 - .3 * Math.exp(-((wrapA(phi) / .42) ** 2));
  return [KG.cx + KG.rx * s * k * Math.cos(phi) * n, KG.cy - KG.ry * s * k * Math.sin(phi)];
}
const NPYR = 8, PHI0 = 1.22, PHI1 = 2 * Math.PI - 1.22;
const phiOf = i => lerp(PHI0, PHI1, i / (NPYR - 1));
const groupOf = i => i < 3 ? 0 : i < 5 ? 1 : 2;
let kGeoKey = "", kDyn = null;
const tube = (g, d, w, cls, part) => {
  const o = el("path", { d, fill: "none", stroke: C("--calyx-line"), "stroke-width": w + 3, "stroke-linecap": "round", "stroke-linejoin": "round" }, g);
  const i = el("path", { d, fill: "none", stroke: C("--calyx"), "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round", class: cls || "" }, g);
  if (part) el("path", { d, class: "k-hit", "data-part": part, "stroke-width": Math.max(14, w + 6) }, g);
  return i;
};
const ptsD = pts => pts.map((q, i) => (i ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1)).join(" ");
function kidneyGeom(){
  const p = P();
  const s = p.kf < .9 ? lerp(.8, 1, smooth(.15, .9, p.kf)) : 1;          /* a scarred kidney shrinks */
  const kb = p.kf < .9 ? lerp(.88, .8, smooth(.15, .9, p.kf)) : .8;       /* and its cortex thins */
  const dil = smooth(11, 30, p.pbs);                                        /* hydronephrosis */
  return { s, kb, dil, key: [s.toFixed(2), kb.toFixed(2), dil.toFixed(2)].join("|") };
}
function buildKidney(){
  const G = kidneyGeom(); if (G.key === kGeoKey) return; kGeoKey = G.key;
  const { s, kb, dil } = G, S = [KG.cx + (KG.S[0] - KG.cx) * s, KG.S[1]];
  kFig.innerHTML = "";
  const root = el("g", {}, kFig);
  /* outline */
  const outline = []; for (let k = 0; k <= 160; k++) outline.push(edge(2 * Math.PI * k / 160, 1, s));
  const oD = ptsD(outline) + " Z";
  /* adrenal on the upper pole */
  const top = edge(Math.PI / 2 + .1, 1, s);
  el("path", { d: `M${top[0] - 62} ${top[1] + 16} C${top[0] - 48} ${top[1] - 26} ${top[0] + 10} ${top[1] - 44} ${top[0] + 52} ${top[1] - 8} C${top[0] + 30} ${top[1] + 2} ${top[0] - 20} ${top[1] + 6} ${top[0] - 62} ${top[1] + 16} Z`,
    fill: C("--adrenal"), stroke: C("--adrenal-line"), "stroke-width": 1.5, "data-part": "adrenal" }, root);
  el("path", { d: oD, fill: C("--cortex"), "data-part": "cortex" }, root);
  /* renal sinus (fat) */
  el("ellipse", { cx: S[0] - 4, cy: S[1], rx: 44 * s + dil * 8, ry: 122 * s, fill: C("--sinus"), stroke: C("--sinus-line"), "stroke-width": 1, "data-part": "sinus" }, root);
  /* columns (hit areas between pyramids) */
  for (let i = 0; i < NPYR - 1; i++){
    const a = (phiOf(i) + phiOf(i + 1)) / 2, w = .05;
    const e0 = edge(a - w, kb + .02, s), e1 = edge(a + w, kb + .02, s), q = [[lerp(S[0], e0[0], .45), lerp(S[1], e0[1], .45)], e0, e1, [lerp(S[0], e1[0], .45), lerp(S[1], e1[1], .45)]];
    el("path", { d: ptsD(q) + " Z", fill: "transparent", "data-part": "column" }, root);
  }
  const vEarly = el("g", { class: "k-vessels" }, root);   /* branches run in the columns, under the pyramids */
  /* pyramids with stripes; papillae; minor calyces */
  const apex = [], mids = [];
  const dPhi = (PHI1 - PHI0) / (NPYR - 1) * .4;
  const pyr = el("g", { "data-part": "pyramid" }, root);
  for (let i = 0; i < NPYR; i++){
    const phi = phiOf(i), B1 = edge(phi - dPhi, kb, s), B2 = edge(phi + dPhi, kb, s), M = edge(phi, kb + .03, s);
    const ap = .58 - .22 * dil, A = [lerp(M[0], S[0], ap), lerp(M[1], S[1], ap)];
    apex.push(A); mids.push(M);
    const c1 = [lerp(B1[0], A[0], .5) - (A[1] - B1[1]) * .08, lerp(B1[1], A[1], .5) + (A[0] - B1[0]) * .08];
    const c2 = [lerp(B2[0], A[0], .5) + (A[1] - B2[1]) * .08, lerp(B2[1], A[1], .5) - (A[0] - B2[0]) * .08];
    el("path", { d: `M${B1[0]} ${B1[1]} Q${c1[0]} ${c1[1]} ${A[0]} ${A[1]} Q${c2[0]} ${c2[1]} ${B2[0]} ${B2[1]} Q${M[0]} ${M[1]} ${B1[0]} ${B1[1]} Z`, fill: C("--medulla"), stroke: C("--medulla-2"), "stroke-width": 1 }, pyr);
    for (let k = 1; k < 6; k++){ const t = k / 6, Bq = [lerp(B1[0], B2[0], t), lerp(B1[1], B2[1], t)]; el("path", { d: `M${lerp(A[0], Bq[0], .12)} ${lerp(A[1], Bq[1], .12)} L${lerp(A[0], Bq[0], .92)} ${lerp(A[1], Bq[1], .92)}`, stroke: C("--medulla-2"), "stroke-width": 1, opacity: .7 }, pyr); }
    el("circle", { cx: A[0], cy: A[1], r: 5, fill: C("--papilla"), "data-part": "papilla" }, root);
  }
  /* collecting system: minor calyces → major calyces → pelvis → ureter */
  const P0 = [S[0] + 14 * s, S[1] + 4], U0 = [S[0] + 52 * s, S[1] + 40 * s];
  const J = [[S[0] - 6, S[1] - 92 * s], [S[0] - 22 * s, S[1]], [S[0] - 6, S[1] + 92 * s]];
  const cs = el("g", {}, root);
  const wMin = 7 + dil * 9, wMaj = 10 + dil * 14, wPel = 22 + dil * 26;
  const urinePaths = [];
  const minorEnds = apex.map(A => { const d = Math.hypot(S[0] - A[0], S[1] - A[1]) || 1; return [A[0] + (S[0] - A[0]) / d * 16, A[1] + (S[1] - A[1]) / d * 16]; });
  const inner = [];
  J.forEach((j, gi) => inner.push(tube(cs, `M${j[0]} ${j[1]} L${P0[0]} ${P0[1]}`, wMaj, "", "majorCalyx")));
  apex.forEach((A, i) => {
    const j = J[groupOf(i)], m = minorEnds[i];
    inner.push(tube(cs, `M${m[0]} ${m[1]} L${j[0]} ${j[1]}`, wMaj * .8, "", "majorCalyx"));
    inner.push(tube(cs, `M${A[0]} ${A[1]} L${m[0]} ${m[1]}`, wMin + 4, "", "minorCalyx"));
  });
  inner.push(tube(cs, `M${P0[0]} ${P0[1]} L${U0[0]} ${U0[1]}`, wPel, "", "pelvis"));
  const uD = `M${U0[0]} ${U0[1]} C${U0[0] + 34} ${U0[1] + 40} ${U0[0] + 6} ${U0[1] + 130} ${U0[0] + 40} ${540}`;
  const ureter = tube(cs, uD, 8 + dil * 4, "", "ureter");
  inner.push(ureter);
  const uPts = sample(ureter, 3).map(q => [q[0], q[1]]);
  apex.forEach((A, i) => urinePaths.push(polyline([A, minorEnds[i], J[groupOf(i)], P0, U0, ...uPts.slice(1)])));
  /* capsule */
  el("path", { d: oD, fill: "none", stroke: C("--capsule"), "stroke-width": 2.2 }, root);
  el("path", { d: oD, class: "k-hit", "data-part": "capsule", "stroke-width": 9 }, root);
  /* vessels */
  const vg = el("g", { class: "k-vessels" }, root);
  const HA = [S[0] + 20 * s, S[1] - 22 * s], HV = [S[0] + 22 * s, S[1] + 14 * s];
  const arcs = el("g", { "data-part": "arcuate" }, vEarly);
  const branch = (H, col, off) => {
    for (let i = 0; i < NPYR - 1; i++){
      const a = (phiOf(i) + phiOf(i + 1)) / 2 + off, Rb = edge(a, kb + .02, s), Q = [lerp(S[0], Rb[0], .3), lerp(S[1], Rb[1], .3)];
      el("path", { d: `M${H[0]} ${H[1]} Q${lerp(H[0], Q[0], .7)} ${lerp(H[1], Q[1], .3)} ${Q[0]} ${Q[1]} L${Rb[0]} ${Rb[1]}`, fill: "none", stroke: col, "stroke-width": 1.7, "stroke-linecap": "round" }, arcs);
    }
    for (let i = 0; i < NPYR; i++){
      const a0 = phiOf(i) - dPhi * 1.25 + off, a1 = phiOf(i) + dPhi * 1.25 + off, pts = [];
      for (let k = 0; k <= 10; k++) pts.push(edge(lerp(a0, a1, k / 10), kb + .02, s));
      el("path", { d: ptsD(pts), fill: "none", stroke: col, "stroke-width": 1.3 }, arcs);
      for (let k = 1; k < 4; k++){ const a = lerp(a0, a1, k / 4), q0 = edge(a, kb + .02, s), q1 = edge(a, .95, s); el("path", { d: `M${q0[0]} ${q0[1]} L${q1[0]} ${q1[1]}`, stroke: col, "stroke-width": .9, opacity: .85 }, arcs); }
    }
  };
  branch(HA, C("--art"), 0); branch(HV, C("--vein"), .035);
  const artD = `M560 ${HA[1] - 30} C470 ${HA[1] - 30} 420 ${HA[1]} ${HA[0]} ${HA[1]}`, veinD = `M${HV[0]} ${HV[1]} C420 ${HV[1]} 470 ${HV[1] + 26} 560 ${HV[1] + 26}`;
  const art = el("path", { d: artD, fill: "none", stroke: C("--art"), "stroke-width": 9, "stroke-linecap": "round" }, vg);
  el("path", { d: artD, class: "k-hit", "data-part": "renalArtery" }, vg);
  const vein = el("path", { d: veinD, fill: "none", stroke: C("--vein"), "stroke-width": 11, "stroke-linecap": "round" }, vg);
  el("path", { d: veinD, class: "k-hit", "data-part": "renalVein" }, vg);
  const artPts = sample(art, 3), veinPts = sample(vein, 3);
  /* labels with leader lines */
  const lab = el("g", {}, kFig);
  const L = [
    ["capsule", "Capsule", edge(2.35, 1, s), [16, 70]], ["cortex", "Cortex", edge(2.55, .9, s), [16, 120]],
    ["column", "Renal column", edge((phiOf(2) + phiOf(3)) / 2, .7, s), [16, 178]], ["pyramid", "Pyramid", mids[4].map((v, k) => lerp(v, apex[4][k], .35)), [16, 300]],
    ["papilla", "Papilla", apex[5], [16, 380]], ["minorCalyx", "Minor calyx", minorEnds[6], [16, 440]],
    ["adrenal", "Adrenal gland", [top[0] + 30, top[1] - 14], [446, 26]], ["majorCalyx", "Major calyx", J[0], [446, 118]],
    ["renalArtery", "Renal artery", at(artPts, .25), [446, HA[1] - 62]], ["renalVein", "Renal vein", at(veinPts, .8), [446, HV[1] + 62]],
    ["pelvis", "Renal pelvis", [P0[0] + 14, P0[1] + 14], [446, 390]], ["ureter", "Ureter", at(uPts.map(q => [q[0], q[1]]), .7), [446, 470]]
  ];
  L.forEach(([part, name, a, [x, y]]) => {
    const right = x > 300, tx = right ? x : x;
    el("path", { d: `M${a[0]} ${a[1]} L${right ? x - 4 : x + 4 + name.length * 6.2} ${y - 4}`, class: "k-lead" }, lab);
    const t = el("text", { x: tx, y, class: "k-label" }, lab); t.textContent = name; t.dataset.for = part;
  });
  /* dynamic layer */
  const dyn = el("g", {}, kFig);
  kDyn = { inner, urinePaths, artPts, veinPts, dyn, drops: [], blood: [], acc: 0, bacc: 0 };
  O.bindParts(kFig);
}
function animateKidney(dt){
  if (!kDyn) return;
  const D = Kid.K.D, R = Kid.stat(); if (!D) return;
  /* collecting-system contents tinted by the urine */
  const col = urineColor(D.uosm, .85);
  if (kDyn.col !== col){ kDyn.col = col; kDyn.inner.forEach(n => { n.style.stroke = lerpColor(C("--calyx"), col); }); }
  /* urine drops */
  const rate = clamp(3 * Math.sqrt(D.V), .3, 16);
  kDyn.acc += dt * rate;
  while (kDyn.acc > 1){ kDyn.acc -= 1; const path = kDyn.urinePaths[Math.floor(rnd() * NPYR)]; kDyn.drops.push({ path, s: 0, j: (rnd() - .5) * 4, n: el("circle", { r: 3, fill: urineColor(D.uosm), stroke: C("--capsule"), "stroke-width": .8 }, kDyn.dyn) }); }
  const v = 42 * clamp(Math.pow(D.V, .25), .5, 2);
  kDyn.drops = kDyn.drops.filter(d => {
    d.s += v * dt; const pts = d.path, i = Math.floor(d.s / 2);
    if (i >= pts.length){ d.n.remove(); return false; }
    const q = pts[i]; d.n.setAttribute("cx", (q[0] + q[2] * d.j).toFixed(1)); d.n.setAttribute("cy", (q[1] + q[3] * d.j).toFixed(1)); return true;
  });
  /* blood in the renal artery and vein */
  kDyn.bacc += dt * 5 * clamp(R.RBF / 1065, .1, 2);
  while (kDyn.bacc > 1){ kDyn.bacc -= 1;
    kDyn.blood.push({ pts: kDyn.artPts, s: 0, n: el("circle", { r: 2.4, fill: C("--surface"), opacity: .8 }, kDyn.dyn) });
    kDyn.blood.push({ pts: kDyn.veinPts, s: 0, n: el("circle", { r: 2.6, fill: C("--surface"), opacity: .65 }, kDyn.dyn) });
  }
  const bv = 90 * clamp(R.RBF / 1065, .2, 1.8);
  kDyn.blood = kDyn.blood.filter(b => {
    b.s += bv * dt; const i = Math.floor(b.s / 3);
    if (i >= b.pts.length){ b.n.remove(); return false; }
    b.n.setAttribute("cx", b.pts[i][0].toFixed(1)); b.n.setAttribute("cy", b.pts[i][1].toFixed(1)); return true;
  });
}
function lerpColor(a, b){ return `color-mix(in srgb, ${a} 45%, ${b})`; }
