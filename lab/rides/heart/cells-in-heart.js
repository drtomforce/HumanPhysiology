/* How red blood cells travel through the heart. */
Object.assign(Cells, (() => {
  const { v3 } = R3D, { paintCell } = Cells;
  /* neighbours drifting along in the heart. None reaches a valve before our cell does */
  const MATES = Array.from({ length: 16 }, (_, i) => ({ ds: lerp(-.17, .07, mulb(i * 7 + 1)), a: 6.283 * mulb(i * 7 + 2), off: .035 + .045 * mulb(i * 7 + 3), spin: 4 + 6 * mulb(i * 7 + 4), size: .0095 + .002 * mulb(i * 7 + 5) }));
  function heart(base, sat, load = null, tight = 1){
    const trip = Object.create(base), frame = s => { const d = v3.norm(v3.sub(base.path.at(s + .05), base.path.at(s - .05))), a = v3.norm(v3.cross(d, Math.abs(d[1]) < .9 ? [0, 1, 0] : [1, 0, 0])); return [a, v3.cross(d, a)]; };
    trip.travellerSize = .017;
    trip.drawTraveller = (ctx, q) => { paintCell(ctx, q, sat, .5 + q.t * 3, Math.cos(q.t * 5 + .4), true); if (load) load(ctx, q); };
    trip.sprites = t => MATES.map(m => {
      const s = clamp(base.position(t) + m.ds, .06, base.path.length - .06), [a, b] = frame(s), w = m.a + t * 2, near = Math.min(...base.doors.map(d => Math.abs(d[0] - s)));
      /* they draw together where the way is narrow */
      const off = m.off * tight * lerp(.7, 1, clamp(near / .3));
      return { p: v3.add(base.path.at(s), v3.add(v3.mul(a, Math.cos(w) * off), v3.mul(b, Math.sin(w) * off))), room: base.roomAt(s), size: m.size, paint: (ctx, q) => paintCell(ctx, q, sat, m.a + t * 2, Math.cos(t * m.spin + m.a)) };
    });
    return trip;
  }
  return { heart };
})());
