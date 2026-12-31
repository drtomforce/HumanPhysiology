/* The end of the small intestine, the ileocaecal valve, and the caecum with the start of the colon. 1 is about 9 cm, as in tract.js. */
function caecumTrip({ busy = 1 }){
  const { v3, fixed, place, tube, quads, sign, grain, within, roomOn, reached } = Rooms, S = GutShape, LAG = .3, F = 5, SECONDS = 100, T = SECONDS / 30 / F;
  /* the colon stands upright here: C is its middle at the height of the valve */
  const C = [-3.08, -6.36, -.42], R = .47, gate = [C[0] + .36, C[1] - .02, C[2]];
  /* three bands of muscle run along it and gather it into pouches. A fold between two pouches reaches from band to band */
  const rows = 40, sides = 24, low = -.62, high = 2.5, wall = (h, a) => { const pouch = .5 + .5 * Math.cos(2 * Math.PI * (h + .06) / .5 + 2.1 * Math.floor(a * 3 / 6.2832)), out = Math.pow(Math.abs(Math.sin(1.5 * a)), .6), end = Math.sqrt(clamp((h - low) / .42) * (2 - clamp((h - low) / .42))) * (1 - smooth(high - .5, high, h)); return R * (.86 + .2 * out - .27 * out * Math.pow(pouch, 4)) * Math.max(.002, end); };
  const spine = h => [C[0] - .07 * smooth(0, 2, h), C[1] + h, C[2]], pts = [];
  for (let i = 0; i <= rows; i++) for (let j = 0; j < sides; j++){ const h = lerp(low, high, i / rows), a = 2 * Math.PI * j / sides, r = wall(h, a), c = spine(h); pts.push(fixed([c[0] + r * Math.cos(a), c[1], c[2] + r * Math.sin(a)])); }
  const faces = quads(rows, sides), colon = { pts, faces, grain: grain(faces.length), sign: sign(pts, faces, f => spine(lerp(low, high, Math.floor(f[0] / sides) / rows))) };
  /* the ileum comes in from the side */
  const pipe = [[-1.38, -6.62, -.44], [-1.6, -6.6, -.43], [-1.85, -6.54, -.4], [-2.1, -6.44, -.38], [-2.34, -6.39, -.4], [-2.56, -6.38, -.42], gate, [gate[0] - .24, gate[1], gate[2]]];
  const ileum = tube(pipe, t => Math.max(.002, .175 * Math.sqrt(smooth(0, .08, t) * (1 - smooth(.93, 1, t))) * (1 - .1 * Math.pow(.5 + .5 * Math.cos(t * 62), 3))), 40, 14);
  const way = [...pipe.slice(1, 7), [C[0] + .2, C[1] + .02, C[2]], [C[0] + .06, C[1] + .16, C[2]], [C[0], C[1] + .42, C[2]], [C[0] - .02, C[1] + .8, C[2]], [C[0] - .04, C[1] + 1.25, C[2]], [C[0] - .06, C[1] + 1.7, C[2]]];
  const path = Ride.makePath(way.map(fixed), place), door = path.stop[5], END = path.length - .35;
  const position = Ride.curve([[0, LAG + .1], [T * .22, door - .34], [T * .3, door - .16], [T * .36, door + .1], [T * .62, door + LAG + .32], [T, END]]), doors = [[door, "ileum", "caecum"]], when = reached(position, 0, T);
  const open = t => smooth(when(door - .32), when(door - .2), t) * (1 - smooth(when(door + LAG + .1), when(door + LAG + .3), t));
  const lining = [222, 146, 126], pale = [236, 176, 150];
  const rooms = [{ id: "ileum", meshes: [ileum.mesh], colour: () => lining, holds: p => within(ileum.axis, p) }, { id: "caecum", meshes: [colon], colour: () => pale, holds: p => wall(p[1] - C[1], (Math.atan2(p[2] - C[2], p[0] - spine(p[1] - C[1])[0]) + 6.2832) % 6.2832) - Math.hypot(p[0] - spine(p[1] - C[1])[0], p[2] - C[2]) }];
  /* what is left of the meals, in water */
  const BROWN = ["#a87a3e", "#94672f", "#c09a58"], n = Math.round(54 * busy), bits = Array.from({ length: n }, (_, i) => { const h = lerp(-.4, 2.1, mulb(i * 7 + 1)), a = 6.2832 * mulb(i * 7 + 2), r = (.15 + .17 * mulb(i * 7 + 3)), size = .008 + .016 * mulb(i * 7 + 4), c = BROWN[i % 3], s = { p: [0, 0, 0], room: "caecum", size, paint(ctx, q){ const k = .9 * clamp((q.d - .1) / .14); if (k > .02) Molecules.ball(ctx, q.x, q.y, q.r, c, k); } }; return { h, a, r, s, w: 6 * mulb(i * 7 + 5) }; });
  const list = bits.map(b => b.s), sprites = t => { for (const b of bits){ const a = b.a + t * .5, c = spine(b.h); b.s.p[0] = c[0] + b.r * Math.cos(a); b.s.p[1] = c[1] + .03 * Math.sin(t * 9 + b.w); b.s.p[2] = c[2] + b.r * Math.sin(a); } return list; };
  return { rooms, doors, portals: [{ id: "icv", rooms: ["ileum", "caecum"], centre: fixed(gate), towards: fixed([gate[0] - .1, gate[1], gate[2]]), r: .13, valve: { kind: "sl", leaflets: 4, open } }], path, position, roomAt: roomOn(doors, "ileum"), lag: LAG, up: [0, 0, 1], place, faster: F, start: 0, end: T, rest(){}, pose(){}, sprites, clearance: (id, p) => rooms.find(r => r.id === id).holds(p),
    stops: [{ id: "icv", t: 0, still: when(door - .15) }, { id: "caecum", t: when(door + .12), still: T * .75 }], open,
    map: { line: Array.from({ length: 41 }, (_, i) => S.toModel(path.at(lerp(LAG, END, i / 40)))), at: t => S.toModel(path.at(position(t))) } };
}
