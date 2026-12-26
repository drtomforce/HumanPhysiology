// The deep dive's 2D conduction figure, copied unchanged from organs/heart.html.
// It is the reference: both figures read the same `Heart` at the same moment.
const NS = "http://www.w3.org/2000/svg";
/* copy */
function el(tag, attrs = {}, parent){ const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
/* =========================================================================
   GEOMETRY: frontal section (shared by the anatomy and conduction figures)
   ========================================================================= */
const G = {
  out: "M150 196 C128 230 124 290 138 330 C150 368 182 408 222 446 C266 490 326 538 378 548 C424 556 470 524 484 476 C500 424 500 360 486 314 C478 288 466 266 458 246 C452 216 432 194 402 186 L344 182 L300 204 L262 190 C214 180 168 182 150 196 Z",
  ra: "M162 212 C146 242 144 290 158 322 C176 334 218 336 252 328 L258 234 C238 208 190 200 162 212 Z",
  rv: "M172 344 C186 390 224 432 266 466 C294 488 318 498 328 484 C318 440 304 392 296 350 L300 222 L266 222 L260 338 Z",
  la: "M356 208 C384 192 432 196 448 222 C458 248 454 276 442 292 L362 296 C352 270 350 232 356 208 Z",
  lv: "M318 302 L442 300 C456 340 456 404 444 446 C432 486 408 510 386 512 C364 514 350 498 344 474 C336 430 332 360 318 302 Z",
  septum: "M300 222 L318 302 C332 360 336 430 344 474 C340 486 334 490 328 484 C318 440 304 392 296 350 Z",
  ao: "M339 302 C339 240 336 168 342 118 C348 78 404 62 438 82 C458 94 466 122 466 150 L466 282",
  aoBranches: ["M362 80 L352 20", "M398 68 L398 14", "M430 78 L446 18"],
  svc: "M180 214 L180 36", ivc: "M160 318 C150 350 148 392 152 444",
  pt: "M283 224 C282 186 300 158 336 146 C356 140 376 140 394 144", lpa: "M386 144 C426 142 470 152 512 166", rpa: "M334 146 C290 132 214 128 126 140",
  pvs: ["M452 222 L520 204", "M454 266 L522 274"],
  valves: {
    tricuspid: { a: [178, 334], b: [254, 330], open: [[196, 378], [236, 376]], shut: [216, 338], kind: "av", side: "r" },
    pulmonaryValve: { a: [266, 222], b: [300, 222], open: [[268, 190], [298, 190]], shut: [283, 214], kind: "sl", side: "r" },
    mitral: { a: [364, 300], b: [442, 298], open: [[384, 346], [424, 344]], shut: [403, 304], kind: "av", side: "l" },
    aorticValve: { a: [320, 300], b: [358, 300], open: [[322, 266], [356, 266]], shut: [339, 292], kind: "sl", side: "l" }
  },
  paps: [{ c: [432, 452], rx: 9, ry: 20, rot: -25, tip: [430, 434], to: ["mitral", 1] }, { c: [364, 474], rx: 8, ry: 18, rot: 20, tip: [366, 458], to: ["mitral", 0] },
         { c: [236, 446], rx: 7, ry: 16, rot: -30, tip: [240, 432], to: ["tricuspid", 0] }, { c: [236, 446], rx: 0, ry: 0, rot: 0, tip: [240, 432], to: ["tricuspid", 1] }],
  moderator: "M300 420 C270 426 240 436 214 448",
  flow: {
    r: [{ d: "M180 40 L180 220 C186 250 200 292 214 334", q: "in" }, { d: "M216 338 C226 390 250 430 282 440", q: "mv" },
        { d: "M282 440 C292 410 286 340 283 226", q: "av" }, { d: "M283 222 C282 186 300 158 336 146 C356 140 376 140 394 144 C430 142 470 152 512 166", q: "out" }],
    l: [{ d: "M520 204 L452 222 C430 236 412 262 404 300", q: "in" }, { d: "M404 304 C410 380 400 450 386 480", q: "mv" },
        { d: "M386 480 C360 470 346 400 339 300", q: "av" }, { d: "M339 300 C339 240 336 168 342 118 C348 78 404 62 438 82 C458 94 466 122 466 150 L466 282", q: "out" }]
  },
  cond: {
    sa: [178, 216], av: [250, 318],
    internodal: ["M184 222 C214 228 240 262 248 312", "M176 224 C190 262 220 296 246 316", "M170 220 C160 270 186 312 244 320"],
    bachmann: "M188 210 C240 188 320 186 410 206",
    his: "M254 320 C270 326 290 330 306 334",
    rbb: "M306 336 C302 370 304 400 302 420 C276 428 244 438 216 450 M302 420 C306 440 312 460 318 478",
    lbb: "M308 334 C322 346 332 362 338 380 M338 380 C370 384 410 410 428 436 M338 380 C344 410 354 440 364 458",
    purkinje: ["M318 478 C330 500 350 512 372 516", "M364 458 C368 490 384 506 404 504", "M428 436 C446 418 452 380 450 344", "M404 504 C428 492 446 466 452 438",
      "M216 450 C234 466 256 478 284 484", "M216 450 C198 420 184 386 178 352", "M450 344 L448 312", "M372 516 L376 500", "M284 484 L278 470", "M178 352 L190 350", "M452 438 L440 432"],
    pulse: { inter: "M178 216 C190 262 220 296 250 318", his: "M250 318 C270 326 290 330 306 334",
      rbb: "M306 336 C302 370 304 400 302 420 C276 428 244 438 216 450", laf: "M308 334 C322 346 332 362 338 380 C370 384 410 410 428 436",
      lpf: "M308 334 C322 346 332 362 338 380 C344 410 354 440 364 458", bach: "M188 210 C240 188 320 186 410 206" }
  }
};
const LABELS = [["RA", 200, 252], ["RV", 238, 410], ["LA", 404, 250], ["LV", 398, 420]];
const OUT_LABELS = [["Superior vena cava", 204, 30, "start"], ["Inferior vena cava", 66, 420, "middle"], ["Aorta", 404, 112, "middle"],
  ["Pulmonary arteries", 70, 120, "middle"], ["Pulmonary", 524, 298, "middle"], ["veins", 524, 311, "middle"]];

function buildSection(svg, mode){
  const cond = mode === "conduction", pre = svg.id;
  svg.innerHTML = "";
  const defs = el("defs", {}, svg);
  /* back: vessels behind the heart */
  const back = el("g", { class: "h-ves" }, svg);
  el("path", { d: G.rpa, class: "v-wall", "stroke-width": 26 }, back);
  el("path", { d: G.rpa, class: "v-co2", "stroke-width": 20, "data-part": "pulmonaryTrunk" }, back);
  el("path", { d: "M466 150 L466 282", class: "v-wall", "stroke-width": 38 }, back);
  el("path", { d: "M466 150 L466 282", class: "v-o2", "stroke-width": 30, "data-part": "aorta" }, back);
  G.pvs.forEach(d => { el("path", { d, class: "v-wall", "stroke-width": 19 }, back); el("path", { d, class: "v-o2", "stroke-width": 13, "data-part": "pulmonaryVeins" }, back); });
  el("path", { d: G.ivc, class: "v-wall", "stroke-width": 34 }, back);
  el("path", { d: G.ivc, class: "v-co2", "stroke-width": 27, "data-part": "ivc" }, back);
  /* pericardium and heart */
  const body = el("g", { class: "h-body" }, svg);
  el("path", { d: G.out, class: "h-peri", "data-part": "pericardium" }, body);
  el("path", { d: G.out, class: "h-myo", "data-part": "myocardium" }, body);
  el("path", { d: G.septum, class: "h-septum", "data-part": "septum" }, body);
  const cav = {};
  for (const [k, cls, part] of [["ra", "h-co2", "ra"], ["rv", "h-co2", "rv"], ["la", "h-o2", "la"], ["lv", "h-o2", "lv"]])
    cav[k] = el("path", { d: G[k], class: cls, "data-part": part }, body);
  el("path", { d: G.moderator, class: "h-band", "data-part": "moderator" }, body);
  const paps = G.paps.map(p => p.rx ? el("ellipse", { cx: p.c[0], cy: p.c[1], rx: p.rx, ry: p.ry, transform: `rotate(${p.rot} ${p.c[0]} ${p.c[1]})`, class: "h-pap", "data-part": "papillary" }, body) : null);
  const chords = G.paps.map(() => el("line", { class: "h-chord" }, body));
  /* vessels in front */
  const front = el("g", { class: "h-ves" }, svg);
  el("path", { d: G.svc, class: "v-wall", "stroke-width": 40 }, front);
  el("path", { d: G.svc, class: "v-co2", "stroke-width": 32, "data-part": "svc" }, front);
  el("path", { d: G.ao.replace(" L466 282", ""), class: "v-wall", "stroke-width": 44 }, front);
  G.aoBranches.forEach(d => { el("path", { d, class: "v-wall", "stroke-width": 18 }, front); el("path", { d, class: "v-o2", "stroke-width": 12, "data-part": "aorta" }, front); });
  el("path", { d: G.ao.replace(" L466 282", ""), class: "v-o2", "stroke-width": 36, "data-part": "aorta" }, front);
  el("path", { d: G.lpa, class: "v-wall", "stroke-width": 28 }, front);
  el("path", { d: G.lpa, class: "v-co2", "stroke-width": 21, "data-part": "pulmonaryTrunk" }, front);
  el("path", { d: G.pt, class: "v-wall", "stroke-width": 40 }, front);
  el("path", { d: G.pt, class: "v-co2", "stroke-width": 32, "data-part": "pulmonaryTrunk" }, front);
  /* valves */
  const valves = {};
  for (const [id, v] of Object.entries(G.valves)){
    const g = el("g", { "data-part": id }, svg);
    el("path", { d: `M${v.a} L${v.b}`, class: "h-valve-hit", "stroke-width": 24 }, g);
    valves[id] = { v, l1: el("line", { class: "h-valve" }, g), l2: el("line", { class: "h-valve" }, g), open: 0 };
  }
  /* blood flow */
  const flow = el("g", { class: "h-flow" }, svg);
  /* labels */
  const lab = el("g", {}, svg);
  LABELS.forEach(([t, x, y]) => { const n = el("text", { x, y, class: "h-label", "text-anchor": "middle" }, lab); n.textContent = t; });
  OUT_LABELS.forEach(([t, x, y, a]) => { const n = el("text", { x, y, class: "h-label out h-ves", "text-anchor": a }, lab); n.textContent = t; });
  /* wall-layers inset (anatomy only) */
  if (!cond){
    const ins = el("g", { transform: "translate(16 470)" }, svg);
    const t0 = el("text", { x: 0, y: 0, class: "h-label out", "font-size": 11 }, ins); t0.textContent = "Wall layers";
    [["Fibrous pericardium", "pericardium", "var(--peri)", 8], ["Epicardium", "epicardium", "var(--fat)", 7], ["Myocardium", "myocardium", "var(--myo)", 26], ["Endocardium", "endocardium", "var(--valve)", 5]]
      .reduce((y, [name, part, fill, h]) => {
        el("rect", { x: 0, y, width: 26, height: h, fill, "data-part": part, rx: 2 }, ins);
        const n = el("text", { x: 34, y: y + h / 2 + 4, class: "h-label out", "font-size": 11 }, ins); n.textContent = name;
        return y + h + 6;
      }, 10);
  }
  /* conduction system */
  let condRefs = null;
  if (cond){
    const c = G.cond;
    const cp1 = el("clipPath", { id: pre + "-ca" }, defs), cp2 = el("clipPath", { id: pre + "-cv" }, defs);
    const waveA = el("circle", { cx: c.sa[0], cy: c.sa[1], r: 0 }, cp1), waveV = el("circle", { cx: 330, cy: 440, r: 0 }, cp2);
    const gA = el("g", { "clip-path": `url(#${pre}-ca)`, class: "wave" }, svg), gV = el("g", { "clip-path": `url(#${pre}-cv)`, class: "wave" }, svg);
    for (const k of ["ra", "la"]) el("path", { d: G[k], fill: "var(--wave-a)" }, gA);
    for (const k of ["rv", "lv", "septum"]) el("path", { d: G[k], fill: "var(--wave-v)" }, gV);
    const cg = el("g", {}, svg);
    const sides = { l: [], r: [] };   /* what each bundle branch feeds */
    const part = (d, id, thin, side) => { el("path", { d, class: "cond-hit", "data-part": id }, cg); const p = el("path", { d, class: "cond-path" + (thin ? " thin" : ""), "data-part": id }, cg); if (side) sides[side].push(p); };
    c.internodal.forEach(d => part(d, "internodal", true));
    part(c.bachmann, "bachmann", true);
    part(c.his, "his"); part(c.rbb, "rbb", false, "r"); part(c.lbb, "lbb", false, "l");
    c.purkinje.forEach((d, i) => part(d, "purkinje", true, [1, 2, 3, 6, 10].includes(i) ? "l" : "r"));
    const sa = el("ellipse", { cx: c.sa[0], cy: c.sa[1], rx: 12, ry: 8, transform: `rotate(-20 ${c.sa[0]} ${c.sa[1]})`, class: "cond-node", "data-part": "saNode" }, cg);
    const av = el("ellipse", { cx: c.av[0], cy: c.av[1], rx: 11, ry: 7, class: "cond-node", "data-part": "avNode" }, cg);
    const pulses = {};
    for (const [k, d] of Object.entries(c.pulse)){ const p = el("path", { d, fill: "none", stroke: "none" }, cg); pulses[k] = { p, len: p.getTotalLength(), dot: el("circle", { r: 5.5, fill: "#fff", stroke: "var(--cond-line)", "stroke-width": 2, opacity: 0, "pointer-events": "none" }, svg) }; }
    const bars = [el("path", { class: "cond-bar halo" }, svg), el("path", { class: "cond-bar" }, svg)];
    for (const [t, x, y, a] of [["SA node", 150, 196, "end"], ["AV node", 236, 300, "end"], ["Bundle of His", 300, 352, "end"], ["Purkinje fibres", 470, 540, "start"],
      ["Bachmann’s bundle", 262, 160, "middle"], ["Left bundle", 526, 398, "middle"], ["branch", 526, 411, "middle"], ["Right bundle branch", 140, 470, "end"], ["Moderator band", 186, 500, "end"]]){
      const n = el("text", { x, y, class: "h-label out", "text-anchor": a, "font-size": 11.5 }, lab); n.textContent = t;
    }
    /* lines to the parts whose names stand off */
    for (const d of ["M258 165 L252 189", "M492 397 L418 420", "M144 466 L302 392", "M190 496 L238 446"]) el("path", { d, class: "h-label cond-lead" }, lab);
    condRefs = { waveA, waveV, gA, gV, sa, av, pulses, sides, bars };
  }
  /* flow particles */
  const routes = {};
  for (const side of ["r", "l"]){
    const segs = G.flow[side].map(s => { const p = el("path", { d: s.d, fill: "none", stroke: "none" }, flow); return { p, q: s.q, len: p.getTotalLength() }; });
    const total = segs.reduce((a, s) => a + s.len, 0), n = cond ? 0 : 24;
    const dots = [];
    for (let i = 0; i < n; i++){
      let d = (i + .5) / n * total, k = 0; while (d > segs[k].len){ d -= segs[k].len; k++; }
      dots.push({ k, s: d, c: el("circle", { r: 4, fill: side === "r" ? "#c9cdf5" : "#ffd1d4", stroke: side === "r" ? "var(--blood-co2)" : "var(--blood-o2)", "stroke-width": 1.2 }, flow) });
    }
    routes[side] = { segs, dots };
  }
  O.bindParts(svg);
  return { svg, cav, valves, paps, chords, flow, routes, cond: condRefs };
}

/* animate a section figure from the heart's state */
function animateSection(f, dt){
  const S = Heart.S;
  /* chamber volumes → size (both sides share the left heart's timing) */
  const kv = Math.cbrt(clamp(S.Vlv / 130, .3, 1.3)), ka = Math.cbrt(clamp(S.Vla / 65, .4, 1.6));
  const sc = (n, cx, cy, k, ky = k) => n.setAttribute("transform", `translate(${cx} ${cy}) scale(${k.toFixed(3)} ${ky.toFixed(3)}) translate(${-cx} ${-cy})`);
  sc(f.cav.lv, 392, 330, lerp(1, kv, .9), kv); sc(f.cav.rv, 240, 360, lerp(1, kv, .7), kv);
  sc(f.cav.la, 404, 296, ka, lerp(1, ka, .8)); sc(f.cav.ra, 206, 330, ka, lerp(1, ka, .8));
  /* valves: AV valves open with filling, semilunar valves with ejection */
  for (const [id, V] of Object.entries(f.valves)){
    const target = V.v.kind === "av" ? (S.Qmv > 2 ? 1 : 0) : (S.Qav > 2 ? 1 : 0);
    V.open = lerp(V.open, target, 1 - Math.exp(-(dt || .016) / .018));
    const o = V.open, v = V.v;
    const t1 = [lerp(v.shut[0], v.open[0][0], o), lerp(v.shut[1], v.open[0][1], o)], t2 = [lerp(v.shut[0], v.open[1][0], o), lerp(v.shut[1], v.open[1][1], o)];
    V.l1.setAttribute("x1", v.a[0]); V.l1.setAttribute("y1", v.a[1]); V.l1.setAttribute("x2", t1[0]); V.l1.setAttribute("y2", t1[1]);
    V.l2.setAttribute("x1", v.b[0]); V.l2.setAttribute("y1", v.b[1]); V.l2.setAttribute("x2", t2[0]); V.l2.setAttribute("y2", t2[1]);
    V.tips = [t1, t2];
  }
  G.paps.forEach((p, i) => {
    const V = f.valves[p.to[0]], tip = V.tips ? V.tips[p.to[1]] : V.v.shut, ln = f.chords[i];
    ln.setAttribute("x1", p.tip[0]); ln.setAttribute("y1", p.tip[1]); ln.setAttribute("x2", tip[0]); ln.setAttribute("y2", tip[1]);
  });
  /* blood */
  if (f.flow.style.display !== "none" && dt > 0){
    const Q = { in: S.Qpv, mv: S.Qmv, av: S.Qav, out: S.Qav * .6 + S.Qout * .4 };
    for (const side of ["r", "l"]){
      const R = f.routes[side];
      for (const d of R.dots){
        const seg = R.segs[d.k];
        d.s += dt * 38 * Math.sqrt(Math.max(0, Q[seg.q]));
        while (d.s > R.segs[d.k].len){ d.s -= R.segs[d.k].len; d.k = (d.k + 1) % R.segs.length; if (d.k === 0) d.s = 0; }
        const pt = R.segs[d.k].p.getPointAtLength(d.s);
        d.c.setAttribute("cx", pt.x.toFixed(1)); d.c.setAttribute("cy", pt.y.toFixed(1));
      }
    }
  }
}

/* where the last P wave got stuck: Mobitz II fails below the AV node, the others in it */
function blockedAt(S){
  const p = S.rhythm === "afib" || S.rhythm === "saArrest" ? null : [...S.P].reverse().find(p => p.t <= S.t);
  if (!p || p.cond || S.t - p.t >= .5) return null;
  return S.rhythm === "mobitz2" ? (S.t - p.t > p.pr - .045 ? "his" : null) : S.t - p.t > .06 ? "avNode" : null;
}
/* the electrical wave and conduction pulses (conduction figure) */
function animateConduction(f){
  const S = Heart.S, t = S.t, c = f.cond;
  /* atria */
  let ra = 0, ao = 0;
  if (S.rhythm === "afib"){
    const ph = Math.floor(t / .09); const r = mulb(ph);
    c.waveA.setAttribute("cx", 170 + r * 260); c.waveA.setAttribute("cy", 200 + mulb(ph + 7) * 90); ra = 60 + 40 * ((t / .09) % 1); ao = .55;
  } else {
    const p = [...S.P].reverse().find(p => p.t <= t);
    c.waveA.setAttribute("cx", G.cond.sa[0]); c.waveA.setAttribute("cy", G.cond.sa[1]);
    if (p){ const tt = t - p.t; ra = clamp(tt / .09) * 330; ao = tt < .2 ? 1 : 1 - smooth(.2, .3, tt); }
  }
  c.waveA.setAttribute("r", ra.toFixed(1)); c.gA.setAttribute("opacity", ao.toFixed(2));
  /* ventricles */
  const v = [...S.V].reverse().find(v => v.t <= t);
  let rv = 0, vo = 0, ox = 330, oy = 440;
  if (v){
    const tt = t - v.t, qt = Heart.qtFor(v.rr || .88), dur = v.kind === "n" ? .085 : .15;
    if (v.kind === "lbbb"){ ox = 262; oy = 430; } else if (v.kind === "rbbb"){ ox = 360; oy = 430; }
    rv = clamp(tt / dur) * 260; vo = 1 - smooth(qt - .12, qt, tt);
  }
  c.waveV.setAttribute("cx", ox); c.waveV.setAttribute("cy", oy); c.waveV.setAttribute("r", rv.toFixed(1)); c.gV.setAttribute("opacity", vo.toFixed(2));
  /* pulses */
  const show = (k, x) => { const P = c.pulses[k]; if (x == null || x < 0 || x > 1){ P.dot.setAttribute("opacity", 0); return; } const pt = P.p.getPointAtLength(x * P.len); P.dot.setAttribute("cx", pt.x); P.dot.setAttribute("cy", pt.y); P.dot.setAttribute("opacity", 1); };
  const p = S.rhythm === "afib" || S.rhythm === "saArrest" ? null : [...S.P].reverse().find(p => p.t <= t);
  const nextV = S.pend.length ? S.pend[0] : null;
  const vNear = nextV && nextV.t - t < .06 ? nextV : v && t - v.t < .02 ? v : null;
  show("inter", p ? (t - p.t) / .045 : null);
  show("bach", p ? (t - p.t) / .05 : null);
  const hx = vNear ? (t - (vNear.t - .045)) / .015 : null, bx = vNear ? (t - (vNear.t - .03)) / .03 : null;
  show("his", hx); show("rbb", vNear && vNear.kind !== "rbbb" ? bx : null);
  show("laf", vNear && vNear.kind !== "lbbb" ? bx : null); show("lpf", vNear && vNear.kind !== "lbbb" ? bx : null);
  /* nodes glow: SA as it fires, AV while it holds the impulse */
  const saGlow = p ? 1 - smooth(0, .12, t - p.t) : 0;
  const held = p && p.cond && (t - p.t) > .04 && (t - p.t) < p.pr - .03 ? 1 : p && !p.cond && (t - p.t) > .04 && (t - p.t) < .2 ? .6 : 0;
  const own = v && v.junc ? 1 - smooth(.04, .16, t - v.t) : 0, avHold = Math.max(held, own > .05 ? own : 0);   /* own: the AV junction sets this beat itself */
  if (saGlow > .05) c.sa.setAttribute("style", `fill:#fff;filter:drop-shadow(0 0 ${(4 + 8 * saGlow).toFixed(1)}px var(--cond))`); else c.sa.removeAttribute("style");
  if (avHold) c.av.setAttribute("style", `fill:#fff;filter:drop-shadow(0 0 ${(6 * avHold + 2).toFixed(1)}px var(--cond))`); else c.av.removeAttribute("style");
  /* a bar where the impulse stops, and the wiring beyond a blocked branch */
  const stuck = blockedAt(S), at = stuck ? ["his", stuck === "his" ? .5 : .12] : S.rhythm === "lbbb" ? ["laf", .16] : S.rhythm === "rbbb" ? ["rbb", .2] : null;
  let d = "";
  if (at){ const P = c.pulses[at[0]], a = P.p.getPointAtLength((at[1] - .02) * P.len), b = P.p.getPointAtLength((at[1] + .02) * P.len), l = Math.hypot(b.x - a.x, b.y - a.y) || 1, x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, nx = -(b.y - a.y) / l * 11, ny = (b.x - a.x) / l * 11;
    d = `M${(x - nx).toFixed(1)} ${(y - ny).toFixed(1)} L${(x + nx).toFixed(1)} ${(y + ny).toFixed(1)}`; }
  for (const b of c.bars) if (b.getAttribute("d") !== d) b.setAttribute("d", d);
  for (const [side, rhythm] of [["l", "lbbb"], ["r", "rbbb"]]) for (const n of c.sides[side]) n.classList.toggle("dead", S.rhythm === rhythm);
}
function mulb(n){ let a = n * 2654435761 | 0; a ^= a >>> 15; a = Math.imul(a, 2246822519); a ^= a >>> 13; return ((a >>> 0) % 1000) / 1000; }
/* end of copy */
