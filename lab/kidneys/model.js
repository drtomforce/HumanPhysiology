function createNephron(node, segments) {
  const canvas = R3D.makeCanvas(node), {ctx} = canvas;
  const cam = {yaw:0, pitch:0}, center = {c:[225,0,0], r:226};
  const scene = R3D.scene(cam, p=>p, 1600);
  const low = matchMedia("(max-width: 700px)").matches;
  const path = new Float32Array((segments.at(-1).s1+1)*3);
  const projected = new Float32Array(path.length/3*2), camera = new Float32Array(path.length);
  function tube(id, points, radius, color) {
    const m = scene.tube(id,[0,0,0],points,radius,R3D.rgb(color),1,low?5:8);
    m.rings.forEach(({c,e},i)=>{
      for(let j=0;j<3;j++) m.hp[i*3+j] = c[j]+radius*e[j];
    });
    m.sign.fill(1);
  }
  for(const seg of segments) {
    const points = [], last = seg.pts.length-1;
    seg.pts.forEach(([x,y],i)=>{
      const depth = seg.id==="pct" || seg.id==="dct" ? 22*Math.sin(4*Math.PI*i/last) : 0;
      const p = [x,220-y,depth];
      path.set(p,3*(seg.s0+i));
      if(i%(low?9:5)===0 || i===last) points.push(p);
    });
    tube(seg.id,points,["pct","tal","cd"].includes(seg.id)?7:5,"#358c85");
  }
  tube("afferent",[[40,214,0],[90,194,0],[120,176,0],[112,150,0]],5,"#c2414b");
  tube("efferent",[[112,150,0],[134,180,0],[156,196,-8],[174,186,-15]],3,"#c2414b");
  const ring = Array.from({length:17},(_,i)=>[112+19*Math.cos(i*Math.PI/8),150+19*Math.sin(i*Math.PI/8),5]);
  tube("glomerulus",ring,5,"#c2414b");
  let selected = "", dots = [];
  function focusPart(id) { selected = id; }
  function step(dt,real) { dots = neph.dots; }
  const dark = matchMedia("(prefers-color-scheme: dark)");
  const artery = R3D.rgb("#c2414b"), coral = R3D.rgb("#f06c72");
  const aqua = R3D.rgb("#64c7b9");
  const material = m=>dark.matches ? (m.col===artery ? coral : aqua) : m.col;
  // Only the filtrate moves between camera or selection changes.
  const layer = document.createElement("canvas"), surface = layer.getContext("2d");
  let night, yaw, pitch, part, scale, width, height;
  function draw() {
    const {w,h} = canvas;
    ctx.clearRect(0,0,w,h);
    if(night!==dark.matches || yaw!==cam.yaw || pitch!==cam.pitch || part!==selected ||
       width!==w || height!==h || layer.width!==node.width || layer.height!==node.height){
      night = dark.matches;
      yaw = cam.yaw;
      pitch = cam.pitch;
      part = selected;
      width = w;
      height = h;
      layer.width = node.width;
      layer.height = node.height;
      surface.setTransform(ctx.getTransform());
      scale = scene.begin(w,h,center);
      for(const m of scene.meshes) scene.xform(m.hp,m.cp,m.sp,m.n,false);
      scene.paint(surface,scene.faces(material,null,selected,null,surface),null,null,selected);
      scene.xform(path,camera,projected,path.length/3,false);
    }
    ctx.drawImage(layer,0,0,w,h);
    ctx.strokeStyle = "#143e46";
    ctx.lineWidth = 1;
    for(const d of dots) {
      if(!d.c) continue;
      const k = 2*Math.min(Math.floor(d.s),projected.length/2-1);
      ctx.beginPath();
      ctx.arc(projected[k],projected[k+1],2.4*scale,0,Math.PI*2);
      ctx.fillStyle = d.c;
      ctx.globalAlpha = d.fade>0 ? d.fade/.4 : 1;
      ctx.fill();
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  return {node,cam,step,draw,focusPart,low,faceCount:scene.meshes.reduce((n,m)=>n+m.faces.length,0)};
}
