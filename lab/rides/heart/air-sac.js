/* Inside an air sac. 1 is its radius, about 0.12 mm. Capillaries run in its wall, their cells turning red as they pass. */
function airSacTrip(end){
  const { v3, fixed, place, quads, sign, grain, tube, within, colour } = Rooms, O = [0, 0, 0], R = 1, r = .34;
  const NU = 14, NV = 24, pts = []; for (let i = 0; i <= NU; i++) for (let j = 0; j < NV; j++){ const a = Math.PI * clamp(i / NU, .0005, .9995), b = 2 * Math.PI * j / NV; pts.push(fixed([Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b), Math.cos(a)])); }
  const faces = quads(NU, NV), z = Math.sqrt(R - r * r), duct = tube([[0, 0, z - .03], [0, 0, 1.3], [.02, .05, 1.8], [.2, .3, 2.3], [.7, .7, 2.6], [1.35, .95, 2.45], [1.8, .8, 1.9]], () => r * 1.08, 24);
  /* evenly spread points on the wall, each joined to its nearest neighbours */
  const N = 46, knots = Array.from({ length: N }, (_, i) => { const y = 1 - 2 * (i + .5) / N, q = Math.sqrt(1 - y * y), w = i * 2.39996 + .35 * mulb(i + 3); return [Math.cos(w) * q, y, Math.sin(w) * q]; }).filter(p => !(p[2] > 0 && Math.hypot(p[0], p[1]) < .48)), links = new Map();
  knots.forEach((p, i) => knots.map((q, j) => [Math.hypot(...v3.sub(p, q)), j]).sort((a, b) => a[0] - b[0]).slice(1, 4).forEach(([, j]) => links.set([i, j].sort((a, b) => a - b).join(), [i, j])));
  const pressed = p => v3.mul(v3.norm(p), .985), vessels = [...links.values()].flatMap(([i, j], n) => { const m = pressed(v3.add(knots[i], knots[j])), load = mulb(n * 3 + 5); return [[pressed(knots[i]), m], [m, pressed(knots[j])]].map(([a, b], k) => ({ a, b, w: .07, load: clamp(load * .7 + k * .3) })); });
  const rooms = [{ id: "duct", meshes: [duct.mesh], colour: colour("airSide"), holds: p => within(duct.axis, p) },
    { id: "sac", meshes: [{ pts, faces, sign: sign(pts, faces, () => O), grain: grain(faces.length) }], colour: colour("airSide"), objects: [{ strands: () => vessels }], holds: p => R - Math.hypot(...p) }];
  const portals = [{ id: "duct", rooms: ["duct", "sac"], centre: fixed([0, 0, z]), towards: fixed(O), r }];
  /* to a spot on the wall over a capillary */
  const goal = vessels.map(s => s.a).sort((a, b) => Math.hypot(a[0] - .3, a[1] - .15, a[2] + .9) - Math.hypot(b[0] - .3, b[1] - .15, b[2] + .9))[0];
  const path = Ride.makePath([[.02, .05, 1.8], [0, 0, 1.3], [0, 0, z], [.06, .03, .45], v3.add(v3.mul(goal, .45), [.1, .1, 0]), v3.mul(goal, .93)].map(fixed), place), LAG = .5, doors = [[path.stop[2], "duct", "sac"]];
  const position = Ride.curve([[0, LAG + .1], [end * .55, lerp(LAG, path.length, .62)], [end, path.length]]);
  return { rooms, portals, path, position, roomAt: Rooms.roomOn(doors, "duct"), doors, stops: [{ id: "alveolarAir", t: 0, still: end * .5 }], start: 0, end, lag: LAG, up: [0, 1, 0], place, rest(){}, pose(){}, vessels, clearance: (room, p) => rooms.find(q => q.id === room).holds(p) };
}
