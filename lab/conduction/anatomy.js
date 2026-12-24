/* -------------------------------------------------------------------------
   The inside of the heart: chambers, septum and conduction system.
   No drawing here, so the rides can travel through the same heart.

   Heart coordinates: x to the heart's left, y up the long axis (0 at the valve
   plane, -1.6 at the apex), z forward. h2w tilts them into the chest.
   A point of the ventricles is (u, rho, phi):
     u    0 at the valve plane, 1 at the apex
     rho  the layer, measured from the middle of the left ventricle:
          endo(u, phi) is its inner surface, 1 the right side of the septum,
          outer(u, phi) the outside of the heart
     phi  degrees around the left ventricle: 0 its free wall, 90 the front,
          180 the middle of the septum, 270 the back
   The beat moves layers in and out in order and never lets them cross, so
   whatever lies between two layers at rest stays between them.
   ------------------------------------------------------------------------- */
const Anatomy = (() => {
const D2R = Math.PI / 180, VH = 1.6;
const AX = .28, RA_ = .70, RB_ = .92;                /* the left ventricle's centre and half-widths */
const NX = Math.sin(112 * D2R), NZ = Math.cos(112 * D2R);   /* across the septum, towards the left */
const ENDO = .78, ENDO_B = .86, LV_TIP = .9, RV_TIP = .84, RV_HALF = 98;
const size = u => Math.sqrt(Math.max(.004, 1 - Math.pow(Math.max(0, u), 2.3)));

/* the heart is tilted in the chest, as in the coronary model */
const TILT_A = 38 * D2R, TILT_B = -24 * D2R;
function h2w(p){
  const x = p[0] * Math.cos(TILT_A) - p[1] * Math.sin(TILT_A), y = p[0] * Math.sin(TILT_A) + p[1] * Math.cos(TILT_A), z = p[2];
  return [x, y * Math.cos(TILT_B) - z * Math.sin(TILT_B), y * Math.sin(TILT_B) + z * Math.cos(TILT_B)];
}

/* --- layers of the ventricles --- */
/* the outline, as a share of size(u), in the direction theta (0 forward, 90 left) */
function outline(u, th){
  const ang = d => { d = ((d % 360) + 360) % 360; return d > 180 ? d - 360 : d; }, g = 1 - .7 * u;
  return (1 + .1 * Math.cos((th - 105) * D2R)) * (1 - .14 * Math.max(0, Math.cos((th - 192) * D2R)) ** 3) *
    (1 - .045 * g * (gauss(ang(th - 25), 0, 6) + gauss(ang(th - 200), 0, 6)));
}
const across = (rho, phi) => AX + RA_ * rho * Math.cos(phi * D2R), along = (rho, phi) => RB_ * rho * Math.sin(phi * D2R);
/* how far out the outline is along a ray from the left ventricle's centre */
function layerAt(u, phi, share){
  let lo = 0, hi = 3;
  for (let i = 0; i < 26; i++){
    const mid = (lo + hi) / 2, a = across(mid, phi), b = along(mid, phi);
    if (Math.hypot(a, b) < share * outline(u, 112 - Math.atan2(b, a) / D2R)) lo = mid; else hi = mid;
  }
  return lo;
}
const outer = (u, phi) => layerAt(u, phi, 1);
const endo = (u, phi) => Math.hypot(ENDO * Math.cos(phi * D2R), ENDO_B * Math.sin(phi * D2R)) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, u) / LV_TIP, 5)));
/* the inside of the right ventricle's free wall. At its edges and tip it meets the septum */
const rvFree = (u, phi) => 1 + Math.max(.015, layerAt(u, phi, .92) - 1) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, u) / RV_TIP, 6)));

/* the pose for one moment: the left ventricle's volume as a share of its fullest,
   and how hard the atria squeeze (0 to 1) and how full they are */
const pose = { in2: 0, inK: 1, edge: 1, rv: 1, length: 1, atria: 1 };
function setPose(volume, squeeze, filling){
  const v = clamp(volume, .25, 1.05);
  pose.length = 1 - .11 * clamp((1 - v) / .6);
  pose.in2 = ENDO * ENDO * (1 - v) * .85;
  pose.inK = Math.sqrt(ENDO * ENDO - pose.in2) / ENDO;
  pose.edge = Math.sqrt(1 - pose.in2);
  pose.rv = 1 - .4 * clamp((1 - v) / .6);
  pose.atria = 1 + .05 * clamp(filling, -1, 1) - .1 * squeeze;
}
/* a point fixed in the wall; put() writes where it is now */
function wallPoint(u, rho, phi){
  const s = size(u), off = .2 * Math.pow(Math.max(0, u), 1.5);
  return { u, rho, phi, s, a: RA_ * rho * Math.cos(phi * D2R), b: along(rho, phi), x: off * .87, z: off * .5, w: .35 + .65 * smooth(0, .25, u) };
}
function put(q, P, i){
  const r = q.rho;
  let k = r <= ENDO ? pose.inK : r <= 1 ? Math.sqrt(r * r - pose.in2) / r : (pose.edge + (r - 1) * pose.rv) / r;
  k = 1 + (k - 1) * q.w;
  const a = (AX + q.a * k) * q.s, b = q.b * k * q.s;
  P[i] = (a * NX - b * NZ) * 1.06 + q.x;
  P[i + 1] = -q.u * VH * pose.length;
  P[i + 2] = (a * NZ + b * NX) * .9 + q.z;
}

