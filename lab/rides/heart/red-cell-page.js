const trip = RedCell, stopAt = t => trip.stops.filter(s => s.t <= t + 1e-6).at(-1).id;
const ride = window.__ride = rideStage(trip, { texts: RideHost ? RideHost.texts(STOPS) : STOPS, title: "Ride of a red blood cell", state: t => trip.state(t, stopAt(t)),
  gauge: t => { const v = trip.sat(t); return { label: "O₂ saturation", text: Math.round(v) + "%", share: v / 100, colour: R3D.rgbs(trip.satCol(v)) }; } });
const { inside, outside } = ride; RideHost?.ready(ride, trip);
ridePhone(ride);
