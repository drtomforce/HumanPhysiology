const {field,box}=experiment;
$("main").append(box);
const bend=field("bend","Knee flexion",[0,90,1],55,"°");
const kg=field("kg","Load per leg",[0,35,1],10,"kg");
const kneecap=field("kneecap","Kneecap leverage",null,true);
const outer=field("outer","Show rectus femoris",null,true);
const train=field("train","Training",{none:"Untrained",strength:"12 weeks of weights"},"none");
const bed=field("bed","Days in bed",[0,60,1],0,"days");
const center={c:[0,0,0],least:48,r:48};
const {model,segment,plate}=jointStage(center);
model.cam.pitch=-35;model.cam.yaw=139;
model.parts={
  pelvis:["Pelvis","Rectus femoris starts above the hip."],
  femur:["Thigh bone","Three of the four heads start on this bone."],
  rectus:["Rectus femoris","Hide this outer head to see the one below."],
  deep:["Vastus intermedius","The deep head lies between rectus femoris and the bone."],
  medial:["Vastus medialis","The inner head joins the common tendon."],
  lateral:["Vastus lateralis","The outer head joins the same tendon."],
  tendon:["Tendon","Follow the pull through the kneecap to the shin."],
  patella:["Kneecap","This keeps the line of pull away from the knee axis."],
  tibia:["Shin bone","The attachment below the kneecap moves with the shin."],
  fibula:["Fibula","The slender bone on the outer side of the shin ends at the outer ankle."],
  load:["Load","At the ankle for a seated extension, at the hip for standing and sitting."]
};
model.hint="Turn the knee to see the heads meet. Hide rectus femoris to look underneath.";
const bone=R3D.rgb("#dac49d"),cord=R3D.rgb("#98bdd1"),muscle=[0,0,0];
const shaft=[[0,0],[0,1],[1,1],[1,0]];
const limb=[[0,0],[.08,.88],[.3,1],[.6,.88],[.95,.7],[1,0]];
const thigh=segment("",limb,bone),leg=segment("",limb,bone);
// The pelvis remains upright as the femur swings beneath the hip.
const pelvis=plate("pelvis",[[-3,-4,5,0,0],[-2,-2,5,2.7,1.55],[0,1,5,4.4,2],
  [0,4,5,4.9,1.5],[-1,8,4,7.6,1.1],[-1,11,3,7.8,1.25],[-2,13,3,4.7,.85],[-3,13.6,3,0,0]],bone);
