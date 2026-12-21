const model = window.__neuron3d = createNeuron($("canvas"));
const {node,cam} = model;
const motion = matchMedia("(prefers-reduced-motion: reduce)");
let paused = motion.matches || location.search.includes("fixed");
let visible = false, svgVisible = false, dirty = true;
matchMedia("(prefers-color-scheme: dark)").onchange = ()=>dirty=true;
const initial = {...HH.S};
function update(){
  const s = HH.S;
  $("output").textContent = s.V.toFixed(1)+" mV · "+(model.spike<0?"No travelling spike":"Spike travelling");
  if(svgVisible){
    neu.soma.setAttribute("fill",s.V>-50?"var(--spike)":"var(--axon)");
    neu.dot.setAttribute("opacity",model.spike<0?0:1);
    neu.dot.setAttribute("cx",NODES_X[model.spike] || 0);
    neu.dot.setAttribute("cy",95);
  }
  if(visible) model.draw();
}
function change(){
  const i = $("select").selectedIndex;
  Object.assign(HH.S,initial,{spikes:[],amp:i?initial.amp:0,naB:i===2});
  HH.settle();
  HH.advance(15);
  model.step(0,0);
  dirty = true;
}
$("select").onchange = change;
change();
function setPaused(value){
  paused = value;
  $("#play").textContent = paused?"Play":"Pause";
}
setPaused(paused);
motion.onchange = ()=>setPaused(motion.matches);
$("#play").onclick = ()=>setPaused(!paused);
const observer = new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(entry.target===node) visible = entry.isIntersecting;
    else svgVisible = entry.isIntersecting;
  }
  dirty = true;
});
observer.observe(node);
observer.observe(neu.svg);
new ResizeObserver(()=>dirty=true).observe(node);
function rotate(dx,dy){
  cam.yaw += dx;
  cam.pitch = Math.max(-75,Math.min(75,cam.pitch+dy));
  dirty = true;
}
node.onpointermove = e=>{
  if(node.hasPointerCapture(e.pointerId)) rotate(e.movementX*.5,e.movementY*.5);
};
node.onkeydown = e=>{
  if(!e.key.startsWith("Arrow")) return;
  e.preventDefault();
  rotate(e.key==="ArrowLeft"?-10:e.key==="ArrowRight"?10:0,e.key==="ArrowUp"?-10:e.key==="ArrowDown"?10:0);
};
document.querySelector("#reset").onclick = ()=>rotate(-cam.yaw,-cam.pitch);
let last = performance.now();

function frame(now){
  const dt = Math.min(.05,Math.max(0,(now-last)/1000));
  if(visible) turnPanel(dt);
  last = now;
  if((visible || svgVisible) && (!paused || dirty)){
    if(!paused) HH.advance(dt*1000/HH_SLOW);
    model.step(paused?0:dt,dt);
    update();
    dirty = false;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

const names = {dendrites:"Dendrites",soma:"Cell body",axonHillock:"Axon hillock",
  axon:"Axon",myelin:"Myelin",nodes:"Nodes of Ranvier",terminal:"Terminals"};
const buttons = new Map();
function selectPart(id){
  model.focusPart(id);
  for(const [key,button] of buttons) button.setAttribute("aria-pressed",key===id);
  for(const el of neu.svg.querySelectorAll("[data-part],[data-for]"))
    el.classList.toggle("selected",(el.dataset.part || el.dataset.for)===id);
  dirty = true;
}
for(const [id,title] of Object.entries(names)){
  const button = document.createElement("button");
  button.textContent = title;
  button.setAttribute("aria-pressed","false");
  button.onclick = ()=>selectPart(button.getAttribute("aria-pressed")==="true"?"":id);
  buttons.set(id,button);
  document.querySelector("#parts").append(button);
}
neu.svg.onclick = e=>{
  const target = e.target.closest("[data-part],[data-for]");
  selectPart(target?.dataset.part || target?.dataset.for || "");
};
let startX, startY;
node.onpointerdown = e=>{
  startX = e.clientX;
  startY = e.clientY;
  node.setPointerCapture(e.pointerId);
};
node.onpointerup = e=>{
  if(Math.hypot(e.clientX-startX,e.clientY-startY)<5) selectPart(model.pick(e.offsetX,e.offsetY));
};

const turnPanel=modelPanel(model,()=>dirty=true,names);
