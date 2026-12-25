/* The gut's own building parts: a stretch of bowel that is only built around the eye, and the stomach. */
const Rooms = (() => {
  const base = Build((q, P, i) => q.own(P, i)), { v3, fixed, quads, grain, colour } = base, S = GutShape;

  /* A long tube, of which only the rings near the eye exist: they move on with it, a whole ring at a time, so the wall itself
     stands still. Its lumen closes at both ends of what is built, as a relaxed gut's does.
     way: points, radius(s, t): at s along it, folds(s, j): how much a point on the ring stands in or out */
  function bowel({ way, radius, folds = () => 1, back = .7, ahead = 1.9, step = .055, sides = 14 }){
    const path = Ride.makePath(way.map(fixed), base.place); path.read();
    const n = Math.floor(path.length / step), axis = []; let ref = [0, 0, 1];
    for (let i = 0; i <= n; i++){ const s = i * step, c = path.at(s), d = v3.norm(v3.sub(path.at(s + .02), path.at(s - .02))); if (Math.abs(v3.dot(d, ref)) > .95) ref = [1, 0, 0]; const a = v3.norm(v3.sub(ref, v3.mul(d, v3.dot(d, ref)))); ref = a; axis.push({ c, d, a, b: v3.cross(d, a), s }); }
    const rows = Math.min(n, Math.round((back + ahead) / step)), R = new Float32Array(rows + 1), cos = Array.from({ length: sides }, (_, j) => [Math.cos(2 * Math.PI * j / sides), Math.sin(2 * Math.PI * j / sides)]); let first = 0;
    const pts = []; for (let r = 0; r <= rows; r++) for (let j = 0; j < sides; j++) pts.push({ own(P, i){ const x = axis[first + r], k = R[r] * folds(x.s, j), [p, q] = cos[j]; for (let m = 0; m < 3; m++) P[i + m] = x.c[m] + (x.a[m] * p + x.b[m] * q) * k; } });
    const faces = quads(rows, sides), light = new Float32Array(faces.length), mesh = { pts, faces, sign: new Int8Array(faces.length).fill(1), grain: light };
    /* the way the ring turns decides which side of a face is the inside */
    { const x = axis[0], p = cos[0], q = cos[1], at = (c, w) => v3.add(c, v3.add(v3.mul(x.a, w[0]), v3.mul(x.b, w[1]))), far = v3.add(x.c, x.d), A = at(x.c, p), B = at(x.c, q), Q = at(far, q), D = at(far, p), nrm = v3.cross(v3.sub(Q, A), v3.sub(D, B)); mesh.sign.fill(v3.dot(nrm, v3.sub(x.c, A)) > 0 ? 1 : -1); }
    const ends = (s, from, to) => smooth(from, from + .3, s) * smooth(0, .12, s) * (1 - smooth(to - .45, to, s)) * (1 - smooth(n * step - .12, n * step, s));
    function pose(eye, t){
      first = clamp(Math.round((eye - back) / step), 0, n - rows); const from = first ? first * step : -1, to = first < n - rows ? (first + rows) * step : 1e3;
      for (let r = 0; r <= rows; r++) R[r] = Math.max(.002, radius((first + r) * step, t) * ends((first + r) * step, from, to));
      for (let f = 0; f < light.length; f++) light[f] = .97 + .06 * mulb((first * sides + f) * 7 + 3);
    }
    const holds = p => { let best = 1e9, k = 0; for (let r = 0; r <= rows; r++){ const d = Math.hypot(...v3.sub(p, axis[first + r].c)); if (d < best){ best = d; k = r; } } return R[k] * folds(axis[first + k].s, 0) - best; };
    return { mesh, path, pose, holds, axis };
  }

  /* the stomach. narrow(u, t): how much a ring of it is squeezed, 0 to 1 */
  function stomach({ narrow = () => 0, volume, rows = 34, sides = 18 }){
    const f = Array.from({ length: rows + 1 }, (_, i) => S.ring(clamp((i - 1) / (rows - 2)))), cos = Array.from({ length: sides }, (_, j) => { const w = 2 * Math.PI * j / sides; return [Math.cos(w), Math.sin(w), 1 + .045 * Math.cos(6 * w)]; }), q = new Float32Array(rows + 1), end = i => i === 0 || i === rows ? .001 : 1; let girth = 1;
    const c = f.map(() => [0, 0, 0]), half = f.map(() => [0, 0]);
    const pts = []; for (let i = 0; i <= rows; i++) for (let j = 0; j < sides; j++) pts.push({ own(P, k){ const [x, y, fold] = cos[j], w = q[i] * lerp(1, fold, f[i].stretch), p = S.toRide(S.gastric(f[i], girth, x * w, y * w)); P[k] = p[0]; P[k + 1] = p[1]; P[k + 2] = p[2]; } });
    function pose(t){ girth = S.girth(volume); f.forEach((r, i) => { q[i] = (1 - narrow(r.u, t)) * end(i); c[i] = S.toRide(S.gastric(r, girth, 0, 0)); const k = (1 + (girth - 1) * r.stretch) / S.K; half[i] = [r.a * k * q[i], Math.max(6, r.a * .82) * k * q[i]]; }); }
    pose(0);
    const faces = quads(rows, sides), mesh = { pts, faces, sign: base.sign(pts, faces, face => c[clamp(Math.floor(face[0] / sides), 3, rows - 3)]), grain: grain(faces.length) };
    /* at the sharp inner bend neighbouring rings cross, and the few faces there fold over: they are drawn from both sides */
    { const main = Math.sign(mesh.sign.reduce((a, b) => a + b, 0)), bent = faces.map((_, i) => i).filter(i => i >= 3 * sides && i < 6 * sides && Math.abs(i % sides - 5) < 2 /* in the dome, away from the lower sphincter */ || [-1, 0, 1].some(d => [i + d, i + d - sides, i + d + sides].some(k => mesh.sign[k] === -main))); mesh.faces = [...faces, ...bent.map(i => faces[i])]; mesh.sign = Int8Array.from([...faces.map(() => main), ...bent.map(() => -main)]); mesh.grain = Float32Array.from([...mesh.grain, ...bent.map(i => mesh.grain[i])]); }
    /* how far a point is from the wall: in the plane of the ring that passes nearest to it */
    const holds = p => { let best = -1; for (let i = 1; i < rows; i++){ const d = v3.sub(p, c[i]), x = d[0] * f[i].e[0] + d[1] * f[i].e[1], off = Math.abs(d[1] * f[i].e[0] - d[0] * f[i].e[1]); if (off < .12){ const [a, b] = half[i]; best = Math.max(best, (1 - Math.hypot(x / a, d[2] / b)) * Math.min(a, b)); } } return best; };
    return { mesh, pose, holds, centre: u => S.toRide(S.gastric(S.ring(u), S.girth(volume), 0, 0)), at: (u, side, front) => S.toRide(S.gastric(S.ring(u), S.girth(volume), side, front)) };
  }
  return { ...base, bowel, stomach };
})();
