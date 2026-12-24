/* A healthy heart: through the AV node, down the left bundle branch, into one muscle cell and out through the wall. */
const trip = currentRide(({ P, V, K, AV, HIS, FORK, DONE, head, along, inner, chamber, his, nodeMap, passed, creep, W }) => {
  const { A, read } = Rooms, { flash, NODE } = Fibres;
  /* the ride leaves the Purkinje web for the muscle a little before the web's end. So it is out of the wall when the S wave starts */
  const END = V + .0205, EXIT = 17;
  const real = t => AV + t / K, end = (FORK - AV) * K, z = Ride.curve([[0, creep], [(HIS - AV) * K, NODE], [end, Fibres.FORK - .02]]);
  const node = Fibres.node({ end, position: (t, at) => at(z(t)), lit: (t, z) => flash(real(t) - passed(t, z), z < NODE ? .03 : .012), glow: () => 1, stops: [{ id: "avNode", t: 0, still: .4 }, { id: "his", t: (HIS - AV) * K, still: (HIS - AV) * K + .07 }], map: nodeMap(t => head(his, real(t))) });
  node.front = t => [his, clamp(head(his, t))];

  /* --- the left ventricle: down the septum, forward to the front wall, and up its free side --- */
  const [trunk, front, web] = [W[6], W[7], W[10]], house = leftHeart(), i1 = [5, 10], i2 = [4, 8, 12, 15], i3 = [3, 6, 9, 12, 15, 18, 20];
  const left = chamber({ house, id: "lv", from: FORK, end: END, times: q => q.rho === undefined || q.u < .001 && q.rho < .77 ? null : V + A.ventricularTimes(q).n, wave: [255, 122, 46], wires: W.filter(w => w.side === "l"), front: along(trunk, front, web),
    /* the eye stays near the middle of the chamber and looks at the wave */
    way: [A.wallPoint(.26, .52, 149), A.wallPoint(.53, .04, 182), ...[.16, .17].map((k, n) => inner(k)(trunk.S[i1[n]])), ...[.12, .03, .21, .06].map((k, n) => inner(k)(front.S[i2[n]])), ...[0, .38, .25, .21, .35, .32, .41].map((k, n) => inner(k)(web.S[i3[n]]))],
    keys: s => [[FORK, s[1] + .06], ...i1.map((i, k) => [FORK + .012 * i / 10, s[2 + k]]), ...i2.map((i, k) => [FORK + .012 + .018 * i / 15, s[4 + k]]), ...i3.map((i, k) => [V + .03 * i / 20, s[8 + k]])], lag: .3, watch: true, up: [0, 1, 0], stops: [["lbb", FORK], ["purkinje", V]] });

  /* --- the membrane of the muscle cell the fibre ends on. The page's own action potential, met as it starts --- */
  const [u, phi] = [web.S[EXIT].u, web.S[EXIT].phi], lining = A.endo(u, phi), outside = A.outer(u, phi), IN = V + A.ventricularTimes(A.wallPoint(u, lining, phi)).n, OUT = V + A.ventricularTimes(A.wallPoint(u, outside, phi)).n;
  const SHOWN = .6, voltage = t => Heart.apV(Recording.T0 + P.t + V + .01 + (t / SHOWN - .12) * (IN - END)), spot = A.rest(A.wallPoint(u, lining, phi));
  const cell = membrane(SHOWN); cell.map = { at: () => spot };
  /* --- the wall, from the inside out --- */
  const depthTime = d => (V + A.ventricularTimes(A.wallPoint(u, lerp(lining, outside, d), phi)).n - IN) * K, last = (OUT - IN) * K;
  const muscle = Fibres.wall({ end: last + .02, reached: depthTime, depth: t => { let a = 0, b = 1; for (let i = 0; i < 24; i++){ const m = (a + b) / 2; if (depthTime(m) < t) a = m; else b = m; } return a; }, stops: [{ id: "wall", t: 0, still: .18 }],
    map: { at: t => A.rest(A.wallPoint(u, lerp(lining, outside, clamp(t / last)), phi)) } });
  return { voltage, model: { u, phi, IN, muscle }, parts: [
    { trip: node, real: AV, lasts: FORK - AV, kind: "node", say: (u, since) => since < HIS ? "inside the wall, fibres drawn far too thick · the signal creeps through the node" : "fibres drawn far too thick · a sheath insulates the bundle from the muscle around it" },
    { trip: left, real: FORK, lasts: END - FORK, kind: "left", say: () => "golden wires lie just under the lining · muscle the wave has reached stays lit · blood left out" },
    { trip: cell, real: END, lasts: IN - END, kind: "cell", say: u => `picture enlarged about 15 million times · inside of the cell ${Math.round(voltage(u))} mV · gold: sodium, rushing in through open channels, violet: potassium, which leaves later · ions drawn too large and too few` },
    { trip: muscle, real: IN, lasts: muscle.end / K, kind: "wall", say: u => u < last ? "from the inside out · muscle cells drawn far too thick · pale discs join them end to end" : "the whole thickness of the wall has been set off" },
    { trip: wholeHeart((DONE - IN) * K - muscle.end, (V + .08 - IN) * K - muscle.end), real: IN + muscle.end / K, lasts: DONE - IN - muscle.end / K, kind: "whole", say: (u, since) => since < V + .08 ? "the whole heart, seen from its left side · the base lights up last" : "all the muscle of the ventricles is depolarised · the QRS complex is over" }] };

  /* close to a cell's membrane: channels open one after another, and sodium rushes in */
  function membrane(end){
    const M = Molecules, Z = -1.3, N = 13, wave = z => [.1 * Math.sin(z * 1.3), .08 * Math.sin(z * .9 + 1), z], sites = [[0, 0], ...Array.from({ length: 40 }, (_, i) => { const a = i * 2.4, r = .33 * Math.sqrt(i + 1.4); return [Math.cos(a) * r, Math.sin(a) * r * .9]; }).slice(0, N - 1)].map(([x, y], i) => { const c = wave(Z); return { p: [c[0] + x, c[1] + y, Z], opens: end * (.2 + .22 * mulb(i * 3 + 2)) }; });
    const open = (s, t) => smooth(s.opens, s.opens + .012, t) * (1 - smooth(end * .8, end * .93, t));
    const gate = s => M.protein(s.p, .17, [], 0, t => { const o = open(s, t); return Array.from({ length: 5 }, (_, i) => { const a = i * 1.2566 + s.opens * 30, r = lerp(.5, .8, o); return [Math.cos(a) * r, Math.sin(a) * r, .1 * (i % 2), .52, mixHex(o)]; }); });
    const shades = ["#5f7f96", "#5b93a8", "#58a6b4", "#5bb9b8"], mixHex = o => shades[Math.min(3, Math.floor(o * 3.99))];
    const trip = M.trip({ length: 3, end, keys: [[0, 0], [end, .13]], sheets: [{ z: Z, colour: "#e3b48f", holes: sites.map(s => s.p) }], fluids: [[Z, "#cfdbe6"], [-99, "#b4525a"]], stops: [{ id: "ions", t: 0, still: end * .5 }], proteins: () => sites.map(gate), draw(){} });
    /* sodium outside, potassium inside. An ion near an open channel goes through it */
    const ions = Array.from({ length: 74 }, (_, i) => { const s = sites[i % N], turn = Math.floor(i / N), a = 6.283 * mulb(i * 9 + 1), r = .1 + .35 * mulb(i * 9 + 2); return { s, from: [s.p[0] + Math.cos(a) * r, s.p[1] + Math.sin(a) * r, Z + .15 + .6 * mulb(i * 9 + 3)], to: [s.p[0] + Math.cos(a) * r * 1.2, s.p[1] + Math.sin(a) * r * 1.2, Z - .35 - .5 * mulb(i * 9 + 4)], go: s.opens + .015 + turn * .05, w: 6 * mulb(i * 9 + 5) }; }), kept = Array.from({ length: 26 }, (_, i) => ({ p: [2.2 * mulb(i * 4 + 700) - 1.1, 2 * mulb(i * 4 + 701) - 1, Z - .3 - .6 * mulb(i * 4 + 702)], w: i }));
    const still = trip.sprites, jig = (p, w, t) => p.map((x, k) => x + .02 * Math.sin(t * 60 + w + k * 2));
    trip.sprites = t => [...still(t), ...ions.map(n => { const x = clamp((t - n.go) / .09), hole = n.s.p, p = x < .5 ? n.from.map((v, k) => lerp(v, hole[k], smooth(0, .5, x))) : hole.map((v, k) => lerp(v, n.to[k], smooth(.5, 1, x))); return { p: jig(p, n.w, t), room: "cell", size: .042, paint: (ctx, q) => M.ball(ctx, q.x, q.y, q.r, "#f2b41f") }; }), ...kept.map(n => ({ p: jig(n.p, n.w, t), room: "cell", size: .05, paint: (ctx, q) => M.ball(ctx, q.x, q.y, q.r, "#8d63c7", .9) }))];
    return trip;
  }
});
