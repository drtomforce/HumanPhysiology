/* The healthy gut from stop 4 on: the residents take the food, share fibre, and with the mucus hold the bacterium off until it
   is carried out. */
const Residents = (() => {
  const { stage, along, rnd, GREEN, VIOLET } = Invader;
  /* ---- food that others take first, and one neighbour that changes bile acids ---- */
  function hungryOf(o){
    const seconds = 19, T = seconds / 30, n = 7, FOOD = "#ffd678";
    const trip = stage({ ...o, food: 14, seed: 1, seconds, travel: .5, stops: T => [{ id: "hungry", t: 0, still: T * .55 }] }, (trip, t, list) => {
      made ||= make(trip); for (const e of made.meals){ list.push(e.eater.move(t)); const u = clamp((t - e.t + T * .2) / (T * .2)), k = smooth(.35, 1, u); for (let j = 0; j < 3; j++) e.dot.p[j] = lerp(lerp(e.start[j], e.near[j], u), e.mouth[j], k); e.dot.alpha = smooth(0, .15, u) * (1 - smooth(.94, 1, u)); if (e.dot.alpha > .02) list.push(e.dot); }
      list.push(made.changer.move(t)); const p = along(trip, t), c = made.at; for (const b of made.bile){ const u = (t / T * 3 + b.w) % 1, changed = u > .5, d = changed ? b.after : b.before, r = changed ? (u - .5) * 2 : 1 - u * 2; for (let j = 0; j < 3; j++) d.p[j] = c[j] + b.d[j] * (.1 + .6 * r) * (changed ? 1 : -1); d.alpha = 1 - smooth(.7, 1, r); list.push(d); }
      for (const m of made.shots){ const u = (t / T * 2 + m.w) % 1; for (let j = 0; j < 3; j++) m.dot.p[j] = lerp(c[j], p[j], u * .84) + m.d[j] * .16 * Math.sin(Math.PI * u); m.dot.alpha = smooth(0, .1, u) * (1 - smooth(.8, 1, u)) * smooth(T * .3, T * .42, t); if (m.dot.alpha > .02) list.push(m.dot); }
    });
    let made = null; const way = i => Microbe.dir(rnd(i, 21), rnd(i, 22));
    function make(trip){
      const kinds = o.groups.filter(g => ["bact", "buty", "bifi"].includes(g.id)), put = (s, x, y) => { const q = trip.path.at(Math.min(s, trip.path.length)); return [q[0] + x, q[1] + y, q[2]]; };
      const meals = Array.from({ length: n }, (_, i) => { const at = T * (.16 + .8 * i / (n - 1)), s = trip.position(at) + .42, side = i % 2 ? 1 : -1, near = put(s, .06 * side, .04), mouth = put(s + .05, .36 * side, .14 * (rnd(i, 1) - .5)), home = [mouth[0] + .2 * side, mouth[1] + .05, mouth[2]]; return { t: at, near, mouth, start: put(s + .7, -.35 * side, .3), dot: Microbe.dot("crowd", .045, FOOD), eater: Microbe.one({ scene: trip, room: "crowd", a: [1, .3 * (rnd(i, 2) - .5), .2], l: .19, w: .15, colour: kinds[i % 3].colour, at(t, p){ const gulp = Math.exp(-(((t - at) / (T * .03)) ** 2)); for (let j = 0; j < 3; j++) p[j] = home[j]; p[0] -= .05 * side * gulp; } }) }; });
      const home = put(trip.position(T * .62) + .5, -.52, .3); return { meals, at: home, changer: Microbe.one({ scene: trip, room: "crowd", a: [.8, .5, .3], l: .24, w: .13, colour: [196, 178, 150], at(t, p){ for (let j = 0; j < 3; j++) p[j] = home[j]; } }), bile: Array.from({ length: 16 }, (_, i) => ({ w: i / 16, d: way(i), before: Microbe.dot("crowd", .024, GREEN), after: Microbe.dot("crowd", .024, "#d98a2b") })), shots: Array.from({ length: 7 }, (_, i) => ({ w: i / 7, d: way(i + 40), dot: Microbe.dot("crowd", .026, VIOLET) })) };
    }
    trip.growth = t => 1 - smooth(T * .05, T * .75, t); return trip;
  }
  /* ---- fibre is taken apart, passed on and turned into butyrate, which feeds the lining ---- */
  function sharingOf(o){
    const seconds = 19, T = seconds / 30, tone = id => o.groups.find(g => g.id === id).colour, sites = [{ x: -.95, y: 2.1, z: -.7, s: -1 }, { x: .75, y: 1.95, z: -2.3, s: 1 }];
    return liningTrip({ ...o, seconds, way: [[.2, 3.5, 2.5], [.12, 3.1, 1.8], [.02, 2.75, 1], [-.05, 2.55, .2], [0, 2.5, -.5], [.02, 2.5, -1]], stops: T => [{ id: "neighbours", t: 0, still: T * .6 }],
      under(ctx, { cells, goblet, round }, t){ ctx.fillStyle = "#ffd24a"; for (const c of cells){ if (goblet(c)) continue; const x = -4 + (Math.floor(c / 100) + .5) * .8, z = -4.6 + (c % 100 + .5) * .8, k = sites.reduce((k, c) => k + Math.exp(-((x - c.x - .55 * c.s) ** 2 + (z - c.z) ** 2) / 1.1), 0) * smooth(T * .2, T * .45, t) * (.8 + .2 * Math.sin(t * 40 + x * 3)); if (k > .05){ ctx.globalAlpha = .62 * Math.min(1, k); ctx.beginPath(); round(c, .4, .34); ctx.fill(); } } },
      acts(scene){ const Z = scene.Z, list = [], set = (...a) => scene.set(list, ...a), dots = (n, size, c) => Array.from({ length: n }, () => scene.dot(size, c)), fixedAt = (x, y, z) => (t, p) => { p[0] = x * Z; p[1] = (y + .02 * Math.sin(t * 20 + x)) * Z; p[2] = z * Z; };
        const all = sites.map(c => ({ c, chain: dots(16, .042, "#cfe08a"), sugar: dots(6, .036, "#f4f0d0"), butyrate: dots(16, .042, "#ffc23c"), cutter: Microbe.one({ scene, room: "lining", a: [.5, .8, .1], l: .12, w: .13, colour: tone("bact"), at: fixedAt(c.x, c.y, c.z) }), maker: Microbe.one({ scene, room: "lining", a: [.9, -.3, .2], l: .13, w: .13, colour: tone("buty"), at: fixedAt(c.x + .62 * c.s, c.y - .12, c.z) }) }));
        return t => { list.length = 0; const u = t / T; for (const { c, chain, sugar, butyrate, cutter, maker } of all){ list.push(cutter.move(t), maker.move(t));
          chain.forEach((d, i) => { const k = i - u * 11; set(d, c.x - c.s * (.14 + .075 * Math.max(0, k)), c.y + .07 * Math.sin(i * .7) + .1 + .012 * i, c.z + .05 * Math.cos(i * .9), smooth(-.5, .3, k)); });
          sugar.forEach((d, i) => { const v = (u * 4 + i / 6) % 1; set(d, c.x + c.s * lerp(.1, .52, v), c.y + .14 * Math.sin(Math.PI * v) - .1 * v, c.z + .06 * Math.sin(i * 2), smooth(0, .1, v) * (1 - smooth(.9, 1, v)) * smooth(.04, .12, u)); });
          butyrate.forEach((d, i) => { const v = (u * 2.2 + i / 16) % 1, a = 6.283 * rnd(i, 31), r = .7 * v * Math.sqrt(rnd(i, 32)); set(d, c.x + .62 * c.s + r * Math.cos(a), lerp(c.y - .2, .2, v), c.z + r * Math.sin(a), smooth(0, .08, v) * (1 - smooth(.92, 1, v)) * smooth(.1, .2, u)); }); } return list; }; } });
  }
  /* ---- the inner mucus holds it off, and IgA clumps bacteria ---- */
  function wallOf(o){
    const seconds = 19, T = seconds / 30, HERE = [-.62, 1.75, -1.5];
    return liningTrip({ ...o, seconds, plumes: 9, way: [[.25, 3.3, 2.5], [.18, 2.7, 1.8], [.05, 1.95, 1], [0, 1.5, .3], [.02, 1.36, -.3], [.06, 1.42, -.9], [.1, 1.62, -1.5]], stops: T => [{ id: "wall", t: 0, still: T * .68 }],
      acts(scene){ const Z = scene.Z, list = [], rods = Array.from({ length: 5 }, (_, i) => { const a = i * 1.2566, out = [Math.cos(a), .7 * Math.sin(a * 2), Math.sin(a)]; return { out, s: Microbe.one({ scene, room: "lining", a: [Math.cos(a + 1), .5 - rnd(i, 1), Math.sin(a + 1)], l: .1, w: .1, colour: o.groups[[5, 0, 5, 3, 0][i]].colour, at(t, p){ const r = lerp(.5, .15, smooth(T * .25, T * .6, t)); for (let k = 0; k < 3; k++) p[k] = (HERE[k] + out[k] * r + (k === 1 ? .25 * smooth(T * .7, T, t) : 0)) * Z; } }) }; });
        const ys = Array.from({ length: 24 }, (_, i) => { const d = Microbe.dir(rnd(i, 41), rnd(i, 42)), s = { p: [0, 0, 0], room: "lining", size: .05 * Z, through: true, paint(ctx, m){ const r = m.r, w = Math.atan2(-d[1], d[0]) + Math.PI; ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(w); ctx.globalAlpha = smooth(.1, .25, m.d); ctx.lineCap = "round"; for (const [c, k] of [["#3f5f86", .52], ["#bfe3ff", .32]]){ ctx.strokeStyle = c; ctx.lineWidth = r * k; ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(0, 0); ctx.lineTo(r * .8, -r * .65); ctx.moveTo(0, 0); ctx.lineTo(r * .8, r * .65); ctx.stroke(); } ctx.restore(); } }; return { s, d, target: rods[i % 5], from: .9 + .5 * rnd(i, 43), when: .15 + .35 * rnd(i, 44) }; });
        return t => { list.length = 0; for (const r of rods) list.push(r.s.move(t)); for (const y of ys){ const k = smooth(T * y.when, T * (y.when + .25), t); for (let j = 0; j < 3; j++) y.s.p[j] = y.target.s.p[j] + y.d[j] * lerp(y.from, .1, k) * Z; list.push(y.s); } return list; }; } });
  }
  /* ---- carried along, past spores that never woke ---- */
  function leavingOf(o){
    const spores = Array.from({ length: 7 }, (_, i) => ({ s: 1.5 + .52 * i, a: 2.2 * i + .6, p: [0, 0, 0], room: "crowd", size: .1, through: true, paint(ctx, q){ Invader.oval(ctx, q, i, smooth(.2, .45, q.d) * (1 - smooth(1.9, 2.6, q.d))); } }));
    return stage({ ...o, food: 6, seed: 2, seconds: 10, travel: .5, stops: T => [{ id: "swept", t: 0, still: T * .6 }] }, (trip, t, list) => { for (const x of spores){ const c = trip.path.at(Math.min(x.s, trip.path.length)); x.p[0] = c[0] + .42 * Math.cos(x.a); x.p[1] = c[1] + .36 * Math.sin(x.a); x.p[2] = c[2]; list.push(x); } });
  }
  function parts({ kind, now, big, twice, small, here, HOUR, HUE, INVADER }){
    const hungry = hungryOf(kind), sharing = sharingOf(kind), wall = wallOf(kind), leaving = leavingOf(kind), sweep = sweepTrip(), whole = wholeGut({ ...kind, seconds: 9 }), mmol = Math.round(now.buty / 5) * 5, none = () => ({ label: "Its descendants", text: "0", share: 0, colour: INVADER }), layers = "picture enlarged about 5,000 times · the mucus drawn far too thin";
    const colon = GutShape.sample(GutShape.TR.colon, 3.4), at = u => { const [x, y] = colon[Math.round(u * (colon.length - 1))]; return [x, GutShape.FLIP - y, 0]; };
    hungry.map = here(at(.2)); sharing.map = here(at(.4)); wall.map = here(at(.7)); leaving.map = here(sweep.map.at(0));
    const list = [{ trip: hungry, real: 8 * HOUR, lasts: 1200, say: () => `${big} · yellow: food, green: bile acids, amber: changed ones, violet: an antibiotic · molecules drawn far too large`, gauge: u => { const g = hungry.growth(u); return { label: "Its growth", text: g > .85 ? "just starting" : g > .05 ? "slowing" : "none", share: g, colour: INVADER }; } },
      { trip: sharing, real: 12 * HOUR, lasts: 1200, say: () => `${layers} · pale green: fibre, white: sugars and acetate, gold: butyrate`, gauge: () => ({ label: "Butyrate made", text: `about ${mmol} mmol a day`, share: mmol / 100, colour: "#ffc23c" }) },
      { trip: wall, real: 20 * HOUR, lasts: 1200, say: () => `${layers} · blue net: inner mucus, Y shapes: IgA`, gauge: u => { const y = wall.path.at(wall.position(u))[1] / wall.Z, k = clamp((3.3 - y) / 3.3); return { label: "Way to the lining", text: y > 1.6 && u < wall.end * .6 ? "in the loose outer mucus" : "stopped by the inner layer", share: k, colour: "#9cc4ee" }; } },
      { trip: leaving, real: 35 * HOUR, lasts: 1200, say: () => `${big} · ovals: spores that never woke`, gauge: none }, { trip: sweep, real: 35 * HOUR + 1200, lasts: sweep.end * 30 * sweep.faster, say: () => `${twice} · ${small}`, gauge: none }, { trip: whole, real: 35 * HOUR + 1300, lasts: 1200, say: () => "the whole gut · dots: the residents, as on the gut page’s microbe map", gauge: none }];
    return Object.assign(list, { hungry, wall });
  }
  return { parts };
})();

