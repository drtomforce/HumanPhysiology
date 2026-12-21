// Simulation equations from organs/kidneys.html. Keep in sync with the deep dive.
const HCT = .45, C0 = 7, PV = 4, RA0 = .0345, RE0 = .0359, RV0 = .0164, KF0 = 12.5, PBS0 = 10;
const oncotic = c => 2.1 * c + .16 * c * c + .009 * c * c * c;   /* Landis–Pappenheimer, protein in g/dL */
function filt(PGC, RPF, Kf, PBS, prof){
  let F = 0; const N = 40;
  for (let i = 0; i <= N; i++){
    const c = C0 * RPF / Math.max(1, RPF - F), pgc = PGC - 2 * i / N, opp = PBS + oncotic(c), net = pgc - opp;
    if (prof){ prof.pgc.push(pgc); prof.opp.push(opp); }
    if (i < N && net > 0) F += Kf / N * net;
  }
  return F;
}
function solve(MAP, Ra, Re, Kf, PBS, prof){
  let lo = PV + .5, hi = Math.max(PV + 1, MAP - .5), r = null;
  for (let k = 0; k < 44; k++){
    const P = (lo + hi) / 2, RBF = (MAP - P) / Ra, RPF = RBF * (1 - HCT), G = filt(P, RPF, Kf, PBS);
    r = { P, RBF, RPF, G };
    if (P - PV - (RBF - G) * (Re + RV0) > 0) hi = P; else lo = P;
  }
  if (prof){ r.prof = { pgc: [], opp: [] }; filt(r.P, r.RPF, Kf, PBS, r.prof); }
  return r;
}
const REF_G = solve(90, RA0, RE0, KF0, PBS0);
/* autoregulation (myogenic + tubuloglomerular feedback): the afferent tone a healthy
   kidney chooses at this pressure, within its limits; a loop diuretic blinds the TGF limb */
const autoCache = new Map();
function autoM(MAP, loop){
  const key = Math.round(MAP * 4) + (loop ? "L" : "");
  if (autoCache.has(key)) return autoCache.get(key);
  const target = REF_G.RBF * (1 + .12 * (MAP - 90) / 90);
  let lo = loop ? .8 : .45, hi = loop ? 1.5 : 3.2, m = 1;
  for (let k = 0; k < 34; k++){ m = (lo + hi) / 2; const s = solve(MAP, RA0 * m, RE0, KF0, PBS0); if (s.RBF > target) lo = m; else hi = m; }
  autoCache.set(key, m); return m;
}
/* the body in each part of the day: afferent tone, sympathetic tone and renin drive,
   non-osmotic ADH (pg/mL), osmole excretion (mOsm/min), insensible water loss
   (mL/min, sweat in the run) and acid–base offsets */
const BODY = {
  sleep:    { aff: 1.1,  symp: 1,   ren: 1,   nonosm: 1.5, osm: .5,  insens: .5,  hco3: 0,  pco2: 4 },
  rest:     { aff: 1,    symp: 1,   ren: 1,   nonosm: 0,   osm: .6,  insens: .6,  hco3: 0,  pco2: 0 },
  meal:     { aff: .93,  symp: 1,   ren: .9,  nonosm: 0,   osm: .7,  insens: .6,  hco3: 1,  pco2: .5 },
  exercise: { aff: 1,    symp: 1.5, ren: 2.5, nonosm: 3,   osm: .55, insens: 1.6, hco3: -1.5, pco2: 0 }
};
const body = () => BODY.rest;
const phaseMAP = () => 90;
function glom(p, prof){
  const b = body(), MAP = p.map ?? phaseMAP();
  const m = p.auto ? autoM(MAP, p.loop) : 1;
  const Ra = RA0 * m * p.aff * b.aff * b.symp * (p.sglt2 ? 1.1 : 1);
  let ang = 1, out = null, drive = 1;
  for (let it = 0; it < 26; it++){
    const Re = RE0 * p.eff * clamp(1 + .18 * (ang - 1), .8, 1.8);
    out = solve(MAP, Ra, Re, KF0 * p.kf, p.pbs);
    drive = clamp(Math.exp(-(out.P - REF_G.P) / 5) * b.ren * (p.loop ? 2.2 : 1) * (p.sglt2 ? 1.15 : 1), .15, 9);
    ang += .4 * (drive * (p.acei ? .25 : 1) - ang);
    out.Re = Re;
  }
  if (prof) out = { ...solve(MAP, Ra, out.Re, KF0 * p.kf, p.pbs, true), Re: out.Re };
  return { ...out, MAP, m: m * b.aff * b.symp, Ra, renin: drive * (p.acei ? 3 : 1), ang, FF: out.G / Math.max(1, out.RPF), Pc: PV + (out.RBF - out.G) * RV0 };
}

