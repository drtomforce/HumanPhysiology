function createEyes(node){
  const canvas = R3D.makeCanvas(node), {ctx} = canvas;
  const cam = {yaw:0,pitch:0}, scene = R3D.scene(cam,p=>p,750);
  const low = matchMedia("(max-width:700px)").matches;
  const cut=opticalSection(canvas,cam,low);
  const n = low?24:36, bands = low?7:10;
  const center = {c:[0,0,0],r:70};
  const ink = R3D.rgb("#12151a"), iris = R3D.rgb("#5f86a6"), white = R3D.rgb("#dfd9cf");
  const cos = new Float32Array(n), sin = new Float32Array(n);
  for(let i=0;i<n;i++){
    cos[i] = Math.cos(i*2*Math.PI/n);
    sin[i] = Math.sin(i*2*Math.PI/n);
  }
  function ring(m,j,r,z){
    for(let i=0;i<n;i++){
      const k = 3*(j*n+i);
      m.hp[k] = m.x+r*cos[i];
      m.hp[k+1] = r*sin[i];
      m.hp[k+2] = z;
    }
  }
  // From the pupil centre out to the iris edge and around the globe.
  function eye(side,x){
    const faces = [];
    for(let j=0;j<bands+2;j++) for(let i=0;i<n;i++){
      const a = j*n+i, b = j*n+(i+1)%n;
      faces.push([a,a+n,b+n,b]);
    }
    const m = scene.mesh("eye",side,(bands+3)*n,faces,{x});
    m.sign.fill(1);
    ring(m,0,0,24);
    const start = Math.asin(12/26);
    for(let j=0;j<=bands;j++){
      // The capped camera never exposes the rear pole. Skip its hidden rings.
      const angle = start+(2.36-start)*j/bands;
      ring(m,j+2,26*Math.sin(angle),26*Math.cos(angle));
    }
    return m;
  }
  const left = eye("L",39), right = eye("R",-39);
  const centres = new Float32Array([left.x,0,0,right.x,0,0]);
  const camera = new Float32Array(6), anchors = new Float32Array(4);
  function pick(x,y){return scene.topFace(x,y)?.part || ""}
  let selected = "";
  function focusPart(id){selected = id}
  function step(dt,real){
    for(const m of scene.meshes){
      const radius = clamp(Sim.S.pu[m.part]*1.4,2,11.5);
      if(radius!==m.radius){
        m.radius = radius;
        ring(m,1,radius,24);
      }
    }
  }
  const dark = matchMedia("(prefers-color-scheme: dark)");
  const slate = R3D.rgb("#56595f"), sky = R3D.rgb("#88b6d6");
  const fibres = R3D.rgb("#719ab0"), pale = R3D.rgb("#98c6dc");
  function material(m,i){
    if(i<n) return ink;
    if(i>=2*n) return dark.matches?slate:white;
    return dark.matches ? (i%3?sky:pale) : (i%3?iris:fibres);
  }
  function irisEdge(m){
    ctx.beginPath();
    for(let i=2*n;i<3*n;i++) ctx.lineTo(m.sp[i*2],m.sp[i*2+1]);
    ctx.closePath();
    ctx.strokeStyle = dark.matches?"#344457":"#395364";
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  const style = getComputedStyle(node);
  function label(name,x,y,tx){
    ctx.strokeStyle=style.color;
    ctx.fillStyle=style.color;
    ctx.lineWidth=.85;
    ctx.beginPath();
    ctx.moveTo(tx,27);
    ctx.lineTo(x,y);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x,y,2,0,Math.PI*2);
    ctx.fillStyle="#fff";
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle=style.color;
    ctx.fillText(name,tx,19);
  }
  function draw(){
    if(section.checked) return cut.draw(Sim.S.clock||0);
    const {w,h} = canvas;
    center.r = 70*Math.min(w,h)/Math.min(w,h*1.48);
    const scale = scene.begin(w,h,center);
    ctx.clearRect(0,0,w,h);
    for(const m of scene.meshes) scene.xform(m.hp,m.cp,m.sp,m.n,false);
    scene.paint(ctx,scene.faces(material,null,selected,null,ctx),null,null,selected);
    scene.xform(centres,camera,anchors,2,false);
    ctx.textAlign = "center";
    ctx.font = "14px system-ui";
    for(const m of scene.meshes){
      irisEdge(m);
      const k = m===left?0:2;
      const x = anchors[k], y = anchors[k+1];
      if(V.torch===m.part){
        ctx.beginPath();
        ctx.moveTo(x,Math.max(3,y-42*scale));
        ctx.lineTo(x-7*scale,y-29*scale);
        ctx.lineTo(x+7*scale,y-29*scale);
        ctx.fillStyle = "#f0b429";
        ctx.fill();
      }
      ctx.fillStyle = style.color;
      if(cam.labels) ctx.fillText(m===left?"Left":"Right",x,y+36*scale);
    }
    if(cam.labels){
      ctx.font="12px system-ui";
      const m=V.torch==="L"?right:left;
      const s=m.sp, i=Math.round(n*.38)*2, j=Math.round(n*.13)*2;
      label("Pupil",s[0],s[1],m===right?w*.28:w*.72);
      label("Iris",(s[2*n+i]+s[4*n+i])/2,(s[2*n+i+1]+s[4*n+i+1])/2,m===right?w*.08:w*.52);
      label("Sclera",s[8*n+j],s[8*n+j+1],m===right?w*.48:w*.92);
    }
  }
  return {node,cam,pick,step,draw,focusPart,low,left,right,get faceCount(){return section.checked?cut.faces:2*left.faces.length}};
}

