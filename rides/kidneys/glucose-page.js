const trip = GlucoseRide, stopTexts = Object.fromEntries(trip.stops.map(s => [s.id, STOPS[s.id]])), ride = window.__ride = rideStage(trip, { texts: RideHost ? RideHost.texts(stopTexts) : stopTexts, title: document.querySelector("h1").textContent, state: trip.state, gauge: trip.gauge });
const { inside, outside } = ride; RideHost?.ready(ride, trip);
rideFull(ride);
