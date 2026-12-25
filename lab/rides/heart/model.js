/* -------------------------------------------------------------------------
   THE CONDUCTION SYSTEM IN 3D: a see-through beating heart with its wiring.
   The heart is a few closed bodies: the ventricles, each atrium and the great
   vessels. Each body has a solid far wall and a translucent near one. They are
   drawn whole, from the back to the front, so the order holds from any side.
   The wiring stays visible through all of them. All timing comes from Heart, as in
   the 2D figure: nothing here keeps its own clock.
   ------------------------------------------------------------------------- */
function conductionModel(node, { reducedMotion = false, onSelect = () => {}, onDraw = null } = {}) {
const { v3, rgb, cmix, rgbs, newell, centroid } = R3D, { h2w, setPose, pose, place, wires, band } = Anatomy;
const cv = R3D.makeCanvas(node), DC = 7;
const cam = { yaw: -14, pitch: 6, ty: -14, tp: 6, spin: !reducedMotion, labels: true, wall: true, vessels: true, bare: false /* without the wiring */, layers: false /* the outer layer recovers before the inner one */ };
const { meshes, mesh, tube, begin, xform, rotN, faces, paint } = R3D.scene(cam, h2w, DC);
const near = document.createElement("canvas"), nearCtx = near.getContext("2d");
let col = null, sel = null, hover = null, drag = null, F = 1, shape = null, sheet = [], walls = [], slow = false, samples = -24, cost = 0, slowWindows = 0;

/* the plane between the ventricles and the inferior vena cava */
const CAVA = { n: [-.88, 0, -.47], p: [-.82, 0, -.44] };

/* ---------- meshes ---------- */
/* look: "in" shows the faces seen from inside (the far wall), "out" the near side */
function gridMesh(part, look, g, open, wave){
  const faces = [];
  for (let i = 0; i < g.nu; i++) for (let j = 0; j < g.nv; j++) faces.push([i * g.nv + j, i * g.nv + (j + 1) % g.nv, (i + 1) * g.nv + (j + 1) % g.nv, (i + 1) * g.nv + j]);
  const m = mesh("wall", part, g.rows.length, faces, { pts: g.rows, look, wave, front: new Float32Array(g.rows.length), on: new Float32Array(g.rows.length) });
  m.times = g.rows.map(wave === "atria" ? Anatomy.atrialTime : q => Anatomy.ventricularTimes(q.as || q));
  if (wave === "atria") m.chaos = g.rows.map(q => { const p = Anatomy.rest(q); return [Math.hypot(p[0] + 1.1, p[1] - .6, p[2]) * 5.2, Math.hypot(p[0] - .5, p[1] - .2, p[2] + .5) * 6.1, Math.hypot(p[0] + .3, p[1] - .9, p[2] + .3) * 7.3]; });
  return m;
}
function atrium(id, nu, nv, k){
  const rows = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j < nv; j++){
    const a = Math.PI * clamp(i / nu, .004, .996), b = 2 * Math.PI * j / nv, r = Anatomy.ATRIA[id].r;
    /* the lower half is boxier, so the atrium stands on the valve plane instead of balancing on it */
    rows.push(Anatomy.atrialPoint(id, [Math.sin(a) * Math.cos(b) * r[0], Math.cos(a) * r[1], Math.sin(a) * Math.sin(b) * r[2]], k, a > Math.PI / 2 ? 5 : undefined));
  }
  return { rows, nu, nv };
}
/* close a chamber at the apex and at the valve plane: a last ring of the grid at each end, drawn together */
const MIDDLE = Anatomy.wallPoint(0, 0, 0);
function closed(g, base = () => MIDDLE){
  const first = g.rows.slice(0, g.nv), last = g.rows.slice(-g.nv);
  const lid = first.map(q => ({ mix: [q, base(q)], t: 1, u: q.u, rho: q.rho, phi: q.phi, lid: true }));
  const tip = last.map(q => ({ ...Anatomy.wallPoint(q.u, 0, q.phi), as: q }));
  return { rows: [...lid, ...g.rows, ...tip], nu: g.nu + 2, nv: g.nv };
}
/* At the back the septum reaches the outside of the heart sooner than at the front, so the right ventricle ends there */
const RV_BACK = 62;
function rightChamber(nu, nv){
  const g = Anatomy.rightChamber(nu, nv), turn = phi => phi > 180 ? 180 + (phi - 180) * RV_BACK / Anatomy.RV_HALF : phi;
  g.rows = g.rows.map((q, i) => { const phi = turn(q.phi), septum = q.rho === 1; return Object.assign(Anatomy.wallPoint(q.u, septum || i >= nu * nv ? 1 : Anatomy.rvFree(q.u, phi), phi), { septum }); });
  /* its lid closes across the crescent, from each point of the free wall to the septum opposite */
  const lid = g.rows.slice(0, nv).map(q => ({ mix: [q, Anatomy.wallPoint(0, (1 + Anatomy.rvFree(0, q.phi)) / 2, q.phi)], t: 1, u: q.u, rho: q.rho, phi: q.phi, septum: q.septum, lid: true }));
  return { rows: [...lid, ...g.rows], nu: nu + 1, nv };
}
function geometry(low){
  meshes.length = 0;
  const a = low ? [5, 10] : [8, 16], v = low ? [7, 16] : [10, 24];
  const heart = gridMesh("myocardium", "in", closed(Anatomy.shell(...v)), true, "ventricles");
  const lv = gridMesh("lv", "in", closed(Anatomy.leftChamber(v[0] - 2, v[1] - 4)), true, "ventricles");
  const rv = gridMesh("rv", "in", rightChamber(v[0] - 2, low ? 16 : 26), true, "ventricles");
  for (const id of ["ra", "la"]) gridMesh(id, "in", atrium(id, ...a, .88), false, "atria");
  const outside = ["ra", "la"].map(id => gridMesh(id, "out", atrium(id, ...a, 1), false, "atria"));
  const per = low ? 1 : 2, nr = low ? 8 : 12, at = p => h2w(p);
  /* the arteries spring from the valve plane, the veins open into their atrium */
  tube("svc", at([-.72, .74, 0]), [[0, 0, 0], [-.05, .38, -.02], [-.07, .76, .02]], .17, "co2", per, nr);
  tube("ivc", at([-1.02, .1, -.3]), [[0, 0, 0], [-.02, -.26, -.1], [0, -.5, -.2]], .16, "co2", per, nr);
  tube("aorta", at([-.16, 0, .16]), [[0, 0, 0], [-.05, .4, .02], [-.08, .8, 0], [.02, 1.16, -.16], [.26, 1.34, -.46]], .22, "o2", per, nr);
  tube("pulmonaryTrunk", at([.02, 0, .6]), [[0, 0, 0], [.06, .32, -.06], [.17, .62, -.24], [.36, .84, -.52]], .2, "co2", per, nr);
  for (const y of [.54, .28]) tube("pulmonaryVeins", at([.6, y, -.6]), [[0, 0, 0], [.24, .02, 0], [.46, .04, .02]], .09, "o2", low ? 1 : 2, low ? 7 : 9);
  for (const m of meshes) if (m.kind === "tube") for (let k = 0; k < m.n; k++){ const q = m.rings[k]; for (let i = 0; i < 3; i++) m.hp[k * 3 + i] = q.c[i] + q.e[i] * m.r * q.s; }
  /* cut the arteries along the valve plane, so their lower end is never in sight */
  const up = h2w([0, 1, 0]);
  for (const m of meshes) if (m.part === "aorta" || m.part === "pulmonaryTrunk"){
    const axis = v3.norm(v3.sub(m.pts[1], m.pts[0]));
    for (let k = 0; k < nr; k++){ const p = [m.hp[k * 3], m.hp[k * 3 + 1], m.hp[k * 3 + 2]], d = v3.dot(p, up) / v3.dot(axis, up); for (let i = 0; i < 3; i++) m.hp[k * 3 + i] = p[i] - axis[i] * d; }
  }
  const was = { ...pose };
  setPose(1, 0, 0); build();
  /* which way each face looks */
  for (const m of meshes) m.faces.forEach((f, i) => {
    const n = newell(m.hp, f), c = centroid(m.hp, f);
    let ref;
    if (m.kind === "tube") ref = i === m.faces.length - 2 ? m.pts[1] : i === m.faces.length - 1 ? m.pts[m.pts.length - 2] : m.rings[f[0]].c;
    else if (m.wave === "atria") ref = Anatomy.ATRIA[m.part].c;
    else if (m.pts[f[0]].lid) ref = v3.add(c, [0, -1, 0]);      /* a lid lies above its chamber */
    else if (m === rv){
      /* the middle of the crescent at this height and angle */
      const q = m.pts[f[0]], r = m.pts[f[1]], phi = Math.min(q.phi, r.phi) + Math.abs(q.phi - r.phi) / 2, u = (q.u + m.pts[f[2]].u) / 2;
      const p = [0, 0, 0]; place(Anatomy.wallPoint(u, (1 + Anatomy.rvFree(u, phi)) / 2, phi), p, 0); ref = p;
    } else { const p = [0, 0, 0]; place(Anatomy.wallPoint((m.pts[f[0]].u + m.pts[f[2]].u) / 2, .02, 0), p, 0); ref = p; }
    m.sign[i] = (v3.dot(n, v3.sub(c, ref)) >= 0 ? 1 : -1) * (m.look === "in" ? -1 : 1);
  });
  /* how far each face is set back in the drawing order */
  heart.back = heart.faces.map(() => 6); lv.back = lv.faces.map(() => 2);
  rv.back = rv.faces.map(f => rv.pts[f[0]].septum && rv.pts[f[1]].septum && !rv.pts[f[0]].lid ? 0 : 4);
  for (const m of meshes) m.drawItems.forEach((it, k) => it.k = k);
  /* the near wall is drawn on its own, so the renderer doesn't light it */
  for (const m of outside) meshes.splice(meshes.indexOf(m), 1);
  sheet = [heart, ...outside];
  walls = [...meshes.filter(m => m.kind === "wall"), ...outside];
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const m of meshes) for (let k = 0; k < m.n; k++){ let p = [m.hp[k * 3], m.hp[k * 3 + 1], m.hp[k * 3 + 2]]; if (m.kind !== "tube") p = h2w(p); for (let i = 0; i < 3; i++){ lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); } }
  const c = lo.map((v, i) => (v + hi[i]) / 2);
  Object.assign(pose, was);
  shape = { low, CEN: { c, r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2 * .74 } };
}
function build(){
  for (const m of meshes) if (m.kind === "wall") for (let k = 0; k < m.n; k++) place(m.pts[k], m.hp, k * 3);
  for (let i = 1; i < sheet.length; i++){ const m = sheet[i]; for (let k = 0; k < m.n; k++) place(m.pts[k], m.hp, k * 3); }
}
for (const w of wires) Object.assign(w, { hp: new Float32Array(w.n * 3), cp: new Float32Array(w.n * 3), sp: new Float32Array(w.n * 2), lit: new Float32Array(w.n) });

