// Simulation equations from organs/ears.html. Keep in sync with the deep dive.
const DEFAULTS = { sound: "day", me: "none", mep: 0, age: 25, noiseL: 0, noiseY: 0, drug: "none", menieres: false, ohc: 0, ihc: 0, implant: false,
  vR: 100, vL: 100, days: 2, bppv: false };
const FREQS = [250, 500, 1000, 2000, 3000, 4000, 6000, 8000];
const T0 = { 250: 25.5, 500: 11.5, 1000: 7, 2000: 9, 3000: 10, 4000: 9.5, 6000: 15.5, 8000: 13 };
const GMAX = { 250: 25, 500: 30, 1000: 40, 2000: 40, 3000: 40, 4000: 40, 6000: 40, 8000: 40 };
const fIdx = f => FREQS.reduce((b, x, i) => Math.abs(Math.log(x / f)) < Math.abs(Math.log(FREQS[b] / f)) ? i : b, 0);
/* interpolate a per-frequency table in log frequency */
function atF(tab, f){
  f = clamp(f, FREQS[0], FREQS[FREQS.length - 1]);
  for (let i = 1; i < FREQS.length; i++) if (f <= FREQS[i]){
    const k = Math.log(f / FREQS[i - 1]) / Math.log(FREQS[i] / FREQS[i - 1]);
    return lerp(tab[FREQS[i - 1]], tab[FREQS[i]], k);
  }
  return tab[FREQS[FREQS.length - 1]];
}
const tab = arr => Object.fromEntries(FREQS.map((f, i) => [f, arr[i]]));

/* ---------- the middle ear ----------
   Pressure gain = area ratio (eardrum ~55 mm² effective / footplate ~3.2 mm² ≈ 17) × the ossicular
   lever (~1.3) ≈ 22-fold, ~27 dB (a textbook ideal; measured gains are ~20–25 dB near 1 kHz and less
   above and below). Air–bone gaps (dB) are typical values for each problem:
     wax       a plug that blocks the canal (no loss until it does)
     effusion  glue ear: fluid adds mass and stiffness, ~25 dB, flat with more at the ends
     perf      a medium perforation: less area for the sound to push, more loss in the low tones
     otoscl    otosclerosis: the stapes footplate fixed by new bone, a stiffness loss largest in the
               low tones, with Carhart's notch: bone conduction looks worse, most at 2 kHz, because the
               fixed stapes stops the inner ear's fluid moving (it goes after surgery)
   Pressure behind the eardrum (mep, daPa) stiffens it: below about −100 daPa a few dB, mostly low tones. */
const ME = {
  none: { gap: tab([0, 0, 0, 0, 0, 0, 0, 0]) },
  wax: { gap: tab([25, 25, 28, 30, 32, 35, 38, 40]) },
  effusion: { gap: tab([30, 28, 25, 20, 22, 25, 30, 30]) },
  perf: { gap: tab([25, 22, 18, 15, 15, 18, 20, 20]) },
  otoscl: { gap: tab([45, 40, 35, 30, 25, 20, 20, 20]), carhart: tab([0, 5, 10, 15, 5, 0, 0, 0]) }
};
const AREA = 17, LEVER = 1.3, ME_GAIN = 20 * Math.log10(AREA * LEVER);
function middleEar(p){
  const base = ME[p.me], gap = {}, carhart = {};
  const stiff = Math.max(0, Math.abs(p.mep) - 50);
  for (const f of FREQS){
    const pr = stiff / (f <= 250 ? 12 : f <= 500 ? 15 : f <= 1000 ? 22 : 40);
    gap[f] = Math.min(60, base.gap[f] + (p.me === "effusion" || p.me === "perf" ? 0 : pr));
    carhart[f] = base.carhart ? base.carhart[f] : 0;
  }
  const g1k = gap[1000], gain = Math.max(0, ME_GAIN - g1k);
  /* tympanogram (226 Hz probe): A normal, As stiff and shallow, B flat (fluid; or a hole, with a large
     ear-canal volume), C peak at a negative pressure */
  let tymp = "A", peak = p.mep, comp = .7, vol = 1.2;
  if (p.me === "effusion"){ tymp = "B"; peak = null; comp = .05; }
  else if (p.me === "perf"){ tymp = "B"; peak = null; comp = .05; vol = 4; }
  else if (p.me === "wax"){ tymp = "B"; peak = null; comp = .05; vol = .3; }
  else if (p.me === "otoscl"){ tymp = "As"; comp = .2; }
  if (peak !== null && peak < -100) tymp = tymp === "As" ? "As" : "C";
  if (peak !== null) comp *= clamp(1 - stiff / 500, .3, 1);
  const pta = (gap[500] + gap[1000] + gap[2000] + gap[4000]) / 4;
  return { gap, carhart, gain, pta, tymp, peak, comp, vol };
}

