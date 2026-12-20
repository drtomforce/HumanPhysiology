function lungModel(node,Lung) {
  const cv=R3D.makeCanvas(node), ctx=cv.ctx;
  const cam={yaw:0,pitch:0,air:true};
  const scene=R3D.scene(cam,p=>p);
  const centre={c:[0,0,0],r:1.55};
  const low=matchMedia("(max-width: 640px)").matches;
  const n=low ? 16 : 24, bands=low ? 4 : 6;
  let selected="", scale=1, length=1;
  // Rings follow the oblique fissure down towards the front. On the right
  // the horizontal fissure meets it posteriorly, ending the middle lobe.
  function shell(side) {
    const xyz=[], faces=[], parts=[], ao=[];
    for(let i=0;i<=3*bands;i++) {
      for(let j=0;j<n;j++) {
        const a=2*Math.PI*j/n, x=Math.cos(a), z=Math.sin(a);
        const oblique=.59+.29*z+.055*x*side;
        const horizontal=side<0 ? Math.min(.48,oblique) : oblique*.5;
        const u=i/bands;
        const t=u<1 ? horizontal*u*u : u<2 ? lerp(horizontal,oblique,u-1) : lerp(oblique,1,u-2);
        // Rounded apex, broad costal surface, indented left cardiac border.
        const radius=Math.sqrt(1-(1-t)**4)*(.75+.25*t);
        const medial=Math.max(0,-side*x);
        const notch=side>0 ? .19*medial*Math.exp(-((t-.72)**2)/.027)*(1+z) : 0;
        const edge=.43+.23*t;
        xyz.push(side*edge+.57*radius*x+notch,
          1.04-2.27*t+.18*medial*t*t, .68*radius*z);
        if(i===3*bands) continue;
        const k=i*n+j, b=i*n+(j+1)%n;
        faces.push([k,b,b+n,k+n]);
        parts.push(side<0 ? (u<1?"rul":u<2?"rml":"rll") : (u<2?"lul":"lll"));
        const seam=i===2*bands || (side<0 && i===bands && horizontal<oblique);
        ao.push(seam ? .87 : 1);
      }
    }
    // Close the costal margin with a gently domed base.
    const bottom=xyz.length/3;
    xyz.push(side*.66,-1.05,0);
    for(let j=0;j<n;j++) {
      faces.push([bottom-n+j,bottom-n+(j+1)%n,bottom,bottom]);
      parts.push(side<0?"rll":"lll");
      ao.push(.82);
    }
    const mesh=scene.mesh("lung",null,bottom+1,faces,{rest:new Float32Array(xyz),parts,ao});
    mesh.sign.fill(1);
  }
  shell(-1);
  shell(1);
  const count=scene.meshes.reduce((sum,m)=>sum+m.faces.length,0);
  const markers=[-1,1].map(s=>({
    name:s<0?"R":"L", rest:[s*.55,1.14,0],
    hp:new Float32Array(3),cp:new Float32Array(3),sp:new Float32Array(2)
  }));
  const routes=[];
  function branch(part,a,b,width) {
    routes.push({part,width,rest:[...a,...b],hp:new Float32Array(6),
      cp:new Float32Array(6),sp:new Float32Array(4)});
  }
  const carina=[0,.4,0];
  branch("trachea",[0,1.39,0],carina,.115);
  for(const s of [-1,1]) {
    const root=[s*.39,s<0?-.02:.06,0];
    branch("mainBronchi",carina,root,.085);
    for(const [x,y,z] of [[.56,.40,.09],[.74,-.68,-.21],[.53,-.42,.29]]) {
      const end=[s*x,y,z];
      branch("bronchi",root,end,.056);
      for(const d of [-1,1]) branch("bronchi",end,[s*(x+d*.11),y+Math.sign(y)*.16,z+d*.12],.028);
    }
  }
  function project(m,n) {
    for(let i=0;i<n*3;i+=3) {
      m.hp[i]=m.rest[i]*scale;
      m.hp[i+1]=1.04+(m.rest[i+1]-1.04)*length;
      m.hp[i+2]=m.rest[i+2]*scale;
    }
    scene.xform(m.hp,m.cp,m.sp,n,false);
  }
  function step(dt,real) {
    const base=Math.cbrt(Lung.cond().tlc/6);
    length=base*(1+.055*Lung.S.V);
    scale=base*(1+.02*Lung.S.V);
  }
  const palette={};
  function recolor() {
    const css=getComputedStyle(node);
    for(const key of ["lung","lung-2","airway","airway-line","air","air-used","sel","ink"])
      palette[key]=css.getPropertyValue("--"+key).trim();
    palette.base=R3D.rgb(palette.lung);
    palette.alt=R3D.rgb(palette["lung-2"]);
    palette.highlight=R3D.rgb(palette.sel);
  }
  recolor();
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change",recolor);
  function material(m,i) {
    const id=m.parts[i];
    return id===selected ? palette.highlight : id==="rml" || id==="lll" ? palette.alt : palette.base;
  }
  function draw() {
    const {w,h}=cv;
    ctx.clearRect(0,0,w,h);
    const f=scene.begin(w,h,centre);
    for(const m of scene.meshes) project(m,m.n);
    scene.paint(ctx,scene.faces(material,palette,"","",ctx),null,palette,"");
    // Project the orientation markers with the lungs as the camera turns.
    ctx.font="600 13px system-ui";
    ctx.textAlign="center";
    ctx.fillStyle=palette.ink;
    if(Math.abs(Math.cos(cam.yaw*Math.PI/180))>.26) for(const marker of markers) {
      project(marker,1);
      ctx.fillText(marker.name,marker.sp[0],marker.sp[1]);
    }
    if(!cam.air) return;
    ctx.lineCap="round";
    for(const route of routes) {
      project(route,2);
      const p=route.sp;
      const narrow=Lung.S.cond==="asthma" && route.part==="bronchi";
      const width=f*route.width*(narrow ? .55 : 1);
      ctx.beginPath(); ctx.moveTo(p[0],p[1]); ctx.lineTo(p[2],p[3]);
      ctx.strokeStyle=palette["airway-line"]; ctx.lineWidth=width+2; ctx.stroke();
      ctx.strokeStyle=selected===route.part ? palette.sel : palette.airway;
      ctx.lineWidth=width; ctx.stroke();
      ctx.fillStyle=Lung.S.flow>0 ? palette.air : palette["air-used"];
      // V is the integral of signed flow. Pauses and reversals need no clock.
      const dots=route.part==="trachea"?6:2;
      for(let i=0;i<dots;i++) {
        const t=(i+1+(Lung.S.V/Lung.S.VTt*1.65)%1)%dots/dots;
        ctx.beginPath();
        ctx.arc(lerp(p[0],p[2],t),lerp(p[1],p[3],t),Math.min(width*.34,f*.019),0,2*Math.PI);
        ctx.fill();
      }
    }
  }
  function focusPart(id) {
    selected=id;
    if(id) { cam.yaw=id.endsWith("ll")?155:0; cam.pitch=0; }
    if(id==="trachea" || id.endsWith("Bronchi") || id==="bronchi") cam.air=true;
  }
  function pick(x,y) {
    const hit=scene.topFace(x,y,true);
    return hit ? hit.m.parts[hit.m.drawItems.indexOf(hit)] : "";
  }
  return {node,cam,step,draw,focusPart,pick,low,faceCount:count};
}
