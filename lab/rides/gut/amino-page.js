const trip = Amino, ride = window.__ride = rideStage(trip, {
  texts: RideHost ? RideHost.texts(STOPS) : STOPS, title: document.querySelector("h1").textContent,
  state: trip.state, gauge: trip.gauge
});
const { inside, outside } = ride;
RideHost?.ready(ride, trip);
rideFull(ride);

// The liver lobule, with a button to the other ending where the ride ends.
const { node: inset, picture: slice, mark } = Lobule("Liver lobule. Gold follows blood from a portal triad towards the central vein, then enters a nearby liver cell.");
const compare=document.createElement("button"), onward=document.createElement("a");
compare.type="button";compare.id="compare";
onward.href="../kidneys/urea.html";onward.textContent="Follow urea →";
inset.append(compare,onward);
const changed=ride.changed;
ride.changed=()=>{
  changed();
  const i=trip.sceneAt(ride.t), t=trip.local(ride.t);
  inset.hidden=i<6 || ride.mode!=="ride" || document.documentElement.dataset.sheet==="open";
  if(inset.hidden)return;
  const final=i===7 && t>=.45;
  slice.hidden=final;compare.hidden=!final;onward.hidden=!final||!trip.urea;
  if(final){
    compare.textContent=trip.urea?"Compare protein":"Compare urea";
    return;
  }
  mark(i===6?lerp(171,93,t/trip.scenes[6].end):93, i===7?.13*smooth(.1,.34,t):0);
};
function selectEnding(){
  trip.choose(location.hash==="#urea");
  for(const a of document.querySelectorAll(".ride-hearts a")){
    if(a.hash===(trip.urea?"#urea":"#protein"))a.setAttribute("aria-current","true");
    else a.removeAttribute("aria-current");
  }
  ride.sync();ride.draw();
}
compare.onclick=()=>{
  if(ride.playing)ride.toggle();
  location.hash=trip.urea?"protein":"urea";
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)ride.to(trip.end);
  else {ride.to(trip.stops.at(-1).t);ride.toggle();}
};
addEventListener("hashchange",selectEnding);
selectEnding();
