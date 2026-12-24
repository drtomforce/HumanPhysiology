/* Puts a ride on its page: the view from inside, the see-through heart, the map and the controls. */
function rideStage(trip, { texts, title, slow = 30, state, gauge = null, below = null }){
  const dark = matchMedia("(prefers-color-scheme: dark)"), css = getComputedStyle(document.documentElement), hex = k => R3D.rgb(css.getPropertyValue(k).trim());
  const scenes = trip.scenes || [trip], sceneAt = trip.sceneAt || (() => 0), local = trip.local || (t => t), beatAt = trip.beatAt || (t => t);
  let palette = null; dark.addEventListener("change", () => palette = null);
  /* tissue as a lamp shows it: pink muscle, bluish veins, pale valves, into a dark distance */
  function colours(){
    if (palette) return palette;
    const mix = R3D.cmix, myo = hex("--myo"), blue = hex("--blood-co2"), red = hex("--blood-o2"), pale = [250, 226, 214];
    return palette = { deep: [44, 20, 34], vein: mix(mix(blue, pale, .42), myo, .18), atrium: mix(mix(myo, pale, .3), blue, .2), ventricle: mix(mix(myo, pale, .22), blue, .1), artery: mix(mix(blue, pale, .38), myo, .3),
      lungVein: mix(mix(red, pale, .55), myo, .2), leftAtrium: mix(mix(myo, pale, .36), red, .12), leftVentricle: mix(mix(myo, pale, .2), red, .14), aorta: mix(mix(red, pale, .5), [240, 190, 130], .25),
      airSide: [238, 222, 210], tissueSide: mix(myo, pale, .3), muscleSide: mix(myo, pale, .08), muscleLight: mix(mix(myo, pale, .3), red, .1), coronary: mix(mix(red, pale, .42), [240, 190, 130], .2), strand: mix(myo, pale, .2), valve: [246, 234, 211], rim: mix(myo, pale, .55), marker: hex("--cond") };
  }
  const node = document.querySelector("#inside"), look = { yaw: 0, pitch: 0 }; let canvas = null, now = trip.start;
  for (const s of scenes){ s.view = Ride.view(node, s, { place: s.place, colour: colours, canvas, look }); canvas = s.view.canvas; }
  const inside = { node, look, draw(t){ now = t; scenes[sceneAt(t)].view.draw(local(t)); }, get eye(){ return scenes[sceneAt(now)].view.eye; }, set holes(c){ for (const s of scenes) s.view.holes = c; }, get faces(){ return Math.max(...scenes.map(s => s.view.faces)); } };

  /* the way in heart coordinates, and where on it a moment is */
  const places = trip.places || [], mapped = scenes.filter(s => s.map ? s.map.line : s.doors.length);
  const way = () => mapped.map(s => { if (s.map) return s.map.line; s.path.read(); const line = [], end = s.mapEnd || s.path.length - .3; for (let x = 0; x <= end; x += .06) line.push(s.path.at(x)); return line; });
  const spot = t => { const s = scenes[sceneAt(t)]; if (s.map) return s.map.at(local(t)); s.path.read(); return s.path.at(s.position(local(t))); };
  /* the stretches that are skipped, such as those between heart and lung */
  const bridges = lines => trip.links ? trip.links(lines).map(([p, q]) => Array.from({ length: 9 }, (_, i) => p.map((v, k) => lerp(v, q[k], i / 8)))) : [];

  const outside = conductionModel(document.querySelector("#outside"), { reducedMotion: true, onDraw(ctx, project){
    const ink = css.getPropertyValue("--ink"), surface = css.getPropertyValue("--surface"), lines = way(), stroke = (line, dash) => { ctx.beginPath(); line.map(project).forEach(q => ctx.lineTo(q[0], q[1])); ctx.setLineDash(dash); ctx.lineCap = "round"; ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]); };
    for (const b of bridges(lines)) stroke(b, [1, 7]);
    for (const { at, name } of places){
      const [x, y] = project(at); ctx.beginPath(); ctx.ellipse(x, y, 40, 30, 0, 0, 7); ctx.fillStyle = surface; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.font = "600 12px system-ui"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = ink; ctx.fillText(name, x, y - 14);
    }
    for (const line of lines) stroke(line, [2, 5]);
    const here = spot(ride.t), [x, y] = project(here);
    ctx.beginPath(); ctx.arc(x, y + (places.some(p => p.at === here) ? 6 : 0), 8, 0, 7); ctx.fillStyle = marker(ride.t); ctx.fill(); ctx.strokeStyle = surface; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.stroke();
  } });
  outside.cam.labels = "chambers";
  const marker = t => R3D.rgbs(trip.sat ? trip.satCol(trip.sat(t)) : colours().marker);

  /* the map: the heart's outline and the way, seen from the front */
  const a = -14 * Math.PI / 180, flat = p => { const w = Anatomy.h2w(p); return [w[0] * Math.cos(a) + w[2] * Math.sin(a), -w[1]]; };
  Anatomy.setPose(1, 0, 0);
  const blob = [[], [], []]; for (const q of Anatomy.shell(10, 24).rows) blob[0].push(flat(Anatomy.rest(q)));
  ["ra", "la"].forEach((id, k) => { for (let i = 0; i < 200; i++){ const y = 1 - 2 * (i + .5) / 200, r = Math.sqrt(1 - y * y), w = i * 2.4; blob[k + 1].push(flat(Anatomy.rest(Anatomy.atrialPoint(id, [Math.cos(w) * r, y, Math.sin(w) * r])))); } });
  /* outline: the points no other point lies outside of */
  const hull = pts => { pts = pts.slice().sort((p, q) => p[0] - q[0] || p[1] - q[1]); const half = list => { const h = []; for (const p of list){ while (h.length > 1 && (h.at(-1)[0] - h.at(-2)[0]) * (p[1] - h.at(-2)[1]) - (h.at(-1)[1] - h.at(-2)[1]) * (p[0] - h.at(-2)[0]) <= 0) h.pop(); h.push(p); } h.pop(); return h; }; return [...half(pts), ...half(pts.reverse())]; };
  const shapes = blob.map(hull), resting = way(), lines = resting.map(l => l.map(flat)), links = bridges(resting).map(l => l.map(flat)), bubbles = places.map(p => flat(p.at));
  const all = [...shapes.flat(), ...lines.flat(), ...links.flat()], x0 = Math.min(...all.map(p => p[0])), x1 = Math.max(...all.map(p => p[0])), y0 = Math.min(...all.map(p => p[1])), y1 = Math.max(...all.map(p => p[1])), size = Math.max(x1 - x0, y1 - y0);
  function drawMap(map, t){
    const dpr = Math.min(2, devicePixelRatio || 1), w = map.clientWidth || 150; if (map.width !== Math.round(w * dpr)) map.width = map.height = Math.round(w * dpr);
    const ctx = map.getContext("2d"), k = (w - (places.length ? 34 : 22)) / size, at = p => [w / 2 + (p[0] - (x0 + x1) / 2) * k, w / 2 + (p[1] - (y0 + y1) / 2) * k], ink = css.getPropertyValue("--ink");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, w);
    ctx.globalAlpha = .88; ctx.fillStyle = css.getPropertyValue("--surface"); ctx.beginPath(); ctx.arc(w / 2, w / 2, w / 2 - 1, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    ctx.save(); ctx.clip(); ctx.fillStyle = R3D.rgbs(hex("--myo"), 1, .38);
    for (const s of shapes){ ctx.beginPath(); s.forEach(p => ctx.lineTo(...at(p))); ctx.closePath(); ctx.fill(); }
    ctx.lineJoin = ctx.lineCap = "round"; ctx.strokeStyle = ink; ctx.lineWidth = 1.6;
    for (const b of bubbles){ ctx.fillStyle = R3D.rgbs(hex("--blood-co2"), 1, .3); ctx.beginPath(); ctx.arc(...at(b), w * .085, 0, 7); ctx.fill(); }
    ctx.setLineDash([1, 4]); for (const l of links){ ctx.beginPath(); l.forEach(p => ctx.lineTo(...at(p))); ctx.stroke(); } ctx.setLineDash([]);
    for (const l of lines){ ctx.beginPath(); l.forEach(p => ctx.lineTo(...at(p))); ctx.stroke(); }
    ctx.restore();
    const s = scenes[sceneAt(t)], n = mapped.indexOf(s), p = at(s.map ? flat(s.map.at(local(t))) : lines[n][Math.min(lines[n].length - 1, Math.floor(s.position(local(t)) / .06))]);
    ctx.beginPath(); ctx.arc(p[0], p[1], 5, 0, 7); ctx.fillStyle = marker(t); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 1.6; ctx.stroke();
  }

  const ride = rideControls(document.querySelector("#ride"), trip, { texts, title, inside, outside, slow, state, gauge, drawMap(map, t){ drawMap(map, t); if (below) below.draw(t); }, show: t => Recording.show(beatAt(t)), drawOutside(t, real){ outside.step(0, real); outside.draw(); } });
  /* a figure of the page's own under the picture, kept to the same moment */
  if (below) document.querySelector(".ride-stage").after(below.node);
  let then = performance.now();
  if (!new URLSearchParams(location.search).has("fixed")) requestAnimationFrame(function loop(now){ const real = Math.min(.05, Math.max(0, (now - then) / 1000)); then = now; ride.frame(real); requestAnimationFrame(loop); });
  return Object.assign(ride, { scenes, inside, outside, trip });
}
