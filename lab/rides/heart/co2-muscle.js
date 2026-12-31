/* Where the CO₂ comes from: a working muscle of the thigh. Out of a mitochondrion into a red cell, where it becomes
   bicarbonate, out of the cell again in exchange for chloride, and home through the veins of the leg. */
const Origin = (() => {
  const { VENOUS, ARTERIAL } = Cells, M = Molecules, { v3, fixed, place, tube, within, colour } = Rooms;
  const TURNS = .96, THIGH = [-1.77, -1.11, 0];

  /* 1 out of the mitochondrion and the muscle cell, through the wall of a capillary into a red cell */
  const make = (marker, water) => {
    const enzyme = (p, size, tones) => M.protein(p, size, Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, r = i ? .55 + .25 * mulb(i) : 0; return [Math.cos(a) * r, Math.sin(a) * r, .6 * mulb(i + 9) - .3, .44, tones[i % tones.length]]; }), .06);
    const trip = M.trip({ length: 10.4, end: 1.22, keys: [[0, 0], [.1, .02], [.46, .46], [.8, .87], [TURNS, .95], [1.22, 1]],
      sheets: [{ z: -1.1, colour: "#cf8f4a" }, { z: -2.75, colour: "#d9a659" }, { z: -4.3, colour: "#d99a78" }, { z: -5.6, colour: "#e3b48f" }, { z: -6.75, colour: "#e3b48f" }, { z: -8.2, colour: "#d98b80" }],
      fluids: [[-1.1, "#94602f"], [-2.75, "#b98a4e"], [-4.3, "#b4525a"], [-5.6, "#cbb49a"], [-6.75, "#d3a394"], [-8.2, "#d9b87c"], [-99, "#7a3a58"]],
      stops: [{ id: "krebs", t: 0, still: .06 }, { id: "carbonicAnhydrase", t: .72, still: 1.15 }],
      proteins: wave => { const goal = wave(-10.3); goal[0] += .3; goal[1] += .16;
        return [...M.crowd(5, .5, -.8, wave, [], .7).map(p => enzyme(p, .26, ["#c98a3d", "#dba75a", "#a9702f"])), ...M.crowd(7, -3.2, -3.9, wave, [], .5).map(p => M.protein(p, .15, [[0, 0, 0, 1, "#a8323a"], [.5, .3, .7, .2, "#4a2436"]], .15)),
          enzyme(goal, .24, ["#3f9c93", "#58b8ab", "#2f7f86"]), ...M.crowd(12, -8.7, -11.6, wave, [goal]).map((p, i) => M.haemoglobin(p, i % 3, true))]; },
      draw(ctx, q){
        const { x, y, r, t } = q, near = smooth(TURNS - .16, TURNS, t), gone = smooth(TURNS, TURNS + .16, t);
        /* water joins, and a hydrogen ion is left over */
        if (near > 0 && !gone) water(ctx, x + r * (4 - 2.7 * near), y + r * (3 - 1.9 * near), r * .8, .6, near);
        marker(ctx, q, t >= TURNS);
        if (gone > 0 && gone < 1) M.ball(ctx, x - r * (1.2 + 4 * gone), y - r * (.4 + 2.4 * gone), r * .3, "#ffffff", 1 - gone * .8);
      } });
    return Object.assign(trip, { turns: TURNS });
  };

  /* 2 through band 3, which carries one ion at a time: a chloride ion in, our bicarbonate out, a chloride ion in */
  const swap = marker => {
    let now = 0; const END = .37, Z = -2.1, IN = [.07, .32, .5], swapped = .26;
    const trip = M.trip({ length: 4, end: END, keys: [[0, 0], [.12, .13], [swapped, .74], [END, 1]], sheets: [{ z: Z, colour: "#d98b80", hole: .5 }], fluids: [[Z, "#7a3a58"], [-99, "#d9b87c"]], stops: [],
      proteins: wave => {
        const c = wave(Z), ring = Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5; return [Math.cos(a) * 1.02, Math.sin(a) * 1.02]; });
        /* a ring of balls round the pore, in three layers through the membrane */
        const pore = [-.24, 0, .24].flatMap((d, k) => ring.map(([x, y], i) => ({ p: [c[0] + x * .42, c[1] + y * .42, Z + d], room: "cell", size: .15, through: true, paint: (ctx, q) => M.ball(ctx, q.x, q.y, q.r, (i + k) % 2 ? "#7f8fd6" : "#6473bd", smooth(.05, .2, q.d)) })));
        const chloride = IN.map((at, i) => ({ get p(){ const z = Z + (now - at) * 13, w = wave(z), near = 1 - smooth(.25, .9, Math.abs(z - Z)), off = lerp(.42, .03, near), a = .5 + i * 2.2; return [w[0] + off * Math.cos(a), w[1] + off * Math.sin(a), z]; }, room: "cell", size: .1, through: true,
          paint(ctx, q){ M.ball(ctx, q.x, q.y, q.r, "#63c270", smooth(.1, .3, q.d)); if (q.r > 9){ ctx.fillStyle = "#12321a"; ctx.font = `700 ${q.r * .8}px system-ui`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("Cl⁻", q.x, q.y); } } }));
        return [...pore, ...chloride, ...M.crowd(8, .9, -1.3, wave, []).map((p, i) => M.haemoglobin(p, i % 3, true))]; },
      draw: (ctx, q) => marker(ctx, q, true) }), pose = trip.pose;
    trip.pose = t => { now = t; pose(t); }; return Object.assign(trip, { out: swapped });
  };

  /* 3 the end of a capillary between the muscle fibres: the blood has given off much of its oxygen */
  const capillary = marker => {
    const base = capillaryTrip({ id: "tissue", line: CAPILLARY_WAY.map(([x, y, z]) => [-x * .55, y * .5, z]), seconds: .8, busy: .5, side: [.2, .95, 0], walls: ["muscleSide", "muscleLight"], until: .42 });
    base.stops = []; const trip = Cells.capillary(base, t => lerp(ARTERIAL, VENOUS, smooth(-.4, .5, t)), { oxygenIn: false, spread: 6.28 });
    trip.drawTraveller = (ctx, q) => marker(ctx, { ...q, r: q.r * .33 }, true); return trip;
  };

  /* 4 a deep vein of the leg. The muscles round it squeeze, the blood opens the two cusps, and they stop it from falling back */
  const vein = marker => {
    const END = 1.15, GO = .5, LAG = .3, R = .24, line = [[.3, -.5, 1.5], [.1, -.2, .8], [0, 0, 0], [0, 0, -.7], [.1, .12, -1.4], [.2, .4, -2.1], [.1, .7, -2.8], [-.2, .85, -3.4], [-.7, .8, -3.8], [-1.3, .6, -3.9], [-1.8, .2, -3.6]], CUT = -.7;
    const before = tube([[1.7, -.9, 1.7], [1.2, -.9, 2.1], [.6, -.75, 2], ...line.slice(0, 3), [0, 0, -.35], [0, 0, CUT - .02]], t => R * (1 + .16 * smooth(.74, .89, t) * (1 - smooth(.92, 1, t))), 28), after = tube([[0, 0, CUT + .02], ...line.slice(4)], t => R * (1 + .2 * gauss(t, .07, .05)), 32);
    const open = t => smooth(GO - .08, GO, t) * (1 - smooth(END - .04, END + .1, t));
    const rooms = [{ id: "below", meshes: [before.mesh], colour: colour("vein"), holds: p => within(before.axis, p) }, { id: "above", meshes: [after.mesh], colour: colour("vein"), holds: p => within(after.axis, p) }];
    const portals = [{ id: "cusps", rooms: ["below", "above"], centre: fixed([0, 0, CUT]), towards: fixed([0, 0, CUT - .1]), r: R * .93, valve: { kind: "sl", leaflets: 2, open } }];
    const path = Ride.makePath(line.map(fixed), place), at = path.stop[3], doors = [[at, "below", "above"]];
    const position = Ride.curve([[0, LAG + .15], [GO - .1, at - .22], [GO, at - .16], [GO + .16, at + .4], [END, path.length - 2.1]]);
    const trip = Cells.heart({ rooms, portals, path, position, doors, roomAt: Rooms.roomOn(doors, "below"), stops: [{ id: "venousReturn", t: 0, still: GO + .02 }], start: 0, end: END, lag: LAG, up: [0, 1, 0], place, rest(){}, pose(){}, clearance: (room, p) => rooms.find(r => r.id === room).holds(p), open }, VENOUS);
    trip.drawTraveller = (ctx, q) => marker(ctx, q, true); return trip;
  };
  return { make, swap, capillary, vein, THIGH };
})();
