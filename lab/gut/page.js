const lapse=field("lapse","Time lapse",{0:"Fixed time",2:"2 min per second",10:"10 min per second"},"0");
if(MEALS[query.get("meal")]) experiment.primary.value=query.get("meal");
P.meal=experiment.primary.value;
recompute();
buildTract();
const gut=createTract($("canvas"));
const views=document.querySelectorAll("[data-view]");
gut.onview=sync;
function sync(){
  tFig.classList.toggle("hide-labels",!gut.cam.labels);
  tFig.classList.toggle("hide-neighbours",!gut.neighbours);
  for(const b of views) b.setAttribute("aria-pressed",b.dataset.view==="neighbours"?gut.neighbours:b.dataset.view==="ducts"?gut.ducts:(b.dataset.view==="open")===gut.open);
  for(const m of Object.values(tracers)) for(const n of m.nodes) n.style.display=gut.cam.signals?"":"none";
  tFig.classList.toggle("hide-colon",gut.ducts);
  for(const id of ["liver","gallbladder","pancreas","bileDuct","pancDuct","ampulla"]) hide(id,!gut.neighbours);
  for(const id of ["icv","caecum","appendix","colon","sigmoid","rectum","anus"]) hide(id,gut.ducts);
  hide("ulcer",!["yes","heal"].includes(Sim.U.state));
}
function hide(id,on){
  const b=$("#parts [value="+id+"]");
  if(!b) return;
  b.hidden=on;
  if(on && b.getAttribute("aria-pressed")==="true") b.click();
}
function graph(){
  const svg=$("#trace"), x=t=>40+t*.88, y=v=>132-1.14*v;
  svg.replaceChildren();
  const text=(tx,ty,s,anchor="middle")=>el("text",{x:tx,y:ty,fill:"currentColor","font-size":12,"text-anchor":anchor},svg).textContent=s;
  for(const v of [0,50,100]){ el("path",{d:`M40 ${y(v)}H462`,stroke:"var(--line-strong)"},svg); text(34,y(v)+4,v+"%","end"); }
  for(let h=0;h<=8;h+=2) text(x(60*h),150,h+" h");
  for(const t of [120,240]) el("path",{d:`M${x(t)} 18V132`,stroke:"var(--line-strong)","stroke-dasharray":"2 4"},svg);
  const curve=(R,color,dash)=>{
    let d="";
    for(let t=0;t<=480;t+=4) d+=(t?"L":"M")+x(t).toFixed(1)+" "+y(atT(R.left,t)).toFixed(1);
    el("path",{d,stroke:color,fill:"none","stroke-width":3,"stroke-dasharray":dash},svg);
  };
  if(experiment.compare) curve(Sim.H,"currentColor","5 5");
  curve(Sim.R,"var(--chyme)","none");
  if(tm>=0 && tm<=480) el("circle",{cx:x(tm),cy:y(atT(Sim.R.left,tm)),r:5,fill:"var(--accent)"},svg);
}
function report(){
  graph();
  const {R,H,D,HD}=Sim, now=k=>atT(R[k],tm), pc=v=>Math.round(v)+"%", kcal=MEALS[P.meal].kcal;
  const stats={"Stomach volume":Math.round(now("vol"))+" mL","Meal left in the stomach":pc(now("left")),
    "Left at 2 hours":pc(atT(R.left,120)),"Left at 4 hours":pc(atT(R.left,240)),
    "In the small intestine":Math.round(now("s1")+now("s2")+now("s3"))+" kcal","Absorbed":Math.round(now("absK"))+" of "+kcal+" kcal",
    "Bile and pancreatic juice":oddi()>.5?"Flowing":oddi()>.05?"Trickling":"Held back","Reached the colon":pc(now("col")),"Colon transit":Math.round(D.ctt)+" h"};
  if(experiment.compare){
    stats["Healthy stomach volume"]=Math.round(atT(H.vol,tm))+" mL";
    stats["Healthy at 2 hours"]=pc(atT(H.left,120));
    stats["Healthy at 4 hours"]=pc(atT(H.left,240));
    stats["Healthy colon transit"]=Math.round(HD.ctt)+" h";
  }
  $("output").textContent=hours(tm);
  const extra=atT(R.left,240)-atT(H.left,240);
  experiment.report(stats,P.cholera?"Cholera toxin makes the small intestine pour out water, so the bowel floods.":
    extra>10?"The stomach is emptying slowly. After 4 hours "+pc(atT(R.left,240))+" of the meal is left, against "+pc(atT(H.left,240))+" in a healthy stomach.":
    "The stomach swells with the meal, then lets it out a little at a time.");
  carry("closeup",{meal:P.meal,site:query.get("site")||"stomach"});
}
let shown=NaN, dressed="";
// New meshes only when the stomach's size, the time step or a condition changes.
function dress(){
  const vol=Math.round(atT(Sim.R.vol,tm)/12), key=solved+P.meal;
  if(vol===shown && key===dressed) return;
  if(key!==dressed) renderTractState();
  shown=vol; dressed=key;
  gut.rebuild();
}
function change(meal){
  P.meal=meal;
  solve();
  tm=+inputs.time.value;
  $("#gp").setAttribute("aria-pressed",P.icc===.35);
  if(!gut.cam.signals) moveTracers(0);
  dress();
  moveTracers(0);
  sync();
  report();
}
const flow=gut.advance;
gut.advance=dt=>{
  const speed=+lapse.value;
  if(dt && speed){
    const before=Math.floor(tm/5);
    tm=Math.min(T1,tm+dt*speed);
    if(Math.floor(tm/5)!==before || tm===T1){
      inputs.time.value=tm;
      inputs.time.sync();
      report();
    }
    if(tm===T1) lapse.value="0";
    dress();
  }
  flow(dt);
};
lapse.oninput=()=>{ if(+lapse.value && +inputs.time.value===T1){ inputs.time.value=0; inputs.time.sync(); } };
for(const b of document.querySelectorAll("[data-time]")) b.onclick=()=>{ inputs.time.value=b.dataset.time; inputs.time.sync(); experiment.refresh(); };
$("#gp").onclick=()=>{ inputs.icc.value=P.icc===.35?100:35; inputs.icc.sync(); experiment.refresh(); };
mount(gut,tFig,change,()=>animateTract());
for(const b of document.querySelectorAll("[data-layer]")) b.addEventListener("click",sync);
experiment.box.querySelector("header button").addEventListener("click",()=>{ if(gut.ducts) gut.view("ducts"); if(!gut.neighbours) gut.view("neighbours"); });
matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>{ buildTract(); gut.rebuild(); sync(); animateTract(); });
