/* An organ from outside that stands still: built once from pipes and sheets, drawn once for each view and set of colours, with
   the names of its parts at the sides. Drag or use the arrow keys to turn it.
   cam: the view, names: [text, place, side], build(tools): makes the meshes. tools: scene, low (a small screen), pipe, sheet, thin, tone, rgb, mix */
function stillModel(node, { onDraw, cam: view, names, build: make }){
  const tone = k => getComputedStyle(document.documentElement).getPropertyValue(k).trim(), rgb = k => R3D.rgb(tone(k)), mix = R3D.cmix;
  const cam = { labels: true, ...view }, canvas = R3D.makeCanvas(node), scene = R3D.scene(cam, p => p, 1800), low = matchMedia("(max-width:700px)").matches;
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
  const build = () => { scene.meshes.length = 0; make({ scene, low, pipe, sheet, thin, tone, rgb, mix }); };
  const project = p => { const q = [0, 0]; scene.xform(p, [0, 0, 0], q, 1, false); return q; };
  function draw(){
    const { ctx, w, h } = canvas, theme = tone("--surface"), now = [w, h, node.width, cam.yaw, cam.pitch, cam.r, theme].join();
    if (now !== key){
      if (!key.endsWith(theme)) build(); key = now; layer.width = node.width; layer.height = node.height; surface.setTransform(ctx.getTransform()); scale = scene.begin(w, h, { c: cam.c, r: cam.r }); for (const m of scene.meshes) scene.xform(m.hp, m.cp, m.sp, m.n, false);
      scene.paint(surface, scene.faces((m, i) => m.palette ? m.palette[i] : m.col, null, "", null, surface), null, null, "");
    }
    ctx.clearRect(0, 0, w, h); ctx.drawImage(layer, 0, 0, w, h);
    if (cam.labels){ ctx.font = `600 ${Math.max(11, Math.min(14, scale * 12))}px system-ui`; ctx.textBaseline = "middle"; ctx.lineJoin = "round"; const ink = tone("--ink"), paper = tone("--surface");
      for (const [name, at, side] of names){ const [x, y] = project(at), width = ctx.measureText(name).width, X = clamp(x + side * 34 * scale, 6 + (side < 0 ? width : 0), w - 6 - (side > 0 ? width : 0)); ctx.textAlign = side > 0 ? "left" : "right"; ctx.strokeStyle = ink; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(X - side * 4, y); ctx.stroke(); ctx.strokeStyle = paper; ctx.lineWidth = 4; ctx.strokeText(name, X, y); ctx.fillStyle = ink; ctx.fillText(name, X, y); } }
    onDraw(ctx, project);
  }
  const turn = (x, y) => { cam.yaw += x; cam.pitch = clamp(cam.pitch + y, -85, 85); }; let from = null;
  node.addEventListener("pointerdown", e => { from = [e.clientX, e.clientY]; node.setPointerCapture(e.pointerId); }); node.addEventListener("pointermove", e => { if (from){ turn(.45 * (e.clientX - from[0]), .45 * (e.clientY - from[1])); from = [e.clientX, e.clientY]; } }); for (const k of ["pointerup", "pointercancel"]) node.addEventListener(k, () => from = null);
  node.addEventListener("keydown", e => { const k = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, 12], ArrowDown: [0, -12] }[e.key]; if (k){ e.preventDefault(); turn(...k); } });
  build(); return { node, cam, step(){}, draw, meshes: scene.meshes, get faceCount(){ return scene.meshes.reduce((n, m) => n + m.faces.length, 0); } };
}
