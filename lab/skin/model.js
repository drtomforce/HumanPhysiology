// Orthographic cutaway. Draw the inside of the box, its contents, then the
// outside walls. This keeps small structures behind even a long oblique face.
function skinModel(node,select,refresh){
  const c=R3D.makeCanvas(node), cam={yaw:-21,pitch:17};
  const scene=R3D.scene(cam,p=>p,1e7), {meshes}=scene;
  const small=innerWidth<640;
  const centre={c:[0,.13,0],r:1.79};
  const origin=[0,0,0], rings=small?4:6;
  let active="", phase=0, blood=0, water=0;
  function finish(m,col,band=0,sign=1){
    m.base=R3D.rgb(col);
    m.band=band;
    m.sign.fill(sign);
    return m;
  }
  function tube(part,col,points,r,per=1,band=0,rf){
    const m=scene.tube(part,origin,points,r,col,per,r<.05?4:rings,{caps:false,rf});
    m.rings.forEach(({c,e,s},i)=>{
      for(let j=0;j<3;j++) m.hp[i*3+j]=c[j]+r*s*e[j];
    });
    return finish(m,col,band);
  }
  function ellipsoid(part,col,x,y,z,a,b,d,band=0){
    const m=scene.sphere(part,[x,y,z],[a,b,d],a<.05?2:small?3:4,a<.05?4:rings);
    m.dirs.forEach((v,i)=>{
      for(let j=0;j<3;j++) m.hp[i*3+j]=m.c[j]+v[j];
    });
    return finish(m,col,band,1);
  }
  function quad(part,col,a,b,d,e,band,sign=1){
    const m=scene.mesh("plane",part,4,[[0,1,2,3]]);
    m.hp.set([...a,...b,...d,...e]);
    return finish(m,col,band,sign);
  }
  const X=1.42,Z=.78,top=1,bottom=-1.13;
  const layers=[
    ["hypodermis","#e9b952",bottom,-.65],
    ["reticular","#e39885",-.65,.52],
    ["reticular","#f3ad93",.52,.72],
    ["basale","#ba6e54",.72,.79],
    ["basale","#f1b58b",.79,.93],
    ["corneum","#e2a36d",.93,top]
  ];
  // Counterclockwise as seen from outside. The front is open.
  const walls=[[[X,Z],[X,-Z]],[[X,-Z],[-X,-Z]],[[-X,-Z],[-X,Z]]];
  for(const [id,col,y,h] of layers){
    for(const [[a,b],[d,e]] of walls){
      for(const sign of [-1,1])
        quad(id,col,[a,y,b],[d,y,e],[d,h,e],[a,h,b],2*sign,sign);
    }
    if(y<.72) quad(id,col,[-X,y,-.47],[X,y,-.47],[X,h,-.47],[-X,h,-.47],-1);
    if(y>=.72)
      quad(id,col,[-X,y,Z],[X,y,Z],[X,h,Z],[-X,h,Z],2);
  }
  for(const sign of [-1,1]){
    quad("hypodermis","#ffd775",[-X,bottom,-Z],[X,bottom,-Z],[X,bottom,Z],[-X,bottom,Z],2*sign,sign);
    quad("corneum","#c88662",[-X,top,Z],[X,top,Z],[X,top,-Z],[-X,top,-Z],2*sign,sign);
  }
  // Stagger the outer cells. Eczema opens gaps in the lipid seams.
  const tiles=[], nx=small?8:12,nz=small?5:7;
  for(let j=0;j<nz;j++) for(let i=0;i<nx+(j%2);i++){
    const u=i-.5*(j%2), x=X*(2*Math.max(0,u)/nx-1), end=X*(2*Math.min(nx,u+1)/nx-1);
    const z=Z*(2*j/nz-1), back=z+2*Z/nz;
    const t=quad("corneum",["#f0b68f","#efb188","#f3bc93"][(i+2*j)%3],
      [x,1,back],[end,1,back],[end,1,z],[x,1,z],3);
    t.rest=t.hp.slice();
    tiles.push(t);
  }
  const caps=[];
  for(let i=0;i<18;i++){
    const x=-1.34+i*.157;
    caps.push(quad("basale","#75412d",[x-.052,.738,Z],[x+.052,.738,Z],[x+.04,.768,Z],[x-.04,.768,Z],3));
  }
  for(let i=0;i<9;i++){
    const x=-1.24+i*.31;
    ellipsoid("hypodermis",i%2?"#f5c55e":"#ffdc80",x,-.89,.59,.17,.20,.16,0);
  }
  for(let j=0;j<(small?4:7);j++){
    const y=-.54+j*(small?.25:.15);
    const pts=[];
    for(let i=0;i<=8;i++) pts.push([(i-4)*.343,y+.045*Math.sin(i*1.6+j*2),-.28+.15*Math.cos(i+j)]);
    tube("collagen",j%2?"#ffcab1":"#db816e",pts,.029);
  }
  // The gland duct and the shaft continue through the roof to their pores.
  tube("follicle","#a45739",[[-.38,-.46,.4],[-.46,-.31,.4],[-.72,.74,.4]],.135,4,0,t=>t===0?.06:1);
  tube("follicle","#472a24",[[-.39,-.38,.54],[-.55,.18,.54],[-.78,1,.54]],.042,3);
  tube("follicle","#482b23",[[-.78,1,.54],[-.94,1.32,.54],[-1.24,1.57,.54]],.041,4,4,t=>1-.94*t*t);
  tube("sebaceous","#e4a032",[[-.63,.43,.54],[-.4,.31,.54]],.043);
  for(const [x,y] of [[-.31,.27],[-.41,.4],[-.28,.45],[-.2,.34]])
    ellipsoid("sebaceous","#ffcb52",x,y,.54,.102,.107,.095);
  const coil=[];
  for(let i=0;i<=24;i++){
    const a=i*Math.PI/4;
    coil.push([.63+.157*Math.sin(a),-.46+.012*i,.4+.14*Math.cos(a)]);
  }
  coil.push([.63,.1,.54],[.58,.44,.54],[.66,.72,.54],[.66,1,.54]);
  const duct=tube("eccrine","#478cae",coil,.046);
  const bead=ellipsoid("eccrine","#49bdeb",.66,1,.54,.09,.13,.09,4);
  const vessel=[];
  for(let i=0;i<=6;i++){
    const x=-1.26+i*.42;
    vessel.push([x-.13,.39,.12],[x-.06,.57,.12],[x,.63,.12],[x+.07,.56,.12],[x+.13,.39,.12]);
  }
  tube("capillary","#c84445",vessel,.018);
  tube("capillary","#bd3c49",[[-1.4,.39,.12],[1.4,.39,.12]],.03);
  tube("capillary","#ba3040",[[-1.4,-.57,.12],[1.4,-.57,.12]],.046);
  tube("capillary","#526ab5",[[-1.4,-.6,.33],[1.4,-.6,.33]],.04);
  tube("capillary","#ba3040",[[-1.17,-.57,.12],[-1.15,-.21,.1],[-1.22,.13,.12],[-1.17,.39,.12]],.036,2);
  tube("capillary","#526ab5",[[1.17,-.6,.33],[1.09,-.22,.26],[1.21,.12,.19],[1.17,.39,.12]],.036,2);
  const drops=Array.from({length:14},(_,i)=>ellipsoid("corneum","#298ec8",
    -1.23+2.46*((i*7)%15)/14,1,.42-.27*(i%4),.024,.029,.024,4));
  const cells=Array.from({length:5},()=>ellipsoid("capillary","#ffac79",0,-.57,.16,.038,.026,.016));
  const sweat=Array.from({length:3},()=>ellipsoid("eccrine","#9beeff",0,0,0,.033,.033,.033));
  function move(m,x,y,z,k=1){
    for(let i=0;i<m.n;i++){
      const v=m.dirs[i];
      m.hp[i*3]=x+k*v[0];m.hp[i*3+1]=y+k*v[1];m.hp[i*3+2]=z+k*v[2];
    }
  }
  function step(dt,real){
    water=(water+dt*.05*TEWL[P.barrier]/6)%1;
    phase=(phase+dt*(.05+.5*skinNow().sw/1.5))%1;
    blood=(blood+dt*(.06+.14*skinNow().sbf/1.2))%1;
  }
  let barrier,type,flow;
  function update(){
    if(barrier!==P.barrier){
      barrier=P.barrier;
      const rough=barrier==="eczema", gap=rough?.029:barrier==="healthy"?.004:.01;
      for(let i=0;i<tiles.length;i++){
        const m=tiles[i],v=m.hp,r=m.rest;
        m.hidden=rough && i%5===1;
        for(let j=0;j<4;j++){
          v[3*j]=r[3*j]+(j===0||j===3?gap:-gap);
          v[3*j+1]=1.005+(rough?.045*(1+Math.sin(i*7+j)):.002);
          v[3*j+2]=r[3*j+2]+(j<2?-gap:gap);
        }
      }
    }
    if(type!==P.stype){
      type=P.stype;
      for(const m of caps) m.base=R3D.rgb(mixHex("#d79068","#45201b",type/6));
    }
    if(flow!==skinNow().sbf){
      flow=skinNow().sbf;
      for(const m of meshes) if(m.part==="reticular")
        m.base=R3D.rgb(mixHex(m.hp[1]>.5?"#f3ad93":"#e39885","#e2474a",clamp((flow-.3)/2.5)*.55));
    }
    const n=A.water.length;
    for(let i=0;i<drops.length;i++){
      const m=drops[i];
      m.hidden=i>=n;
      move(m,m.c[0],1.04+.48*((water+i/n)%1),m.c[2]);
    }
    for(let i=0;i<cells.length;i++) move(cells[i],2.7*((blood+i/5)%1)-1.35,-.57,.16);
    bead.hidden=!skinNow().sw;
    move(bead,.66,1.035,.54,.45+.6*phase);
    for(let i=0;i<3;i++){
      const m=sweat[i], f=((phase+i/3)%1)*4,j=24+Math.floor(f);
      const a=duct.pts[j],b=duct.pts[j+1];
      m.hidden=bead.hidden;
      move(m,lerp(a[0],b[0],f%1),lerp(a[1],b[1],f%1),.581);
    }
  }
  const material=m=>m.base;
  // Blood and water move on every frame. Reuse the projected tissue
  // and its lighting until the camera, size, selection or physiology changes.
  const moving=R3D.scene(cam,p=>p,1e7), fixed=[], items=[];
  const all=meshes.slice();
  for(const m of [bead,...drops,...cells,...sweat]){
    meshes.splice(meshes.indexOf(m),1);
    moving.meshes.push(m);
  }
  let yaw,pitch,width,height,selected;
  function project(layer,out){
    layer.begin(c.w,c.h,centre);
    for(const m of layer.meshes) layer.xform(m.hp,m.cp,m.sp,m.n,false);
    for(const item of layer.faces(material,null,active,null,c.ctx)){
      const m=item.m;
      if(m.hidden){item.visible=false;continue}
      item.z+=10*(m.band===4 && cam.pitch<0?-4:m.band);
      out.push(item);
    }
  }
  function draw(){
    const rebuild=yaw!==cam.yaw || pitch!==cam.pitch || selected!==active ||
      width!==node.width || height!==node.height || type!==P.stype ||
      flow!==skinNow().sbf || barrier!==P.barrier;
    update();
    if(rebuild){
      fixed.length=0;
      project(scene,fixed);
      yaw=cam.yaw;pitch=cam.pitch;selected=active;
      width=node.width;height=node.height;
    }
    items.length=0;
    for(const item of fixed) items.push(item);
    project(moving,items);
    c.ctx.clearRect(0,0,c.w,c.h);
    scene.paint(c.ctx,items);
  }
  function turn(dx,dy){
    cam.yaw+=dx;cam.pitch=clamp(cam.pitch+dy,-85,85);refresh();
  }
  const model={node,cam,meshes:all,step,draw,focusPart(id){active=id},
    pick:(x,y)=>scene.topFace(x,y)?.part};
  R3D.turnable(node,{turn,tap(e){
    const r=node.getBoundingClientRect(), id=model.pick(e.clientX-r.left,e.clientY-r.top);
    if(id) select(id);
  }});
  node.onkeydown=e=>{
    if(!["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    turn(e.key==="ArrowLeft"?-8:e.key==="ArrowRight"?8:0,e.key==="ArrowUp"?-8:e.key==="ArrowDown"?8:0);
  };
  return model;
}
