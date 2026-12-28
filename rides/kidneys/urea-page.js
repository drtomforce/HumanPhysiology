const trip = UreaRide, stopTexts = Object.fromEntries(trip.stops.map(s => [s.id, STOPS[s.id]])), ride = window.__ride = rideStage(trip, { texts: RideHost ? RideHost.texts(stopTexts) : stopTexts, title: document.querySelector("h1").textContent, state: trip.state, gauge: trip.gauge });
const { inside, outside } = ride; RideHost?.ready(ride, trip);
rideFull(ride);

/* Where the liver cell lies: urea is made mostly near the portal triads. It leaves for the sinusoid and flows towards the central vein. */
const place = Lobule("Liver lobule. Gold is made in a liver cell near a portal triad, enters the sinusoid and flows towards the central vein."), changed = ride.changed;
ride.changed = () => {
  changed();
  place.node.hidden = trip.sceneAt(ride.t) > 0 || ride.mode !== "ride" || document.documentElement.dataset.sheet === "open";
  if (!place.node.hidden) place.mark(lerp(140, 118, smooth(.26, .42, ride.t)), .13 * (1 - smooth(.2, .32, ride.t)));
};
ride.changed();