/* ---------- the moment, read from the simulation ---------- */
const now = { p: null, v: null, next: null, held: 0, blocked: null, ectopic: 0, stage: "" };
const last = (list, t) => { for (let i = list.length - 1; i >= 0; i--) if (list[i].t <= t) return list[i]; return null; };
function read(){
  const S = Heart.S, t = S.t, still = S.rhythm === "afib" || S.rhythm === "saArrest";
  const p = now.p = still ? null : last(S.P, t), v = now.v = last(S.V, t), pend = S.pend[0];
  now.next = pend && pend.t - t < .06 ? pend : v;                       /* the bundle fires just before the QRS */
  const since = p ? t - p.t : 9;
  now.held = p && p.cond ? (since > .04 && since < p.pr - .03 ? 1 : 0) : p && since > .04 && since < .2 ? .6 : 0;
  now.ectopic = v && v.junc ? 1 - smooth(.04, .16, t - v.t) : 0;        /* the AV junction sets this beat itself */
  now.blocked = null;
  if (p && !p.cond){
    /* Mobitz II fails below the AV node, the others in it */
    if (S.rhythm === "mobitz2"){ if (since > p.pr - .045 && since < .5) now.blocked = "his"; }
    else if (since > .06 && since < .5) now.blocked = "avNode";
  }
  const tt = v ? t - v.t : 9, qt = Heart.qtFor(v && v.rr || .88), dur = v && v.kind !== "n" ? .15 : .085, bundle = now.next && now.next !== v;
  now.stage = tt < dur ? "ventricles" : bundle ? "bundle" : now.blocked && since < .3 ? "blocked" : S.rhythm === "afib" ? (tt < qt - .1 ? "squeeze" : "chaos") :
    p && since < .05 ? "sa" : p && since < .1 ? "atria" : now.held ? "av" : tt < qt - .1 ? "squeeze" : tt < qt ? "recover" : "rest";
}
/* how strongly a wave that passed at a given moment still shows */
const flash = (dt, tail) => dt < 0 || dt > tail ? 0 : 1 - dt / tail;
function light(){
  const S = Heart.S, t = S.t, { p, v, next } = now;
  const since = p ? t - p.t : 9, aOff = 1 - smooth(.2, .3, since);
  const tt = v ? t - v.t : 9, qt = Heart.qtFor(v && v.rr || .88), vOff = 1 - smooth(qt - .12, qt, tt), kind = v ? v.kind : "n";
  for (const m of walls){
    if (m.wave === "atria" && S.rhythm === "afib"){
      /* many wavelets at once, at the fibrillation rates of the page's ECG */
      for (let k = 0; k < m.n; k++){ const c = m.chaos[k], x = Math.sin(t * 38.3 - c[0]) + Math.sin(t * 52.2 - c[1]) + Math.sin(t * 44.6 + c[2]); m.on[k] = smooth(.15, 1, x); m.front[k] = smooth(1.2, 2.4, x) * .6; }
      continue;
    }
    for (let k = 0; k < m.n; k++){
      const d = m.wave === "atria" ? since - m.times[k] : tt - m.times[k][kind], off = m.wave === "atria" ? aOff : !cam.layers || tt < qt - .15 ? vOff : 1 - smooth(-.09, 0, tt - qt + .06 * m.times[k].depth);
      m.on[k] = d < 0 ? 0 : off; m.front[k] = flash(d, .022);
    }
  }
  const n = next ? t - next.t : 9;
  for (const w of wires){
    const dead = next && ((next.kind === "lbbb" && w.side === "l") || (next.kind === "rbbb" && w.side === "r"));
    w.dead = (S.rhythm === "lbbb" && w.side === "l") || (S.rhythm === "rbbb" && w.side === "r");
    for (let i = 0; i < w.n; i++){
      const s = lerp(w.from, w.to, i / (w.n - 1));
      let x = 0;
      if (w.leg === "inter") x = p ? flash(since - .045 * s, .03) : 0;
      else if (w.leg === "bach") x = p ? flash(since - .05 * s, .03) : 0;
      else if (w.leg === "his"){
        x = next && !next.junc ? flash(n + .045 - .015 * s, .03) : now.ectopic * s;
        if (now.blocked === "his" && s < .5) x = Math.max(x, flash(since - p.pr + .045 - .015 * s, .06));
      } else if (dead) x = 0;
      else if (w.leg === "branch") x = next && !next.junc ? flash(n + .03 - .03 * s, .03) : 0;
      else x = v ? flash(tt - .03 * s, .035) : 0;
      w.lit[i] = x;
    }
  }
}
function step(dt, real){
  const S = Heart.S, b = Heart.beat, p = S.rhythm === "afib" ? null : last(S.P, S.t), ta = p ? S.t - p.t - .04 : 9;
  /* the atrial squeeze is the simulation's own: it starts 0.04 s after the P wave does */
  setPose(S.Vlv / Math.max(60, b.edv), ta >= 0 && ta < .16 ? Math.sin(Math.PI * ta / .16) ** 2 : 0, (S.Vla - 60) / 40);
  read(); light();
  if (cam.spin && !drag) cam.ty += real * 9;
  const e = 1 - Math.exp(-real / .35);
  cam.yaw += (cam.ty - cam.yaw) * e; cam.pitch += (cam.tp - cam.pitch) * e;
}

