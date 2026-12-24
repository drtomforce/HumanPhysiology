/* The rooms of the right heart, from the superior vena cava to the pulmonary trunk,
   and the way through them. The chambers are the conduction model's own. */
const RightHeart = (() => {
  const { A, v3, fixed, place, turn, grain, quads, sign, tube, within, funnel, read, below, colour } = Rooms;

  /* --- the right atrium --- */
  const ra = Rooms.atrium("ra");

  /* --- the right ventricle: septum and free wall, closed at the valve plane by a roof --- */
  const g = A.rightChamber(12, 35), rvFaces = quads(g.nu, g.nv), SEPT = 14;
  const middle = (u, phi, k = .5) => A.wallPoint(u, lerp(1, A.rvFree(u, phi), k), phi);
  const rv = { pts: g.rows, faces: rvFaces, grain: grain(rvFaces.length), occludes: rvFaces.map(f => g.rows[f[0]].rho === 1 && g.rows[f[1]].rho === 1) };
  rv.sign = sign(rv.pts, rvFaces, f => { const q = g.rows[f[0]], r = g.rows[f[1]], P = [0, 0, 0]; place(middle((q.u + g.rows[f[2]].u) / 2, (q.phi + r.phi) / 2), P, 0); return P; });
  const roofPts = [], across = 4; for (let i = 0; i <= across; i++) for (let j = 0; j <= SEPT; j++) roofPts.push(middle(0, 180 - A.RV_HALF + 2 * A.RV_HALF * j / SEPT, lerp(-.12, 1.12, i / across)));
  const roofFaces = quads(across, SEPT + 1, false), roof = { pts: roofPts, faces: roofFaces, sign: sign(roofPts, roofFaces, (f, c) => [c[0], c[1] - 1, c[2]]), grain: grain(roofFaces.length) };

  /* --- the openings, on the valve plane --- */
  const tricuspidAt = middle(0, 194, .5), mouthAt = middle(.03, 137, .5), P0 = [0, 0, 0]; place(mouthAt, P0, 0);
  /* the outflow tract and the trunk follow the trunk of the conduction model */
  const trunk = [[0, 0, 0], [.06, .32, -.06], [.17, .62, -.24], [.36, .84, -.52], [.62, .94, -.86], [.9, .98, -1.2], [1.0, .74, -1.62], [.72, .4, -1.95], [.2, .2, -2.1]].map(p => v3.add(P0, turn(p)));
  /* every vessel runs on round a bend past the end of the ride, so its open end is never seen */
  const whole = tube(trunk, () => .2, 30), VALVE = .16, along = t => t < 0 ? v3.add(P0, [0, t * 1.6, 0]) : whole.at(t * 5 / 8), cut = (a, b, n) => Array.from({ length: n }, (_, i) => along(lerp(a, b, i / (n - 1))));
  const conus = tube(cut(-.12, VALVE + .03, 7), t => .175 + .015 * t, 8), pa = tube(cut(VALVE - .03, 1.6, 16), t => .185 + .03 * gauss(t, .035, .035) - .03 * t, 26);
  /* the rings of the veins sit just inside the atrium's wall, so no line of sight through them passes outside it */
  const svcTop = [[-.75, .7, .01], ...[[-.05, .34, -.02], [-.07, .7, .02], [-.08, 1.15, .05], [.05, 1.6, -.1], [.4, 1.95, -.3], [.9, 2.05, -.45]].map(p => v3.add([-.72, .8, 0], turn(p)))];
  const svcOut = v3.sub(svcTop[0], turn([.02, .1, 0])), svc = tube([svcOut, ...svcTop], t => .165 + .01 * t, 18), ivcAt = [-.9, .19, -.12], ivc = tube([v3.add(ivcAt, turn([0, .1, .03])), ivcAt, ...[[0, -.45, -.12], [.05, -.9, -.24], [.3, -1.3, -.2], [.75, -1.5, -.1]].map(p => v3.add(ivcAt, turn(p)))], () => .125, 13);

  /* papillary muscle and the cords that hold the leaflets, and the moderator band */
  const bandEnds = [A.wallPoint(.56, 1, 170), A.wallPoint(.6, A.rvFree(.6, 158), 158)];
  /* they stand against the walls, so the way between them stays clear */
  const paps = [[A.wallPoint(.62, A.rvFree(.62, 164), 164), middle(.4, 176, .88)], [A.wallPoint(.5, A.rvFree(.5, 216), 216), middle(.3, 212, .82)]], onSeptum = middle(.24, 196, .03);
  const cords = t => Rooms.cords(tricuspid, [paps[0][1], paps[1][1], onSeptum], Recording.avOpen(t));
  const inside = [{ strands: () => [{ a: read(bandEnds[0]), b: read(bandEnds[1]), w: .075 }] }, { strands: () => paps.map(([a, b]) => ({ a: read(a), b: read(b), w: .06 })) }, { strands: cords }];

  const rooms = [
    { id: "svc", meshes: [svc.mesh], colour: colour("vein"), holds: p => within(svc.axis, p) }, { id: "ivc", meshes: [ivc.mesh], colour: colour("vein"), holds: p => within(ivc.axis, p) },
    { id: "ra", meshes: [ra.mesh, funnel(tricuspidAt, .15, .3, .13, 1)], colour: colour("atrium"), holds: ra.holds },
    { id: "rv", meshes: [rv, roof, funnel(mouthAt, .14, .08, .03, -1)], colour: colour("ventricle"), objects: inside }, { id: "conus", meshes: [conus.mesh], colour: colour("ventricle"), holds: p => within(conus.axis, p) },
    { id: "pa", meshes: [pa.mesh], colour: colour("artery"), holds: p => within(pa.axis, p) }
  ];
  const tricuspid = { id: "tricuspid", rooms: ["ra", "rv"], centre: tricuspidAt, towards: below(tricuspidAt, -.1), r: .15, valve: { kind: "av", open: Recording.avOpen } };
  const portals = [
    { id: "svc", rooms: ["svc", "ra"], centre: fixed(svcTop[0]), towards: fixed(v3.sub(svcTop[0], turn([0, .1, 0]))), r: .16 },
    { id: "ivc", rooms: ["ivc", "ra"], centre: fixed(ivcAt), towards: fixed(v3.add(ivcAt, turn([0, .1, 0]))), r: .115 },
    tricuspid,
    { id: "conus", rooms: ["rv", "conus"], centre: mouthAt, towards: below(mouthAt, .1), r: .138 },
    { id: "pulmonaryValve", rooms: ["conus", "pa"], centre: fixed(along(VALVE)), towards: fixed(along(VALVE + .05)), r: .175, valve: { kind: "sl", open: Recording.slOpen } }
  ];

  /* --- the way through. It passes the middle of every opening, and above the moderator band --- */
  const way = [fixed(svcTop[3]), fixed(svcTop[2]), fixed(svcTop[1]), fixed(svcTop[0]), A.atrialPoint("ra", [.02, .1, .02], .2), below(tricuspidAt, .12), tricuspidAt,
    middle(.13, 193), middle(.27, 184), middle(.33, 168), middle(.25, 151), middle(.1, 140), mouthAt, fixed(along(VALVE * .55)), fixed(along(VALVE)), ...[.28, .42, .58, .75, .92].map(t => fixed(along(t)))];
  const path = Ride.makePath(way, place), [, , , sSVC, sRA, sWait, sT, , , sTurn, , , sMouth, , sPV] = path.stop;
  const doors = [[sSVC, "svc", "ra"], [sT, "ra", "rv"], [sMouth, "rv", "conus"], [sPV, "conus", "pa"]];
  const roomAt = Rooms.roomOn(doors, "svc");

  /* --- the timing, set by the recorded beats: it waits at a shut valve and goes when the flow opens it --- */
  const LAG = .28, [b0, b1] = Recording.beats, [fill] = Recording.flows("Qmv", b0 + .2), [eject, shut] = Recording.flows("Qav", b1);
  const start = b0, end = shut + .1;
  const position = Ride.curve([[start, LAG + .02], [start + .2, sSVC + .1], [fill, sT - .1], [fill + .08, sT + .06], [fill + .18, sT + LAG + .1], [b1 - .02, sTurn + .16], [eject, sMouth - .12], [eject + .06, sPV + .06], [eject + .17, sPV + LAG + .12], [end, path.length - .36]]);
  const when = Rooms.reached(position, start, end);
  const stops = [["svc", start], ["ra", when(sSVC + LAG)], ["tricuspid", fill - .05], ["rv", when(sT + LAG)], ["pulmonaryValve", eject - .012], ["pulmonaryTrunk", when(sPV + LAG)]].map(([id, t]) => ({ id, t }));

  /* how far the eye is from the walls of the room it is in, for the checks */
  function clearance(room, p){
    if (room !== "rv") return rooms.find(r => r.id === room).holds(p);
    let best = -1;
    for (let u = 0; u < .8; u += .02) for (let phi = 90; phi < 270; phi += 3) for (const k of [.2, .35, .5, .65, .8]){ const a = read(middle(u, phi, k)), w = Math.hypot(...v3.sub(a, read(middle(u, phi, k > .5 ? 1 : 0)))); best = Math.max(best, w - Math.hypot(...v3.sub(a, p))); }
    return best;
  }
  return { rooms, portals, path, position, roomAt, doors, stops, start, end, lag: LAG, up: [0, 0, 1], place, clearance, rest: () => A.setPose(1, 0, 0), pose: Recording.pose };
})();