// A section through a reduced eye. Millimetres along the optical axis are
// measured from the cornea. The two astigmatic meridians share one camera.
function opticalSection(canvas,cam,low){
  const scene=R3D.scene(cam,p=>p,150),ctx=canvas.ctx;
  function oval(id,c,r,color){
    const m=scene.sphere(id,c,r,low?6:9,low?10:16);
    m.col=R3D.rgb(color);
    m.sign.fill(1);
    m.dirs.forEach((v,i)=>m.hp.set([c[0]+v[0],c[1]+v[1],c[2]+v[2]],3*i));
    return m;
  }
  const lensMesh=oval("lens",[4,0,0],[1,4.7,4.7],"#91cfd7");
  const globe=oval("globe",[11,0,0],[11,10.8,10.8],"#cf8981");
  const cornea=oval("cornea",[1.25,0,0],[1.25,6,6],"#b8dce2");
  const upper=oval("iris",[2.7,0,0],[.25,1,1],"#366a75");
  const lower=oval("iris",[2.7,0,0],[.25,1,1],"#366a75");
  const hp=new Float32Array(3),cp=new Float32Array(3),sp=new Float32Array(2);
  const style=getComputedStyle(canvas.node);
  const material=m=>m.col;
  function project(x,y,z=0){
    hp[0]=x;hp[1]=y;hp[2]=z;
    scene.xform(hp,cp,sp,1,false);
  }
  function lineTo(x,y,z=0){project(x,y,z);ctx.lineTo(sp[0],sp[1])}
  function label(name,x,y,tx,ty){
    project(x,y);
    ctx.strokeStyle=style.color;ctx.lineWidth=.8;
    ctx.beginPath();ctx.moveTo(sp[0],sp[1]);ctx.lineTo(tx,ty);ctx.stroke();
    ctx.fillStyle=style.color;ctx.fillText(name,tx,ty+(ty<canvas.h/2?-6:15));
  }
  function draw(clock){
    const {w,h}=canvas,o=Sim.S.optics;
    ctx.clearRect(0,0,w,h);
    scene.begin(w,h,{c:[10,0,0],r:16});
    for(let i=0;i<globe.n;i++) globe.hp[i*3]=(11+globe.dirs[i][0])*o.len/22;
    for(let i=0;i<lensMesh.n;i++) lensMesh.hp[i*3]=4+lensMesh.dirs[i][0]*(1.45+.075*o.used);
    for(const m of scene.meshes){
      if(m.part==="iris") for(let i=0;i<m.n;i++) m.hp[i*3+1]=(m===upper?1:-1)*((6+o.pupil/2)/2+m.dirs[i][1]*(6-o.pupil/2)/2);
      scene.xform(m.hp,m.cp,m.sp,m.n,false);
    }
    const items=scene.faces(material,null,"",null,ctx);
    let count=0;
    for(const it of items) if(it.m!==globe && it.m!==cornea) items[count++]=it;
    items.length=count;
    ctx.save();
    ctx.beginPath();
    for(let i=0;i<=80;i++){
      const a=i*Math.PI/40;
      lineTo((1+Math.cos(a))*o.len/2,10.8*Math.sin(a));
    }
    ctx.fillStyle="#cb77692e";ctx.fill();
    ctx.strokeStyle="#ac5c59";ctx.lineWidth=5;ctx.stroke();
    for(const m of [globe,cornea]){
      ctx.globalAlpha=m===globe ? .1 : .36;
      ctx.fillStyle=m===globe?"#c46354":"#509da5";
      ctx.beginPath();
      for(const it of m.drawItems) if(it.visible){
        const p=m.sp;
        ctx.moveTo(p[it.f[0]*2],p[it.f[0]*2+1]);
        for(let i=1;i<4;i++) ctx.lineTo(p[it.f[i]*2],p[it.f[i]*2+1]);
        ctx.closePath();
      }
      ctx.fill();
    }
    ctx.globalAlpha=1;
    scene.paint(ctx,items,null,null,"");
    ctx.beginPath();
    for(let i=-16;i<=16;i++) lineTo((1+Math.cos(i*.04))*o.len/2,10.8*Math.sin(i*.04));
    ctx.strokeStyle="#cd7131";ctx.lineWidth=5;ctx.stroke();
    for(let j=0;j<(o.imgs?2:1);j++){
      const focus=o.imgs?o.imgs[j]:o.img;
      ctx.strokeStyle=j?"#9460bf":"#138778";ctx.lineWidth=1.6;
      for(let i=-1;i<=1;i++){
        const y=i*o.pupil*.47;
        ctx.beginPath();
        lineTo(-5,y*(1+o.Vin*.005));lineTo(0,y);
        lineTo(focus,0);
        if(focus<o.len) lineTo(o.len,y*(1-o.len/focus));
        ctx.stroke();
      }
      project(focus,0);ctx.fillStyle=ctx.strokeStyle;ctx.beginPath();ctx.arc(sp[0],sp[1],4,0,7);ctx.fill();
    }
    ctx.fillStyle="#398abd";
    for(let i=0;i<6;i++){
      const u=(clock*Sim.S.pressure.trab*.17+(i%3)/3)%1;
      project(2.4-1.6*Math.sin(Math.PI*u),(i<3?-1:1)*(o.pupil/2+u*(6-o.pupil/2)));
      ctx.beginPath();ctx.arc(sp[0],sp[1],2,0,7);ctx.fill();
    }
    if(cam.labels){
      ctx.font="12px system-ui";ctx.textAlign="center";
      label("Cornea",0,2,w*.13,24);
      label("Lens",4,3,w*.37,24);
      label("Retina",o.len*.954,4.5,w*.8,24);
      label("Aqueous flow",1,-4,w*.19,h-25);
      label("Focus",o.img,0,w*.82,h-25);
    }
    ctx.restore();
  }
  return {draw,faces:scene.meshes.reduce((sum,m)=>sum+m.faces.length,0)};
}
