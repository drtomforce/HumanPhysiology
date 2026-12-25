/* Several scenes on one ride. parts: { trip, real: seconds since the start when the scene opens, lasts: how long it
   really takes, if that differs from the time it is shown for } */
function joinScenes(parts){
  let sum = 0; for (const p of parts){ p.from = sum; p.shown = p.trip.end - p.trip.start; sum += p.shown; p.to = sum; p.rate = (p.lasts || p.shown) / p.shown; }
  const sceneAt = t => { let i = 0; while (i < parts.length - 1 && t >= parts[i].to) i++; return i; }, local = t => { const p = parts[sceneAt(t)]; return p.trip.start + t - p.from; };
  const clock = t => { const p = parts[sceneAt(t)]; return p.real + (t - p.from) * p.rate; };
  const stops = parts.flatMap(p => p.trip.stops.map(s => ({ id: s.id, t: p.from + s.t - p.trip.start, still: s.still ? p.from + s.still - p.trip.start : 0 })));
  return { scenes: parts.map(p => p.trip), parts, start: 0, end: sum, stops, sceneAt, local, clock };
}
