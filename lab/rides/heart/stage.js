/* Puts a ride on its page: the view from inside, the see-through heart, the map and the controls. */
function rideStage(trip, { texts, title, slow = 30, state, gauge = null, below = null }){
  const dark = matchMedia("(prefers-color-scheme: dark)"), css = getComputedStyle(document.documentElement), tone = k => css.getPropertyValue(k).trim(), hex = k => R3D.rgb(tone(k));
  const scenes = trip.scenes || [trip], sceneAt = trip.sceneAt || (() => 0), local = trip.local || (t => t), beatAt = trip.beatAt || (t => t);
  let palette = null; dark.addEventListener("change", () => palette = null);
  /* tissue by lamplight */
  function colours(){
    if (palette) return palette;
    const mix = R3D.cmix, myo = hex("--myo"), blue = hex("--blood-co2"), red = hex("--blood-o2"), pale = [250, 226, 214];
    return palette = { deep: [44, 20, 34], vein: mix(mix(blue, pale, .42), myo, .18), atrium: mix(mix(myo, pale, .3), blue, .2), ventricle: mix(mix(myo, pale, .22), blue, .1), artery: mix(mix(blue, pale, .38), myo, .3),
      lungVein: mix(mix(red, pale, .55), myo, .2), leftAtrium: mix(mix(myo, pale, .36), red, .12), leftVentricle: mix(mix(myo, pale, .2), red, .14), aorta: mix(mix(red, pale, .5), [240, 190, 130], .25),
      airSide: [238, 222, 210], tissueSide: mix(myo, pale, .3), muscleSide: mix(myo, pale, .08), muscleLight: mix(mix(myo, pale, .3), red, .1), coronary: mix(mix(red, pale, .42), [240, 190, 130], .2), strand: mix(myo, pale, .2), valve: [246, 234, 211], rim: mix(myo, pale, .55), marker: hex("--cond") };
  }
  const node = document.querySelector("#inside"), look = { yaw: 0, pitch: 0 }; let canvas = null, now = trip.start;
  for (const s of scenes){ if (s.picture){ s.view = s.picture({ canvas, colours, look, outside: () => outside }); continue; } s.view = Ride.view(node, s, { place: s.place, colour: colours, canvas, look }); canvas = s.view.canvas; }
  const inside = { node, look, draw(t){ now = t; scenes[sceneAt(t)].view.draw(local(t)); }, get eye(){ return scenes[sceneAt(now)].view.eye; }, set holes(c){ for (const s of scenes) s.view.holes = c; }, get faces(){ return Math.max(...scenes.map(s => s.view.faces)); } };

  /* the way in heart coordinates, and places on it */
  const places = trip.places || [], mapped = scenes.filter(s => s.map ? s.map.line : s.doors.length);
  const way = () => mapped.map(s => { if (s.map) return s.map.line; s.path.read(); const line = [], end = s.mapEnd || s.path.length - .3; for (let x = 0; x <= end; x += .06) line.push(s.path.at(x)); return line; });
  const spot = t => { const s = scenes[sceneAt(t)]; if (s.map) return s.map.at(local(t)); s.path.read(); return s.path.at(s.position(local(t))); };
  /* stretches that are skipped, as between heart and lung */
  const bridges = lines => trip.links ? trip.links(lines).map(([p, q]) => Array.from({ length: 9 }, (_, i) => p.map((v, k) => lerp(v, q[k], i / 8)))) : [];

  const outside = conductionModel(document.querySelector("#outside"), { reducedMotion: true, onDraw(ctx, project){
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
    const here = spot(ride.t), [x, y] = project(here);
    ctx.beginPath(); ctx.arc(x, y + (places.some(p => p.at === here) ? 6 : 0), 8, 0, 7); ctx.fillStyle = marker(ride.t); ctx.fill(); ctx.strokeStyle = surface; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.stroke();
  } });
  Object.assign(outside.cam, { labels: "chambers", layers: true });
  const marker = t => R3D.rgbs(trip.sat ? trip.satCol(trip.sat(t)) : colours().marker);

  /* the map: Outside's heart between the lungs, drawn once and see-through. Only the marker moves */
  const CHEST = ["M37 0Q38 14 20 18Q3 22 1 42L5 100H95L99 42Q97 22 80 18Q62 14 63 0Z", "M41 20C31 15 14 38 11 80Q13 87 23 82Q33 78 42 82Q48 50 41 20ZM59 20C69 15 86 38 89 80Q87 87 77 82L66 78Q52 50 59 20Z", "M50 0V22M50 21L43 31M50 21L57 31"].map(d => new Path2D(d)), X = 22, Y = 28, SIZE = 58;
  let still = null, flat = null;
  function chest(w, t){
    const { node, cam } = outside, was = { ...cam }, map = document.createElement("canvas"), ctx = map.getContext("2d"), ink = tone("--ink"), k = w / 100;
    Object.assign(cam, { yaw: -14, pitch: 6, ty: -14, tp: 6, labels: false, bare: !trip.wiring }); Recording.show(trip.P ? trip.P.t : Recording.beats[1] - .2); outside.step(0, 0); outside.draw();
    map.width = map.height = w; ctx.scale(k, k); ctx.beginPath(); ctx.roundRect(0, 0, 100, 100, 9); ctx.clip();
    ctx.lineJoin = ctx.lineCap = "round"; ctx.lineWidth = .8; ctx.strokeStyle = R3D.rgbs(hex("--ink"), 1, .35); ctx.fillStyle = R3D.rgbs(hex("--surface-2"), 1, .22); ctx.fill(CHEST[0]); ctx.stroke(CHEST[0]);
    ctx.fillStyle = R3D.rgbs(R3D.cmix(hex("--myo"), [250, 214, 208], .55), 1, .75); ctx.fill(CHEST[1]); ctx.stroke(CHEST[1]); ctx.lineWidth = 3; ctx.stroke(CHEST[2]);
    const { width: a, height: b } = node, s = Math.min(a, b); ctx.imageSmoothingQuality = "high"; ctx.drawImage(node, (a - s) / 2, (b - s) / 2, s, s, X, Y, SIZE, SIZE);
    const lines = way(), draw = (l, dash) => { for (const [colour, wide] of [[tone("--surface"), 2.6], [ink, 1.1]]){ ctx.beginPath(); l.forEach(p => ctx.lineTo(...flat(p))); ctx.setLineDash(dash); ctx.strokeStyle = colour; ctx.lineWidth = wide; ctx.stroke(); } };
    for (const l of bridges(lines)) draw(l, [.1, 3]); for (const l of lines) draw(l, []);
    Object.assign(cam, was); Recording.show(beatAt(t)); outside.step(0, 0); outside.draw(); return map;
  }
  function drawMap(map, t){
    const w = Math.round((map.clientWidth || 180) * Math.min(2, devicePixelRatio || 1)), k = w / 100; if (map.width !== w || !still || still.col !== colours()){ map.width = map.height = w; still = chest(w, t); still.col = colours(); }
    const ctx = map.getContext("2d"), [x, y] = flat(spot(t)); ctx.setTransform(k, 0, 0, k, 0, 0); ctx.clearRect(0, 0, 100, 100); ctx.drawImage(still, 0, 0, 100, 100);
    for (const [r, colour] of [[6.6, "rgba(255,255,255,.5)"], [4.6, "#261d1b"], [3.7, "#fff"], [2.9, marker(t)]]){ ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = colour; ctx.fill(); }
  }

  const ride = rideControls(document.querySelector("#ride"), trip, { texts, title, inside, outside, slow, state, gauge, drawMap(map, t){ drawMap(map, t); if (below) below.draw(t); }, show: t => Recording.show(beatAt(t)), drawOutside(t, real){ outside.step(0, real); outside.draw(); } });
  /* the page's figure */
  if (below) document.querySelector(".ride-stage").after(below.node);
  let then = performance.now();
  if (!new URLSearchParams(location.search).has("fixed")) requestAnimationFrame(function loop(now){ const real = Math.min(.05, Math.max(0, (now - then) / 1000)); then = now; ride.frame(real); requestAnimationFrame(loop); });
  return Object.assign(ride, { scenes, inside, outside, trip });
}
