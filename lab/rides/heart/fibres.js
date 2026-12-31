/* Inside the wiring and inside the muscle, each with its own scale: the AV node with the bundle of His, and the wall of
   the left ventricle. Fibres light up as the wave passes. lit(t, z) says how strongly, by how far along they lie. */
const Fibres = (() => {
  const { v3, fixed, place, tube, within } = Rooms, mix = R3D.cmix;
  const GOLD = [214, 160, 48], GLOW = [255, 244, 190], AFTER = [226, 120, 84], MUSCLE = [168, 74, 72];
  /* a wave that passed d seconds ago: it comes up in 3 ms and fades as in the conduction model */
  const flash = (d, tail) => d < -.003 ? 0 : d < 0 ? smooth(-.003, 0, d) : Math.max(0, 1 - d / tail);
  function halo(ctx, x, y, r, a = 1){ if (a <= 0) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,250,220,${.95 * a})`); g.addColorStop(.25, `rgba(255,226,130,${.6 * a})`); g.addColorStop(1, "rgba(255,190,70,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  const base = { portals: [], doors: [], stops: [], start: 0, up: [0, 1, 0], place, rest(){}, pose(){} };

  /* the AV node: a tangle of thin fibres. Then the bundle: straight fibres in a pale sheath, which forks */
  const NODE = 2.7, FORK = 6.2, bend = z => [.12 * Math.sin(z * .9), .1 * Math.sin(z * .7 + 1), -z];
  function node({ end, position, lit, stops, glow, sprites = () => [], map }){
    const width = z => lerp(.95, .55, smooth(NODE - .6, NODE + .5, z)), Z0 = -1.4, Z1 = FORK + .5, N = 24, nv = 14;
    const hull = tube(Array.from({ length: 12 }, (_, i) => bend(lerp(Z0, Z1, i / 11))), t => t > .985 ? .02 : width(lerp(Z0, Z1, t)) * Math.min(1, .05 + t * 12), N, nv);
    const tip = bend(FORK), fork = (id, d, r) => { const c = v3.add(tip, v3.mul(d, .2)), at = k => v3.add(c, v3.mul(d, k)), t = tube([at(-.15), at(.4), v3.add(at(1), [d[0] * .3, -.2, 0]), v3.add(at(1.7), [d[0], -.8, 0])], () => r * 1.1, 10, 12); return { id, c, d, r, ...t }; };
    const left = fork("left", v3.norm([.42, 0, -1]), .24), right = fork("right", v3.norm([-.62, -.05, -1]), .2);
    const strands = [];
    for (let i = 0; i < 96; i++){ const z = lerp(Z0 + .4, NODE + .1, mulb(i * 7 + 1)), a = 6.283 * mulb(i * 7 + 2), r = width(z) * lerp(.62, .9, mulb(i * 7 + 3)), c = bend(z), b = a + (mulb(i * 7 + 4) - .5) * 1.5, z2 = z + .5 * (mulb(i * 7 + 5) - .3), e = bend(z2), q = width(z2) * lerp(.66, .92, mulb(i * 7 + 6)); strands.push({ a: v3.add(c, [Math.cos(a) * r, Math.sin(a) * r, 0]), b: v3.add(e, [Math.cos(b) * q, Math.sin(b) * q, 0]), w: .035, plain: true, z: (z + z2) / 2 }); }
    const COUNT = 11; for (let j = 0; j < COUNT; j++) for (let i = 0; i < 7; i++){ const at = k => { const z = lerp(NODE - .2, FORK, k / 7), w = j * 6.283 / COUNT + z * .12, r = width(z) * .84; return v3.add(bend(z), [Math.cos(w) * r, Math.sin(w) * r, 0]); }; strands.push({ a: at(i), b: at(i + 1), w: .07, z: lerp(NODE - .2, FORK, (i + .5) / 7) }); }
    const run = f => Array.from({ length: 6 }, (_, j) => f.axis.slice(2, 9).map((p, i, all) => { if (!i) return null; const w = j * 6.283 / 6, off = q => v3.add(q.c, [Math.cos(w) * q.r * .75, Math.sin(w) * q.r * .75, 0]); return { a: off(all[i - 1]), b: off(p), w: .05, z: FORK + .1 * i }; }).filter(Boolean)).flat();
    const path = Ride.makePath(Array.from({ length: 16 }, (_, i) => fixed(bend(lerp(-1, FORK, i / 15)))), place), LAG = .75, at = z => path.length * (z + 1) / (FORK + 1);
    const wires = list => ({ strands: t => { const eye = path.at(position(t, at) - LAG)[2]; return list.filter(s => s.a[2] > eye - 3.4 && s.a[2] < eye + .5).map(s => { const x = lit(t, s.z); return x ? { ...s, colour: mix(GOLD, GLOW, x), glow: x } : { ...s, colour: GOLD }; }); } });
    /* the node lies in atrial muscle, the bundle in a sheath that insulates it */
    const rooms = [{ id: "node", meshes: [Object.assign(hull.mesh, { colour: (col, i) => mix(col.atrium, col.valve, smooth(NODE - .5, NODE + .4, lerp(Z0, Z1, Math.floor(i / nv) / N)) * .8) })], colour: col => col.atrium, holds: p => within(hull.axis, p), objects: [wires(strands)] },
      ...[left, right].map(f => ({ id: f.id, meshes: [f.mesh], colour: col => mix(col.leftVentricle, col.valve, .5), holds: p => within(f.axis, p), objects: [wires(run(f))] }))];
    return { ...base, rooms, portals: [left, right].map(f => ({ id: f.id, rooms: ["node", f.id], centre: fixed(f.c), towards: fixed(v3.add(f.c, f.d)), r: f.r })), path, position: t => position(t, at), roomAt: () => "node", stops, end, lag: LAG, ahead: .5, map,
      clearance: (room, p) => within(hull.axis, p), travellerSize: .3, drawTraveller: (ctx, { x, y, r, t }) => halo(ctx, x, y, r, glow(t)), sprites: t => sprites(t).map(({ z, a }) => ({ p: bend(z), room: "node", size: .55, through: true, paint: (ctx, q) => halo(ctx, q.x, q.y, q.r, a) })) };
  }

  /* the wall of the left ventricle, from its lining to the outside. The direction of the cells turns from layer to layer */
  const DEEP = 5.4, LAYERS = 15;
  function wall({ end, reached, depth, map, stops }){
    const Z0 = 1.6, hull = tube(Array.from({ length: 7 }, (_, i) => [0, 0, lerp(Z0, -DEEP - .9, i / 6)]), t => 1.5 * Math.pow(Math.max(1e-6, 1 - Math.pow(Math.abs(2 * t - 1), 10)), .5) + .001, 24, 14);
    const cells = [];
    for (let k = 0; k < LAYERS; k++){
      const d = (k + .5) / LAYERS, z = -d * DEEP, a = lerp(60, -60, d) * Math.PI / 180, u = [Math.cos(a), Math.sin(a), 0], v = [-u[1], u[0], 0];
      for (let i = 0; i < 8; i++){
        const o = (i < 4 ? -1 : 1) * (.42 + .235 * (i % 4)) + .04 * (mulb(k * 9 + i) - .5), h = Math.sqrt(1.4 * 1.4 - o * o), gap = (mulb(k * 11 + i * 3) - .5) * .9, zz = z + .1 * (mulb(k * 5 + i) - .5), at = x => [v[0] * o + u[0] * x, v[1] * o + u[1] * x, zz];
        /* two cells end to end, joined at a pale disc */
        for (const [p, q] of [[-h, gap - .015], [gap + .015, h]]) cells.push({ a: at(p), b: at(q), w: .21, d, z: zz });
        cells.push({ a: at(gap - .012), b: at(gap + .012), w: .235, d, z: zz + .001, disc: true });
      }
    }
    const LAG = .7, line = Array.from({ length: 9 }, (_, i) => fixed([0, 0, lerp(1.1, -DEEP - .1, i / 8)])), path = Ride.makePath(line, place), position = t => path.length * (1.1 + DEEP * depth(t)) / (DEEP + 1.2);
    const strands = t => { const eye = path.at(position(t) - LAG)[2]; return cells.filter(c => c.z < eye + .2 && c.z > eye - 2.6).map(c => { const d = t - reached(c.d), x = flash(d / 10, .022), on = d > 0 ? 1 : 0, body = c.disc ? [238, 196, 170] : mix(MUSCLE, AFTER, on * .8); return { ...c, colour: mix(body, GLOW, x * .85), glow: x }; }); };
    return { ...base, rooms: [{ id: "wall", meshes: [Object.assign(hull.mesh, { colour: (col, i) => mix(col.leftVentricle, col.valve, smooth(20, 23, Math.floor(i / 14)) * .7) })], colour: col => col.leftVentricle, holds: p => within(hull.axis, p), objects: [{ strands }] }],
      path, position, roomAt: () => "wall", stops, end, lag: LAG, ahead: .5, map, clearance: (room, p) => within(hull.axis, p), travellerSize: .42, drawTraveller: (ctx, { x, y, r, t }) => halo(ctx, x, y, r, 1 - smooth(end - .12, end, t)) };
  }
  return { GOLD, GLOW, AFTER, flash, halo, node, wall, NODE, FORK };
})();
