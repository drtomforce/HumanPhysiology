if(SITES[query.get("site")]) experiment.primary.value=query.get("site");
if(MEALS[query.get("meal")]) P.meal=query.get("meal");
solve();
buildWall();
const wall=createWall($("canvas"));
// Run the pacemaker for one window first, so the trace and the wall start in step.
function prime(){
  SW.buf=[]; SW.cTimes=[];
  for(let i=0;i<SITES[site].win*30;i++) stepSW(1/30);
}
function trace(){
  const svg=$("#trace"), b=SW.buf, {win}=SITES[site];
  svg.replaceChildren();
  const x=t=>42+425*(1-(SW.t-t)/win), v=u=>108-1.75*(u+70), f=k=>150-32*clamp(k);
  const text=(tx,ty,s,anchor="end")=>el("text",{x:tx,y:ty,fill:"currentColor","font-size":11,"text-anchor":anchor},svg).textContent=s;
  for(const u of [-60,-40]){ el("path",{d:`M42 ${v(u)}H467`,stroke:"var(--line-strong)"},svg); text(37,v(u)+4,u); }
  text(37,14,"mV"); text(37,150,"Force"); text(467,166,"now"); text(42,166,"−"+win+" s","start");
  el("path",{d:`M42 ${v(SW.vth)}H467`,stroke:"var(--acid)","stroke-dasharray":"5 4"},svg);
  text(463,v(SW.vth)-5,"spike threshold");
  if(!b.length) return;
  const step=Math.max(1,Math.floor(b.length/320));
  let a="", c="";
  // keep the highest value in each step, so that no spike is lost
  for(let i=0;i<b.length;i+=step){
    let top=b[i];
    for(let j=i;j<Math.min(b.length,i+step);j++) if(b[j][1]>top[1]) top=b[j];
    a+=(a?"L":"M")+x(top[0]).toFixed(1)+" "+v(top[1]).toFixed(1);
    c+=(c?"L":"M")+x(b[i][0]).toFixed(1)+" "+f(b[i][2]).toFixed(1);
  }
  el("path",{d:a,fill:"none",stroke:"var(--s4)","stroke-width":1.6},svg);
  el("path",{d:c,fill:"none",stroke:"var(--muscle)","stroke-width":2},svg);
}
function report(){
  const S=SITES[site], count=squeezes();
  $("output").textContent=hours(tm);
  const stats={"Slow waves":(site==="duodenum"?"11–12":S.f)+" per min","Squeezes":count.toFixed(1)+" per min",
    "Pacemaker cells":Math.round(100*P.icc)+"%","Drive from nerves and hormones":Math.round(100*SW.drive)+"%"};
  if(experiment.compare) stats["Healthy squeezes"]=healthy.toFixed(1)+" per min";
  experiment.report(stats,count<.5?"The slow waves go on, but they stay below the spike threshold, so the muscle hardly squeezes.":
    P.icc<.7?"With fewer pacemaker cells the slow waves are weaker and irregular, so squeezes are lost.":
    "Slow waves that cross the threshold carry spikes. More spikes make a stronger squeeze.");
  carry("index",{meal:P.meal,site});
}
let state="", healthy=0;
const squeezes=()=>SW.cTimes.filter(t=>SW.t-t<=SITES[site].win).length*60/SITES[site].win;
// The same place in a healthy gut at the same minute: run it, count, and put everything back.
function healthyRun(){
  const keep=[{...SW},{...P},{...Sim}];
  Object.assign(P,refParams()); Object.assign(Sim,{R:Sim.H,D:Sim.HD});
  prime();
  healthy=squeezes();
  Object.assign(SW,keep[0]); Object.assign(P,keep[1]); Object.assign(Sim,keep[2]);
}
function sync(){
  zFig.classList.toggle("hide-labels",!wall.cam.labels);
  for(const n of zDyn.chy) n.style.display=wall.cam.signals?"":"none";
}
function change(place){
  site=place;
  solve();
  tm=+inputs.time.value;
  const key=[site,solved,tm].join();
  if(key!==state){ state=key; healthyRun(); prime(); wall.rebuild(); }
  sync(); trace(); report();
}
let wait=0;
mount(wall,zFig,change,dt=>{
  animateWall(dt);
  wait-=dt;
  if(wait<=0){ wait=.1; trace(); }
});
const run=wall.advance;
let tick=0;
wall.advance=dt=>{ run(dt); tick+=dt; if(tick>1){ tick=0; report(); } };
for(const b of document.querySelectorAll("[data-layer]")) b.addEventListener("click",sync);
matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>{ buildWall(); wall.rebuild(); sync(); trace(); });
