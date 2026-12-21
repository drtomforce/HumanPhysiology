// Glucose test and exocrine response from organs/pancreas.html.
const W = 70, VG = 11;                     /* body mass (kg), glucose space (L) */
const DEFAULTS = { si: 100, beta: 100, su: false, glp1: false, basal: 0, bolus: 0, test: "ogtt", cftr: 100, pert: false, panc: false };
const P = { ...DEFAULTS };
/* the reference: a healthy pancreas running the same test */
const refParams = () => ({ ...DEFAULTS, test: P.test });
/* view state that isn't a change: the islet's bath, the test clock, the meal clock, toggles */
const V = { bg: 8, tt: 120, tm: 45, ttPlay: false, tmPlay: false, labels: true, isletLabels: true };

/* what the β-cells and the body actually have to work with: cystic fibrosis scars the islets
   (CF-related diabetes), pancreatitis inflames them and brings stress hormones */
const eff = p => {
  const cfIslet = p.cftr < 10 ? .55 : p.cftr < 25 ? .8 : 1;
  return { beta: p.beta * cfIslet * (p.panc ? .7 : 1), si: p.si * (p.panc ? .7 : 1), stress: p.panc, cfIslet };
};

/* ---------- the β-cell: glucose → ATP/ADP → K_ATP → firing → Ca²⁺ → granules ---------- */
const hillG = G => G * G / (G * G + 64);                         /* glucokinase: S0.5 ≈ 8 mmol/L, Hill ≈ 2 */
const atpRatio = G => 1 + 6 * hillG(Math.max(0, G));             /* ATP/ADP, 1 (fasting) to 7 */
const katpOpen = (r, su) => 1 / (1 + Math.pow(r / 3.3, 3)) * (su ? .75 : 1);   /* open probability; a sulfonylurea closes a quarter */
const activity = o => clamp((.62 - o) / .5);                     /* share of time the cell fires (burst plateau fraction) */
const caOf = D => .1 + .5 * D;                                   /* mean cytosolic Ca²⁺, µmol/L */
const fCa = c => Math.pow(c, 4) / (Math.pow(c, 4) + Math.pow(.4, 4));        /* exocytosis: Ca²⁺ cooperativity ~4 */
const KR = (G, amp) => .3 * (.2 + hillG(G)) * (1 + .6 * amp);     /* granule refilling (/min): the amplifying pathway, cAMP */
const KE = amp => .5 * (1 + .5 * amp);                           /* release rate constant (/min) at full Ca²⁺ */
/* steady (second-phase) secretion in pmol/kg/min for β-cell function b (1 = healthy) */
function ssSecretion(G, b, su, amp){
  const f = fCa(caOf(activity(katpOpen(atpRatio(G), su)))), kr = KR(G, amp), ke = KE(amp);
  return b * (.9 * clamp((G - 2.5) / 2.5) + 66 * ke * f * kr / (kr + ke * f));
}
const DT = .5, PRE = 24 * 60, TEST = 180;
function glucose(p, opts = {}){
  const E = eff(p), si = E.si / 100, b = E.beta / 100, test = opts.test || p.test, n = Math.round(TEST / DT) + 1;
  const K_ = ["G", "I", "S", "N", "K", "Ra", "HGO", "U", "GIR", "inc", "ren"], out = Object.fromEntries(K_.map(k => [k, new Float32Array(TEST + 1)]));
  let G = 5, I = 8, Ir = 8, Ih = 16, N = 64, K = .15, Gprev = 5, Sx = 1;
  const tauM = p.glp1 ? 60 : 40;             /* gastric emptying of the drink (min): GLP-1 drugs slow it */
  const dose = 75000 * .9 / W;               /* mg/kg of a 75 g drink that is absorbed */
  const total = PRE / DT + n, oral = test === "ogtt";
  for (let i = 0; i < total; i++){
    const t = (i - PRE / DT) * DT;           /* minutes since the test began */
    const Ra = t > 0 && test !== "clamp" ? dose * t / (tauM * tauM) * Math.exp(-t / tauM) : 0;
    /* incretins (GLP-1, GIP) follow nutrients in the gut; the β-cell's response to them fades with its function */
    const inc = oral ? clamp(Ra / 6, 0, 1.3) : 0;
    const amp = inc * (.4 + .6 * Math.min(1, b)) + (p.glp1 ? 1 : 0);
    const dG = (G - Gprev) / DT; Gprev = G;
    const S = ssSecretion(G, b, p.su, amp) + 8 * b * b * Math.max(0, dG);   /* second phase + first phase */
    Sx += (S - Sx) * DT / 3;
    /* injected insulin under the skin: basal (U/day) and a rapid-acting dose with the test (peak ~55 min) */
    const exo = (p.basal * 6000 / 1440 + (t > 0 ? p.bolus * 6000 * t / 3025 * Math.exp(-t / 55) : 0)) / W;   /* pmol/kg/min */
    const clampIns = test === "clamp" && t > 0 ? 40 * 1.8 * 6 / W : 0;    /* 40 mU/m²/min for 1.8 m² */
    /* half of what the pancreas makes is taken out by the liver before the rest of the body sees it */
    const inP = (Sx * .5 + exo + clampIns) * W / 6 / 5;                   /* µU/mL/min into ~5 L */
    I += (inP - .14 * I) * DT;                                            /* half-life ~5 min */
    Ir += (I - Ir) * DT / 25;                                             /* insulin acts from the tissues, slowly */
    Ih += (I + 8 * Sx - Ih) * DT / 8;                                     /* the liver sees portal insulin */
    /* glucagon: low glucose drives it, insulin made next door holds it back; its rise in a hypo needs that insulin to fall */
    const ps = Sx / (Sx + 3), hypo = clamp((4.2 - G) / 1.4) * clamp(b / .5);
    const Nt = 75 * (1 - .6 * ps) * (1 + 3.5 * hypo) * (p.glp1 ? 1 - .3 * clamp((G - 4.5) / 2) : 1) * (E.stress ? 1.6 : 1);
    N += (Nt - N) * DT / 6;
    /* the liver: output suppressed by portal insulin (less so when insulin-resistant), raised by glucagon and, when low, adrenaline */
    const hs = Math.pow(si, .8), sup = .85 * Ih * hs / (Ih * hs + 20), adr = 1.5 * clamp((3.6 - G) / 1);
    const HGOp = Math.max(0, 3.2 * clamp(1 + .8 * (N - 64) / 64, .3, 4) * (1 - sup) * (1 - .03 * Math.max(0, G - 5)) + adr) * (E.stress ? 1.15 : 1);
    const HGO = HGOp - Ra * (oral ? .35 : .15) * clamp(Ih / 40);         /* minus first-pass uptake of the load */
    /* uptake: brain (insulin-independent), other tissues, insulin-driven muscle and fat; the kidney spills above ~10 mmol/L */
    const U = 1.0 * G / (G + 1) + .114 * G + si * .015 * Ir * G;
    const Fg = 22.5 * G, ren = (Fg <= 235 ? 0 : Fg >= 515 ? Fg - 375 : (Fg - 235) ** 2 / 560) / W;   /* filtered load (mg/min) against a splayed Tm of 375, as on the kidneys page: spill from ~10.4 mmol/L */
    /* the clamp: the operator adjusts a glucose drip to hold 5 mmol/L */
    const gir = test === "clamp" && t > 0 ? Math.max(0, U + ren - HGO + 1.5 * (5 - G)) : 0;
    G = Math.max(.8, G + (HGO + Ra + gir - U - ren) * W / 180 / VG * DT);
    /* ketones: the liver burns fat into them when (portal) insulin is very low */
    const fk = 1 / (1 + Math.pow(Ih / 7, 2));
    K = Math.max(.02, K + (.03 * fk + .0005 - .025 * K / (K + 1)) * DT);
    if (t >= 0 && Math.abs(t - Math.round(t)) < 1e-6){
      const j = Math.round(t);
      out.G[j] = G; out.I[j] = I; out.S[j] = Sx; out.N[j] = N; out.K[j] = K; out.Ra[j] = Ra; out.HGO[j] = HGO; out.U[j] = U + ren; out.GIR[j] = gir; out.inc[j] = inc; out.ren[j] = ren;
    }
  }
  const G0 = out.G[0], I0 = out.I[0];
  let gmin = Infinity, gmax = 0, imax = 0, nmax = 0, kmax = 0;
  for (let j = 0; j <= TEST; j++){ gmin = Math.min(gmin, out.G[j]); gmax = Math.max(gmax, out.G[j]); imax = Math.max(imax, out.I[j]); nmax = Math.max(nmax, out.N[j]); kmax = Math.max(kmax, out.K[j]); }
  /* acid–base from the ketoacids: bicarbonate titrated, Winter's formula for the breathing */
  const acid = k => { const hco3 = Math.max(3, 24 - 1.8 * Math.max(0, k - .2)), pco2 = Math.min(40, 1.5 * hco3 + 8); return { hco3, pco2, ph: 6.1 + Math.log10(hco3 / (.03 * pco2)) }; };
  /* β-cell response in the first 30 minutes (secretion, as C-peptide would show it) per rise in glucose */
  let s30 = 0; for (let j = 1; j <= 30; j++) s30 += out.S[j] / 30;
  const igi = Math.max(0, s30 - out.S[0]) / Math.max(.3, out.G[30] - G0);
  let girSS = 0; if (test === "clamp"){ for (let j = 120; j <= TEST; j++) girSS += out.GIR[j]; girSS /= (TEST - 119); }
  return { ...out, test, G0, I0, g120: out.G[120], gmin, gmax, imax, nmax, kmax, homa: G0 * I0 / 22.5, igi, girSS, acid, si: E.si, beta: E.beta };
}

