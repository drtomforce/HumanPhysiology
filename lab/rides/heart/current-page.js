/* lead II with the proportions of ECG paper (25 mm/s, 10 mm/mV), drawn as far as the wave has come, on the simulation's own clock.
   The beat of the ride stands at the right, after the beats before it, which are paler */
const strip = (() => {
  const node = document.createElement("canvas"); node.className = "ride-ecg"; node.setAttribute("role", "img"); node.dataset.exportName = "ECG during the ride"; node.setAttribute("aria-label", "ECG, lead II, drawn as the wave moves, after the beats before it");
  const css = getComputedStyle(node), c = k => css.getPropertyValue(k).trim(), block = !trip.voltage, STEP = .004, mm = () => +c("--mm"), T1 = trip.clock(trip.end) + .07;
  Recording.show(trip.P.t); const zero = Heart.S.t, lead = s => Heart.ecg("II", zero + s, 0), OLD = Math.floor(4.4 / STEP), curve = Array.from({ length: OLD + Math.ceil(T1 / STEP) }, (_, i) => lead((i - OLD) * STEP));
  const START = OLD - Math.round(.03 / STEP), line = (ctx, X, MM, a, b) => { ctx.beginPath(); for (let i = a; i <= b; i++) ctx.lineTo(X((i - OLD) * STEP), 14 * MM - curve[i] * 10 * MM); };
  /* the paper and the beats before never change, so they are drawn once for each size and set of colours */
  let sheet = null, key = "";
  function paper(w, dpr, X, ink, MM){
    const H = 18 * MM, BASE = 14 * MM, now = [w, dpr, MM, ink, c("--paper"), c("--paper-line")].join(); if (key === now) return sheet; key = now;
    sheet = document.createElement("canvas"); sheet.width = node.width; sheet.height = node.height; const ctx = sheet.getContext("2d"); ctx.scale(dpr, dpr); ctx.fillStyle = c("--paper"); ctx.fillRect(0, 0, w, H); ctx.strokeStyle = c("--paper-line"); ctx.lineWidth = 1;
    for (const [step, alpha] of [[MM, .35], [5 * MM, 1]]){ ctx.globalAlpha = alpha; ctx.beginPath(); for (let x = X(0) % step; x < w; x += step){ ctx.moveTo(x, 0); ctx.lineTo(x, H); } for (let y = BASE % step; y < H; y += step){ ctx.moveTo(0, y); ctx.lineTo(w, y); } ctx.stroke(); }
    ctx.globalAlpha = .45; ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.lineJoin = "round"; line(ctx, X, MM, Math.max(0, OLD + Math.floor((T1 - w / 25 / MM) / STEP)), START); ctx.stroke(); return sheet;
  }
  function draw(t){
    const dpr = Math.min(2, devicePixelRatio || 1), w = node.clientWidth || 700, MM = mm(), H = 18 * MM, BASE = 14 * MM; if (node.width !== Math.round(w * dpr) || node.height !== H * dpr){ node.width = Math.round(w * dpr); node.height = H * dpr; }
    const ctx = node.getContext("2d"), now = trip.clock(t), ink = c("--trace"), X = s => w - (T1 - s) * 25 * MM, end = BASE - lead(now) * 10 * MM, name = (s, v, text, below) => { if (s < now) ctx.fillText(text, X(s), BASE - v * 10 * MM + (below ? 13 : -6)); };
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, node.width, node.height); ctx.drawImage(paper(w, dpr, X, ink, MM), 0, 0); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.lineJoin = "round"; line(ctx, X, MM, START, OLD + Math.floor(now / STEP)); ctx.lineTo(X(now), end); ctx.stroke();
    ctx.fillStyle = R3D.rgbs(R3D.rgb(c("--wave-v"))); ctx.beginPath(); ctx.arc(X(now), end, 4.5, 0, 7); ctx.fill();
    ctx.fillStyle = c("--muted"); ctx.font = "600 11px system-ui"; ctx.textAlign = "center"; name(.045, .14, block ? "P, blocked" : "P"); name(trip.V + .035, 1, "R"); name(trip.V + .058, -.1, "S", true); name(trip.V + trip.QT - .09, .28, "T"); ctx.textAlign = "left"; ctx.fillText("ECG, lead II", 6, H - 6);
  }
  return { node, draw, get scale(){ return { second: 25 * mm(), mV: 10 * mm() }; } };
})();
const ride = window.__ride = rideStage(trip, { texts: RideHost ? RideHost.texts(STOPS) : STOPS, title: document.querySelector("h1").textContent, state: trip.state, below: strip });
const { inside, outside } = ride; RideHost?.ready(ride, trip);
rideFull(ride);
