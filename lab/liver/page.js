const field=experiment.field;
const fib=field("fib","Fibrosis stage",[0,4,.5],0);
const fat=field("fat","Liver fat",[2,40,1],3,"%");
const hep=field("hep","Hepatitis",null,false);
const stone=field("stone","Bile duct stone",null,false);
const haem=field("haem","Haemolysis",null,false);
const gilbert=field("gilbert","Gilbert syndrome",null,false);
const fasting=field("fast","Fasting",null,false);
const hours=field("hours","Hours fasting",[0,72,1],14,"h");
const seg=micro?null:field("seg","Couinaud segments",null,false);
const zones=micro?field("zones","Colour zones",null,true):null;
const phases={rest:{hour:10.5,hr:68},meal:{hour:12.75,hr:74},exercise:{hour:17.5,hr:152},sleep:{hour:3,hr:52}};
O.state=O.vitals=()=>phases[experiment.primary.value];
const diagram=micro?bFig:lFig;
const liver=createLiver($("canvas"));
const query=new URLSearchParams(location.search);
V.open=!micro && query.get("cut")==="1";
if(!micro) liver.view=view=>{
  const open=view==="section";
  if(V.open===open) return;
  V.open=open;
  liver.rebuild();
  sync();
};
if(Object.hasOwn(phases,query.get("phase"))) experiment.primary.value=query.get("phase");
for(const [id,c] of Object.entries(experiment.inputs)){
  if(!query.has(id)) continue;
  if(c.type==="checkbox") c.checked=query.get(id)==="1";
  else{c.value=query.get(id);c.sync()}
}
function sync(){
  if(!micro){
    $("#vesselTree").setAttribute("clip-path",V.open?"none":"url(#outsideLiver)");
    $("#veinLabel").style.display=diagram.querySelector('[data-part="caudate"]').style.display=V.open?"":"none";
    for(const b of document.querySelectorAll("[data-view]"))
      b.setAttribute("aria-pressed",(b.dataset.view==="section")===V.open);
    liver.node.setAttribute("aria-label",(V.open?"Liver vessel cutaway":"Whole liver")+". Drag or use arrow keys to rotate.");
  }
  diagram.classList.toggle("hide-labels",!liver.cam.labels);
  $("#particles").style.display=liver.cam.signals?"":"none";
  const values=new URLSearchParams({phase:experiment.primary.value});
  for(const [id,c] of Object.entries(experiment.inputs))
    values.set(id,c.type==="checkbox"?+c.checked:c.value);
  for(const key of micro?["cut","seg"]:["zones"]) if(query.has(key)) values.set(key,query.get(key));
  if(!micro) values.set("cut",+V.open);
  values.set("labels",+liver.cam.labels);values.set("signals",+liver.cam.signals);
  $("#link").href=(micro?"index":"closeup")+".html?"+values;
}
function balance(p){
  const svg=$("#balance");
  svg.replaceChildren();
  const width=448*p.Ql/p.Qp;
  const text=(x,y,t)=>el("text",{x,y,fill:"currentColor","font-size":15},svg).textContent=t;
  text(10,21,"Portal inflow · "+p.Qp.toFixed(2)+" L/min");
  el("rect",{x:10,y:34,width,height:19,fill:C("--portal")},svg);
  el("rect",{x:10+width,y:34,width:448-width,height:19,fill:"#be762b"},svg);
  text(10,80,"Through liver · "+p.Ql.toFixed(2)+" L/min");
  text(255,80,"Bypass · "+(p.Qp-p.Ql).toFixed(2)+" L/min");
}
let key="";
function change(phase){
  Object.assign(P,{fib:+fib.value,fat:+fat.value,hep:hep.checked,stone:stone.checked,
    haem:haem.checked,gilbert:gilbert.checked,fast:fasting.checked});
  hours.disabled=!P.fast;
  Object.assign(V,{tf:+hours.value,seg:!!seg?.checked,zones:!!zones?.checked});
  const state=JSON.stringify([P,phase,V.tf,V.seg,V.zones]);
  if(state!==key){
    key=state;
    Sim.func=liverFunc(P);
    Sim.port=portal(P,phase);Sim.hport=portal(DEFAULTS,phase);
    Sim.B=bile(P,Sim.func);Sim.HB=bile(DEFAULTS,1);
    Sim.M=metab(P,Sim.func);
    if(micro) buildLobule();else buildLiver();
    for(const id of ["ascites","varices","couinaud"]){
      const b=$("#parts [value="+id+"]");
      if(!b) continue;
      b.hidden=!diagram.querySelector('[data-part="'+id+'"]');
      if(b.hidden && b.getAttribute("aria-pressed")==="true") b.click();
    }
    liver.rebuild();
    // Distribute markers in advance so the paused and reduced-motion views are informative.
    const signals=liver.cam.signals;
    liver.cam.signals=true;
    for(let i=0;i<80;i++) liver.advance(.05);
    liver.cam.signals=signals;
  }
  sync();
  const p=Sim.port,b=Sim.B;
  balance(p);
  const stats={"Portal gradient":p.hvpg.toFixed(1)+" mmHg","Shunted":Math.round(p.shunt*100)+"%",
    "Portal supply":p.Ql.toFixed(2)+" L/min","Hepatic artery":p.Qa.toFixed(2)+" L/min",
    "Bile reaching gut":Math.round(100*b.toGut)+"%","Bilirubin":Math.round(b.total)+" µmol/L",
    "Conjugated":Math.round(b.cb)+" µmol/L","Glycogen":Math.round(Sim.M.gly[metIndex(Sim.M,O.state().hour)])+" g"};
  if(experiment.compare){
    stats["Healthy gradient"]=Sim.hport.hvpg.toFixed(1)+" mmHg";
    stats["Healthy bilirubin"]=Sim.HB.total.toFixed(0)+" µmol/L";
  }
  $("output").textContent="Liver blood flow · "+p.total.toFixed(2)+" L/min";
  experiment.report(stats,[(p.hvpg>=12?"Portal pressure is high enough for varices and ascites in this model.":p.hvpg>=10?"Collateral veins carry blood around the liver.":""),
    P.stone?"Bile backs up above the stone.":"",micro?"Blood travels inward and bile travels outward.":"Use the back view to inspect the caudate lobe."].filter(Boolean).join(" "));
}
mount(liver,diagram,change,()=>{});
for(const button of document.querySelectorAll("[data-layer]")){
  button.addEventListener("click",sync);
  if(query.get(button.dataset.layer)==="0" && button.getAttribute("aria-pressed")==="true") button.click();
}
