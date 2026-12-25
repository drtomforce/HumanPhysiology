/* The ride of a bite's starch, from the swallow to the blood of the villus, where it is glucose. */
const Starch = (() => {
  const { v3 } = Rooms, BREAD = ["#d9b277", "#c99c5c", "#e4c48e"], CHYME = ["#c79a56", "#b98a4a", "#d8b478"];
  const lump = (p, room, size, colour, alpha = 1) => ({ p, room, size, paint: (ctx, q) => { const a = alpha * clamp((q.d - .12) / .16); /* nothing sticks to the lens */ if (a > .02) Molecules.ball(ctx, q.x, q.y, q.r, colour, a); } });
  const beside = (path, s, a, r) => { s = clamp(s, .05, path.length - .05); const c = path.at(s), d = v3.norm(v3.sub(path.at(s + .04), path.at(s - .04))), u = v3.norm(v3.cross(d, Math.abs(d[2]) < .9 ? [0, 0, 1] : [1, 0, 0])), w = v3.cross(d, u); return v3.add(c, v3.add(v3.mul(u, Math.cos(a) * r), v3.mul(w, Math.sin(a) * r))); };
  const rnd = (i, k) => mulb(i * 11 + k);

  /* 1 the swallow: the rest of the bite goes just ahead */
  const swallow = Tract.swallow(), crumbs = Array.from({ length: 34 }, (_, i) => ({ ds: .06 + .17 * rnd(i, 1), a: 6.283 * rnd(i, 2), r: .085 * Math.sqrt(rnd(i, 3)), size: .018 + .014 * rnd(i, 4), c: BREAD[i % 3] }));
  swallow.sprites = t => { const s = swallow.position(t), door = swallow.doors[0][0], spread = 1 + 2.4 * smooth(door + .1, door + 1.1, s); return crumbs.map(m => { const at = s + m.ds, near = 1 - .45 * Math.exp(-(((at - door) / .12) ** 2)); return lump(beside(swallow.path, at, m.a, m.r * spread * near), swallow.roomAt(at), m.size, m.c); }); };

  /* 2 and 3 the stomach: what it holds moves with the waves, and near the pylorus is thrown back */
  const food = (trip, n, small) => { const mix = Array.from({ length: n }, (_, i) => ({ u: .18 + .8 * rnd(i, 5), a: 6.283 * rnd(i, 6), r: .88 * Math.sqrt(rnd(i, 7)), size: (.014 + .03 * rnd(i, 8)) * small, c: CHYME[i % 3], w: 6 * rnd(i, 9) }));
    return t => { const sec = trip.sec(t); return mix.map(m => { const x = clamp((m.u - .45) / .55), force = trip.wave.force(sec - Tract.TRAVEL * x), u = clamp(m.u - .07 * force * smooth(.55, .9, x) + .015 * Math.sin(sec * .3 + m.w), .1, .97), k = m.r * (1 - .62 * force * smooth(0, .9, x)); return lump(trip.belly.at(u, Math.cos(m.a + sec * .02) * k, Math.sin(m.a + sec * .02) * k), "stomach", m.size, m.c, .92); }); }; };
  const mixing = Tract.mixing(), emptying = Tract.emptying(); mixing.sprites = food(mixing, 80, 1); { const inside = food(emptying, 90, .62), squirt = Array.from({ length: 26 }, (_, i) => ({ ds: .5 * rnd(i, 1) - .06, a: 6.283 * rnd(i, 2), r: .07 * Math.sqrt(rnd(i, 3)), size: .008 + .009 * rnd(i, 4), c: CHYME[i % 3] }));
    emptying.sprites = t => { const s = emptying.position(t); return [...inside(t), ...squirt.map(m => { const at = s + m.ds /* small enough to pass */; return lump(beside(emptying.path, at, m.a, m.r), emptying.roomAt(at), m.size, m.c, .92); })]; }; }

  /* 4 the duodenum: bile and pancreatic juice come out of the ampulla, as far as it is open, and go along */
  const duodenum = Tract.duodenum(), JUICE = ["#a8b93a", "#e9edf2", "#93a631", "#dfe7f1"], stream = Array.from({ length: 64 }, (_, i) => ({ w: rnd(i, 1), a: 6.283 * rnd(i, 2), r: .12 * Math.sqrt(rnd(i, 3)), v: .7 + .6 * rnd(i, 4), size: .009 + .007 * rnd(i, 5), c: JUICE[i % 4] }));
  const chime = (trip, id, n, size, c) => { const list = Array.from({ length: n }, (_, i) => ({ ds: 1.7 * rnd(i, 1) - .3, a: 6.283 * rnd(i, 2), r: .13 * Math.sqrt(rnd(i, 3)), size: size * (.6 + .8 * rnd(i, 4)), w: rnd(i, 5) })); return t => { const s = trip.position(t); return list.map((m, i) => c(beside(trip.path, s + m.ds, m.a + trip.sec(t) * .05, m.r), id, m.size, i, t, seen(m.ds))); }; };
  /* walls do not hide small things, so they fade before the next bend does */
  const seen = ds => 1 - smooth(.6, 1, ds);
  { const { p, side, s: from } = duodenum.mouth, inside = chime(duodenum, "duodenum", 40, .012, (q, id, size, i, t, a) => lump(q, id, size, CHYME[i % 3], .9 * a));
    duodenum.sprites = t => { const sec = duodenum.sec(t), s = duodenum.position(t), open = Recording.oddi(duodenum.minute + sec / 60); return [...inside(t), ...stream.filter((m, i) => i < stream.length * open).map(m => { const u = (sec * .07 * m.v + m.w) % 1, to = beside(duodenum.path, from + .04 + u * 1.7, m.a, m.r), k = smooth(0, .3, u); return lump(v3.add(v3.mul(v3.add(p, v3.mul(side, -.03 - .1 * u)), 1 - k), v3.mul(to, k)), "duodenum", m.size * (1 - smooth(.9, 1, u)), m.c, .9 * seen(from + .04 + u * 1.7 * k - s)); })]; }; }
  /* 5 the jejunum: starch is now short chains */
  const jejunum = Tract.jejunum(); jejunum.sprites = chime(jejunum, "jejunum", 46, .0075, (p, room, size, i, t, a) => ({ p, room, size, paint: (ctx, q) => { const k = a * clamp((q.d - .1) / .1); if (k > .02) Sugar.chain(ctx, q.x, q.y, q.r, 1 + i % 3, i + t * 5, k); } }));

  /* 6 to 8 the villi, the cell and the blood */
  const villi = villiTrip({ id: "villi", seconds: 12, colour: "villus", stops: T => [{ id: "villus", t: 0, still: T * .45 }] }), brush = villiTrip({ id: "microvilli", seconds: 6, colour: "microvillus", slim: .62, apart: .8, move: .5, stops: T => [{ id: "brushBorder", t: 0, still: T + .17 }] });
  for (const [trip, n] of [[villi, 44], [brush, 36]]){ const list = Array.from({ length: n }, (_, i) => { const a = 6.283 * rnd(i, 1); return { p: [2.4 * Math.sqrt(rnd(i, 2)) * Math.cos(a), .5 + 3.6 * rnd(i, 3), 2.4 * Math.sqrt(rnd(i, 2)) * Math.sin(a) - .5], w: 6 * rnd(i, 4), n: 1 + i % 2 }; }).filter(m => trip.clearance("", v3.mul(m.p, trip.Z)) > .06);
    trip.sprites = t => list.map((m, i) => ({ p: m.p.map((x, k) => (x + .06 * Math.sin(t * 18 + m.w + k * 2)) * trip.Z), room: trip.rooms[0].id, size: .014, paint: (ctx, q) => Sugar.chain(ctx, q.x, q.y, q.r, m.n, m.w + t * 5, .95) })); }
  const cell = wallTrip(), blood = bloodTrip(.5), HERE = S => ({ at: () => S }), last = jejunum.map.at(jejunum.end); for (const s of [villi, brush, cell, blood]) s.map = HERE(last);

  const parts = [{ trip: swallow, scale: "about twice" }, { trip: mixing, scale: "about twice" }, { trip: emptying, scale: "about twice" }, { trip: duodenum, scale: "about twice" }, { trip: jejunum, scale: "about twice" }];
  for (const p of parts) Object.assign(p, { real: p.trip.minute * 60, lasts: p.trip.end * 30 * p.trip.faster });
  /* the times of the last steps are estimates (README) */
  parts.push({ trip: villi, real: 50 * 60, lasts: 36, scale: "about 400 times" }, { trip: brush, real: 50 * 60 + 36, lasts: 3, scale: "about 400,000 times" }, { trip: cell, real: 50 * 60 + 39, lasts: 2, scale: "about 15 million times" }, { trip: blood, real: 50 * 60 + 41, lasts: .5, scale: "about 7,000 times" });
  const ride = joinScenes(parts), { sceneAt, local, clock } = ride, U = t => local(t) / parts[sceneAt(t)].trip.end;

  /* how much of the bite's starch has not been cut yet, in %, and the length our chain is drawn with */
  const SHARE = [[100, 95], [92, 86], [72, 70], [68, 14], [6, 3], [2, 1], [1, 0], [0, 0], [0, 0]], share = t => { const [a, b] = SHARE[sceneAt(t)]; return lerp(a, b, U(t)); };
  const beads = t => 2 + 12 * share(t) / 100, tract = parts.slice(0, 7);
  tract.forEach((p, i) => { p.trip.travellerSize = i > 4 ? .019 : .0125; p.trip.drawTraveller = (ctx, { x, y, r, t }) => Sugar.chain(ctx, x, y, r, i > 4 ? 2 : beads(p.from + t), .4 + t * 6, 1, true); });
  const text = s => s < 60 ? `${s.toFixed(s < 10 ? 1 : 0)} s` : `${Math.floor(s / 60)} min ${Math.floor(s % 60)} s`;
  function pace(t, rate){ const x = parts[sceneAt(t)].rate / 30 * rate, say = v => v < 9.5 ? String(+v.toFixed(1)) : String(Math.round(v)); return x > 1.06 ? `${say(x)} times faster than life` : x < .94 ? `slowed ${say(1 / x)} times` : "as fast as in life"; }
  function state(t){
    const k = sceneAt(t), u = local(t), trip = parts[k].trip, size = `picture enlarged ${parts[k].scale}`, large = "starch and sugars drawn far too large", minute = trip.minute + (trip.sec ? trip.sec(u) / 60 : 0), left = () => `${Math.round(Recording.at("left", minute))}% of the meal still in the stomach`;
    return [() => `${size} · lower oesophageal sphincter ${swallow.les(u) > .5 ? "open" : "shut"} · ${large}`, () => `${size} · 3 waves a minute · pylorus shut · ${left()}`, () => `${size} · pylorus ${emptying.portals[0].valve.open(u) > .5 ? "open" : "shut"} · about ${Recording.emptying(minute).toFixed(1)} kcal a minute leave the stomach · ${left()}`,
      () => `${size} · yellow-green: bile, white: pancreatic juice · ${large}`, () => `${size} · ${large}`, () => `${size} · ${large}`, () => `${size} · each finger is a microvillus, about 1 µm tall`, () => `${size} · yellow: glucose, violet: sodium · the cell is drawn far too thin`, () => `${size} · glucose drawn far too large`][k]();
  }
  const gauge = t => { const s = share(t); return { label: "Still starch", text: s > 9.5 ? `about ${Math.round(s / 5) * 5}%` : s >= 1.5 ? `about ${Math.round(s)}%` : sceneAt(t) < 6 ? "under 2%" : "none", share: s / 100, colour: Sugar.GLUCOSE }; };
  return Object.assign(ride, { state, gauge, share, beads, pace, timeText: (t, rate) => `${text(clock(t))} after the swallow · ${pace(t, rate)}`, links: lines => lines.slice(1).map((l, i) => [lines[i].at(-1), l[0]]) });
})();
