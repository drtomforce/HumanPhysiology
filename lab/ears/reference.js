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