/* --- atria: rounded boxes resting on the valve plane --- */
const ATRIA = {
  ra: { c: [-.78, .43, .02], r: [.46, .45, .5], e: 2.3 },
  la: { c: [.15, .42, -.45], r: [.58, .41, .45], e: 2.3 }
};
/* the point of an atrium's wall in a direction, k = 1 the outside, .88 the inside. A higher e makes it boxier */
function atrialPoint(id, dir, k = 1, e = ATRIA[id].e){
  const A = ATRIA[id], q = Math.pow(dir.reduce((n, d, i) => n + Math.pow(Math.abs(d / A.r[i]), e), 0), -1 / e) * k;
  return { atrium: id, d: dir.map(d => d * q) };
}
function putAtrial(q, P, i){ const c = ATRIA[q.atrium].c, k = pose.atria; P[i] = c[0] + q.d[0] * k; P[i + 1] = c[1] + q.d[1] * k; P[i + 2] = c[2] + q.d[2] * k; }
const place = (q, P, i) => q.mix ? putMix(q, P, i) : q.atrium ? putAtrial(q, P, i) : put(q, P, i);
/* between two points that move on their own, such as either end of the moderator band */
const tmp = new Float64Array(6);
function putMix(q, P, i){ place(q.mix[0], tmp, 0); place(q.mix[1], tmp, 3); for (let k = 0; k < 3; k++) P[i + k] = lerp(tmp[k], tmp[3 + k], q.t); }

/* --- when each point is reached by the wave (seconds) --- */
const SA = atrialPoint("ra", [.12, .4, .16], .94), AV = atrialPoint("ra", [.40, -.36, -.17], .94);
const rest = q => { const P = [0, 0, 0], was = { ...pose }; setPose(1, 0, 0); place(q, P, 0); Object.assign(pose, was); return P; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const saAt = rest(SA);
/* atria, after the P wave starts: spreading from the SA node, all of it within 0.085 s, as in the 2D figure */
const farthest = 1.72;
const atrialTime = q => .085 * Math.min(1, dist(rest(q), saAt) / farthest);
/* ventricles, after the QRS starts: from low in the septum to the base and from the inside out.
   With a blocked branch, that side waits for the wave to creep through the muscle. */
function ventricularTimes(q){
  const g = clamp(Math.abs(q.u - .62) / .62), right = q.rho > 1 && Math.cos(q.phi * D2R) < .2;
  const depth = right ? clamp((q.rho - rvFree(q.u, q.phi)) / .12) : clamp((q.rho - endo(q.u, q.phi)) / .36);
  const left = Math.sin(Math.min(180, Math.abs(((q.phi % 360) + 360) % 360 - 180)) * D2R / 2);     /* 0 at the septum, 1 at the left free wall */
  const crossed = right ? clamp((q.rho - 1) / .75) : 0;                                             /* 0 at the septum, 1 at the right free wall */
  return { depth,
    n: right ? .014 + .036 * g + .022 * depth : .004 + .042 * g + .034 * depth,
    lbbb: right ? .014 + .036 * g + .022 * depth : .035 + .085 * left + .012 * g + .018 * depth,
    rbbb: right ? .050 + .070 * crossed + .018 * g + .012 * depth : .004 + .042 * g + .034 * depth
  };
}

/* --- the wiring --- */
/* leg: which part of the 2D figure's timing it follows; side: which bundle branch feeds it */
const wires = [];
function wire(part, leg, side, pts, w, from = 0, to = 1){
  const n = pts.length, per = 5, S = [];
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < per; k++) S.push(between(pts, i, k / per));
  S.push(pts[n - 1]);
  wires.push({ part, leg, side, S, n: S.length, w, from, to });
}
function between(pts, i, t){
  const a = pts[i], b = pts[i + 1];
  if (!t) return a;
  if (a.atrium && b.atrium === a.atrium){
    /* along the inside of the atrial wall */
    const d = a.d.map((x, k) => lerp(x, b.d[k], t));
    return atrialPoint(a.atrium, d, .94);
  }
  if (a.atrium || b.atrium || a.free || b.free) return { mix: [a, b], t };
  const p0 = pts[i - 1] && !pts[i - 1].atrium && !pts[i - 1].free ? pts[i - 1] : a, p3 = pts[i + 2] && !pts[i + 2].atrium && !pts[i + 2].free ? pts[i + 2] : b;
  const [u, layer, phi] = R3D.catmull([p0.u, p0.layer, p0.phi], [a.u, a.layer, a.phi], [b.u, b.layer, b.phi], [p3.u, p3.layer, p3.phi], t);
  return a.make(Math.max(.01, u), phi);
}
/* just under the inner lining: of the left ventricle, of the right side of the septum, of the right free wall */
const tag = (make, layer) => { const f = (u, phi) => Object.assign(wallPoint(u, make(u, phi), phi), { layer, make: f }); return f; };
const lv = tag((u, phi) => endo(u, phi) + .03, 0);
const sep = tag(() => .97, 1);
const fr = tag((u, phi) => Math.min(rvFree(u, phi) + .03, outer(u, phi) - .02), 2);
const crest = Object.assign(wallPoint(.03, .89, 197), { free: true });
const fork = Object.assign(wallPoint(.09, .89, 190), { free: true });

