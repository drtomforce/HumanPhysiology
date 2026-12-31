/* The way of the blood through the right heart: from the head and arms, or, with fromBelow(), from the legs. */
(() => {
  const through = (vein, entry, turnings, beats, early) => {
  const { A, fixed, below, place } = Rooms, { tricuspidAt, middle, mouthAt, along, VALVE } = RightHeart.marks;
  /* --- the way through. It passes the middle of every opening, and above the moderator band --- */
  const way = [...entry.map(fixed), ...turnings, below(tricuspidAt, .12), tricuspidAt,
    middle(.13, 193), middle(.27, 184), middle(.33, 168), middle(.25, 151), middle(.1, 140), mouthAt, fixed(along(VALVE * .55)), fixed(along(VALVE)), ...[.28, .42, .58, .75, .92].map(t => fixed(along(t)))];
  const path = Ride.makePath(way, place), at = path.stop.slice(turnings.length - 1), sSVC = path.stop[3], [, , , , , , sT, , , sTurn, , , sMouth, , sPV] = at;
  const doors = [[sSVC, vein, "ra"], [sT, "ra", "rv"], [sMouth, "rv", "conus"], [sPV, "conus", "pa"]];
  const roomAt = Rooms.roomOn(doors, vein);

  /* --- the timing, set by the recorded beats: it waits at a shut valve and goes when the flow opens it --- */
  const LAG = .28, [b0, b1] = beats, [fill] = Recording.flows("Qmv", b0 + .2), [eject, shut] = Recording.flows("Qav", b1);
  const start = b0 - early, end = shut + .1;
  const position = Ride.curve([[start, LAG + .02], [start + .2, sSVC + .1], [fill, sT - .1], [fill + .08, sT + .06], [fill + .18, sT + LAG + .1], [b1 - .02, sTurn + .16], [eject, sMouth - .12], [eject + .06, sPV + .06], [eject + .17, sPV + LAG + .12], [end, path.length - .36]]);
  const when = Rooms.reached(position, start, end);
  const stops = [[vein, start], ["ra", when(sSVC + LAG)], ["tricuspid", fill - .05], ["rv", when(sT + LAG)], ["pulmonaryValve", eject - .012], ["pulmonaryTrunk", when(sPV + LAG)]].map(([id, t]) => ({ id, t }));
  return { path, position, roomAt, doors, stops, start, end, lag: LAG };
  };
  const { A, v3, turn } = Rooms, { svcTop } = RightHeart.marks, mouth = RightHeart.portals.find(p => p.id === "ivc").centre.fixed;
  Object.assign(RightHeart, through("svc", [3, 2, 1, 0].map(i => svcTop[i]), [A.atrialPoint("ra", [.02, .1, .02], .2)], Recording.beats, 0));
  /* it turns round in the atrium, which takes it longer. The bends are those of the inferior vena cava, as right-heart.js builds it */
  RightHeart.fromBelow = () => Object.assign(Object.create(RightHeart), through("ivc", [...[[.3, -1.3, -.2], [.05, -.9, -.24], [0, -.45, -.12]].map(p => v3.add(mouth, turn(p))), mouth], [A.atrialPoint("ra", [-.1, .02, 0], .3), A.atrialPoint("ra", [-.02, .2, .02], .3)], Recording.beats.slice(1), .32));
})();
