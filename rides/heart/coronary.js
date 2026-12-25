/* The left coronary artery, from its opening in the aorta to a branch inside the septum. The way is in heart coordinates,
   the rooms are five times larger: 1 is about 1.5 cm. The blood moves at the pace of the simulated coronary flow. */
function coronaryTrip(ostium, start, end){
  const { v3, fixed, tube, within, colour } = Rooms, K = 5;
  /* out of the sinus, round behind the pulmonary trunk to the groove at the front, down it, and into the septum */
  const course = [ostium, [.46, .12, .32], [.57, .1, .45], [.64, .04, .57], [.67, -.06, .67], [.65, -.18, .75], [.61, -.29, .78], [.54, -.4, .73], [.46, -.49, .66], [.39, -.57, .57], [.35, -.66, .48], [.35, -.76, .4], [.38, -.87, .34]], big = course.map(p => v3.mul(p, K));
  const back = v3.sub(big[0], big[1]), before = [v3.add(big[0], v3.add(v3.mul(back, 1.4), [0, 1.2, 0])), v3.add(big[0], v3.mul(back, .9))];
  /* the main vessel runs on down the groove; the branch leaves it */
  const down = [[.6, -.42, .78], [.58, -.53, .77], [.56, -.64, .75], [.52, -.78, .68], [.42, -.86, .6]].map(p => v3.mul(p, K));
  const trunk = tube([...before, ...big.slice(0, 7), ...down], t => lerp(.17, .12, smooth(.1, .75, t)), 54, 16);
  /* a branch: its mouth on the wall of the vessel it leaves, its line, its size */
  const off = (axis, near, towards, r) => { const a = axis.reduce((p, q) => Math.hypot(...v3.sub(q.c, near)) < Math.hypot(...v3.sub(p.c, near)) ? q : p), d = v3.norm(v3.sub(towards, v3.mul(a.d, v3.dot(towards, a.d)))), c = v3.add(a.c, v3.mul(d, Math.sqrt(a.r * a.r - r * r))); return { c, d }; };
  const septalWay = big.slice(7), mouth = off(trunk.axis, big[6], v3.sub(big[7], big[6]), .075), tilt = d => v3.add(mouth.c, v3.mul(mouth.d, d));
  const inMuscle = tube([tilt(-.09), tilt(.12), ...septalWay], () => .082, 36, 14);
  const side = (near, towards, r, bend) => { const m = off(trunk.axis, v3.mul(near, K), towards, r), at = d => v3.add(m.c, v3.mul(m.d, d)); return { m, r, ...tube([at(-.03), at(.2), v3.add(at(.55), v3.mul(bend, .25)), v3.add(at(.8), v3.mul(bend, .8)), v3.add(at(.8), v3.mul(bend, 1.4))], () => r * 1.08, 10, 12) }; };
  const lcx = side([.55, .06, .44], [.9, .25, -.5], .11, [.2, .1, -1]), d1 = side([.6, -.24, .81], [1, -.4, .1], .07, [.2, -1, -.1]);

  /* the ventricle squeezes the branch inside its wall: narrower while the muscle is tense */
  let squeeze = 0; const axis = inMuscle.axis, nv = 14;
  inMuscle.mesh.pts = inMuscle.mesh.pts.map((q, i) => ({ round: axis[Math.floor(i / nv)].c, out: v3.sub(q.fixed, axis[Math.floor(i / nv)].c), k: smooth(0, .25, Math.floor(i / nv) / 36) }));
  const place = (q, P, i) => { if (q.round) for (let k = 0; k < 3; k++) P[i + k] = q.round[k] + q.out[k] * (1 - .25 * squeeze * q.k); else for (let k = 0; k < 3; k++) P[i + k] = q.fixed[k]; };
  const pose = t => { squeeze = Recording.value(t, "el"); };

  const rooms = [{ id: "main", meshes: [trunk.mesh], colour: colour("coronary"), holds: p => within(trunk.axis, p) },
    { id: "septal", meshes: [inMuscle.mesh], colour: colour("muscleLight"), holds: p => within(axis, p) - .02 * squeeze }, { id: "lcx", meshes: [lcx.mesh], colour: colour("coronary"), holds: p => within(lcx.axis, p) }, { id: "d1", meshes: [d1.mesh], colour: colour("coronary"), holds: p => within(d1.axis, p) }];
  const mouthOf = (id, m, r) => ({ id, rooms: ["main", id], centre: fixed(m.c), towards: fixed(v3.add(m.c, m.d)), r });
  const portals = [mouthOf("septal", mouth, .075), mouthOf("lcx", lcx.m, lcx.r), mouthOf("d1", d1.m, d1.r)];
  const path = Ride.makePath([before[1], ...big.slice(0, 6), v3.add(v3.add(big[6], v3.mul(v3.sub(big[5], big[6]), .5)), v3.mul(mouth.d, .012)), tilt(0), tilt(.12), ...septalWay].map(fixed), place), stop = path.stop, sMouth = stop[8], doors = [[sMouth, "main", "septal"]];

  /* the way covered so far is the flow so far */
  const flow = t => Recording.value(t, "lca");
  const STEP = .002, sum = [0]; for (let t = start; t < end; t += STEP) sum.push(sum.at(-1) + flow(t) * STEP);
  const LAG = .36, from = LAG + .02, to = path.length - .5, position = t => { const x = clamp((t - start) / STEP, 0, sum.length - 1.001), i = Math.floor(x); return lerp(from, to, lerp(sum[i], sum[i + 1], x - i) / sum.at(-1)); };
  const when = Rooms.reached(position, start, end), stops = [["lad", when(stop[3])], ["septal", when(sMouth + .1)]].map(([id, t]) => ({ id, t }));
  const line = course.slice(0, 12);
  return { rooms, portals, path, position, roomAt: Rooms.roomOn(doors, "main"), doors, stops, start, end, lag: LAG, ahead: .5, up: [0, 1, 0], place, pose, rest: () => { squeeze = 0; }, flow, clearance: (room, p) => rooms.find(r => r.id === room).holds(p),
    map: { line, at: t => v3.mul(path.at(position(t)), 1 / K) } };
}
