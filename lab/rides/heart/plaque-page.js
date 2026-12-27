const trip=Plaque, ride=window.__ride=rideStage(trip,{
  title:"Coronary plaque · 30 years", texts:STOPS, state:trip.state, gauge:trip.gauge
});
const {inside,outside}=ride;
RideHost?.ready(ride,trip);
rideFull(ride);

// Cross-section at the narrowest ring. The outer wall is fixed. Render
// lipid and cells underneath the cap, then overlay the acute clot.
const slice=document.createElement("canvas");
slice.id="slice"; slice.width=480; slice.height=316; slice.setAttribute("role","img");
document.querySelector("#ride").append(slice);
const ctx=slice.getContext("2d");
const circle=(x,y,r,colour)=>{
  ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fillStyle=colour; ctx.fill();
};
function section(t){
  const n=trip.growth(t), c=trip.thrombus(t), r=49, x=73, y=88;
  const centre=x-r*n, lumen=r*(1-n);
  ctx.setTransform(2,0,0,2,0,0);
  ctx.clearRect(0,0,240,158);
  ctx.fillStyle="rgba(41,17,29,.91)";ctx.fillRect(0,0,240,158);
  ctx.font="600 13px system-ui";ctx.fillStyle="#ffead5";ctx.fillText("LAD   /   CROSS-SECTION",15,21);
  circle(x,y,62,"#ad514b"); circle(x,y,58,"#e58970");
  circle(x,y,52,"#813537");circle(x,y,r,"#dd8e3f");
  for(let i=0;i<60;i++){
    const u=mulb(i*13+1)*2*Math.PI, d=Math.sqrt(mulb(i*13+3))*(r-5);
    const a=x+d*Math.cos(u), b=y+d*Math.sin(u), edge=Math.hypot(a-centre,b-y)-lumen;
    if(edge>4){
      circle(a,b,3.8,i%3?"#ffbb52":"#ffdc76");
      if(i%3===0 && t>=.8){ circle(a,b,3.8,"#ffe7ce");circle(a+1,b,1.8,"#b37756"); }
    }
  }
  circle(centre,y,lumen,"#64212c");
  if(t>=.8){
    for(let i=0;i<5;i++){
      const a=i*.27-.54,rad=Math.min(4.4,40*n);
      const x0=x+(r-rad-1)*Math.cos(a), y0=y+(r-rad-1)*Math.sin(a);
      circle(x0,y0,rad,"#fff2d6");circle(x0+.7,y0,rad*.48,"#c28446");
    }
  }
  const cap=smooth(1.05,1.95,t);
  if(cap>0){
    ctx.strokeStyle="#fff0d6";ctx.lineWidth=3.2*cap;ctx.beginPath();
    ctx.arc(centre,y,lumen+1.6,-2.36,-.46*c);
    ctx.stroke();ctx.beginPath();ctx.arc(centre,y,lumen+1.6,.46*c,2.36);ctx.stroke();
  }
  if(c>0){
    circle(centre,y,lumen,"#8c2435");
    circle(centre,y,lumen*(1-c),"#64212c");
    ctx.strokeStyle="#8c2435";ctx.lineWidth=5*c;ctx.beginPath();
    ctx.moveTo(centre+lumen-2,y);ctx.lineTo(centre+lumen+6,y-2);ctx.stroke();
  }
  if(t>0 && t<.8){
    for(let i=0;i<9;i++){
      const a=i*.19-.8;
      if(t>.12+i*.055)circle(x+50*Math.cos(a),y+50*Math.sin(a),1.9,"#ffe090");
    }
  }
  const labels=[["#e58970","Wall"],["#64212c","Lumen"],["#ffc254",t<.8?"LDL":"Plaque"],
    [c?"#d74959":"#fff0d6",c?"Clot":"Cap"]];
  labels.forEach(([col,label],i)=>{
    if((i===2 && t<.12)||(i===3 && !cap))return;
    const h=51+i*25;
    circle(151,h,5.5,"#fbd8b5");circle(151,h,4.6,col);
    ctx.fillStyle="#fff4e8";ctx.font="500 15px system-ui";ctx.fillText(label,164,h+5);
  });
  slice.setAttribute("aria-label","LAD cross-section, year "+Math.floor(trip.years(t)+1e-6)+". "+trip.gauge(t).text);
}
const compare=document.createElement("button");
compare.type="button";compare.id="compare"; document.querySelector("#ride").append(compare);
compare.style.cssText="position:absolute;left:16px;bottom:calc(var(--foot) + 10px);border-radius:24px;padding:8px 13px;color:var(--ink);background:var(--surface);font-size:.87rem";
const changed=ride.changed;
ride.changed=()=>{
  changed();
  section(ride.t);
  compare.hidden=ride.t<3.31 || ride.mode!=="ride" || document.documentElement.dataset.sheet==="open";
  slice.style.transform=compare.hidden?"":"translateY(-42px)";
  compare.textContent=trip.rupture?"Compare intact cap":"Compare rupture";
};
function selectEnding(){
  trip.choose(location.hash==="#rupture");
  for(const a of document.querySelectorAll(".ride-hearts a")){
    if(a.hash===(trip.rupture?"#rupture":"#intact"))a.setAttribute("aria-current","true");
    else a.removeAttribute("aria-current");
  }
  ride.sync();ride.draw();
}
compare.onclick=()=>{
  if(ride.playing) ride.toggle();
  location.hash=trip.rupture?"intact":"rupture";
  if(!matchMedia("(prefers-reduced-motion: reduce)").matches){ride.to(3.32);ride.toggle();}
};
addEventListener("hashchange",selectEnding);
selectEnding();