wire("internodal", "inter", "", [SA, atrialPoint("ra", [.3, .22, .34], .94), atrialPoint("ra", [.42, -.12, .16], .94), AV], .022);
wire("internodal", "inter", "", [SA, atrialPoint("ra", [.38, .2, -.12], .94), AV], .022);
wire("internodal", "inter", "", [SA, atrialPoint("ra", [-.3, .2, -.2], .94), atrialPoint("ra", [-.12, -.2, -.4], .94), AV], .022);
wire("bachmann", "bach", "", [SA, atrialPoint("ra", [.36, .34, -.04], .94), atrialPoint("la", [-.4, .34, .22], .94), atrialPoint("la", [0, .36, .28], .94), atrialPoint("la", [.42, .24, .16], .94)], .03);
wire("his", "his", "", [AV, crest, fork], .05);
wire("rbb", "branch", "r", [fork, sep(.2, 186), sep(.38, 178), sep(.56, 170)], .042, 0, .7);
wire("lbb", "branch", "l", [fork, lv(.17, 184), lv(.3, 180)], .046, 0, .4);
wire("lbb", "branch", "l", [lv(.3, 180), lv(.42, 150), lv(.54, 116), lv(.62, 86)], .036, .4, 1);
wire("lbb", "branch", "l", [lv(.3, 180), lv(.44, 210), lv(.58, 240), lv(.66, 268)], .036, .4, 1);
/* the right branch crosses the chamber inside the moderator band */
const bandA = sep(.56, 170), bandB = fr(.6, 158);
wire("rbb", "branch", "r", [Object.assign({ ...bandA }, { free: true }), bandB], .036, .7, 1);
const band = wires[wires.length - 1];
for (const run of [
  [lv(.62, 86), lv(.74, 62), lv(.68, 34), lv(.44, 26), lv(.14, 28)], [lv(.62, 86), lv(.44, 74), lv(.16, 70)],
  [lv(.54, 116), lv(.34, 112), lv(.13, 110)], [lv(.66, 268), lv(.76, 300), lv(.68, 330), lv(.42, 340), lv(.14, 338)],
  [lv(.66, 268), lv(.44, 272), lv(.16, 270)], [lv(.3, 180), lv(.52, 181), lv(.72, 178), lv(.81, 170)], [lv(.58, 240), lv(.36, 236), lv(.14, 234)]
]) wire("purkinje", "purkinje", "l", run, .018);
for (const run of [
  [bandB, fr(.42, 152), fr(.16, 150)], [bandB, fr(.62, 184), fr(.48, 204), fr(.18, 208)], [bandB, fr(.7, 164), fr(.77, 180)],
  [sep(.56, 170), sep(.7, 176), sep(.78, 186)], [bandB, fr(.5, 126), fr(.24, 118)]
]) wire("purkinje", "purkinje", "r", run, .018);

/* --- grids for the meshes: rows of points from the base to the apex --- */
function grid(nu, nv, from, to, point){
  const rows = [];
  for (let i = 0; i <= nu; i++){ const t = i / nu, u = from + (to - from) * t * (1.35 - .35 * t); for (let j = 0; j < nv; j++) rows.push(point(u, j / nv)); }
  return { rows, nu, nv };
}
const shell = (nu, nv) => grid(nu, nv, 0, .995, (u, t) => wallPoint(u, outer(u, t * 360), t * 360));
const leftChamber = (nu, nv) => grid(nu, nv, 0, LV_TIP - .001, (u, t) => wallPoint(u, endo(u, t * 360), t * 360));
/* down the septum and back along the free wall */
const rightChamber = (nu, nv) => grid(nu, nv, 0, RV_TIP - .001, (u, t) => {
  const onSeptum = t < .4, phi = onSeptum ? 180 - RV_HALF + 2 * RV_HALF * t / .4 : 180 + RV_HALF - 2 * RV_HALF * (t - .4) / .6;
  return wallPoint(u, onSeptum ? 1 : rvFree(u, phi), phi);
});
return { h2w, size, endo, outer, rvFree, wallPoint, atrialPoint, setPose, pose, place, rest, wires, band, SA, AV, ATRIA,
  atrialTime, ventricularTimes, shell, leftChamber, rightChamber, RV_HALF, LV_TIP, RV_TIP };
})();
