const $ = selector => document.querySelector(selector);
const clamp = (x,a=0,b=1) => Math.min(b,Math.max(a,x));
const lerp = (a,b,t) => a+(b-a)*t;
const NS = "http://www.w3.org/2000/svg";
function el(tag, attrs, parent) {
  const node=document.createElementNS(NS,tag);
  for (const key in attrs) node.setAttribute(key,attrs[key]);
  parent.appendChild(node);
  return node;
}
const O = {
  bindParts(svg) {
    svg.addEventListener("click", e => {
      const id=e.target.dataset.part;
      if (parts[id]) choosePart(id,true);
    });
  }
};

// From organs/lungs.html. Retain the deep dive's mechanics, chemoreflex,
// zone exchange and forced curve. Replay a settled cycle for phase inspection.
O.state=()=>({phase:$("#phase").value});
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const CONDITIONS = {
  healthy:   { C: .2,  R: 2,   Rex: 1,   D: 1,   tlc: 6,   frc: 2.4, rv: 1.2, ratio: .81, pef: 9.5, pif: 6,   vd: .15, V: [1, 1, 1],     Q: [1, 1, 1],      shunt: .01, drive: 0 },
  asthma:    { C: .17, R: 7,   Rex: 1.7, D: .95, tlc: 6.4, frc: 3.2, rv: 2.2, ratio: .55, pef: 4.5, pif: 4.5, vd: .18, V: [1.15, 1, .55], Q: [1, 1, 1],      shunt: .03, drive: 3 },
  copd:      { C: .36, R: 6,   Rex: 2,   D: .45, tlc: 7.4, frc: 4.0, rv: 3.6, ratio: .45, pef: 3.2, pif: 4,   vd: .25, V: [1.3, 1, .6],  Q: [.5, .9, 1],    shunt: .03, drive: 2 },
  fibrosis:  { C: .08, R: 1.8, Rex: 1,   D: .3,  tlc: 3.8, frc: 1.7, rv: 1.0, ratio: .88, pef: 7,   pif: 5,   vd: .17, V: [1, 1, .9],    Q: [1, 1, 1],      shunt: .04, drive: 3 },
  pneumonia: { C: .15, R: 2.4, Rex: 1,   D: .9,  tlc: 5.4, frc: 2.2, rv: 1.2, ratio: .8,  pef: 8.5, pif: 5.5, vd: .15, V: [1, 1, .15],   Q: [1, 1, .8],     shunt: .06, drive: 4 },
  pe:        { C: .19, R: 2.1, Rex: 1,   D: .9,  tlc: 6,   frc: 2.4, rv: 1.2, ratio: .8,  pef: 9,   pif: 6,   vd: .3,  V: [1, 1, 1],     Q: [2.2, .2, 1.25], shunt: .05, drive: 5 }
};
const ZONES = [{ name: "Top (apex)", V: .22, Q: .07 }, { name: "Middle", V: .33, Q: .35 }, { name: "Bottom (base)", V: .45, Q: .58 }];
/* the body in each part of the day: O₂ use (mL/min), respiratory quotient,
   cardiac output (L/min: heart rate × stroke volume of the phase vitals), breathing rate, core temperature */
const BODY = { sleep: { vo2: 215, rq: .82, co: 3.9, f: 11.5, temp: 36.5 }, rest: { vo2: 265, rq: .82, co: 4.7, f: 14, temp: 36.9 },
  meal: { vo2: 290, rq: .9, co: 5.1, f: 14, temp: 37 }, exercise: { vo2: 2000, rq: .95, co: 16, f: 26, temp: 37.9 } };

/* haemoglobin: Hill curve with a shifting P50 */
const HB = 150, N_HILL = 2.7;
const sat = (P, p50) => { P = Math.max(0, P); const a = Math.pow(P, N_HILL); return a / (a + Math.pow(p50, N_HILL)); };
const invSat = (S, p50) => p50 * Math.pow(clamp(S, 1e-4, .9999) / (1 - clamp(S, 1e-4, .9999)), 1 / N_HILL);
const content = (P, p50) => 1.34 * HB * sat(P, p50) + .03 * P;   /* mL O₂ per L of blood */

/* =========================================================================
   LUNG: control → mechanics → gas exchange
   ========================================================================= */
