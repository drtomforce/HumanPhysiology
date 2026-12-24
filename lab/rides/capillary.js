/* A capillary, as narrow as the cells, so they pass in single file. Its lengths are its own: 1 is about 23 µm.
   walls: the colours of its two sides; side: the direction the second one faces; busy: how long gas crosses the wall around a cell */
function capillaryTrip({ id, line, seconds, busy, side, walls, from: first = 0, until = seconds }){
  const { v3, place, fixed, tube, within, colour } = Rooms, R = .165, LAG = .72;
  const c = tube(line, t => R + .008 * Math.sin(t * 60), 66, 18);
  /* the wall is paler on the side it faces: how much so for each face, in steps of an eighth */
  const airy = Uint8Array.from(c.mesh.faces, f => { const m = f.reduce((s, k) => v3.add(s, v3.mul(c.mesh.pts[k].fixed, .25)), [0, 0, 0]); return Math.round(8 * smooth(-.75, .75, v3.dot(v3.norm(v3.sub(m, c.axis[Math.floor(f[0] / 18)].c)), side))); });
  let from8 = null, shades = null; const shade = (col, i) => { if (from8 !== col){ from8 = col; shades = Array.from({ length: 9 }, (_, k) => R3D.cmix(col[walls[0]], col[walls[1]], k / 8)); } return shades[airy[i]]; };
  const rooms = [{ id: "capillary", meshes: [Object.assign(c.mesh, { colour: shade })], colour: colour(walls[0]), holds: p => within(c.axis, p) }];
  const path = Ride.makePath(line.slice(2, 13).map(fixed), place), from = LAG + .05, to = path.length - .75, speed = (to - from) / seconds;
  const position = t => from + speed * clamp(t, 0, seconds);
  return { rooms, portals: [], path, position, roomAt: () => "capillary", doors: [], stops: [{ id, t: first, still: first + .1 }], start: first, end: until, lag: LAG, up: [0, 1, 0], ahead: .3, place, clearance: (room, p) => rooms[0].holds(p),
    rest(){}, pose(){}, speed, R, side, busy, seconds };
}
const CAPILLARY_WAY = [[-.9, .5, 1], [-.75, .1, .62], [-.35, -.1, .3], [0, 0, 0], [.45, .16, -.5], [.62, .5, -1], [.42, .86, -1.5], [.0, 1.02, -1.95], [-.42, .86, -2.4], [-.6, .5, -2.9], [-.45, .1, -3.4], [0, -.1, -3.9], [.6, 0, -4.3], [1.2, .5, -4.4]];
/* In the wall of an air sac: one side of the wall faces the air. Oxygen comes aboard in the first third */
const lungCapillary = (more = {}) => Object.assign(capillaryTrip({ id: "lung", line: CAPILLARY_WAY, seconds: .75, busy: .25, side: [-.35, .94, 0], walls: ["tissueSide", "airSide"], ...more }), { loaded: t => smooth(0, .25, t) });