/* ---------- drawing ---------- */
const css = getComputedStyle(document.documentElement), color = k => css.getPropertyValue(k).trim();
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => col = null);
function palette(){
  const dark = matchMedia("(prefers-color-scheme: dark)").matches;
  col = { myo: rgb(color("--myo")), myo2: rgb(color("--myo-2")), o2: rgb(color("--blood-o2")), co2: rgb(color("--blood-co2")), peri: rgb(color("--peri")), surf: rgb(color("--surface")),
    cond: rgb(color("--cond")), line: rgb(color("--cond-line")), wave: rgb(color("--wave-a")), waveV: rgb(color("--wave-v")), sel: rgb(color("--sel")), grey: rgb(color("--line-strong")),
    ink: color("--ink"), muted: color("--muted"), surface: color("--surface"), glow: [255, 244, 190], front: [255, 205, 92] };
  const pale = (c, k) => cmix(c, col.surf, k);
  col.wall = { myocardium: pale(col.myo2, dark ? .2 : .34), lv: pale(cmix(col.myo, col.o2, .3), dark ? .16 : .34), rv: pale(cmix(col.myo, col.co2, .42), dark ? .16 : .34),
    ra: pale(cmix(col.myo, col.co2, .42), dark ? .12 : .28), la: pale(cmix(col.myo, col.o2, .3), dark ? .12 : .28) };
  col.arterial = pale(cmix(col.o2, col.peri, .3), .3); col.venous = pale(cmix(col.co2, col.peri, .3), .3);
}
function material(m, i, c){
  if (m.kind === "tube") return m.col === "o2" ? c.arterial : c.venous;
  const f = m.faces[i], on = (m.on[f[0]] + m.on[f[1]] + m.on[f[2]] + m.on[f[3]]) / 4, front = (m.front[f[0]] + m.front[f[1]] + m.front[f[2]] + m.front[f[3]]) / 4;
  let base = m.look === "out" ? c.myo : c.wall[m.part];
  if (on > .01) base = cmix(base, m.wave === "atria" ? c.wave : c.waveV, on * .82);
  if (front > .01) base = cmix(base, c.front, Math.min(.9, front));
  return base;
}
/* the end where a vessel joins the heart is never shown */
const shown = ({ m, k }) => m.kind !== "tube" || cam.vessels && k !== m.faces.length - 2;
/* Which body is in front. The valve plane divides the ventricles from everything above them, and a slanting plane
   divides them from the inferior vena cava, so the eye's side of each plane settles it exactly. */
