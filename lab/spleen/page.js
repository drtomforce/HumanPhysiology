const field=experiment.field;
const len=field("len","Spleen length",[4,24,1],11,"cm");
const hs=field("hs","Membrane loss",[0,10,1],0,"%");
const para=field("para","Malaria-infected cells",[0,10,1],0,"%");
const sickle=field("sickle","Sickle cell disease",null,false);
const splx=field("splx","Spleen removed",null,false);
// Cardiac output in L/min sets the illustrative speed of circulation.
const phases={rest:68*69/1000,meal:74*69/1000,exercise:152*106/1000,sleep:52*74/1000};
const diagram=micro?sFig:aFig;
const spleen=createSpleen($("canvas"));
const query=new URLSearchParams(location.search);
if(Object.hasOwn(phases,query.get("phase"))) experiment.primary.value=query.get("phase");
if(["section","pulp"].includes(query.get("mode"))) V.mode=query.get("mode");
for(const [id,c] of Object.entries(experiment.inputs)){
  if(!query.has(id)) continue;
  if(c.type==="checkbox") c.checked=query.get(id)==="1";
  else{c.value=query.get(id);c.sync()}
}
function sync(){
  diagram.classList.toggle("hide-labels",!spleen.cam.labels);
  $("#particles").style.display=spleen.cam.signals?"":"none";
  const values=new URLSearchParams({phase:experiment.primary.value,mode:V.mode});
  for(const [id,c] of Object.entries(experiment.inputs))
    values.set(id,c.type==="checkbox"?+c.checked:c.value);
  values.set("labels",+spleen.cam.labels);values.set("signals",+spleen.cam.signals);
  $("#link").href=(micro?"index":"closeup")+".html?"+values;
}
Sim.R=filt(DEFAULTS);
function survival(){
  const svg=$("#balance");
  svg.replaceChildren();
  const text=(x,y,t)=>el("text",{x,y,fill:"currentColor","font-size":14},svg).textContent=t;
  text(0,20,"100%");text(17,103,"0%");
  for(let i=0;i<=200;i+=50) text(46+2*i,123,i===100?"100 days":i);
  el("path",{d:"M50 14V99H450",fill:"none",stroke:"currentColor"},svg);
  function curve(f,color,dash){
    const points=Array.from(f.surv,(s,i)=>(50+2*i)+","+(99-85*s).toFixed(2));
    el("polyline",{points:points.join(" "),stroke:color,fill:"none","stroke-width":3,"stroke-dasharray":dash},svg);
  }
  curve(Sim.F,"#d44c67","none");
  if(experiment.compare){
    curve(Sim.R,"currentColor","6 5");
    text(310,16,"Dashed = healthy");
  }
}
let key="";
function change(){
  Object.assign(P,{len:+len.value,hs:+hs.value,para:+para.value,splx:splx.checked,gene:sickle.checked?"sickle":"normal"});
  len.disabled=P.splx;
  if(P.splx) V.mode="whole";
  const state=JSON.stringify([P,V.mode]);
  if(state!==key){
    key=state;seed=1;
    Sim.F=filt(P);
    if(micro){
      buildSlits();
      for(let i=0;i<145;i++) animSlits(.1);
    }else{
      buildAnat();
      for(const b of document.querySelectorAll("[data-view]")){
        b.disabled=P.splx&&b.dataset.view!=="whole";
        b.setAttribute("aria-pressed",b.dataset.view===V.mode);
      }
      for(const b of $("#parts").children){
        const part="[data-part="+b.value+"]";
        b.hidden=V.mode==="pulp"?!$("#pulp "+part):!$("#organ "+part)&&!$("#hilum "+part);
        if(b.hidden&&b.getAttribute("aria-pressed")==="true") b.click();
      }
    }
    spleen.rebuild();
  }
  sync();survival();
  const f=Sim.F;
  const stats={"Effective length":f.lenEff.toFixed(1)+" cm","Platelets pooled":Math.round(f.pool)+"%",
    "Platelets":Math.round(f.plt)+" ×10⁹/L","Red cell lifespan":Math.round(f.life)+" days",
    "Haemoglobin":Math.round(f.hb)+" g/L","Reticulocytes":f.retic.toFixed(1)+"%",
    "Bilirubin":Math.round(f.bili)+" µmol/L","Removed per pass":f.passes?(100*f.perPass).toFixed(2)+"%":"No passes"};
  if(experiment.compare){
    stats["Healthy lifespan"]=Math.round(Sim.R.life)+" days";
    stats["Healthy platelets"]=Math.round(Sim.R.plt)+" ×10⁹/L";
  }
  $("output").textContent="Splenic passes per red cell · "+f.passes.toFixed(1)+"/day";
  experiment.report(stats,f.hj?"Poor clearance leaves nuclear remnants (Howell–Jolly bodies) in circulating red cells.":
    "Activity changes flow speed. A larger spleen holds more platelets, leaving fewer in circulation.");
  $("#guide").textContent=micro?(sDyn.removed?"Filtering is inactive. The wall is shown for reference.":"Trapping is exaggerated for visibility. Use the per-pass value for the modelled removal rate."):
    P.splx?"After removal the vessels end at the former attachment.":V.mode==="pulp"?"Follow the fast route to the sinus or the slower route through the cords.":V.mode==="section"?"Pale islands of white pulp surround small arteries within the red pulp.":"Select Section to see the red pulp and islands of white pulp.";
}
mount(spleen,diagram,change,()=>{});
for(const button of document.querySelectorAll("[data-layer]")){
  button.addEventListener("click",sync);
  if(query.get(button.dataset.layer)==="0" && button.getAttribute("aria-pressed")==="true") button.click();
}
