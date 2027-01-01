/* After antibiotics from stop 4 on: the bacterium feasts and divides, its toxins break the lining, neutrophils come, a drug
   leaves only spores, and donated residents return. */
const Infection = (() => {
  const { v3 } = Rooms, { stage, along, rnd, GLYCINE } = Invader, YELLOW = [255, 215, 102], FOOD = "#ffd678", A = "#b765d8", B = "#ee5a7c", dir = (i, k) => Microbe.dir(rnd(i, k), rnd(i, k + 1));
  /* ---- food for one becomes eight ---- */
  function feast(o){
    const seconds = 20, T = seconds / 30, BORN = [.3, .52, .74].map(k => k * T), bits = Array.from({ length: 34 }, (_, i) => ({ d: dir(i, 1), w: rnd(i, 3), far: .6 + .6 * rnd(i, 4), dot: Microbe.dot("crowd", i % 3 ? .026 : .018, i % 3 ? FOOD : GLYCINE) }));
    /* long just before it divides */
    const long = t => 3.3 + 2.5 * BORN.reduce((k, b, i) => k + smooth(i ? BORN[i - 1] + .03 * T : 0, b, t) * (t < b ? 1 : 1 - smooth(b, b + .03 * T, t)), 0), many = t => 2 ** BORN.filter(b => t >= b).length;
    let brood = null; const trip = stage({ ...o, share: .1, food: 130, seed: 3, seconds, travel: .42, stops: T => [{ id: "feast", t: 0, still: T * .86 }] }, (trip, t, list) => {
      const p = along(trip, t);
      brood ||= Array.from({ length: 7 }, (_, i) => { const n = i + 1, k = Math.floor(Math.log2(n)), way = [[.5, .45, -.6], [-.6, .35, -.7], [.55, -.4, -.8], [-.75, -.2, -1], [.1, .75, -1.1], [-.3, -.65, -1], [1, .1, -1.3]][i], off = [0, 0, 0]; return { n, born: BORN[k], parent: n - 2 ** k, way, off, s: Microbe.one({ scene: trip, room: "crowd", a: [.88, .45, .15 * (i - 3)], l: .5, w: .2, colour: YELLOW, alpha: t => smooth(0, T * .04, t - BORN[k]), at(t, q){ for (let j = 0; j < 3; j++) q[j] = p0[j] + off[j]; } }) }; });
      for (let j = 0; j < 3; j++) p0[j] = p[j];
      for (const b of brood){ if (t < b.born) continue; const k = smooth(b.born - T * .01, b.born + T * .2, t), from = b.parent ? brood[b.parent - 1].off : ZERO; for (let j = 0; j < 3; j++) b.off[j] = lerp(from[j] + [.32, .16, -.05][j], b.way[j], k); list.push(b.s.move(t)); }
      for (const b of bits){ const u = (t / T * 4 + b.w) % 1, r = lerp(b.far, .1, smooth(0, .85, u)); for (let k = 0; k < 3; k++) b.dot.p[k] = p[k] + b.d[k] * r; b.dot.alpha = smooth(0, .15, u) * (1 - smooth(.85, 1, u)); list.push(b.dot); }
    }), p0 = [0, 0, 0], ZERO = [0, 0, 0];
    trip.many = many; trip.drawTraveller = (ctx, { x, y, r, t }) => { Molecules.glow(ctx, x, y, r * 1.7); Invader.rod(ctx, x, y, r, t, long(t)); }; return trip;
  }

  /* what is seen over the wall: its own bacteria, and molecules that go from one place to another */
  /* cells that have rounded up, on the dark that shows between them */
  function under(ctx, { cells, goblet, round }, t, hurt){ if (hurt < .01) return; for (const [size, y, light] of [[lerp(.56, .39, hurt), .3, .8], [lerp(.4, .27, hurt), .4, 1.08]]) for (const c of cells){ ctx.beginPath(); const d = round(c, size, y); if (!d) continue; const k = light * (.3 + .8 * Math.exp(-d * .5)); ctx.globalAlpha = Math.min(1, hurt * 3); ctx.fillStyle = R3D.rgbs(goblet(c) ? [190, 190, 208] : [226, 100, 92], k); ctx.fill(); } }
  /* harm(t), 0 to 1: each cell sinks at its edges and stands up in its middle, and its surroundings go dark */
  function hurting(o, harm){
    const scene = liningTrip({ ...o, under: (ctx, kit, t) => under(ctx, kit, t, harm(t)) }), { pts, N, cells, goblet, lit } = scene.floor, flat = pts.map(p => p.fixed[1]), base = new Map(lit), pose = scene.pose;
    scene.pose = t => { pose(t); const h = harm(t); pts.forEach((p, k) => p.fixed[1] = flat[k] + h * [-.16, .02, .14][(Math.floor(k / (N + 1)) & 1) + (k % (N + 1) & 1)]); for (const c of cells) lit.set(c, R3D.cmix(base.get(c), [58, 15, 22], Math.min(1, h * 3))); }; return scene;
  }
  const wall = (o, seconds, id, still, way, { harm, ...more }, acts) => hurting({ ...o, dwell: 9, seconds, way, stops: T => id ? [{ id, t: 0, still: T * still }] : [], ...more, acts }, harm);
  const rods = (scene, n, k, y, alpha) => Array.from({ length: n }, (_, i) => { const a = i * 2.4 + k, r = 1.1 + 1.4 * Math.sqrt((i + .5) / n), h = y + .5 * rnd(i, k), w = 6.283 * rnd(i, k + 1), at = [r * Math.cos(a), h, -.9 + r * Math.sin(a)]; return { at, s: Microbe.one({ scene, room: "lining", a: [Math.cos(w), .25, Math.sin(w)], l: .285, w: .08, colour: YELLOW, ...(alpha && { alpha: t => alpha(t, i) }), at(t, p){ for (let j = 0; j < 3; j++) p[j] = (at[j] + .04 * Math.sin(t * 11 + w + j * 2)) * scene.Z; } }) }; });
  const HIGH = [[.25, 3.3, 2.4], [.16, 2.7, 1.7], [.02, 2.1, .9], [-.02, 1.8, .2], [.02, 1.72, -.4], [.06, 1.75, -.9]], LOW = [[-.3, 2.9, 2.3], [-.22, 2.4, 1.6], [-.08, 1.95, .8], [.02, 1.75, .1], [.04, 1.72, -.4], [.02, 1.8, -.8]];
  /* ---- two toxins are let out and sink to the cells ---- */
  function release(o){
    return wall(o, 11, "toxins", .7, HIGH, { harm: () => 0, slime: () => .45 }, scene => { const T = scene.end, list = [], colony = rods(scene, 11, 50, 1.35), drops = Array.from({ length: 44 }, (_, i) => ({ from: colony[i % 11].at, w: rnd(i, 60), x: .5 * (rnd(i, 61) - .5), z: .5 * (rnd(i, 62) - .5), dot: scene.dot(.055, i % 2 ? A : B) }));
      return t => { list.length = 0; for (const c of colony) list.push(c.s.move(t)); for (const d of drops){ const u = (t / T * 1.6 + d.w) % 1; scene.set(list, d.dot, d.from[0] + d.x * u, lerp(d.from[1], .32, u), d.from[2] + d.z * u, smooth(0, .1, u) * (1 - smooth(.92, 1, u))); } return list; }; });
  }
  /* ---- one toxin enters a cell in a bubble. A part of it gets out, and puts sugars on the switches of the cell's skeleton ---- */
  function inside(){
    const M = Molecules, END = 18 / 30, SKIN = -1.7, FREE = -3.1, L = 7.6, x = z => clamp((-z - .5) / (L - .5)); let now = 0;
    const keys = [[0, 0], [.12, x(-1.25)], [.2, x(-1.35)], [.36, x(-2.3)], [.48, x(-3.05)], [.7, x(-4.6)], [.88, x(-5.9)], [1, .93]].map(([t, z]) => [t * END, z]), zAt = Ride.curve(keys.map(([t, k]) => [t, -(.5 + k * (L - .5))]));
    const SWITCH = ["#49c46f", "#6cdc8d", "#3aa95c"], OFF = ["#4b5048", "#5c625a", "#3d423b"], when = z => { let a = 0, b = END; for (let i = 0; i < 24; i++){ const m = (a + b) / 2; if (zAt(m) > z) a = m; else b = m; } return a; };
    const seen = (p, size, paint) => ({ p, room: "cell", size, reach: 2, paint(ctx, q){ const a = M.mist(q.d); if (a > .03) paint(ctx, q, a); } }), actin = [], REST = [[.62, -.3, .48, "#d9466a"], [-.6, .36, .46, "#f27f99"], [-.05, -.68, .5, "#c93d60"], [-.55, -.35, .34, "#f79ab0"]], falls = END * .66;
    const trip = M.trip({ length: L, end: END, keys, sheets: [{ z: SKIN, colour: "#e8b48f", hole: .4 }], fluids: [[SKIN, "#d9b48c"], [-99, "#f5cdb8"]], stops: [], up: [0, 1, 0],
      draw(ctx, { x, y, r }){ const part = zAt(now) < FREE; M.glow(ctx, x, y, r * .8);
        for (const [a, b, s, c] of part ? [[0, 0, .55, B], [.4, .3, .32, "#f79ab0"]] : [[0, 0, .55, B], [.4, .3, .32, "#f79ab0"], ...REST]) M.ball(ctx, x + a * r, y - b * r, s * r, c);
        const bag = smooth(SKIN + .2, SKIN - .25, zAt(now)) * (part ? 0 : 1); if (bag > .02) skin(ctx, x, y, r * 2, bag); },
      proteins: wave => {
        const at = (z, dx, dy) => { const w = wave(z); return [w[0] + dx, w[1] + dy, z]; }, list = [];
        /* the receptor it lands on, and others */
        for (const [dx, dy] of [[.2, -.24], [.85, .4], [-.8, -.5], [-.6, .75]]) list.push(M.protein(at(SKIN + .16, dx, dy), .24, [[0, 0, 0, .7, "#7a68b8"], [.3, .5, .2, .5, "#8f7fca"], [-.35, .45, .1, .45, "#6a59a6"]], .05));
        for (let i = 0; i < 11; i++){ const z = -3.7 - .24 * i, a = 2.2 * i + .4, r = .34 + .22 * rnd(i, 70), off = when(z + .4), p = at(z, r * Math.cos(a), r * Math.sin(a)); list.push(seen(p, .12, (ctx, q, k) => { const dark = now > off, c = dark ? OFF : SWITCH; if (!dark) M.glow(ctx, q.x, q.y, q.r * .5); M.ball(ctx, q.x, q.y, q.r * .8, c[0], k); M.ball(ctx, q.x + q.r * .5, q.y - q.r * .4, q.r * .5, c[1], k); M.ball(ctx, q.x - q.r * .5, q.y - q.r * .3, q.r * .42, c[2], k); if (dark) M.ball(ctx, q.x + q.r * .1, q.y + q.r * .65, q.r * .34, "#ffffff", k); })); }
        for (let f = 0; f < 8; f++){ const a = f * .785 + .3, r = .72 + .2 * rnd(f, 80), lean = .5 * (rnd(f, 81) - .5); for (let i = 0; i < 17; i++){ const z = -3.4 - .24 * i, home = at(z, r * Math.cos(a + lean * i / 8), r * Math.sin(a + lean * i / 8)), d = dir(f * 20 + i, 90), p = home.slice(); actin.push({ home, d, p, w: rnd(f * 20 + i, 92) }); list.push(seen(p, .115, (ctx, q, k) => M.ball(ctx, q.x, q.y, q.r, i % 2 ? "#e39a4a" : "#f0b468", k))); } }
        return list; } });
    /* two layers of lipids, seen as rings */
    function skin(ctx, x, y, r, a){ ctx.globalAlpha = a; for (const [k, c, w] of [[1, "#e8b48f", .2], [.84, "#c98f6c", .12]]){ ctx.beginPath(); ctx.arc(x, y, r * k, 0, 7); ctx.strokeStyle = c; ctx.lineWidth = r * w; ctx.stroke(); } ctx.globalAlpha = 1; }
    const still = trip.sprites, pose = trip.pose, bag = { p: v3.add(trip.path.at(trip.position(when(FREE))), [0, 0, -.02]), room: "cell", size: .2, through: true, paint(ctx, q){ const a = M.mist(q.d); if (a < .03) return; skin(ctx, q.x, q.y, q.r, a); for (const [b, c, s, k] of REST) M.ball(ctx, q.x + b * q.r / 2, q.y - c * q.r / 2, s * q.r / 2, k, a); } };
    trip.pose = t => { now = t; pose(t); }; trip.sprites = t => { for (const b of actin){ const k = smooth(falls + .12 * END * b.w, falls + (.2 + .12 * b.w) * END, t) * .5; for (let j = 0; j < 3; j++) b.p[j] = b.home[j] + b.d[j] * k; } const out = still(t); if (zAt(t) < FREE) out.push(bag); return out; };
    trip.falls = falls; trip.size = .1; return trip;
  }
  /* ---- the cells round up, and gaps open between them ---- */
  const apart = o => wall(o, 9, null, 0, LOW, { harm: t => smooth(.03, .24, t), slime: t => lerp(.45, .2, smooth(0, .3, t)) }, scene => { const list = [], colony = rods(scene, 12, 55, 1.3); return t => { list.length = 0; for (const c of colony) list.push(c.s.move(t)); return list; }; });

  /* ---- neutrophils and water come through the gaps, and patches form ---- */
  function neutrophils(o){
    const PATCH = [[-1.15, -1.2], [1.25, -1.9], [-.5, -3], [1.35, .1]], crusts = PATCH.flatMap(([x, z], k) => Array.from({ length: 13 }, (_, i) => { const a = i * 2.4, r = .17 * Math.sqrt(i); return { x: x + r * Math.cos(a) * 1.25, z: z + r * Math.sin(a), size: .2 + .1 * rnd(i, 100 + k), w: .1 * k + .035 * i, c: i % 3 }; })), T = 21 / 30;
    return wall(o, 21, "neutrophils", .72, HIGH, { harm: () => 1, slime: () => .15, over(ctx, put, F, t){ for (const pass of [0, 1]) for (const c of crusts){ const k = smooth(c.w, c.w + .3, t / T); if (k < .02) continue; const [x, y, d] = put(c.x, .5, c.z); if (d < .15) continue; const r = c.size * k * .55 * F / d; ctx.globalAlpha = .92; ctx.fillStyle = pass ? ["#efe3ae", "#e4d392", "#f6eecb"][c.c] : "#a98d4c"; ctx.beginPath(); ctx.ellipse(x, y - pass * r * .12, r * (pass ? 1 : 1.1), r * (pass ? .6 : .72), 0, 0, 7); ctx.fill(); } } },
      scene => { const Z = scene.Z, list = [], colony = rods(scene, 6, 60, 1.5), W = .8;
        /* out of the corners between four cells, thin at first */
        const cells = Array.from({ length: 13 }, (_, i) => { const x = (Math.round(2.2 * Math.cos(i * 2.4) * Math.sqrt((i + 1) / 13) / W)) * W, z = -.6 + Math.round((-.6 + 2.2 * Math.sin(i * 2.4) * Math.sqrt((i + 1) / 13)) / W) * W, at = i / 13 * .62, side = x < .1 ? -1 : 1, s = { p: [0, 0, 0], room: "lining", size: .5 * Z, through: true, up: 0, paint(ctx, q){ const k = s.up, a = smooth(.12, .4, q.d) * smooth(0, .12, k); if (a < .02) return; const thin = lerp(.4, 1, smooth(.1, .55, k)), r = q.r, tilt = .2 * Math.sin(i); ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(tilt); ctx.scale(thin, 2 - thin); Molecules.ball(ctx, 0, 0, r, "#efe4ea", a); for (const [x, y, m] of [[-.38, .12, .34], [.02, -.24, .36], [.36, .16, .33]]) Molecules.ball(ctx, x * r, y * r, m * r, "#7d5aa8", a * .9); ctx.restore(); } }; return { x, z, at, side, s, w: 6 * rnd(i, 110) }; });
        const water = Array.from({ length: 70 }, (_, i) => ({ x: Math.round((5 * rnd(i, 120) - 2.5) / W) * W + .1 * rnd(i, 121), z: -.6 + (4.6 * rnd(i, 122) - 3), w: rnd(i, 123), v: 1 + rnd(i, 124), dot: scene.dot(.03 + .025 * rnd(i, 125), "#9fd0f2") }));
        return t => { list.length = 0; const u = t / T; for (const c of colony) list.push(c.s.move(t)); for (const c of cells){ const k = clamp((u - c.at) / .4); if (!k) continue; c.s.up = k; c.s.p[0] = (c.x + c.side * .55 * smooth(.4, 1, k) + .05 * Math.sin(t * 16 + c.w)) * Z; c.s.p[1] = (-.1 + .75 * smooth(0, .5, k) + .65 * smooth(.4, 1, k) * (.6 + .4 * Math.sin(c.w))) * Z; c.s.p[2] = c.z * Z; list.push(c.s); }
          for (const w of water){ const v = (u * 4 * w.v + w.w) % 1; scene.set(list, w.dot, w.x + .2 * v, .1 + 2.6 * v, w.z, .8 * smooth(0, .1, v) * (1 - smooth(.7, 1, v)) * smooth(0, .25, u)); } return list; }; });
  }

  /* a spore forms near one end of the rod, and the rod falls away. The eye stays with the spore */
  function sleeping(ctx, q, k){ const a = .5 + .25 * Math.sin(q.t * 14), off = 3.4 * q.r * smooth(0, .5, k), grow = smooth(.1, .55, k), gone = smooth(.6, 1, k); if (gone < 1){ Molecules.glow(ctx, q.x, q.y, q.r * 1.7); ctx.globalAlpha = 1 - gone; Invader.rod(ctx, q.x + Math.cos(a) * off, q.y - Math.sin(a) * off, q.r, q.t); ctx.globalAlpha = 1; } if (grow > .02) Invader.asleep(ctx, { ...q, r: q.r * grow }); }
  const SPORES = [[-.75, -.3], [.7, -.9], [-.5, -1.7], [.95, .35]];
  function spores(scene){ const Z = scene.Z; return SPORES.map(([x, z], i) => ({ p: [x * Z, 1.14 * Z, z * Z], room: "lining", size: .067 * Z, through: true, paint(ctx, q){ Invader.oval(ctx, q, i, smooth(.12, .3, q.d)); } })); }
  /* ---- a drug kills the active cells, not the spores ---- */
  function treated(o){
    const T = 20 / 30, n = 10, dies = i => T * (.3 + .045 * i), trip = wall(o, 20, "treated", .85, LOW, { harm: t => 1 - .65 * smooth(T * .4, T, t), slime: t => lerp(.15, .5, smooth(T * .4, T, t)) }, scene => { const list = [], colony = rods(scene, n, 57, 1.4, (t, i) => 1 - smooth(dies(i), dies(i) + T * .12, t)), left = spores(scene), drug = Array.from({ length: 60 }, (_, i) => ({ x: 4.4 * rnd(i, 130) - 2.2, z: -.8 + 4.4 * rnd(i, 131) - 2.2, w: rnd(i, 132), dot: scene.dot(.036, "#5fe3e0") }));
      return t => { list.length = 0; const u = t / T; for (const c of colony) if (t < dies(n) + T * .1) list.push(c.s.move(t)); for (const s of left) list.push(s); for (const d of drug){ const v = (u * 2.2 + d.w) % 1; scene.set(list, d.dot, d.x, lerp(3.3, 1, v), d.z, smooth(0, .12, v) * (1 - smooth(.85, 1, v)) * smooth(.08, .2, u)); } return list; }; });
    trip.active = t => { let k = 0; for (let i = 0; i < n; i++) if (t < dies(i) + T * .06) k++; return k; }; trip.sleep = t => smooth(0, T * .34, t); trip.drawTraveller = (ctx, q) => { const k = trip.sleep(q.t); k >= 1 ? Invader.asleep(ctx, q) : sleeping(ctx, q, k); }; return trip;
  }
  /* ---- residents from a donor settle, the mucus closes, and the crowd is back ---- */
  const settle = o => { const T = 11 / 30; return hurting({ ...o, seconds: 11, way: HIGH, plumes: 7, stops: T => [{ id: "return", t: 0, still: T * 2.35 }], slime: t => lerp(.5, 1, smooth(0, T * .8, t)), live: (t, u) => u < .1 ? 1 : smooth(u * .75, u * .75 + .2, t / T), acts(scene){ const left = spores(scene); return () => left; } }, t => .35 * (1 - smooth(0, T * .8, t))); };
  const back = (o, mix) => { const T = 17 / 30; return crowdTrip({ ...o, mix, food: 110, seconds: 17,
    /* first come those left over, then the others grow. The food goes meanwhile */
    grow(t, Q, n, mist){ const k = clamp(t / T / .86), size = at => smooth(at * .8, at * .8 + .2, k); mist(k, [58, 40, 36], [104, 72, 44]); for (let i = 0; i < Q.length; i++) Q[i] = i >= n ? 1 - size((i - n) / 110) : i < n / 8 ? 1 : size((i / n - .125) / .875); }, stops: () => [] }); };

  function parts({ kind, now, big, twice, small, here, HOUR, HUE, INVADER }){
    const DAY = 24 * HOUR, healthy = Microbes.of(false), S = GutShape, line = S.sample(S.TR.colon, 3.4), place = here((([x, y]) => [x, S.FLIP - y, 0])(line[Math.round(line.length * .3)])), layers = "picture enlarged about 5,000 times", wide = "the mucus drawn far too thin";
    const eat = feast(kind), out = release(kind), cell = inside(), gaps = apart(kind), pour = neutrophils(kind), drug = treated(kind), calm = settle({ ...kind, mix: healthy.pct }), full = back(kind, healthy.pct);
    const barrier = (text, share) => ({ label: "The barrier", text, share, colour: "#e59a8c" }), species = k => { const v = lerp(now.rich, healthy.rich, k); return { label: "Species", text: `about ${Math.round(v / 5) * 5}`, share: v / 200, colour: HUE.buty }; };
    const list = [{ trip: eat, real: 2 * DAY, lasts: 3 * HOUR, say: () => `${big} · yellow and white: sugars and amino acids, drawn far too large`, gauge: u => { const n = eat.many(u); return { label: "One cell has become", text: String(n), share: n / 8, colour: INVADER }; } },
      { trip: out, real: 5 * DAY, lasts: 1200, say: () => `${layers} · violet: toxin A, pink: toxin B, drawn far too large · ${wide}`, gauge: () => barrier("whole", 1) },
      { trip: cell, real: 5 * DAY + 1200, lasts: 1800, say: u => `picture enlarged about 15 million times · we follow one toxin B · green: switches, dark once a sugar is on them, orange: the cell’s skeleton`, gauge: u => barrier(u < cell.falls ? "whole" : "weakening", u < cell.falls ? 1 : lerp(1, .8, smooth(cell.falls, cell.end, u))) },
      { trip: gaps, real: 5 * DAY + 2 * HOUR, lasts: 3 * HOUR, say: () => `${layers} · dark: gaps between the cells · ${wide}`, gauge: u => { const k = smooth(.03, .24, u); return barrier(k < .3 ? "failing" : "leaking", lerp(.8, .2, k)); } },
      { trip: pour, real: 6 * DAY, lasts: 6 * HOUR, say: () => `${layers} · white with violet: neutrophils, blue: water, yellow-white: pseudomembrane`, gauge: u => { const k = smooth(0, pour.end * .8, u); return { label: "Water lost", text: k < .25 ? "a little more than usual" : k < .7 ? "rising" : "a lot: watery diarrhoea", share: .1 + .85 * k, colour: "#7fbfe8" }; } },
      { trip: drug, real: 21 * DAY, lasts: DAY, say: () => `${layers} · turquoise: the drug, ovals: spores · ${wide}`, gauge: u => { const n = drug.active(u); return { label: "Active cells", text: `${n} · spores ${drug.sleep(u) < .6 ? 4 : 5}`, share: n / 10, colour: INVADER }; } },
      { trip: calm, real: 84 * DAY, lasts: 2 * DAY, say: () => `${layers} · after another return of the infection · one spore is left to follow · ${wide}`, gauge: u => species(.25 * u / calm.end) },
      { trip: full, real: 86 * DAY, lasts: 5 * DAY, say: () => `${big} · colours as on the gut page’s microbe map`, gauge: u => species(lerp(.25, 1, clamp(u / full.end / .86))) }];
    for (const p of list) p.trip.map = place; for (const s of [calm, full]) s.drawTraveller = Invader.asleep; 
    return Object.assign(list, { eat, cell, gaps, drug, full });
  }
  return { parts };
})();
