/* The smallest ride: one tube with a valve half way. Only engine/ is used. */
const STOPS = { first: ["First half", "The ride starts here."], valve: ["The valve", "It opens as the ride arrives."], second: ["Second half", "The ride ends here."] };
const Rooms = Build();
const trip = (() => {
  const { fixed, place, tube, within, colour, roomOn, reached } = Rooms, way = [[0, 0, 0], [0, .1, -1], [.5, .3, -1.9], [1.4, .3, -2.4], [2.3, 0, -2.2], [3, -.3, -1.5], [3.1, -.4, -.5]], END = .4;
  const a = tube(way.slice(0, 5), () => .3, 24), b = tube(way.slice(3), () => .3, 24), room = (id, t, c) => ({ id, meshes: [t.mesh], colour: colour(c), holds: p => within(t.axis, p) });
  const rooms = [room("one", a, "near"), room("two", b, "far")], path = Ride.makePath(way.map(fixed), place), half = path.stop[3] + .3, doors = [[half, "one", "two"]], LAG = .3;
  const open = t => smooth(.12, .2, t), position = Ride.curve([[0, LAG + .1], [.2, half - .1], [END, path.length - .45]]), at = path.at(half), on = path.at(half + .05);
  return { rooms, path, position, doors, place, start: 0, end: END, lag: LAG, up: [0, 1, 0], roomAt: roomOn(doors, "one"), rest(){}, pose(){}, clearance: (id, p) => rooms.find(r => r.id === id).holds(p), way,
    portals: [{ id: "valve", rooms: ["one", "two"], centre: fixed(at), towards: fixed(on), r: .26, valve: { kind: "sl", open } }],
    stops: [{ id: "first", t: 0 }, { id: "valve", t: .14 }, { id: "second", t: reached(position, 0, END)(half + LAG) }] };
})();
/* the tube from outside */
function tubeModel(node, { onDraw }){
  const cam = { yaw: -20, pitch: 25, labels: true }, canvas = R3D.makeCanvas(node), scene = R3D.scene(cam, p => p, 40), m = scene.tube("tube", [0, 0, 0], trip.way, 1, R3D.rgb("#c98a7c"), 5, 12);
  m.rings.forEach(({ c, e }, i) => { for (let k = 0; k < 3; k++) m.hp[3 * i + k] = c[k] + .3 * e[k]; }); m.sign.fill(1);
  return { node, cam, step(){}, draw(){
    const { ctx, w, h } = canvas; ctx.clearRect(0, 0, w, h); scene.begin(w, h, { c: [1.5, 0, -1.2], r: 2.6 }); scene.xform(m.hp, m.cp, m.sp, m.n, false);
    scene.paint(ctx, scene.faces(m => m.col, null, "", null, ctx), null, null, ""); onDraw(ctx, p => { const q = [0, 0]; scene.xform(p, [0, 0, 0], q, 1, false); return q; });
  } };
}
const ride = window.__ride = stageRide(trip, { colours: () => ({ deep: [40, 24, 34], near: [214, 160, 140], far: [160, 170, 210], valve: [246, 234, 211], rim: [220, 190, 170], strand: [200, 160, 150], marker: [242, 183, 5] }),
  outside: tubeModel, map: { x: 0, y: 0, size: 100, view: {}, moment: 0, body(){} } }, { texts: STOPS, title: "Test ride through a tube", state: t => trip.rooms[0].id && `valve ${trip.portals[0].valve.open(t) > .5 ? "open" : "shut"}` });
const { inside, outside } = ride; RideHost?.ready(ride, trip);
rideFull(ride);
