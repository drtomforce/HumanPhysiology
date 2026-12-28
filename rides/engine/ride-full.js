/* The full view: the picture fills the window, and the words and controls lie over it, see-through. A ride's page calls
   rideFull(ride) once the ride is made. The window's shape decides where they lie:
     upright  a phone or tablet held upright: a sheet at the foot
     side     a phone on its side: a column at the right
     wide     a computer: a column at the right that has everything, and the timeline along the foot of the picture
   The sheet is folded (only the stop's name and the controls), normal, or open (notes on scale, speed, stops; a wide
   window shows these all the time). Its size is the same at every stop, so buttons and picture stay put. */
function rideFull(ride){
  const root = document.documentElement;
  const host = document.querySelector("#ride"), $ = s => host.querySelector(s), { inside, outside, trip } = ride, lead = document.querySelector("h1 + p");
  const make = (tag, cls, html = "") => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; if (tag === "button") e.type = "button"; return e; };
  const cross = '<svg width="14" height="14" viewBox="0 0 10 10" aria-hidden="true"><path d="M1 1l8 8M9 1L1 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';

  const sheet = make("div", "ride-sheet"), grip = make("button", "ride-grip"), more = make("button", "ride-more", "More"), switcher = make("button", "ride-switch"), close = make("button", "ride-close", cross), badge = make("p", "ride-badge");
  const about = make("div", "ride-about"), extra = make("div", "fig-tools ride-extra"), pacing = make("button", "", "Time to read"), again = make("button", "", "About this ride"), foot = make("footer", "");
  about.append(Object.assign(document.createElement("h2"), { textContent: document.querySelector("h1").textContent }), Object.assign(document.createElement("p"), { textContent: lead.textContent }), ...document.querySelectorAll("nav.ride-hearts"), foot /* the site's version number */);
  close.setAttribute("aria-label", "Close the ride"); extra.append(pacing, again);
  const card = $(".ride-card"); card.prepend(about);
  $(".ride-bar").append(more); host.append(close, badge, switcher);
  const speeds = $("[data-speeds]"), stops = $(".ride-stops"), bar = $(".ride-bar"), strip = $(".ride-ecg"); const route = make("button", "ride-route", "<b>Stops</b><i></i>"); sheet.append(grip, card, route, stops, speeds, extra, bar); host.append(sheet); root.classList.add("ride-full");

  let state = "normal", shape = "", cover = [0, 0], drag = false, was = null; const crisp = rideSharpness();
  /* a still picture always gets every dot, and the whole heart */
  const plays = () => ride.playing && ride.mode === "ride" && !speeds.hidden, moves = () => drag || ride.mode !== "ride" || plays(), dots = () => moves() ? crisp.dots : 2;
  const full = () => [innerWidth, innerHeight];
  /* the camera looks at the free part of the picture; the heart from outside is drawn in that part only */
  function fit(){
    const [w, h] = full(), free = [w - cover[0], h - cover[1]];
    for (const [n, fw, fh] of [[inside.node, w, h], [outside.node, ...free]]){ n.dataset.fill = Math.round(fh); n.dataset.sharp = dots(); n.style.width = Math.round(fw) + "px"; n.hidden = false; n.__fit(); }
    was = moves(); for (const s of ride.scenes) if (s.view.canvas) Object.assign(s.view.canvas, { covered: cover, still: !was });
    ride.sync(); ride.draw();
  }
  function measure(){
    if (state === "open") return; /* it opens over the picture, which stays as it was */
    const text = $(".ride-text"), now = text.textContent, side = shape !== "upright";
    text.style.minHeight = "";
    if (shape !== "side" && state === "normal"){ let most = 0; for (const s of trip.stops){ text.textContent = STOPS[s.id][1]; most = Math.max(most, text.offsetHeight); } text.textContent = now; text.style.minHeight = most + "px"; }
    const box = sheet.getBoundingClientRect(), want = side ? [state === "normal" ? box.width : 0, shape === "wide" ? innerHeight - bar.getBoundingClientRect().top + 8 * !!strip : 0] : [0, Math.min(innerHeight * .6, box.height)];
    /* a strip along the foot of the picture, such as an ECG */
    host.style.setProperty("--foot", want[1] + "px"); host.style.setProperty("--strip", (strip?.offsetHeight || 0) + "px"); want[1] += strip?.offsetHeight || 0;
    if (want.some((v, i) => Math.abs(v - cover[i]) > .5) || inside.node.dataset.fill !== String(innerHeight) || inside.node.style.width !== innerWidth + "px"){ cover = want; fit(); }
  }
  function set(next){
    state = next; root.dataset.sheet = state; more.setAttribute("aria-expanded", String(state === "open")); more.textContent = state === "open" ? "Less" : "More";
    grip.textContent = state === "open" ? "Close the sheet" : `${state === "folded" ? "Show" : "Hide"} the ${shape === "wide" ? "panel" : "text"}`; if (state !== "open") sheet.scrollTop = card.scrollTop = 0; measure();
  }
  grip.onclick = () => { if (!swiped) set(state === "normal" ? "folded" : "normal"); };
  more.onclick = () => set(state === "open" ? "normal" : "open");
  again.onclick = () => { ride.intro(true); set("normal"); };
  pacing.onclick = () => { paced = !paced; ride.sync(); };
  switcher.onclick = () => { ride.mode = ride.mode === "ride" ? "outside" : "ride"; ride.sync(); ride.draw(); };
  close.onclick = () => { if (typeof RideHost === "object" && RideHost) RideHost.close(); else location.href = document.querySelector("body > a, body > nav a, .ride-links a").href; };
  /* a stop chosen from the list is a wish to see it */
  stops.addEventListener("click", () => { if (state === "open") set("normal"); });

  /* on a computer the list of stops can be hidden, and stays so on the next ride */
  function list(on){ root.dataset.stops = on ? "shown" : "hidden"; route.setAttribute("aria-expanded", String(on)); route.lastChild.textContent = on ? "Hide" : "Show"; }
  function follow(){ const b = stops.children[ride.stop], y = b.offsetTop, h = b.offsetHeight; stops.scrollTop = Math.max(Math.min(stops.scrollTop, y - h), y + 2 * h - stops.clientHeight); }
  new ResizeObserver(follow).observe(stops);
  route.onclick = () => { const on = root.dataset.stops === "hidden"; list(on); try { localStorage.setItem("hp.rideStops", on ? "shown" : "hidden"); } catch(e){} };

  /* swipe the sheet up or down. In the open sheet a finger scrolls, so only the grip swipes */
  let from = null, swiped = false; const steps = ["folded", "normal", "open"];
  sheet.addEventListener("pointerdown", e => { swiped = false; from = shape !== "wide" && !e.target.closest("input") && (state !== "open" || e.target === grip) ? e.clientY : null; });
  addEventListener("pointerup", e => { if (from === null) return; const d = e.clientY - from; from = null; if (Math.abs(d) < 36) return; swiped = true; setTimeout(() => swiped = false, 50); set(steps[Math.max(0, Math.min(2, steps.indexOf(state) - Math.sign(d)))]); });
  addEventListener("pointercancel", () => from = null);
  sheet.addEventListener("click", e => { if (swiped){ e.stopPropagation(); e.preventDefault(); } }, true);

  /* a tap on the picture pauses or plays; a drag looks around */
  let press = null;
  inside.node.addEventListener("pointerdown", e => press = [e.clientX, e.clientY, performance.now()]);
  inside.node.addEventListener("pointerup", e => { if (press && Math.hypot(e.clientX - press[0], e.clientY - press[1]) < 8 && performance.now() - press[2] < 350) { if (state === "open") set("normal"); else ride.toggle(); } press = null; });
  inside.node.addEventListener("pointermove", e => drag = e.buttons > 0); for (const e of ["pointerup", "pointercancel"]) addEventListener(e, () => drag = false);

  const frame = ride.frame;
  /* time to read: a stop that passes sooner than its text can be read (200 words a minute) goes slower. The clock says how much */
  let paced = true, pace = 1; const { rate, dwell } = ride, reading = k => 1.5 + STOPS[trip.stops[k].id][1].split(/\s+/).length / 3.3;
  ride.rate = real => {
    let want = rate(); if (paced){ const k = ride.stop, lasts = ((trip.stops[k + 1]?.t ?? trip.end) - trip.stops[k].t) * ride.slow; want = Math.min(want, lasts / reading(k) * Math.max(1, want)); }
    return real === undefined ? want : pace = paced ? pace + (want - pace) * (1 - Math.exp(-real / .25)) : want;
  };
  ride.dwell = () => paced ? Math.max(dwell(), reading(ride.stop)) : dwell();
  ride.frame = real => {
    frame(real); if (plays()) crisp.frame(real, ride.stop); else crisp.rest();
    if (moves() !== was || inside.node.dataset.sharp !== String(dots())) fit();
  };

  let last = -1;
  ride.changed = () => {
    if (ride.stop !== last){ last = ride.stop; follow(); }
    const gauge = $(".ride-gauge"), said = $(".ride-time").textContent.split(" · "), size = said.find(s => /^picture enlarged/.test(s)); badge.textContent = said.slice(0, 2).join(" · ").replace(/ since the start| after the \w+/, "") + (size ? size.replace("picture ", "\n") : "") + (gauge ? `\n${gauge.querySelector("span").textContent} ${gauge.querySelector("b").textContent}` : "");
    about.hidden = lead.hidden; card.classList.toggle("ride-start", !lead.hidden);
    switcher.textContent = ride.mode === "ride" ? "Outside" : "Ride"; switcher.setAttribute("aria-label", ride.mode === "ride" ? "See the way from outside" : "Back to the ride");
    root.dataset.view = ride.mode; pacing.setAttribute("aria-pressed", String(paced)); pacing.hidden = speeds.hidden;
  };
  function size(){
    const now = innerWidth >= 900 && innerHeight > 500 ? "wide" : innerWidth >= innerHeight ? "side" : "upright", fresh = now !== shape;
    root.dataset.shape = shape = now; if (fresh || state === "open") set("normal"); else measure();
  }
  /* a canvas is empty after it changes size */
  const seen = new ResizeObserver(() => { ride.sync(); ride.draw(); }); seen.observe(inside.node); seen.observe(outside.node);
  addEventListener("resize", size); document.fonts?.ready.then(measure);
  new MutationObserver(measure).observe(lead, { attributes: true, attributeFilter: ["hidden"] });
  let kept = ""; try { kept = localStorage.getItem("hp.rideStops"); } catch(e){}
  ride.sync(); size(); list(kept !== "hidden");
}
