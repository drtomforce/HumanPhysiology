/* The colon at the size of tract.js. First the end of the small intestine, the ileocaecal valve, and the caecum with the start of the colon.
   1 is about 9 cm. */
function caecumTrip({ busy = 1, stops }){
  const { v3, fixed, place, tube, quads, sign, grain, within, roomOn, reached } = Rooms, S = GutShape, LAG = .3, F = 7, SECONDS = 100, T = SECONDS / 30 / F;
  /* the colon stands upright here: C is its middle at the height of the valve */
  const C = [-3.08, -6.36, -.42], R = .47, gate = [C[0] + .36, C[1] - .02, C[2]];
  /* three bands of muscle run along it and gather it into pouches. A fold between two pouches reaches from band to band */
  const rows = 34, sides = 21, low = -.62, high = 2.5, wall = (h, a) => { const pouch = .5 + .5 * Math.cos(2 * Math.PI * (h + .06) / .5 + 2.1 * Math.floor(a * 3 / 6.2832)), out = Math.pow(Math.abs(Math.sin(1.5 * a)), .6), end = Math.sqrt(clamp((h - low) / .42) * (2 - clamp((h - low) / .42))) * (1 - smooth(high - .5, high, h)); return R * (.86 + .2 * out - .27 * out * Math.pow(pouch, 4)) * Math.max(.002, end); };
  const spine = h => [C[0] - .07 * smooth(0, 2, h), C[1] + h, C[2]], pts = [];
  for (let i = 0; i <= rows; i++) for (let j = 0; j < sides; j++){ const h = lerp(low, high, i / rows), a = 2 * Math.PI * j / sides, r = wall(h, a), c = spine(h); pts.push(fixed([c[0] + r * Math.cos(a), c[1], c[2] + r * Math.sin(a)])); }
  const faces = quads(rows, sides), colon = { pts, faces, grain: grain(faces.length), sign: sign(pts, faces, f => spine(lerp(low, high, Math.floor(f[0] / sides) / rows))) };
  /* the ileum comes in from the side */
  const pipe = [[-1.38, -6.62, -.44], [-1.6, -6.6, -.43], [-1.85, -6.54, -.4], [-2.1, -6.44, -.38], [-2.34, -6.39, -.4], [-2.56, -6.38, -.42], gate, [gate[0] - .24, gate[1], gate[2]]];
  const ileum = tube(pipe, t => Math.max(.002, .175 * Math.sqrt(smooth(0, .08, t) * (1 - smooth(.93, 1, t))) * (1 - .1 * Math.pow(.5 + .5 * Math.cos(t * 62), 3))), 32, 12);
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
stops: stops(T), open,
    map: { line: Array.from({ length: 41 }, (_, i) => S.toModel(path.at(lerp(LAG, END, i / 40)))), at: t => S.toModel(path.at(position(t))) } };
}

/* The end of the way: down the left side and through the sigmoid colon, with what will be stool */
function sweepTrip(){
  const { v3, fixed, place, bowel } = Rooms, S = GutShape, LAG = .3, F = 5, SECONDS = 50, T = SECONDS / 30 / F, colon = S.sample(S.TR.colon, 3.4).slice(-16), sig = S.sample(S.TR.sig, 3.4), n = Math.round(sig.length * .72);
  let way = [...colon.map(([x, y]) => [x, S.FLIP - y, -34]), ...sig.slice(1, n).map(([x, y], i) => [x, S.FLIP - y, -34 + 32 * Math.sin(Math.PI * i / sig.length) - 6 * i / sig.length])].filter((_, i) => i % 4 === 0).map(S.toRide);
  for (let k = 0; k < 2; k++) way = way.map((p, i) => i && i < way.length - 1 ? v3.add(v3.mul(p, .5), v3.mul(v3.add(way[i - 1], way[i + 1]), .25)) : p);
  const tube = bowel({ way, step: .05, back: .7, ahead: 1.9, sides: 16, radius: s => .3 * (1 - .2 * Math.pow(.5 + .5 * Math.cos(s * 2 * Math.PI / .42), 3)), folds: (s, j) => .94 + .06 * Math.abs(Math.sin(1.5 * j * Math.PI / 8)) }), path = tube.path;
  const position = Ride.curve([[0, LAG + .1], [T * .5, (LAG + path.length - 1.2) / 2], [T, path.length - 1.3]]);
  const BROWN = ["#8a5f2e", "#7a5228", "#9a6e3a"], bits = Array.from({ length: 74 }, (_, i) => { const s = .1 + (path.length - .3) * mulb(i * 9 + 1), a = 6.2832 * mulb(i * 9 + 2), r = .09 + .12 * mulb(i * 9 + 3), d = v3.norm(v3.sub(path.at(s + .03), path.at(s - .03))), u = v3.norm(v3.cross(d, [.3, .2, 1])), w = v3.cross(d, u); return { s, c: v3.add(path.at(s), v3.add(v3.mul(u, r * Math.cos(a)), v3.mul(w, r * Math.sin(a)))), d, dot: Object.assign(Microbe.dot("colon", .014 + .024 * mulb(i * 9 + 4), BROWN[i % 3]), { through: false }) }; }), list = [];
  return { rooms: [{ id: "colon", meshes: [tube.mesh], colour: () => [226, 158, 136], holds: tube.holds }], portals: [], doors: [], path, position, roomAt: () => "colon", lag: LAG, up: [0, 0, 1], place, faster: F, start: 0, end: T, rest(){ tube.pose(0, 0); }, pose(t){ tube.pose(position(t) - LAG, t); }, clearance: (id, p) => tube.holds(p), stops: [],
    /* it all moves along, a little slower than the traveller */
    sprites(t){ list.length = 0; const go = .35 * (position(t) - position(0)), at = position(t); for (const b of bits){ const s = b.s + go; if (s < at - .5 || s > at + 1.5) continue; for (let k = 0; k < 3; k++) b.dot.p[k] = b.c[k] + b.d[k] * go; if (tube.holds(b.dot.p) < b.dot.size * .6) continue; b.dot.alpha = 1 - smooth(at + 1.1, at + 1.5, s); list.push(b.dot); } return list; },
    map: { line: Array.from({ length: 31 }, (_, i) => S.toModel(path.at(lerp(LAG, path.length - 1.3, i / 30)))), at: t => S.toModel(path.at(position(t))) } };
}

