// A continuous head surface with a selectable dissection window. The same
// (u,v) coordinates drive anatomy, colour and projection, even in profile.
(()=>{
  const get=id=>document.getElementById(id);
  const node=get("portrait"), canvas=R3D.makeCanvas(node);
  const cam={yaw:-12,pitch:0,spin:false}, scene=R3D.scene(cam,p=>p,40);
  const small=innerWidth<640, cols=small?54:64, rows=small?52:60, stride=cols+1;
  const faces=[];
  for(let j=0;j<rows;j++) for(let i=0;i<cols;i++){
    const a=j*stride+i;
    faces.push([a,a+1,a+stride+1,a+stride]);
  }
  const mesh=scene.mesh("head","skin",(rows+1)*stride,faces);
  const {sin,cos,exp,abs,sqrt,PI,max,min}=Math;
  const bell=(x,w)=>exp(-x*x/(w*w));
  const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  const centres={c:[0,0,0],r:1.13};
  const inputs=["fullness","pigment","elevation","tone","lines"].map(get);
  const [fill,pigment,light,tone,lines]=inputs;
  const names=["skin","fat","muscle","bone"];
  const descriptions=[
    "Skin • Look at the curve from the lower lid to the cheek. The same skin colour can look different across that curve.",
    "Fat • Yellow lobules show cheek fat. Change fullness and watch how the surface on the other side follows the tissue beneath it.",
    "Muscle • The circular fibres of orbicularis oculi close the eyelids. The model shows this muscle in isolation around the eye.",
    "Bone • The rim of the eye socket meets the cheekbone below and to the side. The dark recess represents the orbit with its contents omitted."
  ];
  const palette=[[250,201,165],[225,164,127],[190,127,90],[144,87,59],[94,55,42]];
  let depth=0, visible=false, dirty=true;
  const volume=()=>+fill.value/4;
  function geometry(){
    const full=volume();
    for(let j=0,k=0;j<=rows;j++){
      const v=j/rows, phi=PI*v, y=1.1*cos(phi), ring=sin(phi);
      const jaw=smooth((-y-.25)/.8);
      for(let i=0;i<=cols;i++,k+=3){
        const u=(i/cols-.5)*2;
        const angle=1.43*u+(PI-1.43)*u**5;
        const x=.775*ring*sin(angle)*(1-.13*jaw),a=abs(x);
        const front=smooth(cos(angle)*2);
        let z=.88*ring*cos(angle)-.055+.49*jaw**2;
        const eye=bell(a-.306,.205), orbit=bell(a-.32,.247)*bell(y-.06,.185);
        const cheek=bell(a-.4,.26)*bell(y+.25,.26);
        const hollow=bell(a-.29,.2)*bell(y+.1-.16*(a-.29),.061);
        const rim=bell(y-.24,.08)*eye;
        const lid=.069*eye*bell(y-.049,.084);
        const nose=.18*bell(x,.085)*bell(y+.045,.265)+.23*bell(x,.116)*bell(y+.216,.091)
          +.118*bell(a-.108,.054)*bell(y+.235,.051);
        const lip=bell(x,.195)*(.066*bell(y+.427,.042)+.075*bell(y+.514,.048));
        const muzzle=.072*bell(x,.305)*bell(y+.399,.23);
        const chin=.094*bell(x,.278)*bell(y+.805,.14);
        const cut=smooth((1-((angle-.485)/.45)**2-((y+.081)/.435)**2)*2.1)*front;
        const soft=cheek*(.035+.105*full)-hollow*(.076-.061*full);
        let relief=-.115*orbit+.064*rim+lid+soft+nose+lip+muzzle+chin;
        if(depth){
          // Every exposed surface lies beneath the intact contour.
          let delta=.029;
          if(depth>1) delta+=.056+soft+.033*cheek;
          if(depth>2) delta+=.025+.15*orbit+lid;
          relief-=cut*delta;
        }
        mesh.hp[k]=x;mesh.hp[k+1]=y;mesh.hp[k+2]=z+front*relief;
      }
    }
  }

  // A generated colour map in unwrapped coordinates. Only the surface
  // pigment changes with the pigment control. Light is applied separately.
  const size=small?320:512, tex=new Uint8ClampedArray(size*size*3);
  function paintSkin(){
    const base=palette[+tone.value], shade=+pigment.value/4, detail=+lines.value;
    for(let j=0,k=0;j<size;j++){
      const phi=PI*j/size, y=1.1*cos(phi), ring=sin(phi);
      for(let i=0;i<size;i++,k+=3){
        const u=(i/size-.5)*2,angle=1.43*u+(PI-1.43)*u**5;
        const x=.775*ring*sin(angle)*(1-.13*smooth((-y-.25)/.8)),a=abs(x);
        let r=base[0],g=base[1],b=base[2];
        if(cos(angle)>.15){
          const q=(a-.31)/.192, lid=.027+.049*q*q+.016*q;
          const eye=smooth((1-abs(q))*5);
          const blush=bell(a-.41,.19)*bell(y+.21,.16);
          const under=bell(q,.91)*bell(y+.092-.035*q,.072)*shade;
          const lipline=-.47+.028*(a/.23)**2-.01*bell(a-.063,.04);
          const mouth=smooth((.244-a)*12);
          const lips=mouth*bell(y-lipline,.063-.014*bell(x,.035));
          const crease=mouth*bell(y-lipline,.009);
          const brow=eye*bell(y-.254+.044*q*q-.018*q,.023);
          const lashes=eye*bell(y-lid,.009);
          const nostril=bell(a-.093,.04)*bell(y+.267-.08*(a-.093),.015);
          const outside=a-.46;
          const fan=bell(outside-.102,.095)*(bell(y-.079+.55*outside,.007)+bell(y-.085-.105*outside,.007)+bell(y-.062+.98*outside,.007));
          const fold=eye*bell(y-lid+.09,.009);
          const forehead=bell(a,.43)*bell(y-.52,.129)*bell(sin(37*y+4*a*a),.23);
          const texture=(fan+fold+.53*forehead)*.068*detail;
          const tint=1-texture-.38*under-.46*brow-.62*lashes-.52*nostril-.43*crease
            -.13*eye*bell(y-lid-.082,.013);
          r*=tint*(1+.035*blush-.06*lips);
          g*=tint*(1-.09*blush-.34*lips-.13*under);
          b*=tint*(1-.04*blush-.14*lips);
          const window=((angle-.485)/.414)**2+((y+.081)/.416)**2;
          const radius=Math.hypot((x-.313)/.232,(y-.061)/.164);
          if(depth && x>0 && window<1 && cos(angle)>.28){
            if(window>.91){r=161;g=72;b=53}
            else if(depth===3){
              const d=smooth((radius-.76)*4);
              r=71+d*169;g=44+d*172;b=34+d*139;
            }else if(depth===2 && radius>1.32){
              r=225;g=182;b=140;
            }else if(depth===2 && radius>.32){
              const fibres=sin(85*radius+sin(25*x))*.13+1;
              r=178*fibres;g=63*fibres;b=55*fibres;
            }else if(depth===1 && y<-.035-.15*bell(x-.31,.19)){
              const cell=sin(57*x+sin(32*y))*cos(y*53+sin(18*x));
              r=235+18*cell;g=173+31*cell;b=70+21*cell;
            }
          }
        }
        tex[k]=r;tex[k+1]=g;tex[k+2]=b;
      }
    }
  }

  // Cache vertex light in head coordinates. Turning the camera around
  // the head keeps the lamp fixed relative to the face.
  const gain=new Float32Array(mesh.n);
  function illuminate(){
    const angle=+light.value*PI/180, up=sin(angle), forward=cos(angle), p=mesh.hp;
    for(let j=0,i=0;j<=rows;j++) for(let x=0;x<=cols;x++,i++){
      const a=3*(i-(x?1:0)),b=3*(i+(x<cols?1:0));
      const d=3*(i-(j?stride:0)),e=3*(i+(j<rows?stride:0));
      const ax=p[b]-p[a],ay=p[b+1]-p[a+1],az=p[b+2]-p[a+2];
      const bx=p[d]-p[e],by=p[d+1]-p[e+1],bz=p[d+2]-p[e+2];
      const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;
      const diffuse=(ny*up+nz*forward)/(sqrt(nx*nx+ny*ny+nz*nz)||1);
      gain[i]=.54+.56*max(0,diffuse);
    }
  }
  const surface=document.createElement("canvas"),ctx=surface.getContext("2d");
  let image,zbuf;
  const uu=new Float32Array(mesh.n),vv=new Float32Array(mesh.n);
  for(let i=0;i<mesh.n;i++){
    uu[i]=(i%stride)*(size-1)/cols;vv[i]=Math.floor(i/stride)*(size-1)/rows;
  }
  // Rasterise projected triangles with interpolated colour coordinates
  // and a depth buffer so the nose occludes the far cheek in profile.
  function triangle(a,b,c,w,h,pixels){
    const s=mesh.sp,p=mesh.cp;
    const x=s[2*a],y=s[2*a+1],dx=s[2*b]-x,dy=s[2*b+1]-y,ex=s[2*c]-x,ey=s[2*c+1]-y;
    const det=dx*ey-dy*ex;
    if(det<=.00001) return;
    const x0=max(0,Math.ceil(x+min(0,dx,ex))),x1=min(w-1,Math.floor(x+max(0,dx,ex)));
    const y0=max(0,Math.ceil(y+min(0,dy,ey))),y1=min(h-1,Math.floor(y+max(0,dy,ey)));
    const du=ey/det,dv=-dy/det;
    for(let j=y0;j<=y1;j++){
      let u=((x0-x)*ey-(j-y)*ex)/det,v=((j-y)*dx-(x0-x)*dy)/det;
      for(let i=x0,k=j*w+i;i<=x1;i++,k++,u+=du,v+=dv){
        const t=1-u-v;
        if(t<-.00001||u<-.00001||v<-.00001) continue;
        const z=t*p[3*a]+u*p[3*b]+v*p[3*c]+3;
        if(z<=zbuf[k]) continue;
        zbuf[k]=z;
        const at=3*(Math.round(uu[a]*t+uu[b]*u+uu[c]*v)+size*Math.round(vv[a]*t+vv[b]*u+vv[c]*v));
        const f=gain[a]*t+gain[b]*u+gain[c]*v;
        pixels[4*k]=tex[at]*f; pixels[4*k+1]=tex[at+1]*f; pixels[4*k+2]=tex[at+2]*f; pixels[4*k+3]=255;
      }
    }
  }
  function draw(){
    const res=min(small?244:276,node.height,node.width);
    if(surface.width!==res || !image){
      surface.width=surface.height=res;
      image=ctx.createImageData(res,res);zbuf=new Float32Array(res*res);
    }
    image.data.fill(0);zbuf.fill(0);
    scene.begin(res,res,centres);
    scene.xform(mesh.hp,mesh.cp,mesh.sp,mesh.n,false);
    for(const f of faces){
      triangle(f[0],f[1],f[2],res,res,image.data);
      triangle(f[0],f[2],f[3],res,res,image.data);
    }
    ctx.putImageData(image,0,0);
    const side=min(canvas.w,canvas.h);
    canvas.ctx.clearRect(0,0,canvas.w,canvas.h);
    canvas.ctx.drawImage(surface,(canvas.w-side)/2,(canvas.h-side)/2,side,side);
    dirty=false;
  }
  function refresh(){dirty=true}
  let previousDepth,previousVolume,lastColour;
  function update(){
    inputs.forEach((el,i)=>{
      const value=i===2?el.value+"°":i===3?["Light","Light medium","Medium","Deep","Very deep"][el.value]:["Low","Lower","Medium","Higher","High"][el.value];
      el.nextElementSibling.textContent=value;
      el.setAttribute("aria-valuetext",value);
    });
    get("finding").textContent=+light.value>35?
      "With the lamp overhead, the slope below the lid catches less light. Lower the angle to see how much of the dark band remains.":
      "Frontal light reduces the effect of the hollow. Extra pigment still darkens the skin. This comparison cannot identify the cause in a real person.";
    get("structure").textContent=descriptions[depth];
    if(previousDepth!==depth || previousVolume!==fill.value) geometry();
    const colourKey=[depth,tone.value,lines.value,pigment.value].join("/");
    if(colourKey!==lastColour) paintSkin();
    previousDepth=depth;previousVolume=fill.value;lastColour=colourKey;
    illuminate();refresh();
  }
  const rotation=get("faceSpin"), motion=matchMedia("(prefers-reduced-motion: reduce)");
  function stop(){cam.spin=false;rotation.setAttribute("aria-pressed",false)}
  function reduced(){rotation.disabled=motion.matches;if(motion.matches) stop()}
  reduced();motion.addEventListener("change",reduced);
  rotation.onclick=()=>{cam.spin=!cam.spin;rotation.setAttribute("aria-pressed",cam.spin)};
  function turn(dx,dy){cam.yaw+=dx;cam.pitch=max(-85,min(85,cam.pitch+dy));refresh()}
  R3D.turnable(node,{turn,start:stop});
  node.onkeydown=e=>{
    if(!/^Arrow/.test(e.key)) return;
    e.preventDefault();stop();
    turn(e.key==="ArrowLeft"?-8:e.key==="ArrowRight"?8:0,e.key==="ArrowUp"?-8:e.key==="ArrowDown"?8:0);
  };
  function focusPart(id){
    depth=names.indexOf(id);
    if(depth<0) depth=0;
    for(const b of document.querySelectorAll("[data-depth]")) b.setAttribute("aria-pressed",+b.dataset.depth===depth);
    stop();cam.yaw=-12;cam.pitch=0;update();
  }
  for(const b of document.querySelectorAll("[data-depth]")) b.onclick=()=>focusPart(names[b.dataset.depth]);
  for(const b of document.querySelectorAll("[data-angle]")) b.onclick=()=>{stop();cam.yaw=+b.dataset.angle;cam.pitch=0;refresh()};
  for(const el of inputs) el.oninput=update;
  function example(f,p){fill.value=f;pigment.value=p;light.value=55;focusPart("skin")}
  get("hollow").onclick=()=>example(0,0);
  get("colour").onclick=()=>example(3,4);
  get("both").onclick=()=>example(0,4);
  get("faceReset").onclick=()=>{tone.value=1;lines.value=1;example(3,0)};
  new ResizeObserver(refresh).observe(node);
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;refresh()}).observe(node);
  function step(dt,real){if(cam.spin) turn(18*real,0)}
  let last=0;
  function frame(now){
    if(visible && !document.hidden){
      step(0,min(.1,(now-last)/1000));
      if(dirty) draw();
    }
    last=now;requestAnimationFrame(frame);
  }
  update();requestAnimationFrame(frame);
  window.faceModel={cam,node,mesh,draw,step,focusPart};
})();
