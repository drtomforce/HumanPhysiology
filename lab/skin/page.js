const parts={
  corneum:["Barrier","Flat cells and the lipids between them slow water loss. Choose Eczema to see gaps in the surface and faster water loss. An emollient partly reduces the loss in this example."],
  basale:["Pigment","Melanocytes supply pigment to nearby cells. Change skin type and compare the brown caps over the nuclei in the magnified epidermis."],
  reticular:["Dermis","Blood flow contributes to the colour you see through the surface. During the run, more blood reaches the skin and the dermis looks flushed."],
  collagen:["Collagen","Collagen bundles give the dermis strength. Elastic fibres help it spring back. UVA reaches this layer and can damage both, contributing to wrinkles."],
  follicle:["Hair follicle","Follow the hair shaft down to its root. The yellow oil gland opens into the follicle near the surface."],
  sebaceous:["Oil gland","This gland releases sebum into the hair follicle. The oil spreads onto the hair and skin. Sweat reaches the surface through a separate duct."],
  eccrine:["Sweat gland","Follow the blue coil up to its pore. During the run, sweat reaches the surface. Evaporation helps cool the body."],
  capillary:["Blood vessels","Capillary loops supply the tissue beneath the epidermis. Compare the speed of the moving blood markers at noon and during the run."],
  hypodermis:["Fat","The lobules beneath the dermis cushion the body and slow heat loss."]
};
let dirty=true, visible=false, referenceVisible=false;
function refresh(){dirty=true}
const organ=window.organ=skinModel($("#skin"),selectPart,refresh);
const spin=modelPanel(organ,refresh,parts);
const motion=matchMedia("(prefers-reduced-motion: reduce)");
let playing=!motion.matches;
function playback(){
  $("#play").textContent=playing?"Pause":"Play";
}
motion.onchange=()=>{playing=!motion.matches;playback()};
$("#play").onclick=()=>{playing=!playing;playback()};
playback();
function selectPart(id){
  if(!parts[id]) return;
  organ.focusPart(id);
  for(const b of $("#parts").children) b.setAttribute("aria-pressed",b.dataset.part===id);
  $("#caption").textContent=parts[id][1];
  refresh();
}
for(const [id,[name]] of Object.entries(parts)){
  const b=document.createElement("button");
  b.dataset.part=id;b.textContent=name;b.onclick=()=>selectPart(id);
  $("#parts").append(b);
}
sFig.onclick=e=>selectPart(e.target.closest("[data-part]")?.dataset.part);
$("#home").onclick=()=>{organ.cam.yaw=0;organ.cam.pitch=0;refresh()};
const below=document.createElement("button");
below.textContent="Below";
below.onclick=()=>{organ.cam.yaw=0;organ.cam.pitch=-75;refresh()};
$("[data-layer=spin]").before(below);
const angle=document.createElement("button");
angle.textContent="Cutaway angle";
angle.onclick=()=>{organ.cam.yaw=-21;organ.cam.pitch=17;refresh()};
$("[data-layer=labels]").after(angle);
function change(){
  P.hour=+$("#time").value/60;
  P.barrier=$("#barrier").value;
  P.stype=$("#type").selectedIndex+1;
  snapshot=dayState(P.hour);
  const two=n=>String(n).padStart(2,"0");
  $("#hour").textContent=two(Math.floor(P.hour))+":"+two(+$("#time").value%60);
  $("#time").setAttribute("aria-valuetext",$("#hour").textContent);
  $("#loss").textContent=TEWL[P.barrier]+" g/m²/h";
  $("#sweat").textContent=f2(snapshot.sw)+" L/h";
  $("#flow").textContent=f2(snapshot.sbf)+" L/min";
  beadV=snapshot.sw?3:0;dripY=-1;
  buildSkin();animateSkin(0);
  refresh();
}
$("#rest").onclick=()=>{$("#time").value=720;change()};
$("#run").onclick=()=>{$("#time").value=1080;change()};
$("form").oninput=change;
new ResizeObserver(refresh).observe(organ.node);
const observer=new IntersectionObserver(entries=>{
  for(const e of entries){
    if(e.target===sFig) referenceVisible=e.isIntersecting;
    else visible=e.isIntersecting;
  }
  refresh();
});
observer.observe(organ.node);observer.observe(sFig);
matchMedia("(prefers-color-scheme: dark)").onchange=change;
change();selectPart("corneum");
let last=0;
function tick(now){
  requestAnimationFrame(tick);
  if(document.hidden || (!visible && !referenceVisible)) {last=now;return}
  if(!dirty && now-last<1000/30-1) return;
  const dt=Math.min(.1,(now-last)/1000);
  last=now;
  if(visible) spin(dt);
  if(dirty) sFig.classList.toggle("hide-labels",!organ.cam.labels);
  if(playing && referenceVisible) animateSkin(dt);
  if(visible && (dirty || playing)){
    if(playing) organ.step(dt,dt);
    organ.draw();
  }
  dirty=false;
}
requestAnimationFrame(tick);
