// Centimetres. Sweep a fixed profile between two moving attachments.
// The cross section turns with the segment. Never rebuild a mesh on a bend.
const C=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
function jointStage(center){
  const stage=muscleStage($("canvas"),{yaw:34,pitch:9},center,1,1);
  const {model,loft,low,paint}=stage;
  const contours=[];
  function segment(id,profile,color,flat=1){
    const n=low?8:14;
    const m=loft(id,profile.length,n,(i,j)=>{
      const [t,r]=profile[i], a=j*2*Math.PI/n;
      return [t,r*Math.cos(a),r*Math.sin(a)*flat];
    },color);
    if(!id){m.faces.length=0;contours.push(m)}
    return function place(a,b,width=1,roll=0){
      const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
      const l=Math.hypot(x,y,z),h=Math.hypot(x,y);
      const ux=h?-y/h:1,uy=h?x/h:0;
      const vx=-uy*z/l,vy=ux*z/l,vz=h/l;
      const c=Math.cos(roll)*width,s=Math.sin(roll)*width;
      const {rest,hp}=m;
      for(let i=0;i<hp.length;i+=3){
        const t=rest[i],p=c*rest[i+1]-s*rest[i+2],q=s*rest[i+1]+c*rest[i+2];
        hp[i]=a[0]+x*t+ux*p+vx*q;
        hp[i+1]=a[1]+y*t+uy*p+vy*q;
        hp[i+2]=a[2]+z*t+vz*q;
      }
      return l;
    };
  }
  // Stroke the two silhouettes of each limb, even seen end on.
  const g=model.node.getContext("2d");
  function outline(){
    const n=low?8:14;
    g.save();g.strokeStyle=C("--skin-line");g.globalAlpha=.6;g.lineWidth=1.5;
    for(const {sp} of contours){
      const end=sp.length-2*n,dx=sp[end]-sp[0],dy=sp[end+1]-sp[1];
      g.beginPath();
      for(const side of [-1,1]) for(let i=0;i<sp.length;i+=2*n){
        let best=-Infinity,k=i;
        for(let j=i;j<i+2*n;j+=2){
          const d=side*(dy*sp[j]-dx*sp[j+1]);
          if(d>best){best=d;k=j}
        }
        if(i) g.lineTo(sp[k],sp[k+1]); else g.moveTo(sp[k],sp[k+1]);
      }
      g.stroke();
    }
    g.restore();
  }
  model.draw=()=>paint(outline);
  return {model,segment};
}
function recruited(effort){
  const drive=driveFor(effort);
  let count=0;
  for(const u of UNITS) if(rateOf(u,drive)>0) count++;
  return count/NU;
}

function mountJoint(model,change,bend,limit,increase,decrease,direction,pose){
  const {primary}=experiment;
  mount(model,$("h2"),change,()=>{});
  const play=$("#play");
  if(play.textContent==="Pause") play.click();
  play.addEventListener("click",()=>{
    if(play.textContent!=="Pause") return;
    if(primary.value==="hold") primary.value=+bend.value===limit?decrease:increase;
    const end=direction(primary.value)>0?limit:0;
    if(+bend.value===end) bend.value=limit-end;
    bend.sync();experiment.refresh();
  });
  primary.addEventListener("change",()=>{if(primary.value==="hold"&&play.textContent==="Pause") play.click()});
  $("[data-layer=signals]").textContent="Recruitment";
  $("[data-layer=signals]").addEventListener("click",pose);
  function preset(title,pitch,before){
    const button=document.createElement("button");
    button.textContent=title;
    button.onclick=()=>{
      model.cam.yaw=0;model.cam.pitch=pitch;experiment.refresh();
    };
    before.before(button);
  }
  preset("Front",0,$("#home").nextSibling);
  preset("Below",-70,$("[data-layer=spin]"));
  steady(model);
}
