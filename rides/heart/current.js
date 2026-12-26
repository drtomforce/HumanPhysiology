/* The electric current's ride. The traveller is the wavefront, not a particle. Every arrival comes from the conduction
   model (anatomy.js and model.js): the atria and the wires after the P wave starts, the ventricles after the QRS starts.
   rest: the scenes after the atria (current-healthy.js, current-block.js) */
function currentRide(rest, block = false){
  const { A, v3, place, read } = Rooms, { GLOW, flash, halo } = Fibres, mix = R3D.cmix, W = A.wires;
  /* the beat to ride: an impulse from the SA node with its beat of the ventricles, or in the block the junction's own */
  const pulses = Recording.pulses, P = block ? pulses.find(p => Recording.beats.some(v => v - p.t > .25 && v - p.t < .5)) : pulses.find(p => p.t > .3);
  const V = Recording.beats.find(v => v > P.t + (block ? .2 : 0)) - P.t;
  /* shown at 300 times slower: ten units of ride time for each real one, at the rides' usual 30 */
  const K = 10, AV = .045, HIS = V - .045, FORK = V - .03;
  Recording.show(P.t + V + .01); const QT = Heart.qtFor(Heart.S.V.filter(v => v.t <= Heart.S.t).at(-1).rr || .88);

  /* where the wave is in a wire, 0 to 1, by the time since the SA node fired */
  const head = (w, t) => ({ inter: () => t / .045, bach: () => t / .05, his: () => (t - HIS) / .015, branch: () => ((t - FORK) / .03 - w.from) / (w.to - w.from), purkinje: () => (t - V) / .03 })[w.leg]();
  const point = (w, x, where = A.rest) => { const i = clamp(x) * (w.n - 1), k = Math.min(w.n - 2, Math.floor(i)), a = where(w.S[k]), b = where(w.S[k + 1]); return a.map((v, j) => lerp(v, b[j], i - k)); };
  const line = list => list.flatMap(w => w.S.map(q => A.rest(q)));

  /* --- in a chamber: along a wire under its lining, while the walls light up behind the wave --- */
  /* onto the lining, and k of the way out from the chamber's middle */
  const onWall = (q, k) => q.atrium ? { atrium: q.atrium, d: q.d.map(x => x / .94 * k) } : A.wallPoint(q.u, k * A.endo(q.u, q.phi), q.phi);
  function chamber({ house, id, from, end, times, wave, wires, way, keys, lag, watch, up, front, stops, spots = [] }){
    let now = 0; const real = t => from + t / K, room = house.rooms.find(r => r.id === id);
    const lit = room.meshes.map(m => { const at = m.pts.map(times); return m.faces.map(f => at[f[0]] == null ? null : f.reduce((s, k) => s + at[k] / 4, 0)); });
    const meshes = room.meshes.map((m, n) => ({ ...m, colour: (col, i) => { const base = room.colour(col), at = lit[n][i]; if (at == null) return mix(base, col.valve, .35); const d = now - at; return d < -.003 ? base : mix(mix(base, wave, .62 * smooth(-.003, 0, d)), GLOW, .8 * flash(d, .022)); } }));
    /* the wires show through the lining. Those of thin fibres are left thin */
    const drawn = wires.map(w => ({ w, S: w.S.map(q => q.atrium && q.atrium !== id || q.mix ? null : onWall(q, q.atrium ? .87 : .97)) }));
    const strands = () => drawn.flatMap(({ w, S }) => { const out = [], x = head(w, now), dur = { inter: .045, bach: .05, branch: .03 * (w.to - w.from), purkinje: .03 }[w.leg]; for (let i = 0; i < w.n - 1; i++) if (S[i] && S[i + 1]){ const d = (x - (i + .5) / (w.n - 1)) * dur, g = flash(d, .03); out.push({ a: read(S[i]), b: read(S[i + 1]), w: w.w * .8, plain: true, colour: mix(Fibres.GOLD, GLOW, g), glow: g }); } return out; });
    /* valves and cords belong to that moment of the beat too */
    const beat = t => P.t + real(t); for (const p of house.portals) if (p.valve){ const open = p.valve.open; p.valve.open = t => open(beat(t)); }
    const path = Ride.makePath(way, place), stop = path.stop, position = Ride.curve(keys(stop).map(([t, s]) => [(t - from) * K, s])), roomAt = () => id;
    const sprites = () => [...drawn.flatMap(({ w, S }) => { const x = head(w, now); if (x < 0 || x > 1.15) return []; const i = Math.round(clamp(x) * (w.n - 1)); if (!S[i]) return []; const mine = front(now)[0] === w; return [{ p: read(onWall(w.S[i], w.S[i].atrium ? .85 : .94)), room: id, size: mine ? .17 : .07, through: true, paint: (ctx, q) => halo(ctx, q.x, q.y, q.r, 1 - smooth(1, 1.15, x)) }]; }),
      ...spots.map(({ at, r, on }) => ({ p: read(at), room: id, size: r, through: true, paint(ctx, q){ const g = on(now); halo(ctx, q.x, q.y, q.r * 2.6, g); ctx.fillStyle = R3D.rgbs(mix(Fibres.GOLD, GLOW, g)); ctx.beginPath(); ctx.ellipse(q.x, q.y, q.r, q.r * .7, .4, 0, 7); ctx.fill(); } }))];
    const later = o => ({ strands: t => o.strands(beat(t)) });
    return { rooms: house.rooms.map(r => r === room ? { ...r, meshes, objects: [...(r.objects || []).map(later), { strands }] } : r.objects ? { ...r, objects: r.objects.map(later) } : r), portals: house.portals, path, position, roomAt, doors: [], stops: stops.map(([id, t]) => ({ id, t: (t - from) * K })), start: 0, end: (end - from) * K, lag, ahead: .3, up, place, aim: watch && (t => { const [w, x] = front(real(t)); return point(w, x, read); }),
      clearance: house.clearance, rest: () => A.setPose(1, 0, 0), pose(t){ now = real(t); Recording.pose(P.t + now); }, sprites, travellerSize: .01, drawTraveller(){}, front, map: { line: line(front.wires), at: t => { const [w, x] = front(real(t)); return point(w, x); } } };
  }
  /* which wire the ride is in, and how far along */
  const along = (...list) => Object.assign(t => { const w = list.find(w => head(w, t) < 1) || list.at(-1); return [w, clamp(head(w, t))]; }, { wires: list });

  const inner = k => q => onWall(q, k), sa = A.rest(A.SA), saGlow = t => Math.max(0, 1 - smooth(0, .03, t));
  const first = W[0], atrial = q => { const p = q.atrium ? A.rest(q) : read(q); return .085 * Math.min(1, Math.hypot(...v3.sub(p, sa)) / 1.72); };
  const atria = chamber({ house: RightHeart, id: "ra", from: 0, end: AV, times: atrial, wave: [255, 154, 60], wires: W.slice(0, 4), front: along(first),
    way: [...[[.23, .28, -.28], [-.38, -.17, -.32], [-.02, .03, -.01]].map(d => ({ atrium: "ra", d })), ...[[2, .05], [5, .1], [8, .22], [11, .32], [15, .45]].map(([i, k]) => inner(k)(first.S[i]))],
    keys: s => [[0, s[2]], ...[2, 5, 8, 11, 15].map((i, k) => [i / 15 * .045, s[3 + k]])], lag: .3, up: [0, 0, 1],
    spots: [{ at: A.atrialPoint("ra", [.12, .4, .16], .86), r: .05, on: saGlow }, { at: A.atrialPoint("ra", [.40, -.36, -.17], .86), r: .045, on: t => smooth(.04, .045, t) }], stops: [["saNode", 0], ["bachmann", .01], ["internodal", .024]] });

  /* --- the AV node and the bundle --- */
  const { NODE } = Fibres, creep = .5, his = W[4], nodeMap = f => ({ line: line([his]), at: t => point(his, f(t)) });
  const passed = (t, z) => z < NODE ? AV + (V - .045 - AV) * clamp((z - creep) / (NODE - creep), -1) : HIS + .015 * (z - NODE) / (Fibres.FORK - NODE);
  const parts = [{ trip: atria, real: 0, lasts: AV, kind: "atria", say: (u, since) => since < .012 ? "the light is the front of a wave, not a particle: each cell sets off the next, and no single charge makes this trip" : "muscle the wave has reached stays lit · blood left out" }];
  const { parts: after, ...more } = rest({ P, V, K, AV, HIS, FORK, QT, head, along, inner, chamber, his, nodeMap, passed, creep, W }); parts.push(...after);
  const ride = joinScenes(parts), { sceneAt, clock, local } = ride, slow = t => 30 / parts[sceneAt(t)].rate;
  const n = x => x > 999 ? (Math.round(x / 100) * 100).toLocaleString("en") : String(Math.round(x / 10) * 10);
  const state = t => parts[sceneAt(t)].say(local(t), clock(t));
  return Object.assign(ride, more, { digits: 3, wiring: true, state, beatAt: t => P.t + clock(t), slowAt: (t, speed) => n(slow(t) / speed), P, V, QT });
}
