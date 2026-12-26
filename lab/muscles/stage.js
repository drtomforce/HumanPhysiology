// Shapes and drawing shared by the whole muscle and the sarcomere. Everything
// runs along X. An angle of 0 points up and a quarter turn points to the reader.
function muscleStage(node,cam,CENTRE,wide,deep){
  const base=anatomyCanvas(node,cam,CENTRE), {scene,ctx,low}=base, {meshes}=scene;
  const {sin,cos,PI,min,max,abs,hypot}=Math, {v3}=R3D;
  const tone=(a,b,t=0)=>b?R3D.cmix(R3D.rgb(C(a)),R3D.rgb(C(b)),t):R3D.rgb(C(a));
  const gold=R3D.rgb("#ebad35");
  let selected="";

  // rows × n points, closed round n. style(i,j) gives a face's [colour, part].
  function loft(part,rows,n,place,style,extra){
    const faces=[];
    for(let i=0;i<rows-1;i++) for(let j=0;j<n;j++){
      const k=(j+1)%n;
      faces.push([i*n+j,i*n+k,(i+1)*n+k,(i+1)*n+j]);
    }
    const m=scene.mesh("tube",part,rows*n,faces,extra);
    if(typeof style==="function"){
      const looks=faces.map((_,f)=>style(Math.floor(f/n),f%n));
      m.palette=looks.map(l=>l[0]);
      if(looks.some(l=>l[1])) m.ids=looks.map(l=>l[1]||part);
    }else m.col=style;
    for(let i=0;i<rows;i++) for(let j=0;j<n;j++){
      const p=place(i,j), v=3*(i*n+j);
      m.hp[v]=p[0]; m.hp[v+1]=p[1]; m.hp[v+2]=p[2];
    }
    m.rest=m.hp.slice();
    m.sign.fill(1);
    return m;
  }
  // The enclosed volume tells which way a closed skin faces.
  function face(m){
    let volume=0;
    const v=i=>[m.hp[i*3],m.hp[i*3+1],m.hp[i*3+2]];
    for(const f of m.faces){
      const [a,b,c,d]=f.map(v);
      volume+=v3.dot(a,v3.cross(b,c))+v3.dot(a,v3.cross(c,d));
    }
    m.sign.fill(volume<0?-1:1);
    return m;
  }
  // Turned on a lathe. Each row is [x, radius, colour, part], and its look
  // covers the skin as far as the next row. (y,z) moves the axis.
  function lathe(part,rows,n,y=0,z=0,extra){
    return loft(part,rows.length,n,(i,j)=>{
      const [x,r]=rows[i], a=2*PI*j/n;
      return [x,y+r*cos(a),z+r*sin(a)];
    },(i,j)=>{
      const [,,look,id]=rows[i];
      return [Array.isArray(look[0])?look[j%look.length]:look,id];
    },extra);
  }
  function pipe(part,pts,r,color,n=4,extra){
    // Without caps where both ends are buried in something else.
    const bare=extra?.bare?0:1, rows=pts.length+2*bare;
    let p,u,w;
    return face(loft(part,rows,n,(i,j)=>{
      if(!j){
        const q=clamp(i-bare,0,pts.length-1), t=v3.norm(v3.sub(pts[min(pts.length-1,q+1)],pts[max(0,q-1)]));
        p=pts[q]; u=v3.norm(v3.cross(t,abs(t[2])>.9?[0,1,0]:[0,0,1])); w=v3.cross(t,u);
      }
      const k=bare&&(i===0||i===rows-1)?0:r, c=k*cos(j*2*PI/n), d=k*sin(j*2*PI/n);
      return [p[0]+u[0]*c+w[0]*d,p[1]+u[1]*c+w[1]*d,p[2]+u[2]*c+w[2]*d];
    },color,extra));
  }
  // An egg on a cylinder of radius r at angle a: half-lengths along X, outwards and round.
  function egg(part,x,a,r,[rx,ro,rt],color,extra,rows=low?4:5,n=low?5:6){
    const y=cos(a),z=sin(a);
    return face(loft(part,rows,n,(i,j)=>{
      const v=PI*i/(rows-1), h=2*PI*j/n, o=r+ro*sin(v)*cos(h), t=rt*sin(v)*sin(h);
      return [x-rx*cos(v),y*o-z*t,z*o+y*t];
    },color,extra));
  }
  const curve=(pts,n)=>Array.from({length:n},(_,i)=>{
    const u=i/(n-1)*(pts.length-1), k=min(pts.length-2,Math.floor(u));
    return R3D.catmull(pts[max(0,k-1)],pts[k],pts[k+1],pts[min(pts.length-1,k+2)],u-k);
  });

  /* ---------- dots that share the depth order of the mesh ---------- */
  const pool=[]; let used=0, scale=1;
  const at={world:new Float32Array(3),cam:new Float32Array(3),screen:new Float32Array(2)};
  function dot(x,y,z,r,color,near=2){
    at.world[0]=x; at.world[1]=y; at.world[2]=z;
    scene.xform(at.world,at.cam,at.screen,1,false);
    const d=pool[used]||(pool[used]={t:1}); used++;
    d.z=at.cam[2]+near; d.x=at.screen[0]; d.y=at.screen[1]; d.r=max(1.2,r*scale); d.col=color;
  }
  function chunk(g,d){
    g.beginPath(); g.arc(d.x,d.y,d.r,0,2*PI);
    g.fillStyle=d.col; g.fill();
    if(d.r>2){g.lineWidth=.7;g.strokeStyle="#fffa";g.stroke()}
  }
  // A gradient costs more than the small face it fills. A face shaded over less
  // than this many pixels gets the colour halfway.
  const SMALL=15, plain=[]; let next=0;
  // "rgb(r,g,b)" as one number
  function whole(c){
    let all=0, part=0;
    for(let i=4;i<c.length;i++){
      const d=c.charCodeAt(i)-48;
      if(d>=0) part=part*10+d; else{all=all*256+part;part=0}
    }
    return all;
  }
  const shader={createLinearGradient(x0,y0,x1,y1){
    if(hypot(x1-x0,y1-y0)>SMALL) return ctx.createLinearGradient(x0,y0,x1,y1);
    const p=plain[next]||(plain[next]={flat:"",addColorStop(at,c){
      if(!at){this.flat=c;return}
      const a=whole(this.flat), b=whole(c);
      this.flat="#"+(0x1000000+((a&0xfefefe)>>1)+((b&0xfefefe)>>1)).toString(16).slice(1);
    }});
    next++;
    return p;
  }};
  const material=(m,i)=>selected&&selected===(m.ids?m.ids[i]:m.part)?gold:m.palette?m.palette[i]:m.col;
  function paint(dots){
    const px=ctx.getTransform().a, w=node.width/px, h=node.height/px;
    // Keep both ends in view, on a narrow screen and when the length stands upright.
    const upright=abs(sin(cam.yaw*PI/180)*sin(cam.pitch*PI/180));
    CENTRE.r=max(CENTRE.least,min(w,h)*.47*max(wide/w,1.1*(wide*upright+deep*Math.sqrt(1-upright*upright))/h));
    ctx.clearRect(0,0,w,h);
    scale=scene.begin(w,h,CENTRE);
    for(const m of meshes) scene.xform(m.hp,m.cp,m.sp,m.n,false);
    next=0;
    const items=scene.faces(material,null,selected,null,shader);
    for(const it of items){
      it.z+=it.near||it.m.near||0;
      if(it.col.flat) it.col=it.col.flat;
    }
    used=0;
    dots();
    for(let i=0;i<used;i++) items.push(pool[i]);
    scene.paint(ctx,items,chunk,null,selected);
    follow();
  }
  // Each label holds on to the point of the mesh nearest to where it was put.
  let built;
  function follow(){
    const fresh=built!==meshes[0];
    built=meshes[0];
    for(const l of model.labels||[]){
      if(!l.shown) continue;
      if(fresh) l.m=null;
      if(!l.m || l.x!==l.fx || l.y!==l.fy){
        let best=1e9;
        for(const m of meshes) if(m.part===l.id||m.ids?.includes(l.id)) for(let i=0;i<m.n;i++){
          const d=hypot(m.sp[2*i]-l.x,m.sp[2*i+1]-l.y);
          if(d<best){best=d;l.m=m;l.v=i}
        }
        if(best===1e9){l.shown=false;continue}   // cut open and whole don't have all the same parts
        l.dx=l.x-l.m.sp[2*l.v]; l.dy=l.y-l.m.sp[2*l.v+1];
      }
      l.fx=l.x=l.m.sp[2*l.v]+l.dx; l.fy=l.y=l.m.sp[2*l.v+1]+l.dy;
    }
  }
  const model={node,cam,low,meshes,
    focusPart(id){
      selected=id; base.focusPart(id);
      for(const e of document.querySelectorAll("main svg [data-part]")) e.classList.toggle("chosen",e.dataset.part===id);
    },
    pick:base.pick,
    step(dt,real,elapsed){if(elapsed===undefined) model.tick?.(dt)},
    get faceCount(){return base.faces()}, get selected(){return selected},
    hint:"Choose a structure in either view to explore its role."};
  return {model,meshes,low,tone,loft,face,lathe,pipe,egg,curve,dot,paint};
}