/* ---------- the cochlea: thresholds at each frequency ----------
   Age: ISO 7029 median for men, α × (age − 18)² dB (women lose less above 2 kHz).
   Noise: a notch centred on 4 kHz, N(4k) = 1.8 × (L − 80) × log₁₀(1 + years), at most 60 dB (a fit to the
   ISO 1999 medians, not the standard itself), shaped across frequency, combined with age as in ISO 1999:
   A + N − A·N/120. Cisplatin: high tones first (dose-related); gentamicin: mostly the balance organs,
   a little high-tone loss. Ménière's disease: a low-tone loss in the affected ear (it fluctuates).
   Outer hair cells lost (%): the same share of the amplifier at every place; inner hair cells lost (%):
   up to ~80 dB more, as their nerve fibres lose their input.
   The loss up to the amplifier's gain is counted as outer hair cell loss; anything beyond it is
   inner hair cell or nerve loss. */
const ISO_A = tab([.003, .0035, .004, .007, .0115, .016, .018, .022]);
const NOISE_SHAPE = tab([0, 0, .1, .35, .7, 1, .8, .45]);
const CISPLATIN = tab([0, 0, 0, 5, 10, 20, 35, 50]);
const GENTA = tab([0, 0, 0, 0, 0, 5, 10, 20]);
const MENIERE = tab([45, 40, 30, 20, 20, 20, 25, 30]);
const BC_MAX = tab([45, 65, 70, 70, 70, 65, 50, 50]);
const AC_MAX = tab([110, 120, 120, 120, 120, 120, 115, 105]);
const noise4k = p => p.noiseL > 80 && p.noiseY > 0 ? Math.min(60, 1.8 * (p.noiseL - 80) * Math.log10(1 + p.noiseY)) : 0;
function snhl(p, f, ear){
  const A = ISO_A[f] * Math.pow(Math.max(0, p.age - 18), 2), N = noise4k(p) * NOISE_SHAPE[f];
  let s = A + N - A * N / 120;
  if (p.drug === "cisplatin") s += CISPLATIN[f];
  if (p.drug === "gentamicin") s += GENTA[f];
  if (ear === "R"){
    if (p.menieres) s += MENIERE[f];
    s += GMAX[f] * p.ohc / 100 + .8 * p.ihc;   /* inner hair cells (and their nerve fibres) lost: up to ~80 dB more */
  }
  return Math.min(120, s);
}
function cochlea(p){
  const M = middleEar(p), out = { R: {}, L: {}, M };
  for (const ear of ["R", "L"]) for (const f of FREQS){
    const s = snhl(p, f, ear), gap = ear === "R" ? M.gap[f] : 0, car = ear === "R" ? M.carhart[f] : 0;
    const ohcL = Math.min(s, GMAX[f]), ihcL = s - ohcL;
    const ac = Math.min(AC_MAX[f] + 5, s + gap), bc = f <= 4000 ? Math.min(BC_MAX[f] + 5, s + car) : null;
    out[ear][f] = { s, gap, ohc: ohcL, ihc: ihcL, ac, bc, acNR: s + gap > AC_MAX[f], bcNR: bc !== null && s + car > BC_MAX[f] };
  }
  const pta = e => (out[e][500].ac + out[e][1000].ac + out[e][2000].ac + out[e][4000].ac) / 4;
  out.ptaR = pta("R"); out.ptaL = pta("L");
  out.ptaBcR = (out.R[500].bc + out.R[1000].bc + out.R[2000].bc + out.R[4000].bc) / 4;
  out.abg = out.ptaR - out.ptaBcR;
  /* tuning forks at 512 Hz: Rinne negative when the air–bone gap is ≥ ~20 dB; Weber goes to the ear
     with the conductive loss, or away from the ear with the worse cochlea */
  const r5 = out.R[500], l5 = out.L[500];
  out.rinneR = r5.ac - r5.bc >= 20 ? "negative" : "positive";
  const w = (l5.bc - r5.bc) + .6 * (r5.gap - l5.gap);
  out.weber = w > 6 ? "right" : w < -6 ? "left" : "middle";
  /* the acoustic (stapedius) reflex in the right ear: lost with any real conductive loss or a stuck
     stapes, and when the cochlea at 1 kHz is very deaf */
  out.reflex = p.me === "none" && Math.abs(p.mep) < 150 && out.R[1000].s < 70;
  out.reflexAt = out.reflex ? Math.max(85, out.R[1000].s + 75) : null;
  /* the highest pitch heard: ~19 kHz in the young, falling ~0.2 kHz a year after 18; cisplatin takes the top first */
  out.top = clamp((20 - .2 * Math.max(0, p.age - 18)) * (p.drug === "cisplatin" ? .6 : 1) - noise4k(p) / 15 - (p.ohc / 100) * 6 - p.ihc / 10, 2, 20);
  /* the British Society of Audiology's descriptors (2018) for the average of 0.5, 1, 2 and 4 kHz */
  out.grade = x => x <= 20 ? "normal" : x <= 40 ? "mild" : x <= 70 ? "moderate" : x <= 95 ? "severe" : "profound";
  /* a cochlear implant: aided thresholds ~25 dB HL wherever electrodes reach the nerve */
  out.ci = p.implant ? Object.fromEntries(FREQS.map(f => [f, 25 + (f <= 250 ? 5 : 0)])) : null;
  return out;
}