const fibula=segment("fibula",[[0,0],[.03,1],[.08,1.14],[.16,.68],[.77,.52],[.94,.78],[.98,.92],[1,0]],bone);
const femur=segment("femur",[[0,0],[.05,3.2],[.12,3],[.21,1.7],[.78,1.55],[.94,2.7],[1,0]],bone);
const condyles=[segment("femur",limb,bone),segment("femur",limb,bone)];
const neck=segment("femur",shaft,bone),ball=segment("femur",limb,bone);
const shin=segment("tibia",[[0,0],[.05,2.9],[.16,2.3],[.32,1.55],[.85,1.2],[.96,2],[1,0]],bone);
const upper=segment("tendon",shaft,cord,1.7),lower=segment("tendon",shaft,cord,1.55);
const cap=segment("patella",[[0,0],[.12,.7],[.35,1],[.6,1],[.87,.76],[1,0]],R3D.rgb("#e1b273"),1.8);
const weight=segment("load",shaft,R3D.rgb("#418985"));
const heads=[["deep",2.9,33,0,1.55],["lateral",1,35,-3,2.55],["medial",1,32,3,2.3],["rectus",5.9,42,0,1.9]].map(([id,x,y,z,r])=>({
  id,x,y,z,r,root:segment(id,shaft,cord),
  belly:segment(id,[[0,.24],[.14,.73],[.34,.97],[.54,1],[.75,.86],[.92,.55],[1,.21]],muscle,1.18)
}));
const {sin,cos,hypot,sqrt,PI}=Math;
const state=model.state={},points=Array.from({length:54},()=>[0,0,0]);
let index,angle,mode,size;
const direction=v=>v==="lift"||v==="stand"?-1:1;
function pose(){
  const a=angle*PI/180,standing=mode==="stand"||mode==="sit";
  const c=standing?cos(a):0,s=standing?sin(a):1;
  index=0;
  // Thigh coordinates rotate about the knee. In a chair the thigh is
  // horizontal. To rise, keep the shin vertical instead.
  function at(x,y,z=0){
    const p=points[index++];
    p[0]=x*c-y*s;p[1]=x*s+y*c;p[2]=z;
    return p;
  }
  const along=(d,r=0,z=0)=>at(r*cos(a)-d*sin(a),-d*cos(a)-r*sin(a),z);
  const hip=at(0,40),ankle=along(38),pelvicOrigin=at(0,40,4.5);
  pelvicOrigin[0]+=4.2;pelvicOrigin[1]+=3.6;
  pelvis(1,0,hip[0],hip[1]);
  neck(at(0,37),at(0,40,3.7),1.55);
  ball(at(0,40,1.4),at(0,40,5.7),2.02);
  condyles[0](at(-.7,-1.65,-1.85),at(-.7,4,-1.85),1.68);
  condyles[1](at(-.7,-1.65,1.85),at(-.7,4,1.85),1.68);
  fibula(along(2,-.55,-2.8),along(41,-.5,-2.28));
  femur(at(0,-.8),hip);
  shin(along(-.5),along(40));
  thigh(at(2,44),at(1,-2),7.6);
  leg(along(-2),along(41),5);
  const reach=standing?Math.abs(hip[0]):Math.abs(ankle[0]);
  const load=+kg.value;
  weight(standing?at(0,38):along(34),standing?at(0,42):along(38),load?3+load/12:0);
  // Patella rides on the bisector of the two bones. Both tendon ends
  // and the middle of the patella use exactly the same point.
  const radius=kneecap.checked?5.3:3.85;
  const x=radius*cos(a/2),y=-radius*sin(a/2);
  const pivot=at(x,y),join=at(4.5,10-3*sin(a/2)),insert=along(7,1.85);
  cap(at(x-2*sin(a/2),y-2*cos(a/2)),at(x+2*sin(a/2),y+2*cos(a/2)),kneecap.checked?1:0);
  upper(join,pivot,.68);
  const length=lower(pivot,insert,.62);
  const arm=Math.abs(pivot[0]*insert[1]-pivot[1]*insert[0])/length;
  const force=load*9.81*reach/arm;
  const effort=force*(mode==="hold"?1:direction(mode)<0?1.15:.75)/3000;
  const share=recruited(effort/size.strength),t=model.cam.signals?share:0;
  muscle[0]=248-73*t;muscle[1]=192-143*t;muscle[2]=168-113*t;
  for(const h of heads){
    const start=at(h.x,h.y,h.z);
    const hidden=h.id==="rectus"&&!outer.checked;
    h.root(h.id==="rectus"?pelvicOrigin:at(.7,h.y+1,h.z/3),start,hidden?0:.65);
    const l=hypot(start[0]-join[0],start[1]-join[1],h.z);
    h.belly(start,join,hidden?0:h.r*sqrt(size.mass*(h.y-10)/l));
  }
  center.c[0]=(hip[0]+ankle[0])/2;center.c[1]=(hip[1]+ankle[1])/2;
  center.least=57-12*sin(a);
  state.angle=angle;state.arm=arm;state.reach=reach;state.force=force;state.share=share;state.effort=effort;
}
function report(){
  const {arm,reach,force,share,effort}=state;
  const stats={"Knee flexion":f0(angle)+"°","Load arm":f1(reach)+" cm","Tendon arm":f1(arm)+" cm","Quadriceps force":f0(force)+" N","Active units":f0(100*share)+"%","Muscle size":f0(size.mass*100)+"%"};
  if(experiment.compare) stats["Untrained · active"]=f0(100*recruited(effort))+"%";
  experiment.report(stats,effort>size.strength?"The required pull exceeds this model’s capacity.":mode==="sit"||mode==="stand"?"The load acts at the hip. The shin stays upright.":"The load acts at the ankle. Switch off kneecap leverage to bring the tendon closer to the joint.");
  $("output").textContent=stats["Knee flexion"]+" · "+stats["Quadriceps force"]+" · "+stats["Active units"]+" active";
}
function change(value){
  mode=value;angle=+bend.value;
  P.train=train.value;P.bed=+bed.value;size=capacity(P);
  $("#zoom").href="index.html?train="+P.train+"&bed="+P.bed;
  pose();report();
  model.focusPart(model.selected);
}
model.tick=dt=>{
  if(!dt||mode==="hold") return;
  angle=clamp(angle+dt*direction(mode)*28,0,90);
  pose();
};
model.advance=dt=>{
  if(!dt||mode==="hold") return;
  model.tick(dt);
  if(+bend.value!==Math.round(angle)){bend.value=Math.round(angle);bend.sync();report()}
  if(angle===0||angle===90) $("#play").click();
};
mountJoint(model,change,bend,90,"lower","lift",direction,pose);
