const trip = Microbiome, ride = window.__ride = rideStage(trip, { texts: RideHost ? RideHost.texts(STOPS) : STOPS, title: document.querySelector("h1").textContent, state: trip.state, gauge: trip.gauge });
const { inside, outside } = ride; RideHost?.ready(ride, trip);
rideFull(ride);
for (const a of document.querySelectorAll(".ride-ways a")) if (a.hash === (trip.abx ? "#antibiotics" : "#healthy")) a.setAttribute("aria-current", "page");
/* the two guts are built apart */
addEventListener("hashchange", () => location.reload());
