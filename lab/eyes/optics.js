// Simulation equations from organs/eyes.html. Keep in sync with the deep dive.
const DEFAULTS = { light: "day", outflow: .25, gdrug: "none", pdrug: "none",
  rx: 0, cyl: 0, age: 25, lens: 0, cataract: 0, iol: false,
  vitA: 100, rp: 0, amd: false, colour: "normal", lesion: "none", glauc: 0 };
const LIGHTS = { night: .005, dim: 3, indoor: 200, sun: 5000 };
const DAYLUM = [[0, .003], [6.4, .003], [6.6, 80], [7.25, 200], [16.9, 200], [17, 3000], [18.25, 3000], [18.4, 300], [19, 30], [22.9, 30], [23, .003], [24, .003]];
function dayLum(h){
  h = ((h % 24) + 24) % 24;
  for (let i = 1; i < DAYLUM.length; i++) if (h <= DAYLUM[i][0]){
    const [h0, l0] = DAYLUM[i - 1], [h1, l1] = DAYLUM[i], k = (h - h0) / (h1 - h0 || 1);
    return Math.pow(10, lerp(Math.log10(l0), Math.log10(l1), k));
  }
  return .003;
}
const asleep = () => O.state().phase === "sleep";
function lumAt(p){ return p.light === "day" ? dayLum(O.state().hour) : LIGHTS[p.light]; }
function regime(L){ return L < .005 ? "scotopic" : L < 5 ? "mesopic" : "photopic"; }

/* ---------- pressure in the eye: the Goldmann equation ----------
   IOP = EVP + (F − U) / C with aqueous production F ~2.5 µL/min, uveoscleral outflow U ~0.5 µL/min,
   trabecular outflow facility C ~0.25 µL/min/mmHg and episcleral venous pressure EVP ~9 mmHg → ~17 mmHg.
   Timolol (β-blocker) cuts F by ~30%; latanoprost (a prostaglandin analogue) adds ~0.8 µL/min of
   uveoscleral outflow; pilocarpine pulls on the scleral spur and raises C by ~30%. */
