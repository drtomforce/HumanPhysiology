/* The way of the bite from the swallow to the small intestine, in four scenes on one set of rooms. Every scene runs at its own
   even pace: its time t is the ride's, sec = t * 30 * faster gives the seconds of life since the scene opened. */
const Tract = (() => {
  const { v3, fixed, place, bowel, stomach, colour, roomOn, reached } = Rooms, S = GutShape, big = S.toRide;
  const thin = (list, n) => Array.from({ length: n + 1 }, (_, i) => big(list[Math.round((list.length - 1) * i / n)]));
  const scene = (o, faster, seconds, minute) => Object.assign(o, { faster, minute, start: 0, end: seconds / 30 / faster, sec: t => t * 30 * faster, place, rest(){ o.pose(0); }, clearance: (id, p) => o.rooms.find(r => r.id === id).holds(p) });
  const along = (path, position) => ({ get line(){ path.read(); const a = position(0), b = position(1e3); return Array.from({ length: 41 }, (_, i) => S.toModel(path.at(lerp(a, b, i / 40)))); }, at: t => { path.read(); return S.toModel(path.at(position(t))); } });
  const keys = list => Ride.curve(list), LAG = .3;
  /* the shape of a gut that is closed: folds along it meet in the middle */
  const star = (n, k) => (s, j) => 1 + k * Math.cos(n * j * 2 * Math.PI / 14);

  /* ---- 1 the swallow: at the pace of life. The wave closes the oesophagus behind the bite, and carries it down in about 8 s ---- */
  const FULL = Recording.at("vol", 1), /* the oesophagus meets the stomach on its right side, below the dome */
    upper = thin(S.eso, 12).slice(0, 11), meets = [.85, 2.41, -.525], esoWay = [...upper, [.71, 2.58, -.57], meets, [1.05, 2.3, -.46], [1.25, 2.24, -.4]];
  function swallow(){
    const belly = stomach({ volume: FULL }); belly.pose(0);
    const inner = [[1.05, 2.3, -.46], [1.29, 2.23, -.39], [1.56, 2.11, -.3], [1.82, 1.9, -.2], [2.08, 1.6, -.1], [2.18, 1.25, -.03], [2.2, .9, 0]];
    const path = Ride.makePath([...upper, [.71, 2.58, -.57], meets, ...inner].map(fixed), place), door = path.stop[12], TO = door + 1.35;
    let now = 0; const T = 12.5 / 30, position = keys([[0, LAG + .12], [7.4 / 30, door - .12], [8.4 / 30, door + .12], [10.4 / 30, door + LAG + .2], [T, TO]]), bite = () => position(now);
    /* closed behind the wave, open around the bite, slack and nearly closed further on */
    const tube = bowel({ way: esoWay, step: .07, ahead: 1.7, back: .75, radius: s => { const b = bite(), wave = smooth(b - LAG - .3, b - LAG - .1, s), slack = 1 - .62 * smooth(b + .25, b + .75, s); return .165 * lerp(.1, 1, wave) * slack; }, folds: star(4, .1) });
    const les = t => smooth(0, .8 / 30, t) * (1 - smooth(10.7 / 30, 11.6 / 30, t));
    const rooms = [{ id: "oesophagus", meshes: [tube.mesh], colour: colour("oesophagus"), holds: tube.holds }, { id: "stomach", meshes: [belly.mesh], colour: colour("stomach"), holds: belly.holds }], doors = [[door, "oesophagus", "stomach"]];
    const at = path.at(door), on = path.at(door + .02), when = reached(position, 0, T);
    return scene({ rooms, doors, portals: [{ id: "les", rooms: ["oesophagus", "stomach"], centre: fixed(at), towards: fixed(on), r: .125, valve: { kind: "sl", leaflets: 6, open: les } }], path, position, roomAt: roomOn(doors, "oesophagus"), lag: LAG, up: [0, 0, 1],
      pose(t){ now = t; tube.pose(Math.max(0, bite() - LAG), t); }, stops: [{ id: "swallow", t: 0, still: 4 / 30 }, { id: "les", t: when(door - .5), still: 7.6 / 30 }, { id: "fundus", t: when(door + LAG + .1) }], les, map: along(path, position) }, 1, 12.5, 0);
  }

  /* ---- the waves of the stomach: each starts high on the body and reaches the pylorus 14 s later, closing more tightly on its way ---- */
  const TRAVEL = 14, squeeze = (force, sec) => (u, t) => { const x = (u - .45) / .55; return x <= 0 ? 0 : lerp(.12, .5, smooth(0, .9, x)) * force(sec(t) - TRAVEL * x); };
  /* ---- 2 mixing: a minute in the body of the stomach ---- */
  function mixing(MINUTE = .4){
    const F = 5, wave = Recording.stretch("stomach", MINUTE, 80, 40), sec = t => t * 30 * F, belly = stomach({ volume: Recording.at("vol", MINUTE + .6), narrow: squeeze(wave.force, sec) }); belly.pose(0);
    const way = [[1.72, 2.05, -.24], [2.0, 1.74, -.14], [2.15, 1.36, -.06], [2.2, 1, 0], [2.16, .62, .03], [2.02, .22, .08], [1.78, -.18, .17], ...[.7, .74, .78, .82].map(belly.centre)];
    const path = Ride.makePath(way.map(fixed), place), T = 60 / 30 / F, position = keys([[0, LAG + .05], [T * .5, LAG + .85], [T, path.length - .75]]);
    return scene({ rooms: [{ id: "stomach", meshes: [belly.mesh], colour: colour("stomach"), holds: belly.holds }], portals: [], doors: [], path, position, roomAt: () => "stomach", lag: LAG, up: [0, 0, 1], belly, wave, pose: t => belly.pose(t), stops: [{ id: "stomachCarb", t: 0, still: T * .5 }], map: along(path, position) }, F, 60, MINUTE);
  }

  /* ---- 3 the way out: the antrum squeezes, and the pylorus opens between its waves ---- */
  const smallWay = thin(S.small.slice(0, S.jejEnd), 96), exitAt = [-.66, .0, -.14];
  /* folds of the lining across the way, from the second part of the duodenum on */
  const rings = (from, s) => 1 - .2 * smooth(from, from + .5, s) * Math.pow(.5 + .5 * Math.cos(s * 2 * Math.PI / .22), 2);
  const narrowed = (s, bite, force) => 1 - .55 * force * Math.max(1 - smooth(bite - LAG - .3, bite - LAG - .12, s), smooth(bite + .3, bite + .6, s) * Math.pow(Math.sin(s * 4.5), 2));
  function emptying(MINUTE = 34.6){
    const F = 3, SECONDS = 45, wave = Recording.stretch("stomach", MINUTE, SECONDS, 40), duo = Recording.stretch("duodenum", MINUTE, SECONDS), sec = t => t * 30 * F, belly = stomach({ volume: Recording.at("vol", MINUTE + .4), narrow: squeeze(wave.force, sec) }); belly.pose(0);
    const way = [...[.7, .75, .8, .85, .9, .95].map(belly.centre), exitAt, [-.84, .06, -.17], [-1.0, .03, -.22], [-1.14, -.11, -.3], ...smallWay.slice(4, 13)], path = Ride.makePath(way.map(fixed), place), door = path.stop[6];
    /* the muscle ring is shut as each wave arrives, and while nothing leaves the stomach */
    const opens = s => (Recording.emptying(MINUTE + s / 60) > 0 ? 1 : 0) * (1 - smooth(.02, .2, Math.max(wave.force(s - TRAVEL), wave.force(s - TRAVEL + .8)))), arrive = wave.starts.find(s => s > 0) + TRAVEL, T = SECONDS / 30 / F, go = (arrive + 11.4) / 30 / F;
    let now = 0; const position = keys([[0, LAG + .1], [arrive / 30 / F, door - .9], [go - .008, door - .14], [go + .022, door + .14], [go + .115, door + LAG + .28], [T, path.length - .9]]);
    const own = path.length - Ride.makePath([exitAt, ...way.slice(7)].map(fixed), place).length, tube = bowel({ way: [[-.5, -.08, -.1], exitAt, ...way.slice(7), ...smallWay.slice(13, 26)], back: .7, ahead: 1.6, radius: (s, t) => { const x = s - .18, b = position(now) - own; return lerp(.135, .2, smooth(0, .3, x)) * rings(.9, x) * (x < .25 ? 1 : narrowed(x, b, duo.force(sec(now)))); }, folds: star(3, .03) });
    const rooms = [{ id: "stomach", meshes: [belly.mesh], colour: colour("stomach"), holds: belly.holds }, { id: "duodenum", meshes: [tube.mesh], colour: colour("duodenum"), holds: tube.holds }], doors = [[door, "stomach", "duodenum"]], when = reached(position, 0, T);
    return scene({ rooms, doors, portals: [{ id: "pylorus", rooms: ["stomach", "duodenum"], centre: fixed(exitAt), towards: fixed(path.at(door + .03)), r: .125, valve: { kind: "sl", leaflets: 6, open: t => opens(sec(t)) } }], path, position, roomAt: roomOn(doors, "stomach"), lag: LAG, up: [0, 0, 1], belly, wave, opens,
      pose(t){ now = t; belly.pose(t); tube.pose(Math.max(0, position(t) - LAG - own) + .18, t); }, stops: [{ id: "antrum", t: 0, still: 7 / 30 / F }, { id: "pylorus", t: when(door - .9), still: go - .02 }], map: along(path, position) }, F, SECONDS, MINUTE);
  }

  /* ---- 4 the duodenum past the ampulla, and 5 the jejunum ---- */
  function bowelScene({ id, from, to, faster, seconds, minute, stops, fold, r, round = 0 }){
    /* the drawing's hairpins are too tight to ride: they are rounded */
    let way = smallWay.slice(from, to); while (round--) way = way.map((p, i) => i && i < way.length - 1 ? v3.add(v3.mul(p, .5), v3.mul(v3.add(way[i - 1], way[i + 1]), .25)) : p);
    const muscle = Recording.stretch("duodenum", minute, seconds), sec = t => t * 30 * faster, path = Ride.makePath(way.map(fixed), place), T = seconds / 30 / faster; let now = 0;
    const position = keys([[0, LAG + .4], [T * .5, lerp(LAG + .4, path.length - 1.1, .5)], [T, path.length - 1.1]]);
    const tube = bowel({ way, radius: s => r * rings(fold, s) * narrowed(s, position(now), muscle.force(sec(now))), folds: star(3, .03), back: .7, ahead: 1.5 });
    return scene({ rooms: [{ id, meshes: [tube.mesh], colour: colour(id), holds: tube.holds }], portals: [], doors: [], path, position, roomAt: () => id, lag: LAG, up: [0, 0, 1], muscle, tube, pose(t){ now = t; tube.pose(position(t) - LAG, t); }, stops: stops(reached(position, 0, T), T), map: along(path, position) }, faster, seconds, minute);
  }
  function duodenum(MINUTE = 35.8){
    const ampulla = big(S.papilla), out = bowelScene({ id: "duodenum", from: 4, to: 28, faster: 5, seconds: 75, minute: MINUTE, fold: -1, r: .2, stops: (when, T) => [{ id: "duodenumCarb", t: 0, still: T * .15 }, { id: "ampulla", t: 0 }] });
    /* the papilla is on the inner side of the C, where the ducts of the liver and pancreas arrive */
    const near = out.tube.axis.reduce((a, b) => Math.hypot(...v3.sub(b.c, ampulla)) < Math.hypot(...v3.sub(a.c, ampulla)) ? b : a), side = v3.norm(v3.sub([1, .1, -.15], v3.mul(near.d, v3.dot([1, .1, -.15], near.d)))), r = .05, mouth = v3.add(near.c, v3.mul(side, .165)), duct = Rooms.tube([v3.add(mouth, v3.mul(side, -.03)), v3.add(mouth, v3.mul(side, .1)), v3.add(mouth, v3.add(v3.mul(side, .3), [0, .15, 0])), v3.add(mouth, v3.add(v3.mul(side, .4), [0, .4, 0]))], t => .06 * (1 - smooth(.85, 1, t)) + .001, 9, 10);
    out.rooms.push({ id: "papilla", meshes: [duct.mesh], colour: colour("duct"), holds: p => Rooms.within(duct.axis, p) });
    out.portals.push({ id: "ampulla", rooms: ["duodenum", "papilla"], centre: fixed(mouth), towards: fixed(v3.add(mouth, side)), r, valve: { kind: "sl", leaflets: 4, open: t => Recording.oddi(MINUTE + out.sec(t) / 60) } });
    const when = reached(out.position, 0, out.end); out.stops[1].t = when(near.s - .42); out.stops[1].still = when(near.s - .1);
    return Object.assign(out, { mouth: { p: mouth, side, s: near.s } });
  }
  const jejunum = () => bowelScene({ id: "jejunum", from: 38, to: 60, faster: 5, seconds: 60, minute: 45, fold: -1, r: .19, round: 14, stops: (when, T) => [{ id: "jejunum", t: 0, still: T * .3 }] });
  return { swallow, mixing, emptying, duodenum, jejunum, LAG, TRAVEL };
})();
