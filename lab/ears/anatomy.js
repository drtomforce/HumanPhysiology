// The ear in section, from organs/ears.html. Healthy middle ear at rest.
// All three presets lie below the reflex threshold.
const V={labels:true}, P={sound:"talk",me:"normal",mep:0};
const Sim={S:{L:60,C:{reflex:true,reflexAt:85,ptaR:0}}};
const resting={phase:"rest"};
O.state=()=>resting;
const f1=x=>x.toFixed(1), f2=x=>x.toFixed(2);
const PLACES = { quiet: 30, talk: 60, street: 75, concert: 105, phones: 94 };
function soundAt(p){ return p.sound === "day" ? daySound(O.state().hour) : PLACES[p.sound]; }
function label(L, x, y, s, ax, ay, anchor = "start", cls = "p-label halo sm"){
  if (ax !== undefined) el("path", { d: `M${ax} ${ay} L${x + (anchor === "start" ? -3 : anchor === "end" ? 3 : 0)} ${y - 4}`, class: "p-lead" }, L);
  const t = el("text", { x, y, class: cls, "text-anchor": anchor }, L); t.textContent = s; return t;
}
const setA = (n, k, v) => { if (!n) return; if (n.__a === undefined) n.__a = {}; if (n.__a[k] !== v){ n.setAttribute(k, v); n.__a[k] = v; } };
const hit = (g, part, d, w = 12) => el("path", { "data-part": part, d, class: "p-hit", "stroke-width": w }, g);
function along(pts, u){
  const Ls = []; let tot = 0; for (let i = 1; i < pts.length; i++){ const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); Ls.push(d); tot += d; }
  let s = clamp(u) * tot; for (let i = 0; i < Ls.length; i++){ if (s <= Ls[i]){ const k = Ls[i] ? s / Ls[i] : 0; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; } s -= Ls[i]; }
  return pts[pts.length - 1];
}
const pathOf = pts => "M" + pts.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L");
const eFig = $("#earFig"), cFig = $("#cortiFig");
const COCH = { cx: 412, cy: 244, r0: 46, r1: 9, turns: 2.6, a0: Math.PI };
const cochPt = u => { const a = COCH.a0 + u * COCH.turns * 2 * Math.PI, r = lerp(COCH.r0, COCH.r1, u); return [COCH.cx + r * Math.cos(a), COCH.cy + r * Math.sin(a)]; };
const COCH_PTS = Array.from({ length: 121 }, (_, i) => cochPt(i / 120));
const CANALS = [[372, 92, 26, 40, -12, "Anterior"], [412, 118, 34, 22, 32, "Posterior"], [404, 156, 30, 12, -6, "Lateral"]];
const NERVE_PTS = [[COCH.cx, COCH.cy - 4], [470, 226], [530, 206], [598, 196]];
const VNERVE_PTS = [[370, 170], [430, 190], [500, 200], [598, 196]];
let A = {}, K = {};
function buildEar(){
  eFig.innerHTML = "";
  eFig.classList.toggle("hide-labels", !V.labels);
  const g = el("g", {}, eFig), L = el("g", {}, eFig);
  A = { g, waves: [], imp: [] };
  el("defs", {}, eFig).innerHTML = `<clipPath id="meClip"><path d="M240 116 L332 98 L342 120 L338 232 L302 250 L246 214Z"/></clipPath>`;
  /* soft tissue and the temporal bone */
  el("rect", { x: 92, y: 0, width: 508, height: 380, class: "soft" }, g);
  el("path", { d: "M150 34 C260 18 470 20 560 50 L572 330 C470 362 260 366 150 340 Z", class: "bone", "data-part": "temporal" }, g);
  /* mastoid air cells, opening into the middle ear */
  const mg = el("g", { "data-part": "mastoid" }, g);
  for (const [x, y, r] of [[262, 60, 9], [282, 52, 8], [300, 64, 9], [276, 76, 8], [318, 54, 7], [254, 80, 7], [296, 84, 7], [314, 76, 6]]) el("circle", { cx: x, cy: y, r, class: "mast" }, mg);
  el("path", { d: "M300 92 L306 102", class: "mast-l" }, mg);
  /* the outer ear: pinna and ear canal */
  el("path", { d: "M96 58 C44 34 8 86 16 150 C22 196 46 222 60 246 C70 266 62 292 82 304 C92 310 98 300 96 286 Z", class: "pinna", "data-part": "pinna" }, g);
  el("path", { d: "M84 70 C46 64 30 108 38 150 C44 184 60 204 72 226", class: "pinna-l" }, g);
  A.canalWall = el("path", { d: "M92 150 C130 148 190 140 228 130 L240 206 C190 196 130 192 92 190 Z", class: "canal", "data-part": "canal" }, g);
  el("path", { d: "M92 150 C130 148 190 140 228 130 M92 190 C130 192 190 196 240 206", class: "canal-l" }, g);
  el("path", { d: "M140 147 L142 135 M140 193 L142 205", class: "canal-l" }, g);
  for (const x of [104, 116, 128]){ el("circle", { cx: x, cy: 152, r: 2, class: "waxgl", "data-part": "canal" }, g); el("circle", { cx: x, cy: 188, r: 2, class: "waxgl", "data-part": "canal" }, g); }
  A.wax = el("path", { d: "M176 141 C196 136 214 134 226 132 L234 200 C214 196 196 194 176 194 C168 176 168 160 176 141Z", class: "waxplug", opacity: 0, "data-part": "canal" }, g);
  /* the middle ear: an air space with the three ossicles */
  el("path", { d: "M240 116 L332 98 L342 120 L338 232 L302 250 L246 214Z", class: "mecav", "data-part": "middleear" }, g);
  A.fluid = el("rect", { x: 236, y: 170, width: 110, height: 90, class: "effusion", "clip-path": "url(#meClip)", opacity: 0, "data-part": "middleear" }, g);
  /* the Eustachian tube, running down and forward to the back of the nose */
  A.etWall = el("path", { d: "M300 246 C330 280 372 320 430 368", class: "et-wall", "data-part": "eustachian" }, g);
  A.et = el("path", { d: "M300 246 C330 280 372 320 430 368", class: "et-lumen", "data-part": "eustachian" }, g);
  hit(g, "eustachian", "M300 246 C330 280 372 320 430 368", 16);
  A.etAir = [0, 1, 2, 3].map(i => ({ u: i / 4, n: el("circle", { r: 2, class: "air", opacity: 0, "pointer-events": "none" }, g) }));
  /* the eardrum, cone-shaped with its tip (the umbo) pointing inwards */
  A.drum = el("path", { d: "", class: "drum", "data-part": "drum" }, g);
  hit(g, "drum", "M228 130 L240 206", 10);
  A.perf = el("circle", { cx: 236, cy: 186, r: 5, class: "perf", opacity: 0, "pointer-events": "none" }, g);
  const og = el("g", {}, g); A.oss = og;
  A.mi = el("g", {}, og);
  el("path", { d: "M237 180 L249 132", class: "ossic", "data-part": "malleus" }, A.mi);
  el("ellipse", { cx: 253, cy: 120, rx: 9, ry: 12, class: "ossic-b", "data-part": "malleus" }, A.mi);
  el("ellipse", { cx: 269, cy: 118, rx: 9, ry: 8, class: "ossic-b", "data-part": "incus" }, A.mi);
  el("path", { d: "M272 124 L285 166", class: "ossic", "data-part": "incus" }, A.mi);
  A.st = el("g", {}, og);
  el("path", { d: "M287 170 L320 156 M287 172 L320 186", class: "stapes", "data-part": "stapes" }, A.st);
  el("circle", { cx: 287, cy: 171, r: 4, class: "ossic-b", "data-part": "stapes" }, A.st);
  el("rect", { x: 319, y: 153, width: 6, height: 36, rx: 2, class: "ossic-b", "data-part": "stapes" }, A.st);
  A.otoscl = el("g", { opacity: 0, "pointer-events": "none" }, g);
  for (const [x, y] of [[326, 152], [327, 190], [330, 156], [330, 186]]) el("circle", { cx: x, cy: y, r: 4, class: "otoscl" }, A.otoscl);
  /* the middle-ear muscles */
  A.tensor = el("path", { d: "M252 140 C268 128 286 112 304 104", class: "muscle", "data-part": "tensor" }, g);
  hit(g, "tensor", "M252 140 C268 128 286 112 304 104", 10);
  A.stapedius = el("path", { d: "M296 174 C298 190 300 202 302 216", class: "muscle", "data-part": "stapedius" }, g);
  hit(g, "stapedius", "M296 174 C298 190 300 202 302 216", 10);
  /* the windows into the inner ear */
  el("path", { d: "M328 150 L328 192", class: "window", "data-part": "oval" }, g);
  hit(g, "oval", "M328 150 L328 192", 9);
  A.round = el("path", { d: "M338 212 Q344 222 340 232", class: "window", "data-part": "round" }, g);
  hit(g, "round", "M338 212 Q344 222 340 232", 9);
  /* the inner ear: vestibule, semicircular canals and cochlea */
  A.canals = CANALS.map(([x, y, rx, ry, a]) => {
    const tr = `rotate(${a} ${x} ${y})`;
    el("ellipse", { cx: x, cy: y, rx, ry, transform: tr, class: "lab-bone", "data-part": "canals" }, g);
    el("ellipse", { cx: x, cy: y, rx, ry, transform: tr, class: "lab-endo", "data-part": "canals" }, g);
    return { x, y, rx, ry, a, n: el("circle", { r: 3, class: "endo-dot", "pointer-events": "none" }, g) };
  });
  A.debris = el("g", { opacity: 0, "pointer-events": "none" }, g);
  for (let i = 0; i < 5; i++) el("circle", { cx: 434 + (i % 3) * 4, cy: 132 + Math.floor(i / 3) * 4, r: 1.8, class: "otoconia" }, A.debris);
  el("ellipse", { cx: 360, cy: 170, rx: 22, ry: 26, class: "vestib", "data-part": "vestibule" }, g);
  el("ellipse", { cx: 356, cy: 160, rx: 8, ry: 6, class: "macula", "data-part": "vestibule" }, g);
  el("ellipse", { cx: 362, cy: 182, rx: 6, ry: 8, class: "macula", "data-part": "vestibule" }, g);
  const cd = pathOf(COCH_PTS);
  el("path", { d: cd, class: "coch-bone", "data-part": "cochlea" }, g);
  el("path", { d: cd, class: "coch-duct", "data-part": "cochlea" }, g);
  A.cochWave = el("circle", { r: 4, class: "coch-wave", "pointer-events": "none" }, g);
  A.hydrops = el("path", { d: cd, class: "hydrops", opacity: 0, "pointer-events": "none" }, g);
  /* a cochlear implant: the electrode array in the basal turn, wired from the receiver under the skin */
  A.ci = el("g", { opacity: 0, "data-part": "implant" }, g);
  el("circle", { cx: 150, cy: 42, r: 15, class: "ci-rx" }, A.ci);
  el("path", { d: "M160 52 C210 70 250 96 300 96 C350 96 360 210 " + COCH_PTS[0].map(f1).join(" "), class: "ci-lead" }, A.ci);
  el("path", { d: pathOf(COCH_PTS.slice(0, 60)), class: "ci-array" }, A.ci);
  for (let i = 2; i < 60; i += 5){ const [x, y] = COCH_PTS[i]; el("circle", { cx: x, cy: y, r: 1.8, class: "ci-el" }, A.ci); }
  el("path", { d: "M84 46 C76 30 92 18 108 26", class: "ci-proc" }, A.ci);
  /* the vestibulocochlear nerve to the brainstem */
  el("path", { d: pathOf(NERVE_PTS), class: "nerve8", "data-part": "nerve" }, g);
  el("path", { d: pathOf(VNERVE_PTS), class: "nerve8", "data-part": "nerve" }, g);
  A.imp = Array.from({ length: 10 }, (_, i) => ({ u: i / 10, pts: i % 2 ? VNERVE_PTS : NERVE_PTS, n: el("circle", { r: 2.4, class: "impulse", "pointer-events": "none" }, g) }));
  /* sound arriving */
  A.waves = Array.from({ length: 9 }, (_, i) => ({ u: i / 9, n: el("path", { d: "", class: "sndwave", "pointer-events": "none" }, g) }));
  /* labels */
  const lab = (x, y, s, ax, ay, a) => label(L, x, y, s, ax, ay, a);
  lab(10, 20, "Right ear, seen from the front", undefined, undefined, "start");
  lab(8, 330, "Pinna", 40, 250);
  lab(112, 236, "Ear canal", 160, 192);
  lab(186, 116, "Eardrum", 232, 136);
  lab(214, 82, "Malleus", 250, 110);
  lab(250, 30, "Incus", 270, 110);
  lab(196, 262, "Middle ear (air)", 262, 214);
  lab(330, 32, "Mastoid air cells", 316, 52);
  lab(342, 284, "Stapes", 312, 186);
  lab(196, 290, "Stapedius", 300, 212);
  lab(110, 104, "Tensor tympani", 280, 118);
  lab(300, 362, "Eustachian tube (to the throat)", 360, 314, "start");
  lab(424, 40, "Semicircular canals", 392, 62);
  lab(470, 140, "Vestibule", 378, 162);
  lab(470, 300, "Cochlea", 440, 272);
  lab(346, 248, "Round window", 340, 230, "start");
  lab(500, 186, "Cochlear nerve", 474, 222, "start");
  lab(500, 168, "Vestibular nerve", 470, 194, "start");
  lab(594, 222, "→ brainstem", undefined, undefined, "end");
  A.ciLab = lab(122, 18, "Cochlear implant", undefined, undefined, "start"); setA(A.ciLab, "opacity", "0");
  A.reflexLab = el("text", { x: 304, y: 236, class: "p-label sm in", "text-anchor": "start", opacity: 0, "pointer-events": "none" }, L); A.reflexLab.textContent = "reflex";
  O.bindParts(eFig);
  renderEar();
}
function renderEar(){
  const S = Sim.S;
  /* the eardrum: drawn in by negative pressure behind it, bulging out with fluid or positive pressure */
  const bow = P.me === "effusion" ? -8 : clamp(-P.mep / 25, -8, 14);
  setA(A.drum, "d", `M228 130 Q${f1(238 + bow)} 168 240 206`);
  setA(A.perf, "opacity", P.me === "perf" ? "1" : "0");
  setA(A.wax, "opacity", P.me === "wax" ? "1" : "0");
  setA(A.fluid, "opacity", P.me === "effusion" ? ".85" : "0");
  setA(A.otoscl, "opacity", P.me === "otoscl" ? "1" : "0");
  setA(A.hydrops, "opacity", P.menieres ? "1" : "0");
  setA(A.debris, "opacity", P.bppv ? "1" : "0");
  setA(A.ci, "opacity", P.implant ? "1" : "0"); setA(A.ciLab, "opacity", P.implant ? "1" : "0");
  const reflex = S.C.reflex && !S.sl && S.L >= S.C.reflexAt;
  setA(A.stapedius, "class", reflex ? "muscle on" : "muscle"); setA(A.tensor, "class", reflex ? "muscle on" : "muscle");
  setA(A.reflexLab, "opacity", reflex ? "1" : "0");
}
let earT = 0, swT = 0;
function animateEar(dt){
  const S = Sim.S, lv = clamp((S.L - 20) / 85), st = O.state(), ph = st.phase;
  earT += dt;
  /* the ossicles rock with the sound: drawn many times slower and bigger than real */
  const stuck = P.me === "otoscl" ? .1 : P.me === "effusion" ? .4 : P.me === "wax" ? .25 : 1;
  const osc = Math.sin(2 * Math.PI * 3 * earT) * lv * stuck;
  setA(A.mi, "transform", `rotate(${f2(4 * osc)} 258 120)`);
  setA(A.st, "transform", `translate(${f2(2.2 * osc)} 0)`);
  /* sound waves in the canal */
  A.waves.forEach(w => {
    w.u = (w.u + dt * .5) % 1;
    const x = 16 + w.u * 206, h = 12 + 6 * (1 - w.u);
    setA(w.n, "d", `M${f1(x)} ${f1(170 - h)} Q${f1(x + 6)} 170 ${f1(x)} ${f1(170 + h)}`);
    setA(w.n, "opacity", f2((.15 + .75 * lv) * (w.u < .1 ? w.u * 10 : 1)));
  });
  /* a fluid wave runs up the cochlea */
  const u = (earT * .35) % 1; const [cx, cy] = cochPt(u * .8);
  setA(A.cochWave, "cx", f1(cx)); setA(A.cochWave, "cy", f1(cy)); setA(A.cochWave, "opacity", f2(.2 + .7 * lv * stuck));
  /* nerve impulses: more with louder sound (cochlear nerve) and with head movement (vestibular nerve) */
  const move = ph === "exercise" ? 1 : .35;
  A.imp.forEach((d, i) => {
    const r = i % 2 ? move : (.25 + .75 * lv) * (P.implant || S.C.ptaR < 90 ? 1 : .15);
    d.u = (d.u + dt * .6 * r) % 1; const [x, y] = along(d.pts, d.u);
    setA(d.n, "cx", f1(x)); setA(d.n, "cy", f1(y)); setA(d.n, "opacity", f2(.25 + .7 * r));
  });
  /* endolymph lags behind each bob of the head in the run */
  const bob = ph === "exercise" ? Math.sin(2 * Math.PI * 1.4 * earT) * .6 : .12 * Math.sin(2 * Math.PI * .2 * earT);
  A.canals.forEach((c, i) => {
    const t = -Math.PI / 2 + bob * (1 - i * .2), r = c.a * Math.PI / 180, ex = c.rx * Math.cos(t), ey = c.ry * Math.sin(t);
    setA(c.n, "cx", f1(c.x + ex * Math.cos(r) - ey * Math.sin(r))); setA(c.n, "cy", f1(c.y + ex * Math.sin(r) + ey * Math.cos(r)));
  });
  /* swallowing opens the Eustachian tube: every few seconds at a meal, now and then at rest, not in the run or asleep */
  const per = ph === "meal" ? 5 : ph === "rest" ? 18 : 0, blocked = Math.abs(P.mep) >= 150 || P.me === "effusion";
  swT += dt;
  const sw = per && !blocked ? clamp(1 - Math.abs((swT % per) - .5) / .35) : 0;
  setA(A.et, "stroke-width", f1(1 + 4 * sw));
  A.etAir.forEach(a => { a.u = (a.u + dt * 1.2) % 1; const t = 1 - a.u, x = 300 + 130 * t, y = 246 + 122 * Math.pow(t, 1.1); setA(a.n, "cx", f1(x)); setA(a.n, "cy", f1(y)); setA(a.n, "opacity", f2(sw)); });
}
