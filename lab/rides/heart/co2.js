/* One carbon atom, first in bicarbonate and then in CO₂. All marker changes
   follow local time so that stepping back undoes the reaction too. */
const Carbon = (() => {
  const { VENOUS, ARTERIAL, satCol } = Cells, M = Molecules, LUNG = [1.5, 1.1, -.9];
  const reaction = .14;
  function marker(ctx, { x, y, r, t }, ion){
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(.4 * Math.sin(9 * t));
    ctx.beginPath(); ctx.arc(0, 0, 1.62 * r, 0, 2 * Math.PI);
    ctx.fillStyle = "rgba(45,28,40,.52)"; ctx.fill();
    ctx.strokeStyle = "#ffecab"; ctx.lineWidth = 1.5; ctx.stroke();
    const dy = ion ? -.48 * r : 0;
    for (const sign of [-1, 1]) M.ball(ctx, sign * (ion ? .82 : .96) * r, dy, .52 * r, "#ff785e");
    if (ion){
      M.ball(ctx, 0, .94 * r, .52 * r, "#ff785e");
      M.ball(ctx, .53 * r, 1.15 * r, .26 * r, "#ffffff");
    }
    M.ball(ctx, 0, 0, .59 * r, "#ffcd48");
    ctx.restore();
  }
  const heart = Cells.heart(RightHeart, VENOUS);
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

  const ride = joinScenes([{ trip: heart, real: 0 }, { trip: lung, real: 3 },
    { trip: barrier, real: 3.22 }, { trip: sac, real: 3.8 }]);
  const { sceneAt, local, clock } = ride, period = Recording.beats[1] - Recording.beats[0];
  const ion = t => sceneAt(t) < 2 || (sceneAt(t) === 2 && local(t) < reaction);
  return Object.assign(ride, {
    beatAt: t => sceneAt(t) ? clock(t) % period : local(t),
    places: [{ at: LUNG, name: "Lung" }], links: lines => [[lines[0].at(-1), LUNG]],
    timeText: (t, rate) => "Illustrative timing · slowed " + Math.round(30 / rate) + " times",
    gauge: t => ({ label: ion(t) ? "Bicarbonate" : "Carbon dioxide", text: ion(t) ? "HCO₃⁻" : "CO₂",
      share: t / ride.end, colour: "#cf9133" }),
    state: t => ["Plasma · gold marks carbon", "Lung capillary · bicarbonate enters a red cell",
      ion(t) ? "Inside the red cell" : "Crossing the air–blood barrier",
      local(t) < .29 ? "Air sac · waiting for a breath" : "Breathing out · alveolar duct"][sceneAt(t)]
  });
})();
