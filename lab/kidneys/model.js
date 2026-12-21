function createKidney(node){
  const cam={yaw:-9,pitch:9};
  const base=anatomyCanvas(node,cam,{c:[44,-4,0],r:274});
  const {scene,ctx,low,tube,oval}=base;
  const parts={
    filter:["Cortical filters","The glomeruli filter plasma into Bowman’s capsules. Open one nephron to trace the filtrate."],
    cortex:["Cortex","The outer layer contains the glomeruli where filtration begins."],
    pyramid:["Pyramids","Collecting ducts carry urine toward the tips of the medullary pyramids."],
    pelvis:["Renal pelvis","The calyces drain into the renal pelvis, which funnels urine into the ureter."],
    ureter:["Ureter","Urine leaves the kidney through the ureter."],
    renalArtery:["Renal artery","Blood enters the kidney through the renal artery."],
    renalVein:["Renal vein","Blood returns from the kidney through the renal vein."],
    adrenal:["Adrenal gland","The adrenal gland sits above the kidney."]
  };
  const filters=[];
  let section=false, time=0, flows=[], geometry;
  // Radial rings share the page's hilar indentation. The front cap can be
  // replaced by a flat cortical section without altering the posterior wall.
  function shell(s,side){
    const n=low?32:56, bands=side===0?2:low?8:14, faces=[];
    for(let j=0;j<bands;j++) for(let i=0;i<n;i++){
      const a=j*n+i,b=j*n+(i+1)%n;
      faces.push([a,a+n,b+n,b]);
    }
    const m=scene.mesh("shell","cortex",(bands+1)*n,faces);
    m.col=R3D.rgb(side?"#b55b50":"#d88b74");
    m.sign.fill(side||1);
    for(let j=0;j<=bands;j++) for(let i=0;i<n;i++){
      const t=j/bands*Math.PI/2, phi=i*2*Math.PI/n;
      const radial=Math.sin(t);
      const [x,y]=edge(phi,radial,s);
      // Deepen the hilum at the medial rim, leaving a smooth convex back.
      const notch=Math.exp(-((wrapA(phi)/.47)**2));
      const k=3*(j*n+i);
      m.hp[k]=x-KG.cx+39.6*s*radial*Math.exp(-((wrapA(phi)/.42)**2))-62*s*radial**3*notch;
      m.hp[k+1]=KG.cy-y;
      m.hp[k+2]=side*94*s*Math.cos(t)*(1-.38*notch*radial**3);
    }
  }
  function stream(mesh,blood){
    const xyz=new Float32Array(mesh.pts.flat());
    flows.push({xyz,blood,cp:new Float32Array(xyz.length),sp:new Float32Array(mesh.pts.length*2)});
  }
  function rebuild(){
    const {s,kb,dil}=kidneyGeom();
    geometry=P();
    scene.meshes.length=0;
    flows=[];filters.length=0;
    shell(s,-1);
    shell(s,section?0:1);
    const gland=oval("adrenal",[5,224*s,0],[56,22,32],"#e0a13f");
    for(let i=0;i<gland.n;i++) gland.hp[3*i+1]-=.005*gland.hp[3*i]**2;
    const gold=urineHex(Kid.K.D.uosm), pelvis=[88*s,-4,12];
    if(section){
      oval("pelvis",[56*s,0,3],[35*s,101*s,10],"#ebbf93");
      for(let i=0;i<NPYR;i++){
        const a=phiOf(i), [x,y]=edge(a,kb,s);
        const [fx,fy]=edge(a,(kb+1)/2,s);
        filters.push(oval("filter",[fx-KG.cx,KG.cy-fy,10],[6,6,6],"#bb3037",4,6));
        const outer=[x-KG.cx,KG.cy-y,6];
        const tip=[lerp(outer[0],74*s,.58),outer[1]*.42,10];
        const pyramid=tube("pyramid",[outer,tip],25*s,"#963e40",4,t=>1-.84*t);
        pyramid.palette=pyramid.faces.map((_,j)=>R3D.rgb(urineHex(Kid.K.D.I[Math.min(5,Math.floor(6*j/pyramid.faces.length))])));
        stream(tube("pelvis",[tip,[52*s,(1-groupOf(i))*76*s,16],pelvis],6+5*dil,gold,3,t=>1.5-.65*Math.sin(Math.PI*t)),false);

      }
      oval("pelvis",pelvis,[26+14*dil,28+22*dil,15],gold);
    }
    const a=80*s;
    stream(tube("renalArtery",[[238,57,0],[172,55,0],[126,36,-5],[a,23,-7]],10,"#ce3946",6),true);
    stream(tube("renalVein",[[a,3,14],[133,0,17],[178,8,18],[238,12,16]],13,"#5063ac",6),true);
    stream(tube("ureter",[pelvis,[123*s,-42,14],[151*s,-95,8],[148*s,-180,0],[160*s,-250,0]],8,gold,5,t=>1+1.6*Math.exp(-t*12)),false);
    base.invalidate();
  }
  function view(id){
    section=id==="section";
    cam.yaw=section?-7:-9;
    cam.pitch=section?4:9;
    for(const b of document.querySelectorAll("[data-view]")) b.setAttribute("aria-pressed",b.dataset.view===id);
    rebuild();
  }
  function focusPart(id){
    if((id==="filter"||id==="pyramid"||id==="pelvis")&&!section) view("section");
    base.focusPart(id);
  }
  function step(dt,real){
    if(geometry!==P()) rebuild();
    time+=dt;
  }
  function draw(){
    const scale=base.paint();
    if(cam.signals && filters.length){
      ctx.fillStyle="#fff4cc";
      for(const m of filters){
        const x=m.sp[0],y=m.sp[1];
        if(scene.topFace(x,y)?.part!=="filter") continue;
        ctx.beginPath();ctx.arc(x,y,scale*4*clamp(Kid.stat().G/125,0,1.4),0,2*Math.PI);ctx.fill();
      }
    }
    if(cam.signals) for(const f of flows){
      const n=f.xyz.length/3;
      scene.xform(f.xyz,f.cp,f.sp,n,false);
      const speed=f.blood?Kid.stat().RBF/1065:Math.pow(Kid.K.D.V,.25)*.21;
      ctx.fillStyle=f.blood?"#fff4dc":"#a76707";
      for(let j=0;j<4;j++){
        const u=(time*speed+j/4)%1*(n-1), i=Math.floor(u), k=2*i;
        const x=lerp(f.sp[k],f.sp[k+2],u-i), y=lerp(f.sp[k+1],f.sp[k+3],u-i);
        const top=scene.topFace(x,y);
        if(!top||top.part==="cortex") continue;
        ctx.beginPath();
        ctx.arc(x,y,4.2*scale,0,Math.PI*2);
        ctx.fill();
      }
    }
  }
  return {node,cam,meshes:scene.meshes,low,parts,view,step,draw,focusPart,pick:base.pick,
    hint:"Choose a structure to see its role. Selecting a pyramid or the pelvis opens the section.",
    get faceCount(){return base.faces()}};
}
const kidney=createKidney($("canvas"));
mount(kidney,kFig,key=>{
  const d=updateKidney(key);
  buildKidney();
  $("output").textContent="GFR "+d.G.toFixed(1)+" mL/min · Blood flow "+Math.round(d.RBF)+" mL/min";
},animateKidney);
$("canvas").addEventListener("click",e=>{
  if(kidney.pick(e.offsetX,e.offsetY)==="filter" && $("#parts [value=filter]").getAttribute("aria-pressed")==="true")
    $("a[href^='closeup']").click();
});
