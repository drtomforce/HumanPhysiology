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

  /* a chamber narrows into each opening: a funnel lines the gap between its wall and the ring. side: +1 above the valve plane, -1 below */
  function funnel(from, r, depth, flare, side){
    const pts = [], n = 5, m = 24; for (let i = 0; i <= n; i++) for (let j = 0; j < m; j++){ const a = 2 * Math.PI * j / m, w = i / n, R = r + flare * w * w; pts.push({ from, shift: [Math.cos(a) * R, side * depth * (w * 1.1 - .1), Math.sin(a) * R] }); }
    const faces = quads(n, m); return { pts, faces, behind: true, sign: sign(pts, faces, (f, c) => { const P = [0, 0, 0]; place(from, P, 0); return [P[0], c[1], P[2]]; }), grain: grain(faces.length) };
  }
  const read = q => { const P = [0, 0, 0]; place(q, P, 0); return P; }, below = (from, d) => ({ from, shift: [0, d, 0] }), colour = k => c => c[k];
  /* the time a position is reached, for a trip that never goes back */
  const reached = (position, start, end) => s => { let a = start, b = end; for (let i = 0; i < 40; i++){ const m = (a + b) / 2; if (position(m) < s) a = m; else b = m; } return (a + b) / 2; };
  const roomOn = (doors, first) => s => { let room = first; for (const [at, , next] of doors) if (s >= at) room = next; return room; };
  return { v3, fixed, place, grain, quads, sign, tube, within, funnel, read, below, colour, reached, roomOn };
}
