const trip = RightHeart, motion = matchMedia("(prefers-reduced-motion: reduce)"), dark = matchMedia("(prefers-color-scheme: dark)");
const css = getComputedStyle(document.documentElement), hex = k => R3D.rgb(css.getPropertyValue(k).trim());
let palette = null; dark.addEventListener("change", () => palette = null);
/* tissue as a lamp shows it: pink muscle, bluish veins, pale valves, into a dark distance */
function colours(){
  if (palette) return palette;
  const mix = R3D.cmix, myo = hex("--myo"), blue = hex("--blood-co2"), peri = hex("--peri"), pale = [250, 226, 214];
  return palette = { deep: [44, 20, 34], vein: mix(mix(blue, pale, .42), myo, .18), atrium: mix(mix(myo, pale, .3), blue, .2), ventricle: mix(mix(myo, pale, .22), blue, .1), artery: mix(mix(blue, pale, .38), myo, .3),
    strand: mix(myo, pale, .2), valve: [246, 234, 211], rim: mix(myo, pale, .55), marker: hex("--cond"), peri };
}
const inside = Ride.view(document.querySelector("#inside"), trip, { place: trip.place, colour: colours });
const outside = conductionModel(document.querySelector("#outside"), { reducedMotion: true, onDraw(ctx, project){
  const line = []; for (let s = 0; s <= trip.path.length - .3; s += .06) line.push(project(trip.path.at(s)));
  ctx.beginPath(); line.forEach(q => ctx.lineTo(q[0], q[1])); ctx.setLineDash([2, 5]); ctx.lineCap = "round"; ctx.strokeStyle = css.getPropertyValue("--ink"); ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
  const [x, y] = project(trip.path.at(trip.position(ride.t)));
  ctx.beginPath(); ctx.arc(x, y, 8, 0, 7); ctx.fillStyle = R3D.rgbs(colours().marker); ctx.fill(); ctx.strokeStyle = css.getPropertyValue("--surface"); ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = css.getPropertyValue("--ink"); ctx.lineWidth = 2; ctx.stroke();
} });
outside.cam.labels = "chambers";

/* the map: the heart's outline and the way, seen from the front */
const Map2D = (() => {
  const a = -14 * Math.PI / 180, flat = p => { const w = Anatomy.h2w(p); return [w[0] * Math.cos(a) + w[2] * Math.sin(a), -w[1]]; };
  trip.rest(); trip.path.read();
  const blob = [[], [], []]; for (const q of Anatomy.shell(10, 24).rows) blob[0].push(flat(Anatomy.rest(q)));
  ["ra", "la"].forEach((id, k) => { for (let i = 0; i < 200; i++){ const y = 1 - 2 * (i + .5) / 200, r = Math.sqrt(1 - y * y), w = i * 2.4; blob[k + 1].push(flat(Anatomy.rest(Anatomy.atrialPoint(id, [Math.cos(w) * r, y, Math.sin(w) * r])))); } });
  /* outline: the points no other point lies outside of */
  const hull = pts => { pts = pts.slice().sort((p, q) => p[0] - q[0] || p[1] - q[1]); const half = list => { const h = []; for (const p of list){ while (h.length > 1 && (h.at(-1)[0] - h.at(-2)[0]) * (p[1] - h.at(-2)[1]) - (h.at(-1)[1] - h.at(-2)[1]) * (p[0] - h.at(-2)[0]) <= 0) h.pop(); h.push(p); } h.pop(); return h; }; return [...half(pts), ...half(pts.reverse())]; };
  const shapes = blob.map(hull), way = []; for (let s = 0; s <= trip.path.length - .3; s += .05) way.push(flat(trip.path.at(s)));
  const all = [...shapes.flat(), ...way], x0 = Math.min(...all.map(p => p[0])), x1 = Math.max(...all.map(p => p[0])), y0 = Math.min(...all.map(p => p[1])), y1 = Math.max(...all.map(p => p[1])), size = Math.max(x1 - x0, y1 - y0);
  return function(node, t){
    const dpr = Math.min(2, devicePixelRatio || 1), w = node.clientWidth || 150; if (node.width !== Math.round(w * dpr)) node.width = node.height = Math.round(w * dpr);
    const ctx = node.getContext("2d"), k = (w - 22) / size, at = p => [w / 2 + (p[0] - (x0 + x1) / 2) * k, w / 2 + (p[1] - (y0 + y1) / 2) * k];
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, w);
    ctx.globalAlpha = .88; ctx.fillStyle = css.getPropertyValue("--surface"); ctx.beginPath(); ctx.arc(w / 2, w / 2, w / 2 - 1, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    ctx.save(); ctx.clip(); ctx.fillStyle = R3D.rgbs(hex("--myo"), 1, .38);
    for (const s of shapes){ ctx.beginPath(); s.forEach(p => ctx.lineTo(...at(p))); ctx.closePath(); ctx.fill(); }
    ctx.beginPath(); way.forEach(p => ctx.lineTo(...at(p))); ctx.strokeStyle = css.getPropertyValue("--ink"); ctx.lineWidth = 1.6; ctx.lineJoin = ctx.lineCap = "round"; ctx.stroke(); ctx.restore();
    const s = trip.position(t), i = Math.min(way.length - 1, s / .05), p = at(way[Math.floor(i)]);
    ctx.beginPath(); ctx.arc(p[0], p[1], 5, 0, 7); ctx.fillStyle = R3D.rgbs(colours().marker); ctx.fill(); ctx.strokeStyle = css.getPropertyValue("--ink"); ctx.lineWidth = 1.6; ctx.stroke();
  };
})();

const ride = window.__ride = rideControls(document.querySelector("#ride"), trip, { texts: STOPS, title: "Through the right heart", inside, outside, slow: 30, show: Recording.show, drawMap: Map2D,
  drawOutside(t, real){ outside.step(0, real); outside.draw(); },
  state: t => { const a = Recording.avOpen(t) > .5, s = Recording.slOpen(t) > .5; return `tricuspid valve ${a ? "open" : "shut"}, pulmonary valve ${s ? "open" : "shut"}`; } });
let then = performance.now();
if (!new URLSearchParams(location.search).has("fixed")) requestAnimationFrame(function loop(now){ const real = Math.min(.05, Math.max(0, (now - then) / 1000)); then = now; ride.frame(real); requestAnimationFrame(loop); });
