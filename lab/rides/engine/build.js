/* What every organ builds its rooms from: tubes, funnels, and the parts of a mesh. An organ's rooms.js makes its own set:
   const Rooms = Build(place), where place(q, out, i) puts a point of the organ, as it moves, into out from i on.
   Points that stand still ({ fixed }) and points beside another ({ from, shift }) are placed here. */
function Build(organ = null){
  const { v3 } = R3D, fixed = p => ({ fixed: p });
  const place = (q, P, i) => { if (q.fixed) for (let k = 0; k < 3; k++) P[i + k] = q.fixed[k]; else if (q.shift){ place(q.from, P, i); for (let k = 0; k < 3; k++) P[i + k] += q.shift[k]; } else organ(q, P, i); };
  const grain = n => Float32Array.from({ length: n }, (_, i) => .985 + .03 * mulb(i * 13 + n));
  function quads(nu, nv, closed = true){ const f = []; for (let i = 0; i < nu; i++) for (let j = 0; j < (closed ? nv : nv - 1); j++) f.push([i * nv + j, i * nv + (j + 1) % nv, (i + 1) * nv + (j + 1) % nv, (i + 1) * nv + j]); return f; }
  /* give every face the sign that turns it towards a point inside the room */
  function sign(pts, faces, inside){
    const p = pts.map(q => { const P = [0, 0, 0]; place(q, P, 0); return P; });
    return Int8Array.from(faces, (f, i) => { const n = v3.cross(v3.sub(p[f[2]], p[f[0]]), v3.sub(p[f[3]], p[f[1]])), c = f.reduce((s, k) => v3.add(s, v3.mul(p[k], .25)), [0, 0, 0]); return v3.dot(n, v3.sub(inside(f, c), c)) >= 0 ? 1 : -1; });
  }
  function tube(points, radius, nu, nv = 16){
    const line = nu * 3, P = points, at = t => { const x = t * (P.length - 1), i = Math.min(P.length - 2, Math.floor(x)); return R3D.catmull(P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(P.length - 1, i + 2)], x - i); };
    const pts = [], axis = []; let ref = [0, 0, 1];
    for (let i = 0; i <= nu; i++){
      const t = i / nu, c = at(t), d = v3.norm(v3.sub(at(Math.min(1, t + 1 / line)), at(Math.max(0, t - 1 / line))));
      if (Math.abs(v3.dot(d, ref)) > .95) ref = [1, 0, 0];
      const a = v3.norm(v3.sub(ref, v3.mul(d, v3.dot(d, ref)))), b = v3.cross(d, a), r = radius(t); ref = a; axis.push({ c, d, r });
      for (let j = 0; j < nv; j++){ const w = 2 * Math.PI * j / nv; pts.push(fixed(v3.add(c, v3.add(v3.mul(a, Math.cos(w) * r), v3.mul(b, Math.sin(w) * r))))); }
    }
    const faces = quads(nu, nv);
    return { mesh: { pts, faces, sign: sign(pts, faces, f => axis[Math.floor(f[0] / nv)].c), grain: grain(faces.length) }, axis, at };
  }
  const within = (axis, p) => Math.max(...axis.slice(1).map((b, i) => { const a = axis[i], d = v3.sub(b.c, a.c), t = clamp(v3.dot(v3.sub(p, a.c), d) / v3.dot(d, d)); return lerp(a.r, b.r, t) - Math.hypot(...v3.sub(p, v3.add(a.c, v3.mul(d, t)))); }));

  /* A long tube, of which only the rings near the eye exist: they move on with it, a whole ring at a time, so the wall itself
     stands still. Its lumen closes at both ends of what is built, as a relaxed gut's does.
     way: points, radius(s, t): at s along it, folds(s, j): how much a point on the ring stands in or out, tones(colours, x, j): the wall's colour at such a point, if it changes; x: { s, c: the middle, a, b: across } */
  function stretch({ way, radius, folds = () => 1, back = .7, ahead = 1.9, step = .055, sides = 14, tones = null }){
    const path = Ride.makePath(way.map(fixed), place); path.read();
    const n = Math.floor(path.length / step), axis = []; let ref = [0, 0, 1];
    for (let i = 0; i <= n; i++){ const s = i * step, c = path.at(s), d = v3.norm(v3.sub(path.at(s + .02), path.at(s - .02))); if (Math.abs(v3.dot(d, ref)) > .95) ref = [1, 0, 0]; const a = v3.norm(v3.sub(ref, v3.mul(d, v3.dot(d, ref)))); ref = a; axis.push({ c, d, a, b: v3.cross(d, a), s }); }
    const rows = Math.min(n, Math.round((back + ahead) / step)), R = new Float32Array(rows + 1), cos = Array.from({ length: sides }, (_, j) => [Math.cos(2 * Math.PI * j / sides), Math.sin(2 * Math.PI * j / sides)]); let first = 0;
    const pts = []; for (let r = 0; r <= rows; r++) for (let j = 0; j < sides; j++) pts.push({ own(P, i){ const x = axis[first + r], k = R[r] * folds(x.s, j), [p, q] = cos[j]; for (let m = 0; m < 3; m++) P[i + m] = x.c[m] + (x.a[m] * p + x.b[m] * q) * k; } });
    const faces = quads(rows, sides), light = new Float32Array(faces.length), mesh = { pts, faces, sign: new Int8Array(faces.length).fill(1), grain: light };
    /* the way the ring turns decides which side of a face is the inside */
    { const x = axis[0], p = cos[0], q = cos[1], at = (c, w) => v3.add(c, v3.add(v3.mul(x.a, w[0]), v3.mul(x.b, w[1]))), far = v3.add(x.c, x.d), A = at(x.c, p), B = at(x.c, q), Q = at(far, q), D = at(far, p), nrm = v3.cross(v3.sub(Q, A), v3.sub(D, B)); mesh.sign.fill(v3.dot(nrm, v3.sub(x.c, A)) > 0 ? 1 : -1); }
    if (tones){ let known = null, list = null; mesh.colour = (col, i) => { if (known !== col){ known = col; list = axis.flatMap(x => cos.map((_, j) => tones(col, x, j))); } return list[first * sides + i]; }; }
    const ends = (s, from, to) => smooth(from, from + .3, s) * smooth(0, .12, s) * (1 - smooth(to - .45, to, s)) * (1 - smooth(n * step - .12, n * step, s));
    function pose(eye, t){
      first = clamp(Math.round((eye - back) / step), 0, n - rows); const from = first ? first * step : -1, to = first < n - rows ? (first + rows) * step : 1e3;
      for (let r = 0; r <= rows; r++) R[r] = Math.max(.002, radius((first + r) * step, t) * ends((first + r) * step, from, to));
      for (let f = 0; f < light.length; f++) light[f] = .97 + .06 * mulb((first * sides + f) * 7 + 3);
    }
    const holds = p => { let best = 1e9, k = 0; for (let r = 0; r <= rows; r++){ const d = Math.hypot(...v3.sub(p, axis[first + r].c)); if (d < best){ best = d; k = r; } } return R[k] * folds(axis[first + k].s, 0) - best; };
    return { mesh, path, pose, holds, axis };
  }

  /* a chamber narrows into each opening: a funnel lines the gap between its wall and the ring. side: +1 above the valve plane, -1 below */
  function funnel(from, r, depth, flare, side){
    const pts = [], n = 5, m = 24; for (let i = 0; i <= n; i++) for (let j = 0; j < m; j++){ const a = 2 * Math.PI * j / m, w = i / n, R = r + flare * w * w; pts.push({ from, shift: [Math.cos(a) * R, side * depth * (w * 1.1 - .1), Math.sin(a) * R] }); }
    const faces = quads(n, m); return { pts, faces, behind: true, sign: sign(pts, faces, (f, c) => { const P = [0, 0, 0]; place(from, P, 0); return [P[0], c[1], P[2]]; }), grain: grain(faces.length) };
  }
  const read = q => { const P = [0, 0, 0]; place(q, P, 0); return P; }, below = (from, d) => ({ from, shift: [0, d, 0] }), colour = k => c => c[k];
  /* the time a position is reached, for a trip that never goes back */
  const reached = (position, start, end) => s => { let a = start, b = end; for (let i = 0; i < 40; i++){ const m = (a + b) / 2; if (position(m) < s) a = m; else b = m; } return (a + b) / 2; };
  const roomOn = (doors, first) => s => { let room = first; for (const [at, , next] of doors) if (s >= at) room = next; return room; };
  return { v3, fixed, place, grain, quads, sign, tube, stretch, within, funnel, read, below, colour, reached, roomOn };
}
