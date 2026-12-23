// The gut's inputs are shared by the whole tract and the wall, and travel in the link between them.
const field=experiment.field;
const PH={rest:"Rest",exercise:"Exercise",sleep:"Sleep"};
const inputs={
  time:field("time","Minutes since the meal",[-30,720,5],60,"min"),
  icc:field("icc","Pacemaker cells (ICC)",[20,100,5],100,"%"),
  coeliac:field("coeliac","Coeliac damage",[0,100,5],0,"%"),
  phase:field("phase","Activity",PH,"rest"),
  hp:field("hp","Stomach lining",{none:"Healthy",hpylori:"H. pylori",nsaid:"NSAID painkillers"},"none"),
  opioid:field("opioid","Opioid",null,false),
  glp1:field("glp1","GLP-1 drug",null,false),
  ppi:field("ppi","Acid blocker (PPI)",null,false),
  cholera:field("cholera","Cholera",null,false)
};
const query=new URLSearchParams(location.search);
for(const [id,c] of Object.entries(experiment.inputs)){
  if(!query.has(id)) continue;
  if(c.type==="checkbox") c.checked=query.get(id)==="1";
  else{ c.value=query.get(id); c.sync?.(); }
}
let solved="";
// Runs the 12-hour model only when an input to it has changed. Returns whether it did.
function solve(){
  Object.assign(P,{icc:inputs.icc.value/100,coeliac:inputs.coeliac.value/100,hp:inputs.hp.value,
    opioid:inputs.opioid.checked,glp1:inputs.glp1.checked,ppi:inputs.ppi.checked,cholera:inputs.cholera.checked});
  phase=inputs.phase.value;
  const key=JSON.stringify([P,phase]);
  if(key===solved) return false;
  solved=key;
  recompute();
  return true;
}
function carry(page,extra){
  const values=new URLSearchParams(extra);
  for(const [id,c] of Object.entries(experiment.inputs)) values.set(id,c.type==="checkbox"?+c.checked:c.value);
  $("#link").href=page+".html?"+values;
}
const hours=m=>m<0?"Meal in "+Math.round(-m)+" min":(m>=60?Math.floor(m/60)+" h ":"")+(m<60||Math.round(m%60)?Math.round(m%60)+" min ":"")+"after eating";
