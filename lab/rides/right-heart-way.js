/* The way of the blood through the right heart. */
Object.assign(RightHeart, (() => {
  const { A, fixed, below, place } = Rooms, { svcTop, tricuspidAt, middle, mouthAt, along, VALVE } = RightHeart.marks;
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
  return { path, position, roomAt, doors, stops, start, end, lag: LAG };
})());