/* ---------- the travelling wave (after Greenwood 1990 for the place map) ----------
   Place x (fraction of the 35 mm basilar membrane from the apex) → characteristic frequency
   f = 165.4 (10^(2.1x) − 0.88). For one tone the basilar membrane's response at each place (dB re
   1 nm, ~ the threshold of an inner hair cell) is a passive envelope (rising slowly from the base
   to a broad peak ~1.5 mm basal of the characteristic place, then falling fast) plus the outer hair
   cells' gain at the tip, which is compressive: full gain up to ~20 dB above threshold, then each dB
   in adds only a quarter of a dB out, until it is used up. */
const BM_LEN = 35;
const cfAt = mmFromBase => 165.4 * (Math.pow(10, 2.1 * (1 - mmFromBase / BM_LEN)) - .88);
const placeOf = f => BM_LEN * (1 - Math.log10(f / 165.4 + .88) / 2.1);
function passive(dd){ return dd < 0 ? 3 * dd : -10 * dd - (dd > 2 ? 20 * (dd - 2) : 0); }
const tip = d => Math.exp(-(d / 1.2) * (d / 1.2));
/* the response at the place `y` (mm from the base) to a tone f at L dB SPL, given the ear */
function bmAt(f, L, y, ear){
  const yc = placeOf(f), d = y - yc;
  const fe = clamp(f, 250, 8000), cond = ear.gap ? atF(ear.gap, fe) : 0;
  const G = Math.max(0, atF(GMAX, fe) - (ear.ohcAt ? ear.ohcAt(fe) : 0));
  const Le = L - atF(T0, fe) - cond;
  const Gc = Math.max(0, G - .75 * Math.max(0, Le - 20));
  return Le - atF(GMAX, fe) + passive(d + 1.5) + (Gc + 15) * tip(d);
}
function earOf(p, Cc){
  if (!Cc) return {};
  return { gap: Cc.M.gap, ohcAt: f => atF(Object.fromEntries(FREQS.map(x => [x, Cc.R[x].ohc])), f), ihcAt: f => atF(Object.fromEntries(FREQS.map(x => [x, Cc.R[x].ihc])), f) };
}
function wave(p, Cc, f, L){
  const ear = earOf(p, Cc), pts = [];
  for (let y = 0; y <= BM_LEN + 1e-9; y += .25) pts.push([y, bmAt(f, L, y, ear)]);
  let pk = pts[0]; for (const q of pts) if (q[1] > pk[1]) pk = q;
  const yc = placeOf(f), atCF = bmAt(f, L, yc, ear);
  /* an inner hair cell's nerve fibre at the tone's own place: ~50 spikes/s spontaneous, up to ~250,
     a 30 dB dynamic range above its threshold; inner hair cell loss raises the threshold too */
  const ihcL = ear.ihcAt ? ear.ihcAt(clamp(f, 250, 8000)) : 0;
  const drive = atCF - ihcL;
  const rate = 50 + 200 / (1 + Math.exp(-(drive - 12) / 5));
  const fe = clamp(f, 250, 8000);
  const G = Math.max(0, atF(GMAX, fe) - (ear.ohcAt ? ear.ohcAt(fe) : 0));
  const Le = L - atF(T0, fe) - (ear.gap ? atF(ear.gap, fe) : 0);
  return { pts, peak: pk[1], peakAt: pk[0], yc, atCF, rate, gain: Math.max(0, G - .75 * Math.max(0, Le - 20)), G, Le };
}
const VEST = { tauC: 6, tauS: 16, b: .09, rest: 90, g: .9, vor: .95, fix: .2, kick: 8, reset: 4 };
const TESTS = {
  chair: { T: 60, slow: 1 }, impR: { T: .6, slow: 12 }, impL: { T: .6, slow: 12 },
  still: { T: 20, slow: 1 }, hallpike: { T: 45, slow: 1 }, car: { T: 60, slow: 1 }
};
function headVel(test, t){
  if (test === "chair") return t >= 5 && t < 35 ? 100 * clamp((t - 5) / .5) : t >= 35 ? 100 * (1 - clamp((t - 35) / .5)) : 0;
  if (test === "impR" || test === "impL"){
    const s = test === "impR" ? 1 : -1, u = (t - .1) / .15;   /* ~15° in 150 ms, peak ~200 °/s */
    return u > 0 && u < 1 ? s * 200 * Math.sin(Math.PI * u) : 0;
  }
  if (test === "car") return 30 * Math.sin(2 * Math.PI * .15 * t);
  return 0;
}
/* one canal's signal (°/s) for a turn of c °/s in its own excitatory direction: inhibition stops
   when the afferents fall silent (rest / g ≈ 100 °/s), while excitation keeps rising, and faster
   still above that, as irregular afferents are recruited; the two sides together stay linear */
