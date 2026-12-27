const trip = Amino, ride = window.__ride = rideStage(trip, {
  texts: RideHost ? RideHost.texts(STOPS) : STOPS, title: document.querySelector("h1").textContent,
  state: trip.state, gauge: trip.gauge
});
const { inside, outside } = ride;
RideHost?.ready(ride, trip);
rideFull(ride);

// Top view of the lab liver lobule (anatomy.js and model.js). Cache the
// 24 radial plates, then track the gold marker down one sinusoid.
const inset=document.createElement("aside"), slice=document.createElement("canvas");
inset.id="lobule";slice.width=420;slice.height=296;
slice.setAttribute("role","img");slice.setAttribute("aria-label","Liver lobule. Gold follows blood from a portal triad towards the central vein, then enters a nearby liver cell.");
const ctx=slice.getContext("2d"), base=document.createElement("canvas");
base.width=slice.width;base.height=slice.height;
function lobule(c){
  c.fillStyle="#331923ec";c.fillRect(0,0,420,296);
  c.fillStyle="#fcebd4";c.font="600 23px system-ui";c.fillText("LIVER LOBULE",20,34);
  c.translate(210,167);c.scale(.65,.65);
  const sector=Math.PI/3, radius=a=>178*Math.cos(Math.PI/6)/Math.cos(a%sector-sector/2);
  function circle(x,y,r,colour){
    c.fillStyle=colour;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  }
  for(let i=0;i<24;i++){
    const a=(i+.5)*Math.PI/12, edge=radius(a)-6;
    c.save();c.rotate(a);
    for(let r=26;r<edge-4;r+=12){
      c.fillStyle=r/edge>.66?"#d28255":r/edge>.36?"#bb655a":"#994865";
      c.fillRect(r-5,-.106*r,11,.212*r);
    }
    c.restore();
  }
  for(let i=0;i<6;i++){
    const x=178*Math.cos(i*sector+Math.PI/6),y=178*Math.sin(i*sector+Math.PI/6);
    circle(x-4,y+2,10,"#6dbcf2");circle(x+9,y-7,6,"#ff6a67");circle(x+9,y+8,5,"#b5d363");
  }
  circle(0,0,17,"#9ab7eb");
  c.rotate(Math.PI/6);c.fillStyle="#ffe7bc";c.fillRect(18,-2,148,4);
}
lobule(base.getContext("2d"));
const compare=document.createElement("button"), onward=document.createElement("a");
compare.type="button";compare.id="compare";
onward.href="../kidneys/urea.html";onward.textContent="Follow urea →";
inset.append(slice,compare,onward);document.querySelector("#ride").append(inset);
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
  ctx.drawImage(base,0,0);
  const d=i===6?lerp(171,93,t/trip.scenes[6].end):93;
  const a=Math.PI/6+(i===7?.13*smooth(.1,.34,t):0);
  ctx.beginPath();ctx.arc(210+.65*d*Math.cos(a),167+.65*d*Math.sin(a),9,0,7);
  ctx.fillStyle="#ffcb34";ctx.fill();ctx.strokeStyle="white";ctx.lineWidth=3;ctx.stroke();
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