/* The muscle changes shape all the time, so nothing can be kept from one frame
   to the next. 30 pictures a second are enough, or fewer where time is slowed. A turn, a choice or a new size
   is drawn at once. Call this after mount(). */
function steady(model,rate=30){
  let wait=0, seen="", stepped=false;
  const {step,draw,node,cam}=model, g=node.getContext("2d"), MARK=1;
  model.step=(dt,real,elapsed)=>{step(dt,real,elapsed);wait=dt?wait-real:0;stepped=true};
  model.draw=()=>{
    const now=[cam.yaw,cam.pitch,cam.labels,cam.signals,model.selected,model.open].join();
    // A new size wipes the canvas and this mark with it. Then it has to be drawn at once.
    if(stepped && wait>.001 && now===seen && g.lineDashOffset===MARK) return;
    seen=now; stepped=false;
    if(wait<=.001) wait=1/rate;
    draw();
    g.lineDashOffset=MARK;   // changes nothing, as no line here is dashed
  };
}
/* The camera row of the organ pages: Front, Left, Right, Back, Above, Below, Spin. */
function cameraRow(model){
  const row=$("#home").parentElement;
  function angle(title,yaw,pitch,before){
    const b=document.createElement("button");
    b.type="button"; b.textContent=title;
    b.onclick=()=>{
      $("#home").click();
      model.cam.yaw=yaw; model.cam.pitch=pitch; experiment.refresh();
    };
    row.insertBefore(b,before);
  }
  angle("Front",0,6,$("#home").nextSibling);
  angle("Below",0,-70,row.querySelector("[data-layer=spin]"));
  const views=document.querySelectorAll("[data-view]");
  const mark=()=>{for(const b of views) b.setAttribute("aria-pressed",(b.dataset.view==="open")===model.open)};
  for(const b of views) b.addEventListener("click",mark);
  experiment.box.querySelector("header button").addEventListener("click",()=>$('[data-view="open"]').click());
  mark();
}
