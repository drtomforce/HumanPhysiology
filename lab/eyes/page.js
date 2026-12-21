const $ = s=>document.querySelector(s);
const svg = $("#pathFig"), model = window.__eyes3d = createEyes($("canvas"));
const {node,cam} = model;
const PW = {pupils:{},torch:{}};
function el(tag,attrs,parent){
  const element = document.createElementNS("http://www.w3.org/2000/svg",tag);
  for(const key in attrs) element.setAttribute(key,attrs[key]);
  parent.append(element);
  return element;
}
const EYE_L = [380,62], EYE_R = [180,62], g = svg;
  for (const [k, [x, y]] of [["L", EYE_L], ["R", EYE_R]]){
    el("circle", { cx: x, cy: y, r: 26, class: "pw-eye", "data-part": "retina" }, g);
    el("circle", { cx: x, cy: y, r: 12, class: "pw-iris", "pointer-events": "none" }, g);
    PW.pupils[k] = el("circle", { cx: x, cy: y, r: 4, class: "pw-pupil", "pointer-events": "none" }, g);
    PW.torch[k] = el("path", { d: `M${x} ${y - 52} L${x - 10} ${y - 30} L${x + 10} ${y - 30}Z`, class: "pw-torch", opacity: 0, "pointer-events": "none" }, g);
  }
for(const [x,name] of [[EYE_R[0]-25,"Right"],[EYE_L[0]+25,"Left"]]) el("text",{x,y:107,style:"font-size:13px"},svg).textContent = name;
buildPathway(svg);
let visible = false, dirty = true;
matchMedia("(prefers-color-scheme: dark)").onchange = ()=>dirty=true;
function change(){
  updateVision();
  renderPathway(svg);
  if(section.checked){setSwing(false);V.torch="off"}
  const pu = Sim.S.pu = section.checked ? {L:Sim.S.optics.pupil,R:Sim.S.optics.pupil} : pupils(P,V.torch);
  for(const k of ["L","R"]){
    PW.pupils[k].setAttribute("r",clamp(pu[k]*1.4,2,11.5).toFixed(1));
    PW.torch[k].setAttribute("opacity",V.torch===k?1:0);
  }
  for(const button of document.querySelectorAll("#torchChoice button"))
    button.setAttribute("aria-pressed",button.value===V.torch);
  $("output").textContent = "Pupil diameter · Right "+pu.R.toFixed(2)+" mm · Left "+pu.L.toFixed(2)+" mm";
  $("#note").textContent = P.lesion==="lon"
    ? "With left optic neuropathy, shining the torch into the left eye produces less constriction in both pupils. Compare the right eye with the same light."
    : "Light entering either healthy eye causes both pupils to constrict. Try left optic neuropathy to see how a weaker signal changes the response.";
  if(section.checked) $("#note").textContent="Blue dots trace aqueous flow. The orange arc is the retina. Open the paired view with any torch button.";
  model.focusPart(V.torch);
  model.step(0,0);
  dirty = true;
}
$("select").onchange = e=>{P.lesion=e.target.value; change()};
for(const button of document.querySelectorAll("#torchChoice button"))
  button.onclick = ()=>{section.checked=false;setSwing(false); V.torch=button.value; change()};
const motion = matchMedia("(prefers-reduced-motion: reduce)");
let swinging = false, swingT = 0, svgVisible = false;
function setSwing(on){
  swinging = on && !motion.matches;
  swingT = 0;
  $("#swing").setAttribute("aria-pressed",swinging);
  if(swinging && V.torch==="off"){
    V.torch = "L";
    change();
  }
}
function syncMotion(){
  if(motion.matches) setSwing(false);
  $("#swing").disabled = motion.matches;
  $("#swing").textContent = motion.matches?"Reduced motion · use torch buttons":"Swing the torch";
}
motion.onchange = syncMotion;
syncMotion();
$("#swing").onclick = ()=>{section.checked=false;setSwing(!swinging);change()};
new IntersectionObserver(([entry])=>svgVisible=entry.isIntersecting).observe(svg);
change();
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting; dirty=true}).observe(node);
new ResizeObserver(()=>dirty=true).observe(node);
function rotate(dx,dy){
  cam.yaw = clamp(cam.yaw+dx,-30,30);
  cam.pitch = clamp(cam.pitch+dy,-25,25);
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
let startX, startY;
node.onpointerdown = e=>{
  startX = e.clientX;
  startY = e.clientY;
  node.setPointerCapture(e.pointerId);
};
node.onpointerup = e=>{
  if(Math.hypot(e.clientX-startX,e.clientY-startY)>4) return;
  if(section.checked) return;
  const side = model.pick(e.offsetX,e.offsetY);
  if(side) $('#torchChoice button[value="'+side+'"]').click();
};
for(const [i,eye] of svg.querySelectorAll(".pw-eye").entries()){
  eye.style.cursor = "pointer";
  eye.onclick = ()=>$('#torchChoice button[value="'+(i?"R":"L")+'"]').click();
}
let last = performance.now();
function frame(now){
  const real = clamp((now-last)/1000,0,.05);
  if(visible) turnPanel(real);
  last = now;
  if(swinging && (visible || svgVisible)){
    swingT += real*experiment.speed;
    if(swingT>2.5){
      swingT = 0;
      V.torch = V.torch==="L"?"R":"L";
      change();
    }
  }
  if(visible && section.checked && !motion.matches){Sim.S.clock=(Sim.S.clock||0)+real*experiment.speed;dirty=true}
  if(visible && dirty){
    model.draw();
    dirty = false;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

const turnPanel=modelPanel(model,()=>dirty=true,null);
