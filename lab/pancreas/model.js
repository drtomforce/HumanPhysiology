// Sweep elliptical rings between the upper and lower edges of the page's
// pancreatic outline. Depth and surface relief are illustrative.
function createPancreas(node){
  const cam={yaw:-9,pitch:6};
  const base=anatomyCanvas(node,cam,{c:[335,0,0],r:280});
  const {scene,ctx,low,tube,oval}=base;
  const outline=samplePath(pFig,PANC_D,1);
  const rows=low?30:54, n=low?10:18, faces=[], ids=[], rings=[];
  for(let i=0;i<=rows;i++){
    const x=116+436*i/rows;
    const edge=outline.filter(p=>Math.abs(p[0]-x)<2).map(p=>p[1]);
    const top=Math.min(...edge), bottom=Math.max(...edge);
    const mid=(top+bottom)/2, r=(bottom-top)/2;
    const depth=Math.min(43,r*.78);
    rings.push({x,mid,r,depth});
    if(i===rows) break;
    for(let j=0;j<n;j++){
      const a=i*n+j,b=i*n+(j+1)%n;
      faces.push([a,b,b+n,a+n]);
      const y=mid-r*Math.cos((j+.5)*2*Math.PI/n);
      ids.push(y>302 && x>150?"uncinate":x<232?"head":x<284?"neck":x<446?"body":"tail");
    }
  }
  const gland=scene.mesh("pancreas","body",rings.length*n,faces,{ids});
  gland.sign.fill(1);
  function shape(){
    const mass=Sim.J.cfMass;
    gland.col=R3D.rgb(P.panc?mix(C("--panc"),C("--inflam"),.45):
      mix(C("--panc"),C("--fibro"),clamp((.6-mass)/.6)*.8));
    rings.forEach(({x,mid,r,depth},i)=>{
      for(let j=0;j<n;j++){
        const a=2*Math.PI*j/n, k=3*(i*n+j);
        const size=i===0||i===rows?0:(P.panc?1.12:1)*(1+.045*Math.sin(i*2+j)*Math.cos(3*a-i));
        gland.hp[k]=x;
        gland.hp[k+1]=215-mid+r*size*Math.cos(a);
        gland.hp[k+2]=depth*size*Math.sin(a)-Math.max(0,mid-215-r*Math.cos(a)-80)*.75;
      }
    });
  }
  // Sample the original centre lines at lower resolution for curved tubes.
  function path(id,d,z,r,col,step=25){
    const pts=samplePath(pFig,d,low?step*1.6:step);
    return tube(id,pts.map(([x,y])=>[x,215-y,z]),r,C("--"+col),1);
  }
  tube("aorta",[[300,215,-82],[300,-215,-82]],10,C("--artery"),1);
  tube("splenicArtery",[[300,101,-82],[300,101,-8]],4,C("--artery"),1);
  path("duodenum",DUO_D,0,18,"duo",18);
  oval("spleen",[571,87,-20],[26,50,23],C("--spleen"),7,10);
  path("splenicVein",SPV_D,-48,5,"portal");
  path("portalVein",PV_D,-48,8,"portal");
  path("smv",SMV_D,-48,6,"portal");
  path("splenicArtery",SPA_D,-8,4,"artery",13);
  function front(x){return clamp(50-(x-250)*.092,22,50)}
  const duct=tube("mainDuct",samplePath(pFig,DUCT_D,20).map(([x,y])=>[x,215-y,front(x)]),3.7,C("--duct"),1);
  path("accDuct",ACC_D,47,2.5,"duct");
  path("cbd",CBD_D,53,4,"bile");
  oval("oddi",[111,-77,52],[8,8,7],C("--duo-line"),5,8);
  tube("oddi",[[111,-77,52],[105,-77,0]],6,C("--duo-line"),1);
  tube("accDuct",[[112,-1,47],[96,-1,0]],3,C("--duct"),1);
  const islets=[], plugs=[];
  for(let i=0;i<16;i++){
    const [x,y]=atPts(duct.pts,(i+.5)/18);
    islets.push(oval("islets",[x,y+(i%2?-1:1)*(x>445?9:15),front(x)-2],[4,4,3],C("--ins"),4,5));
  }
  for(let i=0;i<9;i++){
    const [x,y]=atPts(duct.pts,.08+i*.1);
    plugs.push(oval("mucusPlug",[x,y,front(x)+4],[5,5,4],C("--mucus"),4,5));
  }
  const normal=scene.meshes.length-plugs.length;
  let selected="",streams=[];
  function update(){
    shape();
    for(const m of islets) m.col=R3D.rgb(C(Sim.E.beta<20?"--gcg":"--ins"));
    const blocked=Sim.J.cfMass<.6;
    $("#parts [value=mucusPlug]").hidden=!blocked;
    if(!blocked && selected==="mucusPlug") $("#parts [value=mucusPlug]").click();
    scene.meshes.length=normal;
    if(blocked) scene.meshes.push(...plugs);
    streams=Object.entries(pDyn).map(([id,f])=>{
      const xyz=new Float32Array(f.pts.length*3);
      f.pts.forEach(([x,y],i)=>{
        const z=id==="art"?-8:["ins","gcg","pv"].includes(id)?-48:y>292?0:id==="bile"?53:front(x);
        xyz.set([x,215-y,z],3*i);
      });
      return {f,xyz,camera:new Float32Array(xyz.length),screen:new Float32Array(f.pts.length*2)};
    });
    model.focusPart(selected);
  }
  function focusPart(id){
    selected=id;
    base.focusPart(id);
    for(const e of pFig.querySelectorAll("[data-part]"))
      e.classList.toggle("chosen",e.dataset.part===id && !e.classList.contains("p-hit"));
  }
  function advance(dt){
    beatT+=dt*68/60;
    if(cam.signals) animatePanc(dt);
  }
  function draw(){
    const scale=base.paint();
    if(!cam.signals) return;
    ctx.lineWidth=.8;
    ctx.strokeStyle="#fff9";
    for(const {f,xyz,camera,screen} of streams){
      scene.xform(xyz,camera,screen,f.pts.length,false);
      ctx.fillStyle=f.color;
      for(const u of f.u){
        if(u<0) continue;
        const t=u*(f.pts.length-1), i=Math.min(Math.floor(t),f.pts.length-2), k=i*2;
        ctx.beginPath();
        ctx.arc(lerp(screen[k],screen[k+2],t-i),lerp(screen[k+1],screen[k+3],t-i),Math.max(1.7,f.r*scale*1.5),0,2*Math.PI);
        ctx.fill();ctx.stroke();
      }
    }
  }
  const model={node,cam,low,parts,update,advance,draw,focusPart,pick:base.pick,meshes:scene.meshes,
    get faceCount(){return base.faces()},step(dt,real,elapsed){if(elapsed===undefined) advance(dt)},
    hint:"Choose a structure in either view to explore its role."};
  return model;
}