const SAT = VEST.rest / VEST.g;
const side = c => c >= 0 ? c + Math.max(0, c - SAT) : Math.max(c, -SAT);
function vor(p, test, lights, repeats = 0){
  const T = TESTS[test].T, dt = test.startsWith("imp") ? .001 : .01, n = Math.round(T / dt);
  const gm = p.drug === "gentamicin" ? .25 : 1;
  const fR = clamp(p.vR / 100) * gm * (p.menieres ? .4 : 1), fL = clamp(p.vL / 100) * gm;
  /* static compensation: the resting imbalance, damped at once and fading over days (a Ménière's
     attack is always new); dynamic compensation: more central gain for a weak side */
  const lesion = (clamp(p.vL / 100) - clamp(p.vR / 100)) * gm * Math.exp(-p.days / 4);
  const attack = p.menieres ? (fL - fR) - (clamp(p.vL / 100) - clamp(p.vR / 100)) * gm : 0;
  const bias = .4 * VEST.rest / (2 * VEST.g) * (lesion + attack);
  const k = 1 + (2 / (1 + (fR + fL) / 2) - 1) * (1 - Math.exp(-p.days / 7));
  let lp = 0, S = 0, pos = 0, vpos = 0, pc = 0, gaze = 0, sacT = -1, sacTo = 0;
  const amp = p.bppv ? 60 * Math.pow(.55, repeats) : 0;
  const out = { t: [], H: [], eR: [], eL: [], est: [], ev: [], pos: [], vpos: [], feel: [], conflict: [], vert: [] };
  const step = Math.max(1, Math.round(n / 1200));
  let spvSum = 0, spvN = 0, peakEv = 0, peakH = 0, peakVert = 0, confSum = 0, feelPk = 0, sacc = null;
  for (let i = 0; i <= n; i++){
    const t = i * dt, H = headVel(test, t);
    lp += (H - lp) / VEST.tauC * dt;
    const c = H - lp;
    const sR = side(c), sL = side(-c);
    const eR = clamp(fR * (VEST.rest + VEST.g * sR), 0, 400), eL = clamp(fL * (VEST.rest + VEST.g * sL), 0, 400);
    const dyn = k * (fR * sR - fL * sL) / 2, est = dyn - bias;
    S += (VEST.b * dyn - S / VEST.tauS) * dt;   /* storage charges from the canals' dynamic signal, not from a static imbalance */
    const feelDark = est + S;
    /* what vision adds: the world (lights on), a book in the hand (reading in a car), or nothing */
    const vis = test === "car" ? 0 : lights ? H : null;
    const feel = vis === null ? feelDark : vis + VEST.fix * (feelDark - vis);
    let ev = -VEST.vor * feelDark;
    /* fixation needs ~100 ms to act, too slow for a head impulse, which only the VOR can follow */
    if (vis !== null && !test.startsWith("imp")) ev = -(vis + VEST.fix * (VEST.vor * feelDark - vis));
    if (test === "car") ev = -.1 * VEST.vor * feelDark;   /* the eyes hold the book: the VOR is cancelled */
    /* BPPV: the posterior canal on lying back */
    let vert = 0;
    if (test === "hallpike"){
      const u = (t - 4 - 3) / 6, pulse = u > 0 ? amp * u * Math.exp(1 - u) : 0;
      vert = -.5 * (lights ? VEST.fix : 1) * pulse;   /* slow phase down: the quick phases beat up */
      peakVert = Math.max(peakVert, -vert);
    }
    /* integrate eye position, with quick phases */
    if (sacT >= 0 && t >= sacT){ pos = sacTo; sacT = -1; }
    pos += ev * dt;
    if (test.startsWith("imp")){
      gaze += (H + ev) * dt;   /* where the eyes point in the world */
      if (t > .26 && sacT < 0 && Math.abs(gaze) > 2 && !sacc){ sacc = { t: t + .03, size: gaze }; sacT = t + .03; sacTo = pos - gaze; gaze = 0; }
      if (sacc && t >= sacc.t) gaze = 0;
    } else {
      if (pos > VEST.kick && ev > 0) pos = -VEST.reset;
      if (pos < -VEST.kick && ev < 0) pos = VEST.reset;
    }
    vpos += vert * dt;
    if (vpos < -VEST.kick) vpos = VEST.reset;
    if (test === "still" || (test === "chair" && t > 0 && t < 4)){ spvSum += ev; spvN++; }
    if (Math.abs(H) > Math.abs(peakH)){ peakH = H; peakEv = ev; }
    const conflict = test === "car" ? Math.abs(feelDark) : vis === null ? 0 : Math.abs(feelDark - H);
    confSum += conflict * dt; feelPk = Math.max(feelPk, Math.abs(feel));
    if (i % step === 0){
      out.t.push(t); out.H.push(H); out.eR.push(eR); out.eL.push(eL); out.est.push(est); out.ev.push(ev); out.pos.push(pos);
      out.vpos.push(vpos); out.feel.push(feel); out.conflict.push(conflict); out.vert.push(vert);
    }
  }
  out.T = T; out.spv = spvN ? spvSum / spvN : 0; out.gain = peakH ? -peakEv / peakH : 0; out.conf = confSum / T; out.feelPk = feelPk;
  out.sacc = sacc; out.peakVert = peakVert; out.fR = fR; out.fL = fL; out.k = k;
  /* the time constant of the after-spin: when the felt rotation after stopping falls to 37% */
  if (test === "chair"){
    const i0 = out.t.findIndex(t => t >= 35.6), v0 = Math.abs(out.feel[i0]);
    const i1 = out.t.findIndex((t, i) => i > i0 && Math.abs(out.feel[i]) < v0 / Math.E);
    out.tau = i1 > 0 ? out.t[i1] - out.t[i0] : null; out.after = out.feel[i0];
  }
  return out;
}