/* =========================================================================
   THE KIDNEY: static part (controls and phase) + dynamic part (water balance)
   ========================================================================= */
const DEFAULTS = { map: null, aff: 1, eff: 1, kf: 1, pbs: PBS0, auto: true, acei: false, glu: 95, sglt2: false, loop: false, urea: true,
  adh: "normal", drink: "normal", ab: "none", sev: .5, comp: "days" };
const UREA = [0, 0, 30, 90, 170, 260];
const HIST_N = 420;
/* glucose reabsorbed (mg/min): all of it below Tm − splay, Tm above Tm + splay, a smooth bend between */
function gluR(F, Tm, sp){ if (F <= Tm - sp) return F; if (F >= Tm + sp) return Tm; return F - (F - Tm + sp) ** 2 / (4 * sp); }
const makeKidney = () => {
  const K = { p: { ...DEFAULTS }, R: null, key: "", ddavp: 0, W: null, D: null, hist: null, dryT: 0 };
  function resetWater(){
    K.W = { tbw: 42, osm: 42 * 287, gut: 0, e: .5, t: 0, acc: 0 };
    K.hist = { i: 0, n: 0, t: new Float64Array(HIST_N), posm: new Float32Array(HIST_N), adh: new Float32Array(HIST_N), uosm: new Float32Array(HIST_N), v: new Float32Array(HIST_N) };
  }
  /* static: recompute when a control or the phase changes */
  function stat(){
    const p = K.p, key = JSON.stringify(p) + (p.map == null ? Math.round(phaseMAP()) : "");
    if (key === K.key && K.R) return K.R;
    K.key = key;
    const g = glom(p, true), b = body();
    const gKf = glom({ ...DEFAULTS, kf: p.kf }).G;   /* the same kidney with healthy haemodynamics */
    const mass = Math.min(1, p.kf);
    /* glucose (mg/min): filtered load, splayed transport maximum, excretion */
    const F = g.G * p.glu / 100, Tm = 375 * mass * (p.sglt2 ? .2 : 1), sp = 140 * Math.max(.3, mass) * (p.sglt2 ? .6 : 1);
    const Rg = gluR(F, Tm, sp), E = Math.max(0, F - Rg), gluOsm = E / 180;
    /* the medulla: single effect × pump strength, washed out by osmotic diuresis */
    const scar = clamp(p.kf / .6, .35, 1), wash = 1 / (1 + 1.2 * gluOsm + (p.loop ? .4 : 0));
    const effect = 200 * (p.loop ? .12 : 1) * scar * wash;
    const Dst = [], Ast = [];
    for (let i = 0; i < LEVELS_N; i++){ Dst.push(300 + effect / 2 * (i + 1)); Ast.push(300 + effect / 2 * i); }
    const cin = p.loop ? 290 : p.kf < .6 ? 60 + (1 - p.kf / .6) * 220 : 60;
    /* osmoles to excrete (mOsm/min): adapted to nephron mass, cut by acute falls in GFR */
    const acute = clamp(g.G / Math.max(1, gKf), .02, 1.2);
    const osmRet = b.osm * (1 - Math.pow(acute, 1.2));   /* osmoles held back when GFR falls suddenly */
    const osmExc = b.osm * Math.pow(acute, 1.2) + (p.loop ? 1.6 * g.G / 125 : 0) + (p.sglt2 ? .05 : 0) + gluOsm;
    K.R = { ...g, gKf, F, Tm, sp, Rg, E, gluOsm, effect, Dst, Ast, cin, scar, wash, osmExc, osmRet, mass, AB: acidBase(p, g) };
    return K.R;
  }
  /* dynamic: one model minute of water balance */
  function step(dt){
    const p = K.p, R = stat(), W = K.W, b = body();
    const P = W.osm / W.tbw;
    const cen = p.adh === "central" ? .08 : 1;
    let adh = (Math.max(0, .5 * (P - 284)) + b.nonosm + (R.MAP < 80 ? (80 - R.MAP) * .15 : 0)) * cen;
    if (p.adh === "siadh") adh = Math.max(adh, 8);
    const tot = adh + K.ddavp;
    const sat = tot * tot / (tot * tot + 2.56);
    const eT = p.adh === "nephro" ? .06 + .02 * sat : sat;   /* nephrogenic DI: a small residual permeability, barely ADH-dependent */
    W.e += (eT - W.e) * (1 - Math.exp(-dt / 20));
    const ureaF = p.urea ? W.e * R.scar * R.wash * (p.loop ? .3 : 1) : 0;
    const I = R.Dst.map((d, i) => d + UREA[i] * ureaF);
    const tip = I[LEVELS_N - 1];
    const uosm = R.cin + (.97 * tip - R.cin) * W.e;
    const V = 1000 * R.osmExc / Math.max(40, uosm);
    const abs = W.gut * (1 - Math.exp(-dt / 25)); W.gut -= abs;
    const intake = p.drink === "none" ? 0 : Math.max(1.8, 1.8 + (P - 288) * 2.5);
    W.tbw = Math.max(20, W.tbw + (intake * dt + abs - (V + b.insens) * dt) / 1000);
    W.osm += R.osmRet * dt;
    K.ddavp *= Math.exp(-dt / 480);
    if (K.ddavp < .05) K.ddavp = 0;
    if (p.drink === "none") K.dryT += dt; else K.dryT = 0;
    W.t += dt; W.acc += dt;
    K.D = { P, posm: P + (p.glu - 95) / 18, na: 140 * P / 287 - 1.6 * (p.glu - 95) / 100, adh: tot, e: W.e, I, tip, uosm, V, intake, umax: R.cin + (.97 * (R.Dst[5] + UREA[5] * (p.urea ? R.scar * R.wash * (p.loop ? .3 : 1) : 0)) - R.cin), dw: W.tbw - 42 };
    if (W.acc >= 5){ W.acc = 0; const H = K.hist, i = H.i; H.t[i] = W.t; H.posm[i] = K.D.posm; H.adh[i] = tot; H.uosm[i] = uosm; H.v[i] = V; H.i = (i + 1) % HIST_N; H.n = Math.min(HIST_N, H.n + 1); }
  }
  function advance(minutes){ let left = minutes; while (left > 1e-6){ const d = Math.min(1, left); step(d); left -= d; } }
  function settle(hours = 48){ resetWater(); K.dryT = 0; advance(hours * 60); }
  resetWater();
  return { K, stat, step, advance, settle, resetWater };
};

