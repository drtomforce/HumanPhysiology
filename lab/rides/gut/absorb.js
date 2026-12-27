/* Sugars, and the last steps of the way: the last cut, through a cell of the lining, and into a capillary of the villus. */
const Sugar = (() => {
  const GLUCOSE = "#e6ab2e", SODIUM = "#8a5cc4", { ball, mist } = Molecules;
  function glow(ctx, x, y, r){ const g = ctx.createRadialGradient(x, y, r * .3, x, y, r); g.addColorStop(0, "rgba(255,246,205,.6)"); g.addColorStop(1, "rgba(255,246,205,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  /* n units of glucose in a row; a long chain winds, as starch does. r: the size of one */
  function chain(ctx, x, y, r, n, turn, alpha = 1, mine = false){
    const long = Math.max(0, n - 1) * .72, list = Array.from({ length: Math.ceil(n) }, (_, i) => { const u = (i - (n - 1) / 2) * .72, w = i * 1.05 + turn * .6, k = n > 2.5 ? 1.25 : 0; return [u * Math.cos(turn) - Math.cos(w) * k * Math.sin(turn), u * Math.sin(turn) + Math.cos(w) * k * Math.cos(turn), Math.sin(w), clamp(n - i)]; });
    if (mine) glow(ctx, x, y, r * (2.6 + long * .62));
    if (n >= 1.5 && n < 2.5){ list[0][0] *= 2.1; list[0][1] *= 2.1; list[1][0] *= 2.1; list[1][1] *= 2.1; }
    for (const [a, b, z, k] of list.sort((p, q) => p[2] - q[2])) ball(ctx, x + a * r, y + b * r, r * (.94 + .1 * z) * Math.sqrt(k), GLUCOSE, alpha);
  }
  /* a protein that lets something through: a ring of balls round a way, seen along it */
  const gate = (p, size, colours, open = () => 1) => ({ p, room: "cell", size, paint(ctx, q){ const a = mist(q.d); if (!a) return; const o = open(); for (let i = 0; i < 9; i++){ const w = i * 6.283 / 9, k = i % 3 ? .82 : lerp(.55, .82, o); ball(ctx, q.x + Math.cos(w) * k * q.r, q.y + Math.sin(w) * k * q.r, q.r * .36, colours[i % colours.length], a); } } });
  return { chain, gate, glow, GLUCOSE, SODIUM };
})();

/* From the brush border to the blood, 1 is about 10 nm: enzyme, the cell's outer side, its inner side, the capillary's wall.
   In life the cell between them is some 2,000 times as wide as drawn. */
function wallTrip(){
  const M = Molecules, END = 1.1, IN = -1.95, OUT = -4.5, PORE = -5.9, L = 8.2, CUT = .2, x = z => clamp((-z - .5) / (L - .5)); let now = 0;
  const trip = M.trip({ length: L, end: END, sheets: [{ z: IN, colour: "#e8b48f", hole: .36 }, { z: OUT, colour: "#dfa483", hole: .36 }, { z: PORE, colour: "#d98b80", hole: .44 }],
    keys: [[0, 0], [.12, x(-1.12)], [CUT + .04, x(-1.2)], [.36, x(-1.85)], [.44, x(-2.0)], [.64, x(-4.05)], [.74, x(-4.5)], [.9, x(-5.8)], [END, .93]],
    fluids: [[IN, "#f0dcae"], [OUT, "#ffd3c0"], [PORE, "#f2dcc8"], [-99, "#f5d592"]],
    stops: [{ id: "sglt1", t: .28, still: .41 }, { id: "glut2", t: .56, still: .73 }],
    proteins: wave => {
      const at = (z, dx, dy) => { const w = wave(z); return [w[0] + dx, w[1] + dy, z]; }, green = [[0, 0, 0, .8, "#4f8f7f"], [.55, .35, .1, .5, "#5fa593"], [-.5, .45, -.1, .5, "#457d70"], [.1, -.6, .2, .52, "#6bb09e"]];
      return [M.protein(at(-1.22, .27, -.1), .2, green, .08), ...[[-1.35, -.75, .45], [-1.4, .8, .6], [-1.3, -.6, -.7], [-1.45, .75, -.75]].map(q => M.protein(at(...q), .2, green, .1)),
        Sugar.gate(at(IN, 0, 0), .42, ["#7a68b8", "#8f7fca", "#6a59a6"], () => 1 - .8 * smooth(.45, .55, now)), Sugar.gate(at(IN, .95, .35), .36, ["#7a68b8", "#8f7fca"], () => .3), Sugar.gate(at(IN, -.85, -.5), .36, ["#7a68b8", "#8f7fca"], () => .8),
        Sugar.gate(at(OUT, 0, 0), .42, ["#3f86a8", "#5b9dbb", "#356f8d"]), Sugar.gate(at(OUT, -.9, .4), .36, ["#3f86a8", "#5b9dbb"]), M.protein(at(OUT, .85, -.45), .3, [[0, 0, 0, .75, "#c07a3c"], [.4, .5, 0, .5, "#d08e50"], [-.45, -.4, .1, .5, "#ad6a30"]], .1)];
    },
    draw(ctx, { x, y, r, t }){ Sugar.chain(ctx, x, y, r * 1.15, t < CUT ? 2 : 1, .5 + t * 9, 1, true); } });
  const still = trip.sprites, pose = trip.pose, sugar = (p, size, n, w, alpha = 1) => ({ p, room: "cell", size, paint: (ctx, q) => { const a = Molecules.mist(q.d) * alpha; if (a > .03) Sugar.chain(ctx, q.x, q.y, q.r, n, w, a); } }), ion = p => ({ p, room: "cell", size: .026, paint: (ctx, q) => { const a = Molecules.mist(q.d); if (a > .03) Molecules.ball(ctx, q.x, q.y, q.r, Sugar.SODIUM, a); } });
  trip.pose = t => { now = t; pose(t); };
  const loose = Array.from({ length: 60 }, (_, i) => ({ a: 6.283 * mulb(i * 7 + 2), r: .3 + .75 * mulb(i * 7 + 3), z: i < 24 ? -.2 - 1.45 * mulb(i * 7 + 4) : -2.3 - 5.5 * mulb(i * 7 + 4), w: 6 * mulb(i * 7 + 5), sodium: i % 2 }));
  trip.sprites = t => {
    const p = trip.path.at(trip.position(t)), out = [...still(t)], go = clamp((t - CUT) / .25);
    if (t >= CUT && go < 1) out.push(sugar([p[0] - .08 - .5 * go, p[1] + .05 + .4 * go, p[2] + .25 * go], .041, 1, t * 8, 1 - go * go));
    /* two sodium ions go through with it, and part from it inside */
    for (const s of [-1, 1]){ const near = 1 - smooth(.1, .3, t), away = smooth(.47, .62, t); if (away < 1) out.push(ion([p[0] + s * (.075 + .5 * near + .5 * away), p[1] - .055 - .2 * near - .25 * away, p[2] + .02 + .3 * away])); }
    for (const q of loose){ const w = trip.path.at(Math.min(trip.path.length, -q.z)), at = [w[0] + Math.cos(q.a + t) * q.r, w[1] + Math.sin(q.a + t) * q.r, q.z + .06 * Math.sin(t * 20 + q.w)]; out.push(q.sodium ? ion(at) : sugar(at, .034, q.z > IN ? 1 + (q.w > 3) : 1, q.w + t * 6)); }
    return out;
  };
  return Object.assign(trip, { CUT });
}

/* In a capillary of the villus the sugar travels in the plasma, between two red cells */
function bloodTrip(seconds){
  const base = capillaryTrip({ id: "villusCap", line: CAPILLARY_WAY, seconds, busy: 0, side: [.2, .95, 0], walls: ["capillary", "capillaryLight"] }), trip = Object.create(base), { path, speed } = base, SAT = Cells.ARTERIAL * .8;
  const friends = Array.from({ length: 22 }, (_, i) => ({ ds: 1.7 * mulb(i * 5 + 1) - .35, a: 6.283 * mulb(i * 5 + 2), r: .05 + .07 * mulb(i * 5 + 3) }));
  trip.travellerSize = .024; trip.drawTraveller = (ctx, { x, y, r, t }) => Sugar.chain(ctx, x, y, r, 1, t * 8, 1, true);
  trip.sprites = t => {
    const s = base.position(t), out = [], beside = (at, a, r) => { const c = path.at(at), d = Rooms.v3.norm(Rooms.v3.sub(path.at(at + .05), path.at(at - .05))), u = Rooms.v3.norm(Rooms.v3.cross(d, [0, 1, 0])), v = Rooms.v3.cross(d, u); return Rooms.v3.add(c, Rooms.v3.add(Rooms.v3.mul(u, Math.cos(a) * r), Rooms.v3.mul(v, Math.sin(a) * r))); };
    for (const k of [.45, 1.4, 2.35]){ const at = s + k; if (at < path.length - .05) out.push({ p: path.at(at), room: "capillary", size: .125, paint: (ctx, q) => Cells.paintCell(ctx, q, SAT, .3 + k, .95) }); }
    for (const f of friends){ const at = s + f.ds; if (at > .05 && at < path.length - .05) out.push({ p: beside(at, f.a, f.r), room: "capillary", size: .015, paint: (ctx, q) => Sugar.chain(ctx, q.x, q.y, q.r, 1, f.a) }); }
    return out;
  };
  return trip;
}
