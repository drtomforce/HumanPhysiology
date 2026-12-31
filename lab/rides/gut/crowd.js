/* Among the microbes of the colon. 1 is about 4 µm, so a bacterium is a rod about half as long or a ball.
   They fill a box around the eye that moves on with it: one that leaves on one side comes in on the other, where it is
   still lost in the haze. Those far away are strokes painted together, colour by colour and depth by depth. Only those
   near by are drawn one by one, in order with the traveller. Nothing is made anew for a picture.
   share: how many are left of a full crowd, food: specks of it, mix: the share of each group in %, groups: their colours and shapes */
function crowdTrip({ groups, mix, share = 1, food = 0, seconds = 14, stops }){
  const { v3, fixed, place } = Rooms, B = 3, FULL = 1750, NEAR = 1.7, BINS = 9, TONES = 8, T = seconds / 30, LAG = .95, K = groups.length;
  const bend = z => [.32 * Math.sin(z * .7), .22 * Math.sin(z * .5 + 1)], path = Ride.makePath(Array.from({ length: 13 }, (_, i) => { const z = 1 - i * .5; return fixed([...bend(z), z]); }), place);
  const position = Ride.curve([[0, LAG + .05], [T * .3, LAG + 1], [T, path.length - .5]]);

  /* the crowd: place, direction, half length, thickness and group of each */
  const n = Math.round(FULL * share), N = n + food, P = new Float32Array(N * 3), A = new Float32Array(N * 3), L = new Float32Array(N), W = new Float32Array(N), G = new Uint8Array(N), H = new Float32Array(N), rnd = (i, k) => mulb(i * 13 + k);
  const sum = groups.reduce((s, g) => s + mix[g.id], 0), upTo = []; { let s = 0; groups.forEach((g, i) => upTo[i] = s += mix[g.id] / sum); }
  for (let i = 0; i < N; i++){
    /* the groups are spread evenly, so that a small one is there too */
    const speck = i >= n, u = (i * .618034) % 1; G[i] = speck ? K : Math.max(0, upTo.findIndex(x => u < x));
    for (let k = 0; k < 3; k++) P[i * 3 + k] = 2 * B * (mulb(i * 13 + k + 1) + mulb(i * 7 + k * 5 + 9001) / 1000);
    const c = 2 * rnd(i, 5) - 1, a = 6.2832 * rnd(i, 6), s = Math.sqrt(1 - c * c); A[i * 3] = s * Math.cos(a); A[i * 3 + 1] = s * Math.sin(a); A[i * 3 + 2] = c;
    const rod = !speck && groups[G[i]].rod; L[i] = rod ? .13 + .14 * rnd(i, 7) : 0; W[i] = speck ? .05 + .03 * rnd(i, 7) : rod ? .13 + .04 * rnd(i, 8) : .17 + .06 * rnd(i, 8); H[i] = 6.2832 * rnd(i, 9);
  }
  /* each group's colour, going over into the haze with distance */
  const HAZE = share > .5 ? [104, 72, 44] : [58, 40, 36], tint = [...groups.map(g => g.colour), [255, 214, 120]], tone = (c, k, light = 1) => R3D.rgbs(R3D.cmix(c.map(v => Math.min(255, v * light)), HAZE, k));
  const far = tint.map(c => Array.from({ length: BINS }, (_, b) => tone(c, .97 * Math.pow((b + .5) / BINS, .8), .9))), close = tint.map(c => [.5, 1, 1.4].map(l => Array.from({ length: TONES }, (_, b) => tone(c, .97 * Math.pow((NEAR - .15) * b / (TONES - 1) / B, .8), l))));

  /* what is seen now: both ends of each on the picture, sorted into bins */
  const X = new Float32Array(N * 4), D = new Float32Array(N), next = new Int32Array(N), head = new Int32Array((K + 1) * BINS), pool = [], shown = [];
  let now = 0, scene = null, held = 0;
  function rodOf(k){
    const s = { p: [0, 0, 0], room: "crowd", size: .1, through: true, i: 0, paint(ctx, q){
      const i = s.i, e = scene.view.eye, F = q.r * q.d / s.size, l = L[i], a = i * 3, b = Math.min(TONES - 1, Math.round(q.d / NEAR * (TONES - 1))), c = close[G[i]], w = W[i] * F / q.d, detail = smooth(NEAR, NEAR * .72, q.d), clear = smooth(.16, .42, q.d);
      if (clear < .02) return;
      const wob = .35 * Math.sin(now * 20 + H[i]), ax = A[a] + wob * A[a + 1], ay = A[a + 1] - wob * A[a], az = A[a + 2], m = l / Math.hypot(ax, ay, az);
      const dx = (ax * e.r[0] + ay * e.r[1] + az * e.r[2]) * m * F / q.d, dy = -(ax * e.u[0] + ay * e.u[1] + az * e.u[2]) * m * F / q.d;
      ctx.lineCap = "round"; ctx.globalAlpha = clear;
      const line = (style, wide, sx, sy) => { ctx.beginPath(); ctx.moveTo(q.x - dx + sx, q.y - dy + sy); ctx.lineTo(q.x + dx + sx + .01, q.y + dy + sy); ctx.strokeStyle = style; ctx.lineWidth = wide; ctx.stroke(); };
      line(c[0][b], w, 0, 0); line(c[1][b], w * .84, -w * .03, -w * .05);
      if (detail > .02){ ctx.globalAlpha = clear * detail * .75; line(c[2][b], w * .34, -w * .13, -w * .19); }
      ctx.globalAlpha = 1;
    } }; return pool[k] = s;
  }
  /* everything beyond NEAR, in one go */
  const deep = { p: [0, 0, 0], room: "crowd", size: 1, through: true, paint(ctx, q){
    const F = q.r * q.d; /* the haze */
    const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, F * 1.5); g.addColorStop(0, R3D.rgbs(HAZE, 1.12)); g.addColorStop(1, R3D.rgbs(HAZE, .72)); ctx.fillStyle = g; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.lineCap = "round";
    for (let b = BINS - 1; b >= 0; b--) for (let c = 0; c <= K; c++){
      let i = head[c * BINS + b]; if (i < 0) continue; let wide = 0, count = 0; ctx.beginPath();
      for (; i >= 0; i = next[i]){ const k = i * 4; ctx.moveTo(q.x + X[k] * F, q.y - X[k + 1] * F); ctx.lineTo(q.x + X[k + 2] * F + .01, q.y - X[k + 3] * F); wide += W[i]; count++; }
      ctx.strokeStyle = far[c][b]; ctx.lineWidth = Math.max(.8, wide / count * F / (NEAR + (B - NEAR) * (b + .5) / BINS)); ctx.stroke();
    }
  } };
  function sprites(t){
    now = t; const e = scene.view.eye, [ex, ey, ez] = e.p, r = e.r, u = e.u, f = e.f, S = 2 * B; head.fill(-1); shown.length = 0; held = 0;
    for (let k = 0; k < 3; k++) deep.p[k] = e.p[k] + f[k] * (B * 2); shown.push(deep);
    for (let i = 0; i < N; i++){
      const a = i * 3, w = H[i];
      let x = P[a] + .05 * Math.sin(t * 9 + w) - ex, y = P[a + 1] + .05 * Math.sin(t * 8 + w * 2) - ey, z = P[a + 2] + .05 * Math.cos(t * 7 + w) - ez;
      x -= S * Math.round(x / S); y -= S * Math.round(y / S); z -= S * Math.round(z / S);
      const d2 = x * x + y * y + z * z; if (d2 > B * B) continue;
      /* room is left along the way */
      const wz = z + ez, qx = x + ex - .32 * Math.sin(wz * .7), qy = y + ey - .22 * Math.sin(wz * .5 + 1), o = Math.sqrt(qx * qx + qy * qy) || .001, push = Math.sqrt(o * o + .1) / o - 1; x += qx * push; y += qy * push;
      const v = x * f[0] + y * f[1] + z * f[2]; if (v < .12) continue;
      const h = x * r[0] + y * r[1] + z * r[2], g = x * u[0] + y * u[1] + z * u[2]; if (Math.abs(h) > v * 1.9 + .3 || Math.abs(g) > v * 1.9 + .3) continue;
      const dist = Math.sqrt(x * x + y * y + z * z);
      if (dist < NEAR){ const s = pool[held] || rodOf(held); held++; s.i = i; s.p[0] = x + ex; s.p[1] = y + ey; s.p[2] = z + ez; s.size = L[i] + W[i] / 2; shown.push(s); continue; }
      const b = Math.min(BINS - 1, Math.floor((dist - NEAR) / (B - NEAR) * BINS)), l = L[i], lx = (A[a] * r[0] + A[a + 1] * r[1] + A[a + 2] * r[2]) * l, ly = (A[a] * u[0] + A[a + 1] * u[1] + A[a + 2] * u[2]) * l, k = i * 4;
      X[k] = (h - lx) / v; X[k + 1] = (g - ly) / v; X[k + 2] = (h + lx) / v; X[k + 3] = (g + ly) / v; const q = G[i] * BINS + b; next[i] = head[q]; head[q] = i;
    }
    return shown;
  }
  return scene = { rooms: [{ id: "crowd", meshes: [], colour: () => HAZE }], portals: [], doors: [], path, position, roomAt: () => "crowd", stops: stops(T), start: 0, end: T, lag: LAG, ahead: .5, up: [0, 1, 0], place, rest(){}, pose(){}, clearance: () => 1, sprites, get near(){ return held; }, count: n };
}