/* acid–base: a primary disturbance, its compensation, and what the kidney adds */
function acidBase(p, g){
  const b = body(), mass = Math.min(1, p.kf), sev = p.ab === "none" ? 0 : p.sev;
  const ckd = p.kf < .6 ? 1 - p.kf / .6 : 0;
  let dH = 0, dC = 0, ag = 12 + ckd * 6;
  if (p.ab === "keto"){ dH = -16 * sev; ag += 16 * sev; }
  if (p.ab === "diarr") dH = -12 * sev;
  if (p.ab === "vomit") dH = 16 * sev;
  if (p.ab === "hypo") dC = 35 * sev;
  if (p.ab === "hyper") dC = -20 * sev;
  const metab = clamp(24 + b.hco3 - ckd * 9 + (p.loop ? 4 : 0) + dH, 3, 50);
  const resp = p.ab === "hypo" || p.ab === "hyper";
  let pco2, hco3;
  if (resp){
    pco2 = 40 + dC + b.pco2;
    const d = pco2 - 40, chronic = p.comp === "days";
    hco3 = metab + d * (d > 0 ? (chronic ? .35 : .1) : (chronic ? .5 : .2));
  } else {
    hco3 = metab;
    const d = metab - 24;
    /* compensated: Winter's formula for acidosis (PaCO₂ = 1.5·HCO₃⁻ + 8, never above 40), +0.7 per mmol/L for alkalosis */
    pco2 = p.comp === "minutes" ? 40 + b.pco2 : 40 + b.pco2 + (d < 0 ? Math.min(0, 1.5 * metab + 8 - 40) : .7 * d);
  }
  pco2 = clamp(pco2, 10, 110);
  const ph = 6.1 + Math.log10(hco3 / (.03 * pco2));
  let k = 4.2 - (p.loop ? .7 : 0) + ckd * 1.4 + (p.acei ? .35 : 0);
  if (p.ab === "diarr") k += -.6 * sev + Math.max(0, 7.4 - ph) * 2;
  if (p.ab === "vomit") k -= .8 * sev;
  if (p.ab === "keto") k += .8 * sev;
  if (ckd) k += Math.max(0, 7.4 - ph) * 2;
  k = clamp(k, 2, 7.5);
  /* the kidney's response */
  /* the kidney answers the metabolic component: in a compensated respiratory disorder it holds the new HCO₃⁻ at a normal net acid excretion */
  const acid = Math.max(0, 24 - metab), alk = Math.max(0, metab - 26), days = p.comp === "days" ? 1 : p.comp === "hours" ? .35 : .08;
  const ammo = Math.min(1, p.kf / .6);
  const nh4 = Math.min(300, (40 + acid * 14 * days) * ammo * (alk ? Math.max(.3, 1 - alk * .06) : 1));
  const ta = (20 + acid * 1.2 * days) * Math.max(.4, mass);
  const maintained = p.ab === "vomit" && p.comp === "days";
  const uHCO3 = alk && !maintained ? alk * 10 * Math.max(.3, mass) : 0;
  let uph = ph < 7.38 ? 6 - (7.4 - ph) * 12 : ph > 7.42 ? 6 + (ph - 7.4) * 14 : 6;
  uph = clamp(uph, p.kf < .6 ? 5.4 : 4.6, 8);
  if (maintained && sev > .4) uph = 5.6;
  const filtered = g.G * hco3 * 1.44;
  const aldo = clamp(Math.pow(g.ang, .7) * Math.pow(k / 4.2, 2) * (p.loop ? 1.3 : 1), .1, 8);
  return { hco3, pco2, ph, ag, k, nh4, ta, uHCO3, nae: nh4 + ta - uHCO3, uph, filtered, aldo, metab };
}
const Kid = makeKidney(), Ref = makeKidney();
const P = () => Kid.K.p;

// Both views use the same equilibrium, followed by any timed intervention.
function simulateKidney(query){
  const p=Kid.K.p={...DEFAULTS};
  for(const [key,min,max] of [["map",40,180],["kf",.35,1],["aff",.5,2],["eff",.5,2],["pbs",10,30],["glu",95,400]]){
    if(query.has(key) && Number.isFinite(+query.get(key))) p[key]=clamp(+query.get(key),min,max);
  }
  for(const key of ["auto","loop","acei","sglt2"]) if(query.has(key)) p[key]=query.get(key)==="true";
  if(["central","nephro","siadh"].includes(query.get("adh"))) p.adh=query.get("adh");
  Kid.K.ddavp=0;
  Kid.settle(p.adh==="siadh"?72:48);
  if(query.get("water")==="dry"){p.drink="none";Kid.advance(720)}
  if(query.get("water")==="load"){Kid.K.W.gut+=1000;Kid.advance(60)}
  if(query.get("ddavp")==="true"){Kid.K.ddavp=10;Kid.advance(60)}
  return Kid.stat();
}
