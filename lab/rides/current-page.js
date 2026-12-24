/* lead II, drawn as far as the wave has come, on the simulation's own clock */
const strip = (() => {
  const node = document.createElement("canvas"); node.className = "ride-ecg"; node.setAttribute("role", "img"); node.dataset.exportName = "ECG during the ride"; node.setAttribute("aria-label", "ECG, lead II, drawn as the wave moves");
  const css = getComputedStyle(node), c = k => css.getPropertyValue(k).trim(), T0 = -.05, block = !trip.voltage, NEAR = block ? trip.V + .12 : .32, FAR = trip.clock(trip.end) + .03, H = 92, STEP = .002, curve = []; /* the curve never changes, so each point is worked out once */
  function draw(t){
    const dpr = Math.min(2, devicePixelRatio || 1), w = node.clientWidth || 700; if (node.width !== Math.round(w * dpr) || node.height !== H * dpr){ node.width = Math.round(w * dpr); node.height = H * dpr; }
    const ctx = node.getContext("2d"), now = trip.clock(t), T1 = lerp(NEAR, FAR, smooth(0, .06, now - trip.V - .1)) /* it makes room for the T wave */, zero = Heart.S.t - now, X = s => (s - T0) / (T1 - T0) * w, Y = v => H * .74 - v * H * .52, mark = (s, name) => { if (s < now) ctx.fillText(name, X(s), 13); };
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, H); ctx.fillStyle = c("--paper"); ctx.fillRect(0, 0, w, H); ctx.strokeStyle = c("--paper-line"); ctx.lineWidth = 1; ctx.beginPath();
    for (let s = Math.ceil(T0 / .04) * .04; s < T1; s += .04){ ctx.moveTo(X(s), 0); ctx.lineTo(X(s), H); } for (let v = -.5; v < 1.5; v += .5){ ctx.moveTo(0, Y(v)); ctx.lineTo(w, Y(v)); } ctx.stroke();
    ctx.strokeStyle = c("--trace"); ctx.lineWidth = 2; ctx.lineJoin = "round"; ctx.beginPath(); for (let i = 0; T0 + i * STEP < now; i++) ctx.lineTo(X(T0 + i * STEP), Y(curve[i] ??= Heart.ecg("II", zero + T0 + i * STEP, 0))); const end = Y(Heart.ecg("II", zero + now, 0)); ctx.lineTo(X(now), end); ctx.stroke();
    ctx.fillStyle = R3D.rgbs(R3D.rgb(c("--wave-v"))); ctx.beginPath(); ctx.arc(X(now), end, 4.5, 0, 7); ctx.fill();
    ctx.fillStyle = c("--muted"); ctx.font = "600 11px system-ui"; ctx.textAlign = "center"; mark(.045, block ? "P, blocked" : "P"); mark(trip.V + .035, "R"); const top = trip.V + trip.QT - .09; if (top < now) ctx.fillText("T", X(top), Y(.28) - 8); if (trip.V + .0625 < now) ctx.fillText("S", X(trip.V + .0625), Y(-.1) + 14); ctx.textAlign = "left"; ctx.fillText("ECG, lead II", 6, H - 7);
  }
  return { node, draw };
})();
const ride = window.__ride = rideStage(trip, { texts: RideHost ? RideHost.texts(STOPS) : STOPS, title: document.querySelector("h1").textContent, state: trip.state, below: strip });
const { inside, outside } = ride; RideHost?.ready(ride, trip);
