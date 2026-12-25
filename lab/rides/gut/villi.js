/* Between the villi of the jejunum, and between the microvilli that cover them: a floor of fingers, 2.4 high. The sugar sinks
   between them and ends at the side of one. For the villi 1 is about 0.4 mm, for the microvilli about 0.4 µm.
   slim: how thick the fingers are, apart: how far from each other */
function villiTrip({ id, seconds, stops, slim = 1, apart = 1, move = 1, colour }){
  const { v3, fixed, quads, sign, grain } = Rooms, Z = .55, /* drawn small, so that the lamp reaches */ place = (q, P, i) => { Rooms.place(q, P, i); for (let k = 0; k < 3; k++) P[i + k] *= Z; }, HEIGHT = 2.4, SIDES = 8, MID = [0, 1.9, -.6], R = 4.1, T = seconds / 30;
  const way = [[.25, 3.5, 2.2], [.2, 3.1, 1.35], [.06, 2.55, .55], [-.05, 1.95, -.2], [-.04, 1.55, -.85], [.02, 1.4, -1.4], [.05, 1.36, -1.78], [.06, 1.35, -1.94]], path = Ride.makePath(way.map(fixed), place), LAG = .5 * Z;
  const outline = [[0, .34], [.14, .3], [.38, .28], [.62, .27], [.8, .24], [.91, .18], [.98, .09], [1, .004]], goal = { x: .08, z: -2.03 - .3 * slim, h: HEIGHT, k: slim, w: 0 };
  /* rows of fingers, a little uneven, that leave the way free */
  const villi = [goal]; for (let i = -6; i <= 6; i++) for (let j = -7; j <= 6; j++){
    const n = (i + 9) * 31 + j + 9, x = (i + (j & 1) / 2) * .86 * apart + .2 * (mulb(n) - .5), z = j * .78 * apart - .3 + .2 * (mulb(n + 400) - .5), k = slim * (.85 + .3 * mulb(n + 800)), h = HEIGHT * (.82 + .24 * mulb(n + 1200));
    if (Math.hypot(x - MID[0], z - MID[2]) > 3.2 || Math.hypot(x - goal.x, z - goal.z) < .74 * apart) continue;
    let free = true; for (let s = 0; s <= path.length; s += .03){ const p = v3.mul(path.at(s), 1 / Z); if (p[1] < h + .25 && Math.hypot(p[0] - x, p[2] - z) < .34 * k + .22) free = false; }
    if (free) villi.push({ x, z, h, k, w: 6.3 * mulb(n + 1600) });
  }
  let now = 0; const sway = (v, y) => .05 * move * Math.sin(now * 14 + v.w) * (y / v.h) ** 2;
  const fingers = villi.map(v => {
    const pts = []; for (const [y, r] of outline) for (let j = 0; j < SIDES; j++){ const a = 2 * Math.PI * j / SIDES + v.w, x = v.x + Math.cos(a) * r * v.k, z = v.z + Math.sin(a) * r * v.k * .86, h = y * v.h; pts.push({ own(P, i){ P[i] = x + (v === goal ? 0 : sway(v, h)); P[i + 1] = h; P[i + 2] = z; } }); }
    const faces = quads(outline.length - 1, SIDES); return { pts, faces, occludes: faces.map(() => true), grain: grain(faces.length), sign: sign(pts, faces, (f, c) => v3.add(c, [c[0] - v.x, c[1] > v.h * .9 ? .5 : 0, c[2] - v.z])) };
  });
  /* the wall between them, and the contents of the gut all round */
  const flat = [], N = 9, W = 4.2; for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) flat.push(fixed([MID[0] - W + 2 * W * i / N, .02 * mulb(i * 11 + j), MID[2] - W + 2 * W * j / N]));
  const floorFaces = quads(N, N + 1, false), floor = { pts: flat, faces: floorFaces, grain: grain(floorFaces.length), sign: sign(flat, floorFaces, (f, c) => [c[0], c[1] + 1, c[2]]), colour: col => col.crypt };
  const ball = []; for (let i = 0; i <= 10; i++) for (let j = 0; j < 18; j++){ const a = Math.PI * clamp(i / 10, .0005, .9995), b = 2 * Math.PI * j / 18; ball.push(fixed([MID[0] + R * Math.sin(a) * Math.cos(b), MID[1] + R * Math.cos(a), MID[2] + R * Math.sin(a) * Math.sin(b)])); }
  const sky = quads(10, 18), dome = { pts: ball, faces: sky, behind: true, grain: grain(sky.length), sign: sign(ball, sky, () => MID), colour: col => col.contents };
  const holds = q => { const p = v3.mul(q, 1 / Z); return Z * Math.min(p[1], R - Math.hypot(...v3.sub(p, MID)), ...villi.map(v => { if (p[1] > v.h) return Math.hypot(p[0] - v.x, p[1] - v.h, p[2] - v.z); let r = 0; outline.forEach(([y, q], i) => { if (i && y * v.h >= p[1] && !r) r = lerp(outline[i - 1][1], q, (p[1] / v.h - outline[i - 1][0]) / (y - outline[i - 1][0])); }); return Math.hypot(p[0] - v.x, p[2] - v.z) - r * v.k - (v === goal ? 0 : .05 * move); })); };
  const position = Ride.curve([[0, LAG + .1], [T * .6, path.length * .72], [T, path.length]]), rooms = [{ id, meshes: [dome, floor, ...fingers], colour: c => c[colour], holds }];
  return { rooms, portals: [], doors: [], path, position, roomAt: () => id, stops: stops(T), start: 0, end: T, lag: LAG, ahead: .6 * Z, Z, up: [0, 1, 0], place, rest(){ now = 0; }, pose(t){ now = t; }, clearance: (room, p) => holds(p), villi };
}
