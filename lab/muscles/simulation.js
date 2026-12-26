// The muscle's models, copied line for line from organs/muscles.html. lab/tests/muscles.mjs compares the two.
O.phase="rest";
O.state=()=>({phase:O.phase});
/* copy */
const seeded = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const f0 = x => String(Math.round(x)), f1 = x => (Math.round(x * 10) / 10).toFixed(1), f2 = x => (Math.round(x * 100) / 100).toFixed(2);
const W = 70, MUSCLE_KG = 28, LEG_SHARE = .55, LEG_KG = 14;   /* body, skeletal muscle, working leg muscle share and mass (kg) */
const GLY_PER_KG = 15;                                           /* muscle glycogen, g per kg wet muscle (~90 mmol glucosyl/kg) */
const DEFAULTS = { achr: 100, ach: 100, neo: false, cramp: false, atp: 100, mh: false, dan: false, train: "none", bed: 0, pace: 7.5, dur: 60, carbs: 0, load: false, ecc: false };
const P = { ...DEFAULTS };
/* the reference: a healthy, untrained muscle on the same run with the same food */
const refParams = () => ({ ...DEFAULTS, pace: P.pace, dur: P.dur, carbs: P.carbs, load: P.load, ecc: P.ecc });
/* view state that isn't a change: drive, probes, clocks, toggles */
const V = { stim: "tetanus", sl: 2.7, load: 30, fibre: "mix", effort: 25, stretch: false, freq: 20, unit: "slow", tRun: 30, runPlay: false, atpMode: "jog", labels: true };

/* ---------- capacity: training and bed rest ---------- */
function capacity(p){
  const d = p.bed, tr = p.train;
  const bedMass = 1 - .35 * (1 - Math.exp(-d / 60));            /* ~0.5%/day at first (quadriceps volume) */
  const bedNeural = 1 - .15 * (1 - Math.exp(-d / 10));          /* strength falls faster than mass in the first weeks */
  const bedVo2 = 1 - .25 * (1 - Math.exp(-d / 40));             /* ~0.5%/day at first */
  const mass = bedMass * (tr === "strength" ? 1.1 : tr === "endurance" ? 1.02 : 1);
  const strength = mass * bedNeural * (tr === "strength" ? 1.14 : 1);   /* strength training: +10% size, +25% force */
  const vo2max = 3.0 * bedVo2 * (tr === "endurance" ? 1.15 : tr === "strength" ? 1.03 : 1);   /* L/min (43 mL/kg/min) */
  const lt = (tr === "endurance" ? .72 : tr === "strength" ? .61 : .6) - .08 * (1 - bedVo2) / .25;   /* first lactate rise, fraction of VO₂max */
  const mito = (tr === "endurance" ? 1.4 : 1) * (1 - .3 * (1 - Math.exp(-d / 30)));
  const capil = (tr === "endurance" ? 1.2 : 1) * (1 - .1 * (1 - Math.exp(-d / 30)));
  const shift = 1 - Math.exp(-d / 40);
  const fib = tr === "endurance" ? { I: 55, IIa: 42, IIx: 3 } : tr === "strength" ? { I: 50, IIa: 47, IIx: 3 } : { I: 50 - 5 * shift, IIa: 35, IIx: 15 + 5 * shift };
  const tau = (tr === "endurance" ? 22 : 30) / (.4 + .6 * mito);          /* VO₂ on-kinetics, s */
  const fatMax = tr === "endurance" ? .7 : .5 * (.7 + .3 * mito);          /* g/min */
  return { glyF: tr === "endurance" ? 1.25 : 1, mass, strength, vo2max, lt, cpf: lt + .2, mito, capil, fib, tau, fatMax, hrRest: tr === "endurance" ? 58 : 68 + 8 * (1 - bedVo2) / .25, hrMax: 190 };
}
/* ACSM running equation: O₂ cost of running on the flat (L/min for 70 kg) */
const vo2Of = kmh => (3.5 + .2 * kmh * 1000 / 60) * W / 1000;
/* ---------- excitation–contraction coupling and the cross-bridge cycle ----------
   Ca²⁺ (µmol/L) in the cytosol: released by RyR1 at each action potential, pumped back by
   SERCA (needs ATP), leaking through RyR1 in malignant hyperthermia (stopped by dantrolene).
   Troponin switches on with Ca²⁺ (pCa₅₀ ≈ 6.1, Hill ≈ 3). Four cross-bridge states:
     D  detached, M·ADP·Pi (cocked)         → A1 at f1·θ (needs troponin on)
     A1 weakly bound                        → A2 at k2 (Pi leaves: the power stroke) or back to D
     A2 strongly bound, after the stroke    → R at k3 (ADP leaves)
     R  rigor, no nucleotide                → D at k4·ATP (ATP binds, the head lets go and re-cocks)
   Times are physiological (s); the figure plays them 20× slower. */
