const trip = SodiumRide, stopTexts = Object.fromEntries(trip.stops.map(s => [s.id, STOPS[s.id]])), ride = window.__ride = rideStage(trip, { texts: RideHost ? RideHost.texts(stopTexts) : stopTexts, title: document.querySelector("h1").textContent, state: trip.state, gauge: trip.gauge });
const { inside, outside } = ride; RideHost?.ready(ride, trip);
rideFull(ride);
// The alternate page starts at the same membrane so the two views can be compared.
const compare=document.createElement("a");
compare.id="compare";
compare.href=trip.loop?"sodium.html#gate":"sodium-loop.html#gate";
compare.textContent=trip.loop?"See normal uptake":"See loop diuretic";
document.querySelector("#ride").append(compare);
const changed=ride.changed;
ride.changed=()=>{
  changed();
  compare.hidden=ride.t<trip.parts[3].from || ride.mode!=="ride" || document.documentElement.dataset.sheet==="open";
};
if(location.hash.endsWith("gate")){
  ride.intro(false);
  ride.to(trip.stops.find(s=>s.id===(trip.loop?"blocked":"nkcc")).still);
}
ride.sync();ride.draw();
