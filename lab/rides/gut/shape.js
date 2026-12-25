/* The shape of the gut, from the diagram of organs/gut.html (TR) with the depths of the 3D model beside it. Outside and
   the rooms are both built from it. Model units: x to the patient's left, y up, z towards the viewer. */
const GutShape = (() => {
  const { v3 } = R3D, FLIP = 310;
  const TR = {
    eso: "M292 10 C294 50 297 86 300 118", les: "M299 112 L305 132",
    greater: "M304 128 C302 106 324 88 352 90 C384 92 404 118 404 152 C404 196 384 232 346 246 C312 258 278 248 256 230 L248 222 L240 214",
    lesser: "M318 130 C326 132 338 144 342 160 C348 184 340 208 316 218 C296 226 272 222 256 210 L246 204",
    duo: "M244 212 C228 212 214 226 212 246 C210 274 210 300 222 318 C236 336 268 336 286 322 C294 314 298 304 300 296",
    jej: "M300 296 C330 284 400 286 410 312 C420 340 340 336 336 360 C332 386 420 378 424 404 C428 430 350 430 330 420",
    ile: "M330 420 C306 410 250 400 240 420 C230 442 310 446 306 468 C302 490 226 486 206 474 C190 466 176 462 162 468",
    colon: "M150 470 C142 420 138 340 144 282 C148 262 162 254 182 256 C240 262 280 296 330 286 C380 276 420 250 446 254 C462 258 466 290 464 330 C462 380 460 420 456 452",
    sig: "M456 452 C452 490 420 512 384 504 C350 496 316 504 308 526", rect: "M308 526 C304 546 304 566 304 584",
    liver: "M58 150 C58 102 120 70 200 72 C262 74 300 86 318 100 C300 110 284 126 268 150 C250 176 210 196 160 200 C110 204 58 190 58 150 Z",
    panc: "M226 300 C224 280 238 268 258 270 C300 276 350 262 396 252 C410 250 416 264 404 272 C360 294 300 298 266 308 C246 314 228 314 226 300 Z"
  };
  /* evenly spaced points on a path of M, C, L and Z, each with its normal */
  function sample(d, step = 2){
    const fine = []; let at = null, home = null;
    for (const [, kind, rest] of d.matchAll(/([MCLZ])([^MCLZ]*)/g)){
      const n = (rest.match(/-?[\d.]+/g) || []).map(Number);
      if (kind === "M"){ at = home = n; fine.push(at); } else if (kind === "C") for (let i = 0; i < n.length; i += 6){ const p = at, q = n.slice(i, i + 6); for (let k = 1; k <= 60; k++){ const t = k / 60, m = 1 - t; fine.push([0, 1].map(a => m * m * m * p[a] + 3 * m * m * t * q[a] + 3 * m * t * t * q[2 + a] + t * t * t * q[4 + a])); } at = q.slice(4); }
      else { const to = kind === "Z" ? home : n; for (let k = 1; k <= 20; k++) fine.push([0, 1].map(a => lerp(at[a], to[a], k / 20))); at = to; }
    }
    const sum = [0]; for (let i = 1; i < fine.length; i++) sum.push(sum[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]));
    const n = Math.max(2, Math.ceil(sum.at(-1) / step)), pts = []; let k = 0;
    for (let i = 0; i <= n; i++){ const s = sum.at(-1) * i / n; while (k < sum.length - 2 && sum[k + 1] < s) k++; const t = (s - sum[k]) / (sum[k + 1] - sum[k] || 1); pts.push([0, 1].map(a => lerp(fine[k][a], fine[k + 1][a], t))); }
    return pts.map((q, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [q[0], q[1], -dy / l, dx / l]; });
  }
  const eso = sample(TR.eso).map(([x, y], i, all) => [x, FLIP - y, lerp(-46, -22, smooth(0, 1, i / (all.length - 1)))]);
  /* the small intestine: the diagram's way, thrown into coils */
  const three = [TR.duo, TR.jej, TR.ile].map(d => sample(d)), flat = three.flat(), duoEnd = three[0].length, jejEnd = duoEnd + three[1].length;
  let sum = 0; const len = flat.map((p, i) => sum += i ? Math.hypot(p[0] - flat[i - 1][0], p[1] - flat[i - 1][1]) : 0), s0 = len[duoEnd], s1 = len.at(-1);
  const small = flat.map(([x, y, nx, ny], i) => {
    const s = len[i], coil = smooth(s0, s0 + 45, s) * (1 - smooth(s1 - 75, s1 - 15, s)), a = (s - s0) * 2 * Math.PI / 52;
    const deep = s < s0 ? -6 - 26 * smooth(0, 60, s) : lerp(-32, -3, smooth(s0, s0 + 90, s)) - 12 * smooth(s1 - 60, s1, s);
    return [x + nx * 11 * coil * Math.sin(a), FLIP - y - ny * 11 * coil * Math.sin(a), deep + 17 * coil * Math.cos(a)];
  });
  /* the stomach: rings between its greater and lesser curves, u from the cardia (0) to the pylorus (1) */
  const greater = sample(TR.greater), lesser = sample(TR.lesser), on = (list, u) => { const x = clamp(u) * (list.length - 1), i = Math.min(list.length - 2, Math.floor(x)); return [0, 1].map(k => lerp(list[i][k], list[i + 1][k], x - i)); };
  function ring(u){
    const g = on(greater, u), l = on(lesser, (u - .3) / .7), a = Math.hypot(g[0] - l[0], g[1] - l[1]) / 2;
    return { u, l: [l[0], FLIP - l[1]], e: [(g[0] - l[0]) / (2 * a), (l[1] - g[1]) / (2 * a)], a, z: -20 * (1 - smooth(0, .45, u)) + 12 * smooth(.45, .8, u) - 18 * smooth(.8, 1, u), stretch: smooth(0, .22, u) * (1 - smooth(.82, 1, u)) };
  }
  /* filling moves the greater curve; the lesser one is held in place. side: 1 on the greater curve, front: 1 towards the viewer */
  function gastric(f, girth, side, front){ const k = 1 + (girth - 1) * f.stretch, a = f.a * k, across = a * (1 + side); return [f.l[0] + f.e[0] * across, f.l[1] + f.e[1] * across, f.z + Math.max(6, f.a * .82) * k * front]; }
  const girth = volume => .72 + .42 * clamp(volume / 900);
  const papilla = small.slice(0, duoEnd).reduce((a, b) => Math.hypot(b[0] - 213, FLIP - b[1] - 291) < Math.hypot(a[0] - 213, FLIP - a[1] - 291) ? b : a);
  /* the ride's own size: 1 is 40 model units, about 9 cm */
  const K = 40, C = [272, 100, 0], toRide = p => v3.mul(v3.sub(p, C), 1 / K), toModel = p => v3.add(v3.mul(p, K), C);
  return { TR, FLIP, sample, eso, small, duoEnd, jejEnd, ring, gastric, girth, papilla, toRide, toModel, K };
})();
