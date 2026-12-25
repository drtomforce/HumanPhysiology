/* The ways in the blood: the arteries of the kidney, an afferent arteriole, a capillary of the glomerulus and its filter, and for
   the molecule that is kept a cell of the collecting duct, the vasa recta and the renal vein. */
const Vessels = (() => {
  const { v3, fixed, place, stretch, reached, colour } = Rooms, S = KidneyShape, M = Molecules, LAG = .3, rnd = (i, k) => mulb(i * 11 + k), small = 1 / 50;
  const round = (way, n) => { while (n--) way = way.map((p, i) => i && i < way.length - 1 ? v3.add(v3.mul(p, .5), v3.mul(v3.add(way[i - 1], way[i + 1]), .25)) : p); return way; };
  /* many points on a line, evenly */
  const even = (way, n) => { const path = Ride.makePath(way.map(fixed), place); path.read(); return Array.from({ length: n + 1 }, (_, i) => path.at(path.length * i / n)); };
  /* a vessel with red cells all round. big: the way in the kidney's own units */
  function vessel({ id, way, seconds, radius, stops, sat, cells = 22, size = .03, toModel, folds, tones, spread = .62 }){
    const path = Ride.makePath(way.map(fixed), place); path.read(); const T = seconds / 30, to = path.length - 1, position = Ride.curve([[0, LAG + .1], [T * .5, lerp(LAG + .1, to, .5)], [T, to]]), u = s => s / path.length; let now = 0;
    /* a pulse goes along the wall */
    const tube = stretch({ way, radius: s => radius(u(s)) * (1 + .03 * Math.sin(now * 60 - s * 1.5)), back: .6, ahead: 1.8, sides: 14, folds, tones });
    const mates = Array.from({ length: cells }, (_, i) => ({ ds: 1.9 * rnd(i, 1) - .4, a: 6.283 * rnd(i, 2), r: spread * Math.sqrt(rnd(i, 3)), w: rnd(i, 4) })), drops = Array.from({ length: 20 }, (_, i) => ({ ds: 1.5 * rnd(i, 5) - .2, a: 6.283 * rnd(i, 6), r: .75 * Math.sqrt(rnd(i, 7)) }));
    const trip = { rooms: [{ id, meshes: [tube.mesh], colour: colour(id), holds: tube.holds }], portals: [], doors: [], path, position, roomAt: () => id, lag: LAG, up: [0, 0, 1], start: 0, end: T, place, stops: stops(s => reached(position, 0, T)(s * path.length), T), clearance: (room, p) => tube.holds(p),
      rest(){ this.pose(0); }, pose(t){ now = t; tube.pose(position(t) - LAG, t); },
      sprites: t => { const s = position(t), out = [], R = at => radius(u(at)); for (const m of mates){ const at = s + m.ds, r = m.r * R(at); if (at > .1 && at < path.length - .1) out.push({ p: Water.beside(path, at, m.a + t * 2, Math.max(r, .05)), room: id, size: size * (.9 + .2 * m.w), paint(ctx, q){ const a = Water.seen(m.ds) * clamp((q.d - .12) / .14); if (a > .03){ ctx.globalAlpha = a; Cells.paintCell(ctx, q, sat, m.w * 6 + t * 3, Math.cos(t * 9 + m.w * 9)); ctx.globalAlpha = 1; } } }); }
        for (const [i, d] of drops.entries()) out.push(Water.sprite(Water.beside(path, s + d.ds, d.a, d.r * R(s + d.ds)), id, .008, i + t * 6, Water.seen(d.ds))); return out; },
      map: { get line(){ return Array.from({ length: 41 }, (_, i) => toModel(path.at(lerp(LAG, to, i / 40)))); }, at: t => toModel(path.at(position(t))) } };
    return Water.rider(trip, .013);
  }
  const kidney = p => S.big(v3.mul(p, 1 / small)), scaled = list => list.map(p => v3.mul(p, small));
  const artery = () => vessel({ id: "artery", way: scaled(even(round([...even(S.artery, 9), ...even(S.column(0), 14)], 4), 22)), seconds: 20, radius: u => lerp(.25, .12, smooth(.2, .85, u)), stops: (when, T) => [{ id: "renalArtery", t: 0, still: T * .15 }, { id: "arcuate", t: T * .54, still: T * .8 }], sat: Cells.ARTERIAL, toModel: kidney });
  const vein = () => vessel({ id: "vein", way: scaled(even(round([...even(S.column(8), 14).slice(8).reverse(), ...even(S.vein, 9)], 16), 18)), seconds: 11, radius: u => lerp(.17, .3, smooth(.1, .6, u)), stops: (when, T) => [{ id: "renalVein", t: 0, still: T * .7 }], sat: Cells.ARTERIAL * (1 - .08) /* the kidneys take 8% of the oxygen (index.html, extract.kidneys) */, toModel: kidney });
  /* the muscle of the arteriole lies round it in bands */
  function afferent(){
    const K = 1 / 28, way = samplePath("M40 6 C70 18 104 26 128 44", 4).map(([x, y]) => [x * K, (220 - y) * K, .02 * Math.sin(x * .1)]); way.unshift([-.4, 7.5, 0], [.5, 7.6, 0]);
    return vessel({ id: "arteriole", way: even(round(even(way, 30), 12), 16), seconds: 10, radius: () => .2, folds: s => 1 - .05 * Math.pow(.5 + .5 * Math.cos(s * 2 * Math.PI / .17), 2), tones: (c, x) => R3D.cmix(c.arteriole, c.muscle, .5 + .5 * Math.cos(x.s * 2 * Math.PI / .17)), stops: () => [{ id: "afferent", t: 0, still: .15 }], sat: Cells.ARTERIAL, cells: 9, size: .07, spread: .5, toModel: p => v3.mul(p, 1 / K) });
  }
  /* between the red cells of a capillary; water crosses the wall on one side. out: it leaves the blood */
  function capillary({ id, seconds, until, walls, sat, out, at, side = [.2, .95, 0] }){
    const base = capillaryTrip({ id, line: CAPILLARY_WAY, seconds, until, busy: 0, side, walls }), trip = Object.create(base), { path, speed, R } = base;
    const drops = Array.from({ length: 70 }, (_, i) => ({ t: until * (1.15 * rnd(i, 1) - .1), ds: 1.5 * rnd(i, 2) - .4, a: (rnd(i, 3) - .5) * 2.4 })), along = Array.from({ length: 24 }, (_, i) => ({ ds: 1.7 * rnd(i, 5) - .35, a: 6.283 * rnd(i, 6), r: .05 + .08 * rnd(i, 7) }));
    trip.sprites = t => {
      const s = base.position(t), list = []; for (const k of [.45, 1.4, 2.35]) if (s + k < path.length - .05) list.push({ p: path.at(s + k), room: "capillary", size: .125, paint: (ctx, q) => Cells.paintCell(ctx, q, sat, .3 + k, .95) });
      for (const [i, f] of along.entries()) list.push(Water.sprite(Water.beside(path, s + f.ds, f.a, f.r), "capillary", .014, i + t * 8, Water.seen(f.ds)));
      for (const [i, d] of drops.entries()){ const u = (t - d.t) / .07; if (u <= 0 || u >= 1) continue; const x = clamp(base.position(d.t) + d.ds, .06, path.length - .06), dir = v3.norm(v3.sub(path.at(x + .05), path.at(x - .05))), n = v3.norm(v3.sub(side, v3.mul(dir, v3.dot(side, dir)))), way = v3.add(v3.mul(n, Math.cos(d.a)), v3.mul(v3.cross(dir, n), Math.sin(d.a)));
        list.push(Water.sprite(v3.add(path.at(x), v3.mul(way, lerp(R * .3, R * .97, out ? u : 1 - u))), "capillary", .013, i + t * 8, Math.min(1, u * 5, (1 - u) * 5) * Water.seen(x - s))); }
      return list; };
    trip.map = { at: () => at }; return Water.rider(trip, .022);
  }
  const glomerulus = () => capillary({ id: "glomerulus", seconds: .5, until: .28, walls: ["capillary", "capillaryLight"], sat: Cells.ARTERIAL, out: true, at: S.TUFT });
  const vasa = at => capillary({ id: "vasa", seconds: .5, until: .3, walls: ["capillary", "capillaryLight"], sat: Cells.ARTERIAL * (1 - .08), out: false, at });

  /* the filter, 1 is about 100 nm: a window in the lining of the capillary, the mesh of the basement membrane, and the slit
     between two foot processes of podocytes. Proteins stay on the blood's side */
  function filter(){
    const L = 4.4, FEET = -3.25, x = z => clamp((-z - .5) / (L - .5)), END = 11 / 30; let wave = null;
    const trip = M.trip({ length: L, end: END, keys: [[0, 0], [.09, x(-1.15)], [.2, x(-2.45)], [.29, x(-3.3)], [END, .93]], sheets: [{ z: -1.25, colour: "#dd8f86", hole: .42, holes: [[.95, .3], [-.8, .75], [-.75, -.65], [.55, -.85]] }],
      fluids: [[-1.25, "#e9b98f"], [-2.9, "#e8c7a2"], [-99, "#e6e3c4"]], stops: [{ id: "filtered", t: 0, still: .08 }, { id: "podocyte", t: .15, still: .21 }],
      proteins(w){ wave = w; return Array.from({ length: 11 }, (_, i) => { const a = 6.283 * i / 11 + rnd(i, 1), r = .42 + .75 * rnd(i, 2), z = -.35 - .62 * rnd(i, 3); return M.protein([Math.cos(a) * r, Math.sin(a) * r, z], .13, [[0, 0, 0, .8, "#d8a83c"], [.7, .2, .1, .6, "#e4bb58"], [-.65, -.25, -.1, .62, "#c79530"]], .12); }); } });
    const [fx, fy] = wave(FEET), line = (a, b, w, c) => ({ a, b, w, colour: R3D.rgb(c) }), solid = [];
    for (let i = 0; i < 110; i++){ const z = -1.65 - 1.05 * rnd(i, 4), [cx, cy] = wave(z), a = 6.283 * rnd(i, 5), r = .16 + 1.1 * rnd(i, 6), b = a + 1.57 + .8 * (rnd(i, 7) - .5), l = .35 + .3 * rnd(i, 8), p = [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]; solid.push(line(v3.sub(p, [Math.cos(b) * l, Math.sin(b) * l, .1]), v3.add(p, [Math.cos(b) * l, Math.sin(b) * l, .1]), .018, i % 2 ? "#e9d6a4" : "#d3b981")); }
    /* neighbouring feet belong to two podocytes; fine threads span the slit */
    for (let k = -3; k < 3; k++) solid.push(line([fx + (k + .5) * .62, -1.45, FEET], [fx + (k + .5) * .62, 1.45, FEET], .44, k & 1 ? "#d99a5e" : "#c98a72"));
    for (let i = -9; i <= 9; i++) solid.push(line([fx - .1, fy + i * .13 + .065, FEET], [fx + .1, fy + i * .13 + .065, FEET], .014, "#f4e2c0"));
    trip.rooms[0].objects.push({ strands: t => { const z = trip.path.at(trip.position(t) - trip.lag)[2]; return solid.filter(s => s.a[2] < z + .1 && s.a[2] > z - 2); } });
    const still = trip.sprites, drops = Array.from({ length: 34 }, (_, i) => ({ z: -.3 - 4.4 * rnd(i, 9), a: 6.283 * rnd(i, 10), r: .12 + .3 * rnd(i, 2), v: 1 + rnd(i, 3) }));
    trip.sprites = t => [...still(t), ...drops.map((d, i) => { const z = d.z - t * 5 * d.v, [cx, cy] = wave(z), k = lerp(1, .22, Math.exp(-(((z - FEET) / .4) ** 2))); return { p: [cx + Math.cos(d.a) * d.r * k, cy + Math.sin(d.a) * d.r, z], room: "cell", size: .03, paint: (ctx, q) => { const a = M.mist(q.d); if (a > .03) Water.molecule(ctx, q.x, q.y, q.r, i + t * 9, a); } }; }).filter(s => s.p[2] > -L - 1)];
    trip.map = { at: () => S.TUFT }; return Water.rider(trip, .036);
  }
  /* through a principal cell with ADH, 1 is about 10 nm. In life the cell is about a thousand times as wide as drawn */
  function cell(at){
    const IN = -1.95, OUT = -4.5, WALL = -5.9, L = 7.6, END = 14 / 30, x = z => clamp((-z - .5) / (L - .5)); let now = 0;
    const gate = (p, size, open = 1) => ({ p, room: "cell", size, paint(ctx, q){ const a = M.mist(q.d) * (typeof open === "function" ? open(now) : open); if (a > .03) for (let i = 0; i < 9; i++){ const w = i * 6.283 / 9; M.ball(ctx, q.x + Math.cos(w) * .8 * q.r, q.y + Math.sin(w) * .8 * q.r, q.r * .36, ["#2f7f9e", "#4d9fbd", "#276b86"][i % 3], a); } } });
    const trip = M.trip({ length: L, end: END, sheets: [{ z: IN, colour: "#e2c48f", hole: .3, holes: [[.8, .45], [-.75, .3], [.1, -.8]] }, { z: OUT, colour: "#d9b37e", hole: .3, holes: [[-.8, -.4], [.75, .5]] }, { z: WALL, colour: "#d98b80", hole: .44 }], keys: [[0, 0], [.12, x(-1.7)], [.19, x(-2.5)], [.31, x(-4.3)], [.37, x(-4.9)], [END, .95]],
      fluids: [[IN, "#ecd79a"], [OUT, "#f1dcc0"], [WALL, "#e8b45c"], [-99, "#e6a58a"]], stops: [{ id: "principal", t: 0, still: .11 }, { id: "peritubular", t: .26, still: .41 }],
      proteins: wave => { const g = (z, dx, dy, open) => { const w = wave(z); return gate([w[0] + dx, w[1] + dy, z], .33, open); }; return [g(IN, 0, 0), g(IN, .8, .45), g(IN, -.75, .3), g(IN, .1, -.8), g(OUT, 0, 0), g(OUT, -.8, -.4), g(OUT, .75, .5)]; } });
    const still = trip.sprites, pose = trip.pose; trip.pose = t => { now = t; pose(t); };
    /* one after the other through the channels, towards the salty side; the salt itself stays where it is */
    const lanes = [[0, 0], [.8, .45], [-.75, .3], [.1, -.8]], drops = Array.from({ length: 40 }, (_, i) => ({ lane: i % 4, w: rnd(i, 1), a: 6.283 * rnd(i, 2), r: .55 * rnd(i, 3) })), salts = Array.from({ length: 44 }, (_, i) => ({ z: i < 6 ? -.4 - 1.3 * rnd(i, 4) : -4.75 - 1.05 * rnd(i, 4), a: 6.283 * rnd(i, 5), r: .3 + .9 * rnd(i, 6) }));
    trip.sprites = t => { const out = still(t), put = (p, size, salt, i) => out.push({ p, room: "cell", size, paint: (ctx, q) => { const a = M.mist(q.d); if (a > .03) salt ? M.ball(ctx, q.x, q.y, q.r, Water.SALT, a) : Water.molecule(ctx, q.x, q.y, q.r, i + t * 12, a); } });
      for (const [i, d] of drops.entries()){ const z = -.3 - 5.4 * ((d.w + t * .9) % 1), [cx, cy] = trip.path.at(-z), k = 1 - .97 * Math.exp(-(((z - IN) / .5) ** 2)) - (Math.exp(-(((z - OUT) / .5) ** 2))) * .97, [lx, ly] = lanes[d.lane], [mx, my] = [[0, 0], [.75, .5], [-.8, -.4], [0, 0]][d.lane], h = smooth(-IN + .4, -OUT - .4, -z); put([cx + lerp(lx, mx, h) + Math.cos(d.a) * d.r * k, cy + lerp(ly, my, h) + Math.sin(d.a) * d.r * k, z], .033, false, i); }
      for (const [i, s] of salts.entries()){ const [cx, cy] = trip.path.at(-s.z); put([cx + Math.cos(s.a + t) * s.r, cy + Math.sin(s.a + t) * s.r, s.z + .05 * Math.sin(t * 20 + i)], .03, true, i); } return out; };
    trip.map = { at: () => at }; return Water.rider(trip, .036);
  }
  return { artery, afferent, glomerulus, filter, cell, vasa, vein, small, scaled, even, round, kidney, LAG };
})();
