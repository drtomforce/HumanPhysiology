/* The traveller and what happens to it: asleep in the stomach, and woken in the small intestine. */
const Invader = (() => {
  const { v3 } = Rooms, GREEN = "#a8b93a", GLYCINE = "#eef2f6", VIOLET = "#a06be0", rnd = (i, k) => mulb(i * 11 + k);
  /* at an angle, its near end to the left */
  function rod(ctx, x, y, r, t, half = 5){ const a = .5 + .25 * Math.sin(t * 14), X = Math.cos(a) * r * half, Y = -Math.sin(a) * r * half; for (const [c, w, k] of [["#8a5a10", .9, 0], ["#ffd766", .74, .04], ["#fff6d2", .25, .24]]){ ctx.beginPath(); ctx.arc(x - X - k * r, y - Y - k * r, r * w * 1.12, 1.57 - a, 4.71 - a); ctx.arc(x + X - k * r, y + Y - k * r, r * w * .88, -1.57 - a, 1.57 - a); ctx.fillStyle = c; ctx.fill(); } }
  /* wake: 0 asleep, 1 a rod. The coat dulls, swells and splits */
  function draw(ctx, { x, y, r, t }, wake){
    Molecules.glow(ctx, x, y, r * 1.7); if (wake >= 1) return rod(ctx, x, y, r, t);
    const dull = smooth(.12, .5, wake), split = smooth(.55, .97, wake), a = .5 + .25 * Math.sin(t * 14), big = r * (1 + .3 * dull), off = split * r * 2.3, shell = R3D.rgbs(R3D.cmix([150, 92, 30], [120, 96, 74], dull)), core = R3D.rgbs(R3D.cmix([255, 250, 226], [214, 170, 84], dull));
    if (split > 0) rod(ctx, x, y, r, t, .3 + 4.7 * split);
    ctx.save(); ctx.translate(x, y); ctx.rotate(-a); ctx.globalAlpha = 1 - smooth(.75, 1, split);
    for (const s of split > 0 ? [-1, 1] : [0]){ ctx.beginPath(); if (s) ctx.ellipse(s * off, 0, big * 1.45, big * 1.05, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 ? Math.PI / 2 : Math.PI * 1.5); else ctx.ellipse(0, 0, big * 1.45, big * 1.05, 0, 0, 7); if (!s){ ctx.fillStyle = core; ctx.fill(); } ctx.strokeStyle = shell; ctx.lineWidth = r * .42; ctx.stroke(); ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = r * .08; ctx.stroke(); }
    if (split <= 0){ ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.beginPath(); ctx.ellipse(-big * .4, -big * .4, big * .4, big * .2, 0, 0, 7); ctx.fill(); }
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function oval(ctx, q, turn, k){ if (k < .02) return; ctx.globalAlpha = k; ctx.beginPath(); ctx.ellipse(q.x, q.y, q.r * .95, q.r * .68, turn, 0, 7); ctx.fillStyle = "#f3e6c4"; ctx.fill(); ctx.strokeStyle = "#8a5a2a"; ctx.lineWidth = q.r * .27; ctx.stroke(); ctx.globalAlpha = 1; }
  const asleep = (ctx, q) => draw(ctx, q, 0), awake = (ctx, q) => draw(ctx, q, 1);

  /* ---- the stomach and the start of the small intestine, about 90 minutes after the meal, when the acid has caught up ---- */
  const CHYME = ["#c79a56", "#b98a4a", "#d8b478"], lump = (p, room, size, colour, alpha = 1) => Object.assign(Microbe.dot(room, size, colour), { p, alpha, through: false });
  const beside = (path, s, a, r) => { s = clamp(s, .05, path.length - .05); const c = path.at(s), d = v3.norm(v3.sub(path.at(s + .04), path.at(s - .04))), u = v3.norm(v3.cross(d, Math.abs(d[2]) < .9 ? [0, 0, 1] : [1, 0, 0])), w = v3.cross(d, u); return v3.add(c, v3.add(v3.mul(u, Math.cos(a) * r), v3.mul(w, Math.sin(a) * r))); };
  const food = (trip, n, small) => { const mix = Array.from({ length: n }, (_, i) => ({ u: .18 + .8 * rnd(i, 5), a: 6.283 * rnd(i, 6), r: .88 * Math.sqrt(rnd(i, 7)), size: (.014 + .022 * rnd(i, 8)) * small, c: CHYME[i % 3], w: 6 * rnd(i, 9) }));
    return t => { const sec = trip.sec(t); return mix.map(m => { const x = clamp((m.u - .45) / .55), force = trip.wave.force(sec - Tract.TRAVEL * x), u = clamp(m.u - .07 * force * smooth(.55, .9, x) + .015 * Math.sin(sec * .3 + m.w), .1, .97), k = m.r * (1 - .62 * force * smooth(0, .9, x)); return lump(trip.belly.at(u, Math.cos(m.a + sec * .02) * k, Math.sin(m.a + sec * .02) * k), "stomach", m.size, m.c, .92); }); }; };
  function stomach(){
    const trip = Tract.mixing(88), T = trip.end, inside = food(trip, 60, .9), PALE = Microbe.tones([255, 215, 102]);
    /* active cells swallowed with it lose their shape and fade, one after the other */
    const cells = Array.from({ length: 6 }, (_, i) => ({ ds: .12 + .09 * i, a: 1 + 2.4 * i, r: .07 + .05 * rnd(i, 1), dies: T * (.25 + .09 * i), w: 6 * rnd(i, 2) }));
    trip.stops = [{ id: "spore", t: 0, still: T * .42 }]; trip.sprites = t => [...inside(t), ...cells.map(c => { const k = smooth(c.dies, c.dies + T * .22, t), p = beside(trip.path, trip.position(t) + c.ds, c.a + t * 3, c.r); return { p, room: "stomach", size: .02, paint(ctx, q){ const see = (1 - k) * clamp((q.d - .1) / .1); if (see > .02) Microbe.paint(ctx, q, trip.view.eye, q.r * q.d / .02, Math.cos(c.w), Math.sin(c.w), .3, .034 * (1 - .9 * k), .01 * (1 + .9 * k), PALE, see, 1 - k); } }; })]; return trip;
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
    const seconds = 15, T = seconds / 30, wake = t => smooth(0, 1, clamp((t / T - .12) / .74)), bits = Array.from({ length: 46 }, (_, i) => ({ d: Microbe.dir(rnd(i, 1), rnd(i, 2)), w: rnd(i, 3), far: .55 + .6 * rnd(i, 4), dot: Microbe.dot("crowd", i % 3 ? .021 : .015, i % 3 ? GREEN : GLYCINE) }));
    const trip = stage({ ...o, share: .03, food: 40, seconds, travel: .45, haze: [146, 104, 62], stops: () => [] }, (trip, t, list) => { const p = along(trip, t); for (const b of bits){ const u = (t / T * 2.4 + b.w) % 1, r = lerp(b.far, .13, smooth(0, .8, u)); for (let k = 0; k < 3; k++) b.dot.p[k] = p[k] + b.d[k] * r; b.dot.alpha = smooth(0, .15, u) * (1 - smooth(.86, 1, u)) * (1 - .8 * smooth(.6, .9, t / T)); list.push(b.dot); } });
    trip.wake = wake; trip.drawTraveller = (ctx, q) => draw(ctx, q, wake(q.t)); trip.travellerSize = .11; return trip;
  }
  return { rod, oval, beside, asleep, awake, stomach, pylorus, bile, waking, stage, along, rnd, GREEN, GLYCINE, VIOLET };
})();
