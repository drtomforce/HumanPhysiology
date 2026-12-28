/* One nephron, from Bowman's space to the end of the collecting duct, and the way from the papilla down the ureter.
   Everything that happens along it is the page's model at that place (Recording). */
const Nephron = (() => {
  const { v3, fixed, place, stretch, reached, roomOn, colour } = Rooms, S = KidneyShape, R = Recording, LAG = .3, rnd = (i, k) => mulb(i * 11 + k);
  /* places on the way, as KidneyShape counts them: its ends of the parts, the bottom of the loop, and where the kept molecule leaves */
  const { pct, tdl, atl, tal, dct, cd } = S.seg, LEAVES = Math.round(lerp(cd.from, cd.to, .56)), MACULA = dct.from;
  /* real seconds in each part, from the drop's journey (index.html, URINES): the proximal tubule 15, the loop 45, the distal tubule 30, the collecting duct 180 */
  function tubule(leaveForBlood = R.THIRSTY){
    const C = S.toRide(S.TUFT), pole = S.toRide(S.points[pct.from].p), out = v3.norm(v3.sub(pole, C)), CAP = Math.hypot(...v3.sub(pole, C)), KNOT = CAP * .67, MID = CAP * .875;
    /* round the knot of capillaries to the opening of the tubule */
    const aside = v3.norm([-out[1] * .75, out[0] * .75, .66]), on = (deg, r) => v3.add(C, v3.add(v3.mul(out, Math.cos(deg * Math.PI / 180) * r), v3.mul(aside, Math.sin(deg * Math.PI / 180) * r)));
    const arc = [140, 119, 98, 77, 57, 39].map(d => on(d, MID)).concat([on(22, MID * 1.04), v3.sub(pole, v3.mul(out, .1))]), LAST = leaveForBlood ? LEAVES + 30 : cd.to, marks = [pct.from]; for (let i = pct.from + 4; i < LAST - 2; i += 4) marks.push(i); marks.push(LAST);
    /* the page's bends are too sharp to ride, so they are rounded */
    const way = [...arc, ...Vessels.round(Vessels.round(marks.map(i => S.toRide(S.points[i].p)), 22).map((p, i) => { /* straight out of the capsule first */ const s = i * .13, k = 1 - smooth(.1, .9, s); return v3.add(v3.mul(p, 1 - k), v3.mul(v3.add(pole, v3.mul(out, s)), k)); }), 3)], path = Ride.makePath(way.map(fixed), place); path.read(); const first = arc.length, door = path.stop[first];
    /* from the length along the path to the place on the nephron, and back */
    const placeAt = s => { let k = first; while (k < path.stop.length - 2 && path.stop[k + 1] < s) k++; return lerp(marks[k - first], marks[k - first + 1], clamp((s - path.stop[k]) / (path.stop[k + 1] - path.stop[k]))); }, sAt = i => { let k = 0; while (k < marks.length - 2 && marks[k + 1] < i) k++; return lerp(path.stop[first + k], path.stop[first + k + 1], (i - marks[k]) / (marks[k + 1] - marks[k])); };
    /* slower where it turns, and long enough in each part [until, seconds] to read its words */
    const zones = [[door + .05, 8.4], [sAt(tdl.from), 9.5], [sAt(tdl.to - 2), 6], [sAt(tal.from), 5], [sAt(MACULA - 14), 8.5], [sAt(dct.from + 32), 9.2], [sAt(cd.from - 8), 7.5], [leaveForBlood ? sAt(LEAVES) : path.length - .62, 11.5]], END = zones.at(-1)[0], ds = .04, gaze = s => v3.norm(v3.sub(path.at(s + .34), path.at(s)));
    const cost = []; for (let s = 0, f = gaze(0); s < END - LAG; s += ds){ const g = gaze(s + ds); cost.push(Math.max(ds / .62, Math.acos(Math.min(1, v3.dot(f, g))) / .5)); f = g; }
    const high = cost.map((_, i) => Math.max(...cost.slice(Math.max(0, i - 2), i + 3))); let even = high.map((_, i) => { const near = high.slice(Math.max(0, i - 5), i + 6); return near.reduce((a, b) => a + b) / near.length; }), done = 0;
    for (const [to, least] of zones){ const n = Math.min(even.length, Math.round((to - LAG) / ds)), sum = even.slice(done, n).reduce((a, b) => a + b, 0), k = Math.max(1, least / sum); for (let i = done; i < n; i++) even[i] *= k; done = n; }
    const keys = [[0, LAG]]; let sum = 0; even.forEach((d, i) => { sum += d / 30; if (i % 5 === 4 || i === even.length - 1) keys.push([sum, LAG + (i + 1) * ds]); }); const T = sum, position = Ride.curve(keys);
    /* the clock: each part takes its own time, from the stop where it starts */
    const when = reached(position, 0, T), ends = [[0, 0], [when(door + .05), .9], [when(sAt(pct.to)), 15.9], [when(sAt(MACULA - 14)), 60.9], [when(sAt(cd.from - 8)), 90.9], [T, 90.9 + (leaveForBlood ? 180 * (LEAVES - cd.from) / (cd.to - cd.from) : 180)]];
    const leg = t => { let k = 0; while (k < ends.length - 2 && ends[k + 1][0] <= t) k++; return k; }, rate = t => { const k = leg(t); return (ends[k + 1][1] - ends[k][1]) / (ends[k + 1][0] - ends[k][0]); }, seconds = t => { const k = leg(t); return ends[k][1] + (t - ends[k][0]) * rate(t); };

    const tubeWay = [.45, .22].map(d => v3.sub(pole, v3.mul(out, d))).concat(way.slice(first)), widths = [[pct.from, .2], [pct.to - 8, .2], [tdl.from + 10, .14], [atl.to - 6, .14], [tal.from + 14, .18], [dct.from, .19], [dct.to, .21], [cd.to, .26]], width = i => { let k = 0; while (k < widths.length - 2 && widths[k + 1][0] < i) k++; return lerp(widths[k][1], widths[k + 1][1], smooth(widths[k][0], widths[k + 1][0], i)); };
    let own = 0; const tube = stretch({ way: tubeWay, radius: s => width(placeAt(s + own)), back: .7, ahead: 1.7, sides: 14,
      /* the wall takes the colour of the tissue around it, by its osmolality. The macula densa lies on the side of its own glomerulus */
      tones(c, { s, c: at, a, b }, j){ const i = placeAt(s + own), w = 2 * Math.PI * j / 14, face = v3.add(v3.mul(a, Math.cos(w)), v3.mul(b, Math.sin(w))), wall = R3D.cmix(i < pct.to - 6 ? c.proximal : c.tubule, R.osmColour(R.at(i).around), .5); return Math.abs(i - MACULA) < 14 && v3.dot(face, v3.norm(v3.sub(C, at))) > .35 ? c.macula : wall; } });
    own = door - tube.path.stop[2];
    const capsule = Rooms.ball(C, () => CAP * 1.05, 12, 20), knot = Rooms.ball(C, d => KNOT * (1 + .07 * Math.sin(d[0] * 9 + 1) * Math.sin(d[1] * 8) + .04 * Math.sin(d[2] * 11 + d[0] * 5)), 16, 24, true); knot.colour = (c, i) => mulb(i * 3 + 5) > .5 ? c.knot : c.knotLight;
    const rooms = [{ id: "bowman", meshes: [capsule, knot], colour: colour("capsule"), holds: p => { const d = Math.hypot(...v3.sub(p, C)); return Math.min(CAP * 1.05 - d, d - KNOT * 1.1); } }, { id: "tubule", meshes: [tube.mesh], colour: colour("tubule"), holds: tube.holds }], doors = [[door, "bowman", "tubule"]];
    /* what drifts along in the tubule, 60 molecules of water and 40 of salt at the start. One is taken back where the model's
       share falls below its own, and goes out through the wall there */
    const goneAt = (share, of) => { let a = pct.from, b = cd.to; if (of(b) >= share) return 1e9; for (let i = 0; i < 26; i++){ const m = (a + b) / 2; if (of(m) > share) a = m; else b = m; } return sAt(Math.min(a, LAST)) + (a > LAST ? 1e3 : 0); };
    const drift = [[60, R.water, false], [40, R.salt, true]].flatMap(([n, of, salt], k) => Array.from({ length: n }, (_, i) => ({ salt, gone: goneAt((i + .5) / n, of), ds: 1.75 * rnd(i + k * 100, 1) - .35, a: 6.283 * rnd(i + k * 100, 2), r: .78 * Math.sqrt(rnd(i + k * 100, 3)), w: 6 * rnd(i, 4) })));
    const fresh = Array.from({ length: 80 }, (_, i) => ({ a: 6.283 * rnd(i, 5), b: 6.283 * rnd(i, 6), w: rnd(i, 7), v: 2 + 2 * rnd(i, 8) }));
    /* the opening is out of sight once the tubule has turned */
    const opening = [{ id: "pole", rooms: ["bowman", "tubule"], centre: fixed(pole), towards: fixed(path.at(door + .02)), r: .175 }], none = []; let now = 0;
    const trip = { rooms, doors, get portals(){ return position(now) - LAG < door + 1.4 ? opening : none; }, path, position, roomAt: roomOn(doors, "bowman"), lag: LAG, /* the capillaries below us */ up: v3.sub(way[0], C), start: 0, end: T, place, clearance: (id, p) => rooms.find(r => r.id === id).holds(p),
      rest(){ this.pose(0); }, pose(t){ now = t; tube.pose(Math.max(0, position(t) - LAG - own), t); }, seconds, rate, ends, timeAt: i => when(sAt(i)), at: t => position(t) < door ? { f: 1, o: 290, around: 300, seg: "bowman" } : R.at(placeAt(position(t))),
      stops: [{ id: "bowman", t: 0, still: 3 / 30 }, { id: "pct", t: when(door + .05), still: when(door + .8) }, { id: "tdl", t: when(sAt(tdl.from)), still: when(sAt(tdl.from + 60)) }, { id: "atl", t: when(sAt(tdl.to - 2)), still: when(sAt(atl.from + 30)) }, { id: "tal", t: when(sAt(tal.from)), still: when(sAt(tal.from + 25)) }, { id: "macula", t: when(sAt(MACULA - 14)), still: when(sAt(MACULA - 6)) }, { id: "dct", t: when(sAt(dct.from + 32)), still: when(sAt(dct.from + 70)) }, { id: "cd", t: when(sAt(cd.from - 8)), still: when(sAt(cd.from + 60)) }],
      sprites(t){
        const s = position(t), list = [];
        if (s - LAG < door + .1) for (const [i, d] of fresh.entries()){ /* it comes out of the capillaries all round and collects at the opening */ const u = (d.w + t * d.v) % 1, dir = [Math.sin(d.a) * Math.cos(d.b), Math.cos(d.a), Math.sin(d.a) * Math.sin(d.b)], k = smooth(.2, 1, u), way = v3.norm(v3.add(v3.mul(dir, 1 - k), v3.mul(out, k * 1.02))); list.push(Water.sprite(v3.add(C, v3.mul(way, lerp(KNOT * 1.12, CAP * .9, smooth(0, .5, u)))), "bowman", .012, i + t * 6, Math.min(1, u * 6, (1 - u) * 6), i % 5 === 0)); }
        for (const [i, d] of drift.entries()){ const at = s + d.ds; if (at < door + .05 || at > path.length - .05) continue; const u = (at - d.gone) / .3; if (u >= 1) continue; const r = width(placeAt(at)), k = u <= 0 ? d.r : lerp(d.r, 1, u); list.push(Water.sprite(Water.beside(path, at, d.a + t * .8, Math.max(k * r, .035)), "tubule", d.salt ? .009 : .011, d.w + t * 7, Water.seen(d.ds) * (u > 0 ? 1 - u * u : 1), d.salt)); }
        return list;
      },
      map: { get line(){ const list = Array.from({ length: 12 }, (_, i) => flat(path.at(lerp(LAG, door, i / 12)))); for (let i = pct.from; i <= (leaveForBlood ? LEAVES : cd.to); i += 3) list.push(S.points[i].p); return list; }, at: t => { const s = position(t); return s < door ? flat(path.at(s)) : S.on(placeAt(s)).p; } } };
    const flat = p => v3.add(S.TUFT, v3.mul(v3.sub(p, C), 1 / S.K));
    return Water.rider(trip, .0135);
  }

  /* from the papilla through a small and a large calyx and the pelvis, and down the ureter, which squeezes the urine along */
  function drain(){
    const { small, scaled, even, round, kidney } = Vessels, { tip, calyx } = S.pyramid(S.OURS), way = scaled(even(round([[tip[0] - 26, tip[1] + 7, tip[2] - 2], tip, calyx, ...even(S.ureter, 9)], 3), 22)), path = Ride.makePath(way.map(fixed), place); path.read(); const T = 22 / 30, to = path.length - 1.1, position = Ride.curve([[0, LAG + .15], [6 / 30, 1.5], [12.5 / 30, 2.9], [T, to]]), when = reached(position, 0, T); let now = 0;
    const NARROW = 3.5, tube = stretch({ way, back: .8, ahead: 1.8, sides: 14, radius: s => { const b = position(now), wide = s < 1.3 ? lerp(.24, .2, smooth(.5, 1.3, s)) : s < 2.2 ? lerp(.2, .42, smooth(1.3, 2.2, s)) : lerp(.42, .165, smooth(2.2, NARROW, s)), ureter = smooth(NARROW - .3, NARROW + .2, s); return wide * lerp(1, .12 + .88 * smooth(b - LAG - .32, b - LAG - .1, s), ureter) * lerp(1, 1 - .5 * smooth(b + .4, b + .9, s), ureter); }, folds: (s, j) => 1 + .07 * smooth(NARROW - .3, NARROW + .2, s) * Math.cos(5 * j * 2 * Math.PI / 14) });
    const mates = Array.from({ length: 46 }, (_, i) => ({ ds: 1.5 * rnd(i, 1) - .25, a: 6.283 * rnd(i, 2), r: .7 * Math.sqrt(rnd(i, 3)), salt: i % 4 === 0 }));
    const trip = { rooms: [{ id: "calyx", meshes: [tube.mesh], colour: colour("calyx"), holds: tube.holds }], doors: [], portals: [], path, position, roomAt: () => "calyx", lag: LAG, up: [0, 0, 1], start: 0, end: T, place, clearance: (id, p) => tube.holds(p), rest(){ this.pose(0); }, pose(t){ now = t; tube.pose(position(t) - LAG, t); },
      stops: [{ id: "papilla", t: 0, still: .1 }, { id: "pelvis", t: 6 / 30, still: 9.5 / 30 }, { id: "ureter", t: 14 / 30, still: 18 / 30 }],
      sprites: t => mates.map((m, i) => { const s = position(t) + m.ds; return Water.sprite(Water.beside(path, s, m.a + t, m.r * .17), "calyx", .011, i + t * 6, Water.seen(m.ds), m.salt); }),
      map: { get line(){ return Array.from({ length: 41 }, (_, i) => kidney(path.at(lerp(LAG, to, i / 40)))); }, at: t => kidney(path.at(position(t))) } };
    return Water.rider(trip, .0135);
  }
  return { tubule, drain, LEAVES };
})();
