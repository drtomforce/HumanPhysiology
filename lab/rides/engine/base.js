/* The small sums every ride uses. */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const gauss = (x, mu, s) => Math.exp(-((x - mu) * (x - mu)) / (2 * s * s));
/* a fixed "random" number from 0 to 1 for each whole number, so a picture is the same every time */
function mulb(n){ let a = n * 2654435761 | 0; a ^= a >>> 15; a = Math.imul(a, 2246822519); a ^= a >>> 13; return ((a >>> 0) % 1000) / 1000; }
/* evenly spaced points on a path of M, C, S, L and Z, each with its normal */
function samplePath(d, step = 2){
  const fine = []; let at = null, home = null, bend = null;
  for (const [, kind, rest] of d.matchAll(/([MCSLZ])([^MCSLZ]*)/g)){
    const n = (rest.match(/-?[\d.]+/g) || []).map(Number);
    if (kind === "M"){ at = home = n; fine.push(at); } else if (kind === "C" || kind === "S") for (let i = 0; i < n.length; i += kind === "C" ? 6 : 4){ const p = at, q = kind === "C" ? n.slice(i, i + 6) : [2 * p[0] - bend[0], 2 * p[1] - bend[1], ...n.slice(i, i + 4)]; bend = q.slice(2, 4); for (let k = 1; k <= 60; k++){ const t = k / 60, m = 1 - t; fine.push([0, 1].map(a => m * m * m * p[a] + 3 * m * m * t * q[a] + 3 * m * t * t * q[2 + a] + t * t * t * q[4 + a])); } at = q.slice(4); }
    else { const to = kind === "Z" ? home : n; for (let k = 1; k <= 20; k++) fine.push([0, 1].map(a => lerp(at[a], to[a], k / 20))); at = to; }
  }
  const sum = [0]; for (let i = 1; i < fine.length; i++) sum.push(sum[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]));
  const n = Math.max(2, Math.ceil(sum.at(-1) / step)), pts = []; let k = 0;
  for (let i = 0; i <= n; i++){ const s = sum.at(-1) * i / n; while (k < sum.length - 2 && sum[k + 1] < s) k++; const t = (s - sum[k]) / (sum[k + 1] - sum[k] || 1); pts.push([0, 1].map(a => lerp(fine[k][a], fine[k + 1][a], t))); }
  return pts.map((q, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [q[0], q[1], -dy / l, dx / l]; });
}
