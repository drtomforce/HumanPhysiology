/* The gut's own building part: the stomach. */
const Rooms = (() => {
  const base = Build((q, P, i) => q.own(P, i)), { v3, fixed, quads, grain, colour } = base, S = GutShape;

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
  return { ...base, bowel: base.stretch, stomach };
})();
