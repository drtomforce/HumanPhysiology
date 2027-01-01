/* One carbon atom, first in bicarbonate and then in CO₂. All marker changes
   follow local time so that stepping back undoes the reaction too. */
const Carbon = (() => {
  const { VENOUS, ARTERIAL, satCol } = Cells, M = Molecules, LUNG = [1.5, 1.1, -.9];
  const reaction = .14;
  function marker(ctx, { x, y, r, t }, ion){
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(.4 * Math.sin(9 * t));
    M.glow(ctx, 0, 0, 1.5 * r);
    const dy = ion ? -.48 * r : 0;
    for (const sign of [-1, 1]) M.ball(ctx, sign * (ion ? .82 : .96) * r, dy, .52 * r, "#ff785e");
    if (ion){
      M.ball(ctx, 0, .94 * r, .52 * r, "#ff785e");
      M.ball(ctx, .53 * r, 1.15 * r, .26 * r, "#ffffff");
    }
    M.ball(ctx, 0, 0, .59 * r, "#ffcd48");
    ctx.restore();
  }
  // The thigh: made in a mitochondrion, turned into bicarbonate, swapped for chloride.
  const make = Origin.make(marker, M.water), swap = Origin.swap(marker), tissue = Origin.capillary(marker), vein = Origin.vein(marker);
  for (const scene of [make, swap, tissue, vein]) scene.map = { at: () => Origin.THIGH };
  // From the leg the blood comes up the inferior vena cava.
  const heart = Cells.heart(RightHeart.fromBelow(), VENOUS);
  heart.drawTraveller = (ctx, q) => marker(ctx, q, true);
  const base = lungCapillary({ id: "toLungs", until: .22 });
  const lung = Cells.capillary(base, t => lerp(VENOUS, ARTERIAL, base.loaded(t)));
  lung.drawTraveller = (ctx, q) => marker(ctx, { ...q, r: q.r * .33 }, true);

  // The return crossing uses the oxygen ride's layers in reverse order.
  const barrier = M.trip({
    length: 7, end: .58, keys: [[0, 0], [reaction, .08], [.52, .94], [.58, 1]],
    sheets: [{ z: -1.9, colour: "#d98b80" }, { z: -3, colour: "#e3b48f" },
      { z: -3.95, colour: "#e3b48f" }, { z: -4.8 }, { z: -5.8 }],
    fluids: [[-1.9, "#9c4250"], [-3, "#d9b87c"], [-3.95, "#d3a394"],
      [-4.8, "#cbb49a"], [-5.8, "#d8b9a4"], [-99, "#cfdbe6"]],
    proteins: wave => M.crowd(14, .8, -1.55, wave, []).map((p, i) => M.haemoglobin(p, 1 + i % 4, true)),
    stops: [{ id: "haldane", t: 0, still: .19 }],
    draw: (ctx, q) => marker(ctx, q, q.t < reaction)
  });

  // Reverse the route, including the portal normal, without reversing time.
  const sac = airSacTrip(.62), inward = sac.path, door = sac.portals[0];
  const z = door.centre.fixed[2];
  door.rooms = ["sac", "duct"]; door.towards = Rooms.fixed([0, 0, 1.3]);
  sac.path = Ride.makePath([inward.at(inward.length), [0, 0, 0], [0, 0, z],
    [0, 0, 1.3], [.02, .05, 1.8]].map(Rooms.fixed), Rooms.place);
  sac.doors = [[sac.path.stop[2], "sac", "duct"]];
  sac.roomAt = Rooms.roomOn(sac.doors, "sac");
  sac.position = Ride.curve([[0, .55], [.29, .72], [.62, sac.path.length]]);
  sac.stops = [{ id: "intoAlveolus", t: 0, still: .12 }, { id: "bronchiOut", t: .29, still: .59 }];
  sac.travellerSize = .032;
  sac.drawTraveller = (ctx, q) => marker(ctx, q, false);
  for (const v of sac.vessels) v.colour = R3D.cmix(satCol(lerp(VENOUS, ARTERIAL, v.load)), [250, 226, 214], .35);
  for (const scene of [lung, barrier, sac]) scene.map = { at: () => LUNG };

  const windpipe = Airway.windpipe(marker), nose = Airway.nose(marker);

  const ride = joinScenes([{ trip: make, real: 0 }, { trip: swap, real: 1.2 }, { trip: tissue, real: 1.7 }, { trip: vein, real: 2.5 },
    { trip: heart, real: 16 }, { trip: lung, real: 19 }, { trip: barrier, real: 19.22 }, { trip: sac, real: 19.8 },
    { trip: windpipe, real: 20.5 }, { trip: nose, real: 21.5 }]);
  const HEART = 4, BARRIER = 6, SAC = 7;
  const { sceneAt, local, clock } = ride, period = Recording.beats[1] - Recording.beats[0];
  const ion = t => { const k = sceneAt(t), u = local(t); return k === 0 ? u >= make.turns : k < BARRIER || (k === BARRIER && u < reaction); };
  return Object.assign(ride, {
    beatAt: t => sceneAt(t) === HEART ? local(t) : clock(t) % period,
    places: [{ at: LUNG, name: "Lung" }], links: ([blood, air]) => [[Origin.THIGH, blood[0]], [blood.at(-1), LUNG], [LUNG, air[0]]],
    timeText: (t, rate) => "Illustrative timing · slowed " + Math.round(30 / rate) + " times",
    gauge: t => ({ label: ion(t) ? "Bicarbonate" : "Carbon dioxide", text: ion(t) ? "HCO₃⁻" : "CO₂",
      share: t / ride.end, colour: "#cf9133" }),
    state: t => [local(t) > .75 ? "Inside a red cell · carbonic anhydrase" : local(t) < .42 ? "Thigh muscle · leaving a mitochondrion" : "Leaving the muscle cell for the blood",
      local(t) < swap.out ? "Band 3 · bicarbonate out, chloride in" : "Out of the red cell · in the plasma", "Capillary in the thigh muscle · in the plasma", vein.open(local(t)) > .5 ? "Deep leg vein · muscles squeeze, the valve is open" : "Deep leg vein · the valve is shut",
      "Plasma · gold marks carbon", "Lung capillary · bicarbonate enters a red cell",
      ion(t) ? "Inside the red cell" : "Crossing the air–blood barrier",
      local(t) < .29 ? "Air sac · waiting for a breath" : "Breathing out · alveolar duct",
      "Breathing out · larger airways", nose.roomAt(nose.position(clamp(local(t), 0, nose.end))) === "air" ? "Out in the open air" : "Breathing out · nose"][sceneAt(t)]
  });
})();
