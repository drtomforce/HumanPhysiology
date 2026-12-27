// One swallow, copied line for line from organs/throat.html. lab/tests/throat.mjs compares the two.
/* copy */
const DEFAULTS = { age: 30, bmi: 23, alcohol: false,
  stroke: false, thick: false, choke: false, oes: "none", ppi: false,
  fold: "none", gas: "air",
  pos: "mixed", tonsils: false, cpap: 0, mad: false };
const P = { ...DEFAULTS };
const BOLUS = {
  w5: { oral: 1.0, travel: .3, flow: 1, vol: 5, lvcX: 0, uesX: 0 },
  w20: { oral: 1.1, travel: .22, flow: 1.4, vol: 20, lvcX: .15, uesX: .15 },
  thick: { oral: 1.3, travel: .8, flow: .25, vol: 10, lvcX: .05, uesX: .05 },
  solid: { oral: 1.4, travel: 1.2, flow: .1, vol: 10, lvcX: .05, uesX: .1 }
};
const OES = {
  none: { les: 20, relax: .78, amp: 110, v: 3.6, peri: true },
  gord: { les: 6, relax: .5, amp: 85, v: 3.6, peri: true, hernia: 3 },
  achalasia: { les: 38, relax: .1, amp: 0, v: 0, peri: false, press: 32 },
  poem: { les: 8, relax: .6, amp: 0, v: 0, peri: false, press: 6 },
  spasm: { les: 22, relax: .75, amp: 150, v: 14, peri: true },
  weak: { les: 12, relax: .7, amp: 42, v: 3.4, peri: true }
};
const XS = Array.from({ length: 77 }, (_, i) => i * .5);           /* 0–38 cm */
const TS = Array.from({ length: 271 }, (_, i) => -1.5 + i * .05);  /* −1.5–12 s */
const gauss = (x, s) => Math.exp(-x * x / (2 * s * s));
const ramp = (t, a, b, r = .08) => clamp((t - a) / r) * clamp((b - t) / r);
function swallow(p, bolusId){
  const B = BOLUS[bolusId] || BOLUS.w5, E = OES[p.oes] || OES.none, old = Math.max(0, p.age - 50);
  /* the reflex: older people wait a little longer; a stroke slows it by about a second */
  const delay = .1 + .006 * old + (p.stroke ? 1.0 : 0);
  const strength = clamp((1 - .004 * Math.max(0, p.age - 60)) * (p.stroke ? .5 : 1), .2, 1);
  const tLvc = .15 + .002 * old + (p.stroke ? .25 : 0) + (p.alcohol ? .05 : 0);
  const lvcDur = .6 + B.lvcX - (p.stroke ? .15 : 0);
  const uesDur = .55 + B.uesX - .002 * old - (p.stroke ? .12 : 0);
  const uesNadir = 2 + .08 * old + (p.stroke ? 9 : 0);
  const uesOpen = clamp(1 - uesNadir / 25);
  const tU0 = .1, tU1 = tU0 + uesDur, uesRest = 70 - .3 * old;
  /* the bolus head at the laryngeal inlet: a slow one still gets there soon after the UES opens (and not
     before the airway has shut), so that it is through before the UES closes */
  const tInlet = Math.min(-delay + B.travel, Math.max(tU0 + .15, tLvc));
  const gap = tLvc - tInlet;                               /* > 0: the airway is still open when it gets there */
  const apnoeaFrom = -.1, apnoeaTo = .65 + B.lvcX + (p.stroke ? .3 : 0) + (B.vol >= 20 ? .05 : 0);
  /* what goes the wrong way: before the airway closes (flow × the open time), what is left in the
     throat afterwards (a weak squeeze, a tight UES), and past folds that don't close (a paralysed fold) */
  const residue = clamp((1 - strength) * .6 + (1 - uesOpen) * .4 + (p.oes === "achalasia" ? .05 : 0));
  const foldLeak = p.fold === "palsy" ? .4 : 0;
  const thinOrThick = p.thick && (bolusId === "w5" || bolusId === "w20") ? .25 : 1;
  const flow = B.flow * thinOrThick;
  const entry = flow * Math.max(0, gap) + residue * .8 * flow + foldLeak * flow;
  const sensate = !p.stroke;                                /* silent aspiration after a stroke */
  let pas;
  if (p.choke) pas = 8;
  else if (entry < .05) pas = 1;
  else if (entry < .35) pas = sensate ? 2 : 3;
  else if (entry < .6) pas = sensate ? 4 : 5;
  else pas = sensate ? 6 : 8;
  /* the oesophagus: an amplitude dip at the transition zone; the distal wave slows into the ampulla */
  const ampScale = (p.alcohol ? .9 : 1) * (1 - .002 * old);
  const lesP = E.les * (p.alcohol ? .7 : 1) * (1 - .003 * old);
  const gastric = 5 + .35 * Math.max(0, p.bmi - 23);
  const tB0 = tU1 + .3;
  const arrive = x => {
    if (!E.peri) return null;
    if (x <= 14) return tB0 + (x - 9) / 3;
    const v = E.v, base = tB0 + 5 / 3;
    if (x <= 28) return base + (x - 14) / v;
    return base + 14 / v + (x - 28) / Math.min(v, 1.4);
  };
  const ampAt = x => {
    if (!E.peri) return 0;
    if (x < 9) return 0;
    const tz = 1 - .85 * gauss(x - 13, 1.3);
    const prox = x < 13 ? 70 : E.amp * ampScale;
    return prox * tz;
  };
  const tLesArr = E.peri ? arrive(31) : 8.5;
  const breath = t => Math.sin(2 * Math.PI * t / 4.3);       /* respiration, ~14 a minute */
  const grid = XS.map(x => TS.map(t => {
    let pr;
    if (x < 6){                                            /* pharynx: the stripping wave */
      pr = -1 + 160 * strength * gauss(t - (.25 + .05 * x), .09) * (x < 1 ? .9 : 1);
      if (x < 2) pr += 30 * ramp(t, 0, .6);                 /* the soft palate sealing the nose */
    } else if (x < 9){                                      /* the UES */
      const prof = gauss(x - 7.5, .9);
      let base = uesRest * prof;
      if (t >= tU0 && t <= tU1) base = uesNadir + (base - uesNadir) * (1 - ramp(t, tU0, tU1, .06));
      base += 150 * strength * prof * gauss(t - (tU1 + .25), .15);
      pr = base;
    } else if (x < 30.5){                                   /* the oesophageal body */
      pr = -3 + 2 * breath(t);
      if (E.peri){ const a = arrive(x); pr += ampAt(x) * gauss(t - a, x > 14 ? .9 : .6); if (t > tU0 && t < a) pr += 4 * clamp((t - tU0) / .5); }
      else if (E.press && t > tU1 && t < 9.5) pr += E.press * clamp((t - tU1) / .8) * clamp((9.5 - t) / 1.2) * (x > 11 ? 1 : .5);
    } else if (x < 36){                                     /* the oesophagogastric junction: LES and crural diaphragm */
      const hern = E.hernia || 0, lc = 33 - hern / 2, cr = 33 + hern / 2;
      const crural = 14 * gauss(x - cr, .9) * (.5 + .5 * breath(t));
      const relaxOn = t > .4 && t < tLesArr + .4;
      const k = relaxOn ? 1 - E.relax * clamp((t - .4) / .6) * clamp((tLesArr + .4 - t) / .5) : 1;
      let les = lesP * gauss(x - lc, 1.1) * k + crural;
      if (E.peri) les += (ampAt(29) * .9 + 25) * gauss(x - lc, 1.2) * gauss(t - (tLesArr + 1.6), .9);
      if (E.press && t > tU1 && t < 9.5) les = Math.max(les, E.press * clamp((t - tU1) / .8) * clamp((9.5 - t) / 1.2) * gauss(x - lc, 2));
      pr = gastric * clamp((x - lc) / 2.5) + les;
    } else pr = gastric + 2 * breath(t);
    return pr;
  }));
  /* the Chicago metrics, from the map as a clinician's software would read it */
  const iT = t => Math.round((t - TS[0]) / .05), iX = x => Math.round(x / .5);
  const win = [];
  for (let j = iT(tU0); j < Math.min(TS.length, iT(tU0 + 10)); j++){
    let m = -99; for (let i = iX(30.5); i <= iX(35.5); i++) m = Math.max(m, grid[i][j]);
    win.push(m - gastric);
  }
  win.sort((a, b) => a - b);
  const irp = win.slice(0, 80).reduce((s, v) => s + v, 0) / 80;   /* the lowest 4 s (80 × 0.05 s) */
  let dci = 0;
  for (let i = iX(14); i < iX(30.5); i++) for (let j = 0; j < TS.length; j++) dci += Math.max(0, grid[i][j] - 20) * .05 * .5;
  const dl = E.peri ? arrive(28) - tU0 : null;
  const cfv = E.peri ? Math.min(E.v, 30) : null;
  let chicago;
  if (irp > 15) chicago = !E.peri ? (E.press >= 20 ? "achalasia2" : "achalasia1") : "egjoo";
  else if (!E.peri || dci < 100) chicago = "absent";
  else if (dl < 4.5) chicago = "des";
  else if (dci > 8000) chicago = "hyper";
  else if (dci < 450) chicago = "iem";
  else chicago = "normal";
  /* the bolus: through the UES and the oesophagus, or held up */
  const transit = E.peri ? tLesArr + .8 - tU0 : null;
  /* reflux over a day: episodes (mostly transient LES relaxations after meals; ~35 a day healthy,
     >80 supports GORD) × the time each takes to clear, as % of the day with pH < 4 (acid exposure time,
     AET: <4% physiological, >6% conclusive, Lyon 2.0). A hiatus hernia traps acid; weak peristalsis
     clears it slowly; a PPI makes most refluxate weakly acidic without stopping it. */
  const epi = 35 * (1 + .06 * Math.max(0, p.bmi - 25)) * ({ gord: 2.4, poem: 2.2, achalasia: .3, weak: 1.3 }[p.oes] || 1) * (p.alcohol ? 1.3 : 1);
  const clear = 37 * ({ gord: 1.6, weak: 2, poem: 1.6, achalasia: 1 }[p.oes] || 1) * (1 + .003 * old);
  const aet = epi * clear / 864 * (p.ppi ? .25 : 1);
  return { grid, delay, strength, tLvc, lvcDur, tInlet, gap, tU0, tU1, uesDur, uesNadir, uesOpen, apnoeaFrom, apnoeaTo, residue, entry, pas, sensate,
    lesP, gastric, irp, dci, dl, cfv, chicago, transit, arrive, tLesArr, peri: E.peri, epi, aet, oral: B.oral, travel: tInlet + delay, choke: p.choke };
}
function swallowFrame(S, t, base){
  const s = { ...base };
  const oralFrom = -S.delay - S.oral;
  s.velum = Math.max(s.velum || 0, clamp((t + .05) / .12) * clamp((.65 - t) / .15));
  s.larynx = clamp((t - .02) / .18) * clamp((S.tLvc + S.lvcDur + .1 - t) / .2);
  s.epi = clamp((t - S.tLvc + .05) / .12) * clamp((S.tLvc + S.lvcDur - t) / .12);
  s.ues = clamp((t - S.tU0) / .08) * clamp((S.tU1 - t) / .08);
  s.push = clamp((t - oralFrom) / .4) * clamp((.5 - t) / .3) * .9;
  s.back = Math.max(s.back || 0, clamp((t - .1) / .15) * clamp((.7 - t) / .2) * .6);
  if (S.choke){
    s.lump = t > -.2; s.bolus = null; s.air = 0; s.still = false;
    return s;
  }
  /* the bolus: across the tongue in the oral phase, to the inlet, held, through the UES, down */
  let u;
  const uRamus = .36, uInlet = .58, uUes = .92, tGo = Math.max(S.tInlet, S.tU0 + .05);
  if (t < oralFrom) u = 0;
  else if (t < -S.delay) u = lerp(0, uRamus, (t - oralFrom) / S.oral);
  else if (t < -S.delay + S.travel) u = lerp(uRamus, uInlet, (t + S.delay) / S.travel);
  else if (t < tGo) u = uInlet;
  else if (t < S.tU1) u = lerp(uInlet, uUes, (t - tGo) / Math.max(.1, S.tU1 - tGo));
  else u = lerp(uUes, 1, clamp((t - S.tU1) / .5));   /* uUes: just below the valve, as it shuts */
  s.bolus = [u, t < oralFrom - .2 ? 0 : t > S.tU1 + .5 ? 0 : 1];
  s.residue = S.residue > .1 && t > S.tU1 ? [0, clamp(S.residue * 2)] : null;
  /* what goes the wrong way: before closure (gap > 0) and from the residue after it */
  if (S.pas >= 2){
    const tA = S.tInlet, deep = S.pas >= 6 ? 1 : S.pas >= 4 ? .45 : .25;
    s.asp = clamp((t - tA) / (S.pas >= 6 ? 1.2 : .6)); s.aspDeep = deep;
    if (S.gap <= 0 && S.residue > .1) s.asp = clamp((t - S.tU1 - .3) / 1.2);
  }
  /* breathing stops through the swallow and restarts with an out-breath */
  if (t > S.apnoeaFrom && t < S.apnoeaTo) s.air = 0;
  else if (t >= S.apnoeaTo && t < S.apnoeaTo + 1.6) s.air = -.5;
  return s;
}
/* end of copy */