const SLOW = 20;
const CA_REST = .05, CA_REL = 2.2, SERCA_V = 150, SERCA_K = .35;
function ecConsts(p){
  const a = clamp(p.atp / 100), mh = p.mh && !p.dan;
  return {
    a, atpF: a / (a + .05) * 1.05,                                /* ATP binding slows only when ATP is very low */
    rel: CA_REL * (p.dan ? .55 : 1),                              /* dantrolene also blunts normal release */
    leak: (mh ? 130 : p.mh && p.dan ? 6 : 3) * (p.atp < 100 ? 1 + (1 - a) * .5 : 1),                      /* µM/s through RyR1 */
    serca: SERCA_V * Math.pow(a, .5),
    f1: 40, g1: 20, k2: 30, k3: 50, k4: 150
  };
}
const tnOn = ca => Math.pow(ca, 3) / (Math.pow(ca, 3) + Math.pow(.8, 3));
/* one step of the coupling chain (dt in physiological seconds); s = {ca, th, D, A1, A2, R, rel} */
function ecStep(s, K, dt, spike){
  if (spike) s.rel += K.rel;
  const r = s.rel * Math.min(1, dt / .002); s.rel -= r;                     /* release over ~2 ms */
  const pump = K.serca * s.ca * s.ca / (s.ca * s.ca + SERCA_K * SERCA_K);
  s.ca = clamp(s.ca + r + (K.leak - pump) * dt, .01, 12);
  s.th += (tnOn(s.ca) - s.th) * Math.min(1, dt / .006);
  const dA1 = K.f1 * s.th * s.D - K.g1 * s.A1, dA2 = K.k2 * s.A1, dR = K.k3 * s.A2, dD = K.k4 * K.atpF * s.R;
  s.D += (dD - dA1) * dt; s.A1 += (dA1 - dA2) * dt; s.A2 += (dA2 - dR) * dt; s.R += (dR - dD) * dt;
  const sum = s.D + s.A1 + s.A2 + s.R; s.D /= sum; s.A1 /= sum; s.A2 /= sum; s.R /= sum;
  s.atpUse = dD + pump / 2;                                              /* per head per s: cycling + 1 ATP per 2 Ca²⁺ pumped (scaled) */
  return s;
}
const FORCE_R = .1;                                                     /* a rigor bridge bears less strain than one after a stroke */
/* steady state at full activation and normal ATP, to scale force to 100% */
const XB_NORM = (() => { const K = ecConsts(DEFAULTS), s = { ca: 3, th: 1, D: 1, A1: 0, A2: 0, R: 0, rel: 0 }; for (let i = 0; i < 4000; i++){ s.ca = 3; ecStep(s, { ...K, leak: 0, serca: 0 }, .0005, false); } return { force: s.A2 + FORCE_R * s.R, att: s.A1 + s.A2 + s.R, atp: s.atpUse }; })();
function ecInit(K){
  const s = { ca: CA_REST, th: 0, D: 1, A1: 0, A2: 0, R: 0, rel: 0, atpUse: 0 };
  for (let i = 0; i < 6000; i++) ecStep(s, K, .0005, false);
  return s;
}
/* ---------- the run, minute by minute ---------- */
const RUN_MAX = 270;
const LIVER0 = 90;                                                      /* liver glycogen at 5 pm, g */
function run(p){
  const C = capacity(p), n = p.dur + 1, vo2 = vo2Of(p.pace), f = vo2 / C.vo2max;
  const K = ["fa", "E", "fat", "glu", "gly", "left", "lac", "hr", "v", "dist", "liver"], o = Object.fromEntries(K.map(k => [k, new Float32Array(n)]));
  const gly0 = GLY_PER_KG * MUSCLE_KG * C.mass * C.glyF * (p.load ? 1.6 : 1), leg0 = gly0 * LEG_SHARE;
  let leg = leg0, liver = LIVER0 * (p.load ? 1.2 : 1), lac = 1, dist = 0, above = 0, tlim = Infinity, wallAt = null, bonkAt = null, exhaustAt = null;
  const exo = t => Math.min(p.carbs, 90) / 60 * .85 * (1 - Math.exp(-t / 30));   /* drinks: oxidised with a ~30 min lag; ≤ ~1 g/min */
  for (let t = 0; t < n; t++){
    /* how hard can the legs work now? */
    let fa = f;
    if (f > C.cpf){ above += f - C.cpf; if (above > 1.2 && exhaustAt === null) exhaustAt = t; }
    if (exhaustAt !== null) fa = Math.min(fa, C.cpf - .12);
    const liverOut = liver > 0 ? .3 + .15 * Math.min(1, t / 90) : .12;     /* g/min to the blood: glycogen, then gluconeogenesis only */
    if (liver <= 0 && bonkAt === null) bonkAt = t;
    const gb = liverOut + exo(t);
    const legLow = leg < .06 * leg0;
    if (legLow && wallAt === null) wallAt = t;
    if (legLow){ const Emax = C.fatMax * 9 + gb * 4; fa = Math.min(fa, Emax / (C.vo2max * 4.9)); }
    const E = fa * C.vo2max * 4.9;                                        /* kcal/min */
    let cho = clamp(.1 + .85 * (fa - .2) / .7 - (p.train === "endurance" ? .1 : 0) - .0008 * t, .05, 1);
    if (E * (1 - cho) / 9 > C.fatMax) cho = 1 - C.fatMax * 9 / E;
    let choG = E * cho / 4, fatG = E * (1 - cho) / 9;
    const fromBlood = Math.min(choG, gb), fromGly = legLow ? 0 : choG - fromBlood;
    if (legLow){ choG = fromBlood; fatG = (E - choG * 4) / 9; }
    leg = Math.max(0, leg - fromGly);
    liver = Math.max(0, liver - Math.max(0, Math.min(liverOut, fromBlood) - .12));
    /* lactate: steady state from the intensity, rising without limit above the critical speed */
    const lss = (fa <= C.cpf ? .9 + .6 * Math.exp(8.5 * (fa - C.lt)) : .9 + .6 * Math.exp(8.5 * .2) + 4 * (fa - C.cpf) * Math.min(20, t)) ; const lssL = legLow ? .9 + (lss - .9) * .6 : lss;
    lac += (Math.min(18, lssL) - lac) / 4;
    const hr = Math.min(C.hrMax, C.hrRest + (C.hrMax - C.hrRest) * fa + .1 * Math.max(0, t - 15));
    const v = p.pace * Math.min(1, fa / f);
    dist += v / 60;
    o.fa[t] = fa; o.E[t] = E; o.fat[t] = fatG * 9; o.glu[t] = fromBlood * 4; o.gly[t] = fromGly * 4; o.left[t] = leg / leg0 * 100; o.lac[t] = lac; o.hr[t] = hr; o.v[t] = v; o.dist[t] = dist; o.liver[t] = liver;
  }
  return { ...o, n, C, f, vo2, leg0, gly0, used: leg0 - leg, wallAt, bonkAt, exhaustAt, km: dist };
}
/* ---------- malignant hyperthermia: minutes after the trigger (very simplified) ---------- */
function mhAt(p, min){
  if (!p.mh) return { temp: 37, etco2: 38, k: 4.2, ck: 150, hr: 75 };
  const r = p.dan ? Math.min(min, 10) : min;                            /* dantrolene given at 10 min stops the rise */
  const fade = p.dan ? Math.exp(-Math.max(0, min - 10) / 20) : 1;
  const x = r * fade;
  return { temp: 37 + .2 * x, etco2: 38 + 2.2 * x, k: 4.2 + .07 * x, ck: 150 + (p.dan ? 2500 : 600 * min), hr: 75 + 2.5 * x };
}
/* ---------- the day: glycogen, lactate, muscle O₂ use and blood flow at the body's hour ---------- */
const RUN_AT = 17, DINNER_AT = 19;                                      /* the evening meal starts at 19:00 (the engine's SCHEDULE) */
/* refilling the run's glycogen deficit: slow while fasting (~1–2 mmol/kg/h, mostly from lactate),
   fast once carbohydrate is eaten (~5 mmol/kg/h at first, slowing as the stores fill), but never above
   ~8 mmol glucosyl/kg/h in the working muscle (~18 g/h): after the default run it is back by ~24 h */
