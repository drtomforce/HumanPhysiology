/* ---------- 120 motor units recruited by size (after Fuglevand et al. 1993) ---------- */
const NU = 120, RR = 30, RP = 100, T_SLOW = 90, T_RATIO = 3, KSAT = 4;
function muPool(){
  const rnd = seeded(7), U = [];
  let sumP = 0;
  for (let i = 0; i < NU; i++) sumP += Math.exp(Math.log(RP) * i / (NU - 1));
  let cum = 0;
  for (let i = 0; i < NU; i++){
    const x = i / (NU - 1), Pk = Math.exp(Math.log(RP) * x), T = T_SLOW / Math.pow(Pk, Math.log(T_RATIO) / Math.log(RP));
    cum += Pk / sumP;
    const type = cum <= .45 ? "I" : cum <= .82 ? "IIa" : "IIx";        /* fibre area ~45 : 37 : 18 by force */
    const g = (rnd() + rnd() + rnd() - 1.5) * .4;                       /* junction-to-junction spread */
    U.push({ i, x, thr: Math.exp(Math.log(RR) * x), Pk, T: T / 1000, pfr: 30 + 20 * x, type, sfj: Math.exp(g), ph: rnd() });
  }
  return U;
}
const UNITS = muPool();
const E_MAX = RR / .8;                                                  /* every unit is recruited by 80% effort */
const unitForce = (u, y) => u.Pk * KSAT * (1 - Math.exp(-y / KSAT));
const F_MAXSUM = UNITS.reduce((s, u) => s + unitForce(u, Math.E * u.pfr * u.T), 0);
const rateOf = (u, E) => E < u.thr ? 0 : 8 + (u.pfr - 8) * clamp((E - u.thr) / (E_MAX - u.thr));
/* effort (share of the healthy maximum force) → excitation, from the pool's steady force at each drive */
const EFF_TAB = (() => { const t = []; for (let j = 0; j <= 400; j++){ const E = E_MAX * j / 400; let F = 0; for (const u of UNITS){ const r = rateOf(u, E); if (r) F += unitForce(u, Math.E * r * u.T); } t.push([E, F / F_MAXSUM]); } return t; })();
function driveFor(eff){ if (eff <= 0) return 0; for (let j = 1; j < EFF_TAB.length; j++){ const [E1, F1] = EFF_TAB[j], [E0, F0] = EFF_TAB[j - 1]; if (F1 >= eff) return E0 + (E1 - E0) * (eff - F0) / Math.max(1e-9, F1 - F0); } return E_MAX; }
