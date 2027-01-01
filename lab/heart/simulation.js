// Copied by copy-simulation.mjs from organs/heart.html. No organ UI or second clock.
"use strict";
function coronarySimulation(state){
const PHASES = [
  { id: "sleep", label: "Sleep", rep: 3, color: "#5b62b3", vitals: { hr: 52, sbp: 105, dbp: 63, rr: 11.5, sv: 74, temp: 36.5 } },
  { id: "rest", label: "Rest", rep: 10.5, color: "#2f8f83", vitals: { hr: 68, sbp: 118, dbp: 76, rr: 14, sv: 69, temp: 36.9 } },
  { id: "meal", label: "Meal", rep: 12.75, color: "#d08a26", vitals: { hr: 74, sbp: 117, dbp: 76, rr: 14, sv: 69, temp: 37 } },
  { id: "exercise", label: "Exercise", rep: 17.5, color: "#d9473a", vitals: { hr: 152, sbp: 165, dbp: 76, rr: 26, sv: 106, temp: 37.9 } }
];
const O={state:()=>state, vitals:()=>PHASES.find(p=>p.id===state.phase).vitals};
// Nodal effects follow the selected anatomy. See copy-simulation.mjs.
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const gauss = (x, mu, s) => Math.exp(-((x - mu) * (x - mu)) / (2 * s * s));
const rand = (() => { let a = 12345; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();

const SEG_NAMES = ["", "Basal anterior", "Basal anteroseptal", "Basal inferoseptal", "Basal inferior", "Basal inferolateral", "Basal anterolateral",
  "Mid anterior", "Mid anteroseptal", "Mid inferoseptal", "Mid inferior", "Mid inferolateral", "Mid anterolateral",
  "Apical anterior", "Apical septal", "Apical inferior", "Apical lateral", "Apex"];
const OWN = { lm: [], ladProx: [1, 2], ladMid: [7, 8, 13], ladDist: [14, 17], d1: [12], lcx: [6], om: [5, 11, 12, 16],
  rcaProx: [], rcaDist: [], pl: [4, 10, 15], pda: [3, 9] };
const ST_SIG = {
  ladProx: { V1: .12, V2: .1, aVL: .08, I: .05, aVR: .03 },
  ladMid: { V2: .2, V3: .25, V4: .15, III: -.06, aVF: -.04 },
  ladDist: { V3: .05, V4: .12, V5: .14, V6: .1, II: .03 },
  d1: { I: .1, aVL: .14, V2: .05, III: -.1, aVF: -.06, II: -.03 },
  lcx: { I: .05, aVL: .06, V1: -.08, V2: -.12, V3: -.08 },
  om: { V5: .1, V6: .12, I: .04, aVL: .05, V2: -.05 },
  rcaProx: { V1: .1, III: .03, aVR: -.02 },
  rcaDist: {},
  pl: { II: .1, III: .15, aVF: .14, V6: .04, V1: -.04, V2: -.1, I: -.05, aVL: -.1 },
  pda: { II: .04, III: .08, aVF: .06, aVL: -.04 },
  lm: { aVR: .12 }
};
const OCCL_LABEL = { lm: "left main", ladProx: "proximal LAD", ladMid: "mid LAD", d1: "first diagonal", lcx: "circumflex", om: "obtuse marginal",
  rcaProx: "proximal RCA", rcaDist: "distal RCA", pda: "posterior descending artery" };
function children(seg, dom){
  return ({ lm: ["ladProx", "lcx"], ladProx: ["ladMid", "d1"], ladMid: ["ladDist"],
    lcx: ["om", ...(dom === "left" ? ["pl", "pda"] : dom === "co" ? ["pl"] : [])],
    rcaProx: ["rcaDist"], rcaDist: dom === "right" ? ["pl", "pda"] : dom === "co" ? ["pda"] : [] })[seg] || [];
}
function downstream(seg, dom){ const out = [seg]; for (const c of children(seg, dom)) out.push(...downstream(c, dom)); return out; }
function owner(seg, dom){ /* which main artery a segment's blood comes from */
  if (["lm"].includes(seg)) return "lm";
  if (["ladProx", "ladMid", "ladDist", "d1"].includes(seg)) return "lad";
  if (["lcx", "om"].includes(seg)) return "lcx";
  if (["rcaProx", "rcaDist"].includes(seg)) return "rca";
  if (seg === "pda") return dom === "left" ? "lcx" : "rca";
  if (seg === "pl") return dom === "right" ? "rca" : "lcx";
  return "lad";
}
function territoryOwner(n, dom){ for (const [seg, list] of Object.entries(OWN)) if (list.includes(n)) return owner(seg, dom); return "lad"; }
function segOwner(n, dom){ if (n === 12) return "lcx"; return territoryOwner(n, dom); }

const LEADS = {
  I:   { p: .08, q: -.04, r: .55, s: -.08, t: .18 },  II:  { p: .14, q: -.05, r: 1.0, s: -.15, t: .28 },
  III: { p: .06, q: -.03, r: .45, s: -.12, t: .10 },  aVR: { p: -.1, q: 0, r: .08, s: -.65, t: -.22 },
  aVL: { p: .03, q: -.04, r: .32, s: -.12, t: .06 },  aVF: { p: .10, q: -.04, r: .72, s: -.13, t: .19 },
  V1:  { p: .07, q: 0, r: .18, s: -.85, t: -.04 },    V2:  { p: .07, q: 0, r: .35, s: -1.15, t: .32 },
  V3:  { p: .07, q: 0, r: .7, s: -.75, t: .38 },      V4:  { p: .07, q: -.03, r: 1.25, s: -.35, t: .36 },
  V5:  { p: .07, q: -.07, r: 1.15, s: -.18, t: .28 }, V6:  { p: .07, q: -.07, r: .85, s: -.08, t: .22 }
};
const LATERAL = new Set(["I", "aVL", "V5", "V6"]), RIGHTP = new Set(["V1", "V2", "V3"]);

const PRESET = { sleep: { c: .95, a: 1.03, p: 1.0 }, rest: { c: 1, a: 1, p: 1 }, meal: { c: 1.02, a: .96, p: 1.0 }, exercise: { c: 2.7, a: .41, p: 2.0 } };
const RHYTHM_IDS = ["sinus", "avb1", "wenck", "mobitz2", "avb3", "rbbb", "lbbb", "afib", "saArrest"];
const DT = 0.00025, REC_DT = 0.002, REC_N = 4096;
const ART = {
  young:    { comp: 1,   ptt: .13, dT: .32, k: .42, tau: .04,  tone: 1 },
  older:    { comp: .7,  ptt: .1,  dT: .27, k: .55, tau: .05,  tone: .8 },
  athero:   { comp: .45, ptt: .07, dT: .215, k: .45, tau: .05,  tone: .5 },
  stenosis: { comp: .45, ptt: .2,  dT: .19, k: .3,  tau: .12,  tone: .22 },
  cold:     { comp: 1,   ptt: .15, dT: .29, k: .58, tau: .045, tone: .18 },
  warm:     { comp: 1,   ptt: .14, dT: .32, k: .25, tau: .03,  tone: 2.2 }
};
const ART_IDS = Object.keys(ART);

const R_MIN = .25;
const CA0 = 1.6, CA_K = 24, CA_LO = .3, CA_HI = 1.8;
const STEN_LOSS = { lm: 10, d1: .5, om: .5, pda: .5 };
function maxFlow(sten, pn, k = 1){
  if (sten >= 100) return 0;
  const a = (1 - sten / 100) ** 2, f = k * .0002 * (1 / (a * a) - 1), q = k * .0002 * (1 / a - 1) ** 2, b = R_MIN + f;
  return q < 1e-9 ? pn / b : (-b + Math.sqrt(b * b + 4 * q * pn)) / (2 * q);
}
const flowShare = (seg, dom) => seg === "lm" ? .9 : owner(seg, dom) === "rca" ? .85 : .55;
const VALVE_IDS = ["as", "ar", "ms", "mr"];
function valveParams(v, s){
  return { aoA: v === "as" ? 3.5 * Math.pow(.6 / 3.5, s) : 0, mvA: v === "ms" ? 5 * Math.pow(.7 / 5, s) : 0, mrE: v === "mr" ? .5 * s : 0, arE: v === "ar" ? .4 * s : 0,
    kd: v === "as" ? 1 + 1.1 * s * s : 1, emax: v === "as" ? 1 + .3 * s : 1, vd: v === "ar" ? 75 * s : v === "mr" ? 55 * s : 0, la: v === "mr" ? 1 - .5 * s : v === "ms" ? 1 - .4 * s : 1 };
}
function orifice(dp, R, A){ if (dp <= 0) return 0; const k = 1 / (2500 * A * A); return (-R + Math.sqrt(R * R + 4 * k * dp)) / (2 * k); }
function valveGrade(v, s){
  const p = valveParams(v, s);
  if (v === "as") return p.aoA < 1 ? "severe" : p.aoA <= 1.5 ? "moderate" : "mild";
  if (v === "ms") return p.mvA <= 1.5 ? "severe" : "mild";
  if (v === "mr") return p.mrE >= .4 ? "severe" : p.mrE >= .2 ? "moderate" : "mild";
  if (v === "ar") return p.arE >= .3 ? "severe" : p.arE >= .1 ? "moderate" : "mild";
  return "";
}
const makeHeart = () => {
  const S = {
    t: 0, Vlv: 125, Vla: 60, Pa: 85, Plv: 5, Pla: 8, Qmv: 0, Qav: 0, el: 0, lca: 0, rca: 0,
    rhythm: "sinus", tone: 0, user: { p: 1, a: 1, c: 1 }, dom: "right", occl: null, sten: 100, art: "young",
    hr: 68, mech: { ...PRESET.rest },
    P: [], V: [], pend: [], nextP: 0.3, wk: 0, m2: 0, lastV: -1, tvPrev: -1, nextAF: 0.4,
    phase: 3, aopen: 0, mopen: 1,
    valve: "none", vsev: .7, vp: valveParams("none", 0), ppvX: 0, coRef: 0, a2ref: .3, a2d: .3,
    snd: [], qmvPk: 0, mur: 0, murV: 0, Qmr: 0, Qar: 0, br: .5
  };
  const rec = { i: 0, n: 0, t: new Float64Array(REC_N), plv: new Float32Array(REC_N), pao: new Float32Array(REC_N), pla: new Float32Array(REC_N),
    vlv: new Float32Array(REC_N), qav: new Float32Array(REC_N), lca: new Float32Array(REC_N), rca: new Float32Array(REC_N), ph: new Uint8Array(REC_N), el: new Float32Array(REC_N), mur: new Float32Array(REC_N) };
  let recAcc = 0;
  const cyc = { minV: 1e9, maxPa: 0, minPa: 1e9, fwd: 0, rvol: 0, gs: 0, gt: 0, gp: 0 };
  const beat = { hr: 68, sv: 70, edv: 125, esv: 55, ef: 60, sbp: 120, dbp: 76, co: 4.8, n: 0, fco: 4.8, rvol: 0, rf: 0, mg: 0, pg: 0 };
  const lungVol = () => S.br < .4 ? (1 - Math.cos(Math.PI * S.br / .4)) / 2 : (1 + Math.cos(Math.PI * (S.br - .4) / .6)) / 2;
  const snd = (t, k, a) => { if (a > .02) S.snd.push({ t, k, a: Math.min(1.4, a) }); };

  const sd = { demand: 1, supply: 4, healthy: 4, ratio: 4, ffr: 1, level: 0 };
  let iL = 0;
  const transmural = () => !!S.occl && S.sten >= 100;
  function updateSupply(dt){
    const b = beat, sten = S.occl ? S.sten : 0;
    sd.demand = b.hr * b.sbp / (68 * 118) * Math.pow(S.mech.c * S.user.c * (1 + .25 * Math.max(0, S.tone)), .2);
    const pn = (b.sbp + 2 * b.dbp) / 3 / 90, left = !S.occl || owner(S.occl, S.dom) !== "rca";
    const dia = left ? Math.sqrt(clamp(.75 - .0019 * b.hr, .3, .72) / .62) : 1, q = maxFlow(sten, pn, STEN_LOSS[S.occl] || 1);
    sd.healthy = maxFlow(0, pn) * dia;
    sd.supply = Math.max(.12, q * dia);                 /* collaterals bring a little even past a complete block */
    sd.ffr = sten >= 100 ? 0 : q * R_MIN / pn;          /* pressure beyond the narrowing ÷ aortic pressure, at full dilation */
    sd.ratio = sd.supply / Math.max(.1, sd.demand);
    const target = sten >= 100 ? 1 : sten > 0 ? clamp((1 - sd.ratio) / .45) : 0;
    iL += (target - iL) * (1 - Math.exp(-dt / 2.5));     /* ischaemia builds and fades over a few seconds */
    sd.level = sten >= 100 ? 1 : iL;
  }
  function affected(){ return S.occl && S.sten > 0 && (transmural() || iL > .03) ? new Set(downstream(S.occl, S.dom)) : new Set(); }
  function affectedSegs(){ const a = affected(), out = new Set(); a.forEach(s => (OWN[s] || []).forEach(n => out.add(n))); return out; }
  function effects(){
    const a = affected(), segs = affectedSegs(), tr = transmural(), L = tr ? 1 : iL;
    return { sa: tr && a.has(S.saSource) ? .82 : 1, pr: tr && a.has(S.avSource) ? .08 : 0, emax: 1 - .85 * segs.size / 17 * (tr ? 1 : .6 * L), rv: tr && a.has("rcaProx") ? .88 : 1, level: L, transmural: tr };
  }
  function sinusRate(){
    const base = O.vitals().hr * (S.tone >= 0 ? 1 + .55 * S.tone : 1 + .42 * S.tone);
    return clamp(base * effects().sa, 30, 200);
  }
  function qrsKind(){ return S.rhythm === "rbbb" ? "rbbb" : S.rhythm === "lbbb" ? "lbbb" : "n"; }
  function pushV(t, junctional){
    S.pend.push({ t, kind: qrsKind(), junc: !!junctional });
  }
  function electrical(){
    const t = S.t, r = S.rhythm, fx = effects();
    if (r === "afib"){
      if (t >= S.nextAF){
        const mean = 60 / clamp(O.vitals().hr * 1.25 * (1 + .4 * S.tone), 50, 190);
        pushV(t + .02); S.nextAF = t + mean * (.55 + .9 * rand());
      }
    } else if (r !== "saArrest" && t >= S.nextP){
      const tp = S.nextP; S.nextP = tp + 60 / sinusRate();
      const hr = sinusRate(), basePR = clamp(.165 - .0005 * (hr - 70), .12, .2) + fx.pr;
      let pr = basePR, conducted = true;
      if (r === "avb1") pr = .28 + fx.pr;
      else if (r === "wenck"){ const k = S.wk % 4; pr = [basePR, basePR + .1, basePR + .14][k] || 0; conducted = k < 3; S.wk++; }
      else if (r === "mobitz2"){ conducted = S.m2 % 3 !== 2; S.m2++; }
      else if (r === "avb3") conducted = false;
      S.P.push({ t: tp, cond: conducted, pr });
      const stiff = S.vp.kd + .8 * fx.level;
      snd(tp + .15, "S4", clamp((stiff - 1.3) / 1.1));
      if (conducted) pushV(tp + pr);
    }
    const escRate = r === "avb3" || r === "saArrest" ? 42 : 32;
    if (!S.pend.length && t - S.lastV > 60 / escRate) pushV(t, true);
    for (let i = 0; i < S.pend.length; i++){
      const v = S.pend[i]; if (v.t > t) continue;
      S.pend.splice(i--, 1);
      v.rr = S.lastV > 0 ? v.t - S.lastV : 60 / sinusRate();
      S.V.push(v); S.tvPrev = S.lastV; S.lastV = v.t;
      onBeat();
      snd(v.t + S.a2d + clamp(S.a2ref - S.a2d, -.04, .03) + .018 + .032 * lungVol() + (S.rhythm === "rbbb" ? .045 : 0), "P2", .6);
    }
    while (S.P.length && S.P[0].t < t - 9) S.P.shift();
    while (S.V.length && S.V[0].t < t - 9) S.V.shift();
  }
  function onBeat(){
    if (cyc.minV < 1e8 && cyc.maxPa > 0){
      const edv = S.Vlv, esv = cyc.minV, sv = Math.max(0, edv - esv), rr = S.lastV - S.tvPrev;
      const hr = rr > 0 && S.tvPrev > 0 ? 60 / rr : beat.hr, a = beat.n < 3 ? 1 : .35;
      beat.hr = lerp(beat.hr, hr, a); beat.sv = lerp(beat.sv, sv, a); beat.edv = lerp(beat.edv, edv, a); beat.esv = lerp(beat.esv, esv, a);
      beat.sbp = lerp(beat.sbp, cyc.maxPa, a); beat.dbp = lerp(beat.dbp, cyc.minPa, a);
      beat.ef = beat.edv > 0 ? 100 * beat.sv / beat.edv : 0; beat.co = beat.sv * beat.hr / 1000; beat.n++;
      beat.fco = lerp(beat.fco, Math.max(0, cyc.fwd) * beat.hr / 1000, a); beat.rvol = lerp(beat.rvol, cyc.rvol, a);
      beat.rf = beat.rvol > 0 ? 100 * beat.rvol / Math.max(1, S.valve === "ar" ? cyc.fwd + cyc.rvol : cyc.fwd + cyc.rvol) : 0;
      beat.mg = lerp(beat.mg, cyc.gt > 0 ? cyc.gs / cyc.gt : 0, a); beat.pg = lerp(beat.pg, cyc.gp, a);
    }
    cyc.minV = 1e9; cyc.maxPa = 0; cyc.minPa = 1e9; cyc.fwd = 0; cyc.rvol = 0; cyc.gs = 0; cyc.gt = 0; cyc.gp = 0;
  }
  function En(tn){ const a = Math.pow(tn / .7, 1.9), b = Math.pow(tn / 1.17, 21.9); return 1.55 * (a / (1 + a)) * (1 / (1 + b)); }
  function lastP(t){ for (let i = S.P.length - 1; i >= 0; i--) if (S.P[i].t <= t) return S.P[i]; return null; }
  function mechanics(dt){
    const t = S.t, fx = effects(), m = S.mech, u = S.user;
    const contract = m.c * u.c * (1 + .25 * Math.max(0, S.tone)) * fx.emax * (S.rhythm === "lbbb" ? .86 : 1);
    const vp = S.vp, Emax = 3.2 * contract * vp.emax, V0 = 10 + .5 * vp.vd, Vd0 = 10 + vp.vd;
    const tv = S.lastV + .03, rr = clamp(S.lastV - S.tvPrev, .3, 1.6), tmax = (.08 + .25 * rr) * (1 - .08 * Math.max(0, S.tone));
    const tl = t - tv, el = S.lastV > 0 && tl >= 0 && tl < 1.6 * tmax ? En(tl / tmax) : 0;
    const ped = .55 * vp.kd * (Math.exp(.025 * (S.Vlv - Vd0)) - 1);
    let Pact = el * Emax * (S.Vlv - V0); if (Pact > 220) Pact = 220 + 80 * Math.tanh((Pact - 220) / 80);
    const Plv = Pact + (1 - el) * ped;
    let ea = 0;
    if (S.rhythm !== "afib"){ const p = lastP(t); if (p){ const ta = t - p.t - .04; if (ta >= 0 && ta < .16) ea = Math.sin(Math.PI * ta / .16) ** 2; } }
    const Pla = (.15 + .25 * ea) * vp.la * (S.Vla - 20) + 2;
    const Ppv = Math.min(34, 10 * m.p * u.p * fx.rv + S.ppvX), R = 1.06 * m.a * u.a;
    const Qpv = (Ppv - Pla) / .03;
    const Qmv = vp.mvA ? orifice(Pla - Plv, .006, vp.mvA) : Math.max(0, (Pla - Plv) / .006);
    const Qav = vp.aoA ? orifice(Plv - S.Pa, .008, vp.aoA) : Math.max(0, (Plv - S.Pa) / .008);
    const Qmr = vp.mrE ? orifice(Plv - Pla, .02, vp.mrE) : 0, Qar = vp.arE && Qav <= 0 ? orifice(S.Pa - Plv, .02, vp.arE) : 0;
    S.Vla += (Qpv - Qmv + Qmr) * dt; S.Vlv += (Qmv - Qav - Qmr + Qar) * dt; S.Pa += (Qav - Qar - S.Pa / R) / (CA0 * ART[S.art].comp * Math.min(CA_HI, Math.max(CA_LO, Math.exp(-(S.Pa - 90) / CA_K)))) * dt;
    S.Vlv = Math.max(V0 + 1, S.Vlv);
    S.Plv = Plv; S.Pla = Pla; S.Qmv = Qmv; S.Qav = Qav; S.Qpv = Qpv; S.el = el; S.Emax = Emax; S.Qout = S.Pa / R; S.Qmr = Qmr; S.Qar = Qar; S.V0 = V0; S.Vd0 = Vd0;
    let mq = 0, mdp = 0;
    if (S.valve === "as"){ mq = Qav; mdp = Plv - S.Pa; } else if (S.valve === "mr"){ mq = Qmr; mdp = Plv - Pla; }
    else if (S.valve === "ar"){ mq = Qar; mdp = S.Pa - Plv; } else if (S.valve === "ms"){ mq = Qmv; mdp = Pla - Plv; }
    S.mur = mq > 0 && mdp > 0 ? Math.sqrt(mq * mdp) / 130 : 0; S.murV = mdp > 0 ? Math.sqrt(mdp / 4) : 0;
    if (mq > 0 && mdp > 0){ cyc.gs += mdp * dt; cyc.gt += dt; cyc.gp = Math.max(cyc.gp, mdp); }
    cyc.fwd += (Qav - Qar) * dt; cyc.rvol += (Qmr + Qar) * dt;
    S.qmvPk = Math.max(Qmv, S.qmvPk * (1 - dt / .08));
    S.lca = Math.max(0, S.Pa - .9 * el * Plv) / 95; S.rca = Math.max(0, S.Pa - .22 * el * Plv) / 95;
    if (S.occl && S.sten > 0){ const m = transmural() ? 0 : Math.min(1, sd.ratio), k = 1 - flowShare(S.occl, S.dom) * (1 - m); if (owner(S.occl, S.dom) === "rca") S.rca *= k; else S.lca *= k; }
    const ao = Qav > 0 ? 1 : 0, mo = Qmv > 0 ? 1 : 0, was = S.phase;
    if (ao) S.phase = 1; else if (mo) S.phase = 3; else if (S.phase === 1) S.phase = 2; else if (S.phase === 3 && el > .02) S.phase = 0;
    S.aopen = ao; S.mopen = mo;
    if (was !== S.phase) sounds(was, S.phase, contract);
    cyc.minV = Math.min(cyc.minV, S.Vlv); cyc.maxPa = Math.max(cyc.maxPa, S.Pa); cyc.minPa = Math.min(cyc.minPa, S.Pa);
  }
  function sounds(was, ph, contract){
    const t = S.t, v = S.valve, sev = S.vsev;
    if (ph === 0 && was === 3) snd(t, "S1", (.45 + .75 * Math.pow(clamp(S.qmvPk / 90), 1.5)) * Math.sqrt(clamp(contract, .3, 2.2)) * (v === "mr" ? 1 - .45 * sev : 1));
    if (ph === 2 && was === 1){
      S.a2d = t - S.lastV;
      snd(t + (S.rhythm === "lbbb" ? .05 : 0), "A2", clamp(S.Pa / 110, .3, 1.3) * (v === "as" ? 1 - .8 * sev * sev : v === "ar" ? 1 - .35 * sev : 1));
    }
    if (ph === 3 && (was === 2 || was === 0)){
      if (v === "ms") snd(t + .005, "OS", .4 + .3 * sev);
      else snd(t + .13, "S3", clamp((S.Pla - 15) / 9));
    }
  }
  function record(){
    const i = rec.i;
    rec.t[i] = S.t; rec.plv[i] = S.Plv; rec.pao[i] = S.Pa; rec.pla[i] = S.Pla; rec.vlv[i] = S.Vlv; rec.qav[i] = S.Qav; rec.lca[i] = S.lca; rec.rca[i] = S.rca; rec.ph[i] = S.phase; rec.el[i] = S.el; rec.mur[i] = S.mur;
    rec.i = (i + 1) % REC_N; rec.n = Math.min(REC_N, rec.n + 1);
  }
  function advance(dt){
    if (dt <= 0) return;
    const k = 1 - Math.exp(-dt / 1.2), tgt = PRESET[O.state().phase];
    for (const key of ["c", "a", "p"]) S.mech[key] = lerp(S.mech[key], tgt[key], k);
    S.vp = valveParams(S.valve, S.vsev);
    S.br = (S.br + dt * O.vitals().rr / 60) % 1;
    if (S.valve !== "none" && S.coRef > 0 && beat.n > 2) S.ppvX = clamp(S.ppvX + 12 * (S.coRef * .96 - beat.fco) / S.coRef * dt, 0, 24);
    else if (S.valve === "none") S.ppvX = 0;
    if (S.snd.length > 40) S.snd = S.snd.filter(e => e.t > S.t - 9);
    let n = Math.ceil(dt / DT); const h = dt / n;
    while (n--){
      electrical(); mechanics(h); S.t += h;
      recAcc += h; if (recAcc >= REC_DT){ recAcc -= REC_DT; record(); }
    }
    updateSupply(dt);
  }
  function qtFor(rr){ return clamp(.4 * Math.sqrt(clamp(rr, .3, 2)), .28, .46); }
  function stFor(name){
    const a = affected(); if (!a.size) return 0;
    let s = 0;
    if (transmural()) a.forEach(seg => { s += (ST_SIG[seg] || {})[name] || 0; });
    else {
      let face = 0, n = 0; a.forEach(seg => { const v = (ST_SIG[seg] || {})[name] || 0; if (v > 0) face += v; n += (OWN[seg] || []).length; });
      const size = Math.sqrt(Math.min(1, n / 8)) * (owner(S.occl, S.dom) === "lcx" ? .5 : 1);
      s = size * (name === "aVR" ? iL * (S.occl === "lm" || S.occl === "ladProx" ? .1 : .04)
        : -iL * (.5 * Math.min(.3, face) + (["V4", "V5", "V6"].includes(name) ? .1 : ["I", "II", "aVF"].includes(name) ? .04 : 0)));
    }
    return clamp(s, -.3, .38);
  }
  function ecg(name, t, st){
    const L = LEADS[name]; let v = 0;
    if (st === undefined) st = stFor(name);
    for (let i = S.P.length - 1; i >= 0; i--){
      const p = S.P[i], dtp = t - p.t; if (dtp < -.05) continue; if (dtp > .2) break;
      v += L.p * gauss(dtp, .045, .02);
    }
    if (S.rhythm === "afib") v += (name === "V1" ? .06 : name === "II" || name === "III" || name === "aVF" ? .035 : .015) * (Math.sin(t * 2 * Math.PI * 6.1) * .6 + Math.sin(t * 2 * Math.PI * 8.3 + 1.3) * .4);
    for (let i = S.V.length - 1; i >= 0; i--){
      const b = S.V[i], tt = t - b.t; if (tt < -.02) continue; if (tt > .7) break;
      const qt = qtFor(b.rr || .88);
      if (b.kind === "lbbb"){
        if (RIGHTP.has(name)) v += .1 * gauss(tt, .02, .008) - 1.3 * gauss(tt, .075, .03) + .15 * smooth(.13, .15, tt) * (1 - smooth(qt - .1, qt, tt)) + .3 * gauss(tt, qt - .1, .05);
        else if (LATERAL.has(name)) v += .8 * gauss(tt, .05, .02) + .85 * gauss(tt, .1, .022) - .1 * smooth(.14, .16, tt) * (1 - smooth(qt - .1, qt, tt)) - .25 * gauss(tt, qt - .1, .05);
        else v += L.q * gauss(tt, .02, .01) + L.r * .85 * gauss(tt, .06, .022) + L.s * gauss(tt, .11, .02) + L.t * .4 * gauss(tt, qt - .09, .05);
      } else {
        v += L.q * gauss(tt, .012, .007) + L.r * gauss(tt, .035, .01) + L.s * gauss(tt, .058, .009);
        let tAmp = L.t;
        if (b.kind === "rbbb"){
          if (name === "V1" || name === "V2") { v += .55 * gauss(tt, .1, .016); tAmp = -.15; }
          if (LATERAL.has(name)) v += -.28 * gauss(tt, .1, .02);
        }
        v += st * smooth(.06, .09, tt) * (1 - smooth(qt - .06, qt, tt));
        v += (tAmp + Math.max(0, st) * 1.1) * gauss(tt, qt - .09, .045);
      }
    }
    return v;
  }
  function apSA(t){
    if (S.rhythm === "saArrest") return -62 + 1.5 * Math.sin(t * 3);
    let f0 = null, f1 = S.nextP - .01;
    for (let i = S.P.length - 1; i >= 0; i--) if (S.P[i].t - .01 <= t){ f0 = S.P[i].t - .01; if (S.P[i + 1]) f1 = S.P[i + 1].t - .01; break; }
    if (S.rhythm === "afib") return -58 + 6 * Math.sin(t * 37) * Math.sin(t * 11.3);
    if (f0 == null) return -60;
    const tt = t - f0;
    if (tt < .05) return -40 + 50 * smooth(0, .05, tt);
    if (tt < .17) return 10 - 70 * smooth(.05, .17, tt);
    const span = Math.max(.05, f1 - (f0 + .17)), x = clamp((t - f0 - .17) / span);
    return -60 + 20 * Math.pow(x, 1.25);
  }
  function apV(t){
    let b = null; for (let i = S.V.length - 1; i >= 0; i--) if (S.V[i].t + .01 <= t){ b = S.V[i]; break; }
    if (!b) return -88;
    const tt = t - b.t - .01, qt = qtFor(b.rr || .88);
    if (tt < .004) return -88 + 113 * (tt / .004);
    if (tt < .02) return 25 - 22 * smooth(.004, .02, tt);
    if (tt < qt - .11) return 3 - 8 * (tt - .02) / Math.max(.05, qt - .13);
    if (tt < qt - .01) return -5 - 83 * smooth(qt - .11, qt - .01, tt);
    return -88;
  }
  return { S, rec, beat, advance, ecg, stFor, apSA, apV, sinusRate, affected, affectedSegs, effects, qtFor, transmural, supply: () => sd, lungVol,
    reset(){ S.wk = 0; S.m2 = 0; S.nextAF = S.t + .2; if (S.nextP < S.t) S.nextP = S.t + .1; } };
};
function trace(ctx, x0, w, t0, t1, fy, col, lw = 2, step = 1){
  ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineJoin = "round"; ctx.beginPath();
  /* The samples keep to fixed moments, at most 4 ms apart, and scroll with the curve. Taken at fixed pixels, they would
     hit the narrow R wave a little beside its top, by another amount in each frame, and the peaks would jump up and down. */
  const dt = Math.min(.004, step * (t1 - t0) / w), at = t => ctx.lineTo(x0 + (t - t0) / (t1 - t0) * w, fy(t));
  at(t0); for (let i = Math.ceil(t0 / dt + .01), n = Math.floor(t1 / dt - .01); i <= n; i++) at(i * dt); at(t1);
  ctx.stroke();
}
const GRID12 = [["I", "aVR", "V1", "V4"], ["II", "aVL", "V2", "V5"], ["III", "aVF", "V3", "V6"]];
return {heart:makeHeart(),GRID12,trace,downstream,owner,OCCL_LABEL};
}
