const $ = s=>document.querySelector(s);
const incoming=new URLSearchParams(location.search);
Object.assign(P,DEFAULTS);
if(FREQS.includes(+incoming.get("freq"))){
  V.freq=+incoming.get("freq");
  V.level=clamp(+incoming.get("level"),0,110);
  if(Object.hasOwn(ME,incoming.get("me"))) P.me=incoming.get("me");
  P.mep=clamp(+incoming.get("mep"),-300,200);
  P.ohc=clamp(+incoming.get("ohc"),0,100);
  P.ihc=clamp(+incoming.get("ihc"),0,100);
  P.menieres=incoming.get("menieres")==="1";
}
const condition=cochlea(P);
$("header+p").textContent="Compare pitches along the uncoiled membrane at "+V.level+" dB SPL.";
charts.wave = R3D.makeCanvas($("#waveChart"));
Sim.S.W = wave(P,condition,V.freq,V.level);
const model = window.__ears3d = createMembrane($("#membrane"));
const {node,cam} = model;
const motion = matchMedia("(prefers-reduced-motion: reduce)");
let paused = motion.matches || location.search.includes("fixed");
let visible = false, chartVisible = false, dirty = true;
function choose(freq){
  V.freq = freq;
  Sim.S.W = wave(P,condition,V.freq,V.level);
  for(const button of document.querySelectorAll("button[value]"))
    button.setAttribute("aria-pressed",+button.value===freq);
  $("output").textContent = freq+" Hz · Peak · "+Sim.S.W.peakAt+" mm from base";
  dirty = true;
}
for(const button of document.querySelectorAll("button[value]")) button.onclick = ()=>choose(+button.value);
choose(V.freq);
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
    else chartVisible = entry.isIntersecting;
  }
  dirty = true;
});
observer.observe(node);
observer.observe(charts.wave.node);
const resize = new ResizeObserver(()=>dirty=true);
resize.observe(node);
resize.observe(charts.wave.node);
matchMedia("(prefers-color-scheme: dark)").onchange = ()=>dirty=true;
function rotate(dx,dy){
  cam.yaw = clamp(cam.yaw+dx,-35,35);
  cam.pitch = clamp(cam.pitch+dy,15,65);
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
document.querySelector("#reset").onclick = ()=>rotate(-12-cam.yaw,34-cam.pitch);
function inspect(i){
  model.inspect(i);
  if(i>=0){
    $("#place").value = i;
    const mm = Sim.S.W.pts[i][0];
    $("#place").setAttribute("aria-valuetext",mm+" mm from base");
    $("#reading").textContent = mm+" mm from base · "+Math.round(cfAt(mm))+" Hz characteristic frequency";
  } else $("#reading").textContent = "Tap the membrane or move the slider to inspect a position.";
  dirty = true;
}
$("#place").oninput = e=>inspect(+e.target.value);
$("#clear").onclick = ()=>inspect(-1);
let startX, startY;
node.onpointerdown = e=>{
  startX = e.clientX;
  startY = e.clientY;
  node.setPointerCapture(e.pointerId);
};
node.onpointerup = e=>{
  if(Math.hypot(e.clientX-startX,e.clientY-startY)<5) inspect(model.pick(e.offsetX,e.offsetY));
};
let last = performance.now();
function frame(now){
  const real = clamp((now-last)/1000,0,.05);
  if(visible) turnPanel(real);
  last = now;
  if((visible || chartVisible) && (!paused || dirty)){
    const dt = paused?0:real;
    wT += dt;
    if(chartVisible) drawWave();
    if(visible){model.step(dt,real);model.draw()}
    dirty = false;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

const turnPanel=modelPanel(model,()=>dirty=true,null);
