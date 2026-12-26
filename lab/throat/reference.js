// The deep dive's 2D figure of the swallow, copied line for line from organs/throat.html.
const lvl=o=>o.ms;
const C=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
/* copy */
const f0 = x => String(Math.round(x)), f1 = x => (Math.round(x * 10) / 10).toFixed(1), f2 = x => (Math.round(x * 100) / 100).toFixed(2);
const setA = (n, k, v) => { if (!n) return; if (n.__a === undefined) n.__a = {}; if (n.__a[k] !== v){ n.setAttribute(k, v); n.__a[k] = v; } };
const hit = (g, part, d, w = 12) => el("path", { "data-part": part, d, class: "p-hit", "stroke-width": w }, g);
function along(pts, u){
  const Ls = []; let tot = 0; for (let i = 1; i < pts.length; i++){ const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); Ls.push(d); tot += d; }
  let s = clamp(u) * tot; for (let i = 0; i < Ls.length; i++){ if (s <= Ls[i]){ const k = Ls[i] ? s / Ls[i] : 0; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; } s -= Ls[i]; }
  return pts[pts.length - 1];
}
const P2 = ([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`;
const smooth = pts => { let d = `M${P2(pts[0])}`; for (let i = 1; i < pts.length - 1; i++){ const m = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]; d += ` Q${P2(pts[i])} ${P2(m)}`; } return d + ` L${P2(pts[pts.length - 1])}`; };
const mix = (A, B, t) => A.map((p, i) => [lerp(p[0], B[i][0], t), lerp(p[1], B[i][1], t)]);
function label(L, x, y, s, ax, ay, anchor = "start", cls = "p-label halo sm"){
  if (ax !== undefined) el("path", { d: `M${ax} ${ay} L${x + (anchor === "start" ? -3 : anchor === "end" ? 3 : 0)} ${y - 4}`, class: "p-lead" }, L);
  const t = el("text", { x, y, class: cls, "text-anchor": anchor }, L); t.textContent = s; return t;
}
const VEL_REST = [[232, 156], [252, 166], [270, 184], [282, 204], [289, 216]];
const VEL_UP = [[232, 156], [258, 152], [284, 148], [308, 144], [328, 142]];
const VEL_SAG = [[232, 156], [256, 170], [282, 190], [304, 208], [326, 222]];
const TB_REST = [[250, 180], [278, 196], [294, 222], [300, 248], [300, 272], [294, 290]];
const TB_BACK = [[252, 182], [290, 200], [318, 226], [334, 250], [334, 274], [318, 292]];
const TB_PUSH = [[250, 170], [286, 186], [312, 214], [320, 244], [312, 272], [298, 290]];
const PW = [[300, 84], [326, 98], [338, 130], [342, 170], [343, 220], [344, 270], [346, 320], [348, 366], [350, 440]];
const AIR_NOSE = [[42, 150], [80, 132], [140, 124], [200, 124], [240, 128], [286, 140], [316, 168], [322, 210], [324, 250], [328, 280], [318, 304], [300, 328], [290, 352], [290, 390], [290, 440]];
const AIR_MOUTH = [[38, 200], [80, 190], [130, 172], [180, 166], [228, 168], [262, 188], [300, 218], [320, 244], [328, 280], [318, 304], [300, 328], [290, 352], [290, 390], [290, 440]];
const BOLUS_PATH = [[96, 188], [150, 176], [205, 172], [255, 184], [290, 212], [306, 246], [318, 276], [334, 304], [340, 334], [340, 362], [336, 386], [335, 440]];
const ASP_PATH = [[326, 296], [310, 316], [296, 336], [290, 356], [291, 390], [292, 440]];
const HEAD_VIEWS = { anatomy: "0 0 600 440", swallow: "180 60 230 380", sleep: "180 60 230 300" };
function buildHead(svg, view){
  const L = (svg.__L = svg.__L || {});
  svg.innerHTML = "";
  setA(svg, "viewBox", HEAD_VIEWS[view]);
  const g = el("g", {}, svg), full = view === "anatomy";
  /* skin and the soft tissue of the face and neck */
  el("path", { class: "skin", "data-part": "skin", d: "M60 0 L58 62 L62 86 L36 140 L30 150 L40 160 L62 165 L58 180 L50 190 L60 199 L52 211 L64 230 L58 262 L80 286 L225 300 L232 330 L238 380 L240 440 L520 440 L520 150 L470 80 L470 0Z" }, g);
  /* the skull: the cranial base above the nose and the throat */
  el("path", { class: "bone", "data-part": "skull", d: "M62 0 L60 60 L64 84 L92 66 L238 62 L300 78 L340 104 L372 132 L410 140 L470 120 L470 0Z" }, g);
  el("path", { class: "brain", d: "M100 0 L100 52 L232 50 L300 66 L360 110 L460 108 L460 0Z" }, g);
  /* the cervical spine, the spinal cord and the muscles behind */
  el("path", { class: "cord", d: "M432 132 L440 440 L458 440 L452 132Z" }, g);
  const vb = [[372, 136, 386, 152, "C1"], [372, 156, 418, 204, "C2"], [374, 212, 420, 248, "C3"], [376, 256, 422, 292, "C4"], [378, 300, 424, 336, "C5"], [380, 344, 426, 380, "C6"], [382, 388, 428, 424, "C7"]];
  const sp = el("g", { "data-part": "spine" }, g);
  vb.forEach(([x0, y0, x1, y1]) => el("rect", { class: "vert", x: x0, y: y0, width: x1 - x0, height: y1 - y0, rx: 5 }, sp));
  el("path", { class: "vert", d: "M398 136 C400 120 404 116 408 124 L410 156 L398 156Z" }, sp);
  /* the nasal cavity, its turbinates and the hard palate */
  el("path", { class: "nasal", "data-part": "nasal", d: "M40 158 L70 110 L110 72 L232 68 L248 96 L250 150 L232 150 L92 152 L62 158Z" }, g);
  const tb = el("g", { "data-part": "turbinates" }, g);
  el("path", { class: "turb", d: "M150 84 C176 80 206 82 226 88 C214 96 180 98 152 92Z" }, tb);
  el("path", { class: "turb", d: "M118 104 C150 98 196 100 234 106 C226 118 176 122 120 114Z" }, tb);
  el("path", { class: "turb", d: "M96 128 C140 120 196 122 238 128 C232 142 170 146 98 138Z" }, tb);
  el("path", { class: "bone", "data-part": "palate", d: "M80 152 L232 150 L234 162 L86 167Z" }, g);
  el("path", { class: "tooth", d: "M72 165 L84 166 L82 190 L74 192Z" }, g);
  /* the pharynx: one muscular tube from the back of the nose to the oesophagus */
  el("path", { class: "pharynx", "data-part": "pharynx", d: `M248 96 L300 84 ${PW.slice(1).map(p => "L" + P2(p)).join(" ")} L334 440 L336 386 L333 350 L326 330 L318 304 L300 272 L300 230 L292 214 L250 150Z` }, g);
  el("path", { class: "pwall", d: smooth(PW) }, g);
  L.adenoid = el("ellipse", { class: "lymph", "data-part": "adenoids", cx: 318, cy: 104, rx: 15, ry: 10, transform: "rotate(35 318 104)" }, g);
  L.torus = el("circle", { class: "torus", "data-part": "eustachian", cx: 282, cy: 128, r: 8 }, g);
  L.tonsil = el("ellipse", { class: "lymph faint", "data-part": "tonsils", cx: 306, cy: 226, rx: 10, ry: 15 }, g);
  /* the jaw (its midline: the chin), the lower teeth and the floor of the mouth */
  L.jaw = el("g", {}, g);
  el("path", { class: "bone", "data-part": "mandible", d: "M62 216 L92 212 L106 250 L96 282 L70 276 L60 246Z" }, L.jaw);
  el("path", { class: "tooth", d: "M74 196 L84 197 L86 216 L76 216Z" }, L.jaw);
  L.mad = el("path", { class: "mad", d: "M66 160 L90 160 L92 222 L66 222Z" }, L.jaw);
  /* the tongue (its base moves) and genioglossus */
  L.tongue = el("path", { class: "tongue", "data-part": "tongue" }, g);
  L.gg = el("path", { class: "gg", "data-part": "genioglossus" }, g);
  /* the soft palate and uvula */
  L.velum = el("path", { class: "velum", "data-part": "softpalate" }, g);
  /* the larynx and trachea, moving up and forward together in a swallow */
  L.lar = el("g", {}, g);
  const lg = L.lar;
  el("ellipse", { class: "bone", "data-part": "hyoid", cx: 262, cy: 300, rx: 10, ry: 6 }, lg);
  el("path", { class: "lumen", d: "M258 340 L296 306 L326 332 L320 396 L262 396Z" }, lg);
  el("path", { class: "cart-o", "data-part": "thyroidcart", d: "M248 316 L308 312 L314 372 L250 376 L240 332Z" }, lg);
  el("path", { class: "cart faint", "data-part": "cricoid", d: "M262 384 L318 356 L320 370 L264 394Z" }, lg);
  el("path", { class: "cart", "data-part": "cricoid", d: "M250 380 L264 380 L264 396 L250 396Z" }, lg);
  el("path", { class: "cart", "data-part": "cricoid", d: "M320 350 L334 350 L334 398 L320 398Z" }, lg);
  el("path", { class: "cart", "data-part": "arytenoid", d: "M318 351 L326 330 L334 351Z" }, lg);
  el("path", { class: "vfold-v", "data-part": "ventricular", d: "M258 340 L318 338 L318 342 L258 344Z" }, lg);
  L.vf = el("path", { class: "vfold", "data-part": "vocalfolds", d: "M258 350 L320 350 L320 356 L258 356Z" }, lg);
  el("path", { class: "aef", "data-part": "aryepiglottic", d: "M300 302 L326 330" }, lg);
  /* the trachea and its rings */
  el("path", { class: "lumen", "data-part": "trachea", d: "M258 396 L322 398 L320 470 L262 470Z" }, lg);
  for (let y = 401; y < 470; y += 9) el("path", { class: "ring", d: `M256 ${y} L263 ${y + 2}` }, lg);
  el("path", { class: "trach-m", d: "M322 398 L320 470" }, lg);
  /* the thyroid gland: its isthmus in front of the trachea, a lobe behind the cut; the parathyroids */
  el("ellipse", { class: "thyroid faint", "data-part": "thyroid", cx: 270, cy: 420, rx: 20, ry: 30 }, lg);
  el("path", { class: "thyroid", "data-part": "thyroid", d: "M244 404 L258 402 L260 424 L246 426Z" }, lg);
  el("circle", { class: "parathy", "data-part": "parathyroids", cx: 284, cy: 402, r: 3.2 }, lg);
  el("circle", { class: "parathy", "data-part": "parathyroids", cx: 286, cy: 436, r: 3.2 }, lg);
  /* the epiglottis tips over the inlet */
  L.epi = el("path", { class: "epi", "data-part": "epiglottis", d: "M286 322 C292 306 300 286 316 262 C318 270 312 290 296 324Z" }, lg);
  /* the oesophagus behind the trachea, closed by the UES (cricopharyngeus) */
  L.ues = el("path", { class: "ues", "data-part": "ues", d: "M338 370 L352 370 L352 392 L338 392Z" }, g);
  L.oes = el("path", { class: "oes", "data-part": "oesophagus" }, g);
  L.oesL = el("path", { class: "oes-l" }, g);
  /* nerves behind the cut: the hypoglossal (XII) to the tongue, the recurrent laryngeal up to the larynx */
  el("path", { class: "nerve faint", "data-part": "hypoglossal", d: "M356 128 C352 200 340 266 300 294 C270 312 236 302 214 286" }, g);
  L.rln = el("path", { class: "nerve", "data-part": "rln", d: "M330 440 C330 420 328 404 322 390" }, g);
  /* moving things */
  L.airG = el("g", {}, g);
  L.air = Array.from({ length: 14 }, () => el("circle", { class: "airdot", r: 2.6 }, L.airG));
  L.bolus = el("ellipse", { class: "bolus", rx: 9, ry: 6, opacity: 0 }, g);
  L.bolus2 = el("ellipse", { class: "bolus", rx: 6, ry: 4, opacity: 0 }, g);
  L.asp = Array.from({ length: 5 }, () => el("circle", { class: "bolus", r: 2.4, opacity: 0 }, g));
  L.lump = el("ellipse", { class: "lump", cx: 318, cy: 300, rx: 12, ry: 9, opacity: 0 }, g);
  L.snore = el("path", { class: "snore", d: "M300 150 q6 -6 12 0 q6 6 12 0 M296 160 q8 -6 16 0 q8 6 16 0", opacity: 0 }, g);
  L.cpap = el("g", { opacity: 0 }, g);
  el("path", { class: "mask", d: "M22 126 C30 108 62 108 76 132 L70 172 C54 180 30 176 22 160Z" }, L.cpap);
  el("path", { class: "hose", d: "M24 144 C4 150 -10 170 -20 200" }, L.cpap);
  L.cpapTxt = el("text", { x: 82, y: 104, class: "p-label sm cpap-t" }, L.cpap);
  /* labels */
  const LB = el("g", { class: "labels" }, svg);
  const lab = full ? [
    ["Nasal cavity", 120, 58, 150, 96, "middle"], ["Turbinates", 196, 120, 196, 112, "middle"], ["Hard palate", 150, 188, 156, 160, "middle"],
    ["Tongue", 160, 232, 160, 220, "middle"], ["Adenoids", 478, 96, 330, 106, "start"], ["Eustachian tube opening", 478, 120, 290, 128, "start"],
    ["Soft palate", 478, 160, 286, 196, "start"], ["Tonsil", 478, 216, 314, 226, "start"], ["Pharynx", 478, 250, 344, 250, "start"],
    ["Epiglottis", 478, 280, 314, 270, "start"], ["Arytenoid", 478, 330, 330, 340, "start"], ["Upper sphincter", 478, 378, 352, 382, "start"],
    ["Oesophagus", 478, 428, 342, 430, "start"], ["Spine", 440, 190, 420, 196, "start"],
    ["Hyoid", 224, 306, 252, 302, "end"], ["Hypoglossal nerve", 176, 318, 222, 292, "end"], ["Thyroid cartilage", 224, 334, 242, 334, "end"],
    ["Vocal folds", 224, 356, 262, 353, "end"], ["Cricoid", 224, 384, 250, 388, "end"], ["Thyroid gland", 224, 410, 244, 412, "end"],
    ["Trachea", 290, 436, 290, 424, "middle"], ["Jaw", 52, 300, 80, 278, "middle"]
  ] : view === "swallow" ? [
    ["Soft palate", 200, 132, 260, 168, "start"], ["Tongue", 200, 200, 240, 190, "start"], ["Epiglottis", 200, 262, 304, 272, "start"],
    ["Airway", 236, 420, 290, 420, "end"], ["Oesophagus", 396, 430, 342, 430, "end"], ["UES", 400, 380, 352, 380, "end"], ["Vocal folds", 200, 350, 262, 353, "start"]
  ] : [
    ["Soft palate", 200, 132, 262, 172, "start"], ["Tongue", 200, 210, 250, 200, "start"], ["Pharynx", 400, 200, 344, 200, "end"], ["Epiglottis", 200, 262, 304, 272, "start"], ["Tonsil", 200, 236, 300, 230, "start"], ["Adenoids", 400, 96, 326, 104, "end"]
  ];
  lab.forEach(([s, x, y, ax, ay, an]) => label(LB, x, y, s, ax, ay, an));
  if (full){
    label(LB, 30, 430, lvl({ ms: "Face to the left. Cut down the middle.", college: "Midsagittal section, viewed from the left" }), undefined, undefined, "start", "p-label sm");
  }
  /* hit areas on thin parts */
  hit(g, "vocalfolds", "M258 353 L320 353", 10);
  hit(g, "rln", "M330 440 C330 420 328 404 322 390", 10);
  hit(g, "hypoglossal", "M356 128 C352 200 340 266 300 294 C270 312 236 302 214 286", 9);
  hit(g, "aryepiglottic", "M300 302 L326 330", 8);
  O.bindParts(svg);
  return L;
}
function drawHead(svg, s0, tAnim){
  const L = svg.__L; if (!L) return;
  const s = { velum: 0, back: 0, push: 0, larynx: 0, epi: 0, ues: 0, air: 0, asp: 0, ...s0 };
  for (const k of ["velum", "back", "push", "larynx", "epi", "ues", "air", "asp"]) if (!Number.isFinite(s[k])) s[k] = 0;
  const vel = s.velum >= 0 ? mix(VEL_REST, VEL_UP, s.velum) : mix(VEL_REST, VEL_SAG, -s.velum);
  const nx = vel[4][0] - vel[3][0], ny = vel[4][1] - vel[3][1], nl = Math.hypot(nx, ny) || 1;
  const vb = vel.map(([x, y], i) => [x - 12 * ny / nl * (1 - i * .12) + 1, y + 12 * nx / nl * (1 - i * .12) + 2]).reverse();
  const tip = [vel[4][0] + 5 * nx / nl - 3 * ny / nl, vel[4][1] + 5 * ny / nl + 3 * nx / nl];
  setA(L.velum, "d", `${smooth(vel)} Q${P2(tip)} ${P2(vb[0])} ${smooth(vb).replace(/^M[^QL]*/, "")}Z`);
  let tbp = mix(TB_REST, TB_BACK, s.back);
  if (s.push) tbp = mix(tbp, TB_PUSH, s.push);
  if (s.mad) tbp = tbp.map(([x, y]) => [x - 7, y]);
  const lu = s.larynx, dy = -20 * lu, dx = -8 * lu;
  const tongue = `M78 204 C96 186 130 176 170 172 C210 168 236 174 ${P2(tbp[0])} ${smooth(tbp).replace(/^M[^Q]*/, "")} L${P2([tbp[5][0] - 4 + dx * .5, tbp[5][1] + 4 + dy * .5])} C276 ${304 + dy * .5} 236 300 200 292 C160 284 128 268 100 248 C86 236 78 222 78 204Z`;
  setA(L.tongue, "d", tongue);
  setA(L.gg, "d", `M96 252 L${f1(tbp[1][0] - 20)} ${f1(tbp[1][1] + 10)} M98 256 L${f1(tbp[3][0] - 22)} ${f1(tbp[3][1] + 6)} M100 260 L${f1(tbp[4][0] - 30)} ${f1(tbp[4][1] + 10)} M94 248 L170 182`);
  setA(L.jaw, "transform", s.mad ? "translate(-7 0)" : "");
  setA(L.mad, "opacity", s.mad ? "1" : "0");
  setA(L.lar, "transform", `translate(${f1(dx)} ${f1(dy)})`);
  /* the epiglottis turns about its root (286, 322) */
  setA(L.epi, "transform", `rotate(${f1(98 * s.epi)} 288 322)`);
  /* the oesophagus opens as the bolus passes */
  const w = 7 * s.ues;
  setA(L.ues, "d", `M${f1(338 - w * .4)} ${370 + dy * .6} L${f1(352 + w * .2)} ${370 + dy * .6} L${f1(352 + w * .2)} ${392 + dy * .4} L${f1(338 - w * .4)} ${392 + dy * .4}Z`);
  setA(L.oes, "d", `M${f1(334 - w)} ${f1(392 + dy * .4)} L${f1(323 - w * .5)} 440 L${f1(350 + w * .5)} 440 L${f1(350 + w * .2)} ${f1(392 + dy * .4)}Z`);
  setA(L.oesL, "d", `M${f1(336)} ${f1(392 + dy * .4)} L336 440`);
  setA(L.oesL, "stroke-width", f1(1.2 + w * 1.6));
  /* air */
  const path = s.mouth ? AIR_MOUTH : AIR_NOSE, moving = Math.abs(s.air) > .02;
  L.air.forEach((d, i) => {
    if (!moving && !s.still){ setA(d, "opacity", "0"); return; }
    let u = ((i / L.air.length) + (tAnim * .35 * (s.air >= 0 ? 1 : -1)) % 1 + 1) % 1;
    if (s.still) u = i / L.air.length;
    const [x, y] = along(path, u);
    setA(d, "cx", f1(x + (u > .62 ? dx * clamp((u - .62) * 8) : 0))); setA(d, "cy", f1(y + (u > .62 ? dy * clamp((u - .62) * 8) : 0)));
    setA(d, "opacity", f2(moving ? clamp(Math.abs(s.air) * 1.2, .15, .9) : .25));
  });
  /* the bolus */
  if (s.bolus){
    const [u, a] = s.bolus, [x, y] = along(BOLUS_PATH, u), past = u > .62;
    setA(L.bolus, "cx", f1(x)); setA(L.bolus, "cy", f1(y + (past ? dy * .5 : 0))); setA(L.bolus, "opacity", f2(a));
    const sq = u > .78 ? .6 : 1; setA(L.bolus, "rx", f1(9 * sq * (s.big || 1))); setA(L.bolus, "ry", f1(6 * (s.big || 1)));
    setA(L.bolus2, "opacity", f2(s.residue ? s.residue[1] : 0));
    if (s.residue){ setA(L.bolus2, "cx", "314"); setA(L.bolus2, "cy", f1(280 + dy * .2)); }
  } else { setA(L.bolus, "opacity", "0"); setA(L.bolus2, "opacity", "0"); }
  L.asp.forEach((d, i) => {
    const u = s.asp - i * .1;
    if (u <= 0 || s.asp === 0){ setA(d, "opacity", "0"); return; }
    const deep = s.aspDeep || 1, [x, y] = along(ASP_PATH, Math.min(u, deep));
    setA(d, "cx", f1(x + dx)); setA(d, "cy", f1(y + dy)); setA(d, "opacity", ".95");
  });
  setA(L.lump, "opacity", s.lump ? "1" : "0");
  setA(L.lump, "transform", `translate(${f1(dx)} ${f1(dy)})`);
  setA(L.snore, "opacity", f2(s.snore || 0));
  setA(L.snore, "transform", `translate(${f1(Math.sin(tAnim * 40) * 1.5)} 0)`);
  setA(L.cpap, "opacity", s.cpap ? "1" : "0");
  if (s.cpap) L.cpapTxt.textContent = `CPAP ${s.cpap} cmH₂O`;
  const ts = s.tonsils ? 1.9 : 1, as = s.tonsils ? 1.7 : 1;
  setA(L.tonsil, "rx", f1(10 * ts)); setA(L.tonsil, "ry", f1(15 * ts)); setA(L.tonsil, "cx", f1(s.tonsils ? 314 : 306));
  setA(L.tonsil, "class", s.tonsils ? "lymph big" : "lymph faint");
  setA(L.adenoid, "rx", f1(15 * as)); setA(L.adenoid, "ry", f1(10 * as));
}
/* end of copy */
