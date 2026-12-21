const field=experiment.field;
const clock=field("clock","Time lapse",{off:"Fixed times",test:"Glucose test",meal:"Meal",both:"Both clocks"},"off");
const tt=field("tt","Minutes into glucose test",[0,180,1],120,"min");
const tm=field("tm","Minutes since meal",[-20,240,1],45,"min");
const si=field("si","Insulin sensitivity",[20,200,5],100,"%");
const beta=field("beta","β-cell function",[0,250,1],100,"%");
const basal=field("basal","Long-acting insulin",[0,40,1],0,"U/day");
const bolus=field("bolus","Rapid insulin",[0,20,1],0,"U");
const cftr=field("cftr","CFTR function",[0,100,1],100,"%");
const glp=field("glp","GLP-1 drug",null,false);
const su=field("su","Sulfonylurea",null,false);
const panc=field("panc","Pancreatitis",null,false);
const pert=field("pert","Enzyme capsules",null,false);
const pancreas=createPancreas($("canvas"));
function graph(){
  const svg=$("#trace");
  svg.replaceChildren();
  const max=Math.ceil(Math.max(Sim.G.gmax,experiment.compare?Sim.HG.gmax:0)/2)*2;
  const x=t=>32+2.35*t, y=v=>126-112*v/max;
  for(const v of [0,max/2,max]){
    el("path",{d:"M32 "+y(v)+"H455",stroke:"var(--line-strong)"},svg);
    el("text",{x:22,y:y(v)+4,fill:"currentColor","text-anchor":"end"},svg).textContent=v;
  }
  for(const t of [0,60,120,180])
    el("text",{x:x(t),y:148,fill:"currentColor","text-anchor":"middle"},svg).textContent=t+" min";
  function curve(m,color,dash){
    let d="";
    m.G.forEach((v,t)=>d+=(t?"L":"M")+x(t)+" "+y(v).toFixed(2));
    el("path",{d,stroke:color,fill:"none","stroke-width":3,"stroke-dasharray":dash},svg);
  }
  curve(Sim.G,"var(--accent)","none");
  if(experiment.compare) curve(Sim.HG,"currentColor","4 5");
  el("path",{d:"M"+x(V.tt)+" 10V126",stroke:"var(--muted)"},svg);
  el("circle",{cx:x(V.tt),cy:y(Sim.G.G[Math.round(V.tt)]),r:5,fill:"var(--vessel)"},svg);
}
let last="", lastShape="";
const flowStep=pancreas.advance;
pancreas.advance=dt=>{
  if(dt && clock.value!=="off"){
    const test=clock.value!=="meal", meal=clock.value!=="test";
    const i=Math.round(V.tt), j=Math.round(V.tm);
    if(test) V.tt=Math.min(TEST,V.tt+dt*10);
    if(meal) V.tm=Math.min(MT1,V.tm+dt*10);
    if(i!==Math.round(V.tt) || j!==Math.round(V.tm)){
      tt.value=Math.round(V.tt); tm.value=Math.round(V.tm);
      tt.sync(); tm.sync();
      report();
    }
    if((!test || V.tt===TEST) && (!meal || V.tm===MT1)) clock.value="off";
  }
  flowStep(dt);
};
clock.oninput=()=>{
  if(["test","both"].includes(clock.value) && +tt.value===TEST) tt.value=0;
  if(["meal","both"].includes(clock.value) && +tm.value===MT1) tm.value=MT0;
  tt.sync(); tm.sync();
};
function change(test){
  Object.assign(P,{test,si:+si.value,beta:+beta.value,basal:+basal.value,bolus:+bolus.value,
    cftr:+cftr.value,glp1:glp.checked,su:su.checked,panc:panc.checked,pert:pert.checked});
  V.tt=+tt.value;V.tm=+tm.value;
  const key=JSON.stringify(P);
  if(last!==key){
    last=key;
    Object.assign(Sim,{G:glucose(P),HG:glucose(refParams()),E:eff(P),J:juice(P),HJ:juice(DEFAULTS)});
  }
  const shape=[P.panc,P.cftr,Sim.E.beta<20].join("/");
  if(lastShape!==shape){
    lastShape=shape;
    buildPanc();
    pancreas.update();
    for(let i=0;i<42;i++) flowStep(.05);
  }
  syncLayers();
  report();
}
function report(){
  graph();
  const j=Sim.J,i=mi(V.tm),g=gNow(Sim.G);
  const stats={"Insulin released":g("S").toFixed(2)+" pmol/kg/min","Glucagon":Math.round(g("N"))+" pg/mL",
    "Digestive juice":j.F[i].toFixed(2)+" mL/min","Bicarbonate":Math.round(j.H[i])+" mmol/L",
    "Duodenal pH":j.pH[i].toFixed(2),"Fat digested · meal":Math.round(j.fatPct)+"%"};
  if(P.test==="clamp") stats["Glucose infusion"]=g("GIR").toFixed(2)+" mg/kg/min";
  if(experiment.compare){
    stats["Healthy glucose"]=Sim.HG.G[Math.round(V.tt)].toFixed(1)+" mmol/L";
    stats["Healthy juice"]=Sim.HJ.F[i].toFixed(2)+" mL/min";
  }
  $("output").textContent="Blood glucose · "+g("G").toFixed(1)+" mmol/L";
  experiment.report(stats,"The glucose test and meal have separate clocks. Use Play to animate flow. Time lapse advances selected clocks by 10 minutes per simulated second.");
}
function syncLayers(){
  pFig.classList.toggle("hide-labels",!pancreas.cam.labels);
  $("#particles").style.display=pancreas.cam.signals?"":"none";
}
mount(pancreas,pFig,change,()=>{});
for(const button of document.querySelectorAll("[data-layer]")) button.addEventListener("click",syncLayers);
