/* One capillary in the wall of an air sac. It is as narrow as the cells, so they pass in single file.
   Its lengths are its own: 1 is about 23 µm. One side of the wall faces the air. */
const Lung = (() => {
  const { v3, place, fixed, tube, within, colour } = Rooms, SECONDS = .75, LOADED = .25, R = .165, LAG = .72;
  const line = [[-.9, .5, 1], [-.75, .1, .62], [-.35, -.1, .3], [0, 0, 0], [.45, .16, -.5], [.62, .5, -1], [.42, .86, -1.5], [.0, 1.02, -1.95], [-.42, .86, -2.4], [-.6, .5, -2.9], [-.45, .1, -3.4], [0, -.1, -3.9], [.6, 0, -4.3], [1.2, .5, -4.4]];
  const c = tube(line, t => R + .008 * Math.sin(t * 60), 66, 18), AIR = [-.35, .94, 0];
  /* the wall is paler towards the air than towards the tissue: how airy each face is, in steps of an eighth */
  const airy = Uint8Array.from(c.mesh.faces, f => { const m = f.reduce((s, k) => v3.add(s, v3.mul(c.mesh.pts[k].fixed, .25)), [0, 0, 0]); return Math.round(8 * smooth(-.75, .75, v3.dot(v3.norm(v3.sub(m, c.axis[Math.floor(f[0] / 18)].c)), AIR))); });
  let from8 = null, shades = null; const shade = (col, i) => { if (from8 !== col){ from8 = col; shades = Array.from({ length: 9 }, (_, k) => R3D.cmix(col.tissueSide, col.airSide, k / 8)); } return shades[airy[i]]; };
  const rooms = [{ id: "capillary", meshes: [Object.assign(c.mesh, { colour: shade })], colour: colour("tissueSide"), holds: p => within(c.axis, p) }];
  const path = Ride.makePath(line.slice(2, 13).map(fixed), place), from = LAG + .05, to = path.length - .75, speed = (to - from) / SECONDS;
  const position = t => from + speed * clamp(t, 0, SECONDS);
  /* oxygen comes aboard in the first third of the capillary */
  const loaded = t => smooth(0, LOADED, t);
  return { rooms, portals: [], path, position, roomAt: () => "capillary", doors: [], stops: [{ id: "lung", t: 0, still: .1 }], start: 0, end: SECONDS, lag: LAG, up: [0, 1, 0], ahead: .3, place, clearance: (room, p) => rooms[0].holds(p),
    rest(){}, pose(){}, loaded, speed, R, AIR, LOADED };
})();
