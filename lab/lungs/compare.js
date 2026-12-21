const model=window.__lung3d=lungModel($("#lungCanvas"),Lung);
const {node,cam}=model;
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
let playing=!reduced.matches && !location.search.includes("fixed");
let time=0, last=performance.now(), frames=0, elapsed=0;
function play(on) {
  playing=on;
  $("#play").textContent=on?"Pause":"Play";
}
const tip=$("#tip"),info=$("#info");
let pinned="",over="";
function describe(box,id) {
  box.replaceChildren();
  if(!id) {
    box.textContent="Hover over a structure or its label. Tap to keep the explanation here. Select it again to clear.";
    return;
  }
  const title=document.createElement("strong");
  title.textContent=parts[id][0];
  box.append(title,parts[id][1]);
}
function sync() {
  for(const b of document.querySelectorAll("[data-layer]")) {
    b.setAttribute("aria-pressed",cam[b.dataset.layer]);
    if(b.dataset.layer==="spin") b.disabled=reduced.matches;
  }
  for(const b of $("#parts").children) b.setAttribute("aria-pressed",b.dataset.id===pinned);
}
function preview(id,e) {
  if(id!==over) {
    over=id;
    model.highlight(id);
    if(id) describe(tip,id);
    refresh();
  }
  tip.hidden=!id;
  if(!id) return;
  const left=e.clientX+tip.offsetWidth+20<innerWidth ? e.clientX+16 : e.clientX-tip.offsetWidth-16;
  tip.style.left=clamp(left,4,innerWidth-tip.offsetWidth-5)+"px";
  tip.style.top=(e.clientY+tip.offsetHeight+22<innerHeight?e.clientY+16:e.clientY-tip.offsetHeight-16)+"px";
}
function choosePart(id,turn=false) {
  preview("");
  pinned=pinned===id?"":id;
  cam.spin=false;
  if(turn) model.focusPart(pinned);
  else model.select(pinned);
  describe(info,pinned);
  sync();
  refresh();
}
for(const [id,[name]] of Object.entries(parts)) {
  const b=document.createElement("button");
  b.textContent=name;
  b.dataset.id=id;
  b.onclick=()=>choosePart(id,true);
  b.onfocus=()=>describe(info,id);
  b.onblur=()=>describe(info,pinned);
  $("#parts").append(b);
}
describe(info,"");
sync();
anat.svg.onpointermove=e=>{
  if(e.pointerType==="mouse") preview(e.target.dataset.part in parts?e.target.dataset.part:"",e);
};
anat.svg.onpointerleave=()=>preview("");
function visible(el) {
  const box=el.getBoundingClientRect();
  return box.top<innerHeight && box.bottom>0;
}
function refresh(dt=0) {
  if(!S.man) sample(time);
  trace();
  if(visible(anat.svg)) animateAnatomy();
  if(visible(node)) {
    const start=performance.now();
    model.step(dt,dt);
    model.draw();
    elapsed+=performance.now()-start;
    if(++frames>=30) {
      $("#stats").textContent=(elapsed/frames).toFixed(2)+" ms/frame";
      elapsed=frames=0;
    }
  }
  $("#reading").textContent="V "+(S.V>=0?"+":"")+S.V.toFixed(2)+" L · Flow "+(Math.abs(S.flow)<.005 ? 0 : S.flow).toFixed(2)+" L/s";
}
function pauseAt(i) {
  S.man=null;
  play(false);
  time=i*duration/steps;
  refresh();
}
function change() {
  const key=[$("#condition").value,phase.value,altitude.value,bicarbonate.value,carbon.checked,resistance.value,compliance.value].join("/");
  if(key===change.key){
    reportBreath();
    refresh();
    return;
  }
  change.key=key;
  const fraction=duration?time/duration:0;
  settle();
  time=duration*fraction;
  reportBreath();
  renderAnatomyCondition();
  refresh();
}
$("#condition").onchange=change;
$(".experiment header button").addEventListener("click",()=>pauseAt(trough));
$("#spiroBtn").onclick=()=>{
  S.man={stage:0,t:0,v0:S.V};
  play(true);
  refresh();
};
$("#play").onclick=()=>play(!playing);
$("#in").onclick=()=>pauseAt(peak);
$("#out").onclick=()=>pauseAt(trough);
for(const b of document.querySelectorAll("[data-layer]")) b.onclick=()=>{
  const key=b.dataset.layer;
  cam[key]=!cam[key];
  sync();
  refresh();
};
for(const b of document.querySelectorAll("[data-angle]")) b.onclick=()=>{
  cam.yaw=+b.dataset.angle;
  cam.pitch=Number(b.dataset.pitch||0); cam.spin=false;sync();
  refresh();
};
node.onkeydown=e=>{
  if(e.key==="Escape") return choosePart("");
  if(!e.key.startsWith("Arrow")) return;
  e.preventDefault(); cam.spin=false;sync();
  cam.yaw+=e.key==="ArrowRight"?20:e.key==="ArrowLeft"?-20:0;
  cam.pitch=clamp(cam.pitch+(e.key==="ArrowUp"?-15:e.key==="ArrowDown"?15:0),-80,80);
  refresh();
};
let drag;
node.onpointerdown=e=>{
  preview("");cam.spin=false;sync();
  node.setPointerCapture(e.pointerId);
  drag={x:e.clientX,y:e.clientY,yaw:cam.yaw,pitch:cam.pitch};
};
node.onpointermove=e=>{
  if(!drag) {
    if(e.pointerType==="mouse") preview(model.pick(e.offsetX,e.offsetY),e);
    return;
  }
  cam.yaw=drag.yaw+(e.clientX-drag.x)*.5;
  cam.pitch=clamp(drag.pitch+(e.clientY-drag.y)*.5,-80,80);
  refresh();
};
node.onpointerup=e=>{
  if(drag && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4) {
    choosePart(model.pick(e.offsetX,e.offsetY));
    if(pinned && e.pointerType==="touch") info.scrollIntoView({block:"nearest"});
  }
  drag=null;
};
node.onpointerleave=()=>preview("");
node.onpointercancel=()=>drag=null;
reduced.onchange=()=>{ if(reduced.matches) {play(false);cam.spin=false;} sync(); };
change();
play(playing);
new ResizeObserver(()=>refresh()).observe(node);
const observer=new IntersectionObserver(()=>refresh());
observer.observe(node);
observer.observe(anat.svg);
matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>refresh());
function frame(now) {
  const dt=clamp((now-last)/1000,0,.1);
  last=now;
  if(playing || cam.spin) {
    if(playing){
      const step=dt*experiment.speed;
      if(S.man && step>0){
        Lung.mechanics(step);
        if(!S.man) time=duration*trough/steps;
      }else time=(time+step)%duration;
    }
    refresh(dt);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
