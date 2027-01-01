const trip = Microbiome, ride = window.__ride = rideStage(trip, { texts: RideHost ? RideHost.texts(STOPS) : STOPS, title: document.querySelector("h1").textContent, state: trip.state, gauge: trip.gauge });
const { inside, outside } = ride; RideHost?.ready(ride, trip);
rideFull(ride);
