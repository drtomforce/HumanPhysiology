// Controls shared by whole-organ comparisons.
const $ = selector=>document.querySelector(selector);
const clamp = (x,a=0,b=1)=>Math.max(a,Math.min(x,b));
const lerp = (a,b,t)=>a+(b-a)*t;
const O = {bindParts(){}};
function el(tag,attrs,parent){
  const n = document.createElementNS("http://www.w3.org/2000/svg",tag);
  for(const key in attrs) n.setAttribute(key,attrs[key]);
  parent.append(n);
  return n;
}
function mount(model,reference,change,animate){
  const {node,cam} = model, home = {...cam};
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let visible=false, diagram=false, dirty=true, paused=false, selected="";
  function pause(on){
    paused=on;
    $("#play").textContent=on?"Play":"Pause";
  }
  pause(motion.matches || location.search.includes("fixed"));
  motion.onchange=()=>pause(motion.matches);
  $("#play").onclick=()=>pause(!paused);
  function refresh(){
    change($("select").value);
    model.step(0,0);
    dirty=true;
  }
  $("select").onchange=refresh;
  const caption=$("#caption");
  function select(id){
    if(!model.parts[id]) id="";
    selected=id===selected?"":id;
    model.focusPart(selected);
    for(const b of $("#parts").children) b.setAttribute("aria-pressed",b.value===selected);
    describe(selected);
    dirty=true;
  }
  for(const [id,[name]] of Object.entries(model.parts)){
    const b=document.createElement("button");
    b.value=id;
    b.textContent=name;
    b.onclick=()=>select(id);
    b.onfocus=()=>describe(id);
    b.onblur=()=>describe(selected);
    $("#parts").append(b);
  }
  select("");
  reference.onclick=e=>select(e.target.closest("[data-part]")?.dataset.part);
  function rotate(dx,dy){
    cam.yaw+=dx;
    cam.pitch=clamp(cam.pitch+dy,-85,85);
    dirty=true;
  }
  $("#home").onclick=()=>rotate(home.yaw-cam.yaw,home.pitch-cam.pitch);
  node.onkeydown=e=>{
    if(e.key==="Escape" && selected) select(selected);
    if(!e.key.startsWith("Arrow")) return;
    e.preventDefault();
    rotate(e.key==="ArrowLeft"?-12:e.key==="ArrowRight"?12:0,e.key==="ArrowUp"?12:e.key==="ArrowDown"?-12:0);
  };
  let x,y;
  node.onpointerdown=e=>{x=e.clientX;y=e.clientY;node.setPointerCapture(e.pointerId)};
  function describe(id){
    const part=model.parts[id];
    const text=part?part[0]+" · "+part[1]:model.hint;
    if(caption.textContent!==text) caption.textContent=text;
  }
  node.onpointerleave=()=>describe(selected);
  node.onpointermove=e=>{
    if(!cam.spin && !e.buttons && e.pointerType==="mouse") describe(model.pick(e.offsetX,e.offsetY)||selected);
    if(node.hasPointerCapture(e.pointerId)) rotate(.45*e.movementX,-.45*e.movementY);
  };
  node.onpointerup=e=>{
    if(Math.hypot(e.clientX-x,e.clientY-y)<5) select(model.pick(e.offsetX,e.offsetY));
  };
  for(const b of document.querySelectorAll("[data-view]")) b.onclick=()=>{
    model.view(b.dataset.view);
    dirty=true;
  };
  const turnPanel=modelPanel(model,()=>dirty=true,model.parts,
    model.parts.frontal?"Activity":model.parts.pinna?"Sound & impulses":"Flow");
  matchMedia("(prefers-color-scheme: dark)").onchange=()=>dirty=true;
  refresh();
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.target===node) visible=entry.isIntersecting;
      else diagram=entry.isIntersecting;
    }
    dirty=true;
  });
  observer.observe(node);
  observer.observe(reference);
  new ResizeObserver(()=>dirty=true).observe(node);
  let last=performance.now();
  let elapsed=0;
  function frame(now){
    const real=clamp((now-last)/1000,0,.05);
    last=now;
    if(visible) turnPanel(real);
    if((visible||diagram) && (!paused||dirty)){
      const dt=paused?0:real*experiment.speed;
      elapsed+=dt;
      model.advance?.(dt);
      if(diagram) animate(dt,elapsed);
      if(visible){model.step(dt,real,elapsed);model.draw()}
      dirty=false;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.organ=model;
}

// Cache opaque anatomy until the camera, geometry, resolution or highlight changes.
// The projection and pick list are retained for the moving physiology overlay.
function anatomyCanvas(node,cam,center){
  const canvas=R3D.makeCanvas(node), {ctx}=canvas;
  const scene=R3D.scene(cam,p=>p,1800);
  const layer=document.createElement("canvas"), surface=layer.getContext("2d");
  const low=matchMedia("(max-width:700px)").matches;
  const highlight=R3D.rgb("#ebad35");
  let yaw,pitch,width,height,scale,selected="",stale=true;
  const id=(m,i)=>m.ids?m.ids[i]:m.part;
  const material=(m,i)=>selected===id(m,i)?highlight:(m.palette?m.palette[i]:m.col);
  function paint(detail,prepare,drawLine){
    const {w,h}=canvas;
    if(stale||width!==w||height!==h||layer.width!==node.width||layer.height!==node.height||yaw!==cam.yaw||pitch!==cam.pitch){
      stale=false;
      width=w; height=h;
      yaw=cam.yaw; pitch=cam.pitch;
      layer.width=node.width; layer.height=node.height;
      surface.setTransform(ctx.getTransform());
      scale=scene.begin(w,h,center);
      for(const m of scene.meshes) scene.xform(m.hp,m.cp,m.sp,m.n,false);
      const items=scene.faces(material,null,selected,null,surface);
      if(prepare) prepare(items);
      scene.paint(surface,items,drawLine,null,selected);
      if(detail) detail(surface,scale);
    }
    ctx.clearRect(0,0,w,h);
    ctx.drawImage(layer,0,0,w,h);
    return scale;
  }
  function pick(x,y){
    const it=scene.topFace(x,y,true);
    return it?id(it.m,it.m.faces.indexOf(it.f)):"";
  }
  function tube(part,points,r,color,per=2,rf){
    const m=scene.tube(part,[0,0,0],points,r,R3D.rgb(color),per,low?6:10,{rf});
    m.rings.forEach(({c,s,e},i)=>{
      for(let j=0;j<3;j++) m.hp[i*3+j]=c[j]+r*s*e[j];
    });
    m.sign.fill(1);
    return m;
  }
  function oval(part,c,r,color,lat=10,lon=18){
    const m=scene.sphere(part,c,r,low?Math.ceil(lat*.65):lat,low?Math.ceil(lon*.65):lon);
    m.col=R3D.rgb(color);
    m.sign.fill(1);
    m.dirs.forEach((v,i)=>{for(let j=0;j<3;j++) m.hp[i*3+j]=c[j]+v[j]});
    return m;
  }
  function focusPart(id){selected=id;stale=true}
  function invalidate(){stale=true}
  const faces=()=>scene.meshes.reduce((sum,m)=>sum+m.faces.length,0);
  return {node,cam,ctx,scene,low,paint,pick,tube,oval,focusPart,invalidate,faces};
}
