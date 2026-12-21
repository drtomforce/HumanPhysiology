// Red-cell survival, clearance and platelet pooling from organs/spleen.html.
const DEFAULTS = { hs: 0, gene: "normal", para: 0, len: 11, splx: false };
const V0 = 90, A0 = 140, LEN0 = 11, PASSES = 7, PLT_TOTAL = 375, RBC_MASS = 25e12;
const A2 = V => 8 * Math.PI * Math.pow(3 * V / (8 * Math.PI), 2 / 3);     /* two spheres of V/2 */
const A1 = V => 4 * Math.PI * Math.pow(3 * V / (4 * Math.PI), 2 / 3);     /* one sphere of V */
const M0 = A0 / A2(V0) - 1;
const AGES = 200, SIG = .006, SEN_W = 5;
let SEN_MID = 130;   /* calibrated below so that healthy red cells live 120 days on average */
function filt(p){
  const len = p.splx ? 0 : p.len, vol = len ? Math.pow(len / LEN0, 3) : 0;
  /* filtering function: none when removed or shrunk to < 5 cm, more passes in a bigger spleen */
  const fn = p.splx ? 0 : len < LEN0 ? clamp((len - 5) / 6) : Math.sqrt(vol);
  const passes = PASSES * fn, sick = p.gene === "sickle", h = p.hs / 100, fnC = Math.min(1, fn);
  const k = M0 / 200 * (1 + 20 * h * fnC) * (sick ? 6 : 1);          /* margin lost per day */
  const pen = (sick ? .06 : 0) + .004 * p.para;                        /* rigidity, as lost margin */
  const pS = m => 1 / (1 + Math.exp(m / SIG)), pL = m => 1 / (1 + Math.exp((m + .15) / SIG));
  const iv = sick ? .04 : 0;                                           /* lost inside the vessels, a day */
  /* infected cells: half burst each day (a 48-hour cycle), and the spleen holds back or pits rings */
  const infBurst = p.para / 100 * .5, infS = p.para / 100 * .5 * (1 - Math.pow(.7, passes));
  const N = 31, surv = new Float64Array(AGES + 1), mAt = new Float64Array(AGES + 1);
  let w = 0, dSpl = 0, dAll = 0;
  for (let i = 0; i < N; i++){
    const z = (i - (N - 1) / 2) / ((N - 1) / 6), wt = Math.exp(-z * z / 2); w += wt;
    const m0 = A0 * (1 - h) * (1 + .015 * z) / A2(V0) - 1;
    let s = 1;
    for (let a = 0; a <= AGES; a++){
      const m = m0 - k * a - pen, sen = 1 / (1 + Math.exp(-(a - SEN_MID) / SEN_W));
      surv[a] += wt * s; mAt[a] += wt * m;
      const rS = 1 - Math.pow(1 - pS(m), passes) * (1 - infS);
      const other = 1 - (1 - pL(m)) * (1 - iv) * (1 - infBurst) * (1 - sen);
      const d = 1 - (1 - rS) * (1 - other);
      dSpl += wt * s * (rS + (1 - rS) * sen * .5 * fnC); dAll += wt * s * d;
      s *= 1 - d;
    }
  }
  for (let a = 0; a <= AGES; a++){ surv[a] /= w; mAt[a] /= w; }
  let life = -.5; for (let a = 0; a <= AGES; a++) life += surv[a];
  const half = (() => { for (let a = 1; a <= AGES; a++) if (surv[a] < .5) return a - 1 + (surv[a - 1] - .5) / (surv[a - 1] - surv[a]); return AGES; })();
  /* red cells pooled in a big spleen, and the marrow's answer */
  const poolR = vol > 1 ? Math.min(.3, .03 * (vol - 1)) : 0, shift = sick ? 25 : 0;
  const g = hb => Math.min(6, Math.exp(.03 * (150 - hb - shift)));
  let lo = 20, hi = 200; for (let i = 0; i < 60; i++){ const m = (lo + hi) / 2; (g(m) * life / 120 * (1 - poolR) * 150 - m) > 0 ? lo = m : hi = m; }
  const hb = (lo + hi) / 2, prod = g(hb);
  /* the spleen grows with the work of clearing cells (work hypertrophy) */
  const work = prod * (dAll ? dSpl / dAll : 0) / BASE_SPL;
  const lenEff = len ? len * (1 + .12 * Math.log2(Math.max(1, work)) * fnC) : 0;
  /* platelets pool with the spleen's congestive size (the length set), not its work hypertrophy:
     the platelet count is usually normal in spherocytosis */
  const pool = len ? 1 - 1 / (1 + .5 * vol) : 0;
  const perPass = passes > 0 ? clamp(prod / 120 * (dAll ? dSpl / dAll : 0) / passes, 0, 1) : 0;
  return {
    surv, mAt, life, half, hb, prod, poolR, fn, passes, k, pen, len, lenEff, vol, work,
    retic: 100 * prod / 120 * 1.2 / (hb / 150),                 /* ~1% when healthy: one day as a reticulocyte */
    bili: 10 * prod,                                            /* µmol/L: ~10 healthy, follows the haem load */
    plt: PLT_TOTAL * (1 - pool), pool: 100 * pool,
    rbcPerSec: RBC_MASS * (hb / 150) / (life * 86400) / 1e6,   /* million per second (~2.4 healthy) */
    perPass, hj: fn < .2, spl: dAll ? dSpl / dAll : 0
  };
}
let BASE_SPL = 1;
{ let lo = 110, hi = 150; for (let i = 0; i < 24; i++){ SEN_MID = (lo + hi) / 2; filt(DEFAULTS).life > 120 ? hi = SEN_MID : lo = SEN_MID; }
  const r = filt(DEFAULTS); BASE_SPL = r.spl || 1; }

const P = { ...DEFAULTS };
const Sim = {};
