// Healthy ear inputs and chart from organs/ears.html.
const P = {implant:false}, V = {freq:500,level:60};
const O = {changed:()=>false};
const Sim = {S:{},H:{}};
const clamp = (x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const lerp = (a,b,t)=>a+(b-a)*t;
const fs = String, f0 = Math.round;
const style = getComputedStyle(document.documentElement);
const C = key=>style.getPropertyValue(key).trim();
const neg = s => String(s).replace("-", "−");
const FREQS = [250, 500, 1000, 2000, 3000, 4000, 6000, 8000];
const T0 = { 250: 25.5, 500: 11.5, 1000: 7, 2000: 9, 3000: 10, 4000: 9.5, 6000: 15.5, 8000: 13 };
const GMAX = { 250: 25, 500: 30, 1000: 40, 2000: 40, 3000: 40, 4000: 40, 6000: 40, 8000: 40 };
function atF(tab, f){
  f = clamp(f, FREQS[0], FREQS[FREQS.length - 1]);
  for (let i = 1; i < FREQS.length; i++) if (f <= FREQS[i]){
    const k = Math.log(f / FREQS[i - 1]) / Math.log(FREQS[i] / FREQS[i - 1]);
    return lerp(tab[FREQS[i - 1]], tab[FREQS[i]], k);
  }
  return tab[FREQS[FREQS.length - 1]];
}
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
const FONT = '500 11px "Schibsted Grotesk", system-ui, sans-serif', FONT_B = '600 11px "Schibsted Grotesk", system-ui, sans-serif', FONT_M = '600 14px "Schibsted Grotesk", system-ui, sans-serif';
function txt(ctx, s, x, y, col, align = "left", font = FONT){ ctx.font = font; ctx.fillStyle = col; ctx.textAlign = align; ctx.fillText(s, x, y); }
function line(ctx, x0, y0, x1, y1, col, w = 1, dash){ ctx.strokeStyle = col; ctx.lineWidth = w; if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); if (dash) ctx.setLineDash([]); }
function poly(ctx, pts, col, w = 2, dash){ if (!pts.length) return; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = "round"; if (dash) ctx.setLineDash(dash); ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); if (dash) ctx.setLineDash([]); }
function dot(ctx, x, y, col, r = 5){ ctx.fillStyle = C("--surface"); ctx.beginPath(); ctx.arc(x, y, r + 2, 0, 7); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
const fLabel = f => f >= 1000 ? `${fs(f / 1000)} kHz` : `${f0(f)} Hz`;
const fShort = f => f >= 1000 ? `${fs(f / 1000)}k` : `${f0(f)}`;
const charts = {};
const FSTEPS = [125, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3150, 4000, 5000, 6300, 8000, 10000, 12500, 16000];
let wT = 0;
function drawWave(){
  const c = charts.wave, ctx = c.ctx, w = c.w, h = c.h, S = Sim.S, H = Sim.H, W = S.W, HW = H.W;
  ctx.clearRect(0, 0, w, h);
  const L = 46, R = w - 14, T = 22, B = h - 44, midY = T + (B - T) * .3, X = y => L + (y / BM_LEN) * (R - L);
  const Yd = d => B - (clamp(d, -40, 70) + 40) / 110 * (B - midY - 30);
  /* the moving wave: the membrane's displacement now, inside its envelope */
  const env = d => clamp((d + 40) / 110) * 44;
  const yc = W.yc, ph = 2 * Math.PI * 1.2 * wT;
  const pts = W.pts.map(([y, d]) => { const n = 2.6 * Math.exp((y - yc) / 2.6); return [X(y), midY - env(d) * Math.sin(ph - 2 * Math.PI * n)]; });
  ctx.beginPath();
  poly(ctx, pts, C("--bm"), 2.2);
  if (P.implant){
    for (let i = 0; i < 12; i++){ const y = 1 + i * 2; dot(ctx, X(y), midY + 44, C("--ci"), 2.6); }
    txt(ctx, "implant electrodes", X(25) + 6, midY + 48, C("--ci"));
  }
  line(ctx, L, midY, R, midY, C("--line"), 1, [3, 4]);
  txt(ctx, "Base (oval window)", L, T - 8, C("--muted")); txt(ctx, "Apex (helicotrema)", R, T - 8, C("--muted"), "right");
  /* the envelope in dB, and the inner hair cell threshold */
  line(ctx, L, Yd(0), R, Yd(0), C("--warn"), 1, [2, 3]); txt(ctx, "hair cell threshold", R - 4, Yd(0) - 4, C("--warn"), "right");
  if (O.changed()) poly(ctx, HW.pts.map(([y, d]) => [X(y), Yd(d)]), C("--line-strong"), 1.4, [5, 4]);
  poly(ctx, W.pts.map(([y, d]) => [X(y), Yd(d)]), C("--env"), 2);
  dot(ctx, X(W.peakAt), Yd(W.peak), C("--env"), 4);
  txt(ctx, "Vibration (dB re 1 nm)", L, Yd(70) - 6, C("--muted"));
  for (const d of [-20, 0, 20, 40, 60]) { line(ctx, L - 4, Yd(d), L, Yd(d), C("--line-strong")); txt(ctx, neg(d), L - 7, Yd(d) + 4, C("--muted"), "right"); }
  /* the place–pitch map */
  line(ctx, L, B, R, B, C("--line-strong"));
  for (const f of [16000, 8000, 4000, 2000, 1000, 500, 250, 125]){ const x = X(placeOf(f)); line(ctx, x, B, x, B + 4, C("--line-strong")); txt(ctx, fShort(f), x, B + 15, C("--muted"), "center"); }
  for (const mm of [0, 10, 20, 30]) txt(ctx, `${mm} mm`, X(mm), B + 30, C("--muted"), "center");
  txt(ctx, "Characteristic frequency (Hz) and distance from the base", (L + R) / 2, h - 2, C("--muted"), "center");
  line(ctx, X(yc), T, X(yc), B, C("--ink"), 1, [2, 3]);
  txt(ctx, fLabel(V.freq), X(yc) + (yc > 28 ? -5 : 5), T + 10, C("--ink"), yc > 28 ? "right" : "left", FONT_B);
}