const eyeSide = (n, p) => { const c = [0, 0, 0], s = [0, 0], d = rotN(n, true); xform(p, c, s, 1, true); return -d[0] * c[0] - d[1] * c[1] + d[2] * (DC - c[2]); };
const depthOf = p => { const c = [0, 0, 0], s = [0, 0]; xform(p, c, s, 1, true); return c[2]; };
/* a body's near wall: faint and smooth, so half the resolution is enough. The small atria, and slow or small screens, skip the extra layer */
function drawNear(ctx, list){
  if (!cam.wall) return;
  if (shape.low || list[0].wave === "atria"){ ctx.globalAlpha = .3; drawSheet(ctx, list, false); ctx.globalAlpha = 1; return; }
  const { w, h } = cv, nw = Math.round(node.width / 2), nh = Math.round(node.height / 2);
  if (near.width !== nw || near.height !== nh){ near.width = nw; near.height = nh; }
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (const m of list) for (let k = 0; k < m.n; k++){ const x = m.sp[k * 2], y = m.sp[k * 2 + 1]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  x0 = Math.max(0, Math.floor(x0 - 3)); y0 = Math.max(0, Math.floor(y0 - 3)); x1 = Math.min(w, Math.ceil(x1 + 3)); y1 = Math.min(h, Math.ceil(y1 + 3));
  if (x1 <= x0 || y1 <= y0) return;
  nearCtx.setTransform(nw / w, 0, 0, nh / h, 0, 0); nearCtx.clearRect(x0 - 6, y0 - 6, x1 - x0 + 12, y1 - y0 + 12);
  drawSheet(nearCtx, list);
  const kx = nw / w, ky = nh / h;
  ctx.globalAlpha = .3; ctx.drawImage(near, x0 * kx, y0 * ky, (x1 - x0) * kx, (y1 - y0) * ky, x0, y0, x1 - x0, y1 - y0); ctx.globalAlpha = 1;
}
/* onto its own canvas, or over what is on another one */
function draw(to = null){
  const { ctx, w, h } = to || cv, low = slow || w < 480;
  if (!shape || low !== shape.low){ geometry(low); light(); } /* the new meshes start unlit */
  if (!col) palette();
  const start = performance.now();
  if (!to) ctx.clearRect(0, 0, w, h);
  F = begin(w, h, shape.CEN);
  build();
  for (const m of meshes) xform(m.hp, m.cp, m.sp, m.n, m.kind !== "tube");
  for (const v of wires){ for (let i = 0; i < v.n; i++) place(v.S[i], v.hp, i * 3); xform(v.hp, v.cp, v.sp, v.n, true); }
  for (let i = 1; i < sheet.length; i++){ const m = sheet[i]; xform(m.hp, m.cp, m.sp, m.n, true); }
  const all = faces(material, col, sel, null, ctx), lower = [], upper = [], cava = [];
  const atria = { ra: depthOf(Anatomy.ATRIA.ra.c), la: depthOf(Anatomy.ATRIA.la.c) };
  for (const it of all) if (shown(it)){
    const { m } = it;
    if (m.wave === "ventricles"){
      /* The left chamber is convex and the right one wraps around it. So the order from the back is:
         the outside of the heart, the right free wall, the left chamber, the septum's right side. */
      it.z -= m.back[it.k]; lower.push(it);
    } else if (m.wave === "atria"){ it.z = atria[m.part] - .02 + it.z * .001; upper.push(it); }
    else (m.part === "ivc" ? cava : upper).push(it);
  }
  drawBand(lower);
  /* small or slow screens draw the wiring once, over the walls */
  if (!low && !cam.bare) for (const v of wires) for (let i = 0; i < v.n - 1; i += 5){
    const j = Math.min(v.n - 1, i + 5), z = Math.max(v.cp[i * 3 + 2], v.cp[j * 3 + 2]) + .1, above = v.leg === "inter" || v.leg === "bach";
    (above ? upper : lower).push({ z: above ? (v.S[i].atrium === "la" ? atria.la : atria.ra) : z, t: 1, v, i, j });
  }
  for (const m of sheet) if (m.wave === "atria") upper.push({ z: atria[m.part] + .02, t: 1, sheet: [m] });
  const ventricles = () => { paint(ctx, lower, drawPiece, col, sel); drawNear(ctx, sheet.slice(0, 1)); }, inferior = () => paint(ctx, cava, drawPiece, col, sel), rest = () => paint(ctx, upper, drawPiece, col, sel);
  const beside = eyeSide(CAVA.n, CAVA.p) > 0 ? [ventricles, inferior] : [inferior, ventricles];
  for (const body of eyeSide([0, 1, 0], [0, 0, 0]) > 0 ? [...beside, rest] : [rest, ...beside]) body();
  /* the wiring shows through the wall */
  if (!cam.bare){ for (const v of wires) drawWire(ctx, v, 0, v.n - 1, low ? .8 : .5); drawNodes(ctx); }
  if (cam.labels) drawLabels(ctx, w, h);
  if (onDraw) onDraw(ctx, p => { const c = [0, 0, 0], q = [0, 0]; xform(p, c, q, 1, true); return q; });
  if (!low){
    if (samples >= 0) cost += Math.min(12, performance.now() - start);
    if (++samples === 24){ slowWindows = cost / samples > 6 ? slowWindows + 1 : 0; slow = slowWindows >= 3; cost = samples = 0; }
  }
}
/* the near wall, in a few flat tones: every face of one tone is a single path */
const tones = new Map();
function drawSheet(ctx, list, edges = true){
  for (const m of list){
    for (const list of tones.values()) list.length = 0;
    const P = m.cp, flip = m.look === "in" ? -1 : 1;
    for (let i = 0; i < m.faces.length; i++){
      const f = m.faces[i], a = f[0] * 3, b = f[1] * 3, c = f[2] * 3, d = f[3] * 3;
      /* the diagonals give the face's normal */
      const ux = P[c] - P[a], uy = P[c + 1] - P[a + 1], uz = P[c + 2] - P[a + 2], vx = P[d] - P[b], vy = P[d + 1] - P[b + 1], vz = P[d + 2] - P[b + 2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const k = m.sign[i] * flip / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1); nx *= k; ny *= k; nz *= k;
      const x = (P[a] + P[c]) / 2, y = (P[a + 1] + P[c + 1]) / 2, z = (P[a + 2] + P[c + 2]) / 2;
      if (-nx * x - ny * y + nz * (DC - z) <= 0) continue;
      const lit = clamp(.5 + .42 * (-.424 * nx + .566 * ny + .707 * nz)), on = (m.on[f[0]] + m.on[f[2]]) / 2, front = (m.front[f[0]] + m.front[f[2]]) / 2;
      const key = Math.round(lit * 9) + 10 * Math.round(on * 4) + 50 * Math.round(front * 4);
      let list = tones.get(key); if (!list) tones.set(key, list = []);
      list.push(f);
    }
    const S = m.sp;
    for (const [key, list] of tones) if (list.length){
      const lit = key % 10 / 9, on = Math.floor(key / 10) % 5 / 4, front = Math.floor(key / 50) / 4;
      ctx.beginPath();
      for (const f of list){ ctx.moveTo(S[f[0] * 2], S[f[0] * 2 + 1]); ctx.lineTo(S[f[1] * 2], S[f[1] * 2 + 1]); ctx.lineTo(S[f[2] * 2], S[f[2] * 2 + 1]); ctx.lineTo(S[f[3] * 2], S[f[3] * 2 + 1]); ctx.closePath(); }
      let c = cmix(col.myo, m.wave === "atria" ? col.wave : col.waveV, on * .82); if (front) c = cmix(c, col.front, front * .9);
      ctx.fillStyle = ctx.strokeStyle = rgbs(c, .62 + .62 * lit); ctx.lineWidth = 1.4; ctx.fill(); if (edges) ctx.stroke();
    }
  }
}
const px = (v, i, w) => w * F * DC / (DC - v.cp[i * 3 + 2]);
function drawBand(items){ items.push({ z: Math.max(band.cp[2], band.cp[(band.n - 1) * 3 + 2]) + .05, t: 1, v: band, i: 0, j: band.n - 1, muscle: true }); }
function trace(ctx, v, i, j){ ctx.beginPath(); ctx.moveTo(v.sp[i * 2], v.sp[i * 2 + 1]); for (let k = i + 1; k <= j; k++) ctx.lineTo(v.sp[k * 2], v.sp[k * 2 + 1]); }
function drawPiece(ctx, it, c){
  if (it.sheet) return drawNear(ctx, it.sheet);
  if (it.muscle){ trace(ctx, it.v, it.i, it.j); ctx.lineCap = "round"; ctx.strokeStyle = rgbs(c.myo2, .9); ctx.lineWidth = px(it.v, 0, .13); ctx.stroke(); ctx.strokeStyle = rgbs(c.myo, 1.08); ctx.lineWidth = px(it.v, 0, .09); ctx.stroke(); return; }
  drawWire(ctx, it.v, it.i, it.j, 1);
}
function drawWire(ctx, v, i0, i1, alpha){
  const w = Math.max(1.3, px(v, i0, v.w)), chosen = v.part === sel || v.part === hover, c = v.dead ? col.grey : col.cond;
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.globalAlpha = alpha;
  trace(ctx, v, i0, i1);
  if (chosen){ ctx.strokeStyle = rgbs(col.sel, 1, .6); ctx.lineWidth = w + 7; ctx.stroke(); }
  if (alpha === 1){ ctx.strokeStyle = rgbs(col.line, .9, .75); ctx.lineWidth = w + 1.6; ctx.stroke(); }
  if (v.dead) ctx.setLineDash([4, 4]);
  ctx.strokeStyle = rgbs(c); ctx.lineWidth = w; ctx.stroke(); ctx.setLineDash([]);
  /* the impulse, drawn over the wire in the same place */
  if (alpha < 1){
    ctx.globalAlpha = 1;
    for (let i = i0; i < i1; i++){
      if (Math.max(v.lit[i], v.lit[i + 1]) < .04) continue;
      let j = i, top = 0;
      while (j < i1 && Math.max(v.lit[j], v.lit[j + 1]) >= .04){ top = Math.max(top, v.lit[j], v.lit[j + 1]); j++; }
      /* one halo for the whole stretch, then the impulse itself, brightest at its head */
      trace(ctx, v, i, j); ctx.strokeStyle = rgbs(col.waveV, 1, top * .4); ctx.lineWidth = w + 9; ctx.stroke();
      for (let k = i; k < j; k++){ trace(ctx, v, k, k + 1); ctx.strokeStyle = rgbs(cmix(c, col.glow, (v.lit[k] + v.lit[k + 1]) / 2)); ctx.lineWidth = w + 2; ctx.stroke(); }
      i = j;
    }
  }
  ctx.globalAlpha = 1;
}
const his = wires.find(w => w.part === "his"), atrialWire = wires[0];
const spots = { saNode: [atrialWire, 0, .075, .05], avNode: [atrialWire, atrialWire.n - 1, .06, .045] };
function drawNodes(ctx){
  const t = Heart.S.t, glow = { saNode: now.p ? 1 - smooth(0, .12, t - now.p.t) : 0, avNode: Math.max(now.held, now.ectopic) };
  for (const [id, [v, i, rx, ry]] of Object.entries(spots)){
    const x = v.sp[i * 2], y = v.sp[i * 2 + 1], a = px(v, i, rx), b = px(v, i, ry), g = glow[id];
    if (g > .05){ const r = a * (2 + 1.6 * g), halo = ctx.createRadialGradient(x, y, a * .6, x, y, r); halo.addColorStop(0, rgbs(col.waveV, 1, .75 * g)); halo.addColorStop(1, rgbs(col.waveV, 1, 0)); ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
    ctx.beginPath(); ctx.ellipse(x, y, a, b, -.35, 0, 7);
    if (id === sel || id === hover){ ctx.strokeStyle = rgbs(col.sel); ctx.lineWidth = 8; ctx.stroke(); }
    ctx.fillStyle = rgbs(cmix(col.cond, [255, 255, 255], g)); ctx.fill(); ctx.strokeStyle = rgbs(col.line); ctx.lineWidth = 1.5; ctx.stroke();
  }
  /* a bar across the wire where the impulse stops */
  const bar = (v, i) => {
    const j = Math.min(v.n - 1, i + 1), k = Math.max(0, i - 1), dx = v.sp[j * 2] - v.sp[k * 2], dy = v.sp[j * 2 + 1] - v.sp[k * 2 + 1], l = Math.hypot(dx, dy) || 1, x = v.sp[i * 2], y = v.sp[i * 2 + 1], r = Math.max(8, px(v, i, .1));
    ctx.beginPath(); ctx.moveTo(x - dy / l * r, y + dx / l * r); ctx.lineTo(x + dy / l * r, y - dx / l * r); ctx.lineCap = "round"; ctx.strokeStyle = col.surface; ctx.lineWidth = 6.5; ctx.stroke(); ctx.strokeStyle = col.ink; ctx.lineWidth = 3.5; ctx.stroke();
  };
  if (now.blocked) bar(his, now.blocked === "his" ? Math.round(his.n / 2) : 1);
  const branch = Heart.S.rhythm === "lbbb" ? "lbb" : Heart.S.rhythm === "rbbb" ? "rbb" : "";
  if (branch) bar(wires.find(w => w.part === branch), 4);
}
/* where each name points: a wire and how far along it */
const at = (part, k, f) => { const v = wires.filter(w => w.part === part)[k]; return [v, Math.round((v.n - 1) * f)]; };
const NAMES = [["saNode", "SA node", atrialWire, 0], ["bachmann", "Bachmann’s bundle", ...at("bachmann", 0, .78)], ["avNode", "AV node", atrialWire, atrialWire.n - 1], ["his", "Bundle of His", ...at("his", 0, .6)],
  ["lbb", "Left bundle branch", ...at("lbb", 1, .55)], ["rbb", "Right bundle branch", ...at("rbb", 0, .55)], ["moderator", "Moderator band", ...at("rbb", 1, .55)], ["purkinje", "Purkinje fibres", ...at("purkinje", 0, .8)]];
/* does a body lie over this point of the screen? */
function covers(m, x, y){
  const S = m.sp;
  return m.faces.some(f => { let inside = false; for (let a = 0, b = 3; a < 4; b = a++){ const xa = S[f[a] * 2], ya = S[f[a] * 2 + 1], xb = S[f[b] * 2], yb = S[f[b] * 2 + 1]; if ((ya > y) !== (yb > y) && x < (xb - xa) * (y - ya) / (yb - ya) + xa) inside = !inside; } return inside; });
}
const widths = new Map();
function widthOf(ctx, name){ const k = ctx.font + name; let x = widths.get(k); if (x === undefined) widths.set(k, x = ctx.measureText(name).width); return x; }
function drawLabels(ctx, w, h){
  const small = w < 480, size = small ? 10.5 : 12, gap = small ? 18 : 24;
  ctx.save(); ctx.lineJoin = "round"; ctx.textBaseline = "middle";
  /* the chambers, at their centres */
  ctx.font = `600 ${size + 1}px system-ui`; ctx.textAlign = "center";
  const chambers = [["ra", "RA"], ["la", "LA"], ["rv", "RV"], ["lv", "LV"]].map(([part, name]) => {
    const m = meshes.find(x => x.part === part && x.look === "in"); let x = 0, y = 0, z = 0;
    for (let k = 0; k < m.n; k++){ x += m.sp[k * 2]; y += m.sp[k * 2 + 1]; z += m.cp[k * 3 + 2]; }
    return { name, x: x / m.n, y: y / m.n, z: z / m.n };
  });
  const above = eyeSide([0, 1, 0], [0, 0, 0]) > 0;
  for (const { name, x, y, z } of chambers){
    /* a chamber hidden straight behind another gives up its name */
    if (chambers.some(c => c.z > z && Math.abs(c.x - x) < 26 && Math.abs(c.y - y) < 16)) continue;
    /* fainter when another chamber stands in front */
    const atrium = name[1] === "A", hidden = atrium !== above && sheet.some(m => (m.wave === "atria") !== atrium && covers(m, x, y));
    ctx.globalAlpha = hidden ? .5 : 1;
    ctx.strokeStyle = "rgba(60,25,20,.45)"; ctx.lineWidth = 3; ctx.strokeText(name, x, y); ctx.fillStyle = "#fff"; ctx.fillText(name, x, y);
  }
  ctx.globalAlpha = 1;
  if (cam.labels === "chambers"){ ctx.restore(); return; }
  const list = NAMES.map(([id, name, v, i]) => ({ id, name, x: v.sp[i * 2], y: v.sp[i * 2 + 1] })), mid = list.reduce((n, l) => n + l.x, 0) / list.length;
  for (const right of [false, true]){
    const side = list.filter(l => (l.x > mid) === right).sort((a, b) => a.y - b.y);
    let next = 14; for (const l of side){ l.ly = Math.max(next, l.y); next = l.ly + gap; }
    let top = h - 14; for (let k = side.length - 1; k >= 0; k--){ side[k].ly = Math.min(side[k].ly, top); top = side[k].ly - gap; }
    for (const l of side){
      const x = right ? w - 8 : 8, on = l.id === sel;
      ctx.font = `${on ? 700 : 600} ${size}px system-ui`; ctx.textAlign = right ? "right" : "left";
      const edge = right ? x - widthOf(ctx, l.name) - 6 : x + widthOf(ctx, l.name) + 6;
      ctx.beginPath(); ctx.moveTo(edge, l.ly); ctx.lineTo(right ? edge - 10 : edge + 10, l.ly); ctx.lineTo(l.x, l.y);
      ctx.strokeStyle = col.surface; ctx.globalAlpha = .7; ctx.lineWidth = 3; ctx.stroke(); ctx.globalAlpha = 1; ctx.strokeStyle = col.muted; ctx.lineWidth = 1; ctx.stroke();
      ctx.beginPath(); ctx.arc(l.x, l.y, 2.2, 0, 7); ctx.fillStyle = col.ink; ctx.fill();
      ctx.strokeStyle = col.surface; ctx.lineWidth = 3.5; ctx.strokeText(l.name, x, l.ly); ctx.fillStyle = on ? rgbs(col.line) : col.ink; ctx.fillText(l.name, x, l.ly);
    }
  }
  ctx.restore();
}

/* ---------- looking around ---------- */
const VIEWS = { front: [-14, 6], left: [-90, 6], right: [90, 6], back: [166, 6], above: [-14, 62], below: [-14, -52] };
function turnTo(yaw, pitch){ while (yaw - cam.yaw > 180) yaw -= 360; while (yaw - cam.yaw < -180) yaw += 360; cam.ty = yaw; cam.tp = pitch; cam.spin = false; }
const view = id => turnTo(...VIEWS[id]);
/* turn to the side a part is on */
const FACING = { saNode: "right", internodal: "right", bachmann: "above", avNode: "right", his: "front", rbb: "front", moderator: "front", lbb: "left", purkinje: "left" };
function focusPart(part){ if (FACING[part]) view(FACING[part]); }
function select(part){ sel = part; }
function pick(e){
  const r = node.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let best = null, d = 14;
  for (const [id, [v, i]] of Object.entries(spots)){ const q = Math.hypot(v.sp[i * 2] - x, v.sp[i * 2 + 1] - y) - 8; if (q < d){ d = q; best = id; } }
  for (const v of wires) for (let i = 0; i < v.n; i++){ const q = Math.hypot(v.sp[i * 2] - x, v.sp[i * 2 + 1] - y); if (q < d){ d = q; best = v.part; } }
  return best;
}
node.addEventListener("pointerdown", e => { drag = { x: e.clientX, y: e.clientY, moved: 0 }; node.setPointerCapture(e.pointerId); });
node.addEventListener("pointermove", e => {
  if (!drag){ hover = pick(e); node.style.cursor = hover ? "pointer" : ""; return; }
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY;
  if (drag.moved < 4) return;
  cam.spin = false; cam.ty = cam.yaw = cam.yaw + dx * .5; cam.tp = cam.pitch = clamp(cam.pitch + dy * .5, -80, 80); onSelect(undefined);
});
node.addEventListener("pointerup", e => { if (drag && drag.moved < 4){ const id = pick(e); if (id) onSelect(id); } drag = null; });
node.addEventListener("pointercancel", () => drag = null);
node.addEventListener("pointerleave", () => hover = null);
node.addEventListener("keydown", e => {
  const k = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -15], ArrowDown: [0, 15] }[e.key]; if (!k) return;
  e.preventDefault(); cam.spin = false; cam.ty += k[0]; cam.tp = clamp(cam.tp + k[1], -80, 80); onSelect(undefined);
});
geometry(cv.w < 480);
return { node, cam, step, draw, focusPart, select, view, now, wires, meshes, sheet: () => sheet, CAVA, get low(){ return shape && shape.low; }, get faceCount(){ return [...meshes, ...sheet].reduce((n, m) => n + m.faces.length, 0); } };
}