/* The end of the way: down the left side and through the sigmoid colon, with what will be stool */
function sweepTrip(){
  const { v3, fixed, place, bowel } = Rooms, S = GutShape, LAG = .3, F = 5, SECONDS = 50, T = SECONDS / 30 / F, colon = S.sample(S.TR.colon, 3.4).slice(-16), sig = S.sample(S.TR.sig, 3.4), n = Math.round(sig.length * .72);
  let way = [...colon.map(([x, y]) => [x, S.FLIP - y, -34]), ...sig.slice(1, n).map(([x, y], i) => [x, S.FLIP - y, -34 + 32 * Math.sin(Math.PI * i / sig.length) - 6 * i / sig.length])].filter((_, i) => i % 4 === 0).map(S.toRide);
  for (let k = 0; k < 2; k++) way = way.map((p, i) => i && i < way.length - 1 ? v3.add(v3.mul(p, .5), v3.mul(v3.add(way[i - 1], way[i + 1]), .25)) : p);
  const tube = bowel({ way, step: .05, back: .7, ahead: 1.9, sides: 16, radius: s => .3 * (1 - .2 * Math.pow(.5 + .5 * Math.cos(s * 2 * Math.PI / .42), 3)), folds: (s, j) => .94 + .06 * Math.abs(Math.sin(1.5 * j * Math.PI / 8)) }), path = tube.path;
  const position = Ride.curve([[0, LAG + .1], [T * .5, (LAG + path.length - 1.2) / 2], [T, path.length - 1.3]]);
  const BROWN = ["#8a5f2e", "#7a5228", "#9a6e3a"], bits = Array.from({ length: 74 }, (_, i) => ({ s: .1 + (path.length - .3) * mulb(i * 9 + 1), a: 6.2832 * mulb(i * 9 + 2), r: .09 + .12 * mulb(i * 9 + 3), dot: Object.assign(Microbe.dot("colon", .014 + .024 * mulb(i * 9 + 4), BROWN[i % 3]), { through: false }) })), list = [];
  return { rooms: [{ id: "colon", meshes: [tube.mesh], colour: () => [226, 158, 136], holds: tube.holds }], portals: [], doors: [], path, position, roomAt: () => "colon", lag: LAG, up: [0, 0, 1], place, faster: F, start: 0, end: T, rest(){ tube.pose(0, 0); }, pose(t){ tube.pose(position(t) - LAG, t); }, clearance: (id, p) => tube.holds(p), stops: [],
    /* it all moves along, a little slower than the traveller */
    sprites(t){ list.length = 0; const go = .35 * (position(t) - position(0)), at = position(t); for (const b of bits){ const s = b.s + go; if (s < at - .5 || s > at + 1.5) continue; b.dot.p = Invader.beside(path, s, b.a, b.r); if (tube.holds(b.dot.p) < b.dot.size * .6) continue; b.dot.alpha = 1 - smooth(at + 1.1, at + 1.5, s); list.push(b.dot); } return list; },
    map: { line: Array.from({ length: 31 }, (_, i) => S.toModel(path.at(lerp(LAG, path.length - 1.3, i / 30)))), at: t => S.toModel(path.at(position(t))) } };
}

/* The whole gut from outside, with the residents in the colon. The model of Outside, drawn on the ride's own picture */
function wholeGut({ groups, mix, seconds }){
  const S = GutShape, T = seconds / 30, eye = { p: [0, 0, 0], r: [1, 0, 0], u: [0, 1, 0], f: [0, 0, -1], s: 0, room: "gut" }, colon = S.sample(S.TR.colon, 3.4), sig = S.sample(S.TR.sig, 3.4), rect = S.sample(S.TR.rect, 3.4), nc = colon.length, line = [...colon, ...sig, ...rect];
  const pick = Microbe.picker(groups, mix), dots = Array.from({ length: 300 }, (_, i) => { const [x, y] = line[Math.floor(line.length * mulb(i * 5 + 1))], a = 6.2832 * mulb(i * 5 + 2), r = 8.5 * Math.sqrt(mulb(i * 5 + 3)); return { p: [x + r * Math.cos(a), S.FLIP - y + r * Math.sin(a), 0], c: R3D.rgbs(pick((i * .618034) % 1).colour) }; });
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
