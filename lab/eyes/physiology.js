const fs=String,lerp=(a,b,t)=>a+(b-a)*t;
const option=experiment.field;
const section=option("section","Optical section",null,false);
const target=option("distance","Target distance",Object.fromEntries(DISTS.map(d=>[d,d===600?"Far · 6 m":d+" cm"])),"600");
const years=option("age","Age",[18,80,1],25,"years");
const rx=option("rx","Refraction",[-8,6,.25],0,"D");
const cyl=option("cyl","Astigmatism",[0,4,.25],0,"D");
const lens=option("lens","Spectacle lens",[-8,8,.25],0,"D");
const light=option("light","Ambient light",{night:"Night",dim:"Dim",indoor:"Indoors",sun:"Sunlight"},"indoor");
const drug=option("drug","Pupil medication",{none:"None",atropine:"Atropine",pilocarpine:"Pilocarpine"},"none");
const drain=option("outflow","Outflow facility",[.04,.4,.01],.25,"µL/min/mmHg");
const drops=option("drops","Pressure treatment",{none:"None",timolol:"Timolol",latanoprost:"Latanoprost",both:"Both"},"none");
const glaucoma=option("glaucoma","Glaucoma damage",[0,100,5],0,"%");
const wavelength=option("wave","Wavelength",[400,700,5],550,"nm");
for(const c of [target,years,rx,cyl,lens,light,drain,drops,wavelength]) c.oninput=()=>section.checked=true;
for(const [id,title] of Object.entries({chiasm:"Chiasm",rtract:"Right optic tract",lmeyer:"Left Meyer’s loop",rparietal:"Right parietal",rv1:"Right visual cortex"})) experiment.primary.add(new Option(title,id));
const preview=document.createElement("div");
preview.className="vision";
preview.innerHTML='<div><strong>Visual fields · patient’s view</strong><svg viewBox="0 0 300 157" aria-label="Visual fields, dark areas are missing"><path fill="#438a83"/><g fill="none" stroke="#fff" stroke-opacity=".6"><circle cx="75" cy="68" r="60"/><circle cx="225" cy="68" r="60"/><path d="M75 8v120M15 68h120M225 8v120M165 68h120"/></g><text x="75" y="147">Left eye (OS)</text><text x="225" y="147">Right eye (OD)</text></svg><small>Left on each chart is the patient’s left. Dark areas inside the circles show lost vision.</small></div><div><strong>Focus preview</strong><div class="letters">E F P<br>TOZ</div></div>';
document.querySelector("#pathFig").after(preview);
function updateVision(){
  Object.assign(P,{...DEFAULTS,lesion:experiment.primary.value,age:+years.value,rx:+rx.value,cyl:+cyl.value,lens:+lens.value,light:light.value,pdrug:drug.value,outflow:+drain.value,gdrug:drops.value,glauc:+glaucoma.value});
  const o=Sim.S.optics=optics(P,+target.value,lumAt(P)), pressure=Sim.S.pressure=iop(P),f=Sim.S.field=field(P);
  let d="";
  for(const eye of ["L","R"]) CELLS.forEach(([x,y],i)=>{
    if(f[eye][i]) d+="M"+((eye==="L"?75:225)+x-2)+" "+(66-y)+"h4v4h-4z";
  });
  preview.querySelector("path").setAttribute("d",d);
  preview.querySelector(".letters").style.filter="blur("+Math.min(14,(o.mar-1)*.8)+"px)";
  const stats={"Accommodation":o.used.toFixed(2)+" D","Defocus":o.def.toFixed(2)+" D","Acuity":snellen(o.mar),"Eye pressure":pressure.iop.toFixed(1)+" mmHg","Field lost · L / R":Math.round(f.pL)+"% / "+Math.round(f.pR)+"%"};
  if(section.checked) stats["Rod · S · M · L sensitivity"]=[496,419,530,559].map(n=>Math.round(gov(n,+wavelength.value)*100)).join(" / ")+"%";
  if(experiment.compare) stats["Healthy acuity"]=snellen(optics(DEFAULTS,+target.value,lumAt(P)).mar);
  experiment.report(stats,section.checked?"The reduced-eye model shows where rays meet relative to the retina. The lens thickens during near focus. The letters illustrate blur.":"Use the torch for the dim-room reflex. Open Optical section to explore focus. Dark regions in the field maps indicate missing vision.");
}

const pathway=option("pathway","Visual pathways",null,false);
experiment.primary.addEventListener("input",()=>pathway.checked=experiment.primary.value!=="none");
function buildPathway(svg){
  const group=el("g",{id:"fibres"},svg);
  // Mirror the deep dive's geometry about x=280, keeping text readable.
  const paths=el("g",{transform:"translate(560 0) scale(-1 1)",fill:"none","stroke-width":5},group);
  for(const [id,d,half] of SEGS){
    el("path",{d,stroke:half==="r"?"#dc8a47":"#35878a","data-fibre":id},paths);
  }
  for(const [key,[cx,cy]] of Object.entries(LESION_AT)){
    const c=el("circle",{cx,cy,r:10,stroke:"currentColor","stroke-width":2,"data-lesion":key,tabindex:0,role:"button","aria-label":experiment.primary.querySelector('[value="'+key+'"]').textContent},paths);
    c.style.cursor="pointer";
    c.onclick=()=>{
      experiment.primary.value=P.lesion===key?"none":key;
      experiment.refresh();
    };
    c.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();c.onclick()}};
  }
  for(const [x,y,title] of [[280,102,"Optic nerves"],[280,195,"Chiasm"],[280,248,"Optic tracts"],[280,421,"Visual cortex"]]){
    const label=el("text",{x,y},group);
    label.style.fontSize="15px";
    label.setAttribute("stroke","none");
    label.textContent=title;
  }
}
function renderPathway(svg){
  const group=svg.querySelector("#fibres");
  group.style.display=pathway.checked?"":"none";
  svg.setAttribute("viewBox",pathway.checked?"90 0 380 440":"110 0 340 135");
  if(!pathway.checked) return;
  for(const c of group.querySelectorAll("[data-lesion]")){
    const on=c.dataset.lesion===P.lesion;
    c.setAttribute("fill",on?"#d44646":"#faf3e9");
    c.setAttribute("aria-pressed",on);
  }
  for(const line of group.querySelectorAll("path")) line.setAttribute("opacity",segCut(line.dataset.fibre) ? .12 : 1);
}
