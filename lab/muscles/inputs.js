// The inputs of the whole muscle and of the sarcomere. The shared ones travel in the link between them.
const field=experiment.field;
const inputs={
  atp:field("atp","ATP in the fibre",[0,100,5],DEFAULTS.atp,"%"),
  mh:field("mh","RyR1 variant + anaesthetic gas",null,false),
  dan:field("dan","Dantrolene",null,false)
};
const training=()=>Object.assign(inputs,{
  train:field("train","Training",{none:"Untrained",endurance:"12 weeks of endurance",strength:"12 weeks of weights"},DEFAULTS.train),
  bed:field("bed","Days in bed",[0,60,1],DEFAULTS.bed,"days"),
  cramp:field("cramp","A cramp",null,false),
  stretch:field("stretch","Stretch it",null,false)
});
function arrive(){
  const query=new URLSearchParams(location.search);
  for(const [id,c] of Object.entries(experiment.inputs)){
    if(!query.has(id)) continue;
    if(c.type==="checkbox") c.checked=query.get(id)==="1";
    else{c.value=query.get(id);c.sync?.()}
  }
}
function read(){
  inputs.dan.disabled=!inputs.mh.checked;
  if(!inputs.mh.checked) inputs.dan.checked=false;
  Object.assign(P,{atp:+inputs.atp.value,mh:inputs.mh.checked,dan:inputs.dan.checked});
  if(inputs.bed){
    inputs.stretch.disabled=!inputs.cramp.checked;
    if(!inputs.cramp.checked) inputs.stretch.checked=false;
    Object.assign(P,{train:inputs.train.value,bed:+inputs.bed.value,cramp:inputs.cramp.checked});
    V.stretch=inputs.stretch.checked;
  }
  Sim.C=capacity(P); Sim.HC=capacity(refParams()); Sim.K=ecConsts(P);
}
function carry(page){
  const values=new URLSearchParams({atp:P.atp,mh:+P.mh,dan:+P.dan});
  $("#link").href=page+".html?"+values;
}
