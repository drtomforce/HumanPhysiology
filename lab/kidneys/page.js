buildNephron();
const model = createNephron(document.querySelector("canvas"),neph.segs);
window.__kidney3d = model;
const {node,cam} = model;
const pause = document.querySelector("#pause"), state = document.querySelector("select");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
let paused = motion.matches || location.search.includes("fixed");
let visible = false, svgVisible = false, dirty = true;
matchMedia("(prefers-color-scheme: dark)").onchange = ()=>dirty=true;
function updatePause(){
  pause.textContent = paused ? "Play" : "Pause";
}
pause.onclick = ()=>{paused=!paused; updatePause()};
motion.onchange = ()=>{paused=motion.matches; updatePause()};
updatePause();
function change(){
  Kid.K.D = cases[state.selectedIndex];
  const G = Kid.stat().G;
  document.querySelector("output").textContent =
    'GFR '+G.toFixed(1)+' mL/min · '+(100*nephronState().fEnd).toFixed(2)+'% at duct exit';
  neph.layer.replaceChildren();
  neph.dots.length = neph.acc = neph.t = 0;
  for(let i=0;i<80;i++) animateNephron(.05);
  renderNephronBands();
  model.step(0,0);
  dirty = true;
}
state.onchange = change;
change();
const observer = new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(entry.target===node) visible = entry.isIntersecting;
    else svgVisible = entry.isIntersecting;
  }
  dirty = true;
});
observer.observe(node);
observer.observe(nFig);
new ResizeObserver(()=>dirty=true).observe(node);
function rotate(dx,dy){
  cam.yaw += dx;
  cam.pitch = clamp(cam.pitch+dy,-75,75);
  dirty = true;
}
node.onpointerdown = e=>node.setPointerCapture(e.pointerId);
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
  const dt = clamp((now-last)/1000,0,.05);
  last = now;
  if(!paused && (visible || svgVisible)) animateNephron(dt);
  if(visible && (!paused || dirty)){
    model.step(paused?0:dt,dt);
    model.draw();
    dirty = false;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
