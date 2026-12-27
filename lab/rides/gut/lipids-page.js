const trip = Lipids, ride = window.__ride = rideStage(trip, {
  texts: RideHost ? RideHost.texts(STOPS) : STOPS, title: document.querySelector("h1").textContent,
  state: trip.state, gauge: trip.gauge
});
const { inside, outside } = ride;
RideHost?.ready(ride, trip);
rideFull(ride);
function chooseEnding(){
  const storage = location.hash === "#storage";
  for (const a of document.querySelectorAll(".ride-hearts a")){
    if (a.hash === (storage ? "#storage" : "#muscle")) a.setAttribute("aria-current", "true");
    else a.removeAttribute("aria-current");
  }
  trip.choose(storage);
  ride.sync(); ride.draw();
}
addEventListener("hashchange", chooseEnding);
chooseEnding();
