const trip = Oxygen, ride = window.__ride = rideStage(trip, { texts: RideHost ? RideHost.texts(STOPS) : STOPS, title: "Ride of an oxygen molecule", state: trip.state, gauge: trip.gauge });
const { inside, outside } = ride; RideHost?.ready(ride, trip);
rideFull(ride);
