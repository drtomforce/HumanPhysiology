// The meal, day, ulcer and slow-wave models of organs/gut.html, copied word for word between the marks.
// rides/check.mjs checks that they still match the page, so change it there first and copy it again.
// Time is in minutes since the meal. Gut.meal(id) runs a meal, Gut.waves(site, minute, seconds) the muscle of a stretch.
const Gut = (() => {
const O = { state: () => ({ phase: "rest" }) }, Sim = {};
let tm = 0, site = "stomach", rnd = null;
/* copy */
const seeded = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const T0 = -30, T1 = 720, NT = T1 - T0 + 1;
const atT = (arr, t) => { const x = clamp(t - T0, 0, NT - 1), i = Math.floor(x), k = x - i; return i >= NT - 1 ? arr[NT - 1] : arr[i] + (arr[i + 1] - arr[i]) * k; };
const MEALS = {
  water: { kcal: 0, vol: 500, carb: 0, prot: 0, fat: 0, lac: 0, solid: false },
  milk: { kcal: 330, vol: 500, carb: .30, prot: .22, fat: .48, lac: 24, solid: false },
  toast: { kcal: 450, vol: 300, carb: .73, prot: .12, fat: .15, lac: 0, solid: true },
  mixed: { kcal: 700, vol: 450, carb: .45, prot: .20, fat: .35, lac: 0, solid: true },
  fryup: { kcal: 950, vol: 400, carb: .22, prot: .20, fat: .58, lac: 0, solid: true }
};
const DEFAULTS = { meal: "mixed", icc: 1, vagus: true, opioid: false, ppi: false, h2: false, hp: "none", lactase: true, coeliac: 0, cholera: false, ors: false, glp1: false, fibre: 25, abx: false };
const P = { ...DEFAULTS };
const refParams = () => ({ ...DEFAULTS, meal: P.meal });

/* the body's phase: exercise sends blood away from the gut, sleep slows the colon */
function phaseF(ph){
  return ph === "exercise" ? { mot: .55, flow: .35, ach: .6 } : ph === "sleep" ? { mot: .9, flow: .9, ach: 1 } : { mot: 1, flow: 1, ach: 1 };
}

/* small intestine: three stages in series (≈ duodenum + jejunum, jejunum + ileum, ileum) */
const KT = .015, KA = .033, STAGE = [1, .9, .6], COEL = [.9, .75, .4], MACRO = { carb: 1.1, prot: 1, fat: .8 };
function siRates(p, ph){
  const F = phaseF(ph);
  const kT = KT * (p.opioid ? .55 : 1) * (p.cholera ? 2.5 : 1) * Math.sqrt(F.mot);
  const cap = STAGE.map((s, i) => s * (1 - p.coeliac * COEL[i]) * Math.pow(F.flow, .3));
  const kL = p.lactase ? .2 : .0025;
  return { kT, cap, kA: cap.map(c => KA * c), kL: cap.map(c => kL * Math.max(.15, c / STAGE[0])) };
}
/* fraction of each nutrient absorbed by the end of the ileum (the chain's steady state) */
function absorbedFrac(p, ph){
  const r = siRates(p, ph), f = m => 1 - r.kA.reduce((u, ka) => u * r.kT / (r.kT + ka * m), 1);
  return { carb: f(MACRO.carb), prot: f(MACRO.prot), fat: f(MACRO.fat), lac: 1 - r.kL.reduce((u, kl) => u * r.kT / (r.kT + kl), 1) };
}

function simulate(p, ph){
  const M = MEALS[p.meal], F = phaseF(ph), r = siRates(p, ph);
  const K = ["vol", "left", "ph", "acid", "gas", "som", "cck", "glp", "pyy", "ghr", "vag", "full", "hun", "col", "h2", "s1", "s2", "s3", "absK", "rate", "absRate", "lacLum", "inc", "ach", "hist", "absC", "absP", "absF"];
  const out = Object.fromEntries(K.map(k => [k, new Float32Array(NT)]));
  const carbK = Math.max(0, M.kcal * M.carb - M.lac * 4), protK = M.kcal * M.prot, fatK = M.kcal * M.fat;
  const B0 = M.kcal > 0 ? 15 + .1 * M.kcal * (M.prot + .25) : 0;
  const lag = M.solid ? (15 + 25 * M.fat) / Math.max(.3, p.icc) : 0;
  const motF = Math.pow(p.icc, 1.3) * (p.opioid ? .6 : 1) * F.mot;
  const fb = (1 - .5 * M.fat) * (p.glp1 ? .45 : 1) * (p.vagus ? 1 : .7);
  const Ecap = 4 * motF * fb;
  const kw = Math.LN2 / 12 * motF * (p.glp1 ? .6 : 1);
  const pumps = p.ppi ? .12 : 1, hpG = p.hp === "hpylori", hF = p.h2 ? .15 : 1, kfer = p.abx ? .35 : 1;
  let Sk = 0, Sw = 12, H = .35, Bf = 0, Lg = 0, Mk = 0, gas = 25, cck = 1, glp = 5, pyy = 8, ghr = 950, full = .5, ferm = 0, phNow = 1.6, mc = 0, absK = 0, acidDel = 0;
  const st = [0, 1, 2].map(() => ({ c: 0, pr: 0, f: 0, l: 0, m: 0 }));
  const S = { lag, t50: null, mctt: null, acid12: 0, peakAcid: 0, gasPeak: 0, cckPeak: 0, glpPeak: 0, h2Base: 0, h2Peak: 0, fastStart: null, colCarb: 0, colFat: 0 };
  const WARM = 240;  /* run the fasting state in first, so it starts settled */
  for (let j = -WARM; j < NT; j++){
    const i = Math.max(0, j), t = T0 + j;
    if (t === 0){ Sk += M.kcal; Sw += M.vol; Lg += M.lac; Mk += 100; Bf += B0; }
    const V = Sw, dist = V / (V + 400);
    /* stomach: a trituration lag for solids, then calorie-limited emptying */
    const rateK = Sk > .5 && t >= lag ? Math.min(Ecap * smooth(lag, lag + 10, t), Sk * .05) : 0;
    const frac = Sk > .5 ? rateK / Sk : 0;
    const wf = M.kcal < 1 || Sk < .5 ? kw : Math.max(frac, kw * .15);
    const dW = Sw * wf, dM = Mk * wf, dL = Lg * wf;
    const share = M.kcal > 0 ? rateK / M.kcal : 0;
    /* acid: vagus (cephalic phase, distension), gastrin, histamine, somatostatin */
    const ceph = smooth(-15, 0, t) * (1 - smooth(25, 50, t)) * (M.kcal > 0 ? 1 : .3);
    const ach = (p.vagus ? .15 + .7 * ceph + .6 * dist : .05 + .3 * dist) * F.ach;
    const pep = Sk * M.prot / (Sk * M.prot + 60);
    const duo = clamp(acidDel * .4 + (cck - 1) * .05);
    const som = clamp(1 / (1 + Math.exp((phNow - 3) / .5)) * (hpG ? .45 : 1) + .25 * duo);
    const gDrive = .2 + .9 * pep + .5 * (p.vagus ? ach : 0);
    gas += ((10 + (40 + 80 * gDrive) * (1 - .8 * som)) * (hpG ? 1.2 : 1) - gas) / 8;
    const gRel = Math.max(0, (gas - 25) / 80);
    const hist = (.3 + .9 * gRel + .4 * ach) * hF, syn = .4 + .6 * hF;
    const drive = (ach + .8 * gRel) * syn + 1.2 * hist + .8 * ach * hist + .8 * gRel * hist;
    const act = drive * drive / (drive * drive + 16);
    const acid = (1 + 28 * act) * pumps * (1 - .3 * som);
    Sw += acid / 60 / .15 + .8; H += acid / 60; Bf += .012;  /* swallowed saliva and non-parietal juice carry a little bicarbonate */
    acidDel = Math.max(0, H - Bf) * wf;
    H -= H * wf; Bf -= Bf * Math.max(wf, frac); Sw = Math.max(5, Sw - dW); Sk = Math.max(0, Sk - rateK); Mk -= dM; Lg -= dL;
    const e = (H - Bf) / (Sw / 1000), conc = (e + Math.sqrt(e * e + 4)) / 2;
    phNow = clamp(3 - Math.log10(conc), .9, 7);
    /* small intestine: absorb, hydrolyse lactose, pass on */
    st[0].c += rateK * (carbK / Math.max(1, M.kcal)); st[0].pr += share * protK; st[0].f += share * fatK; st[0].l += dL; st[0].m += dM;
    let absNow = 0, fermIn = 0, sC = 0, sP = 0, sF = 0;
    for (let s = 0; s < 3; s++){
      const Q = st[s], ka = r.kA[s];
      const hyd = Q.l * r.kL[s]; Q.l -= hyd; Q.c += hyd * 4;
      const aC = Q.c * ka * MACRO.carb, aP = Q.pr * ka * MACRO.prot, aF = Q.f * ka * MACRO.fat;
      Q.c -= aC; Q.pr -= aP; Q.f -= aF; absNow += aC + aP + aF; sC += aC; sP += aP; sF += aF;
      const mv = { c: Q.c * r.kT, pr: Q.pr * r.kT, f: Q.f * r.kT, l: Q.l * r.kT, m: Q.m * r.kT };
      for (const k in mv){ Q[k] -= mv[k]; if (s < 2) st[s + 1][k] += mv[k]; }
      if (s === 2){ fermIn = mv.c / 4 + mv.l; mc += mv.m; S.colCarb += mv.c / 4 + mv.l; S.colFat += mv.f / 9; }
    }
    absK += absNow;
    ferm += (fermIn * 60 - ferm) / 40;
    const h2 = 4 + 3 * (p.fibre / 25) * kfer + 6 * ferm * kfer;
    /* hormones, the vagus and appetite */
    cck += (1 + 2.6 * rateK * (M.fat + M.prot) * (t > 0 ? .4 + .6 * Math.exp(-t / 50) : 1) - cck) / 12;
    const tot = Q => Q.c + Q.pr + Q.f + Q.l * 4, il = tot(st[2]), siTot = st.reduce((a, Q) => a + tot(Q), 0);
    glp += (5 + 22 * il / (il + 30) + Math.min(rateK, 4) + (p.abx ? 0 : 1.5 * p.fibre / 25) - glp) / 20;
    pyy += (8 + 22 * il / (il + 30) + 2 * p.fibre / 25 - pyy) / 35;
    const nutr = siTot / (siTot + 120);
    ghr += (850 - 420 * nutr - 200 * dist + 250 * smooth(240, 480, t) * (1 - nutr) + (t < 0 ? 100 : 0) - ghr) / 30;
    const vag = 1.5 + 16 * dist + 1.6 * (cck - 1) + .2 * (glp - 5) + (p.glp1 ? 5 : 0);
    full += (clamp(10 / (1 + Math.exp(-(vag - 11) / 3)) + (p.glp1 ? 1 : 0), 0, 10) - full) / 6;
    const hun = clamp((ghr - 500) / 45 - .55 * full - (p.glp1 ? 2 : 0), 0, 10);
    if (j < 0) continue;
    /* record */
    const left = t < 0 ? 0 : M.kcal > 0 ? 100 * Sk / M.kcal : clamp(Mk, 0, 100);
    out.vol[i] = Sw; out.left[i] = left; out.ph[i] = phNow; out.acid[i] = acid; out.gas[i] = gas; out.som[i] = som;
    out.cck[i] = cck; out.glp[i] = glp; out.pyy[i] = pyy; out.ghr[i] = ghr; out.vag[i] = vag; out.full[i] = full; out.hun[i] = hun;
    out.col[i] = mc; out.h2[i] = h2; out.s1[i] = tot(st[0]); out.s2[i] = tot(st[1]); out.s3[i] = tot(st[2]);
    out.absK[i] = absK; out.rate[i] = rateK; out.absRate[i] = absNow; out.lacLum[i] = st.reduce((a, Q) => a + Q.l, 0);
    out.inc[i] = 1 + .035 * (glp - 5) + (p.glp1 ? 1.2 : 0);
    out.ach[i] = ach; out.hist[i] = hist; out.absC[i] = sC; out.absP[i] = sP; out.absF[i] = sF;
    if (t >= 0){
      if (S.t50 === null && left <= 50) S.t50 = t;
      if (S.mctt === null && mc >= 10) S.mctt = t;
      if (S.fastStart === null && left < 5 && t > 20) S.fastStart = t + 30;
      S.acid12 += acid / 60;
      if (t === 0) S.h2Base = h2;
      S.h2Peak = Math.max(S.h2Peak, h2 - S.h2Base);
    }
    if (t <= 120) S.peakAcid = Math.max(S.peakAcid, acid);
    S.gasPeak = Math.max(S.gasPeak, gas); S.cckPeak = Math.max(S.cckPeak, cck); S.glpPeak = Math.max(S.glpPeak, glp);
  }
  S.kcal = M.kcal; S.absorbedPct = M.kcal > 0 ? 100 * absK / M.kcal : 0;
  return { ...out, S };
}

/* the migrating motor complex: fed, or which phase of the fasting cycle */
function mmcAt(R, t){
  if (t < 0) return { fed: false, phase: 2, x: .7 };
  const fs = R.S.fastStart;
  if (fs === null || t < fs) return { fed: true, phase: 0, x: 0 };
  const x = ((t - fs) % 100) / 100;
  return { fed: false, phase: x < .5 ? 1 : x < .9 ? 2 : 3, x };
}

let ACID12_REF = 50, PEAK_REF = 25;
function dayCalc(p, ph, R){
  const F = phaseF(ph), M = MEALS[p.meal], A = absorbedFrac(p, ph);
  const lacDay = 10 + M.lac, lacMal = lacDay * (1 - A.lac);
  const malC = 275 * (1 - A.carb) + lacMal;
  const fermCap = p.abx ? .4 : 1;
  const osmSI = malC * 4 / 290 * 1000;
  const ors = p.cholera && p.ors ? 6000 : 0, drink = 2000 + ors;
  const secr = { saliva: 1500, gastric: 2000 * clamp(.35 + .65 * R.S.acid12 / ACID12_REF, .3, 1.6), bile: 500, pancreas: 1500, intestine: 1500, cholera: p.cholera ? 12000 : 0 };
  const secTot = Object.values(secr).reduce((a, b) => a + b, 0);
  const siIn = drink + secTot;
  const aSI = .83 * (1 - .25 * p.coeliac) * (p.cholera ? (p.ors ? .78 : .38) : 1) * (F.flow < .5 ? .95 : 1);
  const siAbs = aSI * Math.max(0, siIn - osmSI), cIn = siIn - siAbs;
  let ctt = 35 * (p.opioid ? 2 : 1) * Math.pow(25 / p.fibre, .4);
  if (cIn > 2500) ctt *= Math.pow(2500 / cIn, .8);
  ctt = Math.max(4, ctt);
  const fermented = (.7 * p.fibre + malC + 8) * fermCap * Math.sqrt(clamp(ctt / 35, .1, 1));
  const scfa = 10 * fermented;
  const aC = clamp(1 - .07 * Math.pow(35 / ctt, 1.3), .4, .985) * (.95 + .05 * Math.min(1, scfa / 350)) * (p.abx ? .93 : 1);
  const osmC = malC * (1 - fermCap * .85) * 4 / 290 * 1000;
  const cAbs = clamp(aC * Math.max(0, cIn - osmC) - p.fibre, 0, 4500);
  const stool = cIn - cAbs;
  const bristol = 1 + [60, 90, 120, 200, 300, 500].filter(x => stool > x).length;
  return { drink, ors, secr, secTot, siIn, siAbs, cIn, cAbs, stool, bristol, ctt, scfa, malC, lacMal, A, balance: drink - stool };
}

/* acid against defence */
function ulcerOf(p, ph, R){
  const F = phaseF(ph);
  const agg = (.5 * R.S.acid12 / ACID12_REF + .5 * R.S.peakAcid / PEAK_REF) * (p.hp === "hpylori" ? 1.6 : 1);
  const def = (p.hp === "nsaid" ? .4 : 1) * (p.hp === "hpylori" ? .7 : 1) * (F.flow < .5 ? .85 : 1);
  const U = agg / def, cause = p.hp !== "none";
  const state = U > 2.4 ? "yes" : U > 1.6 ? "risk" : cause && (p.ppi || p.h2) ? "heal" : "ok";
  return { U, state, where: p.hp === "nsaid" ? "stomach" : "duodenum", acidDay: 2 * R.S.acid12 };
}

{ const S0 = simulate(DEFAULTS, "rest").S; ACID12_REF = S0.acid12; PEAK_REF = S0.peakAcid; }

const SITES = {
  stomach: { f: 3, amp: 22, win: 60, plateau: true },
  duodenum: { f: 11.5, amp: 21, win: 16 },
  ileum: { f: 8, amp: 19, win: 22 },
  colon: { f: 4, amp: 15, win: 40 }
};
const SW = { t: 0, ph: 0, mult: 1, ampK: 1, buf: [], force: 0, up: 0, spikeVis: 0, acc: 0, lastSpike: -9, spikesWave: 0, lastSpikes: 0, cTimes: [], drive: 0, vth: -40, above: false, fEff: 3 };
function swShape(ph, s){
  if (SITES[s].plateau){
    if (ph < .04) return ph / .04;
    if (ph < .1) return 1 - .25 * (ph - .04) / .06;
    if (ph < .5) return .75 - .15 * (ph - .1) / .4;
    if (ph < .62) return .6 * (1 - (ph - .5) / .12);
    return 0;
  }
  return .5 - .5 * Math.cos(2 * Math.PI * ph);
}
/* how strongly nerves and hormones excite this site's muscle right now */
function excitation(s){
  const R = Sim.R; if (!R) return .3;
  const mm = mmcAt(R, tm), V = atT(R.vol, tm), ph = O.state().phase;
  const fast = [0, .05, .3 + .25 * Math.sin(SW.t * 1.7) * Math.sin(SW.t * .61), 1][mm.phase];
  let d;
  if (s === "colon"){ const gc = tm >= 0 && tm < 60 ? 1 - tm / 60 : 0; d = .3 + .55 * gc + .12 * (P.fibre / 25 - 1) + .25 * clamp(Sim.D.malC / 40) + (P.cholera ? .3 : 0); }
  else if (s === "stomach") d = mm.fed ? .5 + .4 * clamp(V / 600) : fast;
  else { const c = s === "duodenum" ? atT(R.s1, tm) : atT(R.s3, tm); d = c > 4 ? .55 + .3 * clamp(c / 80) : mm.fed ? .4 : fast; if (P.cholera) d = Math.max(d, .5); }
  if (P.opioid) d *= .4;
  if (ph === "exercise") d *= .55;
  if (s === "stomach" && !P.vagus) d *= .7;
  if (s === "stomach" && P.glp1) d *= .6;
  return clamp(d, 0, 1);
}
function stepSW(dt){
  const S = SITES[site];
  SW.drive += (excitation(site) - SW.drive) * Math.min(1, dt * 2);
  SW.t += dt;
  const icc = P.icc;
  SW.fEff = S.f * SW.mult;
  SW.ph += dt * SW.fEff / 60;
  if (SW.ph >= 1){
    SW.ph -= 1; SW.lastSpikes = SW.spikesWave; SW.spikesWave = 0;
    SW.mult = 1 + (1 - icc) * (rnd() * 1.3 - .55);
    SW.ampK = rnd() < (1 - icc) * .45 ? .3 : 1;
  }
  const A = S.amp * (.35 + .65 * icc) * SW.ampK, sh = swShape(SW.ph, site), V = -62 + A * sh;
  SW.vth = -36 - 16 * SW.drive;
  const over = V - SW.vth;
  let rate = 0;
  SW.cap = clamp((-62 + A - SW.vth) / 8);
  if (over > 0){ rate = S.plateau ? .6 + .3 * over : 3 + 1.4 * over; SW.acc += rate * dt; while (SW.acc >= 1){ SW.acc -= 1; SW.lastSpike = SW.t; SW.spikesWave++; } }
  const spike = 14 * Math.exp(-(SW.t - SW.lastSpike) / .025);
  const target = clamp(rate / (S.plateau ? 5 : 14)) + (S.plateau ? .14 * Math.max(0, sh - .55) / .45 * (SW.drive > .05 ? 1 : .3) : 0);
  SW.force += (target - SW.force) * Math.min(1, dt / .35);
  SW.up = SW.ph < .08 ? 1 - SW.ph / .08 : 0;
  SW.spikeVis = Math.max(SW.spikeVis * Math.exp(-dt * 6), spike / 14);
  if (!SW.above && SW.force > .15){ SW.above = true; SW.cTimes.push(SW.t); }
  else if (SW.above && SW.force < .08) SW.above = false;
  SW.cTimes = SW.cTimes.filter(x => SW.t - x < 60);
  SW.buf.push([SW.t, V + spike, SW.force]);
  while (SW.buf.length && SW.t - SW.buf[0][0] > S.win) SW.buf.shift();
}
/* end of copy */
return { atT,
  meal(id){ P.meal = id; Sim.R = simulate(P, "rest"); Sim.D = dayCalc(P, "rest", Sim.R); return Sim.R; },
  /* the squeezing force of the muscle, 50 times a second, once it has settled */
  waves(where, minute, seconds){
    rnd = seeded(29); site = where; tm = minute; Object.assign(SW, { t: 0, ph: 0, mult: 1, ampK: 1, buf: [], force: 0, up: 0, spikeVis: 0, acc: 0, lastSpike: -9, spikesWave: 0, lastSpikes: 0, cTimes: [], drive: 0, above: false });
    const out = new Float32Array(Math.ceil(seconds * 50) + 2); for (let i = -3000; i < out.length; i++){ stepSW(.02); if (i >= 0) out[i] = SW.force; } return out;
  } };
})();
