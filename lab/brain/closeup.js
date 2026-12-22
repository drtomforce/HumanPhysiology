function createNeuron(node){
  const canvas = R3D.makeCanvas(node), {ctx} = canvas;
  const cam = {yaw:0,pitch:0}, scene = R3D.scene(cam,p=>p,900);
  const low = matchMedia("(max-width:700px)").matches;
  const center = {c:[130,0,0],r:136};
  const cell = R3D.rgb("#328f86"), sheath = R3D.rgb("#dcad80");
  const gold = R3D.rgb("#e79b1e");
  function tube(id,points,r,color=cell,rf){
    const m = scene.tube(id,[0,0,0],points,r,color,1,low?6:8,{rf});
    m.rings.forEach(({c,e,s},i)=>{
      for(let j=0;j<3;j++) m.hp[i*3+j] = c[j]+r*s*e[j];
    });
    m.sign.fill(1);
  }
  function ball(id,x,y,z,r,color=cell){
    // Nodes and terminal bulbs occupy only a few pixels.
    const small=r<5;
    const m = scene.sphere(id,[x,y,z],[r,r,r],low?4:small?5:8,low?6:small?8:12);
    m.col = color;
    m.dirs.forEach((v,i)=>{
      for(let j=0;j<3;j++) m.hp[i*3+j] = m.c[j]+v[j];
    });
    m.sign.fill(1);
  }
  for(const path of neu.svg.querySelectorAll('path[data-part="dendrites"]')){
    const points = [], n = low?4:6;
    for(let i=0;i<=n;i++){
      const p = path.getPointAtLength(path.getTotalLength()*i/n);
      points.push([p.x,95-p.y,(66-p.x)*.18]);
    }
    tube("dendrites",points,2);
  }
  ball("soma",66,0,0,17);
  tube("axonHillock",[[77,0,0],[96,0,0]],8,cell,t=>1-.52*t);
  // Only the gaps are exposed. A single long face can sort in front
  // of a nearer myelin segment when the axon turns towards the viewer.
  for(const [a,b] of [[96,104],[122,126],[144,148],[166,170],[188,192],[210,222]])
    tube("axon",[[a,0,0],[b,0,0]],2.4);
  for(let i=0;i<5;i++){
    const x = 104+i*22;
    tube("myelin",[0,2,5,13,16,18].map(dx=>[x+dx,0,0]),7,sheath,
      t=>.55+.45*Math.sqrt(1-(2*t-1)**2));
    ball("nodes",x+20,0,0,3.2,gold);
  }
  for(const [x,y,z] of [[250,25,10],[254,-3,-9],[250,-29,6]]){
    tube("terminal",[[222,0,0],[x,y,z]],1.7);
    ball("terminal",x,y,z,4.5);
  }
  const route = new Float32Array(NODES_X.flatMap(x=>[x,0,0]));
  const camera = new Float32Array(route.length), screen = new Float32Array(2*NODES_X.length);
  let selected = "", spike = -1, active = false;
  function step(dt,real){
    const s = HH.S, age = s.t-s.spikes.at(-1);
    spike = age>=0 && age<500/HH_SLOW ? Math.floor(age*HH_SLOW*NODES_X.length/500) : -1;
    active = s.V > -50;
  }
  function focusPart(id){selected = id}
  const dark = matchMedia("(prefers-color-scheme: dark)");
  const selection = R3D.rgb("#ab78d1");
  const mint = R3D.rgb("#5ec4b8"), bronze = R3D.rgb("#b08767");
  function material(m){
    if(m.part===selected) return selection;
    if(active && m.part==="soma") return gold;
    if(!dark.matches) return m.col;
    return m.col===cell ? mint : m.col===sheath ? bronze : m.col;
  }
  const layer = document.createElement("canvas"), surface = layer.getContext("2d");
  let night, yaw, pitch, part, scale, lit, width, height;
  function draw(){
    const {w,h} = canvas;
    if(night!==dark.matches || lit!==active || yaw!==cam.yaw || pitch!==cam.pitch || part!==selected ||
       width!==w || height!==h || layer.width!==node.width || layer.height!==node.height){
      night = dark.matches;
      lit = active;
      yaw = cam.yaw;
      pitch = cam.pitch;
      part = selected;
      width = w;
      height = h;
      layer.width = node.width;
      layer.height = node.height;
      surface.setTransform(ctx.getTransform());
      center.r = 136*Math.min(w,h)/Math.min(w,h*1.35);
      scale = scene.begin(w,h,center);
      for(const m of scene.meshes) scene.xform(m.hp,m.cp,m.sp,m.n,false);
      scene.paint(surface,scene.faces(material,null,selected,null,surface),null,null,selected);
      scene.xform(route,camera,screen,NODES_X.length,false);
    }
    ctx.clearRect(0,0,w,h);
    ctx.drawImage(layer,0,0,w,h);
    if(spike>=0){
      ctx.beginPath();
      ctx.arc(screen[2*spike],screen[2*spike+1],6*scale,0,2*Math.PI);
      ctx.fillStyle = "#ffb52e";
      ctx.fill();
      ctx.strokeStyle = "#834512";
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }
  function pick(x,y){return scene.topFace(x,y)?.part || ""}
  return {node,cam,meshes:scene.meshes,pick,step,draw,focusPart,low,get spike(){return spike},
    faceCount:scene.meshes.reduce((n,m)=>n+m.faces.length,0)};
}
