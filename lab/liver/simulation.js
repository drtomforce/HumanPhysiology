// From organs/liver.html. The lab uses the unmedicated baseline for cell injury.
const wrapH = h => ((h % 24) + 24) % 24;
/* a 0–1 keyframe curve over the day, as on the main page */
function interp(kf, h){
  h = wrapH(h);
  for (let i = 0; i < kf.length; i++){
    const [h0, v0] = kf[i], [h1, v1] = kf[(i + 1) % kf.length], span = wrapH(h1 - h0) || 24, d = wrapH(h - h0);
    if (d <= span) return v0 + (v1 - v0) * (d / span);
  }
  return kf[0][1];
}
const W = 70, VG = 11;                     /* body mass (kg), glucose space (L) */
const DEFAULTS = { carb: 250, fat: 3, fast: false, fib: 0, hep: false, para: 0, nac: -1, etoh: 0, haem: false, gilbert: false, stone: false };
const P = { ...DEFAULTS };
/* the reference: the same mode (a day or a fast) and the same dose, in a healthy liver */
const refParams = () => ({ ...DEFAULTS, fast: P.fast, para: P.para, nac: P.nac });
/* view state that isn't a change: the fast clock, the overdose clock, toggles */
const V = { tf: 14, tp: 6, fastPlay: false, paraPlay: false, dayPlay: false, labels: true, seg: false, zones: true, lobLabels: true };

/* the main page's day: the run and the meals (same times as its PHYSIO keyframes) */
const MUSCLE = [[0,0],[6.5,0],[7,.15],[16.8,.12],[17.1,1],[17.95,1],[18.3,.2],[19,.1],[22.5,.05],[23,0]];
const MEALS = [{ t: 7.25, share: .25, name: "Breakfast" }, { t: 12.25, share: .35, name: "Lunch" }, { t: 19, share: .40, name: "Dinner" }];
const FAST0 = 19;                          /* the fast starts with dinner at 19:00 */

/* how much of the liver works: fibrosis, hepatitis, cells killed by paracetamol */
const liverFunc = (p, nec = 0) => (1 - .45 * Math.pow(p.fib / 4, 1.5)) * (p.hep ? .5 : 1) * (1 - .85 * nec);

/* ---------- blood flow and portal pressure ---------- */
function portal(p, phase){
  const ph = phase === "meal" ? 1.35 : phase === "exercise" ? .5 : phase === "sleep" ? .95 : 1;
  const fibN = p.fib / 4;
  const R = 3 / 1.1 * (1 + 6.5 * Math.pow(fibN, 2.4)) * (p.hep ? 1.25 : 1) * (1 + .15 * clamp((p.fat - 5) / 30));
  const Qp = 1.1 * ph * (1 + .35 * fibN * fibN);   /* splanchnic vasodilation adds inflow in cirrhosis */
  let shunt = 0, hvpg = 0;
  for (let i = 0; i < 30; i++){ hvpg = Qp * (1 - shunt) * R; shunt = .65 * clamp((hvpg - 7) / 22); }
  const Ql = Qp * (1 - shunt);
  const Qa = .35 * (phase === "exercise" ? .7 : 1) * (1 + .7 * clamp(1 - Ql / (1.1 * ph)));  /* the hepatic arterial buffer response */
  return { Qp, Ql, Qa, shunt, hvpg, R, total: Ql + Qa, pctPortal: 100 * Ql / (Ql + Qa) };
}