/* ---------- pancreatic juice over a meal, minute by minute ---------- */
const MT0 = -20, MT1 = 240;
function juice(p){
  const cf = p.cftr / 100, tauE = p.glp1 ? 90 : 60;
  const mass = Math.pow(clamp(cf / .15), 1.5) * (p.panc ? .35 : 1);      /* working acinar tissue */
  const cfF = .15 + .85 * cf, cfH = Math.pow(cf, .6);                  /* CFTR sets water and bicarbonate */
  const n = MT1 - MT0 + 1, K = ["A", "fat", "sec", "cck", "vag", "F", "H", "B", "pH", "L", "eff"], o = Object.fromEntries(K.map(k => [k, new Float32Array(n)]));
  let sec = 1, cck = 1, pH = 6.5, fatIn = 0, fatDig = 0, juiceSum = 0;
  const Fb = .55 * cfF * (p.panc ? .5 : 1);
  for (let i = 0; i < n; i++){
    const t = MT0 + i, E = t > 0 ? t / (tauE * tauE) * Math.exp(-t / tauE) : 0;
    const A = 60 * E, fatDel = 30 * E;                      /* acid (mmol/min) and fat (g/min) reaching the duodenum */
    const vag = t > -10 && t < 40 ? Math.sin(Math.PI * (t + 10) / 50) * .8 : 0;   /* the cephalic phase */
    sec += (1 + 8 * clamp((5 - pH) / 2.5) - sec) / 5;       /* S cells answer a pH below ~4.5 */
    cck += (1 + 7 * fatDel / (fatDel + .15) - cck) / 5;     /* I cells answer fat (and protein) */
    const s = (sec - 1) / 8, c = (cck - 1) / 7;
    const F = Fb + 5 * s * (1 + .6 * c + .3 * vag) * cfF * (p.panc ? .5 : 1);   /* mL/min; CCK and the vagus potentiate secretin */
    const H = 25 + 115 * F / (F + 1.2) * cfH;                /* mmol/L: the faster the flow, the less HCO₃⁻ is swapped back for Cl⁻ */
    const B = F * H / 1000 + .04;                           /* mmol/min, plus a little from bile and the duodenal wall */
    const q = B / (A + .01);
    pH = 2.8 + 4 * q / (q + .45);
    const L = (.08 + .92 * clamp(.7 * c + .35 * vag + .1 * s)) * mass;   /* enzyme output, 1 ≈ a healthy peak */
    const act = clamp((pH - 3.5) / 1.5);                    /* lipase dies and bile acids precipitate in acid */
    const pert = p.pert ? .25 * clamp((pH - 4.5) / 1.5) + .05 : 0;        /* capsules' coating dissolves above pH ~5 */
    const ef = 1 - Math.exp(-(L * act + pert + .015) / .04);              /* + gastric lipase */
    fatIn += fatDel; fatDig += fatDel * ef * .98; juiceSum += F;
    o.A[i] = A; o.fat[i] = fatDel; o.sec[i] = sec; o.cck[i] = cck; o.vag[i] = vag; o.F[i] = F; o.H[i] = H; o.B[i] = B; o.pH[i] = pH; o.L[i] = L; o.eff[i] = ef;
  }
  o.n = n; o.mass = mass; o.cfMass = Math.pow(clamp(cf / .15), 1.5); o.Fb = Fb;
  o.fatPct = 100 * fatDig / Math.max(1e-6, fatIn);
  o.daily = (Fb * 1440 + 3 * (juiceSum - Fb * n)) / 1000;                /* L/day with three meals */
  o.lipase = 40 * (p.panc ? 16 : 1) * (cf < .15 && !p.panc ? .6 : 1);   /* serum lipase, U/L (upper limit ~60) */
  o.fpk = Math.max(...o.F); o.spk = Math.max(...o.sec);
  return o;
}
const mi = t => Math.round(clamp(t, MT0, MT1) - MT0);

/* ---------- everything, now and for the healthy reference ---------- */
const Sim = {};
