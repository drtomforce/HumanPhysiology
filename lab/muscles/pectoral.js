const {field,box}=experiment;
$("main").append(box);
const bend=field("bend","Shoulder sweep",[0,65,1],35,"°");
const load=field("load","Resistance",[0,100,5],40,"N");
const path=field("path","Movement path",{push:"Push forwards",across:"Across chest"},"across");
const raised=field("raised","Starting arm position",{low:"By the side",high:"Raised"},"low");
const train=field("train","Training",{none:"Untrained",strength:"12 weeks of weights"},"none");
const bed=field("bed","Days in bed",[0,60,1],0,"days");
const center={c:[11,0,8],least:28,r:28};
const {model,segment,plate,arch,loft,low}=jointStage(center);
model.cam.yaw=-21;model.cam.pitch=14;
model.parts={
  collar:["Collarbone","The upper part starts here."],
  scapula:["Shoulder blade","The shallow socket meets the head of the humerus. The ridge above it reaches the collarbone."],
  sternum:["Breastbone","Follow the broad inner border of the fan."],
  ribs:["Ribs","The lower part spreads over the front of the ribs."],
  upper:["Upper part","Compare the colour with the arm low and raised."],
  lower:["Lower part","These fibres run up towards the upper arm."],
  tendon:["Tendon","The two parts form a flat tendon, shown in blue, that attaches along the upper arm bone."],
  arm:["Humerus","The attachment moves as the shoulder turns."],
  load:["Resistance","The band marks where the transverse load acts."]
};
model.hint="Turn to the side to see the fan pass in front of the ribs.";
const {cos,sin,hypot,sqrt,PI}=Math;
const bone=R3D.rgb("#dac49d"),cord=R3D.rgb("#99c9e0");
const shaft=[[0,0],[0,1],[1,1],[1,0]];
const shoulder=[19,10,0];
arch("collar",[[0,12,3],[5,12.25,2.4],[10,12,1.3],[15,12,-.9],[18.6,12.7,-.85]],.88,bone);
plate("scapula",[[9,-5,-9,0,0],[9,-4,-9,1.3,.55],[10,1,-9,3.8,.72],
  [11,7,-8,5.3,.88],[11.3,10,-7,4.2,.95],[9,11,-7,0,0]],bone);
arch("scapula",[[6,7,-8],[13,8,-8],[16,10,-6],[18,12,-3],[19,12.7,-.5]],.86,bone);
arch("scapula",[[14,7,-7],[16,8,-4],[17,10,-1]],1.35,bone);
segment("sternum",[[0,0],[.07,1.7],[.4,1.4],[.9,1],[1,0]],bone,.75)([0,13,3],[0,-9,3]);
for(let i=0;i<6;i++){
  const y=9-i*3.1;
  const span=13.3+2.2*sin(PI*i/6);
  arch("ribs",[[0,y,3],[6,y+.35,2.1],[12,y+.8,.55],[span,y+1.6,-2.8],
    [span-3,y+2.5,-5.7],[5,y+3,-6.8],[0,y+3,-7]],.64,bone);
}
segment("",[[0,0],[.08,10],[.32,12],[.8,11],[1,0]],bone,.65)([6,15,0],[6,-13,0]);
const arm=segment("arm",[[0,0],[.07,2.1],[.14,1.85],[.26,1.35],[.77,1.2],[.95,2],[1,0]],bone);
const outline=segment("",[[0,0],[.1,4],[.42,4.7],[.93,3.2],[1,0]],bone);
const resistance=segment("load",shaft,R3D.rgb("#418985"));
// A thin, striated sheet. The broad end follows the fan, while the
// insertion runs lengthwise down the moving humerus.
const tendonShade=R3D.rgb("#71a7c7");
const strips=low?6:10;
const tendon=loft("tendon",5,2*strips,()=>[0,0,0],
  (_,j)=>[j%2?cord:tendonShade],{});
function setTendon(join,insert,dx,dy,dz,azimuth){
  const n=2*strips;
  for(let i=0;i<5;i++){
    const t=i/4;
    for(let j=0;j<n;j++){
      const side=j<strips?1:-1;
      const across=(side>0?j:n-1-j)/(strips-1)*2-1;
      const k=3*(i*n+j),v=tendon.hp;
      const span=across*(1.56-.34*t),depth=.16*side;
      v[k]=lerp(join[0],insert[0],t)-span*t*dx+depth*cos(azimuth);
      v[k+1]=lerp(join[1],insert[1],t)+span*(1-t-t*dy);
      v[k+2]=lerp(join[2],insert[2],t)-span*t*dz+depth*sin(azimuth);
    }
  }
}
const colors={upper:[0,0,0],lower:[0,0,0]};
const bundles=[];
function bundle(id,root,offset){
  const origin=[root[0],root[1],root[2]+2];
  segment(id,shaft,cord,1,6)(root,origin,.47);
  const place=segment(id,[[0,.44],[.12,.87],[.31,1.15],[.56,1.1],[.8,.72],[1,.35]],colors[id],.68,8);
  bundles.push({origin,place,offset});
}
for(let i=0;i<5;i++) bundle("upper",[1.5+1.6*i,12,3-(1.5+1.6*i)*3/19],.45+i*.19);
for(let i=0;i<10;i++) bundle("lower",[i%2?.55:1,10-i*1.86,3],.38-i*.18);
const state=model.state={},points=Array.from({length:24},()=>[0,0,0]);
let angle,mode,size,index;
// On a fly the outward phase opens the arm. For a press the outward
// phase pushes forwards. Recruitment follows the pull, not the button.
const direction=v=>(v==="return"?-1:1)*(path.value==="push"?1:-1);
function updateNames(){
  const push=path.value==="push";
  experiment.primary.options[1].text=push?"Push forwards":"Move out";
  experiment.primary.options[2].text=push?"Return slowly":"Return slowly across chest";
}
function pose(){
  const high=raised.value==="high",push=path.value==="push",rad=PI/180;
  const elevation=(high?78:push?12+angle:26)*rad;
  const azimuth=(push?(high?25+angle:90):50+angle)*rad;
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
  setTendon(join,insert,dx,dy,dz,azimuth);
  // Perpendicular distance to the tendon line via the triangle area.
  const x=insert[0]-19,y=insert[1]-10,z=insert[2];
  const u=join[0]-insert[0],v=join[1]-insert[1],w=join[2]-insert[2];
  const lever=hypot(y*w-z*v,z*u-x*w,x*v-y*u)/hypot(u,v,w);
  const force=+load.value*28/lever;
  const effort=force*(mode==="hold"?1:direction(mode)>0?1.15:.75)/(900*size.strength);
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
  center.c[0]=Math.max(9,elbow[0]/2);center.c[1]=high?1:-2;
  center.c[2]=(elbow[2]-8)/2;
  center.least=high?31:28;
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
  mode=value;angle=+bend.value;updateNames();
  P.train=train.value;P.bed=+bed.value;size=capacity(P);
  $("#zoom").href="index.html?train="+P.train+"&bed="+P.bed;
  pose();report();model.focusPart(model.selected);
}
model.tick=dt=>{
  if(!dt||mode==="hold") return;
  angle=clamp(angle+dt*direction(mode)*(mode==="return"?14:24),0,65);
  pose();
};
model.advance=dt=>{
  if(!dt||mode==="hold") return;
  model.tick(dt);
  if(+bend.value!==Math.round(angle)){bend.value=Math.round(angle);bend.sync();report()}
  if(angle===0||angle===65) $("#play").click();
};
mountJoint(model,change,bend,65,"out","return",direction,pose);
