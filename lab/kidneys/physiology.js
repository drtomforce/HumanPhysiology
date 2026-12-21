const field=experiment.field;
field("map","Mean pressure",[40,180,1],90,"mmHg");
field("aff","Afferent resistance",[.5,2,.05],1,"×");
field("eff","Efferent resistance",[.5,2,.05],1,"×");
field("pbs","Back pressure",[10,30,1],10,"mmHg");
field("glu","Glucose",[95,400,5],95,"mg/dL");
field("adh","ADH response",{normal:"Normal",central:"Central DI",nephro:"Nephrogenic DI",siadh:"SIADH"},"normal");
field("water","Hydration",{base:"Steady state",dry:"12 h without water",load:"1 h after 1 L"},"base");
field("auto","Autoregulation",null,true);
field("loop","Loop diuretic",null,false);
field("sglt2","SGLT2 inhibitor",null,false);
field("acei","ACE inhibitor",null,false);
field("ddavp","Desmopressin · 1 h",null,false);
const prior=new URLSearchParams(location.search);
if(prior.has("kf")){
  experiment.primary.value=+prior.get("kf")===1?"normal":"reduced";
  for(const [id,c] of Object.entries(experiment.inputs)) if(prior.has(id)){
    if(c.type==="checkbox") c.checked=prior.get(id)==="true";
    else {c.value=prior.get(id);c.sync?.()}
  }
}
function urineHex(osm){
  const t=clamp((osm-80)/1000);
  return "#"+[lerp(246,214,t),lerp(240,152,t),lerp(206,40,t)].map(x=>Math.round(x).toString(16).padStart(2,"0")).join("");
}
function updateKidney(key){
  const q=new URLSearchParams({kf:key==="normal"?1:.35});
  for(const [id,c] of Object.entries(experiment.inputs)) q.set(id,c.type==="checkbox"?c.checked:c.value);
  const r=simulateKidney(q),d=Kid.K.D;
  const stats={"Filtration fraction":(100*r.FF).toFixed(1)+"%","Urine flow":d.V.toFixed(2)+" mL/min","Urine concentration":Math.round(d.uosm)+" mOsm/kg","Medullary tip":Math.round(d.tip)+" mOsm/kg","ADH activity":d.adh.toFixed(1)+" pg/mL"};
  if(experiment.compare) stats["Healthy GFR"]=REF_G.G.toFixed(1)+" mL/min";
  experiment.report(stats,"Open Section to follow the gradient from pale to deep gold. Select a cortical filter to follow filtrate through one nephron with these settings.");
  $("a[href^='closeup']").href="closeup.html?"+q;
  return r;
}
