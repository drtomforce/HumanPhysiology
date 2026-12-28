// Both rows span the same two seconds. Only the selected row drives the
// ECG. A new recording is needed when the rate changes.
const panel=document.createElement("aside"), chart=document.createElement("canvas"), other=document.createElement("a");
panel.id="interval";chart.width=420;chart.height=144;
chart.setAttribute("role","img");
chart.setAttribute("aria-label",intervals.map((rr,i)=>(i?"Adrenaline":"Rest")+" "+Math.round(rr*1000)+" ms between beats").join(". "));
panel.append(chart,other);document.querySelector("#ride").append(panel);
const pen=chart.getContext("2d");
intervals.forEach((rr,i)=>{
  const y=30+70*i,on=i===Number(!atRest);
  pen.font="600 25px system-ui";pen.fillStyle=on?"#ffcd79":"#e6d9e3";
  pen.fillText(i?"Adrenaline":"Rest",8,y);
  pen.fillText(Math.round(rr*1000)+" ms",305,y);
  pen.fillRect(10,y+20,400,3);
  for(let t=0;t<2;t+=rr)pen.fillRect(10+200*t,y+8,7,28);
});
const target=atRest?"#surge":"#rest";
other.textContent=atRest?"Compare adrenaline":"Compare rest";
for(const a of document.querySelectorAll(".ride-hearts a"))if(a.hash!==target)a.setAttribute("aria-current","page");
const changed=ride.changed;
ride.changed=()=>{
  changed();
  const k=ride.stop,a=trip.stops[k].t,b=trip.stops[k+1]?.t??trip.end;
  other.href=target+"/"+k+"/"+clamp((ride.t-a)/(b-a)).toFixed(5);
};
addEventListener("hashchange",()=>location.reload());
const [,step,fraction]=location.hash.split("/");
if(trip.stops[+step] && Number.isFinite(+fraction)){
  const a=trip.stops[+step].t,b=trip.stops[+step+1]?.t??trip.end;
  ride.intro(false);ride.to(lerp(a,b,clamp(+fraction)));
}
ride.sync();ride.draw();
