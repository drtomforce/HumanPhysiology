const trip = Starch, ride = window.__ride = rideStage(trip, { texts: RideHost ? RideHost.texts(STOPS) : STOPS, title: "Ride of a bite of bread", state: trip.state, gauge: trip.gauge });
const { inside, outside } = ride; RideHost?.ready(ride, trip);
rideFull(ride);
