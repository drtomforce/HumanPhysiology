const {field,primary,box}=experiment;
$("main").append(box);
const bend=field("bend","Elbow angle",[0,130,1],90,"°");
const kg=field("kg","Weight in hand",[0,6,.5],3,"kg");
const palm=field("palm","Palm",{up:"Up",down:"Down"},"up");
const train=field("train","Training",{none:"Untrained",strength:"12 weeks of weights"},"none");
const bed=field("bed","Days in bed",[0,60,1],0,"days");
const center={c:[0,0,0],least:30,r:30};
const {model,segment,plate,arch}=jointStage(center);
model.cam.pitch=-27;
model.parts={
  blade:["Shoulder blade","Both heads start here."],
  clavicle:["Clavicle","The collarbone meets the top of the shoulder blade."],
  humerus:["Humerus","The upper arm bone runs from the shoulder to the elbow."],
  ulna:["Ulna","Its hook forms the point of the elbow. The radius crosses it as the palm turns down."],
  long:["Long head","Follow its slender tendon back to the shoulder blade."],
  short:["Short head","The two heads taper into a common tendon."],
  tendon:["Tendon","The pull here turns the forearm about the elbow."],
  radius:["Radius","The lower tendon stays on this bone as you turn the palm."],
  hand:["Hand","The thumb changes sides when you turn the palm."],
  load:["Weight","Its downward pull has the longest lever when the forearm is horizontal."]
};
model.hint="Choose a structure to follow it as the elbow bends.";
const bone=R3D.rgb("#dac49d"),cord=R3D.rgb("#98bdd1"),skin=R3D.rgb("#d99b76");
const muscle=[0,0,0],steel=R3D.rgb("#428e91");
const rounded=[[0,0],[.08,.85],[.25,1],[.75,1],[.92,.85],[1,0]];
const shaft=[[0,0],[0,1],[1,1],[1,0]];
const origin=[0,0,0];
// Profile of the scapula, scapular spine, acromion and coracoid.
plate("blade",[[-9,17,-6,0,0],[-8.8,19,-6,1.3,.55],[-7,25,-5,3.8,.72],
  [-5.7,30,-4,5.4,1],[-6,32,-4,4.2,.7],[-8,33,-5,0,0]],bone);
arch("blade",[[-10,29,-4],[-5,30,-2],[-2,32,0],[0,33,1.5],[1,33,1]],.78,bone);
arch("blade",[[-2,29,-4],[-1,31,-2],[1.8,31,-1.7],[2.5,30,-1.7]],.68,bone);
arch("clavicle",[[.6,33,1],[1.2,33,-2],[3,32,-7],[2,31.5,-12]],.77,bone);
segment("humerus",[[0,0],[.03,1.85],[.08,2.25],[.14,1.6],[.26,1.25],[.58,1.1],
  [.81,1.2],[.93,1.65],[.97,1.9],[1,0]],bone,1.15)([-.5,32.1,-.5],[-.65,-.8,0]);
