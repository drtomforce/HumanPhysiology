/* The heart's own building parts, in heart coordinates: atria and valve cords, beside those of the engine. */
const Rooms = (() => {
  const A = Anatomy, base = Build(A.place), { v3, quads, sign, grain, read } = base;
  /* the inverse of h2w, a rotation */
  const X = A.h2w([1, 0, 0]), Y = A.h2w([0, 1, 0]), Z = A.h2w([0, 0, 1]), turn = p => [v3.dot(p, X), v3.dot(p, Y), v3.dot(p, Z)];
  A.setPose(1, 0, 0);
  /* an atrium as seen from inside, and how deep inside it a point is */
  function atrium(id, NU = 12, NV = 24){
    const { c, r } = A.ATRIA[id], pts = [];
    for (let i = 0; i <= NU; i++) for (let j = 0; j < NV; j++){ const a = Math.PI * clamp(i / NU, .0005, .9995), b = 2 * Math.PI * j / NV; pts.push(A.atrialPoint(id, [Math.sin(a) * Math.cos(b) * r[0], Math.cos(a) * r[1], Math.sin(a) * Math.sin(b) * r[2]], .88)); }
    const faces = quads(NU, NV);
    return { mesh: { pts, faces, sign: sign(pts, faces, () => c), grain: grain(faces.length) }, holds: p => { const k = A.pose.atria * .88; return 1 - Math.pow(p.reduce((s, x, i) => s + Math.pow(Math.abs((x - c[i]) / (r[i] * k)), 2.3), 0), 1 / 2.3); } };
  }
  /* the cords of a valve: each runs from a leaflet's edge to the foot on its own side of the opening */
  function cords(portal, feet, open, n = 9){
    const c = portal.ring.c, [a, b] = portal.across, d = portal.dir, tops = feet.map(read), out = [];
    for (let i = 0; i < n; i++){
      const w = i * 2 * Math.PI / n + .75, side = v3.add(v3.mul(a, Math.cos(w)), v3.mul(b, Math.sin(w))), edge = v3.add(c, v3.add(v3.mul(side, portal.r * lerp(.45, .9, open)), v3.mul(d, portal.r * lerp(.2, .8, open))));
      const foot = tops.reduce((x, y) => v3.dot(v3.norm(v3.sub(y, c)), side) > v3.dot(v3.norm(v3.sub(x, c)), side) ? y : x);
      if (v3.dot(v3.sub(foot, c), side) > 0) out.push({ a: edge, b: foot, w: .004, valve: true });
    }
    return out;
  }
  return { ...base, A, turn, atrium, cords };
})();
