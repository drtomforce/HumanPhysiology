const trip = Insulin, ride = window.__ride = rideStage(trip, {
  texts: RideHost ? RideHost.texts(STOPS) : STOPS, title: document.querySelector("h1").textContent,
  state: trip.state, gauge: trip.gauge
});
const { inside, outside } = ride;
RideHost?.ready(ride, trip);
rideFull(ride);
const compare=document.createElement("button"), inset=document.createElement("canvas");
compare.id="compare";compare.type="button";
inset.id="surface";inset.width=400;inset.height=222;inset.setAttribute("role","img");
document.querySelector("#ride").append(inset,compare);
const ctx=inset.getContext("2d");
function surface(i,t){
  const progress=i===4?smooth(.54,.79,t):1;
  const travel=i===5?smooth(.27,.57,t):0;
  const fasting=trip.isFasting();
  ctx.clearRect(0,0,400,222);
  ctx.fillStyle="#28162bef";ctx.fillRect(0,0,400,222);
  ctx.fillStyle="#693346";ctx.fillRect(0,105,400,117);
  ctx.fillStyle="#ffc296";ctx.fillRect(0,94,400,11);
  ctx.font="600 23px system-ui";ctx.fillStyle="#fff1df";
  ctx.fillText("Insulin",18,29);ctx.fillText("Glucose",203,29);
  ctx.fillText("Muscle",18,202);ctx.fillStyle="#a9dcff";ctx.fillText("GLUT4",290,202);
  function circle(x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=c;ctx.fill();}
  ctx.strokeStyle="#c099ed";ctx.lineWidth=12;ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(41,68);ctx.lineTo(63,89);ctx.lineTo(85,68);ctx.moveTo(63,89);ctx.lineTo(63,125);ctx.stroke();
  for(let j=0;j<4;j++)circle(49+9*j,44+17*progress+5*(j%2),8,j%2?"#47ebc4":"#33a6ca");
  for(const x of [142,196,250,304,358]){
    const y=x===250?99:lerp(151,99,fasting?0:progress);
    if(y>110){ctx.strokeStyle="#e0a6ae";ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,22,0,7);ctx.stroke();}
    for(const k of [-1,1]){ctx.fillStyle="#65beee";ctx.fillRect(x+10*k-6,y-15,12,30);}
    if(x===250||!fasting)circle(x,50+travel*(x===250?110:86),8,"#ffca49");
  }
  inset.setAttribute("aria-label",fasting?"Fewer GLUT4 transporters at the muscle surface during fasting":"Insulin signalling brings GLUT4 to the muscle surface after breakfast");
}
const changed=ride.changed;
ride.changed=()=>{
  changed();
  const i=trip.sceneAt(ride.t);
  compare.hidden=ride.mode!=="ride"||ride.t===0;
  inset.hidden=compare.hidden||ride.stop<6;
  if(!inset.hidden)surface(i,trip.local(ride.t));
};
function selectState(){
  const fasting=location.hash==="#fasting";
  trip.choose(fasting);
  for(const [id,row] of Object.entries(INSULIN_CARDS))STOPS[id][1]=fasting&&row[2]||row[1];
  for(const a of document.querySelectorAll(".ride-hearts a")){
    if(a.hash===(fasting?"#fasting":"#breakfast"))a.setAttribute("aria-current","true");
    else a.removeAttribute("aria-current");
  }
  compare.textContent=fasting?"See breakfast":"See fasting";
  ride.stop=-1;ride.sync();ride.draw();
  window.dispatchEvent(new Event("resize"));
}
compare.onclick=()=>{location.hash=trip.isFasting()?"breakfast":"fasting";};
addEventListener("hashchange",selectState);
selectState();
