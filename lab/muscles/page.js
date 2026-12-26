training();
arrive();
const HOUR={sleep:3,rest:12,exercise:17.5};   // the hour of the body's day that each state stands for
read();
V.labels=true;
buildMus();
const muscle=createMuscle($("canvas"));
let built="";
function sync(){
  const {act,locked}=activation();
  muscle.act=act;
  muscle.setPose(locked?2.35:slOf(act),A.thick);
  muscle.glycogen=clamp(Sim.day.gly/(GLY_PER_KG*MUSCLE_KG*1.6)*1.6);
  const words=locked?"Locked":act>.5?"Pulling hard":act>.15?"Working":act>.03?"Holding still":"Relaxed";
  if($("output").textContent!==words) $("output").textContent=words;
}
function report(){
  const {act,locked}=activation(), show=(C,day)=>({"Blood flow":f1(day.flow)+" L/min","Glycogen":f0(day.gly)+" g","Fibre size":f0(C.mass*100)+"%","Mitochondria":f0(C.mito*100)+"%","Strength":f0(C.strength*100)+"%"});
  const stats={"Sarcomere length":f2(locked?2.35:slOf(act))+" µm","Working now":f0(act*100)+"%",...show(Sim.C,Sim.day)};
  if(experiment.compare) for(const [k,v] of Object.entries(show(Sim.HC,Sim.healthy))) stats["Healthy · "+k.toLowerCase()]=v;
  experiment.report(stats,P.atp<5?"Without ATP the myosin heads stay stuck to actin, so the muscle can’t relax or be stretched.":
    P.mh&&!P.dan?"The muscles are stuck working flat out, so the body overheats fast.":
    P.cramp&&!V.stretch?"Part of the muscle has squeezed on its own and won’t let go. Stretching it gently is the quickest fix.":
    "The figures follow the body’s day: relaxed in sleep, holding posture at rest, and squeezing with every stride in the run.");
}
function change(phase){
  O.phase=phase;
  read();
  Sim.R=run(P);
  Sim.day=dayAt(Sim.R,HOUR[phase],phase); Sim.healthy=dayAt(run(refParams()),HOUR[phase],phase);
  const now=[Sim.C.mass,Sim.C.mito,Sim.C.capil].join();
  if(now!==built){built=now;buildMus();lastSL=0;muscle.rebuild()}
  V.labels=muscle.cam.labels;
  mFig.classList.toggle("hide-labels",!V.labels);
  animateMus(0);
  sync(); report(); carry("closeup");
}
let wait=0;
// The 2D figure's own step moves the clock of both.
muscle.advance=dt=>{
  if(!dt) return;
  clockT+=dt;
  animateMus(dt);
  sync();
  if((wait-=dt)<0){wait=.4;report()}
};
// A step without the 2D figure, for measuring the model by itself.
muscle.tick=dt=>{clockT+=dt;sync()};
mount(muscle,mFig,change,()=>{});
steady(muscle);
// The short names of the 2D figure.
for(const [id,text] of Object.entries({sr:"SR",gto:"Tendon organ",spindle:"Spindle",nuclei:"Nuclei",fascicle:"Fascicles",muscle:"Belly"})) muscle.labels.find(l=>l.id===id).text=text;
cameraRow(muscle);
$("[data-layer=labels]").addEventListener("click",()=>mFig.classList.toggle("hide-labels",!muscle.cam.labels));
matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>{buildMus();lastSL=0;muscle.rebuild();experiment.refresh()});
