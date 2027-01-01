"use strict";
(()=>{
const $=id=>document.getElementById(id);
function icon(id){return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use href="#icon-${id}"/></svg>`;}
for(const el of document.querySelectorAll("[data-icon]")) el.insertAdjacentHTML("afterbegin",icon(el.dataset.icon));
const reduce=matchMedia("(prefers-reduced-motion: reduce)");
const state={phase:"rest",paused:reduce.matches,speed:1};
const sim=coronarySimulation(state), H=sim.heart,S=H.S;
const m=createCoronaryModel($("corCanvas"),sim,inspect);
const camera=m.cam,ecg=$("ecg12"),plot=ecg.getContext("2d");
let redraw=true,visible=true,ecgVisible=true;
const cap=s=>s[0].toUpperCase()+s.slice(1);
for(const [id,name] of Object.entries(sim.OCCL_LABEL)) $("stenWhere").add(new Option(cap(name),id));
$("stenWhere").value="ladProx";
const descriptions={
  lm:"Divides into the LAD and circumflex.",
  ladProx:"Follows the anterior groove between the ventricles.",
  ladMid:"Gives off diagonal branches and septal perforators.",
  ladDist:"Continues down to the apex.",
  d1:"Runs towards the anterolateral wall of the left ventricle.",
  lcx:"Follows the groove between the left atrium and ventricle.",
  om:"Descends along the lateral wall of the left ventricle.",
  rcaProx:"Runs in the groove between the right atrium and ventricle.",
  rcaDist:"Continues around the inferior surface.",
  pda:"Runs towards the apex in the posterior interventricular groove.",
  pl:"Supplies the posterolateral wall.",
  av:"Turns inwards at the crux towards the AV node.",
  sa:"Runs towards the sinus node at the top of the right atrium.",
  ri:"A third branch between the LAD and circumflex.",
  conus:"Turns towards the right ventricular outflow tract."
};
function inspect(v){
  $("branch").value=v?.id||"";
  $("layer").value=camera.tree;
  const parent=v?.parent?.name || (v?.id==="lm"?"the left aortic sinus":"the right aortic sinus");
  const id=v?.id, text=v && (
    id==="lm" && $("ramus").checked?"Divides into the LAD, ramus intermedius and circumflex.":
    /^p?s\d/.test(id)?"Enters the interventricular septum.":
    /^d\d/.test(id)?descriptions.d1:
    id.startsWith("om")?descriptions.om:
    id.startsWith("la") && !id.startsWith("lad")?"Runs over the left atrium.":
    id.startsWith("ra")?"Runs over the right atrium.":
    id.startsWith("rv")?"Spreads over the right ventricular wall.":
    id.startsWith("am")?"Follows the acute margin of the right ventricle.":
    id==="pdL"?"Turns onto the inferior left ventricular wall.":
    id==="pdR"?"Turns onto the inferior right ventricular wall.":
    id==="conus2"?descriptions.conus:descriptions[id]||descriptions[v.seg]);
  if($("branch").options.length) $("branch").options[0].textContent=camera.tree==="all"?"All branches":cap(camera.tree)+" tree";
  $("info").textContent=v?("From "+parent+". "+text):"Select a vessel or label to trace its course and see where it starts.";
  if(v && !S.occl && sim.OCCL_LABEL[v.id]) $("stenWhere").value=v.id;
  redraw=true;
}
function branches(){
  const select=$("branch");
  select.replaceChildren(new Option("All branches",""));
  for(const side of ["left","right"]){
    const group=document.createElement("optgroup");
    group.label=cap(side)+" coronary tree";
    for(const v of m.vessels) if(v.side===side) group.append(new Option(v.name,v.id));
    select.append(group);
  }
  inspect(m.vessels.find(v=>v.id===m.selected));
}
function anatomy(){
  S.dom=$("dom").value;
  m.variants($("ramus").checked,$("sa").checked);
  branches();redraw=true;
}
function lesion(){
  const pct=+$("stenIn").value;
  S.occl=pct?$("stenWhere").value:null;
  S.sten=pct||100;
  m.syncOccl();
  $("stenIn").style.setProperty("--p",pct+"%");
  $("percent").textContent=pct+"%";
  for(const b of document.querySelectorAll("[data-pct]")) b.setAttribute("aria-pressed",+b.dataset.pct===pct);
  $("status").textContent=pct===100?"Blocked · No forward flow past the ring.":pct?"The ring marks the narrowed segment.":"";
  if(pct && !m.vessels.some(v=>v.id===S.occl && (camera.tree==="all"||v.side===camera.tree))){
    camera.tree="all";$("layer").value="all";$("branch").options[0].textContent="All branches";
  }
  redraw=true;
}
function play(on){
  state.paused=!on;
  $("animate").innerHTML=icon(on?"pause":"play");
  $("animate").setAttribute("aria-label",on?"Pause animation":"Play animation");
  redraw=true;
}
function expand(on){
  $("viewer").classList.toggle("big",on);
  $("expand").innerHTML=icon(on?"shrink":"expand");
  $("expand").title=on?"Restore viewer":"Expand viewer";
  $("expand").setAttribute("aria-label",$("expand").title);
  redraw=true;
}
function showECG(on){
  ecg.hidden=!on;
  $("ecgToggle").textContent=on?"Hide ECG":"Show ECG";
  $("ecgToggle").setAttribute("aria-expanded",on);
  redraw=true;
}
function spin(on){
  camera.spin=on&&!reduce.matches;
  $("spin").disabled=reduce.matches;
  $("spin").setAttribute("aria-pressed",camera.spin);
  if(camera.spin)$("view").value="custom";
}
$("spin").onclick=()=>spin(!camera.spin);
$("guide").onclick=()=>$("help").showModal();
$("expand").onclick=()=>expand(!$("viewer").classList.contains("big"));
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("help").open) expand(false);});
$("animate").onclick=()=>play(state.paused);
$("speed").onchange=e=>state.speed=+e.target.value;
$("view").onchange=e=>m.view(e.target.value);
$("layer").onchange=e=>{
  camera.tree=e.target.value;
  m.focusPart("");
};
$("home").onclick=()=>m.view("front");
$("in").onclick=()=>m.zoom(1.2);
$("out").onclick=()=>m.zoom(1/1.2);
for(const [id,key] of [["labels","labels"],["dots","flow"]]) $(id).onclick=()=>{
  camera[key]=!camera[key];
  $(id).setAttribute("aria-pressed",camera[key]);
  redraw=true;
};
$("branch").onchange=e=>m.focusPart(e.target.value);
$("dom").onchange=$("ramus").onchange=$("sa").onchange=anatomy;
$("stenIn").oninput=lesion;
$("stenWhere").onchange=()=>{lesion();m.focusPart($("stenWhere").value);};
for(const b of document.querySelectorAll("[data-pct]")) b.onclick=()=>{$("stenIn").value=b.dataset.pct;lesion();};
$("rhythm").onchange=e=>{S.rhythm=e.target.value;H.reset();redraw=true;};
$("activity").onchange=e=>state.phase=e.target.value;
$("ecgToggle").onclick=()=>showECG(ecg.hidden);
reduce.addEventListener("change",()=>{spin(false);if(reduce.matches) play(false);});
$("reset").onclick=()=>location.replace("index.html");
const query=new URLSearchParams(location.search);
for(const id of ["dom","rhythm","activity","view","layer"]){
  const el=$(id);
  if([...el.options].some(o=>!o.disabled&&o.value===query.get(id))) el.value=query.get(id);
}
$("ramus").checked=query.get("ramus")==="1";
$("sa").checked=query.get("sa")==="lcx";
state.phase=$("activity").value;S.rhythm=$("rhythm").value;
m.view($("view").value);camera.tree=$("layer").value;
if(Object.hasOwn(sim.OCCL_LABEL,query.get("occl"))){
  $("stenWhere").value=query.get("occl");
  $("stenIn").value=query.get("sten")||100;
}
anatomy();lesion();spin(false);play(!state.paused);
H.advance(3);m.step(0);
let w,h;
function fitECG(){
  if(ecg.hidden) return;
  const rect=ecg.getBoundingClientRect(),dpr=window.__exportDpr||Math.min(2,devicePixelRatio);
  w=rect.width;h=rect.height;
  ecg.width=Math.round(w*dpr);ecg.height=Math.round(h*dpr);
  plot.setTransform(dpr,0,0,dpr,0,0);redraw=true;
}
new ResizeObserver(fitECG).observe(ecg);
fitECG();
function drawECG(){
  const cw=w/4,rh=h/3,now=S.t;
  plot.clearRect(0,0,w,h);
  plot.fillStyle="#0d1721";plot.fillRect(0,0,w,h);
  plot.beginPath();
  for(let i=1;i<40;i++){plot.moveTo(i*w/40,0);plot.lineTo(i*w/40,h);}
  for(let i=1;i<15;i++){plot.moveTo(0,i*h/15);plot.lineTo(w,i*h/15);}
  plot.strokeStyle="#1c2a38";plot.lineWidth=.8;plot.stroke();
  plot.font="600 "+(w<500?10:12)+"px system-ui";
  for(let r=0;r<3;r++) for(let c=0;c<4;c++){
    const name=sim.GRID12[r][c], x=c*cw,y=r*rh,st=H.stFor(name),base=y+.64*rh;
    plot.strokeStyle="#324152";plot.lineWidth=1;plot.strokeRect(x,y,cw,rh);
    plot.fillStyle=Math.abs(st)>=.06?"#ffbb86":"#c4d2e0";
    plot.fillText(name+(st>=.06?" ▲ ST":st<=-.06?" ▼ ST":""),x+6,y+15);
    sim.trace(plot,x+4,cw-8,now-1.5,now,t=>base-H.ecg(name,t,st)*rh/3.5,"#5ae7ce",w<500?1.2:1.55,1);
  }
}
function drawPanels(){
  if(!ecg.hidden&&(ecgVisible||redraw))drawECG();
  const phase=["Contraction","Ejection","Relaxation","Filling"][S.phase], rate=Math.round(H.beat.hr)+" bpm";
  if($("phaseName").textContent!==phase)$("phaseName").textContent=phase;
  if($("rate").textContent!==rate)$("rate").textContent=rate;
  redraw=false;
}
$("save").onclick=()=>{
  const canvas=document.createElement("canvas"),x=canvas.getContext("2d");
  try{
    window.__exportDpr=2;m.node.__fit();fitECG();m.draw();
    if(!ecg.hidden)drawECG();
    canvas.width=m.node.width;
    const strip=ecg.hidden?0:Math.round(canvas.width*h/w);
    canvas.height=m.node.height+strip;
    x.fillStyle="#111924";x.fillRect(0,0,canvas.width,canvas.height);x.drawImage(m.node,0,0);
    if(strip)x.drawImage(ecg,0,m.node.height,canvas.width,strip);
    const link=document.createElement("a");link.download="coronary-arteries.png";link.href=canvas.toDataURL();link.click();
  }finally{delete window.__exportDpr;m.node.__fit();fitECG();redraw=true;}
};
const observer=new IntersectionObserver(entries=>{
  for(const e of entries) if(e.target===ecg) ecgVisible=e.isIntersecting; else visible=e.isIntersecting;
  redraw=true;
});
observer.observe(m.node);observer.observe(ecg);
let last=0,held=false;
function frame(now){
  const real=last?Math.min(.05,(now-last)/1000):0;
  last=now;
  if(!held&&!document.hidden&&(visible||ecgVisible&&!ecg.hidden)){
    const dt=state.paused?0:real*state.speed;
    H.advance(dt);
    if(m.frame(dt,real,redraw,visible)) drawPanels();
  }
  requestAnimationFrame(frame);
}
window.__heart=H;window.__cor3d=m;
window.__corLab={state,sim,drawECG,hold(on){held=on;}};
m.draw();drawPanels();requestAnimationFrame(frame);
})();
