function createNephron(node, segments) {
  const canvas = R3D.makeCanvas(node), {ctx} = canvas;
  const cam = {yaw:0, pitch:0}, center = {c:[225,0,0], r:226};
  const scene = R3D.scene(cam, p=>p, 1600);
  const low = matchMedia("(max-width: 700px)").matches;
  const path = new Float32Array((segments.at(-1).s1+1)*3);
  const projected = new Float32Array(path.length/3*2), camera = new Float32Array(path.length);
  function tube(id, points, radius, color) {
    const m = scene.tube(id,[0,0,0],points,radius,R3D.rgb(color),1,low?5:6);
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
      // Long straight limbs need only their endpoints. Keep the hairpin smooth.
      const straight = seg.id==="atl" || seg.id==="cd" ||
        (seg.id==="tdl" && y<394) || (seg.id==="tal" && y>114);
      if(!i || i===last || (!straight && i%(low?5:3)===0)) points.push(p);
    });
    tube(seg.id,points,["pct","tal","cd"].includes(seg.id)?7:5,"#358c85");
  }
  const red = "#c2414b", blue = "#536cc4", amber = "#c68a19";
  tube("afferent",[[40,214,0],[90,194,0],[128,176,0],[117,161,7]],4,red);
  tube("efferent",[[117,161,7],[134,180,0],[156,196,-8],[168,196,-12],[174,186,-15],[174,160,-15]],3,red);
  tube("vasa",[[174,160,-15],[174,-180,-15],[176,-186,-15],[180,-188,-15]],2.5,red);
  tube("vasa",[[180,-188,-15],[184,-186,-15],[186,-180,-15],[186,80,-15]],2.5,blue);
  tube("ptc",[[70,92,-20],[134,86,-20],[174,85,-15],[216,86,-20],[262,80,-20]],1.6,red);
  tube("ptc",[[150,150,-15],[174,154,-15],[210,152,-15],[240,156,-15]],1.6,red);
  tube("jga",[[104,194,5],[110,190,5],[117,185,5]],4,amber);
  tube("macula",[[156,166,7],[172,171,7],[186,170,7]],3,amber);
  function loop(id,x,y,z,r,thickness,color,n){
    const points = [];
    for(let i=0;i<=n;i++){
      const a = i*2*Math.PI/n;
      points.push([x+r*Math.cos(a),220-y+r*Math.sin(a),z+3*Math.sin(2*a)]);
    }
    tube(id,points,thickness,color);
  }
  loop("bowman",112,70,0,30,3,"#358c85",low?18:26);
  for(const [x,y,z] of [[104,62,4],[118,60,7],[124,74,3],[110,82,6],[98,76,2],[112,70,11]])
    loop("glomerulus",x,y,z,8,2.1,red,low?8:10);
  let selected = "", dots = [];
  function focusPart(id) { selected = id; }
  // Advance the page simulation once for both views, including after a state reset.
  let previous;
  function step(dt,real) {
    const R=Kid.K.R;
    if(previous!==R){
      previous=R;
      // Use renderGlom's relative lumen widths for the two arterioles.
      const aff=clamp(18/Math.pow(R.m*P().aff,.35),5,26)/18;
      const eff=clamp(14/Math.pow(P().eff*clamp(1+.18*(R.ang-1),.8,1.8),.35),4,22)/14;
      for(const m of scene.meshes){
        if(m.part!=="afferent" && m.part!=="efferent") continue;
        const radius=m.r*(m.part==="afferent"?aff:eff);
        m.rings.forEach(({c,e},i)=>{
          for(let j=0;j<3;j++) m.hp[i*3+j]=c[j]+radius*e[j];
        });
      }
      yaw=undefined;
    }
    if(dt>0) animateNephron(dt);
    dots = neph.dots;
  }
  const dark = matchMedia("(prefers-color-scheme: dark)");
  const artery = R3D.rgb("#c2414b"), coral = R3D.rgb("#f06c72");
  const aqua = R3D.rgb("#64c7b9");
  const vein = R3D.rgb(blue), periwinkle = R3D.rgb("#91a4ff");
  const marker = R3D.rgb(amber), highlight = R3D.rgb("#edb334");
  function material(m){
    if(m.part===selected) return highlight;
    if(!dark.matches || m.col===marker) return m.col;
    return m.col===artery ? coral : m.col===vein ? periwinkle : aqua;
  }
  function pick(x,y){ return scene.topFace(x,y)?.part || ""; }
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
      if(layer.width!==node.width) layer.width = node.width;
      if(layer.height!==node.height) layer.height = node.height;
      surface.resetTransform();
      surface.clearRect(0,0,layer.width,layer.height);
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
      const k = 2*Math.min(Math.floor(d.s),projected.length/2-2);
      const t = d.s%1;
      const x = projected[k]+t*(projected[k+2]-projected[k]);
      const y = projected[k+1]+t*(projected[k+3]-projected[k+1]);
      ctx.beginPath();
      ctx.arc(x,y,2.4*scale,0,Math.PI*2);
      ctx.fillStyle = d.c;
      ctx.globalAlpha = d.fade>0 ? d.fade/.4 : 1;
      ctx.fill();
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  return {node,cam,meshes:scene.meshes,pick,step,draw,focusPart,low,faceCount:scene.meshes.reduce((n,m)=>n+m.faces.length,0)};
}
