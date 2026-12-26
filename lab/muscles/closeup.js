arrive();
read();
buildEc();
const sarcomere=createSarcomere($("canvas"));
// The page's thin filament slides up to 60 px. That is the 2.85 to 2.3 µm of its anatomy figure.
const lengthNow=()=>slOf(-E.off/60);
const samples=[], WINDOW=.6;
let healthy;
function sync(dt){
  sarcomere.setPose(lengthNow(),E,dt,E.apAt===undefined?9:(ecFigT-E.apAt)/.3);
  const now=ecNow(), words=now.att<.03?"Relaxed":P.atp<5?"Locked":now.att>.25?"Pulling":"Partly working";
  if($("output").textContent!==words) $("output").textContent=words;
}
function trace(){
  const svg=$("#trace");
  svg.replaceChildren();
  const x=t=>70+400*(1-(E.state.t-t)/WINDOW), rows=[["Calcium","--ca",52,2.4,1],["Force","--mus",116,1.1,2]];
  for(const [name,color,y,top,i] of rows){
    el("path",{d:`M70 ${y}H470`,stroke:"var(--line-strong)"},svg);
    el("text",{x:0,y:y-14},svg).textContent=name;
    const d=samples.map((s,n)=>(n?"L":"M")+x(s[0]).toFixed(1)+" "+(y-42*clamp(s[i]/top)).toFixed(1)).join("");
    if(d) el("path",{d,fill:"none",stroke:"var("+color+")","stroke-width":2},svg);
  }
  el("text",{x:70,y:140},svg).textContent="−"+WINDOW+" s"; el("text",{x:470,y:140,"text-anchor":"end"},svg).textContent="now";
}
// The same impulses in a healthy fibre, averaged once it has settled.
function reference(stim){
  const K=ecConsts(DEFAULTS), s=ecInit(K), period=stim==="tetanus"?.02:stim==="twitch"?.2:Infinity, mean={ca:0,th:0,att:0,force:0,atp:0};
  let next=0, n=0;
  for(let i=0;i<4000;i++){
    const t=i*.0005, spike=t>=next;
    if(spike) next+=period;
    if(period===Infinity) next=Infinity;
    ecStep(s,K,.0005,spike&&period!==Infinity);
    if(i<2000) continue;
    n++;
    mean.ca+=s.ca;mean.th+=s.th;mean.att+=s.A1+s.A2+s.R;mean.force+=(s.A2+FORCE_R*s.R)/XB_NORM.force;mean.atp+=s.atpUse;
  }
  for(const k in mean) mean[k]/=n;
  return mean;
}
const show=s=>({"Calcium inside":f2(s.ca)+" µM","Troponin on":f0(s.th*100)+"%","Heads attached":f0(s.att*100)+"%","Force":f0(s.force*100)+"%","ATP per head":f1(s.atp)+" /s"});
function report(){
  const stats={"Sarcomere length":f2(lengthNow())+" µm",...show(ecNow())};
  if(experiment.compare) for(const [k,v] of Object.entries(show(healthy))) stats["Healthy average · "+k.toLowerCase().replace("atp","ATP")]=v;
  experiment.report(stats,P.mh?(P.dan?"The drug shuts the leaky calcium channels, so the muscle relaxes.":"Calcium won’t stop pouring out, so the heads keep pulling without a nerve impulse."):
    P.atp<5?"Without ATP the myosin heads stay stuck to actin, so the muscle can’t relax or be stretched.":
    P.atp<30?"Without enough ATP the heads let go slowly and calcium is pumped back slowly, so the muscle relaxes late.":
    "Each head grabs, pulls and lets go when a new ATP arrives. The A band keeps its length while the I bands narrow.");
}
let built="";
function change(stim){
  V.stim=stim;
  read();
  const key=[P.atp,P.mh,P.dan].join();
  // The page starts its figure afresh when the fibre changes. Keep where the filament had slid to.
  if(built!==key){const off=built?E.off:0;built=key;buildEc();E.off=off;samples.length=0}
  healthy=reference(stim);
  eFig.classList.toggle("hide-labels",!sarcomere.cam.labels);
  sync(0); report(); trace(); carry("index");
}
let wait=0;
sarcomere.advance=dt=>{
  if(!dt) return;
  animateEc(dt);
  const now=ecNow();
  samples.push([E.state.t,now.ca,now.force]);
  while(samples[0][0]<E.state.t-WINDOW) samples.shift();
  sync(dt);
  if((wait-=dt)<0){wait=.25;report();trace()}
};
sarcomere.tick=sarcomere.advance;
mount(sarcomere,eFig,change,()=>{});
steady(sarcomere,20);
for(const [id,text] of Object.entries({actin:"Actin",myosin:"Myosin",crossbridge:"Myosin heads",sr:"SR",ryr1:"RyR1",serca:"SERCA pumps"})) sarcomere.labels.find(l=>l.id===id).text=text;
cameraRow(sarcomere);
$("[data-layer=signals]").textContent="Calcium & ATP";
$("[data-layer=labels]").addEventListener("click",()=>eFig.classList.toggle("hide-labels",!sarcomere.cam.labels));
matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>{const {off,state}=E;buildEc();E.off=off;E.state=state;sarcomere.rebuild();experiment.refresh()});
