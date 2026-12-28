// Centimetres. Sweep a fixed profile between two moving attachments.
// The cross section turns with the segment. Never rebuild a mesh on a bend.
const C=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
function jointStage(center){
  const stage=muscleStage($("canvas"),{yaw:34,pitch:9},center,1,1);
  const {model,loft,low,paint}=stage;
  const contours=[];
  function segment(id,profile,color,flat=1,sides=14){
    const n=low?Math.min(8,sides-2):sides;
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
  // Leave room for labels without shrinking a horizontal limb into
  // the square inscribed in the canvas. Limit zoom on end-on views.
  const view=model.cam;
  model.draw=()=>{
    const baseRadius=center.least;
    const yaw=view.yaw*Math.PI/180,pitch=view.pitch*Math.PI/180;
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    const w=model.node.clientWidth,h=model.node.clientHeight;
    let across=0,above=0;
    for(const m of model.meshes){
      const p=m.hp;
      for(let i=0;i<p.length;i+=3){
        const x=p[i]-center.c[0],y=p[i+1]-center.c[1],z=p[i+2]-center.c[2];
        across=Math.max(across,Math.abs(cy*x+sy*z));
        above=Math.max(above,Math.abs(cp*y-sp*(cy*z-sy*x)));
      }
    }
    center.least=Math.max(baseRadius*.72,Math.min(w,h)*Math.max(1.23*across/w,1.08*above/h));
    paint(outline);
    center.least=baseRadius;
  };
  // Horizontal oval sections, from the inferior tip to the superior rim.
  // Optional transform carries the whole surface with a moving bone.
  function plate(id,rows,color){
    const n=low?8:12;
    const m=stage.face(loft(id,rows.length,n,(i,j)=>{
      const [x,y,z,rx,rz]=rows[i],a=2*Math.PI*j/n;
      return [x+rx*Math.cos(a),y,z+rz*Math.sin(a)];
    },color));
    return (c,s,tx,ty)=>{
      const {hp,rest}=m;
      for(let i=0;i<hp.length;i+=3){
        hp[i]=tx+c*rest[i]-s*rest[i+1];
        hp[i+1]=ty+s*rest[i]+c*rest[i+1];
      }
    };
  }
  // Constant-topology curved struts for the ribs and shoulder girdle.
  function arch(id,points,r,color){
    return stage.pipe(id,stage.curve(points,points.length*2),r,color,low?5:7);
  }
  return {model,segment,plate,arch,loft,low};
}
function recruited(effort){
  const drive=driveFor(effort);
  let count=0;
  for(const u of UNITS) if(rateOf(u,drive)>0) count++;
  return count/NU;
}

// Each pair stays on its own path, including the two different knee tasks.
// Speeds are signed mean degrees/second. A half cosine brings the limb
// smoothly to rest at both ends without a pause between repetitions.
function mountJoint(model,change,bend,limit,pairs,speed,pose,report,setPosition){
  const {primary}=experiment;
  const play=$("#play"),repeat=$("#repeat");
  const opposite=value=>{
    for(const [a,b] of pairs){
      if(value===a) return b;
      if(value===b) return a;
    }
  };
  const end=value=>speed(value)>0?limit:0;
  let movement="hold",position=+bend.value;
  function sync(value){
    movement=value;
    position=+bend.value;
    change(value);
  }
  function begin(){
    if(play.textContent!=="Pause") return;
    if(primary.value==="hold") primary.value=pairs[0][0];
    if(+bend.value===end(primary.value)){
      if(repeat.checked) primary.value=opposite(primary.value);
      else bend.value=limit-end(primary.value);
    }
    bend.sync();experiment.refresh();
  }
  model.tick=dt=>{
    if(!dt||movement==="hold") return;
    const velocity=speed(movement);
    const phase=Math.acos(clamp(1-2*position/limit,-1,1))/Math.PI;
    const next=clamp(phase+dt*velocity/limit);
    position=limit*(1-Math.cos(Math.PI*next))/2;
    if(position===end(movement) && repeat.checked) movement=opposite(movement);
    setPosition(movement,position);
    pose();
  };
  model.advance=dt=>{
    if(!dt||movement==="hold") return;
    model.tick(dt);
    if(primary.value!==movement || +bend.value!==Math.round(position)){
      primary.value=movement;
      bend.value=Math.round(position);
      bend.sync();report();
    }
    if(!repeat.checked && position===end(movement)) play.click();
  };
  mount(model,model.reference||$("h2"),sync,()=>{});
  play.addEventListener("click",begin);
  primary.addEventListener("change",()=>{
    if(primary.value==="hold" && play.textContent==="Pause") play.click();
  });
  // Leave the reader's chosen angle still until Play is pressed again.
  bend.addEventListener("input",()=>{if(play.textContent==="Pause") play.click()});
  experiment.box.querySelector("header button").addEventListener("click",()=>repeat.checked=true);
  begin();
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