/* The whole gut from outside, with the residents in the colon. The model of Outside, drawn on the ride's own picture */
function wholeGut({ groups, mix, seconds }){
  const S = GutShape, T = seconds / 30, eye = { p: [0, 0, 0], r: [1, 0, 0], u: [0, 1, 0], f: [0, 0, -1], s: 0, room: "gut" }, colon = S.sample(S.TR.colon, 3.4), sig = S.sample(S.TR.sig, 3.4), rect = S.sample(S.TR.rect, 3.4), nc = colon.length, line = [...colon, ...sig, ...rect];
  const sum = groups.reduce((s, g) => s + mix[g.id], 0), pick = u => { for (const g of groups) if ((u -= mix[g.id] / sum) <= 0) return g; return groups[0]; }, dots = Array.from({ length: 300 }, (_, i) => { const [x, y] = line[Math.floor(line.length * mulb(i * 5 + 1))], a = 6.2832 * mulb(i * 5 + 2), r = 8.5 * Math.sqrt(mulb(i * 5 + 3)); return { p: [x + r * Math.cos(a), S.FLIP - y + r * Math.sin(a), 0], c: R3D.rgbs(pick((i * .618034) % 1).colour) }; });
  const from = nc + Math.round(sig.length * .72), at = t => { const x = lerp(from, line.length - 1, smooth(0, T * .75, t)), i = Math.min(line.length - 2, Math.floor(x)); return [lerp(line[i][0], line[i + 1][0], x - i), S.FLIP - lerp(line[i][1], line[i + 1][1], x - i), -40]; };
  const picture = ({ canvas, colours, outside }) => ({ eye, faces: 0, draw(t){
    const { ctx, covered: [right, foot] = [0, 0] } = canvas, w = canvas.w - right, h = canvas.h - foot, gut = outside(), { cam, node } = gut, was = { ...cam }, deep = colours().deep, g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * .7);
    g.addColorStop(0, R3D.rgbs(R3D.cmix(deep, [255, 214, 190], .3))); g.addColorStop(1, R3D.rgbs(deep)); ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.w, canvas.h);
    Object.assign(cam, { yaw: 0, pitch: 4, labels: false, whole: true }); gut.draw(); const k = lerp(1.7, 1.16, smooth(0, T * .6, t)), size = parseFloat(node.style.height), wide = size * node.width / node.height, [a, b] = gut.at(at(t)), s = Math.min(w / wide, h / size) * k, focus = 1 - smooth(0, T * .6, t), X = w / 2 - lerp(wide / 2, a, focus * .6) * s, Y = h / 2 - lerp(size / 2, b, focus * .6) * s;
    ctx.drawImage(node, X, Y, wide * s, size * s); const u = smooth(T * .15, T * .6, t);
    if (u > .01){ ctx.globalAlpha = u; for (const d of dots){ const [x, y] = gut.at(d.p); ctx.fillStyle = d.c; ctx.beginPath(); ctx.arc(X + x * s, Y + y * s, Math.min(w, h) * .0042, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
    Object.assign(cam, was, { whole: false });
    for (const [r, c] of [[11, "rgba(255,244,205,.35)"], [7, "#8a5a10"], [5.4, "#ffd766"]]){ ctx.beginPath(); ctx.arc(X + a * s, Y + b * s, r, 0, 7); ctx.fillStyle = c; ctx.fill(); }
  } });
  return { picture, rooms: [], portals: [], doors: [], path: { at: () => [0, 0, 0], read(){}, length: 1 }, position: () => 0, roomAt: () => "gut", place(){}, clearance: () => 9, rest(){}, stops: [], start: 0, end: T, lag: 0, map: { at } };
}