const REFILL_FASTING = 20, REFILL_FED = 6;                              /* time constants, h */
const REFILL_MAX = 8 * .162 * LEG_KG;                                  /* g/h (162 g per mol of glucosyl units) */
/* deficit D (g) after h hours refilling at D/τ, capped at REFILL_MAX: linear while capped, then exponential */
function refill(D, h, tau){
  const tCap = Math.max(0, (D - REFILL_MAX * tau) / REFILL_MAX);
  if (h <= tCap) return D - REFILL_MAX * h;
  return Math.min(D, REFILL_MAX * tau) * Math.exp(-(h - tCap) / tau);
}
const PHASE_M = { sleep: { vo2: 45, av: 55 }, rest: { vo2: 60, av: 60 }, meal: { vo2: 55, av: 60 }, exercise: { vo2: 0, av: 150 } };
function dayAt(R, hour, phase){
  const m = (hour - RUN_AT) * 60, end = R.n - 1;
  let left;                                                            /* whole-body muscle glycogen, g */
  if (m >= 0 && m <= end) left = R.gly0 - (R.leg0 - R.left[Math.round(m)] / 100 * R.leg0);
  else {
    const since = m > end ? (m - end) / 60 : (hour + 24 - RUN_AT) * 1 - end / 60;   /* hours since the run ended */
    const toMeal = Math.max(0, DINNER_AT - RUN_AT - end / 60);                    /* hours from the end of the run to dinner */
    const used = refill(refill(R.used, Math.min(since, toMeal), REFILL_FASTING), Math.max(0, since - toMeal), REFILL_FED);
    left = R.gly0 - used;
  }
  const running = m >= 0 && m <= end, i = running ? Math.round(m) : 0;
  const lac = running ? R.lac[i] : phase === "sleep" ? .8 : 1;
  const mvo2 = running ? .85 * R.fa[i] * R.C.vo2max * 1000 : PHASE_M[phase === "exercise" ? "rest" : phase].vo2;
  const av = running ? 150 : PHASE_M[phase === "exercise" ? "rest" : phase].av;
  return { gly: left, lac, mvo2, flow: mvo2 / av, running, minute: running ? i : null };
}
/* the body's own day: how active the legs are now */
let clockT = 0;
function activation(){
  const ph = O.state().phase;
  if (P.atp < 5) return { act: .55, locked: true };
  if (P.mh && !P.dan) return { act: .8 + .05 * Math.sin(clockT * 9), locked: false };
  if (P.cramp && !V.stretch) return { act: .9 + .04 * Math.sin(clockT * 31), locked: false };
  if (ph === "exercise"){ const s = Math.sin(2 * Math.PI * 1.4 * clockT); return { act: .2 + .55 * Math.max(0, s), locked: false }; }
  if (ph === "sleep") return { act: .01, locked: false };
  return { act: .06 + .02 * Math.sin(clockT * 1.3), locked: false };
}
const slOf = act => 2.85 - .55 * act;              /* sarcomere length (µm): ~2.85 relaxed, ~2.3 working */
/* end of copy */
