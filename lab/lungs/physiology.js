const curves={}, Lung=makeLung(), S=Lung.S;
const {field}=experiment;
const phase=field("phase","Activity",{rest:"Rest",exercise:"Exercise",sleep:"Sleep",meal:"After a meal"},"rest");
const altitude=field("altitude","Altitude",[0,8848,50],0,"m");
const resistance=field("resistance","Airway resistance",[.5,4,.1],1,"×");
const compliance=field("compliance","Compliance",[.4,2,.1],1,"×");
const bicarbonate=field("bicarbonate","Bicarbonate",[6,40,.5],24,"mmol/L");
const carbon=field("carbon","Inhale 5% CO₂",null,false);
const steps=1000,volumes=new Float64Array(steps),flows=new Float64Array(steps);
let duration,peak,trough;
function prepare(pair,id,alt,acid,co2,C,R){
  const s=pair.S;
  const key=[phase.value,id,alt,acid,co2].join("/");
  if(pair.key===key){
    Object.assign(s,pair.initial,{user:{C,R}});
    return;
  }
  Object.assign(s,makeLung().S,{alt,hco3m:acid,co2,user:{C,R}});
  pair.setCond(id);
  // Iterate rate and gas stores together since dead space depends on rate.
  for(let i=0;i<4;i++){pair.settle();pair.newBreath()}
  pair.key=key;
  pair.initial={...s};
}
function settle(){
  prepare(Lung,$("#condition").value,+altitude.value,+bicarbonate.value,carbon.checked,+compliance.value,+resistance.value);
  duration=S.T;
  S.airwayScale=clamp(Math.pow(2/(Lung.cond().R*S.user.R),.45),.35,1.35);
  // Sample at bin centres so the last point stays inside this breath.
  for(let b=0;b<20;b++){
    S.tb=-duration/steps/2;
    peak=trough=0;
    for(let i=0;i<steps;i++){
      Lung.mechanics(duration/steps);
      volumes[i]=S.V;
      flows[i]=S.flow;
      if(S.V>volumes[peak]) peak=i;
      if(S.V<volumes[trough]) trough=i;
    }
    Lung.newBreath();
  }
}
function sample(t){
  const i=Math.round(t/duration*steps)%steps;
  S.V=volumes[i];
  S.flow=i===peak || i===trough ? 0 : flows[i];
}
const healthy=makeLung();
function reportBreath(){
  const f=Lung.forced();
  const stats={
    "Breaths/min":S.f.toFixed(1),"Tidal volume":Math.round((volumes[peak]-volumes[trough])*1000)+" mL",
    "Ventilation":S.VE.toFixed(1)+" L/min","PaO₂":Math.round(S.PaO2)+" mmHg",
    "PaCO₂":Math.round(S.PaCO2)+" mmHg","SaO₂":(100*S.SaO2).toFixed(1)+"%","Blood pH":S.pH.toFixed(2)
  };
  if(experiment.compare){
    prepare(healthy,"healthy",0,24,false,1,1);
    stats["Healthy SaO₂"]=(100*healthy.S.SaO2).toFixed(1)+"%";
    stats["Healthy ventilation"]=healthy.S.VE.toFixed(1)+" L/min";
  }
  experiment.report(stats,"Gas values show steady breathing."+(experiment.compare?" Healthy values use the same activity at sea level.":""));
  $("#zones").innerHTML=S.zones.map(z=>'<tr><th scope="row">'+z.name+'</th><td>'+z.VA.toFixed(2)+'</td><td>'+z.Q.toFixed(2)+'</td><td>'+z.vq.toFixed(2)+'</td></tr>').join("");
  const curve=data=>"M"+data.pts.filter((_,i)=>i%4===0).map(([v,q])=>(32+v*72).toFixed(1)+","+(138-q*12).toFixed(1)).join(" ");
  $("#forced").setAttribute("d",curve(f));
  $("#baseline").setAttribute("d",experiment.compare?curve(healthy.forced()):"");
  $("#results").textContent="FEV₁ "+f.fev1.toFixed(2)+" L · FVC "+f.fvc.toFixed(2)+" L · FEV₁/FVC "+Math.round(100*f.fev1/f.fvc)+"%"+(experiment.compare?" · Dashed curve shows healthy lungs.":"");
}
function trace(){
  const show=S.man?.stage===2;
  $("#cursor").style.display=show?"":"none";
  if(show){
    $("#cursor").setAttribute("cx",32+72*(Lung.cond().tlc-Lung.cond().frc-S.V));
    $("#cursor").setAttribute("cy",138+12*S.flow);
  }
  $("#spiroBtn").textContent=S.man?["Inhaling…","Holding…","Exhaling…","Recovering…"][S.man.stage]:"Run spirometry";
  $("#spiroBtn").disabled=!!S.man;
}
