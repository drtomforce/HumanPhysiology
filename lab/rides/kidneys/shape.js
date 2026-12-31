/* The shape of the kidney and of one of its nephrons, from the figures of organs/kidneys.html with the depths of the 3D models
   beside them. Outside, the map and the rooms are all built from it. The kidney stands small at the upper left, the nephron large
   beside it, in one set of model units: x to the viewer's right, y up, z towards the viewer. */
const KidneyShape = (() => {
  const { NSEG } = Kidney, SMALL = .5, AT = [-112, 96, 0];
  /* the nephron: every 2 units a point, with its part and how far along that part it lies */
  const points = [], segs = NSEG.map(sg => {
    const list = samplePath(sg.d, 2), last = list.length - 1, from = points.length ? points.length - 1 : 0;
    list.forEach(([x, y], i) => { if (i || !points.length) points.push({ seg: sg, t: i / last, y, p: [x, 220 - y, sg.id === "pct" || sg.id === "dct" ? 22 * Math.sin(4 * Math.PI * i / last) : 0] }); });
    return { ...sg, from, to: points.length - 1 };
  });
  const seg = Object.fromEntries(segs.map(s => [s.id, s]));
  /* a place on it, between two points */
  const on = i => { i = clamp(i, 0, points.length - 1.001); const k = Math.floor(i), a = points[k], b = points[k + 1], u = i - k; return { seg: b.seg, t: b.seg === a.seg ? lerp(a.t, b.t, u) : u * b.t, y: lerp(a.y, b.y, u), p: a.p.map((v, j) => lerp(v, b.p[j], u)) }; };

  /* the kidney, in the units of its own figure round its middle; big() puts it in its place beside the nephron */
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), edge = (phi, k = 1) => { const n = 1 - .3 * Math.exp(-((wrap(phi) / .42) ** 2)); return [132 * k * Math.cos(phi) * n, 224 * k * Math.sin(phi)]; };
  const phiOf = i => lerp(1.22, 2 * Math.PI - 1.22, i / 7), big = p => p.map((v, k) => v * SMALL + AT[k]), OURS = 3;
  const pyramid = i => { const [x, y] = edge(phiOf(i), .8), group = i < 3 ? 1 : i < 5 ? 0 : -1; return { base: [x, y, 6], tip: [lerp(x, 74, .58), y * .42, 10], calyx: [52, group * 76, 16] }; };
  /* between two pyramids to their base, along it, and out into the cortex */
  const column = z => { const a = (phiOf(OURS - 1) + phiOf(OURS)) / 2, [x, y] = edge(a, .82), q = [lerp(74, x, .3), lerp(0, y, .3)], arch = [.35, .7, 1].map(u => [...edge(lerp(a, phiOf(OURS), u), .82 + .02 * Math.sin(Math.PI * u)), z]); return [[...q, z], [lerp(q[0], x, .5), lerp(q[1], y, .5), z], [x * .97, y * .97, z], ...arch, [...edge(phiOf(OURS) + .05, .87), z], [...edge(phiOf(OURS) + .07, .93), z]]; };
  const artery = [[238, 57, 0], [172, 55, 0], [126, 36, -5], [80, 23, -7]], vein = [[80, 3, 14], [133, 0, 17], [178, 8, 18], [238, 12, 16]], ureter = [[88, -4, 12], [123, -42, 14], [151, -95, 8], [148, -180, 0], [160, -250, 0]];
  /* the way inside the nephron, in the rooms' own units. The straight limbs are shortened: 2 of 5 of their length is left */
  const K = .033, short = y => y < 140 ? y : y < 380 ? 140 + (y - 140) * .4 : y - 144, toRide = p => [(p[0] - 200) * K, (120 - short(220 - p[1])) * K, p[2] * K];
  return { points, K, toRide, TUFT: [112, 150, 0], seg, on, edge, phiOf, big, OURS, pyramid, column, artery, vein, ureter, SMALL };
})();
