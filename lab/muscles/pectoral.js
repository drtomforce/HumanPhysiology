const {field,box}=experiment;
$("main").append(box);
const bend=field("bend","Shoulder sweep",[0,65,1],35,"°");
const load=field("load","Resistance",[0,100,5],40,"N");
const path=field("path","Movement path",{push:"Push forwards",across:"Across chest"},"across");
const raised=field("raised","Starting arm position",{low:"By the side",high:"Raised"},"low");
const train=field("train","Training",{none:"Untrained",strength:"12 weeks of weights"},"none");
const bed=field("bed","Days in bed",[0,60,1],0,"days");
const center={c:[11,0,8],least:28,r:28};
const {model,segment}=jointStage(center);
model.cam.yaw=-21;model.cam.pitch=14;
model.parts={
  collar:["Collarbone","The upper part starts here."],
  sternum:["Breastbone","Follow the broad inner border of the fan."],
  ribs:["Ribs","The lower part spreads over the front of the ribs."],
  upper:["Upper part","Compare the colour with the arm low and raised."],
  lower:["Lower part","These fibres run up towards the upper arm."],
  tendon:["Tendon","The two parts share an attachment on the arm."],
  arm:["Upper arm","The attachment moves as the shoulder turns."],
  load:["Resistance","The band marks where the transverse load acts."]
};
model.hint="Turn to the side to see the fan pass in front of the ribs.";
const {cos,sin,hypot,sqrt,PI}=Math;
const bone=R3D.rgb("#dac49d"),cord=R3D.rgb("#ebd1a8");
const shaft=[[0,0],[0,1],[1,1],[1,0]];
const shoulder=[19,10,0];
segment("collar",[[0,0],[.08,1.3],[.45,.85],[.9,1.2],[1,0]],bone)([0,12,3],[19,12,0]);
segment("sternum",[[0,0],[.07,1.7],[.4,1.4],[.9,1],[1,0]],bone,.75)([0,13,3],[0,-9,3]);
for(let i=0;i<6;i++){
  const y=9-i*3.1;
  segment("ribs",shaft,bone)([0,y,3],[8,y+.4,2],.76);
  segment("ribs",shaft,bone)([8,y+.4,2],[15,y,-2],.76);
}
segment("",[[0,0],[.08,10],[.32,12],[.8,11],[1,0]],bone,.65)([6,15,0],[6,-13,0]);
const arm=segment("arm",[[0,0],[.07,2.1],[.14,1.85],[.26,1.35],[.77,1.2],[.95,2],[1,0]],bone);
const outline=segment("",[[0,0],[.1,4],[.42,4.7],[.93,3.2],[1,0]],bone);
const resistance=segment("load",shaft,R3D.rgb("#418985"));
const tendon=segment("tendon",shaft,cord,1.45);
const colors={upper:[0,0,0],lower:[0,0,0]};
const bundles=[];
function bundle(id,root,offset){
  const origin=[root[0],root[1],root[2]+2];
  segment(id,shaft,cord)(root,origin,.47);
  const place=segment(id,[[0,.44],[.12,.87],[.31,1.15],[.56,1.1],[.8,.72],[1,.35]],colors[id],.68);
  bundles.push({origin,place,offset});
}
for(let i=0;i<5;i++) bundle("upper",[1.5+1.6*i,12,3-(1.5+1.6*i)*3/19],.45+i*.19);
for(let i=0;i<10;i++) bundle("lower",[i%2?.55:1,10-i*1.86,3],.38-i*.18);
const state=model.state={},points=Array.from({length:24},()=>[0,0,0]);
let angle,mode,size,index;
const direction=v=>v==="return"?-1:1;
function pose(){
  const high=raised.value==="high",push=path.value==="push",rad=PI/180;
  const elevation=(push?(high?55:12)+angle:high?78:26)*rad;
  const azimuth=(push?90:50+angle)*rad;
  const dx=sin(elevation)*cos(azimuth),dy=-cos(elevation),dz=sin(elevation)*sin(azimuth);
  index=0;
  // d points down the arm. The transverse axis n points towards the chest.
  function at(d,n=0,front=0,height=0){
    const p=points[index++];
    p[0]=19+d*dx-n*sin(azimuth);
    p[1]=10+d*dy+height;
    p[2]=d*dz+n*cos(azimuth)+front;
    return p;
  }
  const elbow=at(30),insert=at(7,1),join=at(7,5,3);
  arm(at(-2),elbow);outline(at(-4),at(31));
  resistance(at(27),at(29),+load.value?3.5:0);
  const length=tendon(join,insert,1.4);
  // Perpendicular distance to the tendon line via the triangle area.
  const x=insert[0]-19,y=insert[1]-10,z=insert[2];
  const u=join[0]-insert[0],v=join[1]-insert[1],w=join[2]-insert[2];
  const lever=hypot(y*w-z*v,z*u-x*w,x*v-y*u)/length;
  const force=+load.value*28/lever;
  const effort=force*(mode==="hold"?1:mode==="out"?1.15:.75)/(900*size.strength);
  const fraction=high ? .32 : .68;
  state.upper=recruited(effort*fraction*2);
  state.lower=recruited(effort*(1-fraction)*2);
  state.share=(state.upper+state.lower)/2;
  for(const id of ["upper","lower"]){
    const t=model.cam.signals?state[id]:0,m=colors[id];
    m[0]=248-73*t;m[1]=192-143*t;m[2]=168-113*t;
  }
  for(const b of bundles){
    const p=b.origin,q=at(7,5,3,b.offset);
    const l=hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);
    b.place(p,q,sqrt(size.mass*14/l));
  }
  center.c[0]=Math.max(9,elbow[0]/2);center.c[1]=Math.min(7,(elbow[1]+6)/3);
  center.c[2]=elbow[2]/2;
  center.least=high?28:25;
  state.angle=angle;state.arm=lever;state.force=force;state.effort=effort;
}
function report(){
  const {arm,force,upper,lower,share,effort}=state;
  const stats={"Sweep":f0(angle)+"°","Tendon arm":f1(arm)+" cm","Muscle force":f0(force)+" N","Active units":f0(100*share)+"%","Upper active":f0(100*upper)+"%","Lower active":f0(100*lower)+"%"};
  if(experiment.compare) stats["Untrained · active"]=f0(50*(recruited(effort*size.strength*1.36)+recruited(effort*size.strength*.64)))+"%";
  experiment.report(stats,"Compare the same sweep with the arm low and raised. The two regions share the work differently in this example.");
  $("output").textContent=stats.Sweep+" · "+stats["Muscle force"]+" · "+stats["Active units"]+" active";
}
function change(value){
  mode=value;angle=+bend.value;
  P.train=train.value;P.bed=+bed.value;size=capacity(P);
  $("#zoom").href="index.html?train="+P.train+"&bed="+P.bed;
  pose();report();model.focusPart(model.selected);
}
model.tick=dt=>{
  if(!dt||mode==="hold") return;
  angle=clamp(angle+dt*direction(mode)*24,0,65);
  pose();
};
model.advance=dt=>{
  if(!dt||mode==="hold") return;
  model.tick(dt);
  if(+bend.value!==Math.round(angle)){bend.value=Math.round(angle);bend.sync();report()}
  if(angle===0||angle===65) $("#play").click();
};
mountJoint(model,change,bend,65,"out","return",direction,pose);
