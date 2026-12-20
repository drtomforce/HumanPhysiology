const model=window.__lung3d=lungModel($("#lungCanvas"),Lung);
const {node,cam}=model;
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
let playing=!reduced.matches && !location.search.includes("fixed");
let time=0, last=performance.now(), frames=0, elapsed=0;
function play(on) {
  playing=on;
  $("#play").textContent=on?"Pause":"Play";
}
function choosePart(id) {
  $("#part").value=id;
  model.focusPart(id);
  $("#air").setAttribute("aria-pressed",cam.air);
  refresh();
}
function visible(el) {
  const box=el.getBoundingClientRect();
  return box.top<innerHeight && box.bottom>0;
}
function refresh(dt=0) {
  sample(time);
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
  $("#reading").textContent="V +"+S.V.toFixed(2)+" L · Flow "+(Math.abs(S.flow)<.005 ? 0 : S.flow).toFixed(2)+" L/s";
}
function pauseAt(i) {
  play(false);
  time=i*duration/steps;
  refresh();
}
function change() {
  S.cond=$("#condition").value;
  settle();
  renderAnatomyCondition();
  refresh();
}
$("#condition").onchange=change;
$("#play").onclick=()=>play(!playing);
$("#in").onclick=()=>pauseAt(peak);
$("#out").onclick=()=>pauseAt(trough);
$("#part").onchange=e=>choosePart(e.target.value);
$("#air").onclick=e=>{
  cam.air=!cam.air;
  e.target.setAttribute("aria-pressed",cam.air);
  refresh();
};
for(const b of document.querySelectorAll("[data-angle]")) b.onclick=()=>{
  cam.yaw=+b.dataset.angle;
  cam.pitch=0;
  refresh();
};
node.onkeydown=e=>{
  if(!e.key.startsWith("Arrow")) return;
  e.preventDefault();
  cam.yaw+=e.key==="ArrowRight"?20:e.key==="ArrowLeft"?-20:0;
  cam.pitch=clamp(cam.pitch+(e.key==="ArrowUp"?-15:e.key==="ArrowDown"?15:0),-80,80);
  refresh();
};
let drag;
node.onpointerdown=e=>{
  node.setPointerCapture(e.pointerId);
  drag={x:e.clientX,y:e.clientY,yaw:cam.yaw,pitch:cam.pitch};
};
node.onpointermove=e=>{
  if(!drag) return;
  cam.yaw=drag.yaw+(e.clientX-drag.x)*.5;
  cam.pitch=clamp(drag.pitch+(e.clientY-drag.y)*.5,-80,80);
  refresh();
};
node.onpointerup=e=>{
  if(drag && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4) choosePart(model.pick(e.offsetX,e.offsetY));
  drag=null;
};
node.onpointercancel=()=>drag=null;
reduced.onchange=()=>{ if(reduced.matches) play(false); };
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
  if(playing) {
    time=(time+dt)%duration;
    refresh(dt);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
