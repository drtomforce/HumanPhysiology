/* The gut from outside: the 3D model of organs/gut.html, built once in one state. */
function gutModel(node, { onDraw }){
  const S = GutShape, { TR, FLIP } = S; let sheet = null;
  function slab(d, col, x0, x1, z, depth, rows, sides){
    const edge = S.sample(d, 1), centres = [], rings = Array.from({ length: rows + 1 }, (_, i) => { const t = .5 - .5 * Math.cos(Math.PI * i / rows), x = lerp(x0, x1, t), ys = edge.filter(p => Math.abs(p[0] - x) < 2.5).map(p => FLIP - p[1]), top = Math.max(...ys), bottom = Math.min(...ys), r = i === 0 || i === rows ? .01 : (top - bottom) / 2; centres.push([x, (top + bottom) / 2, z(t)]);
      return Array.from({ length: sides }, (_, j) => { const a = 2 * Math.PI * j / sides; return [x, (top + bottom) / 2 + r * Math.cos(a), z(t) + Math.min(depth, r * .85) * Math.sin(a)]; }); });
    return sheet(rings, col, centres.map((c, i) => R3D.v3.mul(R3D.v3.add(c, centres[Math.min(rows, i + 1)]), .5)));
  }
  function build({ scene, low, pipe, sheet: skin, thin, rgb, mix }){
    sheet = skin; const wall = rgb("--wall"), muscle = rgb("--muscle"), body = rgb("--mucosa"), girth = S.girth(Recording.at("vol", 35)), rows = low ? 18 : 26, sides = low ? 10 : 14, line = (a, b) => [a, R3D.v3.mul(R3D.v3.add(a, b), .5), b];
    const frames = Array.from({ length: rows + 1 }, (_, i) => S.ring(i / rows)), centres = frames.map(f => S.gastric(f, girth, 0, 0)), [ex, ey, ez] = S.eso.at(-1), exit = centres.at(-1), [px, py, pz] = S.small[3];
    pipe([...thin(S.eso, low ? 8 : 5), centres[0]], () => 6.5, low ? 6 : 9, wall); pipe(line([ex - .5, ey + 6, ez], [ex + 2, ey - 6, ez]), () => 9, low ? 7 : 10, muscle);
    sheet(frames.map(f => Array.from({ length: sides }, (_, j) => S.gastric(f, girth, Math.cos(2 * Math.PI * j / sides), Math.sin(2 * Math.PI * j / sides)))), body, centres);
    pipe(line([exit[0] + 4, exit[1] + 1, exit[2]], [px - 2, py - 1, pz]), () => 10.5, low ? 7 : 11, muscle);
    const step = low ? 4.5 : 3, route = thin(S.small, step), small = pipe(route, i => i * step < S.duoEnd ? 8 : i * step < S.jejEnd ? 7 : 6.2, low ? 5 : 6, wall, false), tones = [mix(wall, rgb("--panc"), .16), wall, mix(wall, muscle, .3)], n = low ? 5 : 6; small.palette = small.faces.map((f, i) => { const k = (i / n | 0) * step; return tones[k < S.duoEnd ? 0 : k < S.jejEnd ? 1 : 2]; });
    const [colon, sig, rect] = [TR.colon, TR.sig, TR.rect].map(d => S.sample(d, 3.4)), deep = (u, v, w) => u < 1 ? -20 + 50 * smooth(.22, .42, u) * (1 - smooth(.56, .72, u)) - 14 * smooth(.62, .75, u) : v < 1 ? -34 + 32 * Math.sin(Math.PI * v) - 6 * v : -40 - 13 * Math.sin(Math.PI * w), nc = colon.length, ns = sig.length;
    const large = [...colon, ...sig, ...rect].map(([x, y], i) => [x, FLIP - y, deep(i / nc, (i - nc) / ns, (i - nc - ns) / rect.length)]), hue = rgb("--s6");
    pipe(large, i => (i < nc ? 13 : 11.5) * (.84 + .22 * Math.pow(Math.abs(Math.sin(i * .43)), .55)), low ? 7 : 9, mix(wall, hue, .24));
    const [cx, cy, cz] = large[0], caecum = scene.sphere("", [cx, cy - 18, cz], [19, 24, 18], 8, 12); caecum.col = mix(wall, hue, .2); caecum.sign.fill(1); caecum.dirs.forEach((v, i) => { for (let j = 0; j < 3; j++) caecum.hp[i * 3 + j] = caecum.c[j] + v[j]; });
    slab(TR.liver, rgb("--liver"), 58.5, 317, t => lerp(-8, 8, t), 44, low ? 10 : 14, low ? 8 : 12); slab(TR.panc, rgb("--panc"), 227, 411, t => lerp(-24, -46, t), 11, low ? 8 : 13, low ? 6 : 9);
  }
  const NAMES = [["Oesophagus", [298, 240, -30], 1], ["Stomach", [396, 130, 0], 1], ["Liver", [90, 150, 10], -1], ["Duodenum", [212, 45, -20], -1], ["Small intestine", [424, -95, 0], 1], ["Colon", [146, -10, -20], -1]];
  return stillModel(node, { onDraw, build, names: NAMES, cam: { yaw: 0, pitch: 4, c: [272, 2, -4], r: 306 } });
}
