/* Red blood cells: how one looks at any saturation, and how they travel through the heart and through a capillary. */
const Cells = (() => {
  const { v3 } = R3D;
  /* Saturation, as for the body's red cell coming back from an arm: arterial blood is 97.5% saturated at rest and the
     arm takes 30% of it (index.html, extract.arms and venSat). satCol is that page's colour for each value. */
  const ARTERIAL = 97.5, VENOUS = ARTERIAL * (1 - .3);
  const RED = R3D.rgb("#d63340"), BLUE = R3D.rgb("#5a68bd"), satCol = sat => { const t = clamp((sat - 40) / 56); return R3D.cmix(BLUE, RED, t * t * (3 - 2 * t)); };

  /* a red cell: a disc, thinner in the middle. tilt: 1 facing us, 0 edge-on */
  function paintCell(ctx, { x, y, r }, sat, turn, tilt, mine = false){
    const c = satCol(sat), flat = Math.max(.34, Math.abs(tilt));
    ctx.save(); ctx.translate(x, y);
    if (mine){ const halo = ctx.createRadialGradient(0, 0, r * .8, 0, 0, r * 1.9); halo.addColorStop(0, "rgba(255,240,205,.5)"); halo.addColorStop(1, "rgba(255,240,205,0)"); ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, 0, r * 1.9, 0, 7); ctx.fill(); }
    ctx.rotate(turn); ctx.scale(1, flat);
    const body = ctx.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r); body.addColorStop(0, R3D.rgbs(c, 1.25)); body.addColorStop(.7, R3D.rgbs(c, 1)); body.addColorStop(1, R3D.rgbs(c, .68));
    ctx.fillStyle = body; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
    if (flat > .4){ const dent = ctx.createRadialGradient(r * .08, r * .1, 0, 0, 0, r * .58); dent.addColorStop(0, R3D.rgbs(c, .72)); dent.addColorStop(.7, R3D.rgbs(c, .82)); dent.addColorStop(1, R3D.rgbs(c, 1, 0)); ctx.globalAlpha = Math.min(1, (flat - .4) * 3); ctx.fillStyle = dent; ctx.beginPath(); ctx.arc(0, 0, r * .58, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    if (mine){ ctx.strokeStyle = "rgba(255,246,225,.9)"; ctx.lineWidth = Math.max(1.2, r * .07); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke(); }
    ctx.restore();
  }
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
  /* single file through a capillary. dots: small molecules crossing the wall, { in: oxygen comes in, n, until, spread } */
  function capillary(base, satAt, { oxygenIn = true, spread = 2.6, load = null } = {}){
    const trip = Object.create(base), { path, side, R, speed, busy } = base, GAP = .95;
    trip.travellerSize = .125;
    /* squeezed into the tube, a cell bends like a parachute: from behind, a ring around a hollow */
    trip.drawTraveller = (ctx, q) => { paintCell(ctx, q, satAt(q.t), .3, .93 + .07 * Math.sin(q.t * 40), true); if (load) load(ctx, q); };
    const n = Math.round(176 * busy), dots = Array.from({ length: n }, (_, i) => ({ o2: i < Math.floor(n * .7), t: busy * (.02 + .9 * mulb(i * 5 + 1)), a: (mulb(i * 5 + 2) - .5) * spread, ds: (mulb(i * 5 + 3) - .7) * .3 }));
    trip.sprites = t => {
      const s = base.position(t), out = [];
      for (const k of [-1, 1, 2]){ const at = s + k * GAP; if (at < .05 || at > path.length - .05) continue; const own = t + k * GAP / speed; out.push({ p: path.at(at), room: "capillary", size: .125, paint: (ctx, q) => paintCell(ctx, q, satAt(own), .3 + k, .95) }); }
      for (const d of dots){
        const u = (t - d.t) / .06; if (u <= 0 || u >= 1) continue;
        const inward = d.o2 === oxygenIn ? u : 1 - u, at = s - .06 + d.ds * (1 - inward), c = path.at(at), dir = v3.norm(v3.sub(path.at(at + .05), path.at(at - .05))), n = v3.norm(v3.sub(side, v3.mul(dir, v3.dot(side, dir)))), b = v3.cross(dir, n), way = v3.add(v3.mul(n, Math.cos(d.a)), v3.mul(b, Math.sin(d.a)));
        out.push({ p: v3.add(c, v3.mul(way, lerp(R * .95, R * .35, inward))), room: "capillary", size: .0085, paint(ctx, { x, y, r }){ ctx.globalAlpha = Math.min(1, u * 5, (1 - u) * 5); ctx.fillStyle = d.o2 ? "#fff" : "#6f7780"; ctx.strokeStyle = d.o2 ? "rgba(160,30,40,.75)" : "rgba(255,255,255,.7)"; ctx.lineWidth = Math.max(1, r * .22); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1; } });
      }
      return out;
    };
    return trip;
  }
  return { ARTERIAL, VENOUS, satCol, paintCell, heart, capillary };
})();

/* Several scenes on one ride. parts: { trip, real: seconds since the start when the scene opens, lasts: how long it
   really takes, if that differs from the time it is shown for } */
function joinScenes(parts){
  let sum = 0; for (const p of parts){ p.from = sum; p.shown = p.trip.end - p.trip.start; sum += p.shown; p.to = sum; p.rate = (p.lasts || p.shown) / p.shown; }
  const sceneAt = t => { let i = 0; while (i < parts.length - 1 && t >= parts[i].to) i++; return i; }, local = t => { const p = parts[sceneAt(t)]; return p.trip.start + t - p.from; };
  const clock = t => { const p = parts[sceneAt(t)]; return p.real + (t - p.from) * p.rate; };
  const stops = parts.flatMap(p => p.trip.stops.map(s => ({ id: s.id, t: p.from + s.t - p.trip.start, still: s.still ? p.from + s.still - p.trip.start : 0 })));
  return { scenes: parts.map(p => p.trip), parts, start: 0, end: sum, stops, sceneAt, local, clock };
}
