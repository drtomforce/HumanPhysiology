/* The kidney from outside, cut open, and beside it one of its nephrons, enlarged. Drag or use the arrow keys to turn it. */
function kidneyModel(node, { onDraw }){
  const S = KidneyShape, { v3 } = R3D, big = S.big, flip = (d, step, z = 0) => samplePath(d, step).map(([x, y]) => [x, 220 - y, z]);
  function build({ scene, low, pipe, sheet, thin, rgb, mix }){
    const cortex = rgb("--cortex"), medulla = rgb("--medulla"), artery = rgb("--art"), vein = rgb("--vein"), urine = mix(rgb("--calyx"), Recording.urine, .75), n = low ? 32 : 48, sides = low ? 6 : 9, k = S.SMALL;
    /* the back half of the kidney, and the cut through its middle */
    const ring = (radial, z) => Array.from({ length: n }, (_, i) => { const [x, y] = S.edge(i * 2 * Math.PI / n, radial); return big([x, y, z]); }), bands = low ? 5 : 8, rows = Array.from({ length: bands + 1 }, (_, j) => { const a = j / bands * Math.PI / 2; return ring(Math.max(.01, Math.sin(a)), -94 * Math.cos(a)); }), middle = big([-20, 0, 0]);
    sheet(rows, cortex, rows.map(() => middle)); sheet([ring(1, 0), ring(.82, 0), ring(.01, 0)], cortex, [0, 0].map(() => big([0, 0, -90])));
    for (let i = 0; i < 8; i++){ const { base, tip, calyx } = S.pyramid(i), body = pipe([base, v3.mul(v3.add(base, tip), .5), tip].map(big), t => k * 25 * (1 - .42 * t), low ? 5 : 7, i === S.OURS ? mix(medulla, [255, 255, 255], .18) : medulla); body.sign.fill(1); pipe([tip, calyx, S.ureter[0]].map(big), () => 5.5 * k, low ? 5 : 6, urine); }
    pipe(S.ureter.map(big), t => (8 + 14 * Math.exp(-t * 1.6)) * k, sides, urine); pipe(S.artery.map(big), () => 10 * k, sides, artery); pipe(S.vein.map(big), () => 13 * k, sides, vein); pipe(S.column(8).map(big), t => (6 - .5 * t) * k, low ? 5 : 6, artery);
    /* the nephron, in the colours of what is in it, as on the page */
    const list = thin(S.points.map((_, i) => i).slice(S.seg.pct.from), low ? 5 : 3), wide = i => { const id = S.on(i).seg.id; return id === "tdl" || id === "atl" ? 4 : id === "cd" ? 8 : 6.5; }, tube = pipe(list.map(i => S.points[i].p), t => wide(list[Math.round(t)] ?? list.at(-1)), low ? 6 : 8, urine);
    const each = tube.faces.length / list.length; tube.palette = tube.faces.map((_, i) => Recording.osmColour(Recording.at(list[Math.min(list.length - 1, Math.floor(i / each))]).o));
    const knot = scene.sphere("", S.TUFT, [24, 24, 22], low ? 8 : 12, low ? 12 : 16); knot.col = artery; knot.sign.fill(1); knot.dirs.forEach((v, i) => { const w = 1 + .1 * Math.sin(v[0] * .45) * Math.sin(v[1] * .4); for (let j = 0; j < 3; j++) knot.hp[i * 3 + j] = S.TUFT[j] + v[j] * w; });
    /* Bowman's capsule, open towards the viewer */
    const cup = Array.from({ length: 7 }, (_, i) => { const a = lerp(.02, 2, i / 6); return Array.from({ length: low ? 14 : 20 }, (_, j, all) => { const w = 2 * Math.PI * j / (low ? 14 : 20); return [S.TUFT[0] + 33 * Math.sin(a) * Math.cos(w), S.TUFT[1] + 33 * Math.sin(a) * Math.sin(w), S.TUFT[2] - 33 * Math.cos(a)]; }); });
    sheet(cup, rgb("--tubule"), cup.map(() => S.TUFT));
    pipe(flip("M40 6 C70 18 104 26 128 44", 9), () => 5, sides, artery); pipe(flip("M134 40 C150 22 168 18 174 34 L174 396", 9, -4), () => 3.4, low ? 5 : 6, artery); pipe(flip("M174 396 C174 412 186 412 186 400 L186 140", 9, -4), () => 3.4, low ? 5 : 6, vein);
  }
  const names = [["Cortex", big([-70, 168, 0]), -1], ["Pyramid", big([-66, -78, 10]), -1], ["Ureter", big([152, -200, 0]), -1], ["Glomerulus", [92, 170, 8], -1], ["Proximal tubule", [186, 122, 0], 1], ["Loop of Henle", [255, -165, 0], -1], ["Collecting duct", [400, -60, 0], -1], ["Vasa recta", [180, -60, 0], -1], ["Distal tubule", [262, 184, 0], 1]];
  return stillModel(node, { onDraw, build, names, cam: { yaw: 0, pitch: 3, c: [118, 0, 0], r: 292 } });
}
