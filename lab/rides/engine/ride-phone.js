/* The phone view: the picture fills the screen, and the words and controls lie over it in a see-through sheet: at the
   foot of the screen, or at its right with the phone on its side. A ride's page calls ridePhone(ride) once the ride is
   made. On a larger screen this changes nothing. The sheet is folded (only the stop's name and the controls), normal, or
   open (notes on scale, speed, stops). Its normal height is the same at every stop, so buttons and picture stay put. */
function ridePhone(ride){
  const small = matchMedia("(max-width: 640px), (max-height: 500px)"), side = matchMedia("(max-height: 500px) and (min-aspect-ratio: 1/1)"), root = document.documentElement;
  const host = document.querySelector("#ride"), $ = s => host.querySelector(s), { inside, outside, trip } = ride, lead = document.querySelector("h1 + p");
  const make = (tag, cls, html = "") => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; if (tag === "button") e.type = "button"; return e; };
  const cross = '<svg width="14" height="14" viewBox="0 0 10 10" aria-hidden="true"><path d="M1 1l8 8M9 1L1 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';

  /* what only the phone view has */
  const sheet = make("div", "ride-sheet"), grip = make("button", "ride-only ride-grip"), more = make("button", "ride-only ride-more", "More"), switcher = make("button", "ride-only ride-switch"), close = make("button", "ride-only ride-close", cross), badge = make("p", "ride-only ride-badge");
  const about = make("div", "ride-only ride-about"), extra = make("div", "ride-only fig-tools ride-extra"), pacing = make("button", "", "Time to read"), again = make("button", "", "About this ride"), foot = make("footer", "ride-only");
  about.append(Object.assign(document.createElement("h2"), { textContent: document.querySelector("h1").textContent }), Object.assign(document.createElement("p"), { textContent: lead.textContent }));
  close.setAttribute("aria-label", "Close the ride"); extra.append(pacing, again);
  const card = $(".ride-card"); card.prepend(about);
  $(".ride-bar").append(more); host.append(close, badge, switcher);
  /* the controls lie in the sheet only while the phone view is on */
  const [bar, speeds, stops] = [$(".ride-bar"), $("[data-speeds]"), $(".ride-stops")];
  const wrap = yes => { if (yes){ about.append(foot /* the site's version number, which the page itself has on a larger screen */); sheet.append(grip, card, speeds, extra, stops, bar); host.append(sheet); } else { foot.remove(); sheet.remove(); host.append(bar, card, speeds, stops); } };

  let state = "normal", on = false, cover = [0, 0], sharp = 2;
  const full = () => [innerWidth, innerHeight];
  /* the camera looks at the free part of the picture; the heart from outside is drawn in that part only */
  function fit(){
    const [w, h] = full(), free = [w - cover[0], h - cover[1]];
    for (const [n, fw, fh] of [[inside.node, w, h], [outside.node, ...free]]){ n.dataset.fill = Math.round(fh); n.dataset.sharp = sharp; n.style.width = Math.round(fw) + "px"; n.__fit(); }
    for (const s of ride.scenes) if (s.view.canvas) s.view.canvas.covered = cover;
    ride.sync(); ride.draw();
  }
  function measure(){
    if (state === "open") return; /* it opens over the picture, which stays as it was */
    const text = $(".ride-text"), now = text.textContent, narrow = side.matches;
    text.style.minHeight = "";
    if (!narrow && state === "normal"){ let most = 0; for (const s of trip.stops){ text.textContent = STOPS[s.id][1]; most = Math.max(most, text.offsetHeight); } text.textContent = now; text.style.minHeight = most + "px"; }
    const box = sheet.getBoundingClientRect(), want = narrow ? [state === "normal" ? box.width : 0, 0] : [0, Math.min(innerHeight * .6, box.height)];
    if (want.some((v, i) => Math.abs(v - cover[i]) > .5) || inside.node.dataset.fill !== String(innerHeight) || inside.node.style.width !== innerWidth + "px"){ cover = want; fit(); }
  }
  function set(next){
    state = next; root.dataset.sheet = state; more.setAttribute("aria-expanded", String(state === "open")); more.textContent = state === "open" ? "Less" : "More";
    grip.setAttribute("aria-label", state === "folded" ? "Show the text" : state === "open" ? "Close the sheet" : "Hide the text"); if (state !== "open") sheet.scrollTop = card.scrollTop = 0; measure();
  }
  grip.onclick = () => { if (!swiped) set(state === "normal" ? "folded" : "normal"); };
  more.onclick = () => set(state === "open" ? "normal" : "open");
  again.onclick = () => { ride.intro(true); set("normal"); };
  pacing.onclick = () => { paced = !paced; ride.sync(); };
  switcher.onclick = () => { ride.mode = ride.mode === "ride" ? "outside" : "ride"; ride.sync(); ride.draw(); };
  close.onclick = () => { if (typeof RideHost === "object" && RideHost) RideHost.close(); else location.href = document.querySelector("body > a, body > nav a, .ride-links a").href; };
  /* a stop chosen from the list is a wish to see it */
  stops.addEventListener("click", () => { if (on && state === "open") set("normal"); });

  /* swipe the sheet up or down. In the open sheet a finger scrolls, so only the grip swipes */
  let from = null, swiped = false; const steps = ["folded", "normal", "open"];
  sheet.addEventListener("pointerdown", e => { swiped = false; from = on && !e.target.closest("input") && (state !== "open" || e.target === grip) ? e.clientY : null; });
  addEventListener("pointerup", e => { if (from === null) return; const d = e.clientY - from; from = null; if (Math.abs(d) < 36) return; swiped = true; setTimeout(() => swiped = false, 50); set(steps[Math.max(0, Math.min(2, steps.indexOf(state) - Math.sign(d)))]); });
  addEventListener("pointercancel", () => from = null);
  sheet.addEventListener("click", e => { if (swiped){ e.stopPropagation(); e.preventDefault(); } }, true);

  /* a tap on the picture pauses or plays; a drag looks around */
  let press = null;
  inside.node.addEventListener("pointerdown", e => press = on ? [e.clientX, e.clientY, performance.now()] : null);
  inside.node.addEventListener("pointerup", e => { if (press && Math.hypot(e.clientX - press[0], e.clientY - press[1]) < 8 && performance.now() - press[2] < 350) { if (state === "open") set("normal"); else ride.toggle(); } press = null; });

  /* fewer dots when the phone can't keep up: the middle one of 45 frames took longer than 24 ms */
  const frame = ride.frame, times = [];
  /* time to read: a stop that passes sooner than its text can be read (200 words a minute) goes slower. The clock says how much */
  let paced = true, pace = 1; const { rate, dwell } = ride, reading = k => 1.5 + STOPS[trip.stops[k].id][1].split(/\s+/).length / 3.3;
  ride.rate = real => {
    let want = rate(); if (on && paced){ const k = ride.stop, lasts = ((trip.stops[k + 1]?.t ?? trip.end) - trip.stops[k].t) * ride.slow; want = Math.min(want, lasts / reading(k) * Math.max(1, want)); }
    return real === undefined ? want : pace = on && paced ? pace + (want - pace) * (1 - Math.exp(-real / .25)) : want;
  };
  ride.dwell = () => on && paced ? Math.max(dwell(), reading(ride.stop)) : dwell();
  ride.frame = real => {
    frame(real); if (!on || !ride.playing || ride.mode !== "ride"){ times.length = 0; return; }
    times.push(real); if (times.length < 45) return; const middle = times.sort((a, b) => a - b)[22]; times.length = 0;
    if (middle > .024 && sharp > 1){ sharp = Math.max(1, Math.min(sharp, devicePixelRatio || 1) * .75); fit(); }
  };

  ride.changed = () => {
    if (!on) return;
    const gauge = $(".ride-gauge"), text = $(".ride-time").textContent.split(" · ", 2).join(" · ").replace(" since the start", ""); badge.textContent = text + (gauge ? `\n${gauge.querySelector("span").textContent} ${gauge.querySelector("b").textContent}` : "");
    about.hidden = lead.hidden; card.classList.toggle("ride-start", !lead.hidden);
    switcher.textContent = ride.mode === "ride" ? "" : "Ride"; switcher.setAttribute("aria-label", ride.mode === "ride" ? "See the way from outside" : "Back to the ride");
    root.dataset.view = ride.mode; pacing.setAttribute("aria-pressed", String(paced)); pacing.hidden = speeds.hidden;
  };
  function size(){
    if (on !== small.matches){
      on = small.matches; root.classList.toggle("ride-full", on); wrap(on);
      if (!on){ for (const n of [inside.node, outside.node]){ delete n.dataset.fill; delete n.dataset.sharp; n.style.width = ""; n.__fit(); } for (const s of ride.scenes) if (s.view.canvas) s.view.canvas.covered = null; cover = [0, 0]; $(".ride-text").style.minHeight = ""; ride.sync(); return; }
      ride.sync(); set("normal");
    } else if (on){ if (state === "open") set("normal"); else measure(); }
  }
  /* a canvas is empty after it changes size */
  const seen = new ResizeObserver(() => { if (on){ ride.sync(); ride.draw(); } }); seen.observe(inside.node); seen.observe(outside.node);
  addEventListener("resize", size); document.fonts?.ready.then(() => on && measure());
  if (lead) new MutationObserver(() => on && measure()).observe(lead, { attributes: true, attributeFilter: ["hidden"] });
  size();
}
