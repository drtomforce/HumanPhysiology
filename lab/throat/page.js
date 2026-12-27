const sFig=$("#swallowFig");
buildHead(sFig,"swallow");
const throat=createThroat($("canvas"));
const field=experiment.field;
const START=-2.6, END=12.5;
const at=field("time","Moment in the swallow",[START,4,.05],matchMedia("(prefers-reduced-motion: reduce)").matches?.35:START,"s");
const age=field("age","Age",[20,95,1],DEFAULTS.age,"years");
const stroke=field("stroke","A stroke",null,false);
const thick=field("thick","Thicken drinks",null,false);
const choke=field("choke","Choking on a lump of meat",null,false);
let swT=+at.value, anT=0, shown=at.value, result, healthy;
// The page's clock: slow through the throat, faster down the food pipe.
function advance(dt){
  anT+=dt;
  swT+=dt*(swT<1.2?.3:1.4);
  if(swT>END) swT=START;
}
// The page's bread and thickened drink are still behind the tongue when the top
// valve shuts, and then jump past the larynx. Here they reach the larynx soon
// after the reflex fires and pass while the valve is open. Readings don't change.
function pose(S,t,base){
  const s=swallowFrame(S,t,base), late=S.tU0+.15;
  if(s.bolus && S.travel-S.delay>late && t>-S.delay)
    s.bolus[0]=t<late?lerp(.36,.58,(t+S.delay)/(late+S.delay)):
      t<S.tU1?lerp(.58,.8,(t-late)/(S.tU1-late)):lerp(.8,1,clamp((t-S.tU1)/1.2));
  return s;
}
function frame(){
  const breath=Math.sin(2*Math.PI*anT/(60/14));
  return pose(result,swT,{velum:0,back:0,air:breath*.5});
}
function stage(t){
  const S=result;
  if(S.choke) return "The airway is blocked";
  if(t<-S.delay-S.oral) return "Breathing";
  if(t<-S.delay) return "The tongue pushes back";
  if(S.gap>0 && t>S.tInlet && t<S.tLvc) return "At the open airway";
  if(t<S.tU0) return "The reflex is about to fire";
  if(t<S.tU1) return "The top valve is open";
  if(t<S.tLesArr) return "Down the food pipe";
  return "Breathing";
}
let words="", line;
function moment(){
  const v=Math.min(4,swT).toFixed(2), next=(Math.round(v*20)/20).toFixed(2);
  if(next!==shown){shown=at.value=next;shown=at.value;at.sync()}
  const now=stage(swT);
  if(now!==words) $("output").textContent=words=now;
  const x=Math.round(tx(swT));
  if(x!==line){line=x;$("#now").setAttribute("transform","translate("+x+" 0)")}
}
const tx=t=>150+(clamp(t,-1.5,1.5)+1.5)*105;
function timeline(){
  const svg=$("#trace");
  svg.replaceChildren();
  const S=result,H=healthy, what=$("select").value, rows=[
    [what==="solid"?"Bread in the throat":"Drink in the throat",S=>[-S.delay,S.tU1],{thick:"--drink-2",solid:"--bread"}[what]||"--drink"],
    ["Soft palate up",()=>[-.05,.65],"--velumc"],
    ["Airway shut",S=>[S.tLvc,S.tLvc+S.lvcDur],"--epic"],
    ["Breath held",S=>[S.apnoeaFrom,S.apnoeaTo],"--airc"],
    ["Top valve open",S=>[S.tU0,S.tU1],"--uesc"]];
  if(!S.choke && S.gap>0) el("rect",{id:"late",x:tx(S.tInlet),y:6,width:tx(S.tLvc)-tx(S.tInlet),height:150,fill:"var(--warn)",opacity:.22},svg);
  rows.forEach(([name,span,color],i)=>{
    const y=12+i*29;
    el("text",{x:0,y:y+13},svg).textContent=name;
    if(!S.choke){const [a,b]=span(S);el("rect",{x:tx(a),y,width:Math.max(2,tx(b)-tx(a)),height:18,rx:4,fill:"var("+color+")"},svg)}
    if(experiment.compare){const [a,b]=span(H);el("rect",{x:tx(a),y:y-2,width:Math.max(2,tx(b)-tx(a)),height:22,rx:5,fill:"none",stroke:"var(--ink)","stroke-dasharray":"4 3"},svg)}
  });
  for(const t of [-1,0,1]) el("text",{x:tx(t),y:174,"text-anchor":"middle"},svg).textContent=t+" s";
  el("path",{id:"now",d:"M0 4V158",stroke:"var(--ink)","stroke-width":2},svg);
  line=null;
}
function change(kind){
  if(at.value!==shown){swT=+at.value;shown=at.value}
  Object.assign(P,{age:+age.value,stroke:stroke.checked,thick:thick.checked,choke:choke.checked});
  result=swallow(P,kind);
  healthy=swallow(DEFAULTS,kind);
  sFig.classList.toggle("hide-labels",!throat.cam.labels);
  timeline();
  const show=S=>({"Safety (PAS, 1–8)":S.choke?"blocked":S.pas,"Reflex delay":f2(S.delay)+" s","Airway shut late by":S.choke?"–":f0(Math.max(0,S.gap)*1000)+" ms",
    "Breath held":f2(S.apnoeaTo-S.apnoeaFrom)+" s","Top valve open":f2(S.uesDur)+" s","Left in the throat":f0(S.residue*100)+"%"});
  const stats=show(result);
  if(experiment.compare) for(const [k,v] of Object.entries(show(healthy))) stats["Healthy · "+k.toLowerCase().replace("pas","PAS")]=v;
  experiment.report(stats,"0 s is when the swallow reflex fires. PAS 1 means nothing enters the airway. PAS 8 means food or drink reaches the lungs with no cough.");
  sync();
}
function sync(){
  throat.setPose(result,frame(),swT,$("select").value);
  moment();
}
const move=throat.advance;
throat.advance=dt=>{move(dt);if(dt) advance(dt);sync()};
throat.tick=throat.advance;
mount(throat,sFig,change,()=>drawHead(sFig,frame(),anT));