segment("humerus",rounded,bone)([-.6,.1,-2.5],[-.6,.1,2.55],1.26);
const ulna=segment("ulna",[[0,0],[.05,1.28],[.1,1.32],[.25,.93],[.75,.65],[.94,.63],[.98,.83],[1,0]],bone);
const hook=segment("ulna",rounded,bone);
segment("",[[0,0],[.04,3.8],[.13,5],[.45,5.6],[.7,5.2],[.93,3.7],[1,0]],bone)([1,35,0],origin);
const sleeve=segment("",[[0,0],[.08,3.8],[.27,4.4],[.7,3],[.97,2.4],[1,0]],bone);
const radius=segment("radius",[[0,0],[.04,1.4],[.1,1],[.18,1.25],[.3,.85],[.73,.8],[.95,1.65],[1,0]],bone);
const tendon=segment("tendon",shaft,cord,.7);
const heads=[-1,1].map(side=>{
  const id=side<0?"short":"long";
  const start=[2.6+side*.55,side<0?27:25,side*1.75];
  if(side<0) segment(id,shaft,cord)([2.5,30,-1.7],start,.39);
  else arch(id,[[-1,31.4,-2.1],[-.35,32.5,.1],[1.8,30.5,1.2],start],.39,cord);
  const belly=segment(id,[[0,.25],[.12,.66],[.3,.93],[.5,1],[.65,.96],[.8,.78],[.94,.46],[1,.18]],muscle,.72);
  return {start,belly};
});
const hand=segment("hand",rounded,skin,.84),thumb=segment("hand",rounded,skin);
const handle=segment("load",shaft,steel);
const plates=[segment("load",rounded,steel),segment("load",rounded,steel)];
const state=model.state={};
const points=Array.from({length:28},()=>[0,0,0]);
let nextPoint;
function point(x,y,z){
  const p=points[nextPoint++];
  p[0]=x;p[1]=y;p[2]=z;return p;
}
const {sin,cos,hypot,sqrt,PI}=Math;
let lastReading=-1,angle=90,mode="hold",size=capacity(P);
function pose(){
  const a=angle*PI/180,s=sin(a),c=cos(a),up=palm.value==="up"?1:-1;
  // Along the forearm, across it towards the palm, and across the grip.
  nextPoint=0;
  const at=(d,p=0,z=0)=>point(d*s+p*c,-d*c+p*s,z);
  const insert=at(4.5,up===1 ? .65 : -.32,up===1?1:.5),join=point(3.2,7+3.1*(1-c),0);
  // The ulna stays on the hinge. In pronation the radius passes in
  // front of it and ends on the opposite side of the wrist.
  const wrist=at(27,up===1?0:1.5,up===1?1.45:-2.7);
  ulna(at(-.6,-1.55,-1.25),at(27,up===1?0:-1.35,-1.15));
  hook(at(-1.85,-1.7,-1.25),at(1.7,-1.35,-1.25),.94);
  radius(at(0,0,1),wrist);
  sleeve(at(-2),at(29));
  hand(at(26),at(35),3.1);
  thumb(at(28,1.5*up,2*up),at(32,3*up,1.6*up),1.25);
  handle(at(32,0,-6),at(32,0,6),.85);
  const load=+kg.value;
  plates[0](at(32,0,-7),at(32,0,-4),2+load*.48);
  plates[1](at(32,0,4),at(32,0,7),2+load*.48);
  if(!load) for(const m of model.meshes) if(m.part==="load") m.hp.fill(0);
  const label=model.labels?.find(l=>l.id==="load");
  if(label && !load) label.shown=false;
  if(state.load!==load) model.focusPart(model.selected);
  state.load=load;
  const length=tendon(join,insert,.7);
  const arm=Math.abs(insert[0]*join[1]-insert[1]*join[0])/length;
  const reach=32*s,force=load*9.81*reach/arm;
  const effort=force*(mode==="lift" ? 1.15 : mode==="lower" ? .75 : 1)/600;
  const share=recruited(effort/size.strength);
  const tint=model.cam.signals?share:0;
  muscle[0]=248-73*tint;muscle[1]=192-143*tint;muscle[2]=168-113*tint;
  for(const {start,belly} of heads){
    const l=hypot(start[0]-join[0],start[1]-join[1],start[2]);
    belly(start,join,2.05*sqrt(size.mass*(start[1]-7)/l));
  }
  center.c[0]=14*s-3;center.c[1]=16-18*Math.max(0,c);
  center.least=Math.max(26+14*Math.max(0,c),28*s+5);
  state.angle=angle;state.arm=arm;state.reach=reach;
  state.force=force;state.share=share;state.effort=effort;
}
function report(){
  const {arm,reach,force,share,effort}=state;
  const stats={"Elbow":f0(angle)+"°","Load arm":f1(reach)+" cm","Tendon arm":f1(arm)+" cm","Biceps force":f0(force)+" N","Active units":f0(100*share)+"%","Muscle size":f0(size.mass*100)+"%"};
  if(experiment.compare) stats["Untrained · active"]=f0(100*recruited(effort))+"%";
  experiment.report(stats,effort>size.strength?"The required pull exceeds this model’s capacity.":mode==="hold"?"Choose Lift or Lower slowly, then press Play.":"At the same angle the pull balances the same weight. Lowering uses fewer motor units in this example.");
  $("output").textContent=stats.Elbow+" · "+stats["Biceps force"]+" · "+stats["Active units"]+" active";
}
function change(value){
  mode=value;angle=+bend.value;
  P.train=train.value;P.bed=+bed.value;size=capacity(P);
  $("#zoom").href="index.html?train="+P.train+"&bed="+P.bed;
  pose();report();
}
model.tick=dt=>{
  if(!dt||mode==="hold") return;
  angle=clamp(angle+dt*(mode==="lift"?35:-20),0,130);
  pose();
};
model.advance=dt=>{
  if(!dt||mode==="hold") return;
  model.tick(dt);
  if(lastReading!==Math.round(angle)){
    lastReading=Math.round(angle);bend.value=lastReading;bend.sync();report();
  }
  if(angle===0||angle===130) $("#play").click();
};
mountJoint(model,change,bend,130,"lift","lower",v=>v==="lift"?1:-1,pose);
