function createMembrane(node){
  const canvas = R3D.makeCanvas(node), {ctx} = canvas;
  const cam = {pitch:34,yaw:-12}, scene = R3D.scene(cam,p=>p,140);
  const low = matchMedia("(max-width:700px)").matches;
  const rows = low?2:4, stride = rows+1;
  const count = Sim.S.W.pts.length, faces = [];
  const center = {c:[0,0,0],r:21};
  for(let i=0;i<count-1;i++) for(let j=0;j<rows;j++){
    const a = i*stride+j;
    faces.push([a,a+stride,a+stride+1,a+1]);
  }
  const mesh = scene.mesh("sheet","basilar",count*stride,faces);
  mesh.sign.fill(1);
  const amplitude = new Float32Array(count), offset = new Float64Array(count);
  let current, peak, selection = "", sample = -1;
  function pick(x,y){
    const hit = scene.topFace(x,y,true);
    return hit ? Math.floor(hit.f[0]/stride) : -1;
  }
  function inspect(i){
    sample = i;
    focusPart(i<0?"":"basilar");
  }
  function focusPart(id){selection=id}
  function step(dt,real){
    const W = Sim.S.W;
    if(current!==W){
      current = W;
      for(let i=0;i<count;i++){
        const [mm,db] = W.pts[i];
        if(mm===W.peakAt) peak=i*stride+rows/2;
        amplitude[i] = 4.4*clamp((db+40)/110);
        offset[i] = 2*Math.PI*2.6*Math.exp((mm-W.yc)/2.6);
        for(let j=0;j<=rows;j++){
          const k = 3*(i*stride+j);
          mesh.hp[k] = mm-BM_LEN/2;
          mesh.hp[k+2] = 8*(.5-j/rows);
        }
      }
    }
    const phase = 2*Math.PI*1.2*wT;
    for(let i=0;i<count;i++){
      const y = amplitude[i]*Math.sin(phase-offset[i]);
      for(let j=0;j<=rows;j++) mesh.hp[3*(i*stride+j)+1] = y;
    }
  }
  let marker, label;
  function palette(){
    marker = C("--vessel");
    label = C("--ink");
  }
  palette();
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change",palette);
  const teal = R3D.rgb("#31887e"), edge = R3D.rgb("#286e68");
  const material = (m,i)=>rows>2 && (i%rows===0 || i%rows===rows-1) ? edge : teal;
  function draw(){
    const {w,h} = canvas;
    ctx.clearRect(0,0,w,h);
    center.r = 21*Math.min(w,h)/Math.min(w,h*2);
    scene.begin(w,h,center);
    scene.xform(mesh.hp,mesh.cp,mesh.sp,mesh.n,false);
    scene.paint(ctx,scene.faces(material,null,selection,null,ctx),null,null,selection);
    ctx.beginPath();
    ctx.arc(mesh.sp[peak*2],mesh.sp[peak*2+1],6,0,Math.PI*2);
    ctx.fillStyle = marker;
    ctx.strokeStyle = "#fff8ec";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fill();
    if(sample>=0){
      const a = 2*sample*stride, b = a+2*rows;
      ctx.beginPath();
      ctx.moveTo(mesh.sp[a],mesh.sp[a+1]);
      ctx.lineTo(mesh.sp[b],mesh.sp[b+1]);
      ctx.strokeStyle = "#f4bc45";
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    if(!cam.labels) return;
    ctx.fillStyle = label;
    ctx.font = "14px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("Base",w*.12,h-24);
    ctx.fillText("Apex",w*.88,h-24);
  }
  return {node,cam,pick,inspect,step,draw,focusPart,low,faceCount:faces.length,mesh,stride};
}
