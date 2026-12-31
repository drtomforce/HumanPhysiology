/* The traveller and what happens to it: asleep in the stomach, woken in the small intestine, then hungry, held off and carried out. */
const Invader = (() => {
  const { v3 } = Rooms, GREEN = "#a8b93a", AMBER = "#d98a2b", GLYCINE = "#eef2f6", VIOLET = "#a06be0", rnd = (i, k) => mulb(i * 11 + k);
  function rod(ctx, x, y, r, t, half = 1.9){ const a = .5 + .25 * Math.sin(t * 14), dx = Math.cos(a) * r * half, dy = -Math.sin(a) * r * half; ctx.lineCap = "round"; for (const [c, w, k] of [["#8a5a10", 1.5, 0], ["#ffd766", 1.24, .04], ["#fff6d2", .42, .24]]){ ctx.beginPath(); ctx.moveTo(x - dx - k * r, y - dy - k * r); ctx.lineTo(x + dx - k * r, y + dy - k * r); ctx.strokeStyle = c; ctx.lineWidth = r * w; ctx.stroke(); } }
  /* wake: 0 asleep, 1 a rod. The coat dulls, swells and splits */
  function draw(ctx, { x, y, r, t }, wake){
    Molecules.glow(ctx, x, y, r * 1.7); if (wake >= 1) return rod(ctx, x, y, r, t);
    const dull = smooth(.12, .5, wake), split = smooth(.55, .97, wake), a = .5 + .25 * Math.sin(t * 14), big = r * (1 + .3 * dull), off = split * r * 2.3, shell = R3D.rgbs(R3D.cmix([150, 92, 30], [120, 96, 74], dull)), core = R3D.rgbs(R3D.cmix([255, 250, 226], [214, 170, 84], dull));
    if (split > 0) rod(ctx, x, y, r, t, .3 + 1.6 * split);
    ctx.save(); ctx.translate(x, y); ctx.rotate(-a); ctx.globalAlpha = 1 - smooth(.75, 1, split);
    for (const s of split > 0 ? [-1, 1] : [0]){ ctx.beginPath(); if (s) ctx.ellipse(s * off, 0, big * 1.45, big * 1.05, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 ? Math.PI / 2 : Math.PI * 1.5); else ctx.ellipse(0, 0, big * 1.45, big * 1.05, 0, 0, 7); if (!s){ ctx.fillStyle = core; ctx.fill(); } ctx.strokeStyle = shell; ctx.lineWidth = r * .42; ctx.stroke(); ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = r * .08; ctx.stroke(); }
    if (split <= 0){ ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.beginPath(); ctx.ellipse(-big * .4, -big * .4, big * .4, big * .2, 0, 0, 7); ctx.fill(); }
    ctx.restore(); ctx.globalAlpha = 1;
  }
  const asleep = (ctx, q) => draw(ctx, q, 0), awake = (ctx, q) => draw(ctx, q, 1);

  /* ---- the stomach and the start of the small intestine, about 90 minutes after the meal, when the acid has caught up ---- */
  const CHYME = ["#c79a56", "#b98a4a", "#d8b478"], lump = (p, room, size, colour, alpha = 1) => ({ p, room, size, paint: (ctx, q) => { const a = alpha * clamp((q.d - .12) / .16); if (a > .02) Molecules.ball(ctx, q.x, q.y, q.r, colour, a); } });
  const beside = (path, s, a, r) => { s = clamp(s, .05, path.length - .05); const c = path.at(s), d = v3.norm(v3.sub(path.at(s + .04), path.at(s - .04))), u = v3.norm(v3.cross(d, Math.abs(d[2]) < .9 ? [0, 0, 1] : [1, 0, 0])), w = v3.cross(d, u); return v3.add(c, v3.add(v3.mul(u, Math.cos(a) * r), v3.mul(w, Math.sin(a) * r))); };
  const food = (trip, n, small) => { const mix = Array.from({ length: n }, (_, i) => ({ u: .18 + .8 * rnd(i, 5), a: 6.283 * rnd(i, 6), r: .88 * Math.sqrt(rnd(i, 7)), size: (.014 + .022 * rnd(i, 8)) * small, c: CHYME[i % 3], w: 6 * rnd(i, 9) }));
    return t => { const sec = trip.sec(t); return mix.map(m => { const x = clamp((m.u - .45) / .55), force = trip.wave.force(sec - Tract.TRAVEL * x), u = clamp(m.u - .07 * force * smooth(.55, .9, x) + .015 * Math.sin(sec * .3 + m.w), .1, .97), k = m.r * (1 - .62 * force * smooth(0, .9, x)); return lump(trip.belly.at(u, Math.cos(m.a + sec * .02) * k, Math.sin(m.a + sec * .02) * k), "stomach", m.size, m.c, .92); }); }; };
  function stomach(){
    const trip = Tract.mixing(88), T = trip.end, inside = food(trip, 60, .9), PALE = Microbe.tones([255, 215, 102]);
    /* active cells swallowed with it lose their shape and fade, one after the other */
    const cells = Array.from({ length: 6 }, (_, i) => ({ ds: .12 + .09 * i, a: 1 + 2.4 * i, r: .07 + .05 * rnd(i, 1), dies: T * (.25 + .09 * i), w: 6 * rnd(i, 2) }));
    trip.stops = [{ id: "spore", t: 0, still: T * .42 }]; trip.sprites = t => [...inside(t), ...cells.map(c => { const k = smooth(c.dies, c.dies + T * .22, t), p = beside(trip.path, trip.position(t) + c.ds, c.a + t * 3, c.r); return { p, room: "stomach", size: .02, paint(ctx, q){ const see = (1 - k) * clamp((q.d - .1) / .1); if (see > .02) Microbe.paint(ctx, q, trip.view.eye, q.r * q.d / .02, Math.cos(c.w), Math.sin(c.w), .3, .014 * (1 - .7 * k), .011 * (1 + .8 * k), PALE, see, 1 - k); } }; })]; return trip;
  }
  function pylorus(){ const trip = Tract.emptying(90); trip.stops = []; trip.sprites = food(trip, 70, .55); return trip; }
  /* bile comes out of the ampulla */
  function bile(still){
    const trip = Tract.duodenum(95), { p, side, s: from } = trip.mouth, seen = ds => 1 - smooth(.6, 1, ds), JUICE = [GREEN, "#e9edf2", "#93a631"];
    const stream = Array.from({ length: 60 }, (_, i) => ({ w: rnd(i, 1), a: 6.283 * rnd(i, 2), r: .12 * Math.sqrt(rnd(i, 3)), v: .7 + .6 * rnd(i, 4), size: .009 + .007 * rnd(i, 5), c: JUICE[i % 3] })), mush = Array.from({ length: 34 }, (_, i) => ({ ds: 1.7 * rnd(i, 6) - .3, a: 6.283 * rnd(i, 7), r: .13 * Math.sqrt(rnd(i, 8)), size: .007 + .009 * rnd(i, 9) }));
    trip.stops = [{ id: "wake", t: 0, still }]; trip.sprites = t => { const sec = trip.sec(t), s = trip.position(t), open = Recording.oddi(trip.minute + sec / 60); return [...mush.map((m, i) => lump(beside(trip.path, s + m.ds, m.a + sec * .05, m.r), "duodenum", m.size, CHYME[i % 3], .9 * seen(m.ds))), ...stream.filter((m, i) => i < stream.length * open).map(m => { const u = (sec * .07 * m.v + m.w) % 1, to = beside(trip.path, from + .04 + u * 1.7, m.a, m.r), k = smooth(0, .3, u); return lump(v3.add(v3.mul(v3.add(p, v3.mul(side, -.03 - .1 * u)), 1 - k), v3.mul(to, k)), "duodenum", m.size * (1 - smooth(.9, 1, u)), m.c, .9 * seen(from + .04 + u * 1.7 * k - s)); })]; }; return trip;
  }

  const stage = (o, extra) => { const list = [], trip = crowdTrip({ ...o, extra: t => { list.length = 0; extra(trip, t, list); return list; } }); return trip; }, along = (trip, t) => trip.path.at(trip.position(t));
  /* ---- close up: bile salts and glycine reach the coat, and it opens ---- */
  function waking(o){
    const seconds = 15, T = seconds / 30, wake = t => smooth(0, 1, clamp((t / T - .12) / .74)), bits = Array.from({ length: 46 }, (_, i) => { const c = 2 * rnd(i, 1) - 1, a = 6.283 * rnd(i, 2), s = Math.sqrt(1 - c * c); return { d: [s * Math.cos(a), s * Math.sin(a), c], w: rnd(i, 3), far: .55 + .6 * rnd(i, 4), dot: Microbe.dot("crowd", i % 3 ? .021 : .015, i % 3 ? GREEN : GLYCINE) }; });
    const trip = stage({ ...o, share: .03, food: 40, seconds, travel: .45, haze: [146, 104, 62], stops: () => [] }, (trip, t, list) => { const p = along(trip, t); for (const b of bits){ const u = (t / T * 2.4 + b.w) % 1, r = lerp(b.far, .13, smooth(0, .8, u)); for (let k = 0; k < 3; k++) b.dot.p[k] = p[k] + b.d[k] * r; b.dot.alpha = smooth(0, .15, u) * (1 - smooth(.86, 1, u)) * (1 - .8 * smooth(.6, .9, t / T)); list.push(b.dot); } });
    trip.wake = wake; trip.drawTraveller = (ctx, q) => draw(ctx, q, wake(q.t)); trip.travellerSize = .11; return trip;
  }
  /* ---- food that others take first, and one neighbour that changes bile acids ---- */
  function hungry(o){
    const seconds = 19, T = seconds / 30, n = 7, FOOD = "#ffd678";
    const trip = stage({ ...o, food: 14, seed: 1, seconds, travel: .5, stops: T => [{ id: "hungry", t: 0, still: T * .55 }] }, (trip, t, list) => {
      made ||= make(trip); for (const e of made.meals){ list.push(e.eater.move(t)); const u = clamp((t - e.t + T * .2) / (T * .2)), k = smooth(.35, 1, u); for (let j = 0; j < 3; j++) e.dot.p[j] = lerp(lerp(e.start[j], e.near[j], u), e.mouth[j], k); e.dot.alpha = smooth(0, .15, u) * (1 - smooth(.94, 1, u)); if (e.dot.alpha > .02) list.push(e.dot); }
      list.push(made.changer.move(t)); const p = along(trip, t), c = made.at; for (const b of made.bile){ const u = (t / T * 3 + b.w) % 1, changed = u > .5, d = changed ? b.after : b.before, r = changed ? (u - .5) * 2 : 1 - u * 2; for (let j = 0; j < 3; j++) d.p[j] = c[j] + b.d[j] * (.1 + .6 * r) * (changed ? 1 : -1); d.alpha = 1 - smooth(.7, 1, r); list.push(d); }
      for (const m of made.shots){ const u = (t / T * 2 + m.w) % 1; for (let j = 0; j < 3; j++) m.dot.p[j] = lerp(c[j], p[j], u * .84) + m.d[j] * .16 * Math.sin(Math.PI * u); m.dot.alpha = smooth(0, .1, u) * (1 - smooth(.8, 1, u)) * smooth(T * .3, T * .42, t); if (m.dot.alpha > .02) list.push(m.dot); }
    });
    let made = null; const way = i => { const c = 2 * rnd(i, 21) - 1, a = 6.283 * rnd(i, 22), s = Math.sqrt(1 - c * c); return [s * Math.cos(a), s * Math.sin(a), c]; };
    function make(trip){
      const kinds = o.groups.filter(g => ["bact", "buty", "bifi"].includes(g.id)), put = (s, x, y) => { const q = trip.path.at(Math.min(s, trip.path.length)); return [q[0] + x, q[1] + y, q[2]]; };
      const meals = Array.from({ length: n }, (_, i) => { const at = T * (.16 + .8 * i / (n - 1)), s = trip.position(at) + .42, side = i % 2 ? 1 : -1, near = put(s, .06 * side, .04), mouth = put(s + .05, .36 * side, .14 * (rnd(i, 1) - .5)), home = [mouth[0] + .2 * side, mouth[1] + .05, mouth[2]]; return { t: at, near, mouth, start: put(s + .7, -.35 * side, .3), dot: Microbe.dot("crowd", .045, FOOD), eater: Microbe.one({ scene: trip, room: "crowd", a: [1, .3 * (rnd(i, 2) - .5), .2], l: .19, w: .15, colour: kinds[i % 3].colour, at(t, p){ const gulp = Math.exp(-(((t - at) / (T * .03)) ** 2)); for (let j = 0; j < 3; j++) p[j] = home[j]; p[0] -= .05 * side * gulp; } }) }; });
      const home = put(trip.position(T * .62) + .5, -.52, .3); return { meals, at: home, changer: Microbe.one({ scene: trip, room: "crowd", a: [.8, .5, .3], l: .24, w: .13, colour: [196, 178, 150], at(t, p){ for (let j = 0; j < 3; j++) p[j] = home[j]; } }), bile: Array.from({ length: 16 }, (_, i) => ({ w: i / 16, d: way(i), before: Microbe.dot("crowd", .024, GREEN), after: Microbe.dot("crowd", .024, AMBER) })), shots: Array.from({ length: 7 }, (_, i) => ({ w: i / 7, d: way(i + 40), dot: Microbe.dot("crowd", .026, VIOLET) })) };
    }
    trip.growth = t => 1 - smooth(T * .05, T * .75, t); return trip;
  }
  /* ---- fibre is taken apart, passed on and turned into butyrate, which feeds the lining ---- */
  function sharing(o){
    const seconds = 19, T = seconds / 30, tone = id => o.groups.find(g => g.id === id).colour, sites = [{ x: -.95, y: 2.1, z: -.7, s: -1 }, { x: .75, y: 1.95, z: -2.3, s: 1 }];
    return liningTrip({ ...o, seconds, way: [[.2, 3.5, 2.5], [.12, 3.1, 1.8], [.02, 2.75, 1], [-.05, 2.55, .2], [0, 2.5, -.5], [.02, 2.5, -1]], stops: T => [{ id: "neighbours", t: 0, still: T * .6 }],
      glow: (x, z, t) => sites.reduce((k, c) => k + Math.exp(-((x - c.x - .55 * c.s) ** 2 + (z - c.z) ** 2) / 1.1) * smooth(T * .2, T * .45, t) * (.75 + .2 * Math.sin(t * 40 + x * 3)), 0),
      acts(scene){ const Z = scene.Z, list = [], set = (d, x, y, z, a) => { d.p[0] = x * Z; d.p[1] = y * Z; d.p[2] = z * Z; d.alpha = a; if (a > .02) list.push(d); }, dots = (n, size, c) => Array.from({ length: n }, () => Microbe.dot("lining", size * Z, c)), fixedAt = (x, y, z) => (t, p) => { p[0] = x * Z; p[1] = (y + .02 * Math.sin(t * 20 + x)) * Z; p[2] = z * Z; };
        const all = sites.map(c => ({ c, chain: dots(16, .042, "#cfe08a"), sugar: dots(6, .036, "#f4f0d0"), butyrate: dots(16, .042, "#ffc23c"), cutter: Microbe.one({ scene, room: "lining", a: [.5, .8, .1], l: .12, w: .13, colour: tone("bact"), at: fixedAt(c.x, c.y, c.z) }), maker: Microbe.one({ scene, room: "lining", a: [.9, -.3, .2], l: .13, w: .13, colour: tone("buty"), at: fixedAt(c.x + .62 * c.s, c.y - .12, c.z) }) }));
        return t => { list.length = 0; const u = t / T; for (const { c, chain, sugar, butyrate, cutter, maker } of all){ list.push(cutter.move(t), maker.move(t));
          chain.forEach((d, i) => { const k = i - u * 11; set(d, c.x - c.s * (.14 + .075 * Math.max(0, k)), c.y + .07 * Math.sin(i * .7) + .1 + .012 * i, c.z + .05 * Math.cos(i * .9), smooth(-.5, .3, k)); });
          sugar.forEach((d, i) => { const v = (u * 4 + i / 6) % 1; set(d, c.x + c.s * lerp(.1, .52, v), c.y + .14 * Math.sin(Math.PI * v) - .1 * v, c.z + .06 * Math.sin(i * 2), smooth(0, .1, v) * (1 - smooth(.9, 1, v)) * smooth(.04, .12, u)); });
          butyrate.forEach((d, i) => { const v = (u * 2.2 + i / 16) % 1, a = 6.283 * rnd(i, 31), r = .7 * v * Math.sqrt(rnd(i, 32)); set(d, c.x + .62 * c.s + r * Math.cos(a), lerp(c.y - .2, .2, v), c.z + r * Math.sin(a), smooth(0, .08, v) * (1 - smooth(.92, 1, v)) * smooth(.1, .2, u)); }); } return list; }; } });
  }
  /* ---- the inner mucus holds it off, and IgA clumps bacteria ---- */
  function wall(o){
    const seconds = 19, T = seconds / 30, HERE = [-.62, 1.75, -1.5];
    return liningTrip({ ...o, seconds, plumes: 9, way: [[.25, 3.3, 2.5], [.18, 2.7, 1.8], [.05, 1.95, 1], [0, 1.5, .3], [.02, 1.36, -.3], [.06, 1.42, -.9], [.1, 1.62, -1.5]], stops: T => [{ id: "wall", t: 0, still: T * .68 }],
      acts(scene){ const Z = scene.Z, list = [], rods = Array.from({ length: 5 }, (_, i) => { const a = i * 1.2566, out = [Math.cos(a), .7 * Math.sin(a * 2), Math.sin(a)]; return { out, s: Microbe.one({ scene, room: "lining", a: [Math.cos(a + 1), .5 - rnd(i, 1), Math.sin(a + 1)], l: .1, w: .1, colour: o.groups[[5, 0, 5, 3, 0][i]].colour, at(t, p){ const r = lerp(.5, .15, smooth(T * .25, T * .6, t)); for (let k = 0; k < 3; k++) p[k] = (HERE[k] + out[k] * r + (k === 1 ? .25 * smooth(T * .7, T, t) : 0)) * Z; } }) }; });
        const ys = Array.from({ length: 24 }, (_, i) => { const c = 2 * rnd(i, 41) - 1, a = 6.283 * rnd(i, 42), q = Math.sqrt(1 - c * c), d = [q * Math.cos(a), c, q * Math.sin(a)], s = { p: [0, 0, 0], room: "lining", size: .05 * Z, through: true, paint(ctx, m){ const r = m.r, w = Math.atan2(-d[1], d[0]) + Math.PI; ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(w); ctx.globalAlpha = smooth(.1, .25, m.d); ctx.lineCap = "round"; for (const [c, k] of [["#3f5f86", .52], ["#bfe3ff", .32]]){ ctx.strokeStyle = c; ctx.lineWidth = r * k; ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(0, 0); ctx.lineTo(r * .8, -r * .65); ctx.moveTo(0, 0); ctx.lineTo(r * .8, r * .65); ctx.stroke(); } ctx.restore(); } }; return { s, d, target: rods[i % 5], from: .9 + .5 * rnd(i, 43), when: .15 + .35 * rnd(i, 44) }; });
        return t => { list.length = 0; for (const r of rods) list.push(r.s.move(t)); for (const y of ys){ const k = smooth(T * y.when, T * (y.when + .25), t); for (let j = 0; j < 3; j++) y.s.p[j] = y.target.s.p[j] + y.d[j] * lerp(y.from, .1, k) * Z; list.push(y.s); } return list; }; } });
  }
  /* ---- carried along, past spores that never woke ---- */
  function leaving(o){
    const spores = Array.from({ length: 7 }, (_, i) => ({ s: 1.5 + .52 * i, a: 2.2 * i + .6, p: [0, 0, 0], room: "crowd", size: .1, through: true, paint(ctx, q){ const k = smooth(.2, .45, q.d) * (1 - smooth(1.9, 2.6, q.d)); if (k < .02) return; ctx.globalAlpha = k; ctx.beginPath(); ctx.ellipse(q.x, q.y, q.r * .95, q.r * .68, i, 0, 7); ctx.fillStyle = "#f3e6c4"; ctx.fill(); ctx.strokeStyle = "#8a5a2a"; ctx.lineWidth = q.r * .27; ctx.stroke(); ctx.globalAlpha = 1; } }));
    return stage({ ...o, food: 6, seed: 2, seconds: 10, travel: .5, stops: T => [{ id: "swept", t: 0, still: T * .6 }] }, (trip, t, list) => { for (const x of spores){ const c = trip.path.at(Math.min(x.s, trip.path.length)); x.p[0] = c[0] + .42 * Math.cos(x.a); x.p[1] = c[1] + .36 * Math.sin(x.a); x.p[2] = c[2]; list.push(x); } });
  }
  return { draw, asleep, awake, stomach, pylorus, bile, waking, hungry, sharing, wall, leaving };
})();