const EVP = 9, AQ = 2.5, UVEO = .5;
function iop(p){
  const F = AQ * (p.gdrug === "timolol" || p.gdrug === "both" ? .7 : 1);
  const U = Math.min(F * .9, UVEO + (p.gdrug === "latanoprost" || p.gdrug === "both" ? .8 : 0));
  const Cf = p.outflow * (p.pdrug === "pilocarpine" ? 1.3 : 1);
  const v = EVP + Math.max(0, F - U) / Cf;
  return { F, U, C: Cf, trab: F - U, iop: Math.min(80, v) };
}
const N_EYE = 1.336, P_EYE = 60, VERTEX = .012;
const DISTS = [10, 15, 20, 25, 33, 40, 50, 67, 100, 200, 600];
const ampOf = age => Math.max(0, 18.5 - .3 * age);
function optics(p, distCm, L){
  const R = p.rx, Fe = p.lens ? p.lens / (1 - VERTEX * p.lens) : 0, Vobj = distCm >= 600 ? 0 : -100 / distCm;
  let Amax = p.iol ? 0 : ampOf(p.age);
  if (p.pdrug === "atropine") Amax = 0;
  const spasm = p.pdrug === "pilocarpine" ? Math.min(1.5, Amax * .5) : 0;   /* ciliary spasm: forced accommodation */
  const Vin = Vobj + Fe, need = R - Vin, used = clamp(need, spasm, Math.max(spasm, Amax));
  const sph = need - used;                       /* > 0: the image falls behind the retina; < 0: in front */
  const def = Math.sqrt(sph * sph + (p.cyl / 2) * (p.cyl / 2));
  const pupil = pupilOf(p, L, used);
  const blur = pupil * def * 3.438;               /* arcmin */
  const diff = 2.33 / pupil;
  let mar = Math.sqrt(Math.pow(Math.max(1, diff), 2) + Math.pow(.25 * blur, 2));
  const lf = L >= 30 ? 0 : .3 * (Math.log10(30) - Math.log10(Math.max(1e-4, L)));
  mar *= Math.pow(10, lf + .25 * (p.iol ? 0 : p.cataract));
  if (p.amd) mar = Math.max(mar, 10);
  mar = Math.min(mar, 60);
  const near = Amax + Fe - R - spasm > .05 ? 100 / (Amax + Fe - R) : Infinity;     /* cm */
  const far = Fe - R + spasm > .05 ? 100 / (Fe - R + spasm) : Infinity;
  const len = N_EYE * 1000 / (P_EYE + R);          /* mm, reduced eye */
  const img = N_EYE * 1000 / (P_EYE + used + Vin); /* where the image forms, mm behind the cornea */
  return { R, Fe, Vobj, Vin, need, used, Amax, spasm, sph, def, pupil, blur, mar, logmar: Math.log10(mar), near, far, len, img,
    imgs: p.cyl ? [N_EYE * 1000 / (P_EYE + used + Vin + p.cyl / 2), N_EYE * 1000 / (P_EYE + used + Vin - p.cyl / 2)] : null };
}
const SNELLEN = [3, 3.8, 4.8, 6, 7.5, 9, 12, 15, 18, 24, 36, 48, 60];
function snellen(mar){
  if (mar >= 60) return "worse than 6/60";
  const d = 6 * mar; let best = SNELLEN[0];
  for (const s of SNELLEN) if (Math.abs(Math.log(s / d)) < Math.abs(Math.log(best / d))) best = s;
  return `6/${fs(best)}`;
}
const FIELD_R = 60, CELL = 4;
const LESIONS = ["none", "lon", "chiasm", "rtract", "lmeyer", "rparietal", "rv1"];
const CELLS = (() => {
  const out = [];
  for (let y = -FIELD_R + CELL / 2; y < FIELD_R; y += CELL) for (let x = -FIELD_R + CELL / 2; x < FIELD_R; x += CELL)
    if (Math.hypot(x, y) <= FIELD_R) out.push([x, y]);
  return out;
})();
const hash = (x, y, e) => { let h = Math.imul((x + 97) * 73856093 ^ (y + 89) * 19349663 ^ e * 83492791, 2654435761); h ^= h >>> 13; return ((h >>> 0) % 1000) / 1000; };
function glaucRank(eye, x, y){
  const n = eye === "L" ? x : -x, r = Math.hypot(x, y), tw = (1 - n / Math.max(r, 1)) / 2;   /* 0 nasal … 1 temporal */
  let k;
  if (r < 5) k = .97;
  else if (n < -22 && r > 25 && r < 58 && Math.abs(y) < 20) k = .9;               /* temporal island, kept to the end */
  else if (n > 10 && Math.abs(y) < 12 && r > 20) k = .1 + .1 * (Math.abs(y) / 12);  /* nasal step at the horizontal raphe */
  else if (r >= 10 && r <= 24 && Math.abs(y) > 2) k = .2 + .25 * tw;               /* arcuate (Bjerrum) bands, from the nasal end */
  else if (r > 44) k = .35 + .25 * tw;                                              /* periphery, nasal before temporal */
  else if (r < 10) k = .8;
  else k = .5 + .15 * tw;
  if (y > 0) k -= .06;                                                              /* the upper field usually goes first */
  return k + .08 * (hash(x, y, eye === "L" ? 1 : 2) - .5);
}
function seenBy(p, eye, x, y){
  const r = Math.hypot(x, y), L = p.lesion;
  if (L === "lon" && eye === "L") return false;
  if (L === "chiasm" && ((eye === "L" && x < 0) || (eye === "R" && x > 0))) return false;
  if (L === "rtract" && x < 0) return false;
  if (L === "lmeyer" && x > 0 && y > 0) return false;
  if (L === "rparietal" && x < 0 && y < 0) return false;
  if (L === "rv1" && x < 0 && r > 5) return false;
  if (p.glauc > 0 && glaucRank(eye, x, y) < p.glauc / 100 * 1.05) return false;
  if (p.amd && r < 8) return false;
  if (p.rp > 0 && r > 5 + 55 * (1 - p.rp / 100)) return false;
  return true;
}
function field(p){
  const out = { L: [], R: [], lostL: 0, lostR: 0 };
  for (const [x, y] of CELLS){
    const l = seenBy(p, "L", x, y), r = seenBy(p, "R", x, y);
    out.L.push(l); out.R.push(r); if (!l) out.lostL++; if (!r) out.lostR++;
  }
  out.pL = 100 * out.lostL / CELLS.length; out.pR = 100 * out.lostR / CELLS.length; out.mean = (out.pL + out.pR) / 2;
  return out;
}
const COLOUR = {
  normal: { L: 559, M: 530, S: 419 }, protanomaly: { L: 538, M: 530, S: 419 }, deuteranomaly: { L: 559, M: 551, S: 419 },
  protanopia: { L: null, M: 530, S: 419 }, deuteranopia: { L: 559, M: null, S: 419 }, tritanopia: { L: 559, M: 530, S: null }
};
const ROD_PEAK = 496;
function gov(lmax, l){
  if (!lmax) return 0;
  const x = lmax / l, a = .8795 + .0459 * Math.exp(-Math.pow(lmax - 300, 2) / 11940);
  return 1 / (Math.exp(69.7 * (a - x)) + Math.exp(28 * (.922 - x)) + Math.exp(-14.9 * (1.104 - x)) + .674);
}
const SEGS = [
  ["lnT", "M168 82 C190 110 236 136 262 152", "r", null, "lon"],
  ["lnN", "M192 86 C214 114 244 138 268 152", "l", null, "lon"],
  ["rnT", "M392 82 C370 110 324 136 298 152", "l", null, ""],
  ["rnN", "M368 86 C346 114 316 138 292 152", "r", null, ""],
  ["xl", "M268 152 C276 158 286 162 296 170", "l", "lnN", "chiasm"],
  ["xr", "M292 152 C284 158 274 162 264 170", "r", "rnN", "chiasm"],
  ["ltU", "M262 152 C258 160 258 164 262 170", "r", "lnT", ""],
  ["rtU", "M298 152 C302 160 302 164 298 170", "l", "rnT", ""],
  ["ltract", "M263 170 C246 190 226 206 214 224", "r", ["ltU", "xr"], ""],
  ["rtract", "M297 170 C314 190 334 206 346 224", "l", ["rtU", "xl"], "rtract"],
  ["lup", "M212 232 C206 270 218 320 252 368", "r", "ltract", ""],
  ["lmey", "M210 232 C168 236 150 262 160 296 C170 326 206 350 248 372", "r", "ltract", "lmeyer"],
  ["rup", "M348 232 C354 270 342 320 308 368", "l", "rtract", "rparietal"],
  ["rmey", "M350 232 C392 236 410 262 400 296 C390 326 354 350 312 372", "l", "rtract", ""],
  ["lv1", "M246 362 C246 376 252 388 262 392", "r", ["lup", "lmey"], ""],
  ["rv1", "M314 362 C314 376 308 388 298 392", "l", ["rup", "rmey"], "rv1"]
];
const LESION_AT = { lon: [222, 120], chiasm: [280, 162], rtract: [322, 196], lmeyer: [156, 280], rparietal: [348, 300], rv1: [306, 382] };
function segCut(id){
  const s = SEGS.find(x => x[0] === id); if (!s) return false;
  if (s[4] && s[4] === P.lesion) return true;
  return [].concat(s[3] || []).length ? [].concat(s[3]).every(u => segCut(u)) : false;
}
