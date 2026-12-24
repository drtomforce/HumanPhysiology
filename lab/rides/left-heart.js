/* The rooms of the left heart, from a pulmonary vein to the arch of the aorta, and the way
   through them. The chambers are the conduction model's own. */
/* toCoronary: it doesn't go up the aorta but into the left coronary artery */
function leftHeart(toCoronary = false){
  const { A, v3, fixed, place, turn, grain, quads, sign, tube, within, funnel, read, below, colour } = Rooms;
  const at = (u, k, phi) => A.wallPoint(u, k * A.endo(u, phi), phi);      /* k: 0 the middle of the chamber, 1 its lining */

  const la = Rooms.atrium("la");
  /* --- the left ventricle, closed at the valve plane by a lid --- */
  const g = A.leftChamber(12, 30), lvFaces = quads(g.nu, g.nv), tip = g.rows.length;
  /* the last ring is closed at the tip */
  g.rows.push(at(g.rows[tip - 1].u, 0, 0)); for (let j = 0; j < 30; j += 2) lvFaces.push([tip - 30 + j, tip - 29 + j, tip - 30 + (j + 2) % 30, tip]);
  const lv = { pts: g.rows, faces: lvFaces, grain: grain(lvFaces.length) };
  lv.sign = sign(g.rows, lvFaces, (f, c) => { const p = read(at(Math.min(.8, (g.rows[f[0]].u + g.rows[f[2]].u) / 2), 0, 0)); return p; });
  const lidPts = []; for (let i = 0; i <= 4; i++) for (let j = 0; j < 30; j++) lidPts.push(at(0, Math.max(.01, i / 4 * 1.03), j * 12));
  const lidFaces = quads(4, 30), lid = { pts: lidPts, faces: lidFaces, sign: sign(lidPts, lidFaces, (f, c) => [c[0], c[1] - 1, c[2]]), grain: grain(lidFaces.length) };

  /* --- the openings --- */
  const mitralAt = at(0, .46, 285), aorticAt = at(.01, .6, 160), P0 = read(aorticAt);
  const rise = [[0, -.1, 0], [0, 0, 0], [-.07, .4, 0], [-.09, .8, -.03], [.02, 1.16, -.16], [.26, 1.34, -.46], [.42, 1.2, -.85], [.44, .7, -1.05], [.4, .1, -1.1], [.1, -.4, -1.0]].map(p => v3.add(P0, turn(p)));
  /* just above the cusps the root bulges into its sinuses */
  const aorta = tube(rise, t => .18 + .045 * gauss(t, .13, .045), 30);
  /* four pulmonary veins, two from each lung. Their rings sit just inside the atrium's wall */
  const veins = [["pv", [.5, .53, -.52], [[.3, .02, -.02], [.62, .1, -.02], [.95, .26, .04], [1.25, .55, .1], [1.35, 1, .1], [1.05, 1.35, 0]]], ["pv2", [.5, .27, -.52], [[.3, -.02, -.04], [.6, -.08, -.12], [.8, -.4, -.3], [.5, -.6, -.5]]],
    ["pv3", [-.2, .53, -.66], [[-.12, .02, -.28], [-.4, .06, -.48], [-.68, .24, -.62], [-.7, .6, -.5]]], ["pv4", [-.2, .27, -.66], [[-.12, -.02, -.28], [-.4, -.06, -.48], [-.68, -.24, -.62], [-.7, -.6, -.5]]]].map(([id, c, off]) => {
    const first = off[0].map(x => -x * .35), line = [v3.add(c, first), c, ...off.map(o => v3.add(c, o))];
    return { id, c, off, line, ...tube(line, () => .115, ...(id === "pv" ? [22] : [9, 9])) };
  });
  const [vein] = veins;
  /* the left coronary artery opens in the left sinus, just above the cusps */
  const sinus = aorta.at(.2), leftwards = v3.norm(v3.sub([.9, -.35, .12], v3.mul(aorta.axis[6].d, v3.dot([.9, -.35, .12], aorta.axis[6].d)))), ostium = v3.add(sinus, v3.mul(leftwards, .187)), into = d => v3.add(ostium, v3.mul(leftwards, d));
  const main = tube([into(-.03), into(.05), v3.add(into(.16), [0, 0, .05]), v3.add(into(.24), [0, -.02, .16]), v3.add(into(.26), [0, -.08, .3])], () => .05, 10, 12);

  /* --- two papillary muscles and their cords --- */
  const paps = [[at(.66, 1, 330), at(.42, .82, 325)], [at(.66, 1, 245), at(.42, .82, 245)]];
  const rooms = [
    ...veins.map(v => ({ id: v.id, meshes: [v.mesh], colour: colour("lungVein"), holds: p => within(v.axis, p) })),
    { id: "la", meshes: [la.mesh, funnel(mitralAt, .19, .3, .13, 1)], colour: colour("leftAtrium"), holds: la.holds },
    { id: "lv", meshes: [lv, lid], colour: colour("leftVentricle"), objects: [{ strands: () => paps.map(([a, b]) => ({ a: read(a), b: read(b), w: .1 })) }, { strands: t => Rooms.cords(mitral, paps.map(p => p[1]), Recording.avOpen(t), 10) }] },
    { id: "aorta", meshes: [aorta.mesh, funnel(aorticAt, .16, .12, .1, 1)], colour: colour("aorta"), holds: p => within(aorta.axis, p) },
    ...toCoronary ? [{ id: "lm", meshes: [main.mesh], colour: colour("aorta"), holds: p => within(main.axis, p) }] : []
  ];
  const mitral = { id: "mitral", rooms: ["la", "lv"], centre: mitralAt, towards: below(mitralAt, -.1), r: .19, valve: { kind: "av", open: Recording.avOpen, leaflets: 2 } };
  const portals = [
    ...veins.map(v => ({ id: v.id, rooms: [v.id, "la"], centre: fixed(v.c), towards: fixed(v3.sub(v.c, v.off[0])), r: .105 })),
    mitral,
    { id: "aorticValve", rooms: ["lv", "aorta"], centre: aorticAt, towards: below(aorticAt, .1), r: .165, valve: { kind: "sl", open: Recording.slOpen } },
    ...toCoronary ? [{ id: "ostium", rooms: ["aorta", "lm"], centre: fixed(ostium), towards: fixed(into(.05)), r: .046 }] : []
  ];

  /* --- the way: through the mitral valve, round above the apex and up to the aortic valve --- */
  const way = [...vein.off.slice(0, 3).reverse().map(o => fixed(v3.add(vein.c, o))), fixed(vein.c), A.atrialPoint("la", [.14, .1, .02], .2), below(mitralAt, .13), mitralAt,
    at(.14, .42, 283), at(.3, .4, 278), at(.44, .34, 262), at(.5, .3, 215), at(.42, .42, 175), at(.27, .52, 163), at(.12, .58, 160), aorticAt, ...toCoronary ? [fixed(v3.add(P0, [.03, .18, .03])), fixed(v3.add(sinus, v3.mul(leftwards, .1))), fixed(ostium), fixed(into(.08)), fixed(v3.add(into(.16), [0, 0, .05])), fixed(v3.add(into(.23), [0, -.02, .14]))] : [2.5, 3, 3.6, 4.3, 5, 5.7].map(k => fixed(aorta.at(k / (rise.length - 1))))];
  const path = Ride.makePath(way, place), stop = path.stop, sV = stop[3], sM = stop[6], sTurn = stop[10], sA = stop[14];
  const doors = [[sV, "pv", "la"], [sM, "la", "lv"], [sA, "lv", "aorta"], ...toCoronary ? [[stop[17], "aorta", "lm"]] : []], roomAt = Rooms.roomOn(doors, "pv");

  /* --- the timing, set by the recorded beats --- */
  const LAG = .28, [b0, b1] = Recording.beats, [fill] = Recording.flows("Qmv", b0 + .2), [eject, shut] = Recording.flows("Qav", b1), start = b0, end = shut + (toCoronary ? .15 : .1), sO = stop[17];
  const position = Ride.curve([[start, LAG + .02], [start + .2, sV + .1], [fill, sM - .1], [fill + .08, sM + .06], [fill + .18, sM + LAG + .1], [b1 - .12, sTurn - .05], [b1 + .04, sTurn + .35], [eject, sA - .12], [eject + .06, sA + .06], ...toCoronary ? [[shut - .035, sO - .05], [shut + .05, sO - .03], [end, sO + .08]] : [[eject + .17, sA + LAG + .12], [end, path.length - .36]]]);
  /* the root is short, so the eye comes closer there: it has to be through the valve before it shuts */
  const lagAt = toCoronary ? t => lerp(LAG, sO - .05 - sA - .2, smooth(eject + .02, shut - .035, t)) : () => LAG;
  const when = Rooms.reached(position, start, end);
  const stops = [["pulmonaryVeins", start], ["la", when(sV + LAG)], ["mitral", fill - .05], ["lv", when(sM + LAG)], ["aorticValve", eject - .012], toCoronary ? ["lm", shut + .02] : ["aorta", when(sA + LAG)]].map(([id, t]) => ({ id, t }));

  /* how far a point is from the walls of its room, for the checks */
  function clearance(room, p){
    if (room !== "lv") return rooms.find(r => r.id === room).holds(p);
    let best = 9; for (let u = 0; u < .9; u += .03) for (let phi = 0; phi < 360; phi += 6) best = Math.min(best, Math.hypot(...v3.sub(read(at(u, 1, phi)), p)));
    return best;
  }
  return { rooms, portals, path, position, roomAt, doors, stops, start, end, lag: LAG, lagAt, ostium, up: [0, 0, 1], place, clearance, rest: () => A.setPose(1, 0, 0), pose: Recording.pose };
}
