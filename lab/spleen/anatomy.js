// Reference paths, slit animation and morphology from organs/spleen.html.
const C=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const f0=Math.round;
// Reproducible trajectories for comparing the two projections.
let seed=1;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const V={labA:true,labS:true,mode:"whole"};
const hit = (d, w, part, parent) => el("path", { d, class: "g-hit", "stroke-width": w, "data-part": part }, parent);
const note = (L, x, y, s, anchor = "start", cls = "g-label halo") => { const t = el("text", { x, y, class: cls, "text-anchor": anchor }, L); t.textContent = s; return t; };
const lead = (L, x0, y0, x1, y1) => el("path", { d: `M${x0} ${y0} L${x1} ${y1}`, class: "g-lead" }, L);
function samplePath(svg, d, stepPx = 3){
  const p = el("path", { d, fill: "none", stroke: "none" }, svg), Lp = p.getTotalLength(), n = Math.max(2, Math.ceil(Lp / stepPx)), pts = [];
  for (let i = 0; i <= n; i++){ const q = p.getPointAtLength(Lp * i / n); pts.push([q.x, q.y]); }
  p.remove();
  return pts;
}
const tube = (g, d, wall, lumen, ww, lw, part) => {
  el("path", { d, fill: "none", stroke: wall, "stroke-width": ww, "stroke-linecap": "round", "stroke-linejoin": "round" }, g);
  const l = el("path", { d, fill: "none", stroke: lumen, "stroke-width": lw, "stroke-linecap": "round", "stroke-linejoin": "round" }, g);
  if (part) hit(d, ww + 10, part, g);
  return l;
};
/* dots that ride a chain of paths: each segment has its own speed (px per second at mul = 1) */
function rider(svg, g, segs, n, r = 3){
  const pts = [], info = [];
  segs.forEach((s, i) => samplePath(svg, s.d, 3).forEach(q => { pts.push(q); info.push(i); }));
  if(segs[0].d===V.artery) pts.reverse(); // arterial blood enters the hilum
  const N = pts.length, u = [], dots = [];
  for (let i = 0; i < n; i++){ u.push(i * N / n + random() * N / n * .6); dots.push(el("circle", { r, fill: segs[0].col, "pointer-events": "none" }, g)); }
  return { dots, tick(dt, mul){
    if (!N) return false;
    dt = clamp(dt, 0, .1); mul = Number.isFinite(mul) ? Math.max(0, mul) : 1;
    for (let i = 0; i < n; i++){
      if (!(u[i] >= 0 && u[i] < N)) u[i] = 0;
      const k = Math.min(N - 1, Math.floor(u[i])), s = segs[info[k]];
      u[i] += dt * s.v * mul / 3; if (u[i] >= N) u[i] -= N; if (!(u[i] >= 0)) u[i] = 0;
      const q = pts[Math.min(N - 1, Math.floor(u[i]))], c = dots[i], jx = s.jit ? Math.sin(u[i] * .9 + i * 2.1) * s.jit : 0, jy = s.jit ? Math.cos(u[i] * .7 + i * 1.3) * s.jit : 0;
      c.px=q[0]+jx; c.py=q[1]+jy;
      c.setAttribute("cx", (q[0] + jx).toFixed(1)); c.setAttribute("cy", (q[1] + jy).toFixed(1));
      if (c.__c !== s.col){ c.setAttribute("fill", s.col); c.__c = s.col; }
    }
    return true;
  } };
}
const aFig = $("#anatFig"), sFig = $("#slitFig");
let aDyn = {};
const SPLEEN_D = "M60 150 C70 90 170 60 240 80 C285 92 300 130 285 160 C270 185 230 175 225 200 C220 225 262 235 268 262 C275 300 220 330 150 320 C85 312 50 250 60 150 Z";
function buildSpleen(g, L, dots){
  const F = Sim.F, s = F.len ? clamp(F.lenEff / LEN0, .4, 1.55) : 1, removed = !F.len;
  V.scale=s;
  const og = el("g", { transform: `translate(165 200) scale(${s.toFixed(3)}) translate(-165 -200)` }, g);
  /* the vessels at the hilum, towards the coeliac trunk and the portal vein */
  og.id="organ";
  const vg = el("g", {id:"hilum"}, g);
  const hx=165+63*s, bend=165+110*s;
  const ART = `M${hx} ${200-4*s} C${bend+25} 211 ${bend+26} 265 ${bend+22} 310 Q${bend+18} 373 330 410`;
  const VEIN = `M${hx} ${200+12*s} C${bend+9} 226 ${bend+8} 274 ${bend+4} 310 Q${bend} 370 300 412`;
  V.artery=ART;
  tube(vg, ART, C("--artery-d"), C("--artery"), 9, 5, "splArtery"); tube(vg, VEIN, C("--vein-d"), C("--vein"), 11, 7, "splVein");
  if (removed){
    el("path", { d: SPLEEN_D, fill: "none", stroke: C("--line-strong"), "stroke-width": 2, "stroke-dasharray": "6 5" }, og);
    note(L, 165, 205, "Spleen removed", "middle", "g-label in halo");
  } else {
    const small = F.fn < .2;
    el("path", { d: SPLEEN_D, fill: small ? C("--mac") : C("--rpulp"), stroke: C("--spleen-d"), "stroke-width": 3 / s, "data-part": "cords" }, og);
    [[110, 120, 200, 130], [90, 230, 175, 215], [150, 300, 190, 250], [240, 100, 205, 150]].forEach(([x0, y0, x1, y1]) => {
      el("path", { d: `M${x0} ${y0} L${x1} ${y1}`, stroke: C("--spleen-d"), "stroke-width": 3 / s, "stroke-linecap": "round", opacity: .7 }, og);
      hit(`M${x0} ${y0} L${x1} ${y1}`, 10 / s, "trabecula", og);
    });
    if (!small) [[100, 160], [140, 130], [180, 112], [215, 120], [120, 200], [160, 180], [100, 260], [150, 240], [190, 280], [135, 295], [245, 270], [200, 200], [85, 210], [240, 155]]
      .forEach(([x, y]) => el("circle", { cx: x, cy: y, r: 6.5, fill: C("--wpulp"), stroke: C("--tzone"), "stroke-width": 1.5 / s, "data-part": "pals" }, og));
    hit(SPLEEN_D, 12 / s, "capsule", og);
    /* the zoom box */
    el("rect", { x: 130, y: 225, width: 44, height: 40, fill: "none", stroke: C("--ink"), "stroke-width": 1.2 / s, "stroke-dasharray": "3 3" }, og);
  }
  /* the magnified piece of red and white pulp */
  const mx = 345, my = 26, mw = 285, mh = 380;
  const zg = el("g", {id:"pulp"}, g);
  el("rect", { x: mx, y: my, width: mw, height: mh, rx: 14, fill: C("--rpulp"), opacity: removed ? .25 : .55, "data-part": "cords" }, zg);
  if (!removed){
    el("path", { d: `M${165 + (174 - 165) * s} ${200 + (225 - 200) * s} L${mx} ${my + 6}`, class: "g-lead" }, zg);
    el("path", { d: `M${165 + (174 - 165) * s} ${200 + (265 - 200) * s} L${mx} ${my + mh - 6}`, class: "g-lead" }, zg);
  }
  el("ellipse", { cx: 455, cy: 128, rx: 112, ry: 84, fill: C("--mz"), "data-part": "marginal" }, zg);
  el("ellipse", { cx: 440, cy: 150, rx: 88, ry: 34, fill: C("--tzone"), "data-part": "pals" }, zg);
  el("circle", { cx: 490, cy: 92, r: 38, fill: C("--bzone"), "data-part": "follicle" }, zg);
  el("circle", { cx: 496, cy: 86, r: 17, fill: C("--gc"), "data-part": "germinal" }, zg);
  const CA = `M${mx + 2} 150 L540 150`, BR = "M540 150 C560 170 566 210 556 248", OPEN = "M556 248 C540 262 520 268 500 282 C478 296 470 306 452 318",
    CLOSED = "M556 248 C566 270 568 296 560 320", SIN = `M${mx + mw - 4} 330 L${mx + 4} 330`;
  tube(zg, CA, C("--artery-d"), C("--artery"), 8, 4.5, "centralArt");
  tube(zg, BR, C("--artery-d"), C("--artery"), 5, 2.6, "centralArt");
  tube(zg, CLOSED, C("--artery-d"), C("--artery"), 3.4, 1.6, "centralArt");
  el("circle", { cx: 556, cy: 248, r: 4, fill: C("--artery") }, zg);
  /* the sinus wall: stave cells with slits between them */
  el("rect", { x: mx + 2, y: 318, width: mw - 4, height: 26, fill: C("--vein"), opacity: .55, "data-part": "sinus" }, zg);
  for (let x = mx + 6; x < mx + mw - 10; x += 22){
    el("rect", { x, y: 314, width: 18, height: 5, rx: 2.5, fill: C("--stave"), "data-part": "sinus" }, zg);
    el("rect", { x, y: 343, width: 18, height: 5, rx: 2.5, fill: C("--stave"), "data-part": "sinus" }, zg);
  }
  hit(SIN, 34, "sinus", zg);
  [[470, 280], [600, 296], [395, 290]].forEach(([x, y]) => el("path", { d: `M${x - 13} ${y} C${x - 14} ${y - 12} ${x + 6} ${y - 15} ${x + 13} ${y - 5} C${x + 18} ${y + 6} ${x + 4} ${y + 13} ${x - 6} ${y + 10} C${x - 12} ${y + 8} ${x - 12} ${y + 4} ${x - 13} ${y} Z`, fill: C("--mac"), stroke: C("--spleen-d"), "stroke-width": 1, "data-part": "macrophage" }, zg));
  /* moving red cells: the fast closed route and the slow open route through the cords */
  const red = C("--rbc");
  if (!removed){
    aDyn.riders.push(rider(aFig, dots, [{ d: ART, v: 150, col: red }], 8, 3));
    aDyn.riders.push(rider(aFig, dots, [{ d: VEIN, v: 110, col: C("--rbc-old") }], 8, 3));
    aDyn.riders.push(rider(aFig, dots, [{ d: CA, v: 130, col: red }, { d: BR, v: 90, col: red }, { d: CLOSED, v: 80, col: red }, { d: SIN.replace(`M${mx + mw - 4}`, "M560"), v: 60, col: red }], 12, 2.6));
    aDyn.riders.push(rider(aFig, dots, [{ d: CA, v: 130, col: red }, { d: BR, v: 90, col: red }, { d: OPEN, v: 12, col: red, jit: 5 }, { d: SIN.replace(`M${mx + mw - 4}`, "M452"), v: 60, col: red }], 6, 2.6));
  }
  /* labels */
  note(L, 165, 52, removed ? "Spleen (removed)" : `Spleen · ${f0(F.lenEff)} cm`, "middle", "g-label in halo");
  if (!removed){
    note(L, 40, 120, "Capsule", "start"); note(L, 52, 300, "Red pulp", "start"); note(L, 236, 120, "White pulp", "start");
  }
  note(L, 300, 395, "Splenic artery", "end", "g-label sm halo"); note(L, 312, 425, "Splenic vein → portal vein → liver", "start", "g-label sm halo");
  note(L, mx + 10, my + 20, "Magnified", "start", "g-label in halo");
  note(L, mx + 10, 140, "Central arteriole", "start", "g-label sm halo"); note(L, 440, 182, "T-cell zone", "middle", "g-label sm halo");
  note(L, 490, 46, "B-cell follicle", "middle", "g-label sm halo"); note(L, 496, 90, "Germinal centre", "middle", "g-label sm");
  note(L, 360, 64, "Marginal zone", "start", "g-label sm halo"); note(L, 360, 250, "Cords: blood spills out", "start", "g-label sm halo");
  note(L, 470, 306, "Macrophage", "middle", "g-label sm halo"); note(L, mx + 10, 368, "Venous sinus: slits between stave cells", "start", "g-label sm halo");
  note(L, mx + mw - 8, 390, "→ to the splenic vein", "end", "g-label sm halo");
  return og;
}
function buildAnat(){
  aFig.textContent = ""; aDyn = { riders: [], legs: [] };
  const g = el("g", {}, aFig), body = el("g", {}, g), dots = el("g", {}, g), L = el("g", { class: "labels" }, g);
  aFig.classList.toggle("hide-labels", !V.labA);
  const og=buildSpleen(body,L,dots);
  const pulp=V.mode==="pulp", closed=V.mode==="whole";
  aFig.setAttribute("viewBox",pulp?"332 8 316 420":"-20 -7 380 450");
  $("#pulp").style.display=pulp?"":"none";
  og.style.display=$("#hilum").style.display=pulp?"none":"";
  for(const node of $("#pulp").querySelectorAll(".g-lead")) node.remove();
  for(const [i,group] of aDyn.riders.entries())
    for(const c of group.dots) c.style.display=(i>=2)===pulp?"":"none";
  for(const t of L.children){
    const x=+t.getAttribute("x");
    if((x>=345)!==pulp || (closed && ["Red pulp","White pulp"].includes(t.textContent))) t.style.display="none";
    if(x===312){t.setAttribute("x",280);t.setAttribute("text-anchor","end");t.textContent="Splenic vein → liver"}
  }
  if(closed && Sim.F.len){
    og.replaceChildren();
    el("path",{d:SPLEEN_D,fill:C("--spleen"),stroke:C("--spleen-d"),"stroke-width":3,"data-part":"capsule"},og);
  }
  dots.id="particles";
}
let sDyn = {};
const WALL_Y = 238, SHOW = 20;   /* stuck cells are shown SHOW times more often than they happen */
function cellShape(g, kind, r = 7){
  const red = C("--rbc");
  if (kind === "sph"){ el("circle", { r: r * .78, fill: C("--rbc-old"), stroke: C("--spleen-d"), "stroke-width": .8 }, g); return; }
  if (kind === "sick"){ el("path", { d: `M${-r} ${r * .2} C${-r * .6} ${-r * 1.1} ${r * .6} ${-r * 1.1} ${r} ${r * .2} C${r * .5} ${-r * .3} ${-r * .5} ${-r * .3} ${-r} ${r * .2} Z`, fill: C("--rbc-old"), stroke: C("--spleen-d"), "stroke-width": .8 }, g); return; }
  el("ellipse", { rx: r, ry: r * .9, fill: red, stroke: C("--spleen-d"), "stroke-width": .6 }, g);
  el("ellipse", { rx: r * .45, ry: r * .4, fill: C("--rpulp"), opacity: .55 }, g);
  if (kind === "par"){ el("circle", { cx: r * .35, cy: -r * .2, r: r * .32, fill: "none", stroke: C("--parasite"), "stroke-width": 1.4 }, g); el("circle", { cx: r * .5, cy: -r * .35, r: 1, fill: C("--parasite") }, g); }
}
function buildSlits(){
  sFig.textContent = ""; sDyn = { cells: [], acc: 0 };
  const F = Sim.F, removed = !F.len || F.fn < .05;
  const g = el("g", {}, sFig), cg = el("g", {}, g), L = el("g", { class: "labels" }, g);
  sFig.classList.toggle("hide-labels", !V.labS);
  el("rect", { x: 10, y: 10, width: 620, height: 270, rx: 14, fill: C("--rpulp"), opacity: removed ? .15 : .35, "data-part": "cords" }, g);
  /* the reticular mesh of the cord */
  for (let i = 0; i < 14; i++){ const x = 30 + i * 44; el("path", { d: `M${x} 30 C${x + 20} 90 ${x - 18} 150 ${x + 10} 220`, fill: "none", stroke: C("--spleen-d"), "stroke-width": .8, opacity: .25, "pointer-events": "none" }, g); }
  /* the arteriole's open end, top left */
  el("path", { d: "M10 40 C40 42 60 46 84 54", fill: "none", stroke: C("--artery-d"), "stroke-width": 12, "stroke-linecap": "round" }, g);
  el("path", { d: "M10 40 C40 42 60 46 84 54", fill: "none", stroke: C("--artery"), "stroke-width": 7, "stroke-linecap": "round", "data-part": "centralArt" }, g);
  /* macrophages in the cord */
  sDyn.macs = [[170, 196], [360, 206], [540, 192]];
  sDyn.macs.forEach(([x, y]) => el("path", { d: `M${x - 22} ${y} C${x - 24} ${y - 20} ${x + 10} ${y - 26} ${x + 22} ${y - 8} C${x + 30} ${y + 10} ${x + 6} ${y + 22} ${x - 10} ${y + 17} C${x - 20} ${y + 14} ${x - 21} ${y + 6} ${x - 22} ${y} Z`, fill: C("--mac"), stroke: C("--spleen-d"), "stroke-width": 1.2, "data-part": "macrophage" }, g));
  /* the sinus wall: stave cells and slits */
  el("rect", { x: 10, y: WALL_Y + 8, width: 620, height: 34, fill: C("--vein"), opacity: removed ? .15 : .45, "data-part": "sinus" }, g);
  sDyn.slits = [];
  for (let x = 16, i = 0; x < 580; x += 50, i++){
    el("rect", { x, y: WALL_Y - 4, width: 44, height: 12, rx: 6, fill: C("--stave"), opacity: removed ? .3 : 1, "data-part": "sinus" }, g);
    sDyn.slits.push(x + 47);
  }
  sDyn.slits.pop();
  /* the cell types, as a key along the bottom */
  const key = [["norm", "redCell", "Healthy disc"], ["sph", "spherocyte", "Spherocyte"], ["sick", "sickle", "Sickled cell"], ["par", "parasite", "Malaria parasite"]];
  key.forEach(([k, part, s], i) => {
    const x = 60 + i * 150, kg = el("g", { transform: `translate(${x} 316)`, "data-part": part }, g);
    cellShape(kg, k, 9); el("rect", { x: -14, y: -14, width: 130, height: 28, fill: "transparent" }, kg);
    note(L, x + 16, 320, s, "start", "g-label");
  });
  g.insertBefore(cg,L);cg.id="particles";sDyn.cg = cg; sDyn.removed = removed;
  if (removed){
    note(L, 320, 140, F.len ? "This spleen no longer filters: nothing is held back here" : "No spleen: red cells are no longer tested at the slits", "middle", "g-label in halo");
    note(L, 320, 160, "Old cells are still cleared, by macrophages in the liver", "middle", "g-label halo");
  }
  note(L, 92, 50, "Open end of an arteriole", "start", "g-label sm halo"); note(L, 620, 30, "Cord of the red pulp", "end", "g-label halo");
  note(L, 540, 170, "Macrophage", "middle", "g-label sm halo"); note(L, 620, WALL_Y + 30, "Venous sinus → splenic vein", "end", "g-label halo");
  note(L, 20, WALL_Y - 10, "Stave cells, with slits about 1 µm wide between them", "start", "g-label sm halo");
  O.bindParts(sFig);
}
const cellParts={norm:"redCell",sph:"spherocyte",par:"parasite",sick:"sickle"};
function cellKind(){
  const r = random();
  if (P.para > 0 && r < P.para / 100) return "par";
  if (P.gene === "sickle" && r < .5) return "sick";
  if (P.hs > 0 && r < Math.min(.85, P.hs * .08)) return "sph";
  return "norm";
}
function animSlits(dt){
  if (sDyn.removed) return;
  dt = clamp(dt, 0, .1);
  const F = Sim.F, stuckP = clamp(F.perPass * SHOW * (P.para ? 1.5 : 1), 0, .85);
  sDyn.acc += dt * 1.6;
  while (sDyn.acc > 1 && sDyn.cells.length < 26){
    sDyn.acc -= 1;
    const kind = cellKind(), weak = kind !== "norm";
    const stuck = random() < (weak ? Math.min(.95, stuckP * 2.2) : stuckP * .5);
    const target = sDyn.slits[Math.floor(random() * sDyn.slits.length)];
    const gEl = el("g", { "data-part": cellParts[kind] }, sDyn.cg), inner = el("g", {}, gEl); cellShape(inner, kind);
    sDyn.cells.push({ g: gEl, inner, kind, x: 70 + random() * 20, y: 55 + random() * 10, tx: target, stuck, st: "drift", t: 0, ph: random() * 6 });
  }
  if (sDyn.acc > 1) sDyn.acc = 1;
  for (let i = sDyn.cells.length - 1; i >= 0; i--){
    const c = sDyn.cells[i]; c.t += dt;
    if (c.st === "drift"){
      const dy = WALL_Y - 12 - c.y, dx = c.tx - c.x, d = Math.hypot(dx, dy) || 1, v = 42;
      c.x += dx / d * v * dt + Math.sin(c.t * 2 + c.ph) * 10 * dt; c.y += dy / d * v * dt;
      if (d < 4){ c.st = c.stuck ? "stuck" : "squeeze"; c.t = 0; }
    } else if (c.st === "squeeze"){
      c.y += 18 * dt; const k = clamp((c.y - (WALL_Y - 12)) / 24);
      const sx = 1 - .78 * Math.sin(Math.PI * k), sy = 1 + .7 * Math.sin(Math.PI * k);
      c.sx=sx;c.sy=sy;
      c.inner.setAttribute("transform", `scale(${sx.toFixed(2)} ${sy.toFixed(2)})`);
      if (k >= 1){ c.sx=c.sy=1;c.st = "sinus"; c.t = 0; c.inner.removeAttribute("transform"); }
    } else if (c.st === "sinus"){
      c.x += 70 * dt; if (c.y < WALL_Y + 24) c.y += 20 * dt;
      if (c.x > 640){ c.g.remove(); sDyn.cells.splice(i, 1); continue; }
    } else if (c.st === "stuck"){
      if (c.t > 1.4){ c.st = "eaten"; c.t = 0; const m = sDyn.macs.reduce((b, q) => Math.abs(q[0] - c.x) < Math.abs(b[0] - c.x) ? q : b); c.mx = m[0]; c.my = m[1]; }
    } else if (c.st === "eaten"){
      c.x = lerp(c.x, c.mx, dt * 1.8); c.y = lerp(c.y, c.my, dt * 1.8);
      c.g.setAttribute("opacity", Math.max(0, 1 - c.t / 1.4).toFixed(2));
      if (c.t > 1.4){ c.g.remove(); sDyn.cells.splice(i, 1); continue; }
    }
    c.g.setAttribute("transform", `translate(${c.x.toFixed(1)} ${c.y.toFixed(1)})`);
  }
}
