// Reference anatomy and animation copied from organs/lungs.html.
const seeded = (s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(97);
const LUNG_R = "M250 92 C222 70 172 80 142 140 C112 210 92 320 88 420 C86 470 102 498 142 498 C182 494 232 474 262 460 C266 380 262 300 258 232 C256 172 262 112 250 92 Z";
const LUNG_L = "M310 94 C338 72 388 82 418 140 C448 210 468 320 472 430 C474 480 458 504 420 504 C390 500 352 490 330 478 C334 446 344 424 352 404 C330 384 312 362 306 332 C300 282 302 222 304 172 C304 132 300 110 310 94 Z";
const LOBES = {
  rul: ["r", "M40 30 L300 30 L300 290 L260 290 C210 292 150 296 94 304 L40 304 Z"],
  rml: ["r", "M94 304 C150 296 210 292 260 290 L300 290 L300 600 L210 600 L200 486 C160 420 120 360 92 300 Z"],
  rll: ["r", "M40 304 L94 304 L92 300 C120 360 160 420 200 486 L210 600 L40 600 Z"],
  lul: ["l", "M300 30 L520 30 L520 262 L470 262 C440 340 410 420 372 498 L360 600 L300 600 Z"],
  lll: ["l", "M470 262 L520 262 L520 600 L360 600 L372 498 C410 420 440 340 470 262 Z"]
};
const FISSURES = ["M92 300 C120 360 160 420 200 486", "M94 304 C150 296 210 292 260 290", "M470 262 C440 340 410 420 372 498"];
const DIA = { healthy: "M80 462 C84 500 112 510 146 508 C190 504 236 484 264 470 C282 484 302 488 326 484 C360 498 392 512 424 514 C462 514 478 498 482 466",
  flat: "M80 486 C86 512 112 520 146 520 C190 520 236 512 264 506 C282 512 302 514 326 512 C360 516 392 522 424 522 C462 522 478 512 482 490" };
const HEART = "M300 336 C270 330 236 348 226 380 C214 420 240 462 290 478 C340 488 372 464 376 430 C380 392 356 352 300 336 Z";
const anat = { svg: $("#anatomyFig") };
(() => {
  const svg = anat.svg, defs = el("defs", {}, svg);
  const cr = el("clipPath", { id: "clipR" }, defs); el("path", { d: LUNG_R }, cr);
  const cl = el("clipPath", { id: "clipL" }, defs); el("path", { d: LUNG_L }, cl);
  const pat = el("pattern", { id: "fib", width: 9, height: 9, patternUnits: "userSpaceOnUse" }, defs);
  el("path", { d: "M0 4 Q2 0 4 4 T9 4 M4 0 Q8 4 4 9", fill: "none", stroke: "var(--lung-line)", "stroke-width": 1.1, opacity: .8 }, pat);
  /* heart behind */
  el("path", { d: HEART, class: "l-heart", "data-part": "heart" }, svg);
  /* lungs (transformed as they breathe) */
  const lungs = el("g", {}, svg); anat.lungs = lungs;
  el("path", { d: LUNG_R, class: "l-pleura", "data-part": "pleura" }, lungs);
  el("path", { d: LUNG_L, class: "l-pleura", "data-part": "pleura" }, lungs);
  const gR = el("g", { "clip-path": "url(#clipR)" }, lungs), gL = el("g", { "clip-path": "url(#clipL)" }, lungs);
  anat.lobes = {};
  for (const [id, [side, d]] of Object.entries(LOBES)) anat.lobes[id] = el("path", { d, class: "l-lobe", fill: id === "rml" || id === "lll" ? "var(--lung-2)" : "var(--lung)", "data-part": id }, side === "r" ? gR : gL);
  anat.consol = el("path", { d: "M92 330 C130 380 170 440 196 482 L130 498 C100 480 90 440 92 330 Z", fill: "var(--consol)", opacity: 0, "pointer-events": "none" }, gR);
  anat.fib = [el("rect", { x: 40, y: 60, width: 260, height: 460, fill: "url(#fib)", opacity: 0, "pointer-events": "none" }, gR), el("rect", { x: 300, y: 60, width: 220, height: 460, fill: "url(#fib)", opacity: 0, "pointer-events": "none" }, gL)];
  anat.bullae = el("g", { opacity: 0, "pointer-events": "none" }, lungs);
  [[170, 130, 16], [200, 170, 11], [380, 135, 15], [408, 180, 10], [140, 210, 9], [430, 230, 9]].forEach(([x, y, r]) => el("circle", { cx: x, cy: y, r, fill: "var(--bg)", stroke: "var(--lung-line)", "stroke-width": 1 }, anat.bullae));
  FISSURES.forEach(d => el("path", { d, class: "l-fissure", "data-part": "fissures" }, d.startsWith("M470") ? gL : gR));
  el("path", { d: LUNG_R, class: "l-out" }, lungs); el("path", { d: LUNG_L, class: "l-out" }, lungs);
  /* blood vessels: pulmonary trunk from the heart to each hilum, branching */
  const vs = el("g", { class: "l-vessels" }, lungs); anat.vessels = vs;
  const art = ["M298 344 C296 312 290 290 280 280 C266 274 248 276 236 284", "M280 280 C300 270 320 274 334 286",
    "M236 284 C210 300 180 330 160 380 M236 284 C214 270 190 246 176 210 M236 284 C224 320 220 360 226 420",
    "M334 286 C360 300 390 330 410 380 M334 286 C356 270 380 250 394 214 M334 286 C350 330 360 370 360 420"];
  const vein = ["M310 352 C290 330 264 320 244 318 C220 320 196 342 178 400 M244 318 C220 300 200 280 186 250",
    "M318 350 C330 330 340 322 350 322 C376 330 398 360 416 410 M350 322 C374 300 392 282 404 256"];
  art.forEach(d => { el("path", { d, class: "v-co2", "stroke-width": d.startsWith("M298") ? 9 : 5, opacity: .85, "data-part": "pulmonaryArteries" }, vs); });
  vein.forEach(d => { el("path", { d, class: "v-o2", "stroke-width": 4.5, opacity: .85, "data-part": "pulmonaryVeins" }, vs); });
  anat.clot = el("circle", { cx: 214, cy: 336, r: 8, fill: "var(--clot)", stroke: "var(--surface)", "stroke-width": 2, opacity: 0, "pointer-events": "none" }, vs);
  /* airway tree */
  const tree = el("g", {}, lungs); anat.tree = tree;
  const segs = [];
  const add = (x0, y0, x1, y1, w, part, clip) => segs.push({ x0, y0, x1, y1, w, part, clip });
  add(280, 30, 280, 206, 18, "trachea");
  add(278, 204, 228, 262, 13, "mainBronchi"); add(282, 204, 338, 266, 11, "mainBronchi");
  const lobar = [[228, 262, 178, 210, "r"], [228, 262, 214, 318, "r"], [214, 318, 238, 372, "r"], [214, 318, 172, 386, "r"],
    [338, 266, 386, 212, "l"], [338, 266, 366, 330, "l"], [366, 330, 340, 392, "l"], [366, 330, 404, 392, "l"]];
  const grow = (x, y, ang, len, w, gen, side) => {
    if (gen > 4) return;
    const x1 = x + Math.cos(ang) * len, y1 = y + Math.sin(ang) * len;
    add(x, y, x1, y1, w, gen < 2 ? "bronchi" : "bronchioles", side);
    const spread = .5 - gen * .05;
    grow(x1, y1, ang - spread + (seeded() - .5) * .2, len * .74, w * .72, gen + 1, side);
    grow(x1, y1, ang + spread + (seeded() - .5) * .2, len * .74, w * .72, gen + 1, side);
  };
  lobar.forEach(([x0, y0, x1, y1, side], i) => {
    const w = i % 2 === 1 && i < 4 ? 9 : 7;
    add(x0, y0, x1, y1, w, "bronchi", side);
    if ((side === "r" && (i === 0 || i === 2 || i === 3)) || (side === "l" && i !== 5)) grow(x1, y1, Math.atan2(y1 - y0, x1 - x0), 34, w * .75, 1, side);
  });
  const airG = { r: el("g", { "clip-path": "url(#clipR)" }, tree), l: el("g", { "clip-path": "url(#clipL)" }, tree), n: el("g", {}, tree) };
  for (const pass of [0, 1]) segs.forEach(s => {
    const g = s.clip ? airG[s.clip] : airG.n, d = `M${s.x0.toFixed(1)} ${s.y0.toFixed(1)} L${s.x1.toFixed(1)} ${s.y1.toFixed(1)}`;
    el("path", { d, class: pass ? "l-air-in" : "l-air", "stroke-width": pass ? s.w : s.w + 2.5, "data-part": s.part }, g);
  });
  for (let y = 44; y < 196; y += 11) el("line", { x1: 272, x2: 288, y1: y, y2: y + 2, class: "l-ring", "pointer-events": "none" }, airG.n);
  el("circle", { cx: 280, cy: 206, r: 8, fill: "transparent", "data-part": "carina" }, airG.n);
  /* air dots ride six routes from the mouth to a lobe */
  const routes = [[[280, 30], [280, 206], [228, 262], [178, 210], [150, 180]], [[280, 30], [280, 206], [228, 262], [214, 318], [238, 372], [250, 410]],
    [[280, 30], [280, 206], [228, 262], [214, 318], [172, 386], [150, 430]], [[280, 30], [280, 206], [338, 266], [386, 212], [410, 186]],
    [[280, 30], [280, 206], [338, 266], [366, 330], [340, 392], [338, 430]], [[280, 30], [280, 206], [338, 266], [366, 330], [404, 392], [420, 430]]];
  const dg = el("g", { class: "l-airdots", "pointer-events": "none" }, lungs);
  anat.dots = [];
  routes.forEach((pts, r) => {
    const len = []; let tot = 0; for (let i = 1; i < pts.length; i++){ const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); len.push(l); tot += l; }
    for (let k = 0; k < 6; k++) anat.dots.push({ pts, len, tot, off: (k / 6 + r * .07) % 1, c: el("circle", { r: 3.6, "stroke-width": 1 }, dg) });
  });
  /* diaphragm, ribs */
  anat.dia = el("path", { d: DIA.healthy, class: "l-dia", "data-part": "diaphragm" }, svg);
  const ribs = el("g", { class: "l-ribs" }, svg); anat.ribs = [];
  for (let k = 0; k < 7; k++){
    const y = 110 + k * 50, g = el("g", {}, ribs);
    el("path", { d: `M268 ${y} C200 ${y - 34} 110 ${y - 18} 76 ${y + 46}`, class: "l-rib", "data-part": "ribs" }, g);
    el("path", { d: `M292 ${y} C360 ${y - 34} 450 ${y - 18} 484 ${y + 46}`, class: "l-rib", "data-part": "ribs" }, g);
    anat.ribs.push({ g, y });
  }
  /* labels */
  for (const [t, x, y, cls] of [["Trachea", 300, 60, ""], ["Right lung", 60, 120, ""], ["Left lung", 500, 120, ""], ["Diaphragm", 500, 540, ""], ["Heart", 300, 450, "in"]]){
    const n = el("text", { x, y, class: "l-label " + cls, "text-anchor": x > 400 ? "end" : x < 100 ? "start" : "middle" }, svg); n.textContent = t;
  }
  O.bindParts(svg);
  const tools = $("#anatomy [data-tools]");
  const s = document.createElement("span"); s.textContent = "Show"; tools.appendChild(s);
  const mk = (label, cls) => { const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = label; b.setAttribute("aria-pressed", "true"); b.onclick = () => { const v = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", String(v)); svg.classList.toggle(cls, !v); }; tools.appendChild(b); };
  mk("Air", "hide-air"); mk("Blood vessels", "hide-vessels"); mk("Ribs", "hide-ribs"); mk("Labels", "hide-labels");
})();
function animateAnatomy(){
  const S = Lung.S, c = Lung.cond();
  const base = Math.cbrt(c.tlc / 6), sy = base * (1 + .055 * S.V), sx = base * (1 + .02 * S.V);
  anat.lungs.setAttribute("transform", `translate(280 80) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(-280 -80)`);
  const dy = (470 - 80) * (sy - 1);
  anat.dia.setAttribute("transform", `translate(0 ${dy.toFixed(1)})`);
  anat.ribs.forEach(({ g, y }) => g.setAttribute("transform", `translate(0 ${((y - 80) * (sy - 1) * .3).toFixed(1)})`));
  /* air: dots shuttle in and out with the volume of the lungs */
  const vt = Math.max(.3, S.VTt), fresh = S.flow > 0;
  for (const d of anat.dots){
    let u = (d.off + .55 * S.V / vt * .5) % 1; if (u < 0) u += 1;
    let s = u * d.tot, i = 0; while (i < d.len.length - 1 && s > d.len[i]){ s -= d.len[i]; i++; }
    const a = d.pts[i], b = d.pts[i + 1], k = clamp(s / d.len[i]);
    const x = lerp(a[0], b[0], k), y = lerp(a[1], b[1], k);
    d.c.setAttribute("cx", x.toFixed(1)); d.c.setAttribute("cy", y.toFixed(1));
    d.c.setAttribute("fill", fresh ? "var(--air)" : "var(--air-used)"); d.c.setAttribute("stroke", "var(--surface)");
  }
}
function renderAnatomyCondition(){
  const id = Lung.S.cond;
  anat.consol.setAttribute("opacity", id === "pneumonia" ? .85 : 0);
  anat.fib.forEach(r => r.setAttribute("opacity", id === "fibrosis" ? .9 : 0));
  anat.bullae.setAttribute("opacity", id === "copd" ? 1 : 0);
  anat.clot.setAttribute("opacity", id === "pe" ? 1 : 0);
  anat.dia.setAttribute("d", id === "copd" ? DIA.flat : DIA.healthy);
}
