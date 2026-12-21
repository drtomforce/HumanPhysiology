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
  // Intersect a vertical slice with the front of the current mesh. Interpolate
  // between adjacent rings so the exposed ducts follow swelling and taper.
  function surface(x,y){
    const t=clamp((x-116)/436)*rows,i=Math.min(rows-1,Math.floor(t));
    const coord=(j,d)=>{
      const k=(i*n+j)*3+d;
      return lerp(gland.hp[k],gland.hp[k+n*3],t-i);
    };
    for(let j=1;j<=n/2;j++){
      const lo=coord(j,1),hi=coord(j-1,1);
      if(y>=lo) return lerp(coord(j,2),coord(j-1,2),clamp((y-lo)/(hi-lo||1)));
    }
    return 0;
  }
  function ductDepth(x,y){
    return Math.max(14,surface(x,215-y)+1.5);
  }
  // Both vessels enter the splenic hilum. The vein hugs the back of the
  // tapering tail before meeting the SMV behind the neck.
  const veinDepth=x=>-48+28*clamp((x-280)/214);
  const arteryDepth=x=>-8-12*clamp((x-410)/145);
  function points(d,depth,step=22){
    return samplePath(pFig,d,low?step*1.6:step).map(([x,y])=>[x,215-y,depth(x,y)]);
  }
  function anatomy(){
    scene.meshes.length=1;
    tube("aorta",points("M300 0 V430",()=>-82,32),AORTA_RADIUS,C("--artery"),1);
    const artery=points(SPA_D,arteryDepth,12);
    const [x,y]=artery[0];
    tube("splenicArtery",[[x,y,-82],[x,y,-35],[x,y,-16],...artery],4,C("--artery"),1);
    tube("duodenum",points(DUO_D,()=>0,18),18,C("--duo"),1);
    oval("spleen",[571,87,-20],[26,50,23],C("--spleen"),7,10);
    tube("splenicVein",points(SPV_D,veinDepth),5,C("--portal"),1);
    tube("portalVein",points(PV_D,veinDepth),8,C("--portal"),1);
    tube("smv",points(SMV_D,veinDepth),6,C("--portal"),1);
    const duct=tube("mainDuct",points(DUCT_D,ductDepth,13),3.7,C("--duct"),1);
    tube("accDuct",points(ACC_D,ductDepth,10),2.5,C("--duct"),1);
    tube("cbd",points(CBD_D,bileDepth,12),4,C("--bile"),1);
    oval("oddi",[111,-77,14],[8,8,7],C("--duo-line"),5,8);
    // Embed each islet in an actual anterior edge, including the low-detail mesh.
    for(let i=0;i<16;i++){
      const row=Math.round(rows*(.07+.88*i/15));
      const j=(i%2?1:2)*n/6,k=(row*n+Math.floor(j))*3;
      const center=[0,1,2].map(d=>lerp(gland.hp[k+d],gland.hp[k+3+d],j%1));
      oval("islets",center,[4,4,3],C(Sim.E.beta<20?"--gcg":"--ins"),4,5);
    }
    if(Sim.J.cfMass<.6) for(let i=0;i<9;i++){
      const [x,y]=atPts(duct.pts,.08+i*.1);
      oval("mucusPlug",[x,y,ductDepth(x,215-y)+4],[5,5,4],C("--mucus"),4,5);
    }
  }
  function bileDepth(x,y){
    return y<215?ductDepth(150,215)+1:ductDepth(x,y)+clamp((292-y)/22);
  }
  let selected="",streams=[];
  function update(){
    shape();
    anatomy();
    const blocked=Sim.J.cfMass<.6;
    $("#parts [value=mucusPlug]").hidden=!blocked;
    if(!blocked && selected==="mucusPlug") $("#parts [value=mucusPlug]").click();
    streams=Object.entries(pDyn).map(([id,f])=>{
      const xyz=new Float32Array(f.pts.length*3);
      f.pts.forEach(([x,y],i)=>{
        const z=id==="art"?arteryDepth(x):["ins","gcg","pv"].includes(id)?veinDepth(x):
          y>292?14*clamp((310-y)/18):id==="bile"?bileDepth(x,y):ductDepth(x,y);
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
