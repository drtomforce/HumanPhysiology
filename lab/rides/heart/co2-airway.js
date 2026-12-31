/* The way out: up a main bronchus and the windpipe, between the vocal folds, and through the nose into the open air.
   In the windpipe 1 is about 3 cm, in the nose about 2 cm. */
const Airway = (() => {
  const { v3, fixed, place, tube, within, colour } = Rooms, M = Molecules;
  /* on the map of the chest: bronchus, fork, throat */
  const MAP = [[1.3, 1.31, 0], [1.28, 2.14, 0], [1.83, 3.09, 0]];
  const along = (a, b) => u => a.map((v, k) => lerp(v, b[k], u));
  /* the other molecules of the breath, drifting along: nitrogen, some oxygen, a little more CO₂ */
  const breath = (trip, spread) => {
    const gas = Array.from({ length: 26 }, (_, i) => ({ ds: 1.7 * mulb(i * 7 + 1) - .2, a: 6.283 * mulb(i * 7 + 2), r: spread * Math.sqrt(mulb(i * 7 + 3)), w: 6 * mulb(i * 7 + 4), o2: i % 6 === 0 }));
    trip.sprites = t => gas.map(g => { const s = trip.position(t) + g.ds; if (s < .1 || s > trip.path.length - .1) return null;
      const c = trip.path.at(s), d = v3.norm(v3.sub(trip.path.at(s + .05), trip.path.at(s - .05))), a = v3.norm(v3.cross(d, Math.abs(d[1]) < .9 ? [0, 1, 0] : [1, 0, 0])), b = v3.cross(d, a), w = g.a + t * 2;
      return { p: v3.add(c, v3.add(v3.mul(a, Math.cos(w) * g.r), v3.mul(b, Math.sin(w) * g.r))), room: trip.roomAt(s), size: .011, through: true, paint: (ctx, q) => M.oxygen(ctx, q.x, q.y, q.r, g.w + t * 16, 1, false, g.o2 ? M.CLEAR : "#7f93b8") }; }).filter(Boolean);
    return trip;
  };
  /* rings of cartilage stand out as pale bands */
  const ringed = (mesh, sides, step) => { mesh.colour = (col, i) => R3D.cmix(col.airway, col.cartilage, Math.floor(i / sides) % step ? 0 : .5); return mesh; };

  function windpipe(marker){
    const END = 1, LAG = .32, W = .3, B = .19, FORK = -1.25, TOP = -4.35;
    const way = [[-1.0, -.75, .9], [-.66, -.5, .35], [-.36, -.27, -.3], [-.1, -.07, -.95], [0, 0, -1.7], [0, 0, -2.6], [0, .02, -3.5], [0, .04, TOP], [0, .1, -5], [0, .3, -5.6], [0, .85, -6.1], [0, 1.6, -6.3]];
    /* it begins round a bend behind the start, so its open end is never seen */
    const pipe = tube([[-1.2, -2, 1.9], [-1.4, -1.4, 1.9], [-1.3, -.95, 1.45], ...way], t => lerp(B, W, smooth(.34, .48, t)) * (1 - .3 * gauss(t, .717, .024)), 66, 16);
    /* the other lung's main bronchus joins from the side */
    const dir = v3.norm([.8, -.45, .75]), side = tube([[.02, -.02, FORK - .15], v3.add([.02, -.02, FORK - .15], v3.mul(dir, .5)), v3.add([.02, -.02, FORK - .15], v3.mul(dir, 1.5)), v3.add([.02, -.3, FORK - .15], v3.mul(dir, 2.2)), v3.add([-.3, -.9, FORK - .1], v3.mul(dir, 2.6)), v3.add([-.8, -1.4, FORK], v3.mul(dir, 2.6))], () => B * .92, 20, 14);
    const gate = v3.add([.02, -.02, FORK - .15], v3.mul(dir, .24));
    /* the vocal folds: from one point in front to the two cartilages behind, drawn apart for the breath */
    const folds = [-1, 1].map(s => ({ a: [.0 + s * .012, W * .74, TOP], b: [s * W * .5, -W * .55, TOP], w: .06, plain: false, colour: [250, 240, 226] }));
    const rooms = [{ id: "pipe", meshes: [ringed(pipe.mesh, 16, 2)], colour: colour("airway"), objects: [{ strands: t => position(t) > sFork ? folds : [] /* before the bend they are out of sight */ }], holds: p => within(pipe.axis, p) }, { id: "other", meshes: [side.mesh], colour: colour("airway"), holds: p => within(side.axis, p) }];
    const portals = [{ id: "fork", rooms: ["pipe", "other"], centre: fixed(gate), towards: fixed(v3.add(gate, dir)), r: B * .8 }];
    const path = Ride.makePath(way.map(fixed), place), sFork = path.stop[3], position = Ride.curve([[0, LAG + .1], [.36, sFork + .1], [.8, path.stop[7] + .1], [END, path.length - 2.1]]), whole = [along(MAP[0], MAP[1]), along(MAP[1], MAP[2])];
    const map = t => { const s = position(t); return s < sFork ? whole[0](clamp(s / sFork)) : whole[1](clamp((s - sFork) / (path.length - sFork))); };
    return breath({ rooms, portals, path, position, doors: [], roomAt: () => "pipe", stops: [{ id: "windpipeOut", t: .36, still: .52 }], start: 0, end: END, lag: LAG, up: [0, 1, 0], place, rest(){}, pose(){}, clearance: (room, p) => rooms[0].holds(p), travellerSize: .021,
      drawTraveller: (ctx, q) => marker(ctx, q, false), map: { line: MAP, at: map } }, W * .7);
  }

  function nose(marker){
    const END = .62, LAG = .3, way = [[-.1, -.9, 1.1], [0, -.35, .7], [0, .02, .1], [0, .1, -.5], [0, .08, -1.1], [0, -.08, -1.7], [0, -.42, -2.12], [0, -.85, -2.35], [0, -1.35, -2.5]], OUT = 6;
    /* a high, narrow passage. Three shelves of the side wall, the conchae, reach into it */
    const inner = [[.3, -2.6, .6], [0, -2.1, 1.1], [-.15, -1.5, 1.3], ...way.slice(0, OUT), [0, -.4, -2.08], [0, -.6, -2.22]], pipe = tube(inner, t => lerp(.3, .2, smooth(.72, .97, t)), 38, 18), n = pipe.axis.length;
    pipe.mesh.pts.forEach((q, i) => { const k = Math.floor(i / 18), c = pipe.axis[k].c, u = k / (n - 1), slim = smooth(.38, .58, u) * (1 - smooth(.84, .95, u)); q.fixed[0] = c[0] + (q.fixed[0] - c[0]) * lerp(1, .62, slim); const up = 1 + .35 * slim; q.fixed[1] = c[1] + (q.fixed[1] - c[1]) * up; });
    const shelves = [.17, .02, -.13].map(h => ({ from: h }));
    const conchae = shelves.map(({ from: h }) => tube([[.21, h + .09, -.1], [.165, h + .1, -.45], [.16, h + .08, -.9], [.2, h, -1.3]], t => .045 * Math.sin(Math.PI * clamp(t, .04, .96)) + .004, 10, 8).mesh);
    for (const m of conchae){ m.sign = m.sign.map(s => -s); m.occludes = m.faces.map(() => true); }
    const sky = tube([[0, -.51, -2.16], [0, -.66, -2.26], [0, -1.0, -2.45], [0, -2.0, -2.9], [0, -2.6, -3.1]], t => t < .1 ? .2 : 1.2 * Math.sin(Math.PI * clamp(t, .1, .999)), 20, 18), door = [0, -.55, -2.19];
    const rooms = [{ id: "nose", meshes: [pipe.mesh, ...conchae], colour: colour("airway"), holds: p => within(pipe.axis, p) * .62 }, { id: "air", meshes: [sky.mesh], colour: () => [400, 425, 440] /* daylight, brighter than the lamp */, holds: p => within(sky.axis, p) }];
    const portals = [{ id: "nostril", rooms: ["nose", "air"], centre: fixed(door), towards: fixed([0, -.75, -2.3]), r: .19 }];
    const path = Ride.makePath([...way.slice(0, OUT), [0, -.4, -2.08], door, [0, -.9, -2.4], [0, -1.5, -2.7], [0, -1.8, -2.84]].map(fixed), place), at = path.stop[7], doors = [[at, "nose", "air"]];
    const position = Ride.curve([[0, LAG + .1], [END * .66, at - .5], [END, path.length - .25]]);
    return breath({ rooms, portals, path, position, doors, roomAt: Rooms.roomOn(doors, "nose"), stops: [{ id: "noseOut", t: 0, still: END * .45 }], start: 0, end: END, lag: LAG, up: [0, 1, 0], place, rest(){}, pose(){}, clearance: (room, p) => rooms.find(r => r.id === room).holds(p), travellerSize: .02,
      drawTraveller: (ctx, q) => marker(ctx, q, false), map: { at: () => MAP[2] } }, .13);
  }
  return { windpipe, nose };
})();
