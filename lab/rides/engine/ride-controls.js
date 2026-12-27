/* The controls every ride shares: play, speed, scrubber with named stops, the card,
   the switch between Ride and Outside, and the map. With Reduce motion a ride is a set of still stops
   with a fade between them. */
function rideControls(host, trip, { texts, slow = 20, title, show, drawOutside, drawMap, state = () => "", gauge = null, inside, outside }){
  /* a ride of several scenes has a clock of its own */
  const clock = trip.clock || (t => t - trip.start), sceneAt = trip.sceneAt || (() => 0);
  const motion = matchMedia("(prefers-reduced-motion: reduce)"), length = trip.end - trip.start;
  const ride = { slow, t: trip.start, playing: false, speed: 1, mode: "ride", stop: -1, rate: () => ride.speed, dwell: () => 6 };
  let wait = 0;
  host.innerHTML = `
  <div class="ride-stage"><div class="ride-pictures"></div><canvas class="ride-fade" aria-hidden="true"></canvas><canvas class="ride-map" width="150" height="150" role="img"></canvas></div>
  <div class="ride-bar"><button type="button" data-do="previous" aria-label="Previous stop">◀</button><button type="button" data-do="play"></button><button type="button" data-do="next" aria-label="Next stop">▶</button>
    <div class="ride-line"><input type="range" min="0" max="1000" step="1" value="0" aria-label="Place on the ride"><div class="ride-ticks" aria-hidden="true"></div></div></div>
  <div class="ride-card"><p class="ride-where" aria-live="polite"></p>${gauge ? `<div class="ride-gauge"><span></span><div><i></i></div><b></b></div>` : ""}<p class="ride-text"></p><p class="ride-time"></p></div>
  <div class="fig-tools" data-speeds role="group" aria-label="Speed"></div>
  <ol class="ride-stops" aria-label="Stops"></ol>`;
  const $ = s => host.querySelector(s), slider = $("input"), pictures = $(".ride-pictures"), fade = $(".ride-fade"), map = $(".ride-map");
  pictures.append(inside.node, outside.node);
  const share = t => (t - trip.start) / length, page = typeof RideHost === "object" && RideHost, still = () => motion.matches || !!page?.still;
  trip.stops.forEach((s, i) => {
    const tick = document.createElement("i"); tick.style.left = share(s.t) * 100 + "%"; $(".ride-ticks").append(tick);
    const li = document.createElement("li"), b = document.createElement("button"); b.type = "button"; b.textContent = texts[s.id][0]; b.onclick = () => go(i); li.append(b); $(".ride-stops").append(li);
  });
  for (const [v, name] of [[.5, "½ speed"], [1, "Ride speed"], [2, "2× speed"]]){ const b = document.createElement("button"); b.type = "button"; b.textContent = name; b.dataset.speed = v; b.onclick = () => { ride.speed = v; sync(); }; $("[data-speeds]").append(b); }

  const stopAt = t => { let k = 0; trip.stops.forEach((s, i) => { if (s.t <= t + 1e-6) k = i; }); return k; };
  /* let the picture dissolve into the next one */
  function dissolve(){
    const from = ride.mode === "ride" ? inside.node : outside.node; fade.width = from.width; fade.height = from.height;
    fade.getContext("2d").drawImage(from, 0, 0); fade.style.height = from.style.height; fade.style.transition = "none"; fade.style.opacity = 1;
    fade.getBoundingClientRect(); fade.style.transition = "opacity .6s"; fade.style.opacity = 0;
  }
  /* a new scene fades in */
  function move(t){ if (sceneAt(t) !== sceneAt(ride.t) && !still()) dissolve(); ride.t = t; }
  function to(t){ if (t > ride.t) intro(false); move(clamp(t, trip.start, trip.end)); wait = 0; sync(); }
  /* a still stop can show a later moment than the one the ride arrives at */
  const pause = s => still() && s.still || s.t;
  function go(i){ i = clamp(i, 0, trip.stops.length - 1); if (still()) dissolve(); to(pause(trip.stops[i])); draw(); }
  /* moving on hides the introduction */
  const lead = document.querySelector("h1 + p");
  function intro(on){ if (on !== lead.hidden) return; lead.hidden = !on; sync(); }
  slider.addEventListener("input", () => {
    const t = trip.start + slider.value / 1000 * length;
    if (!still()) return to(t);
    let k = 0; trip.stops.forEach((s, i) => { if (Math.abs(s.t - t) < Math.abs(trip.stops[k].t - t)) k = i; });
    if (k !== ride.stop) go(k); else sync();
  });
  /* the arrow keys step by a tenth of a second of the ride as it is shown */
  slider.addEventListener("keydown", e => { if (still() && /Arrow|Page/.test(e.key)){ e.preventDefault(); go(ride.stop + (/Right|Up/.test(e.key) ? 1 : -1)); } });
  function toggle(){ if (!ride.playing && ride.t >= trip.end - 1e-6) move(trip.start); if (!ride.playing && still() && ride.stop === trip.stops.length - 1) go(0); ride.playing = !ride.playing; wait = 0; if (ride.playing) intro(false); sync(); }
  host.addEventListener("click", e => {
    const b = e.target.closest("[data-do]"); if (!b) return;
    ({ play: toggle, previous: () => go(stopAt(ride.t - Math.min(.03, length / 20))), next: () => go(ride.stop + 1)})[b.dataset.do]();
  });

  /* looking around: dragging turns the head the way a photo sphere does */
  const turn = (y, p) => { inside.look.yaw = clamp(inside.look.yaw + y, -110, 110); inside.look.pitch = clamp(inside.look.pitch + p, -65, 65); sync(); };
  R3D.turnable(inside.node, { turn: (dx, dy) => turn(-dx, dy), speed: .25 });
  inside.node.addEventListener("keydown", e => {
    const k = { ArrowLeft: [-15, 0], ArrowRight: [15, 0], ArrowUp: [0, 15], ArrowDown: [0, -15] }[e.key];
    if (k){ e.preventDefault(); turn(...k); } else if (e.key === " "){ e.preventDefault(); toggle(); } else if (e.key === "Home"){ e.preventDefault(); inside.look.yaw = inside.look.pitch = 0; sync(); }
  });

  function sync(){
    const k = stopAt(ride.t), stop = trip.stops[k], [name, text] = texts[stop.id];
    if (k !== ride.stop){ ride.stop = k; $(".ride-where").textContent = `${k + 1} of ${trip.stops.length} · ${name}`; $(".ride-text").textContent = text; }
    $(".ride-time").textContent = `${trip.timeText ? trip.timeText(ride.t, ride.rate()) : `${trip.about?.(ride.t) ? "about " : ""}${clock(ride.t).toFixed(trip.about?.(ride.t) ? 1 : trip.digits || 2)} s since the start · slowed ${trip.slowAt ? trip.slowAt(ride.t, ride.rate()) : Math.round(slow / ride.rate())} times`} · ${state(ride.t)}`;
    if (gauge){ const g = gauge(ride.t); $(".ride-gauge span").textContent = g.label; $(".ride-gauge b").textContent = g.text; $(".ride-gauge i").style.width = g.share * 100 + "%"; $(".ride-gauge i").style.background = g.colour; }
    slider.value = Math.round(share(ride.t) * 1000); slider.setAttribute("aria-valuetext", trip.timeText ? `${name}, ${trip.timeText(ride.t, 1)}` : `${name}, ${clock(ride.t).toFixed(trip.digits || 2)} seconds`);
    $("[data-do=play]").textContent = ride.playing ? "Pause" : ride.t >= trip.end - 1e-6 ? "Ride again" : "Play";
    $("[data-do=previous]").disabled = ride.t <= trip.start + 1e-6; $("[data-do=next]").disabled = k === trip.stops.length - 1;
    for (const b of host.querySelectorAll("[data-speed]")) b.setAttribute("aria-pressed", String(+b.dataset.speed === ride.speed));
    [...$(".ride-stops").children].forEach((li, i) => li.firstChild.setAttribute("aria-current", i === k ? "step" : "false"));
    $("[data-speeds]").hidden = still();
    inside.node.hidden = ride.mode !== "ride"; outside.node.hidden = ride.mode !== "outside";
    map.setAttribute("aria-label", `${title}: a small map of the way, now at ${name}`);
    dirty = true; ride.changed?.();
  }
  let dirty = true;
  function draw(real = 0){
    dirty = false; show(ride.t);
    if (ride.mode === "ride") inside.draw(ride.t); else drawOutside(ride.t, real);
    drawMap(map, ride.t);
  }
  const visible = () => { const r = $(".ride-stage").getBoundingClientRect(); return !document.hidden && r.width && r.bottom > 0 && r.top < innerHeight; };
  function frame(real){
    if (ride.playing){
      if (still()){ wait += real; if (wait > ride.dwell()){ if (ride.stop < trip.stops.length - 1) go(ride.stop + 1); else { ride.playing = false; sync(); } } }
      else { move(Math.min(trip.end, ride.t + real * ride.rate(real) / slow)); if (ride.t >= trip.end) ride.playing = false; sync(); }
    }
    if (visible() && (dirty || ride.mode === "outside")) draw(real);
  }
  motion.addEventListener("change", () => { if (still()) go(ride.stop); sync(); });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => dirty = true);
  new ResizeObserver(() => dirty = true).observe($(".ride-stage"));
  sync();
  return Object.assign(ride, { frame, draw, sync, intro, go, to, toggle });
}

/* how many dots a pixel gets while the ride moves: fewer when the middle one of 45 frames takes over 24 ms. If even the fewest
   bring nothing, as on a screen that shows only 30 pictures a second, all come back. Twice, a later stop tries them all again */
function rideSharpness(most = () => Math.min(2, devicePixelRatio || 1)){
  let dots = 2, limit = .024, before = 0, tries = 2, stop, skip = 4; const times = [], rest = () => { times.length = 0; skip = 4; }, set = v => { dots = v; rest(); };
  return { get dots(){ return dots; }, rest, frame(real, at){
    if (at !== stop){ stop = at; if (dots < 2 && !before && tries){ tries--; set(2); } }
    if (skip){ skip--; return; }
    times.push(real); if (times.length < 45) return; const middle = times.sort((a, b) => a - b)[22], now = Math.min(dots, most()); times.length = 0;
    if (middle <= limit) before = 0;
    else if (now > 1){ before ||= middle; set(Math.max(1, now * .75)); }
    else if (before){ if (middle > before * .9){ limit = Math.max(middle, before) * 1.3; set(2); } before = 0; }
  } };
}
