function createSpleen(node){
  const cam={yaw:-9,pitch:7},center={};
  const base=anatomyCanvas(node,cam,center);
  const {scene,ctx,low,tube,oval}=base;
  let active="",flows=[];
  const point=(x,y,z)=>[165+(x-165)*V.scale,-200-(y-200)*V.scale,z*V.scale];
  function paths(selector,part,r,color,z,scale=false){
    for(const p of document.querySelectorAll(selector)){
      const line=samplePath(diagram,p.getAttribute("d"),18);
      tube(part,line.map(([x,y])=>scale?point(x,y,z):[x,-y,z]),r,C(color),1);
    }
  }
  // Loft the two sides of the reference outline around its curved midline.
  function shell(){
    const outline=samplePath(aFig,SPLEEN_D,.65),ys=outline.map(p=>p[1]);
    const top=Math.min(...ys),bottom=Math.max(...ys);
    const rows=low?26:44,n=low?14:24,section=V.mode==="section";
    const xyz=[],faces=[],ids=[],palette=[];
    const outer=R3D.rgb(C("--spleen")),inner=R3D.rgb(C(Sim.F.fn<.2?"--mac":"--rpulp"));
    for(let i=0;i<=rows;i++){
      const y=lerp(top,bottom,(1-Math.cos(i*Math.PI/rows))/2);
      const edge=outline.filter(p=>Math.abs(p[1]-y)<.7).map(p=>p[0]);
      const left=Math.min(...edge),right=Math.max(...edge);
      const r=i===0||i===rows?0:(right-left)/2;
      for(let j=0;j<n;j++){
        const a=2*Math.PI*j/n,cut=section&&j<n/2;
        xyz.push(...point((left+right)/2+r*Math.cos(a),y,cut?0:.65*r*Math.sin(a)));
        if(i===rows) continue;
        const k=i*n+j,b=i*n+(j+1)%n;
        faces.push([k,b,b+n,k+n]);
        ids.push(cut?"cords":"capsule");palette.push(cut?inner:outer);
      }
    }
    const m=scene.mesh("spleen","capsule",xyz.length/3,faces,{ids,palette});
    m.hp.set(xyz);m.sign.fill(1);
    if(section){
      paths("#organ .g-hit[data-part=trabecula]","trabecula",2,"--spleen-d",2,true);
      for(const c of document.querySelectorAll("#organ circle"))
        oval("pals",point(c.cx.baseVal.value,c.cy.baseVal.value,3),[7,7,5].map(v=>v*V.scale),C("--wpulp"),6,10);
    }
  }
  function pulp(){
    oval("cords",[486,-213,-43],[155,195,43],C("--rpulp"),16,28);
    oval("marginal",[455,-128,0],[112,84,24],C("--mz"));
    oval("pals",[440,-150,22],[88,34,19],C("--tzone"));
    oval("follicle",[490,-92,26],[38,38,22],C("--bzone"));
    oval("germinal",[496,-86,45],[17,17,10],C("--gc"));
    paths("#pulp .g-hit[data-part=centralArt]","centralArt",4,"--artery",44);
    paths("#pulp .g-hit[data-part=sinus]","sinus",14,"--vein",44);
    for(const [x,y] of [[470,280],[600,296],[395,290]])
      oval("macrophage",[x,-y,32],[14,12,10],C("--mac"),7,10);
  }
  function slits(){
    for(let i=0;i<14;i++){
      const x=30+i*44;
      tube("cords",[[x,-30,-24],[x+10,-92,-32],[x-8,-147,-22],[x+10,-220,-30]],2,"#d69da5",1);
    }
    paths("#slitFig path[data-part=centralArt]","centralArt",7,"--artery",0);
    for(const [x,y] of sDyn.macs) oval("macrophage",[x,-y,0],[23,19,15],C("--mac"),7,12);
    tube("sinus",[[10,-263,-20],[630,-263,-20]],17,C("--vein"),1);
    for(let i=0;i<12;i++) oval("sinus",[38+50*i,-240,0],[22,6,16],C("--stave"),6,10);
  }
  function focusPart(id){
    active=id;base.focusPart(id);
    for(const e of diagram.querySelectorAll("[data-part]"))
      e.classList.toggle("chosen",e.dataset.part===id);
  }
  function rebuild(){
    scene.meshes.length=0;
    const zoom=V.mode==="pulp";
    center.c=micro?[320,-154,0]:zoom?[487,-216,0]:[180,-211,0];
    center.r=micro?335:zoom?229:240;
    if(micro) slits();
    else{
      flows=aDyn.riders.filter((_,i)=>(i>=2)===zoom);
      if(zoom) pulp();
      else{
        if(Sim.F.len) shell();
        paths("#hilum .g-hit[data-part=splArtery]","splArtery",6,"--artery",0);
        paths("#hilum .g-hit[data-part=splVein]","splVein",7,"--vein",0);
      }
    }
    focusPart(active);
  }
  // Cells of one shape share a projected mesh until the camera or selection changes.
  const moving=R3D.scene(cam,p=>p,1800);
  const cell=micro?moving.sphere("redCell",[0,0,0],[1,1,1],low?4:6,low?7:9):null;
  const colors={norm:"#df3947",sph:"#a33144",sick:"#962839",par:"#803475"};
  const cache=new Map();
  let yaw,pitch,selection;
  function projection(kind,phase){
    const key=kind+phase;
    let entry=cache.get(key);
    if(!entry){
      const tile=document.createElement("canvas");
      tile.width=tile.height=72;
      entry={tile,valid:false};cache.set(key,entry);
    }
    const tile=entry.tile;
    if(entry.valid) return tile;
    const surface=tile.getContext("2d");
    surface.clearRect(0,0,72,72);
    moving.begin(72,72,{c:[0,0,0],r:16.92});
    const sph=kind==="sph",sick=kind==="sick",r=sph?6:8;
    cell.part=cellParts[kind];cell.sign.fill(1);
    cell.col=R3D.rgb(active===cell.part?"#ebad35":colors[kind]);
    cell.dirs.forEach(([x,y,z],i)=>{
      cell.hp[3*i]=r*x*(1-.78*phase);
      cell.hp[3*i+1]=r*(sick?.32*y+.6-x*x:y)*(1+.7*phase);
      cell.hp[3*i+2]=r*z*(sph?1:.24+.85*(x*x+y*y));
    });
    moving.xform(cell.hp,cell.cp,cell.sp,cell.n,false);
    moving.paint(surface,moving.faces(m=>m.col,null,active,null,surface),null,null,active);
    entry.valid=true;
    return tile;
  }
  function cells(scale){
    if(yaw!==cam.yaw||pitch!==cam.pitch||selection!==active){
      yaw=cam.yaw;pitch=cam.pitch;selection=active;
      for(const entry of cache.values()) entry.valid=false;
    }
    for(const c of sDyn.cells){
      const phase=Math.round((1-(c.sx||1))/.78*16)/16;
      const tile=projection(c.kind,phase);
      src[0]=c.x;src[1]=-c.y;src[2]=18;
      scene.xform(src,tmp,pos,1,false);
      const size=36*scale*1800/(1800-tmp[2])*(c.st==="eaten"?1-c.t/1.4:1);
      c.px=pos[0];c.py=pos[1];c.radius=size*.24;
      ctx.drawImage(tile,c.px-size/2,c.py-size/2,size,size);
    }
  }
  function advance(dt){
    if(!cam.signals) return;
    const speed=phases[experiment.primary.value]/4.8;
    if(micro) animSlits(dt*speed);
    else for(const f of flows) f.tick(dt,speed);
  }
  const src=new Float32Array(3),tmp=new Float32Array(3),pos=new Float32Array(2);
  function draw(){
    const scale=base.paint();
    if(!cam.signals) return;
    if(micro) return cells(scale);
    for(const f of flows) for(const c of f.dots){
      src[0]=c.px;src[1]=-c.py;src[2]=V.mode==="pulp"?44:0;
      scene.xform(src,tmp,pos,1,false);
      ctx.beginPath();ctx.arc(pos[0],pos[1],Math.max(2,scale*3),0,2*Math.PI);
      ctx.fillStyle=c.__c;ctx.fill();ctx.strokeStyle="white";ctx.lineWidth=.85;ctx.stroke();
    }
  }
  function pick(x,y){
    if(micro&&cam.signals) for(const c of sDyn.cells)
      if(Math.hypot(c.px-x,c.py-y)<c.radius) return cellParts[c.kind];
    return base.pick(x,y);
  }
  return {node,cam,low,parts,advance,draw,focusPart,rebuild,meshes:scene.meshes,pick,
    view(mode){V.mode=mode;experiment.refresh()},
    step(dt,real,elapsed){if(elapsed===undefined) advance(dt)},
    get faceCount(){return base.faces()+26*(cell?.faces.length||0)},
    hint:"Choose a structure in either view to explore its role."};
}
