function siteModel($, O, Heart) {
/* -------------------------------------------------------------------------
   3D CORONARY MODEL: a beating heart drawn in software 3D on a canvas
   (no WebGL, no library). Painter's algorithm over a few thousand faces.
   Heart coordinates: the ventricles are a blunt cone, u runs from the base
   (0; negative values round off into the top) to the apex (1), θ in degrees
   around the long axis: 0° faces forward, +90° the left side, 180° the back.
   Coronary vessels are curves in (u, θ), so they ride on the wall as it beats.
   Every point of the wall knows its AHA segment, so an ischaemic wall darkens
   and bulges in systole instead of squeezing (dyskinesis).
   ------------------------------------------------------------------------- */
const D2R = Math.PI / 180;
const TH_ANT = 25, TH_POST = 200, VH = 1.6, U_TOP = -.16;
const wrap360 = a => ((a % 360) + 360) % 360;
const angD = (a, b) => { const d = wrap360(a - b); return d > 180 ? d - 360 : d; };
const ART_COLOR = { lad: "var(--lad)", lcx: "var(--lcx)", rca: "var(--rca)", lm: "var(--lad)" };
const ART_VAR = { lad: "--lad", lcx: "--lcx", rca: "--rca", lm: "--lad" };
/* the AHA segment (1–17) under a point of the wall, "rv" for the right ventricle, 0 for the base */
function segmentAt(u, th){
  if (u < .03) return 0;
  if (u > .9) return 17;
  const p = wrap360(th - TH_ANT), span = TH_POST - TH_ANT;
  let wall;
  if (p <= span) wall = p < 42 ? "ant" : p < 95 ? "antlat" : p < 140 ? "inflat" : "inf";
  else if (p < span + 16) wall = "infsep";
  else if (p > 344) wall = "antsep";
  else return "rv";
  if (u < .64){ const b = { ant: 1, antsep: 2, infsep: 3, inf: 4, inflat: 5, antlat: 6 }[wall]; return u < .36 ? b : b + 6; }
  return { ant: 13, antsep: 14, infsep: 14, inf: 15, inflat: 16, antlat: 16 }[wall];
}
/* the resting shape of the ventricles */
function shapeR(u, th){
  const uu = Math.max(0, u);
  let r = Math.sqrt(Math.max(0, 1 - Math.pow(uu, 2.3)));
  if (u < 0) r *= Math.sqrt(Math.max(0, 1 - (u / U_TOP) ** 2));
  r *= 1 + .1 * Math.cos((th - 105) * D2R);                       /* the left ventricle bulges out to the left */
  r *= 1 - .14 * Math.max(0, Math.cos((th - 192) * D2R)) ** 3;     /* the flat diaphragmatic surface */
  const g = 1 - .7 * uu;                                           /* grooves for the arteries */
  r *= 1 - .045 * g * (gauss(angD(th, TH_ANT), 0, 6) + gauss(angD(th, TH_POST), 0, 6)) - .04 * gauss(u, 0, .035);
  return r;
}
/* the heart is tilted in the chest: apex forward, down and to the left */
const TILT_A = 38 * D2R, TILT_B = -24 * D2R;
function h2w(p){
  const x = p[0] * Math.cos(TILT_A) - p[1] * Math.sin(TILT_A), y = p[0] * Math.sin(TILT_A) + p[1] * Math.cos(TILT_A), z = p[2];
  return [x, y * Math.cos(TILT_B) - z * Math.sin(TILT_B), y * Math.sin(TILT_B) + z * Math.cos(TILT_B)];
}
/* the inverse of h2w (a rotation, so its transpose) */
function w2h(p){
  const y = p[1] * Math.cos(TILT_B) + p[2] * Math.sin(TILT_B), z = -p[1] * Math.sin(TILT_B) + p[2] * Math.cos(TILT_B);
  return [p[0] * Math.cos(TILT_A) + y * Math.sin(TILT_A), -p[0] * Math.sin(TILT_A) + y * Math.cos(TILT_A), z];
}
const v3 = { add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; } };
function catmull(p0, p1, p2, p3, t){
  const t2 = t * t, t3 = t2 * t;
  return p1.map((_, i) => .5 * (2 * p1[i] + (-p0[i] + p2[i]) * t + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t2 + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * t3));
}
function spline(pts, per){
  const out = [];
  for (let i = 0; i < pts.length - 1; i++){
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < per; k++) out.push(catmull(p0, p1, p2, p3, k / per));
  }
  out.push(pts[pts.length - 1].slice());
  return out;
}
/* fixed landmarks (heart coordinates) */
const RA_C = [-.8, .3, .02], LA_C = [.04, .4, -.52], AO_ROOT = [-.12, .1, .16], PT_ROOT = [.32, .1, .58];
const OST = { rca: [-.24, .16, .42], lm: [.08, .17, .3] };
/* the coronary tree as curves over the wall. Points are [u, θ] on the surface or { p } fixed in heart coordinates. */
function vesselDefs(dom){
  const V = [];
  const A = (seg, part, w, pts, o = {}) => V.push({ kind: "a", seg, part, w, pts, ...o });
  const W = (part, w, pts, o = {}) => V.push({ kind: "v", seg: "", part, w, pts, ...o });
  A("lm", "lm", .085, [{ p: OST.lm }, [-.085, 2], [-.06, 16]], { label: "Left main", la: .6 });
  A("ladProx", "lad", .07, [[-.06, 16], [-.01, 23], [.1, 25], [.22, 25.5]]);
  A("ladMid", "lad", .06, [[.22, 25.5], [.42, 25.5], [.62, 27]], { label: "LAD", la: .5 });
  A("ladDist", "lad", .05, [[.62, 27], [.8, 31], [.93, 48], [.985, 100]]);
  A("d1", "d1", .04, [[.12, 25.5], [.26, 42], [.44, 58], [.64, 70]], { label: "Diagonal", la: .7 });
  A("ladMid", "d1", .032, [[.42, 25.5], [.56, 41], [.74, 54]], { name: "second diagonal" });
  const lcxEnd = dom === "left" ? [[0, 150], [0, 180], [0, 200]] : dom === "co" ? [[0, 145], [-.002, 168]] : [];
  A("lcx", "lcx", .065, [[-.06, 16], [-.035, 40], [-.016, 75], [-.01, 112], ...lcxEnd], { label: "LCx", la: dom === "right" ? .55 : .3 });
  A("om", "om", .04, [[-.015, 84], [.18, 91], [.42, 97], [.68, 103]], { label: "OM", la: .65 });
  A("rcaProx", "rca", .075, [{ p: OST.rca }, [-.07, -16], [-.03, -45], [-.012, -80]], { label: "RCA", la: .7 });
  A("rcaProx", "rca", .03, [[-.065, -20], [.04, -10], [.15, -2]], { name: "conus" });
  A("rcaProx", "rca", .028, [[-.055, -30], { p: [RA_C[0] + .2, RA_C[1] + .42, RA_C[2] + .16] }], { name: "SA nodal" });
  A("rcaDist", "rca", .068, dom === "left" ? [[-.012, -80], [-.006, -100], [0, -118]] : [[-.012, -80], [-.006, -110], [0, -138], [0, -160]]);
  A("rcaDist", "rca", .033, [[-.008, -86], [.25, -82], [.5, -74], [.72, -62]], { name: "acute marginal" });
  A("pda", "pda", .05, dom === "left" ? [[0, 200], [.25, 199.5], [.55, 198], [.82, 190]] : [[0, -160], [.25, -160.5], [.55, -162], [.82, -170]], { label: "PDA", la: .55 });
  A("pl", "pl", .04, dom === "right" ? [[0, -160], [-.002, -176], [.15, -186], [.38, -194], [.6, -200]] : [[-.004, 168], [.18, 164], [.4, 159], [.62, 155]]);
  W("gcv", .042, [[.84, 41], [.55, 34], [.25, 33], [.035, 33], [.016, 58], [.012, 100], [.012, 150]]);
  W("cs", .08, [[.012, 150], [.008, 182], [.004, 214], { p: [RA_C[0] + .22, RA_C[1] - .26, RA_C[2] - .3] }]);
  W("acv", .03, [[.46, -34], [.22, -44], [.03, -54], { p: [RA_C[0] + .16, RA_C[1] - .06, RA_C[2] + .42] }]);
  W("acv", .026, [[.5, -70], [.25, -75], [.03, -82], { p: [RA_C[0] - .05, RA_C[1] - .1, RA_C[2] + .44] }]);
  return V;
}
const rgbMemo = new Map();
function rgb(cssColor){
  let v = rgbMemo.get(cssColor);
  if (!v){
    const h0 = String(cssColor).trim().replace("#", ""), h = h0.length === 3 ? h0.split("").map(c => c + c).join("") : h0;
    v = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    if (v.some(Number.isNaN)) v = [136, 136, 136];
    rgbMemo.set(cssColor, v);
  }
  return v;
}
const cmix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const rgbs = (c, k = 1, al) => { const r = Math.min(255, c[0] * k) | 0, g = Math.min(255, c[1] * k) | 0, b = Math.min(255, c[2] * k) | 0; return al == null ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${al})`; };

const Cor3D = (() => {
  const node = $("#corCanvas"), cv = makeCanvas(node);
  const LIGHT = v3.norm([-.45, .6, .75]);
  const DC = 7;
  const cam = { yaw: -14, pitch: 6, ty: -14, tp: 6, spin: !O.reducedMotion, ghost: true, veins: true, labels: true };
  let vessels = [], dom = null, hover = null, drag = null, pickSegs = [], faceItems = [];
  const segVal = new Float32Array(18); let rvVal = 0;
  let K = 0, KR = 0, LNG = 1, atr = 1, aoPulse = 1, clock = 0, lastDt = 0;

  /* ---------- meshes ---------- */
  const meshes = [];
  function mesh(kind, part, nVert, faces, opts = {}){ const m = { kind, part, n: nVert, faces, hp: new Float32Array(nVert * 3), cp: new Float32Array(nVert * 3), sp: new Float32Array(nVert * 2), sign: new Int8Array(faces.length), ...opts }; meshes.push(m); return m; }
  /* ventricles */
  const NU = 34, NT = 52;
  const vU = [], vT = [];
  for (let i = 0; i <= NU; i++){ const s = i / NU, u = U_TOP + (1 - U_TOP) * (s < .25 ? s * s / .25 * .6 + s * .4 : s); for (let j = 0; j < NT; j++){ vU.push(Math.min(.999, u)); vT.push(j * 360 / NT); } }
  const vFaces = [], vAttr = [];
  for (let i = 0; i < NU; i++) for (let j = 0; j < NT; j++){
    const a = i * NT + j, b = i * NT + (j + 1) % NT, c = (i + 1) * NT + (j + 1) % NT, d = (i + 1) * NT + j;
    vFaces.push([a, b, c, d]);
    const um = (vU[a] + vU[d]) / 2, tm = (j + .5) * 360 / NT;
    const fat = Math.max(gauss(angD(tm, TH_ANT), 0, 7) * (1 - .8 * Math.max(0, um)), gauss(angD(tm, TH_POST), 0, 7) * (1 - .8 * Math.max(0, um)), gauss(um, 0, .05), um < 0 ? 1 : 0);
    vAttr.push({ seg: segmentAt(um, tm), fat: clamp(fat), noise: mulb(i * 131 + j * 7) });
  }
  const vent = mesh("vent", "myocardium", vU.length, vFaces, { attr: vAttr });
  const vSq = new Float32Array(vU.length), vSeg = vU.map((u, k) => segmentAt(u, vT[k]));
  function surf(u, th, sq){
    const r = shapeR(u, th) * sq, off = .2 * Math.pow(Math.max(0, u), 1.5), s = Math.sin(th * D2R), c = Math.cos(th * D2R);
    return [r * s * 1.06 + off * .87, -u * VH * (u > 0 ? LNG : 1), r * c * .9 + off * .5];
  }
  const segIsch = seg => seg === "rv" ? rvVal : seg ? segVal[seg] : 0;
  function squeeze(u, seg){
    const w = smooth(-.04, .18, u), v = segIsch(seg), k = seg === "rv" ? KR : K;
    return 1 - k * w * (1 - 1.45 * v);
  }
  /* atria: superellipsoids (boxier than spheres, e = 2 is a sphere) in heart coordinates */
  function sphere(part, c, rad, nla = 10, nlo = 18, e = 2){
    const faces = [], dirs = [], f = w => Math.sign(w) * Math.pow(Math.abs(w), 2 / e);
    for (let i = 0; i <= nla; i++) for (let j = 0; j < nlo; j++){ const ph = Math.PI * i / nla, la = 2 * Math.PI * j / nlo; dirs.push([f(Math.sin(ph)) * f(Math.cos(la)) * rad[0], f(Math.cos(ph)) * rad[1], f(Math.sin(ph)) * f(Math.sin(la)) * rad[2]]); }
    for (let i = 0; i < nla; i++) for (let j = 0; j < nlo; j++) faces.push([i * nlo + j, i * nlo + (j + 1) % nlo, (i + 1) * nlo + (j + 1) % nlo, (i + 1) * nlo + j]);
    return mesh("sphere", part, dirs.length, faces, { c, dirs });
  }
  sphere("ra", RA_C, [.5, .56, .52], 12, 20, 2.5);
  sphere("la", LA_C, [.7, .4, .46], 12, 22, 2.8);
  sphere("la", [-.36, .4, -.3], [.42, .38, .36], 8, 14, 2.4);   /* the interatrial groove, so the two atria read as one block */
  /* vessels and auricles: tubes in world coordinates. rf(t) shapes the radius along the tube (t from 0 to 1);
     tone "atrium" draws a tube as atrial muscle; caps: false leaves the ends open (a tapered tip closes itself) */
  function tube(part, start, offs, r, col, per = 5, nr = 14, o = {}){
    const pts = spline(offs.map(q => v3.add(start, q)), per), rings = [], faces = [], rf = o.rf || (() => 1);
    let ref = [0, 0, 1];
    pts.forEach((p, i) => {
      const t = v3.norm(v3.sub(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)])), s = rf(i / (pts.length - 1));
      if (Math.abs(v3.dot(t, ref)) > .95) ref = Math.abs(t[0]) < .9 ? [1, 0, 0] : [0, 1, 0];
      const a = v3.norm(v3.sub(ref, v3.mul(t, v3.dot(t, ref)))), b = v3.cross(t, a); ref = a;   /* parallel transport: no twist */
      for (let k = 0; k < nr; k++){ const ang = 2 * Math.PI * k / nr; rings.push({ c: p, s, e: v3.add(v3.mul(a, Math.cos(ang)), v3.mul(b, Math.sin(ang))) }); }
    });
    for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < nr; k++) faces.push([i * nr + k, i * nr + (k + 1) % nr, (i + 1) * nr + (k + 1) % nr, (i + 1) * nr + k]);
    const last = pts.length - 1, caps = o.caps !== false;
    if (caps){ faces.push([...Array(nr).keys()].reverse().map(k => k)); faces.push([...Array(nr).keys()].map(k => last * nr + k)); }
    return mesh("tube", part, rings.length, faces, { rings, r, col, pts, caps, tone: o.tone });
  }
  /* a tube whose path is given in heart coordinates */
  const htube = (part, pts, r, col, per, nr, o) => tube(part, [0, 0, 0], pts.map(h2w), r, col, per, nr, o);
  const taper = (a, b) => t => lerp(a, b, smooth(0, 1, t)), flare = (k, w = .2) => t => 1 + (k - 1) * (1 - smooth(0, w, t));
  /* auricles: short curved, tapering pouches */
  htube("ra", [[-.6, .52, .3], [-.5, .5, .5], [-.36, .42, .64], [-.22, .34, .7]], .17, "o2", 4, 12, { rf: t => .35 + .65 * (1 - t * t), tone: "atrium" });
  htube("la", [[.56, .5, -.24], [.78, .46, 0], [.8, .4, .24], [.7, .34, .4]], .15, "o2", 4, 12, { rf: t => .35 + .65 * (1 - t * t), tone: "atrium" });
  /* pulmonary veins: two from each lung, running out sideways from the back of the left atrium
     (in front of the descending aorta on the left, behind the right atrium on the right) */
  for (const [y, dy] of [[.52, .04], [.24, -.04]]){
    tube("pulmonaryVeins", h2w([-.24, y, -.66]), [[0, 0, 0], [-.36, dy, -.02], [-.68, 2 * dy, -.02]], .1, "o2", 3, 12, { rf: flare(1.35) });
    tube("pulmonaryVeins", h2w([.46, y, -.62]), [[0, 0, 0], [.36, dy, .06], [.68, 2 * dy, .12]], .1, "o2", 3, 12, { rf: flare(1.35) });
  }
  /* great vessels */
  const aoStart = v3.add(h2w(AO_ROOT), [0, -.05, 0]), ptStart = v3.add(h2w(PT_ROOT), [0, -.05, 0]), raW = h2w(RA_C);
  /* the aorta: a root bulging with the sinuses of Valsalva, the ascending aorta, the arch passing over the right
     pulmonary artery, and the descending aorta running down behind the left atrium */
  const ao = tube("aorta", aoStart, [[0, 0, 0], [-.03, .35, .02], [-.08, .8, 0], [-.04, 1.28, -.12], [.12, 1.66, -.42], [.38, 1.74, -.78], [.56, 1.5, -1.1], [.64, 1, -1.26], [.66, .3, -1.34], [.64, -.45, -1.36], [.6, -1.05, -1.36]], .29, "o2", 5, 16,
    { rf: t => 1 + .17 * gauss(t, .035, .025) - .04 * smooth(.5, 1, t) });
  /* the three arch branches: brachiocephalic trunk, left common carotid, left subclavian */
  [[.36, [-.1, .55, .06], .12], [.43, [.02, .55, 0], .085], [.5, [.1, .52, -.04], .095]].forEach(([t, d, r]) => {
    const c = ao.pts[Math.round(t * (ao.pts.length - 1))];
    tube("aorta", v3.add(c, [0, .1, 0]), [[0, 0, 0], v3.mul(d, .5), d], r, "o2", 3, 10, { rf: flare(1.3, .3) });
  });
  const ptEnd = [.26, .9, -.5];
  tube("pulmonaryTrunk", ptStart, [[0, 0, 0], [.07, .4, -.04], [.18, .74, -.24], ptEnd], .27, "co2", 4, 14, { rf: t => 1 + .1 * gauss(t, .04, .04) });
  tube("pulmonaryTrunk", v3.add(ptStart, ptEnd), [[0, 0, 0], [.32, .02, -.22], [.66, -.06, -.36]], .17, "co2", 3, 12);
  tube("pulmonaryTrunk", v3.add(ptStart, ptEnd), [[0, 0, 0], [-.36, -.08, -.3], [-.95, -.16, -.36]], .17, "co2", 3, 12);
  tube("svc", v3.add(raW, [.02, .18, -.06]), [[0, 0, 0], [-.03, .7, -.04], [-.06, 1.42, -.06]], .21, "co2", 3, 12, { rf: flare(1.3) });
  tube("ivc", v3.add(raW, [0, -.16, -.14]), [[0, 0, 0], [.02, -.57, -.12], [.04, -1.07, -.2]], .23, "co2", 3, 12, { rf: flare(1.3) });
  /* outward-facing sign of each face, from the resting shape */
  function newell(P, f){ let nx = 0, ny = 0, nz = 0; for (let i = 0; i < f.length; i++){ const a = f[i] * 3, b = f[(i + 1) % f.length] * 3; nx += (P[a + 1] - P[b + 1]) * (P[a + 2] + P[b + 2]); ny += (P[a + 2] - P[b + 2]) * (P[a] + P[b]); nz += (P[a] - P[b]) * (P[a + 1] + P[b + 1]); } return [nx, ny, nz]; }
  function centroid(P, f){ let x = 0, y = 0, z = 0; for (const i of f){ x += P[i * 3]; y += P[i * 3 + 1]; z += P[i * 3 + 2]; } return [x / f.length, y / f.length, z / f.length]; }

  /* ---------- per-frame geometry ---------- */
  function buildVent(){
    const P = vent.hp;
    for (let k = 0; k < vent.n; k++){ const sq = squeeze(vU[k], vSeg[k]); vSq[k] = sq; const p = surf(vU[k], vT[k], sq); P[k * 3] = p[0]; P[k * 3 + 1] = p[1]; P[k * 3 + 2] = p[2]; }
  }
  function buildSpheres(){
    for (const m of meshes) if (m.kind === "sphere"){
      const s = m.auricle ? atr * 1.04 : atr;
      m.dirs.forEach((d, k) => { m.hp[k * 3] = m.c[0] + d[0] * s; m.hp[k * 3 + 1] = m.c[1] + d[1] * s; m.hp[k * 3 + 2] = m.c[2] + d[2] * s; });
    }
  }
  function buildTubes(){
    for (const m of meshes) if (m.kind === "tube"){
      const r = m.r * (m.part === "aorta" ? aoPulse : 1);
      m.rings.forEach((q, k) => { const rr = r * q.s; m.hp[k * 3] = q.c[0] + q.e[0] * rr; m.hp[k * 3 + 1] = q.c[1] + q.e[1] * rr; m.hp[k * 3 + 2] = q.c[2] + q.e[2] * rr; });
    }
  }
  /* world centre and size, from the resting pose */
  buildVent(); buildSpheres(); buildTubes();
  const CEN = (() => {
    let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const m of meshes) for (let k = 0; k < m.n; k++){ const p = [m.hp[k * 3], m.hp[k * 3 + 1], m.hp[k * 3 + 2]], w = m.kind === "tube" ? p : h2w(p); for (let i = 0; i < 3; i++){ lo[i] = Math.min(lo[i], w[i]); hi[i] = Math.max(hi[i], w[i]); } }
    const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2 - .05, (lo[2] + hi[2]) / 2];
    let r = 0; for (const m of meshes) for (let k = 0; k < m.n; k++){ const p = [m.hp[k * 3], m.hp[k * 3 + 1], m.hp[k * 3 + 2]], w = m.kind === "tube" ? p : h2w(p); r = Math.max(r, Math.hypot(w[0] - c[0], w[1] - c[1], w[2] - c[2])); }
    return { c, r };
  })();
  for (const m of meshes){
    m.faces.forEach((f, i) => {
      const n = newell(m.hp, f), c = centroid(m.hp, f);
      let ref;
      if (m.kind === "vent"){ const u = vU[f[0]]; ref = [.2 * Math.pow(Math.max(0, u), 1.5) * .87, c[1], .2 * Math.pow(Math.max(0, u), 1.5) * .5]; }
      else if (m.kind === "sphere") ref = m.c;
      else ref = m.caps && i === m.faces.length - 2 ? m.pts[1] : m.caps && i === m.faces.length - 1 ? m.pts[m.pts.length - 2] : m.rings[f[0]].c;
      m.sign[i] = v3.dot(n, v3.sub(c, ref)) >= 0 ? 1 : -1;
    });
    /* contact shadow: atria and great vessels darken just above the atrioventricular groove */
    if (m.kind !== "vent"){
      m.ao = new Float32Array(m.faces.length);
      m.faces.forEach((f, i) => { const c = centroid(m.hp, f), yh = m.kind === "tube" ? w2h(c)[1] : c[1]; m.ao[i] = .74 + .26 * smooth(-.05, .32, yh); });
    }
  }
  /* ---------- vessels ---------- */
  function buildVessels(d){
    dom = d;
    vessels = vesselDefs(d).map(v => {
      const S = [];
      for (let i = 0; i < v.pts.length - 1; i++){
        const a = v.pts[i], b = v.pts[i + 1], per = 7;
        if (Array.isArray(a) && Array.isArray(b)){
          const p0 = v.pts[Math.max(0, i - 1)], p3 = v.pts[Math.min(v.pts.length - 1, i + 2)];
          const q0 = Array.isArray(p0) ? p0 : a, q3 = Array.isArray(p3) ? p3 : b;
          for (let k = 0; k < per; k++){ const q = catmull(q0, a, b, q3, k / per); S.push({ u: q[0], th: q[1], t3: 0 }); }
        } else {
          const sp = Array.isArray(a) ? a : b, fix = Array.isArray(a) ? b.p : a.p;
          for (let k = 0; k < per; k++){ const t = k / per, t3 = Array.isArray(a) ? smooth(0, 1, t) : 1 - smooth(0, 1, t); S.push({ u: sp[0], th: sp[1], t3, P3: fix }); }
        }
      }
      const e = v.pts[v.pts.length - 1];
      S.push(Array.isArray(e) ? { u: e[0], th: e[1], t3: 0 } : { u: v.pts[v.pts.length - 2][0], th: v.pts[v.pts.length - 2][1], t3: 1, P3: e.p });
      S.forEach(s => { s.seg = segmentAt(s.u, s.th); });
      const n = S.length, out = { ...v, S, n, hp: new Float32Array(n * 3), cp: new Float32Array(n * 3), sp: new Float32Array(n * 2), face: new Float32Array(n), len: 1 };
      return out;
    });
    vessels.forEach(v => {
      placeVessel(v);
      let L = 0; for (let i = 1; i < v.n; i++) L += Math.hypot(v.hp[i * 3] - v.hp[i * 3 - 3], v.hp[i * 3 + 1] - v.hp[i * 3 - 2], v.hp[i * 3 + 2] - v.hp[i * 3 - 1]);
      v.len = Math.max(.1, L);
      const np = Math.max(3, Math.round(L * (v.kind === "a" ? 11 : 7)));
      v.par = Float32Array.from({ length: np }, (_, i) => (i + mulb(i * 17 + v.n) * .6) / np);
    });
  }
  const nrm = new Float32Array(3);
  function placeVessel(v){
    for (let i = 0; i < v.n; i++){
      const s = v.S[i], sq = squeeze(s.u, s.seg), u = Math.min(.97, s.u);
      const p0 = surf(u, s.th, sq), pu = surf(u + .012, s.th, sq), pt = surf(u, s.th + 1.5, sq);
      let n = v3.norm(v3.cross(v3.sub(pt, p0), v3.sub(pu, p0)));
      const ax = [.2 * Math.pow(Math.max(0, u), 1.5) * .87, p0[1], .2 * Math.pow(Math.max(0, u), 1.5) * .5];
      if (v3.dot(n, v3.sub(p0, ax)) < 0) n = v3.mul(n, -1);
      let p = v3.add(p0, v3.mul(n, v.w * .75));
      if (s.t3 > 0) p = [lerp(p[0], s.P3[0], s.t3), lerp(p[1], s.P3[1], s.t3), lerp(p[2], s.P3[2], s.t3)];
      v.hp[i * 3] = p[0]; v.hp[i * 3 + 1] = p[1]; v.hp[i * 3 + 2] = p[2];
      s.n = n;
    }
  }
  /* ---------- camera ---------- */
  let MX = null;
  function camMatrix(){
    const cy = Math.cos(cam.yaw * D2R), sy = Math.sin(cam.yaw * D2R), cp = Math.cos(cam.pitch * D2R), spp = Math.sin(cam.pitch * D2R);
    const W = p => { const x1 = p[0] * cy + p[2] * sy, z1 = -p[0] * sy + p[2] * cy; return [x1, p[1] * cp - z1 * spp, p[1] * spp + z1 * cp]; };
    const Hm = [W(h2w([1, 0, 0])), W(h2w([0, 1, 0])), W(h2w([0, 0, 1]))], Wm = [W([1, 0, 0]), W([0, 1, 0]), W([0, 0, 1])], c = W(CEN.c);
    MX = { Hm, Wm, c };
  }
  let F = 1, CX = 0, CY = 0;
  function xform(src, dst, scr, n, heart){
    const M = heart ? MX.Hm : MX.Wm, c = MX.c;
    for (let k = 0; k < n; k++){
      const x = src[k * 3], y = src[k * 3 + 1], z = src[k * 3 + 2];
      const X = x * M[0][0] + y * M[1][0] + z * M[2][0] - c[0], Y = x * M[0][1] + y * M[1][1] + z * M[2][1] - c[1], Z = x * M[0][2] + y * M[1][2] + z * M[2][2] - c[2];
      dst[k * 3] = X; dst[k * 3 + 1] = Y; dst[k * 3 + 2] = Z;
      const q = F * DC / (DC - Z); scr[k * 2] = CX + X * q; scr[k * 2 + 1] = CY - Y * q;
    }
  }
  const rotN = (n, heart) => { const M = heart ? MX.Hm : MX.Wm; return [n[0] * M[0][0] + n[1] * M[1][0] + n[2] * M[2][0], n[0] * M[0][1] + n[1] * M[1][1] + n[2] * M[2][1], n[0] * M[0][2] + n[1] * M[1][2] + n[2] * M[2][2]]; };
  /* the camera direction that looks straight at a heart-frame normal */
  function faceDir(nh){
    const d = h2w(nh), yaw = Math.atan2(-d[0], d[2]), z1 = -d[0] * Math.sin(yaw) + d[2] * Math.cos(yaw);
    return { yaw: yaw / D2R, pitch: clamp(Math.atan2(d[1], z1) / D2R, -70, 70) };
  }
  function turnTo(t){
    let y = t.yaw; while (y - cam.yaw > 180) y -= 360; while (y - cam.yaw < -180) y += 360;
    cam.ty = y; cam.tp = t.pitch; cam.spin = false; syncSpin();
  }
  function focusPart(part){
    const vs = vessels.filter(v => partOf(v) === part); if (!vs.length) return;
    let n = [0, 0, 0]; vs.forEach(v => v.S.forEach(s => { if (s.n && !s.t3) n = v3.add(n, s.n); }));
    if (Math.hypot(...n) < 1e-6) return;
    const t = faceDir(v3.norm(n)); t.pitch = clamp(t.pitch, -55, 55); turnTo(t);
  }
  const VIEWS = [["front", "Front", () => ({ yaw: -14, pitch: 6 })], ["left", "Left side", () => faceDir([1, -.1, -.15])], ["under", "Underside", () => { const t = faceDir(v3.norm([-.1, -.2, -1])); return { yaw: t.yaw, pitch: -48 }; }], ["right", "Right side", () => faceDir([-1, .05, .25])], ["back", "Back", () => faceDir([.15, .1, -1])]];

  /* ---------- state from the simulation ---------- */
  function partOf(v){ return v.part === "pl" ? owner("pl", dom) : v.part; }
  function ownerOf(v){ return v.kind === "v" ? "vein" : v.part === "pl" ? owner("pl", dom) : v.part === "pda" ? owner("pda", dom) : owner(v.seg, dom); }
  let up = new Set(), aff = new Set(), terr = new Set(), tr = false;
  function syncOccl(){
    const S = Heart.S; aff = Heart.affected(); up = new Set(); tr = Heart.transmural();
    terr = S.occl && S.sten > 0 ? new Set(downstream(S.occl, S.dom)) : new Set();
    if (tr) for (const s of ["lm", "ladProx", "ladMid", "lcx", "rcaProx", "rcaDist"]) if (s !== S.occl && downstream(s, S.dom).includes(S.occl)) up.add(s);
    if (S.dom !== dom) buildVessels(S.dom);
  }
  function flowOf(v){
    const S = Heart.S;
    if (v.kind === "v") return .3 + .9 * S.el;
    const own = ownerOf(v), right = own === "rca";
    let f = right ? Math.max(0, S.Pa - .22 * S.el * S.Plv) / 95 : Math.max(0, S.Pa - .9 * S.el * S.Plv) / 95;
    if (tr && aff.has(v.seg)) f *= .03; else if (up.has(v.seg)) f *= .55;
    else if (terr.has(v.seg)) f *= Math.min(1, Heart.supply().ratio);   /* past a narrowing: no more than gets through */
    return f;
  }
  function step(dt, real){
    const S = Heart.S, b = Heart.beat;
    aff = Heart.affected(); tr = Heart.transmural();
    /* an infarct darkens the wall and makes it bulge; a starved inner layer only darkens it and weakens the squeeze */
    const segsNow = Heart.affectedSegs(), k = 1 - Math.exp(-real / .45), depth = tr ? 1 : .6 * Heart.effects().level;
    for (let n = 1; n <= 17; n++) segVal[n] += ((segsNow.has(n) ? depth : 0) - segVal[n]) * k;
    rvVal += ((tr && aff.has("rcaProx") ? 1 : 0) - rvVal) * k;
    const kl = clamp((b.edv - S.Vlv) / Math.max(20, b.edv - b.esv));
    K = .12 * kl; KR = .1 * kl; LNG = 1 - .07 * kl;
    atr = 1 - .07 * clamp((S.Pla - 6) / 6) * (S.rhythm === "afib" ? .2 : 1);
    aoPulse = 1 + .05 * clamp((S.Pa - 80) / 40, -.5, 1.2);
    clock += dt; lastDt = dt;
    vessels.forEach(v => {
      if (!dt) return;
      const sp = flowOf(v) * (v.kind === "a" ? .95 : .45) * dt / v.len;
      for (let i = 0; i < v.par.length; i++){ v.par[i] += sp; if (v.par[i] >= 1) v.par[i] -= 1; }
    });
    if (cam.spin && !drag) cam.ty += real * 9;
    const e = 1 - Math.exp(-real / .35);
    cam.yaw += (cam.ty - cam.yaw) * e; cam.pitch += (cam.tp - cam.pitch) * e;
  }

  /* ---------- drawing ---------- */
  const CHUNK = 5;
  function draw(){
    const { ctx, w, h } = cv;
    ctx.clearRect(0, 0, w, h);
    F = Math.min(w, h) * .47 / CEN.r; CX = w / 2; CY = h / 2;
    camMatrix(); buildVent(); buildSpheres(); buildTubes();
    for (const m of meshes) xform(m.hp, m.cp, m.sp, m.n, m.kind !== "tube");
    vessels.forEach(v => { placeVessel(v); xform(v.hp, v.cp, v.sp, v.n, true); for (let i = 0; i < v.n; i++){ const s = v.S[i]; if (s.t3 > .5){ v.face[i] = 1; continue; } const n = rotN(s.n, true), p = [v.cp[i * 3], v.cp[i * 3 + 1], v.cp[i * 3 + 2]]; v.face[i] = n[0] * -p[0] + n[1] * -p[1] + n[2] * (DC - p[2]) > 0 ? 1 : 0; } });
    const col = {
      myo: rgb(O.color("--myo")), myo2: rgb(O.color("--myo-2")), fat: rgb(O.color("--fat")), isch: rgb(O.color("--ischemia")),
      o2: rgb(O.color("--blood-o2")), co2: rgb(O.color("--blood-co2")), peri: rgb(O.color("--peri")), sel: rgb(O.color("--sel")),
      vein: rgb(O.color("--vein-c")), vein2: rgb(O.color("--vein-2")), surf: rgb(O.color("--surface")), grey: rgb(O.color("--line-strong")), ink: O.color("--ink"), muted: O.color("--muted"), surface: O.color("--surface")
    };
    const atrium = cmix(col.myo, col.myo2, .55), selPart = (O.state().sel || {}).coronary;
    const items = [];
    /* faces */
    for (const m of meshes){
      const P = m.cp;
      for (let i = 0; i < m.faces.length; i++){
        const f = m.faces[i];
        let nx = 0, ny = 0, nz = 0, cx = 0, cy = 0, cz = 0;
        for (let a = 0; a < f.length; a++){ const p = f[a] * 3, q = f[(a + 1) % f.length] * 3; nx += (P[p + 1] - P[q + 1]) * (P[p + 2] + P[q + 2]); ny += (P[p + 2] - P[q + 2]) * (P[p] + P[q]); nz += (P[p] - P[q]) * (P[p + 1] + P[q + 1]); cx += P[p]; cy += P[p + 1]; cz += P[p + 2]; }
        cx /= f.length; cy /= f.length; cz /= f.length;
        const s = m.sign[i], L = Math.hypot(nx, ny, nz) || 1; nx *= s / L; ny *= s / L; nz *= s / L;
        if (nx * -cx + ny * -cy + nz * (DC - cz) <= 0) continue;
        let base;
        if (m.kind === "vent"){
          const at = m.attr[i], v = segIsch(at.seg);
          base = col.myo;
          if (v > .01) base = cmix(base, col.isch, v * (.78 + .06 * at.noise));
          if (at.fat > .05) base = cmix(base, col.fat, at.fat * .42);
        } else if (m.kind === "sphere" || m.tone) base = m.tone ? cmix(atrium, col.myo, .3) : atrium;
        else base = cmix(m.col === "o2" ? col.o2 : col.co2, col.peri, .38);
        if (m.caps && i >= m.faces.length - 2 && !m.tone){ items.push({ z: cz, t: 0, m, f, col: rgbs(base, .42) }); continue; }   /* a cut end shows the dark lumen */
        const lam = Math.max(0, nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]), spec = Math.pow(Math.max(0, nz * .3 + lam * .7), 24) * .25;
        let shade = (.5 + .62 * lam) * (.8 + .2 * nz) * (m.ao ? m.ao[i] : 1);   /* rim darkening, and shadow where it meets the ventricles */
        if (m.part === selPart || hover === m.part) shade *= 1.12;
        const c = cmix(base, [255, 255, 255], spec);
        items.push({ z: cz, t: 0, m, f, col: rgbs(c, shade) });
      }
    }
    /* vessel chunks */
    const ghosts = [];
    for (const v of vessels){
      if (v.kind === "v" && !cam.veins) continue;
      let i = 0;
      while (i < v.n - 1){
        const vis = v.face[i] && v.face[i + 1];
        let j = i + 1;
        while (j < v.n - 1 && j - i < CHUNK && (v.face[j + 1] ? 1 : 0) === (vis ? 1 : 0) && (v.face[j] ? 1 : 0) === (vis ? 1 : 0)) j++;
        if (vis){ let z = -1e9; for (let k = i; k <= j; k++) z = Math.max(z, v.cp[k * 3 + 2]); items.push({ z: z + .14, t: 1, v, i0: i, i1: j }); }
        else ghosts.push({ v, i0: i, i1: j });
        i = j;
      }
    }
    items.sort((a, b) => a.z - b.z);
    faceItems = items; pickSegs = [];
    ctx.lineJoin = "round";
    for (const it of items){
      if (it.t === 0){
        const S = it.m.sp, f = it.f;
        ctx.beginPath(); ctx.moveTo(S[f[0] * 2], S[f[0] * 2 + 1]);
        for (let a = 1; a < f.length; a++) ctx.lineTo(S[f[a] * 2], S[f[a] * 2 + 1]);
        ctx.closePath(); ctx.fillStyle = it.col; ctx.fill(); ctx.strokeStyle = it.col; ctx.lineWidth = .9; ctx.stroke();
      } else drawChunk(ctx, it, col, selPart);
    }
    if (cam.ghost) for (const g of ghosts) drawGhost(ctx, g, col);
    drawClot(ctx, col);
    if (cam.labels) drawLabels(ctx, col);
    if (Heart.S.occl && Heart.S.sten > 0) drawLumen(ctx, col);
  }
  function vesselRGB(v, col){
    if (v.kind === "v") return v.part === "acv" ? col.vein2 : col.vein;
    const own = ownerOf(v), c = rgb(O.color(ART_VAR[own]));
    return tr && aff.has(v.seg) ? cmix(c, col.grey, .72) : c;
  }
  function pxW(v, i){ return Math.max(1.4, v.w * 1.15 * F * DC / (DC - v.cp[i * 3 + 2])); }
  function path(ctx, v, i0, i1){ ctx.beginPath(); ctx.moveTo(v.sp[i0 * 2], v.sp[i0 * 2 + 1]); for (let k = i0 + 1; k <= i1; k++) ctx.lineTo(v.sp[k * 2], v.sp[k * 2 + 1]); }
  function drawChunk(ctx, it, col, selPart){
    const { v, i0, i1 } = it, c = vesselRGB(v, col), wpx = pxW(v, Math.round((i0 + i1) / 2)), part = partOf(v);
    const ends = i0 === 0 || i1 === v.n - 1;
    ctx.lineCap = ends ? "round" : "butt";
    if (part === selPart || part === hover){ path(ctx, v, i0, i1); ctx.strokeStyle = rgbs(col.sel, 1, part === selPart ? .95 : .55); ctx.lineWidth = wpx + 7; ctx.stroke(); }
    /* a surface-coloured outline lifts the red arteries off the red heart wall */
    path(ctx, v, i0, i1); ctx.strokeStyle = v.kind === "v" ? rgbs(c, .6) : rgbs(col.surf, 1, .85); ctx.lineWidth = wpx + 2.2; ctx.stroke();
    path(ctx, v, i0, i1); ctx.strokeStyle = rgbs(c, 1); ctx.lineWidth = wpx; ctx.stroke();
    /* a stripe down the middle tells the arteries apart without colour: LAD solid, circumflex dashed,
       RCA double; veins have none */
    if (v.kind === "a"){
      const st = rgbs(cmix(c, [255, 255, 255], .6), 1, .85), fam = ownerOf(v), sw = Math.max(.8, wpx * .26);
      ctx.save(); ctx.strokeStyle = st;
      if (fam === "rca" && wpx > 4){ path(ctx, v, i0, i1); ctx.lineWidth = wpx * .62; ctx.stroke(); path(ctx, v, i0, i1); ctx.strokeStyle = rgbs(c, 1); ctx.lineWidth = wpx * .3; ctx.stroke(); }
      else { if (fam === "lcx") ctx.setLineDash([Math.max(3, wpx * .9), Math.max(2, wpx * .6)]); path(ctx, v, i0, i1); ctx.lineWidth = sw; ctx.stroke(); }
      ctx.restore();
    }
    for (let k = i0; k < i1; k++) pickSegs.push({ x0: v.sp[k * 2], y0: v.sp[k * 2 + 1], x1: v.sp[k * 2 + 2], y1: v.sp[k * 2 + 3], w: wpx, part, z: it.z });
    /* blood in the vessel */
    const stalled = v.kind === "a" && tr && aff.has(v.seg);
    ctx.fillStyle = v.kind === "v" ? rgbs(cmix(col.vein, [255, 255, 255], .55), 1, .9) : stalled ? rgbs(col.isch, 1.4, .9) : "rgba(255,255,255,.92)";
    const rr = Math.max(.9, wpx * .22);
    for (const s of v.par){
      const x = s * (v.n - 1); if (x < i0 || x >= i1) continue;
      const k = Math.floor(x), t = x - k;
      ctx.beginPath(); ctx.arc(lerp(v.sp[k * 2], v.sp[k * 2 + 2], t), lerp(v.sp[k * 2 + 1], v.sp[k * 2 + 3], t), rr, 0, 7); ctx.fill();
    }
  }
  function drawGhost(ctx, g, col){
    const { v, i0, i1 } = g, c = vesselRGB(v, col);
    ctx.save(); ctx.setLineDash([4, 4]); ctx.lineCap = "butt";
    path(ctx, v, i0, i1); ctx.strokeStyle = rgbs(c, 1, .38); ctx.lineWidth = Math.max(1, pxW(v, i0) * .45); ctx.stroke(); ctx.restore();
  }
  /* the clot sits at the start of the blocked segment */
  function clotSpot(){
    const S = Heart.S; if (!S.occl || !S.sten) return null;
    const v = vessels.find(x => x.seg === S.occl && !x.name && x.kind === "a"); if (!v) return null;
    const i = Math.min(v.n - 1, 2);
    return { v, i, x: v.sp[i * 2], y: v.sp[i * 2 + 1], face: v.face[i] };
  }
  function drawClot(ctx, col){
    const c = clotSpot(); if (!c) return;
    const r = pxW(c.v, c.i) * .85 + 2, pulse = 1 + .08 * Math.sin(clock * 6);
    ctx.save(); ctx.globalAlpha = c.face ? 1 : .55;
    ctx.beginPath(); ctx.arc(c.x, c.y, r * 2.1 * pulse, 0, 7); ctx.strokeStyle = rgbs(col.sel, 1, .9); ctx.lineWidth = 2; ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]);
    /* a clot is dark red; a plaque that only narrows the artery is fatty yellow, smaller the milder it is */
    const blocked = Heart.S.sten >= 100, rr = blocked ? r : r * (.45 + .55 * Heart.S.sten / 100);
    ctx.beginPath(); ctx.arc(c.x, c.y, rr, 0, 7); ctx.fillStyle = blocked ? "#3a0d10" : rgbs(col.fat, .9); ctx.fill(); ctx.strokeStyle = col.surface; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.restore();
  }
  function drawLabels(ctx, col){
    ctx.font = '600 11.5px "Schibsted Grotesk", system-ui, sans-serif'; ctx.textAlign = "center"; ctx.lineJoin = "round";
    const boxes = [], hits = (x, y, w) => boxes.some(b => Math.abs(b.x - x) < (b.w + w) / 2 + 4 && Math.abs(b.y - y) < 15);
    const put = (s, x, y) => { boxes.push({ x, y, w: ctx.measureText(s).width }); ctx.lineWidth = 3.5; ctx.strokeStyle = col.surface; ctx.strokeText(s, x, y); ctx.fillStyle = col.ink; ctx.fillText(s, x, y); };
    for (const v of vessels){
      if (!v.label) continue;
      const i = Math.round((v.la || .5) * (v.n - 1)); if (!v.face[i]) continue;
      const top = topFace(v.sp[i * 2], v.sp[i * 2 + 1], true); if (top && top.z > v.cp[i * 3 + 2] + .25) continue;   /* hidden behind a great vessel */
      const n = rotN(v.S[i].n, true), q = Math.hypot(n[0], n[1]) || 1, wpx = pxW(v, i);
      put(v.label === "PDA" ? "PDA" : v.label, v.sp[i * 2] + n[0] / q * (wpx + 14), v.sp[i * 2 + 1] - n[1] / q * (wpx + 14) + 4);
    }
    /* great-vessel labels go on the first spot along the vessel where it is the frontmost surface and the label fits */
    const GREAT = [["aorta", "Aorta", [.2, .26, .16, .34, .42, .6, .7, .8]], ["pulmonaryTrunk", "Pulmonary trunk", [.7, .5, .85, .3]]];
    for (const [part, name, ts] of GREAT){
      const m = meshes.find(x => x.kind === "tube" && x.part === part && x.r > .2), nr = m.rings.length / m.pts.length, w = ctx.measureText(name).width;
      for (const t of ts){
        const k = Math.round((m.pts.length - 1) * t) * nr;
        let x = 0, y = 0; for (let j = 0; j < nr; j++){ x += m.sp[(k + j) * 2]; y += m.sp[(k + j) * 2 + 1]; }
        let z = 0; for (let j = 0; j < nr; j++) z += m.cp[(k + j) * 3 + 2];
        x /= nr; y /= nr; z /= nr;
        const on = dx => { const top = topFace(x + dx, y, true); return top && top.m === m && Math.abs(top.z - z) < m.r * 1.6; }, d = Math.min(w / 2, 14);
        if (!on(0) || !on(-d) || !on(d) || hits(x, y + 4, w)) continue;
        put(name, x, y + 4); break;
      }
    }
  }
  /* the mesh drawn on top at a screen point */
  function topFace(x, y, item){
    for (let i = faceItems.length - 1; i >= 0; i--){
      const it = faceItems[i]; if (it.t) continue;
      const S = it.m.sp, f = it.f; let inside = false;
      for (let a = 0, b = f.length - 1; a < f.length; b = a++){ const xa = S[f[a] * 2], ya = S[f[a] * 2 + 1], xb = S[f[b] * 2], yb = S[f[b] * 2 + 1]; if ((ya > y) !== (yb > y) && x < (xb - xa) * (y - ya) / (yb - ya) + xa) inside = !inside; }
      if (inside) return item ? it : it.m;
    }
    return null;
  }
  /* close-up of the blocked artery: plaque, ruptured cap, clot, red cells piling up. When it is only narrowed:
     a plaque under an intact cap, and red cells speeding up through the gap (the same flow through less area). */
  const cells = Array.from({ length: 34 }, (_, i) => ({ x: mulb(i * 7 + 3), y: mulb(i * 13 + 5) - .5, r: .7 + .5 * mulb(i * 29 + 1) }));
  function drawLumen(ctx, col){
    const { w, h } = cv, S = Heart.S, c = clotSpot(); if (!c) return;
    const blocked = S.sten >= 100, sten = S.sten / 100;
    const bw = Math.min(250, w * .44), bh = bw * .58, x0 = 10, y0 = h - bh - 10;
    const wall = rgb(O.color(ART_VAR[ownerOf(c.v)]));
    ctx.save();
    ctx.fillStyle = col.surface; ctx.globalAlpha = .94; ctx.beginPath(); ctx.roundRect(x0, y0, bw, bh, 10); ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = O.color("--line-strong"); ctx.lineWidth = 1; ctx.stroke();
    ctx.font = '600 11px "Schibsted Grotesk", system-ui, sans-serif'; ctx.textAlign = "left"; ctx.fillStyle = col.ink;
    ctx.fillText(blocked ? `Inside the ${OCCL_LABEL[S.occl]}` : `The ${OCCL_LABEL[S.occl]}, ${S.sten}% narrowed`, x0 + 10, y0 + 16);
    const lx = x0 + 10, lw = bw - 20, ly = y0 + 30, lh = bh - 52, mid = ly + lh / 2, R = lh / 2;
    ctx.beginPath(); ctx.rect(lx, ly, lw, lh); ctx.clip();
    /* lumen and walls */
    const top = mid - R * .62, bot = mid + R * .62, open = bot - top;
    ctx.fillStyle = rgbs(cmix(col.o2, [255, 255, 255], .7)); ctx.fillRect(lx, top, lw, open);
    ctx.fillStyle = rgbs(wall, .9); ctx.fillRect(lx, ly, lw, R * .38); ctx.fillRect(lx, bot, lw, R * .38);
    const cx = lx + lw * .46, pw = lw * .2;
    /* how far the plaque reaches up into the lumen at x (0 away from it) */
    const plq = x => { const d = (x - cx) / pw; return Math.abs(d) >= 1 ? 0 : Math.sqrt(1 - d * d); };
    const ph = blocked ? R * .5 : open * sten;
    ctx.fillStyle = rgbs(col.fat); ctx.beginPath(); ctx.ellipse(cx, bot, pw, Math.max(1, ph), 0, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 2;
    if (blocked){
      /* its torn fibrous cap and the clot on it */
      ctx.beginPath(); ctx.ellipse(cx, bot, pw, ph, 0, Math.PI, Math.PI * 1.55); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx, bot, pw, ph, 0, Math.PI * 1.7, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#4a0f14"; ctx.beginPath();
      ctx.moveTo(cx - lw * .02, mid + R * .25); ctx.bezierCurveTo(cx + lw * .02, mid - R * .9, cx + lw * .14, mid - R * .75, cx + lw * .2, mid - R * .62);
      ctx.lineTo(cx + lw * .24, mid + R * .62); ctx.lineTo(cx + lw * .02, mid + R * .62); ctx.closePath(); ctx.fill();
      for (let i = 0; i < 9; i++){ ctx.strokeStyle = "rgba(255,230,200,.35)"; ctx.lineWidth = .8; ctx.beginPath(); const a = mulb(i * 3 + 1), b = mulb(i * 5 + 2); ctx.moveTo(cx + lw * (.02 + .2 * a), mid - R * .5 + R * b); ctx.lineTo(cx + lw * (.05 + .18 * b), mid + R * .5 - R * a * .6); ctx.stroke(); }
    } else if (ph > 1){ ctx.beginPath(); ctx.ellipse(cx, bot, pw, ph, 0, Math.PI, 0); ctx.stroke(); }
    const f = Math.max(0, S.Pa - (owner(S.occl, S.dom) === "rca" ? .22 : .9) * S.el * S.Plv) / 95, stop = (cx - lw * .02 - lx) / lw;
    if (blocked){
      /* red cells: they arrive with each beat and pile up against the clot; beyond it the blood stands still */
      cells.forEach((q, i) => {
        if (q.beyond == null) q.beyond = i % 6 === 0;
        if (q.beyond){ q.x = stop + .12 + ((q.x - stop - .12 + .004 * lastDt) % (.98 - stop - .12) + (.98 - stop - .12)) % (.98 - stop - .12); }
        else {
          const cap = stop - .015 - .045 * (i % 4) - .06 * Math.abs(q.y);
          q.x = Math.min(cap, q.x + f * .3 * lastDt);
          if (q.x >= cap - 1e-4){ q.hold = (q.hold || 0) + lastDt; if (q.hold > 1.5 + 4 * mulb(i * 31 + Math.floor(clock))){ q.hold = 0; q.x = -.05 - .3 * mulb(i * 11 + Math.floor(clock * 3)); } }
        }
        const px = lx + q.x * lw, py = mid + q.y * R * .95;
        ctx.fillStyle = q.beyond ? rgbs(cmix(col.co2, col.isch, .35)) : rgbs(col.o2);
        ctx.beginPath(); ctx.ellipse(px, py, 4.2 * q.r, 2.6 * q.r, .3 * q.y, 0, 7); ctx.fill();
      });
    } else {
      /* red cells squeeze through the gap: what is left of the lumen sets their height, and they speed up there */
      const m = Math.min(1, Heart.supply().ratio);
      cells.forEach((q, i) => {
        const x = lx + q.x * lw, gap = Math.max(.08, 1 - sten * plq(x));
        q.x += f * .3 * m * lastDt / gap; if (q.x > 1.05) q.x -= 1.15;
        const yTop = top + 3, yBot = bot - 3 - open * sten * plq(lx + q.x * lw), py = (yTop + yBot) / 2 + q.y * (yBot - yTop) * .9;
        ctx.fillStyle = rgbs(col.o2); ctx.beginPath(); ctx.ellipse(lx + q.x * lw, py, 4.2 * q.r, 2.6 * q.r * Math.min(1, gap * 1.4), 0, 0, 7); ctx.fill();
      });
    }
    ctx.restore();
    ctx.font = '500 10.5px "Schibsted Grotesk", system-ui, sans-serif'; ctx.fillStyle = col.muted; ctx.textAlign = "left";
    ctx.fillText("Plaque", lx + lw * .12, y0 + bh - 8); ctx.textAlign = "right";
    ctx.fillText(blocked ? (bw < 220 ? "Clot" : "Clot · no flow beyond") : (bw < 220 ? "Faster in the gap" : "Blood speeds up in the gap"), lx + lw, y0 + bh - 8);
    ctx.textAlign = "left"; ctx.fillText("Flow →", lx, y0 + 30 - 3);
  }

  /* ---------- picking and input ---------- */
  function pick(x, y, touch){
    let best = null, bd = 1e9;
    for (const s of pickSegs){
      const dx = s.x1 - s.x0, dy = s.y1 - s.y0, L2 = dx * dx + dy * dy || 1, t = clamp(((x - s.x0) * dx + (y - s.y0) * dy) / L2), px = s.x0 + t * dx, py = s.y0 + t * dy;
      const d = Math.hypot(x - px, y - py) - s.w / 2, lim = touch ? 14 : 7;
      if (d < lim && d - s.z * 2 < bd){ bd = d - s.z * 2; best = s.part; }
    }
    if (best) return best;
    const m = topFace(x, y);
    return m ? m.part : null;
  }
  const local = e => { const r = node.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  node.addEventListener("pointerdown", e => { drag = { x: e.clientX, y: e.clientY, yaw: cam.ty, pitch: cam.tp, moved: false, touch: e.pointerType !== "mouse" }; });
  node.addEventListener("pointermove", e => {
    if (drag && (e.buttons || drag.touch)){
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) > 5){ drag.moved = true; try { node.setPointerCapture(e.pointerId); } catch(_){} cam.spin = false; syncSpin(); O.untip(node); }
      if (drag.moved){ cam.ty = drag.yaw + dx * .5; cam.tp = clamp(drag.pitch + (drag.touch ? 0 : dy * .4), -80, 80); cam.yaw = cam.ty; cam.pitch = cam.tp; }
      return;
    }
    const [x, y] = local(e), p = pick(x, y, e.pointerType !== "mouse");
    hover = p; node.style.cursor = p ? "pointer" : "grab";
    if (p && e.pointerType === "mouse") O.tip(node, `<b>${esc(O.CONTENT.parts[p] ? O.CONTENT.parts[p].name : p)}</b>`, e.clientX, e.clientY); else O.untip(node);
  });
  node.addEventListener("pointerup", e => {
    const d = drag; drag = null; if (!d || d.moved) return;
    const [x, y] = local(e), p = pick(x, y, e.pointerType !== "mouse");
    if (p){ O.select("coronary", p); }
  });
  node.addEventListener("pointercancel", () => { drag = null; });
  node.addEventListener("pointerleave", () => { hover = null; O.untip(node); });
  node.addEventListener("keydown", e => {
    const k = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -15], ArrowDown: [0, 15] }[e.key];
    if (k){ e.preventDefault(); cam.spin = false; syncSpin(); cam.ty += k[0]; cam.tp = clamp(cam.tp + k[1], -80, 80); }
  });
  /* tools: views, spin, far side, veins */
  let spinBtn = null;
  function syncSpin(){ if (spinBtn) spinBtn.setAttribute("aria-pressed", String(cam.spin)); }
  const viewHost = $("#corViews");
  VIEWS.forEach(([id, label, f]) => { const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = label; b.onclick = () => turnTo(f()); viewHost.appendChild(b); });
  const toggle = (label, key, after) => { const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = label; b.setAttribute("aria-pressed", String(cam[key])); b.onclick = () => { cam[key] = !cam[key]; b.setAttribute("aria-pressed", String(cam[key])); if (after) after(); }; viewHost.appendChild(b); return b; };
  spinBtn = toggle("Spin", "spin");
  toggle("Far side", "ghost"); toggle("Labels", "labels");
  buildVessels(Heart.S.dom);
  return { node, cam, step, draw, syncOccl, focusPart, toggleVeins: on => { cam.veins = on; } };
})();
return Cor3D;
}
