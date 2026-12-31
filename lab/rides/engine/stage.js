/* Puts a ride on its page: the view from inside, the organ from outside, the map and the controls. The organ supplies
     colours(hex, tone)           its colours for the ride view: deep, valve, rim, strand, marker and those its rooms name
     outside(canvas, { onDraw })  the model: { node, cam, step, draw }. It calls onDraw(ctx, project) at the end of each drawing
     show(t)                      puts the recorded moment t back, for everything that is drawn
     map: { x, y, size            where the organ lies on the map, which is 100 by 100
            view, moment          the model's camera and the moment for it
            body(ctx, { hex, tone }) }  draws what is around the organ */
function stageRide(trip, organ, { texts, title, slow = 30, state, gauge = null, below = null }){
  const dark = matchMedia("(prefers-color-scheme: dark)"), css = getComputedStyle(document.documentElement), tone = k => css.getPropertyValue(k).trim(), hex = k => R3D.rgb(tone(k));
  const scenes = trip.scenes || [trip], sceneAt = trip.sceneAt || (() => 0), local = trip.local || (t => t), beatAt = trip.beatAt || (t => t);
  const show = organ.show || (() => {}); let palette = null; dark.addEventListener("change", () => palette = null);
  const colours = () => palette || (palette = organ.colours(hex, tone));
  const node = document.querySelector("#inside"), look = { yaw: 0, pitch: 0 }; let canvas = null, now = trip.start;
  for (const s of scenes){ if (s.picture){ s.view = s.picture({ canvas, colours, look, outside: () => outside }); continue; } s.view = Ride.view(node, s, { place: s.place, colour: colours, canvas, look }); canvas = s.view.canvas; }
  const inside = { node, look, draw(t){ now = t; scenes[sceneAt(t)].view.draw(local(t)); }, get eye(){ return scenes[sceneAt(now)].view.eye; }, set holes(c){ for (const s of scenes) s.view.holes = c; }, get faces(){ return Math.max(...scenes.map(s => s.view.faces)); } };

  /* the way in the model's coordinates, and places on it */
  const places = trip.places || [], mapped = scenes.filter(s => s.map ? s.map.line : s.doors.length);
  const way = () => mapped.map(s => { if (s.map) return s.map.line; s.path.read(); const line = [], end = s.mapEnd || s.path.length - .3; for (let x = 0; x <= end; x += .06) line.push(s.path.at(x)); return line; });
  const spot = t => { const s = scenes[sceneAt(t)]; if (s.map) return s.map.at(local(t)); s.path.read(); return s.path.at(s.position(local(t))); };
  /* stretches that are skipped */
  const bridges = lines => trip.links ? trip.links(lines).map(([p, q]) => Array.from({ length: 9 }, (_, i) => p.map((v, k) => lerp(v, q[k], i / 8)))) : [];

  const outside = organ.outside(document.querySelector("#outside"), { onDraw(ctx, project){
    if (outside.cam.whole){ outside.at = project; return; }
    if (!outside.cam.labels){ /* the map's own projection, taken as straight */
      const { canvas: n } = ctx, h = parseFloat(n.style.height), w = h * n.width / n.height, m = Math.min(w, h), at = p => { const q = project(p); return [X + ((q[0] - w / 2) / m + .5) * SIZE, Y + ((q[1] - h / 2) / m + .5) * SIZE]; }, o = at([0, 0, 0]), e = [0, 1, 2].map(j => at([0, 1, 2].map(i => +(i === j)))); flat = p => [0, 1].map(i => o[i] + p.reduce((s, v, j) => s + v * (e[j][i] - o[i]), 0)); return;
    }
    const ink = tone("--ink"), surface = tone("--surface"), lines = way(), stroke = (line, dash) => { ctx.beginPath(); line.map(project).forEach(q => ctx.lineTo(q[0], q[1])); ctx.setLineDash(dash); ctx.lineCap = "round"; ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]); };
    for (const b of bridges(lines)) stroke(b, [1, 7]);
    for (const { at, name } of places){
      const [x, y] = project(at); ctx.beginPath(); ctx.ellipse(x, y, 40, 30, 0, 0, 7); ctx.fillStyle = surface; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.font = "600 12px system-ui"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = ink; ctx.fillText(name, x, y - 14);
    }
    for (const line of lines) stroke(line, [2, 5]);
    const here = spot(ride.t), n = ctx.canvas, high = parseFloat(n.style.height), size = [high * n.width / n.height, high], seen = q => q.every((v, i) => v > 14 && v < size[i] - 14); let [x, y] = project(here);
    /* a place beyond the picture is shown where the way leaves it */
    if (!seen([x, y])){ let best = 1e9; const p = [x, y]; for (const l of [...bridges(lines), ...lines].map(l => l.map(project))) for (let i = 1; i < l.length; i++) for (let k = 0; k <= 20; k++){ const q = l[i].slice(0, 2).map((v, j) => lerp(l[i - 1][j], v, k / 20)), d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < best && seen(q)){ best = d; [x, y] = q; } } }
    ctx.beginPath(); ctx.arc(x, y + (places.some(p => p.at === here) ? 6 : 0), 8, 0, 7); ctx.fillStyle = marker(ride.t); ctx.fill(); ctx.strokeStyle = surface; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.stroke();
  } });
  const marker = t => R3D.rgbs(trip.sat ? trip.satCol(trip.sat(t)) : colours().marker);

  /* the map: the organ of Outside in the body around it, drawn once and see-through. Only the marker moves */
  const { x: X, y: Y, size: SIZE } = organ.map;
  let still = null, flat = null;
  function chest(w, t){
    const { node, cam } = outside, was = { ...cam }, map = document.createElement("canvas"), ctx = map.getContext("2d"), ink = tone("--ink"), k = w / 100;
    Object.assign(cam, organ.map.view, { labels: false }); show(organ.map.moment); outside.step(0, 0); outside.draw();
    map.width = map.height = w; ctx.scale(k, k); ctx.beginPath(); ctx.roundRect(0, 0, 100, 100, 9); ctx.clip();
    ctx.lineJoin = ctx.lineCap = "round"; organ.map.body(ctx, { hex, tone });
    const { width: a, height: b } = node, s = Math.min(a, b); ctx.imageSmoothingQuality = "high"; ctx.drawImage(node, (a - s) / 2, (b - s) / 2, s, s, X, Y, SIZE, SIZE);
    const lines = way(), draw = (l, dash) => { for (const [colour, wide] of [[tone("--surface"), 2.6], [ink, 1.1]]){ ctx.beginPath(); l.forEach(p => ctx.lineTo(...flat(p))); ctx.setLineDash(dash); ctx.strokeStyle = colour; ctx.lineWidth = wide; ctx.stroke(); } };
    for (const l of bridges(lines)) draw(l, [.1, 3]); for (const l of lines) draw(l, []);
    Object.assign(cam, was); show(beatAt(t)); outside.step(0, 0); outside.draw(); return map;
  }
  function drawMap(map, t){
    const w = Math.round((map.clientWidth || 180) * Math.min(2, devicePixelRatio || 1)), k = w / 100; if (map.width !== w || !still || still.col !== colours()){ map.width = map.height = w; still = chest(w, t); still.col = colours(); }
    const ctx = map.getContext("2d"), [x, y] = flat(spot(t)); ctx.setTransform(k, 0, 0, k, 0, 0); ctx.clearRect(0, 0, 100, 100); ctx.drawImage(still, 0, 0, 100, 100);
    for (const [r, colour] of [[6.6, "rgba(255,255,255,.5)"], [4.6, "#261d1b"], [3.7, "#fff"], [2.9, marker(t)]]){ ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = colour; ctx.fill(); }
  }

  const ride = rideControls(document.querySelector("#ride"), trip, { texts, title, inside, outside, slow, state, gauge, drawMap(map, t){ drawMap(map, t); if (below) below.draw(t); }, show: t => show(beatAt(t)), drawOutside(t, real){ outside.step(0, real); outside.draw(); } });
  /* the page's figure */
  if (below) document.querySelector(".ride-stage").after(below.node);
  let then = performance.now();
  if (!new URLSearchParams(location.search).has("fixed")) requestAnimationFrame(function loop(now){ const real = Math.min(.05, Math.max(0, (now - then) / 1000)); then = now; ride.frame(real); requestAnimationFrame(loop); });
  return Object.assign(ride, { scenes, inside, outside, trip });
}
