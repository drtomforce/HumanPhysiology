function createBrain(node){
  const TAU=2*Math.PI;
  const cam={yaw:-14,pitch:18};
  const center={c:[0,0,0],r:259};
  const base=anatomyCanvas(node,cam,center);
  const {scene,ctx,low,tube,oval}=base;
  const parts={
    frontal:["Frontal lobe","The motor strip runs near the back of the frontal lobe. Compare its activity during exercise and rest."],
    parietal:["Parietal lobe","The sensory strip lies just behind the motor strip."],
    temporal:["Temporal lobe","The auditory cortex lies in the temporal lobe."],
    occipital:["Occipital lobe","The visual cortex lies at the back of the brain."],
    cerebellum:["Cerebellum","The cerebellum helps coordinate movement."],
    brainstem:["Brainstem","The brainstem connects the brain and spinal cord."]
  };
  const colors={frontal:"#de9688",parietal:"#e7c184",temporal:"#92bb93",occipital:"#97a9d8"};
  const n=low?16:30, rows=low?14:28;
  const {sin,cos,PI,exp,abs}=Math;
  const power=(x,p)=>Math.sign(x)*abs(x)**p;
  const nodes=[], grooves=[];
  function area(x,y){
    if(x>145-.09*y) return "occipital";
    if(y<10+.25*x && x>-137) return "temporal";
    return x<.23*y-34?"frontal":"parietal";
  }
  // Sections normal to the anterior-posterior axis. The medial wall is
  // flattened so the hemispheres meet across a narrow longitudinal fissure.
  function hemisphere(side){
    const faces=[], ids=[], positions=[], shade=[];
    for(let i=0;i<=rows;i++){
      const u=PI*(i/rows-.5), x=221*power(sin(u),.91);
      const r=power(cos(u),.82);
      for(let j=0;j<n;j++){
        const a=TAU*j/n, sy=power(sin(a),.9), sz=power(cos(a),.8);
        const y=52+141*r*sy;
        const lateral=cos(a)>0;
        const central=x-.23*y+34;
        const sylvian=y-10-.25*x;
        // Narrow sulci interrupt the broader folds. Their shapes are schematic.
        const groove=sin(.077*x+1.6*sin(.047*y)+.55*cos(5*a))+
          .75*sin(.086*y+.8*sin(.05*x)+.7*sin(6*a));
        const fold=exp(-5*groove*groove);
        const fissure=lateral?Math.max(exp(-(central*central)/100)*(y>0?1:0),
          exp(-(sylvian*sylvian)/80)*(x>-145 && x<110?1:0)):0;
        const depth=5*fold+9*fissure;
        const bottom=Math.max(0,-sy);
        const chin=bottom*(34*exp(-((x+159)**2)/3600)+23*exp(-((x-144)**2)/4200));
        const yy=y+chin-depth*r*sy-14*bottom*exp(-((x+52)**2)/5200);
        const section=sz<0?63*(1-Math.pow(-sz,.48)):63+sz*(80-depth);
        const z=side*(3+r*section);
        positions.push([x,yy,z]);
        shade.push(1-.13*fold-.24*fissure);
      }
    }
    for(let i=0;i<rows;i++) for(let j=0;j<n;j++){
      const a=i*n+j,b=i*n+(j+1)%n;
      faces.push([a,a+n,b+n,b]);
      const p=positions[a],q=positions[b+n];
      ids.push(area((p[0]+q[0])/2,(p[1]+q[1])/2));
    }
    const m=scene.mesh("hemisphere","cortex",positions.length,faces,{ids});
    m.sign.fill(side);
    m.ao=new Float32Array(faces.map(f=>f.reduce((sum,k)=>sum+shade[k],0)/4));
    positions.forEach((v,i)=>m.hp.set(v,3*i));
    // Neighbouring lobes blend over a narrow band, so no border follows the grid.
    const {cmix,rgb}=R3D, soft=d=>clamp(d/22+.5);
    m.palette=faces.map(f=>{
      const x=f.reduce((sum,k)=>sum+positions[k][0],0)/4, y=f.reduce((sum,k)=>sum+positions[k][1],0)/4;
      let c=cmix(rgb(colors.frontal),rgb(colors.parietal),soft(x-.23*y+34));
      c=cmix(c,rgb(colors.temporal),soft(10+.25*x-y)*soft(x+137));
      return cmix(c,rgb(colors.occipital),soft(x-145+.09*y));
    });
    // Trace sulci on the curved cortical mesh in longitudinal and angular
    // coordinates. Embed each sample in its local quad so turns carry it
    // with the hemisphere, including across the crown.
    function trace(count,path,major=false){
      const samples=[];
      for(let k=0;k<=count;k++){
        const [u,v]=path(k/count), a=u*rows, b=(v+1)*n;
        const i=Math.floor(a), j=Math.floor(b)%n, l=(j+1)%n;
        const t=a-i, q=b-Math.floor(b);
        samples.push({a:n*i+j,b:n*i+l,t,q});
      }
      for(let i=1;i<samples.length;i++){
        grooves.push({m,start:samples[i-1],end:samples[i],major,t:1,z:0});
      }
    }
    trace(low?12:20,t=>[.42+.1*t+.009*sin(13*t),-.055+.34*t],true);
    trace(low?12:20,t=>[.26+.43*t,-.15+.125*t+.008*sin(8*t)],true);
    for(let i=0;i<11;i++){
      const u=.13+.072*i;
      trace(low?8:12,t=>[u+.04*t+.018*sin(9*t+i)+.011*sin(18*t+i),
        -.04+.31*t+.025*sin(i*7)]);
      trace(low?4:6,t=>[u+.045*t+.007*sin(t*7),.12+.043*cos(i)+.016*sin(t*5+i)]);
    }
    for(let j=0;j<3;j++) trace(low?12:18,t=>[.29+.48*t,-.17-.045*j+.088*t+.012*sin(15*t+j)]);
    for(let j=0;j<2;j++) trace(low?8:12,t=>[.09+.25*t,-.105+.065*j+.018*sin(12*t+j)]);
    // Anchor each activity marker to an actual surface vertex.
    for(const [region,x,y] of [["prefrontal",-140,63],["motor",-30,114],["sensory",20,112],
      ["visual",181,38],["auditory",6,-22]]){
      let best=Infinity,index=0;
      positions.forEach(([px,py,pz],i)=>{
        const d=(px-x)**2+(py-y)**2;
        if(side*pz>68 && d<best){best=d;index=i}
      });
      nodes.push({m,index,region,left:side>0});
    }
  }
  hemisphere(1);
  hemisphere(-1);
  for(const side of [1,-1]){
    const m=oval("cerebellum",[118,-106,side*46],[77,48,55],"#bc87ac",9,14);
    m.ao=new Float32Array(m.faces.map((_,i)=>Math.floor(i/(low?10:14))%2?.77:1));
    let index=0;
    for(let i=1;i<m.n;i++) if(side*m.hp[i*3+2]>side*m.hp[index*3+2]) index=i;
    nodes.push({m,index,region:"cerebellum"});
  }
  const stem=tube("brainstem",[[28,-40,0],[36,-84,0],[35,-119,0],[44,-167,0],[50,-207,0]],
    26,"#d1a477",4,t=>.63+.8*exp(-((t-.35)**2)/.022));
  nodes.push({m:stem,index:Math.floor(stem.n*.67),region:"brainstem"});
  function view(id){
    if(id==="below"){cam.yaw=90;cam.pitch=-70;vessels.checked=true;updateBrain();return}
    cam.yaw=id==="above"?0:-90;
    cam.pitch=id==="above"?85:0;
  }
  const glow=document.createElement("canvas");
  glow.width=glow.height=128;
  const brush=glow.getContext("2d"), gradient=brush.createRadialGradient(64,64,0,64,64,64);
  gradient.addColorStop(0,"#ffeb8c");
  gradient.addColorStop(.24,"#ff592e");
  gradient.addColorStop(.55,"#e32c12ad");
  gradient.addColorStop(1,"#e32c1200");
  brush.fillStyle=gradient;
  brush.fillRect(0,0,128,128);
  function interpolate(S,a,b,t,q,k){
    return lerp(lerp(S[a*2+k],S[b*2+k],q),lerp(S[(a+n)*2+k],S[(b+n)*2+k],q),t);
  }
  function detail(surface,scale){
    for(const point of nodes){
      const {m,index}=point;
      const hit=scene.topFace(m.sp[2*index],m.sp[2*index+1],true);
      point.visible=hit && hit.m===m && abs(hit.z-m.cp[3*index+2])<40;
    }
  }
  // Put each short segment just above its quad in the same depth sort as
  // the cortex, so the far hemisphere cannot draw over the near one.
  function lines(items){
    for(const segment of grooves){
      const f=segment.m.drawItems[segment.start.a];
      if(!f.visible) continue;
      segment.z=Math.max(f.z,segment.m.drawItems[segment.end.a].z)+12;
      items.push(segment);
    }
  }
  function line(surface,segment){
    const {m,start,end,major}=segment;
    const S=m.sp;
    surface.beginPath();
    surface.moveTo(interpolate(S,start.a,start.b,start.t,start.q,0),
      interpolate(S,start.a,start.b,start.t,start.q,1));
    surface.lineTo(interpolate(S,end.a,end.b,end.t,end.q,0),
      interpolate(S,end.a,end.b,end.t,end.q,1));
    surface.lineCap="round";
    surface.strokeStyle=major?"#63363999":"#5f363747";
    surface.lineWidth=major?3.5:2;
    surface.stroke();
  }
  let t=0;
  function step(dt,real,elapsed=t+dt){t=elapsed}
  function draw(){
    const scale=base.paint(detail,lines,line);
    if(cam.signals) drawActivity(scale);
    if(vessels.checked) drawBlood(ctx,scene,t,scale);
  }
  function drawActivity(scale){
    ctx.globalCompositeOperation="source-atop";
    for(const {m,index,region,visible,left} of nodes){
      if(!visible) continue;
      const x=m.sp[2*index],y=m.sp[2*index+1];

      const strength=activity(region,t,left);
      const r=(28+strength*35)*scale;
      if(affected(region,left)){
        ctx.fillStyle="#48294d";ctx.globalAlpha=.78;
        ctx.beginPath();ctx.arc(x,y,30*scale,0,TAU);ctx.fill();
      }
      ctx.globalAlpha=strength;
      ctx.drawImage(glow,x-r,y-r,2*r,2*r);
    }
    ctx.globalAlpha=1;
    ctx.globalCompositeOperation="source-over";
  }
  return {center,invalidate:base.invalidate,paintAnatomy:()=>base.paint(null,lines,line),scene,node,cam,meshes:scene.meshes,low,parts,view,step,draw,focusPart:base.focusPart,pick:base.pick,
    hint:"Select a lobe, the cerebellum or the brainstem. Rotate to compare the two hemispheres.",
    faceCount:base.faces()};
}
