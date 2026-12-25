/* The gut from outside: the 3D model of organs/gut.html, built once in one state. Drag or use the arrow keys to turn it. */
function gutModel(node, { onDraw }){
  const S = GutShape, { TR, FLIP } = S, tone = k => getComputedStyle(document.documentElement).getPropertyValue(k).trim(), rgb = k => R3D.rgb(tone(k)), mix = R3D.cmix;
  const cam = { yaw: 0, pitch: 4, labels: true, c: [272, 2, -4], r: 306 }, canvas = R3D.makeCanvas(node), scene = R3D.scene(cam, p => p, 1800), low = matchMedia("(max-width:700px)").matches;
  const layer = document.createElement("canvas"), surface = layer.getContext("2d"); let key = "", scale = 1;
  const thin = (list, step) => { const out = []; for (let i = 0; i < list.length - 1; i += step) out.push(list[Math.round(i)]); out.push(list.at(-1)); return out; };
  function pipe(pts, radius, sides, col, caps = true){
    const last = pts.length - 1, m = scene.tube("", [0, 0, 0], pts, 1, null, 1, sides, { caps, rf: t => radius(t * last) }); m.rings.forEach(({ c, s, e }, i) => { for (let k = 0; k < 3; k++) m.hp[3 * i + k] = c[k] + s * e[k]; }); m.sign.fill(1); m.col = col; return m;
  }
  function sheet(rows, col, centres, closed = true){
    const n = rows[0].length, wide = closed ? n : n - 1, faces = []; for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < wide; j++){ const k = (j + 1) % n; faces.push([i * n + j, i * n + k, (i + 1) * n + k, (i + 1) * n + j]); }
    const m = scene.mesh("sheet", "", rows.length * n, faces); rows.forEach((row, i) => row.forEach((p, j) => m.hp.set(p, 3 * (i * n + j)))); m.col = col;
    faces.forEach((f, i) => { const at = R3D.centroid(m.hp, f), c = centres[i / wide | 0]; m.sign[i] = R3D.v3.dot(R3D.newell(m.hp, f), R3D.v3.sub(at, c)) < 0 ? -1 : 1; }); return m;
  }
  function slab(d, col, x0, x1, z, depth, rows, sides){
    const edge = S.sample(d, 1), centres = [], rings = Array.from({ length: rows + 1 }, (_, i) => { const t = .5 - .5 * Math.cos(Math.PI * i / rows), x = lerp(x0, x1, t), ys = edge.filter(p => Math.abs(p[0] - x) < 2.5).map(p => FLIP - p[1]), top = Math.max(...ys), bottom = Math.min(...ys), r = i === 0 || i === rows ? .01 : (top - bottom) / 2; centres.push([x, (top + bottom) / 2, z(t)]);
      return Array.from({ length: sides }, (_, j) => { const a = 2 * Math.PI * j / sides; return [x, (top + bottom) / 2 + r * Math.cos(a), z(t) + Math.min(depth, r * .85) * Math.sin(a)]; }); });
    return sheet(rings, col, centres.map((c, i) => R3D.v3.mul(R3D.v3.add(c, centres[Math.min(rows, i + 1)]), .5)));
  }
  function build(){
    scene.meshes.length = 0; const wall = rgb("--wall"), muscle = rgb("--muscle"), body = rgb("--mucosa"), girth = S.girth(Recording.at("vol", 35)), rows = low ? 18 : 26, sides = low ? 10 : 14, line = (a, b) => [a, R3D.v3.mul(R3D.v3.add(a, b), .5), b];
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
  const project = p => { const q = [0, 0]; scene.xform(p, [0, 0, 0], q, 1, false); return q; };
  function draw(){
    const { ctx, w, h } = canvas, now = [w, h, node.width, cam.yaw, cam.pitch, cam.r, tone("--wall")].join();
    if (now !== key){
      if (!key.endsWith(tone("--wall"))) build(); key = now; layer.width = node.width; layer.height = node.height; surface.setTransform(ctx.getTransform()); scale = scene.begin(w, h, { c: cam.c, r: cam.r }); for (const m of scene.meshes) scene.xform(m.hp, m.cp, m.sp, m.n, false);
      scene.paint(surface, scene.faces((m, i) => m.palette ? m.palette[i] : m.col, null, "", null, surface), null, null, "");
    }
    ctx.clearRect(0, 0, w, h); ctx.drawImage(layer, 0, 0, w, h);
    if (cam.labels){ ctx.font = `600 ${Math.max(11, Math.min(14, scale * 12))}px system-ui`; ctx.textBaseline = "middle"; ctx.lineJoin = "round"; const ink = tone("--ink"), paper = tone("--surface");
      for (const [name, at, side] of NAMES){ const [x, y] = project(at), width = ctx.measureText(name).width, X = clamp(x + side * 34 * scale, 6 + (side < 0 ? width : 0), w - 6 - (side > 0 ? width : 0)); ctx.textAlign = side > 0 ? "left" : "right"; ctx.strokeStyle = ink; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(X - side * 4, y); ctx.stroke(); ctx.strokeStyle = paper; ctx.lineWidth = 4; ctx.strokeText(name, X, y); ctx.fillStyle = ink; ctx.fillText(name, X, y); } }
    onDraw(ctx, project);
  }
  const turn = (x, y) => { cam.yaw += x; cam.pitch = clamp(cam.pitch + y, -85, 85); }; let from = null;
  node.addEventListener("pointerdown", e => { from = [e.clientX, e.clientY]; node.setPointerCapture(e.pointerId); }); node.addEventListener("pointermove", e => { if (from){ turn(.45 * (e.clientX - from[0]), .45 * (e.clientY - from[1])); from = [e.clientX, e.clientY]; } }); for (const k of ["pointerup", "pointercancel"]) node.addEventListener(k, () => from = null);
  node.addEventListener("keydown", e => { const k = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, 12], ArrowDown: [0, -12] }[e.key]; if (k){ e.preventDefault(); turn(...k); } });
  build(); return { node, cam, step(){}, draw, meshes: scene.meshes, get faceCount(){ return scene.meshes.reduce((n, m) => n + m.faces.length, 0); } };
}
