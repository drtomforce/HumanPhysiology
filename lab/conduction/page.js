const $ = s => document.querySelector(s);
const motion = matchMedia("(prefers-reduced-motion: reduce)");
let speed = .25, paused = false, selected = null;

function chips(host, items, onPick){
  for (const [id, name] of items){
    const b = document.createElement("button");
    b.type = "button"; b.textContent = name; b.dataset.id = id; b.onclick = () => { onPick(id); sync(); };
    host.append(b);
  }
}
const model = window.__cond3d = conductionModel($("#condCanvas"), { reducedMotion: motion.matches, onSelect(id){ if (id) choose(id); sync(); } });
motion.addEventListener("change", () => { if (motion.matches) model.cam.spin = false; sync(); });
const figure = buildSection($("#conductionFig"), "conduction");

function choose(id, turn){
  selected = selected === id ? null : id;
  model.select(selected);
  if (turn && selected) model.focusPart(id);
  $("#note").textContent = selected ? PARTS[id].join(": ") : "Choose a part to find it and read about it.";
}
chips($("#rhythms"), RHYTHM_IDS.map(id => [id, RHYTHMS[id][0]]), id => { Heart.S.rhythm = id; Heart.reset(); });
chips($("#speeds"), [["1", "Normal speed"], ["0.25", "¼ speed"], ["0.1", "⅒ speed"]], id => speed = +id);
chips($("#views"), [["front", "Front"], ["left", "Left"], ["right", "Right"], ["back", "Back"], ["above", "Above"], ["below", "Below"], ["spin", "Spin"]], id => {
  if (id !== "spin") return model.view(id);
  model.cam.spin = !model.cam.spin; model.cam.ty = model.cam.yaw;
});
const LAYERS = { wall: "Near wall", vessels: "Great vessels", labels: "Labels" };
chips($("#layers"), Object.entries(LAYERS), id => model.cam[id] = !model.cam[id]);
chips($("#parts"), Object.entries(PARTS).map(([id, [name]]) => [id, name]), id => choose(id, true));
$("#pause").onclick = () => { paused = !paused; sync(); };
$("#rate").oninput = () => { input.hr = +$("#rate").value; sync(); };

function sync(){
  const press = (host, on) => { for (const b of $(host).children) b.setAttribute("aria-pressed", String(!!on(b.dataset.id))); };
  press("#rhythms", id => id === Heart.S.rhythm); press("#speeds", id => +id === speed); press("#layers", id => model.cam[id]); press("#parts", id => id === selected);
  for (const b of $("#views").children) b.dataset.id === "spin" ? b.setAttribute("aria-pressed", String(model.cam.spin)) : b.removeAttribute("aria-pressed");
  $("#pause").setAttribute("aria-pressed", String(paused)); $("#pause").textContent = paused ? "Play" : "Pause";
  $("#rhythmText").textContent = RHYTHMS[Heart.S.rhythm][1];
  $("#bpm").textContent = input.hr + "/min";
}
const STAGES = { sa: "The SA node fires", atria: "The wave crosses the atria", av: "The AV node holds the signal", bundle: "Down the bundle and its branches", ventricles: "The wave spreads through the ventricles",
  squeeze: "The ventricles squeeze", recover: "The ventricles recover", rest: "Filling, before the next spark", blocked: "The signal is blocked", chaos: "The atria quiver" };

/* ECG, lead II: the last three seconds */
const strip = R3D.makeCanvas($("#ecgCanvas"));
function fitStrip(){ const n = strip.node, dpr = window.__exportDpr || Math.min(2, devicePixelRatio || 1), w = n.clientWidth; n.style.height = "110px"; n.width = Math.round(w * dpr); n.height = 110 * dpr; strip.w = w; strip.h = 110; strip.ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
strip.node.__fit = fitStrip; new ResizeObserver(fitStrip).observe(strip.node); fitStrip();
function drawStrip(){
  const { ctx, w, h } = strip, css = getComputedStyle(document.documentElement), c = k => css.getPropertyValue(k), W = 3, t1 = Heart.S.t, t0 = t1 - W, X = t => (t - t0) / W * w, Y = v => h * .72 - v * h * .5;
  ctx.fillStyle = c("--paper"); ctx.fillRect(0, 0, w, h);
  ctx.lineWidth = 1;
  for (let t = Math.ceil(t0 / .2) * .2; t < t1; t += .2){ ctx.strokeStyle = c("--paper-line"); ctx.beginPath(); ctx.moveTo(X(t), 0); ctx.lineTo(X(t), h); ctx.stroke(); }
  for (let v = -.5; v < 1.5; v += .5){ ctx.beginPath(); ctx.moveTo(0, Y(v)); ctx.lineTo(w, Y(v)); ctx.stroke(); }
  ctx.strokeStyle = c("--trace"); ctx.lineWidth = 1.8; ctx.lineJoin = "round"; ctx.beginPath();
  for (let x = 0; x <= w; x += 1.5) ctx.lineTo(x, Y(Heart.ecg("II", t0 + x / w * W, 0)));
  ctx.stroke();
  ctx.fillStyle = c("--muted"); ctx.font = "600 11px system-ui"; ctx.textAlign = "center";
  if (Heart.S.rhythm !== "afib") for (const p of Heart.S.P) if (p.t > t0 && p.t < t1) ctx.fillText(p.cond ? "P" : "P, blocked", X(p.t + .045), Y(.14) - 8);
  ctx.textAlign = "left"; ctx.fillText("ECG, lead II", 6, 13);
}

const visible = n => { const r = n.getBoundingClientRect(); return !document.hidden && r.width && r.bottom > 0 && r.top < innerHeight; };
function frame(dt, real){
  if (dt > 0) Heart.advance(dt);
  if (visible(model.node)){ model.step(dt, real); model.draw(); }
  if (visible(strip.node)) drawStrip();
  if (visible(figure.svg)){ animateSection(figure, dt); animateConduction(figure); }
  $("#stage").textContent = STAGES[model.now.stage] || "";
}
/* start in the middle of a steady rhythm */
input.hr = 72;
for (let i = 0; i < 400; i++) Heart.advance(.02);
sync();
let then = performance.now();
if (!new URLSearchParams(location.search).has("fixed")) requestAnimationFrame(function loop(t){ const real = Math.min(.05, Math.max(0, (t - then) / 1000)); then = t; frame(paused ? 0 : real * speed, real); requestAnimationFrame(loop); });
