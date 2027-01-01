/* Over the lining of the colon: a floor of cells, the dense inner mucus on it, and above that the loose outer mucus, where the
   bacteria are. 1 is about 10 µm, but the mucus is drawn far too thin. way: the points it goes through, acts(scene): sprites for
   each moment, under(ctx, { cells, goblet, round }, t): more to paint on the cells, slime(t): how much of the inner mucus is left, live(t, u): how much of a bacterium is
   there, u from 0 to 1 for each, over(ctx, put, F, t): more to paint on the wall */
function liningTrip({ groups, mix, seconds, way, stops, acts, under = null, plumes = 0, slime = () => 1, live = null, dwell = 84, over = null }){
  const { fixed, quads, sign, grain, v3 } = Rooms, Z = .55, HAZE = [104, 72, 44], SKY = [214, 158, 108], place = (q, P, i) => { Rooms.place(q, P, i); for (let k = 0; k < 3; k++) P[i + k] *= Z; }, MID = [0, 1.9, -.6], R = 4.4, C = .8, N = 20, W = N * C / 4, T = seconds / 30, LAG = .5, path = Ride.makePath(way.map(fixed), place), position = Ride.curve([[0, LAG + .06], [T * .5, (LAG + path.length) * .5], [T, path.length - .02]]);
  /* four faces to a cell, which is highest in its middle */
  let now = 0;
  const pts = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) pts.push(fixed([MID[0] - W + i * C / 2 + .2 * (mulb(i * 41 + j) - .5), [0, .2, .34][(i & 1) + (j & 1)], MID[2] - W + j * C / 2 + .2 * (mulb(i * 41 + j + 5000) - .5)]));
  const faces = quads(N, N + 1, false), cell = faces.map(f => (Math.floor(f[0] / (N + 1)) >> 1) * 100 + (f[0] % (N + 1) >> 1)), goblet = c => mulb(c * 3 + 11) < .17, middle = c => [MID[0] - W + (Math.floor(c / 100) + .5) * C, MID[2] - W + (c % 100 + .5) * C], cells = [...new Set(cell)], centre = new Map(cells.map(c => [c, middle(c)]));
  const LINING = [240, 138, 122], SLIME = [214, 224, 246], lit = new Map(cells.map(c => [c, goblet(c) ? SLIME : LINING]));
  const floor = { pts, faces, grain: grain(faces.length), sign: sign(pts, faces, (f, c) => [c[0], c[1] + 1, c[2]]), colour: (col, i) => lit.get(cell[i]) };
  const ball = []; for (let i = 0; i <= 8; i++) for (let j = 0; j < 12; j++){ const a = Math.PI * clamp(i / 8, .0005, .9995), b = 2 * Math.PI * j / 12; ball.push(fixed([MID[0] + R * Math.sin(a) * Math.cos(b), MID[1] + R * Math.cos(a), MID[2] + R * Math.sin(a) * Math.sin(b)])); }
  const sky = quads(8, 12), dome = { pts: ball, faces: sky, behind: true, grain: grain(sky.length), sign: sign(ball, sky, () => MID), colour: () => SKY }, holds = p => Math.min(p[1] - .34 * Z, R * Z - Math.hypot(...v3.sub(p, v3.mul(MID, Z))));

  /* the inner mucus: three nets, one above the other, and nothing in them but the mucus that rises from the goblet cells */
  const M = 15, NET = 7.8, nets = [.4, .7, 1].map(y => ({ y, at: Array.from({ length: M * M }, (_, k) => [(Math.floor(k / M) / (M - 1) - .5) * NET + .6 * (mulb(k * 3 + y * 100) - .5), MID[2] + (k % M / (M - 1) - .5) * NET + .6 * (mulb(k * 3 + 1 + y * 100) - .5)]) })), s = [0, 0, 0], X = new Float32Array(M * M), Y = new Float32Array(M * M), D = new Float32Array(M * M), springs = cells.filter(goblet).map(middle).filter(([x, z]) => Math.hypot(x, z + 1) < 3).slice(0, plumes);
  const mucus = { p: [0, 0, 0], room: "lining", size: 1, through: true, paint(ctx, q){
    const F = q.r * q.d, e = scene.view.eye, put = (x, y, z) => { x = x * Z - e.p[0]; y = y * Z - e.p[1]; z = z * Z - e.p[2]; const d = x * e.f[0] + y * e.f[1] + z * e.f[2], k = F / Math.max(d, .05); s[0] = q.x + (x * e.r[0] + y * e.r[1] + z * e.r[2]) * k; s[1] = q.y - (x * e.u[0] + y * e.u[1] + z * e.u[2]) * k; s[2] = d; return s; };
    /* the cells: their borders and nuclei, and the light in those that take up butyrate */
    const spot = (i, j) => { const p = pts[i * (N + 1) + j].fixed; return put(p[0], p[1], p[2]); }; ctx.beginPath(); for (let i = 0; i <= N; i += 2) for (const flip of [0, 1]){ let on = false; for (let j = 0; j <= N; j += 2){ const [x, y, d] = flip ? spot(j, i) : spot(i, j); if (d < .12){ on = false; continue; } if (on) ctx.lineTo(x, y); else ctx.moveTo(x, y); on = true; } }
    ctx.lineJoin = "round"; ctx.globalAlpha = .4; ctx.strokeStyle = "#6d2b30"; ctx.lineWidth = Math.max(.8, F * .006); ctx.stroke();
    if (under) under(ctx, { cells, goblet, round(c, size, y){ const [x, z] = centre.get(c); put(x, y, z - size); const b = s[1]; put(x, y, z); if (s[2] < .15) return 0; const k = size * Z * F / s[2]; ctx.moveTo(s[0] + k, s[1]); ctx.ellipse(s[0], s[1], k, Math.max(k * .3, Math.abs(b - s[1])), 0, 0, 7); return s[2]; } }, now);
    ctx.globalAlpha = .42; ctx.fillStyle = "#7c3550"; ctx.beginPath(); for (const c of cells) if (!goblet(c)){ const [x, z] = centre.get(c), [a, b, d] = put(x, .32, z), k = .15 * Z * F / d; if (d > .15){ ctx.moveTo(a + k, b); ctx.ellipse(a, b, k, k * .62, 0, 0, 7); } } ctx.fill();
    springs.forEach(([x, z], i) => { for (let k = 0; k < 4; k++){ const u = (now * 1.6 + k / 4 + mulb(i + 70)) % 1, [a, b, d] = put(x + .12 * Math.sin(k * 2 + i), .2 + .85 * u, z); if (d < .15) continue; ctx.globalAlpha = .5 * smooth(0, .15, u) * (1 - smooth(.6, 1, u)); ctx.fillStyle = "#dfe8f6"; ctx.beginPath(); ctx.arc(a, b, (.1 + .26 * u) * Z * F / d, 0, 7); ctx.fill(); } });
    const left = slime(now); if (left > .02) for (const { y, at } of nets){
      for (let k = 0; k < M * M; k++){ const [x, z] = at[k]; put(x, y + .05 * Math.sin(x * 2 + z * 3 + now * 9), z); X[k] = s[0]; Y[k] = s[1]; D[k] = s[2]; }
      ctx.beginPath(); for (let i = 0; i < M - 1; i++) for (let j = 0; j < M - 1; j++){ const k = i * M + j; if (Math.min(D[k], D[k + 1], D[k + M], D[k + M + 1]) < .12) continue; ctx.moveTo(X[k], Y[k]); ctx.lineTo(X[k + 1], Y[k + 1]); ctx.lineTo(X[k + M + 1], Y[k + M + 1]); ctx.lineTo(X[k + M], Y[k + M]); ctx.closePath(); }
      ctx.globalAlpha = .1 * left; ctx.fillStyle = "#cfe0f5"; ctx.fill();
      /* its threads, bent through the middles between the points */
      ctx.beginPath(); for (const [a, b] of [[M, 1], [1, M]]) for (let i = 0; i < M; i++){ let on = false; for (let j = 0; j < M - 1; j++){ const k = i * a + j * b, m = k + b; if (D[k] < .12 || D[m] < .12){ on = false; continue; } const x = (X[k] + X[m]) / 2, y = (Y[k] + Y[m]) / 2; if (on) ctx.quadraticCurveTo(X[k], Y[k], x, y); else ctx.moveTo(x, y); on = true; } }
      ctx.lineCap = "round"; ctx.strokeStyle = "#e4eeff"; for (const [wide, k] of [[.016, .1], [.005, .24]]){ ctx.globalAlpha = (y === 1 ? k : k * .6) * left; ctx.lineWidth = Math.max(.7, F * wide * Z); ctx.stroke(); }
    }
    if (over) over(ctx, put, F, now);
    ctx.globalAlpha = 1;
  } };
  /* bacteria in the outer mucus, clear of the way */
  const pick = Microbe.picker(groups, mix), scene = { rooms: [{ id: "lining", meshes: [dome, floor], colour: () => HAZE, holds }], portals: [], doors: [], path, position, roomAt: () => "lining", start: 0, end: T, lag: LAG, ahead: .6 * Z, up: [0, 1, 0], place, Z, floor: { pts, N, cells, goblet, lit },
    /* for acts: a molecule, and where it is now */
    dot: (size, c) => Microbe.dot("lining", size * Z, c), set(list, d, x, y, z, a = 1){ d.p[0] = x * Z; d.p[1] = y * Z; d.p[2] = z * Z; d.alpha = a; if (a > .02) list.push(d); }, rest(){}, pose(t){ now = t;}, clearance: (id, p) => holds(p), stops: stops(T), sprites };
  const dwellers = []; for (let i = 0; dwellers.length < dwell && i < 400; i++){ const a = 6.2832 * mulb(i * 17 + 1), r = 3.6 * Math.sqrt(mulb(i * 17 + 2)), p = [r * Math.cos(a), 1.3 + 2.6 * Math.pow(mulb(i * 17 + 3), 1.3), MID[2] + r * Math.sin(a)]; if (Math.hypot(...v3.sub(p, MID)) > R - .4) continue; let near = 9; for (let s = 0; s <= path.length; s += .08) near = Math.min(near, Math.hypot(...v3.sub(v3.mul(p, Z), path.at(s)))); if (near < .3) continue;
    const u = dwellers.length / dwell, g = pick((i * .618034) % 1), w = 6.28 * mulb(i * 17 + 4), c = 2 * mulb(i * 17 + 5) - 1; dwellers.push(Microbe.one({ scene, room: "lining", a: [Math.cos(w), c, Math.sin(w)], l: g.rod ? .065 + .05 * mulb(i * 17 + 6) : 0, w: g.rod ? .075 : .1, colour: R3D.cmix(g.colour, HAZE, .25), ...(live && { alpha: t => live(t, u) }), at(t, q){ for (let k = 0; k < 3; k++) q[k] = (p[k] + .05 * Math.sin(t * 9 + w + k * 2)) * Z; } })); }
  const act = acts(scene), shown = [];
  function sprites(t){ const e = scene.view.eye; shown.length = 0; for (let k = 0; k < 3; k++) mucus.p[k] = e.p[k] + e.f[k] * 8; shown.push(mucus); for (const d of dwellers) shown.push(d.move(t)); for (const s of act(t)) shown.push(s); return shown; }
  return scene;
}