/* a factory: the page runs the lungs you change, and an untouched healthy pair as the reference */
const makeLung = () => {
  const S = {
    t: 0, cond: "healthy", user: { C: 1, R: 1 }, alt: 0, co2: false,
    temp: 37, bpg: 5, fetal: false, tempTouched: false, hco3m: 24, hco3: 24,
    PACO2: 40, PAO2: 100, VE: 7, PaO2: 95, PaCO2: 40, SaO2: .97, PvO2: 40, SvO2: .75, pH: 7.4, p50: 26.8, Aa: 6, diff: 0, vqParts: null,
    /* mechanics */
    V: 0, flow: 0, tb: 0, T: 4.3, Ti: 1.7, A: 4, VTt: .5, f: 14, vmax: 0, vmin: 0, vtLast: .5, Pmus: 0, Ppl: -5, Palv: 0, airS: 0,
    man: null /* spirometry manoeuvre */
  };
  const cond = () => CONDITIONS[S.cond];
  const body = () => BODY[O.state().phase];
  const PB = () => 760 * Math.exp(-S.alt / 7990);
  const PIO2 = () => .2093 * (PB() - 47);
  const PICO2 = () => S.co2 ? .05 * (PB() - 47) : 0;
  const vco2 = () => body().vo2 * body().rq;
  const VEphase = () => ({ sleep: 6.2, rest: 7, meal: 7.6, exercise: 48 })[O.state().phase];
  /* dead space per breath, L: the condition's (anatomical ~0.15 L) plus ~0.15 L more in the run,
     as bigger breaths reach more poorly perfused units; VD/VT still falls, from ~0.3 to ~0.16 */
  const vdNow = () => cond().vd + (O.state().phase === "exercise" ? .15 : 0);

  /* --- control: what ventilation the brainstem asks for (L/min) --- */
  function hypoxia(){ return clamp(14 / Math.max(1, S.PaO2 - 25) - .19, 0, 3); }
  /* the PaCO₂ the chemoreflex defends: ~40 awake, a few mmHg higher in sleep (the
     wakefulness drive is gone) and with the chronic CO₂ retention of severe COPD.
     A metabolic acid or base load moves it too, because the chemoreceptors sense H⁺, not CO₂
     itself: with less bicarbonate the same PaCO₂ means more acid, so breathing rises until
     the set point falls by ~1.4 mmHg per mmol/L of bicarbonate lost, so that PaCO₂ settles near
     Winters’ formula (expected
     PaCO₂ = 1.5·HCO₃⁻ + 8 ± 2, gives ~20 mmHg at a bicarbonate of 8), and with extra
     bicarbonate it rises by ~0.7 mmHg per mmol/L. Compensation never fully restores pH. */
  const metShift = () => S.hco3m < 24 ? -1.4 * (24 - S.hco3m) : .7 * (S.hco3m - 24);
  const setPoint = () => Math.max(12, 40 + (O.state().phase === "sleep" ? 4 : 0) + (S.cond === "copd" ? 7 : 0) + metShift());
  function command(){
    const ph = O.state().phase, G = 2 * (ph === "sleep" ? .6 : 1) * (S.cond === "copd" ? .6 : 1), hyp = hypoxia();
    /* above the set point, CO₂ drives breathing (~2 L/min per mmHg, steeper when hypoxic); below
       it, the brake is weak (a 'dog-leg'), so hypoxia can make you hyperventilate, as at altitude */
    const e = S.PaCO2 - setPoint();
    const ve = 28 * vco2() / 1000 * (ph === "exercise" ? .9 : 1) + (e > 0 ? G * (1 + hyp) : .15 * G) * e + 8 * hyp + cond().drive;
    return Math.max(0, ve);
  }
  function control(dt){
    const target = command();
    S.VE += (target - S.VE) * clamp(dt / 8);
  }
  /* --- gas stores: CO₂ slow (20 L), O₂ fast (6 L) --- */
  function gases(dt){
    const VA = Math.max(0, S.VE - S.f * vdNow()) / 60;   /* L/s */
    S.PACO2 += (.863 * vco2() / 60 + VA * PICO2() - VA * S.PACO2) / 20 * dt;
    S.PAO2 += (VA * (PIO2() - S.PAO2) - .863 * body().vo2 / 60) / 6 * dt;
    S.PAO2 = clamp(S.PAO2, 8, PIO2()); S.PACO2 = clamp(S.PACO2, 5, 120);
    S.PaCO2 = S.PACO2 + (S.cond === "pe" ? 2 : 0) + (S.cond === "copd" ? 3 : 0);
    S.PaO2 = Math.max(15, S.PAO2 - S.Aa - S.diff);
    S.SaO2 = sat(S.PaO2, S.p50);
  }
  /* --- V/Q and diffusion: an A–a gradient from three zones and a shunt --- */
  function exchange(){
    const ph = O.state().phase, c = cond();
    /* bicarbonate, mmol/L: a little lactate near the ventilatory threshold; at altitude the kidneys
       shed bicarbonate (~0.45 per mmHg of hypocapnia, as after days there), and in COPD they keep it
       (~0.35 per mmHg of chronic hypercapnia), so pH stays near normal */
    const hco3 = S.hco3m - (ph === "exercise" ? 1.5 : 0) - (S.alt > 0 ? .45 * Math.max(0, 40 - S.PaCO2) : 0)
      + (S.cond === "copd" ? .35 * Math.max(0, S.PaCO2 - 40) : 0);
    S.hco3 = Math.max(2, hco3);
    S.pH = 6.1 + Math.log10(S.hco3 / (.03 * S.PaCO2));
    if (!S.tempTouched) S.temp = body().temp;
    S.p50 = 26.8 * Math.pow(10, .48 * (7.4 - S.pH)) * Math.exp(.024 * (S.temp - 37)) * Math.pow(S.bpg / 5, .3) * (S.fetal ? .71 : 1);
    const VA = Math.max(1, S.VE - S.f * vdNow()), Q = body().co, vo2 = body().vo2, pio2 = PIO2();
    /* ventilation and blood flow per zone (totals preserved) */
    const vw = ZONES.map((z, i) => z.V * c.V[i]), qw = ZONES.map((z, i) => z.Q * c.Q[i]);
    const vs = vw.reduce((a, b) => a + b), qs = qw.reduce((a, b) => a + b);
    const Qlung = Q * (1 - c.shunt);
    const zones = ZONES.map((z, i) => ({ VA: VA * vw[i] / vs, Q: Qlung * qw[i] / qs }));
    let Ca = content(95, S.p50), Cv = 0, Pv = 40;
    for (let it = 0; it < 5; it++){
      Cv = Ca - vo2 / Q; Pv = invSat((Cv - .03 * 40) / (1.34 * HB), S.p50);
      let sum = Q * c.shunt * Cv;
      for (const z of zones){
        let lo = Pv, hi = pio2;
        for (let k = 0; k < 32; k++){ const m = (lo + hi) / 2, f = z.VA * (pio2 - m) / .863 - z.Q * (content(m, S.p50) - Cv); if (f > 0) lo = m; else hi = m; }
        z.P = (lo + hi) / 2; z.C = content(z.P, S.p50); sum += z.Q * z.C;
      }
      Ca = sum / Q;
    }
    const PaVQ = invSat((Ca - .03 * 90) / (1.34 * HB), S.p50), ideal = pio2 - .863 * vo2 / VA;
    S.Aa = clamp(ideal - PaVQ, 3, 90);
    /* diffusion: equilibration time constant vs capillary transit time */
    const tau = .08 / c.D * (1 + Math.max(0, 80 - S.PAO2) / 50), transit = .75 * Math.pow(4.7 / Q, .85);
    S.tau = tau; S.transit = transit; S.Pv = Pv;
    S.diff = Math.max(0, (S.PAO2 - S.Aa - Pv)) * Math.exp(-transit / tau);
    S.PvO2 = Pv; S.SvO2 = sat(Pv, S.p50);
    S.zones = zones.map((z, i) => ({ ...z, vq: z.VA / Math.max(.01, z.Q), name: ZONES[i].name }));
    S.shuntQ = Q * c.shunt;
  }
  /* --- mechanics: muscle pressure inflates compliance C through resistance R --- */
  function newBreath(){
    const vt = S.vmax - S.vmin;
    if (vt > .02 && !S.man) S.A *= clamp(S.VTt / vt, .6, 1.6);
    S.vtLast = vt; S.vmax = S.V; S.vmin = S.V;
    const ph = O.state().phase, f0 = body().f;
    const ve = Math.max(.5, S.VE);
    S.f = f0 * clamp(Math.pow(ve / VEphase(), .35), .5, 2.4) * (S.cond === "fibrosis" ? 1.4 : 1);
    S.VTt = ve / S.f; S.T = 60 / S.f; S.Ti = S.T * (S.f > 25 ? .45 : .4); S.tb = 0;
  }
  function mechanics(dt){
    const c = cond(), C = c.C * S.user.C, R = c.R * S.user.R;
    if (S.man){ manoeuvre(dt); return; }
    S.tb += dt;
    if (S.tb >= S.T) newBreath();
    const tb = S.tb, active = S.VE > 35;
    S.Pmus = tb < S.Ti ? S.A * Math.sin(Math.PI / 2 * tb / S.Ti) : S.A * Math.exp(-(tb - S.Ti) / .28) - (active ? S.A * .35 * Math.sin(Math.PI * (tb - S.Ti) / (S.T - S.Ti)) : 0);
    let fl = (S.Pmus - S.V / C) / R;
    if (fl < 0) fl = (S.Pmus - S.V / C) / (R * c.Rex);
    S.flow = fl; S.V += fl * dt;
    S.vmax = Math.max(S.vmax, S.V); S.vmin = Math.min(S.vmin, S.V);
    S.Palv = -fl * (fl < 0 ? R * c.Rex : R);
    S.Ppl = S.Palv - (5 * Math.sqrt(.2 / C) + S.V / C);
    S.airS += fl * dt;
  }
  /* spirometry: full breath in to TLC, blow out hard to RV, back to FRC */
  let FORCED = null;
  function forcedCurve(c){
    const fvc = c.tlc - c.rv;
    const shape = (v, k) => (1 - Math.exp(-v / (.03 * fvc + .03))) * Math.pow(1 - v / fvc, k);
    const run = k => { let v = 0, t = 0; const pts = [[0, 0, 0]]; let fev1 = null, mx = 0;
      for (let j = 1; j < 200; j++) mx = Math.max(mx, shape(fvc * j / 200, k));
      while (v < fvc - 1e-3 && t < 15){ const fl = Math.max(.06, c.pef / mx * shape(v, k)); const dv = Math.min(.004, fvc - v); t += dv / fl; v += dv; pts.push([v, fl, t]); if (fev1 == null && t >= 1) fev1 = v; }
      return { pts, fev1: fev1 ?? fvc, t };
    };
    let lo = .2, hi = 4, best = run(1);
    for (let i = 0; i < 26; i++){ const m = (lo + hi) / 2, r = run(m); best = r; if (r.fev1 / fvc > c.ratio) lo = m; else hi = m; }
    best.fvc = fvc; best.pef = Math.max(...best.pts.map(p => p[1]));
    return best;
  }
  function manoeuvre(dt){
    const c = cond(), m = S.man; m.t += dt;
    const frc = c.frc, tlc = c.tlc - frc, rv = c.rv - frc;  /* relative to FRC */
    let V = S.V, fl = 0;
    if (m.stage === 0){ const k = clamp(m.t / 2.4); V = lerp(m.v0, tlc, smooth(0, 1, k)); if (k >= 1){ m.stage = 1; m.t = 0; } }
    else if (m.stage === 1){ V = tlc; if (m.t > .6){ m.stage = 2; m.t = 0; m.fl = 0; } }
    else if (m.stage === 2){
      const P = FORCED.pts; let j = P.findIndex(p => p[2] >= m.t); if (j < 1) j = j < 0 ? P.length - 1 : 1;
      const a = P[j - 1], b = P[j], k = clamp((m.t - a[2]) / Math.max(1e-6, b[2] - a[2]));
      V = tlc - lerp(a[0], b[0], k); m.fl = -lerp(a[1], b[1], k);
      if (m.t > FORCED.t + .2){ m.stage = 3; m.t = 0; }
    }
    else { const k = clamp(m.t / 2.5); V = lerp(rv, 0, smooth(0, 1, k)); if (k >= 1){ S.man = null; S.vmax = S.vmin = 0; S.tb = S.T;  } }
    fl = m.stage === 2 ? m.fl : (V - S.V) / dt; S.flow = fl; S.V = V;
    const C = c.C * S.user.C, R = c.R * S.user.R;
    S.Palv = -fl * R * (fl < 0 ? c.Rex : 1) * (m.stage === 2 ? .25 : 1); S.Ppl = S.Palv - (5 * Math.sqrt(.2 / C) + S.V / C) + (m.stage === 2 ? 40 : 0);
    S.airS += fl * dt;
  }
  function setCond(id){
    S.cond = id; FORCED = curves[id] ??= forcedCurve(CONDITIONS[id]); exchange();
    /* a first guess of the muscle effort the new lungs need */
    const c = CONDITIONS[id]; S.A = 1.1 * S.VTt / c.C + .6 * c.R * S.VTt / S.Ti;
  }
  /* settle the gases to a steady state for the current conditions */
  function settle(){
    /* step until steady: the CO₂ store's time constant can outlast 200 s, so a fixed count stopped short */
    for (let i = 0; i < 1600; i++){
      const o = S.PAO2, c = S.PACO2; control(.5); gases(.5); exchange();
      if (i >= 400 && Math.abs(S.PAO2 - o) < 1e-4 && Math.abs(S.PACO2 - c) < 1e-4) break;
    }
  }
  return {S,cond,settle,setCond,newBreath,mechanics,forced:()=>FORCED};
};