function metab(p, func){
  const fibN = p.fib / 4;
  /* fat and scarring both make the liver and the body less sensitive to insulin */
  const Sl = 1 / ((1 + Math.max(0, p.fat - 5) / 10) * (1 + .7 * fibN)), Sm = 1 / ((1 + Math.max(0, p.fat - 5) / 25) * (1 + .5 * fibN));
  /* the liver has a large reserve: glucose output holds up until most of it is gone (acute failure),
     while the glycogen store shrinks with the working mass */
  const res = (func / (func + .25)) / .8;
  const cap = 110 * (.35 + .65 * func);
  let Gl = 5, I = .1, gly = 60, B = .2;
  const startFast = 1440 * 2 + FAST0 * 60, NF = 72 * 60 + 1;
  const total = p.fast ? startFast + NF : 1440 * 3;
  const K = ["G", "I", "Gn", "gly", "HGO", "GNG", "glyO", "syn", "HGU", "Ra", "B", "FFA", "vldl", "dnl", "bo", "keto", "bac"];
  const n = p.fast ? NF : 1440, out = Object.fromEntries(K.map(k => [k, new Float32Array(n)]));
  let gutTot = 0, hguTot = 0, vldlDay = 0, dnlDay = 0;
  for (let m = 0; m < total; m++){
    const h = (m / 60) % 24, fastH = p.fast ? Math.max(0, (m - startFast) / 60) : 0, inFast = p.fast && m > startFast + 60;
    let Ra = 0;
    for (const ml of MEALS) for (const back of [0, 1440]){
      const t0 = Math.floor(m / 1440) * 1440 - back + ml.t * 60;
      if (p.fast && t0 > startFast + 30) continue;
      const x = m - t0; if (x <= 0 || x > 400) continue;
      const Cg = p.carb * ml.share * 1000 / W, tau = 32;
      Ra += Cg * x / (tau * tau) * Math.exp(-x / tau);
    }
    const mus = inFast ? 0 : interp(MUSCLE, h);
    const bac = 0; // No alcohol challenge in the anatomy lab.
    const It = (.05 + .03 * clamp((Gl - 3.6) / 1.2) + .3 * Math.max(0, Gl - 4.8) * (1 + Ra / 6) / (1 + .1 * Math.max(0, Gl - 4.8))) * (1 - .8 * mus) / (.5 + .5 * Sm);
    I += (It - I) / 15;
    const Gn = clamp(.2 + .3 * clamp((5.6 - Gl) / 1.6) + .55 * mus - .25 * Math.min(1, I) + .15 * clamp(fastH / 48), .05, 1);
    const Ih = I * 1.6 * Sl / (I * 1.6 * Sl + .35);   /* the liver sees portal insulin: 2–3× systemic in life, flattened to 1.6× here because the rest of the gain sits in this curve */
    const gf = clamp(gly / cap);
    const HGOd = 2.72 * (1 - .85 * Ih) * (.5 + Gn) + 1.6 * mus;
    const etF = 1 - .5 * clamp(bac / .3);
    const GNG = (.5 + .9 * (1 - gf)) * (.5 + Gn) * (1 - .5 * Ih) * res * etF * (1 + .3 * clamp(fastH / 36));
    const gngB = Math.min(GNG, HGOd), ind = GNG - gngB;            /* fed: new glucose goes to glycogen (the indirect pathway) */
    const glyO = Math.max(0, HGOd - gngB) * gf / (gf + .06) * (.4 + .6 * res);
    const HGO = gngB + glyO;
    let HGU = Ra * .7 * Ih, dnl = 0;
    if (gf > .97){ dnl = HGU * .5; HGU *= .5; }
    dnl += .02 * Ih * Ih * (p.carb / 250);
    gly = clamp(gly + (HGU + ind - glyO) * W / 1000, 0, cap);
    const brain = 1.1 * (1 - .45 * B / (B + 2)), other = .3 * Gl / 5;
    const Rd = brain + other + .4 * (Gl / 5) * (1 + 6 * I * Sm) + 4.5 * mus * (Gl / 5);
    Gl = Math.max(1.8, Gl + (Ra - HGU + HGO - Rd) * W / 180 / VG);
    const FFA = .1 + 1.2 * .07 / (I + .07) + .3 * mus + .9 * clamp(fastH / 60);
    const x = .45 * FFA * (1 - Ih) ** 2 * (.5 + Gn) * (1 + 3 * (1 - gf) ** 2) * res * (1 - .4 * clamp(bac / .3));
    const Bt = x / (1 - Math.min(.95, x / 5)) / (1 + 2.5 * mus);
    B += (Math.max(.05, Bt) - B) / 60;
    const vldl = (.45 + .35 * FFA + .6 * dnl * W * 60 / 1000 / 2) * (1 + Math.max(0, p.fat - 5) / 20) * (.6 + .4 * func);   /* g/h */
    const rec = p.fast ? m - startFast : m - 1440 * 2;
    if (rec >= 0 && rec < n){
      const o = out;
      o.G[rec] = Gl; o.I[rec] = I; o.Gn[rec] = Gn; o.gly[rec] = gly; o.HGO[rec] = HGO; o.GNG[rec] = gngB; o.glyO[rec] = glyO;
      o.syn[rec] = HGU + ind; o.HGU[rec] = HGU; o.Ra[rec] = Ra; o.B[rec] = B; o.FFA[rec] = FFA; o.vldl[rec] = vldl; o.dnl[rec] = dnl * W * 60 / 1000;
      o.bo[rec] = FFA * (1 - .6 * Ih); o.keto[rec] = x; o.bac[rec] = bac;
      if (!p.fast){ gutTot += Ra; hguTot += HGU; vldlDay += vldl / 60; dnlDay += dnl * W / 1000; }
    }
  }
  const S = { cap, n, gmin: Math.min(...out.G), gmax: Math.max(...out.G), glyMax: Math.max(...out.gly), glyMin: Math.min(...out.gly),
    share: gutTot > 0 ? hguTot / gutTot : 0, vldlDay, dnlDay, glyGone: null, func };
  if (p.fast) for (let i = 0; i < n; i++) if (out.gly[i] < 5){ S.glyGone = i / 60; break; }
  return { ...out, S, fast: p.fast };
}
/* the sample "now": the page's hour in a day, the fast clock in a fast */
const metIndex = (M, hour) => M.fast ? Math.round(clamp(V.tf, 0, 72) * 60) : Math.round(wrapH(hour) * 60) % 1440;
function bile(p, func){
  const prod = p.haem ? 4 : 1;
  const fastF = p.fast ? (p.gilbert ? 1.9 : 1.2) : 1;
  const up = (.6 + .4 * func) / fastF;                                     /* uptake (OATP), slowed by fasting */
  const ugt = (p.gilbert ? .3 : 1) * (.5 + .5 * func);                     /* UGT1A1 capacity */
  const sat = 1 + Math.max(0, prod / (3.2 * ugt) - 1) * .5;                /* conjugation runs short in brisk haemolysis */
  const ucb = 10 * prod / (up * Math.min(1, ugt * 1.6)) * (p.gilbert ? 1.2 : 1) * sat;
  const exHep = 1 - 1.1 * Math.pow(1 - func, 2);                          /* MRP2 export, the slowest step */
  const obst = p.stone ? .95 : 0;
  const r = 1 - clamp(exHep) * (1 - obst);                                 /* fraction refluxing to blood */
  const cb = 2 + 260 * r * prod;
  const total = ucb + cb;
  const toGut = clamp(exHep) * (1 - obst);
  const uroMade = prod * toGut;
  const uroUrine = uroMade * (1 + 2.5 * (1 - func));
  const alt = Math.max(25 + 30 * p.fib / 4 + (p.hep ? 900 : 0) + (p.stone ? 110 : 0) + 20 * clamp((p.fat - 5) / 20), 0);
  const alp = 80 + (p.stone ? 380 : 0) + (p.hep ? 80 : 0) + 45 * p.fib / 4;
  return { prod, ucb, cb, total, r, toGut, uroUrine, alt, alp, func,
    urineBili: cb < 7 ? 0 : cb < 40 ? 1 : cb < 120 ? 2 : 3,
    uroLevel: uroUrine < .15 ? "absent" : uroUrine > 1.6 ? "high" : "normal",
    acidsBack: 95 * toGut + 0, vitK: 100 * (.2 + .8 * toGut) };
}
const Sim={nec:0};