/* The whole throat moves in a swallow, so nothing can be kept from one frame to
   the next. It plays at 0.3 of real speed: 30 pictures a second are enough. A
   turn, a choice or a new size is drawn at once. */
let wait=0, seen="";
const step=throat.step, paint=throat.draw, focus=throat.focusPart;
let chosen="";
throat.focusPart=id=>{chosen=id;focus(id)};
throat.step=(dt,real,elapsed)=>{
  step(dt,real,elapsed);
  wait=dt?wait-real:0;
};
throat.draw=()=>{
  const {cam,node}=throat, now=[cam.yaw,cam.pitch,cam.labels,cam.signals,node.width,node.height,chosen,throat.open].join();
  if(wait>.001 && now===seen) return;
  seen=now;
  if(wait<=.001) wait=1/30;
  paint();
};

/* The camera row of the organ pages: Front, Left, Right, Back, Above, Below, Spin. */
const row=$("#home").parentElement;
function angle(title,yaw,pitch,before){
  const b=document.createElement("button");
  b.type="button"; b.textContent=title;
  b.onclick=()=>{
    $("#home").click();
    throat.cam.yaw=yaw; throat.cam.pitch=pitch; experiment.refresh();
  };
  row.insertBefore(b,before);
}
angle("Front",0,6,$("#home").nextSibling);
angle("Below",-30,-70,row.querySelector("[data-layer=spin]"));
function mark(){for(const b of document.querySelectorAll("[data-view]")) b.setAttribute("aria-pressed",(b.dataset.view==="open")===throat.open)}
for(const b of document.querySelectorAll("[data-view]")) b.addEventListener("click",mark);
function toOpen(){document.querySelector('[data-view="open"]').click()}
experiment.box.querySelector("header button").addEventListener("click",()=>{toOpen();swT=START;experiment.refresh()});
$("#again").onclick=()=>{swT=START;experiment.refresh()};
$("select").addEventListener("change",e=>{if(e.isTrusted){swT=START;experiment.refresh()}});
document.querySelector("[data-layer=labels]").addEventListener("click",()=>sFig.classList.toggle("hide-labels",!throat.cam.labels));
matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>{throat.recolour();experiment.refresh()});
mark();
