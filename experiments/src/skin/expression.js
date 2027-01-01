(()=>{
  const by=id=>document.getElementById("x"+id);
  const node=by("Head"),ctx=node.getContext("2d"),motion=matchMedia("(prefers-reduced-motion: reduce)");
  const state={part:"brow",strength:.9,lines:0,muscle:false,playing:false};
  const cam={yaw:0,pitch:0,spin:false},scene=R3D.scene(cam,p=>p,40);
  const {sin,cos,exp,abs,sqrt,PI,max,min}=Math;
  const bell=(x,w)=>exp(-x*x/(w*w));
  const small=innerWidth<640,cols=small?60:80,rows=small?38:52,stride=cols+1;
  const faces=[],n=(rows+1)*stride;
  for(let j=0;j<rows;j++) for(let i=0;i<cols;i++){
    const a=j*stride+i;
    faces.push([a,a+1,a+stride+1,a+stride]);
  }
  const mesh=scene.mesh("face","skin",n+2,faces);
  const size=small?560:800,height=small?216:320;
  const tex=new Uint8ClampedArray(size*height*3),mask=new Float32Array(size*height);
  const uu=new Float32Array(mesh.n),vv=new Float32Array(mesh.n);
  const base=new Float32Array(mesh.hp.length),raise=new Float32Array(n),squeeze=new Float32Array(n);
  const folds=new Float32Array(n),fan=new Float32Array(n);
  let dirty=true,visible=false,w,h,phase=0,amount=0;
  function longitude(u){return 1.48*u+(PI-1.48)*u**5}
  function browLines(x,y,width){
    const t=y+.052*x*x+.016*cos(7*x);
    return bell(x,.87)*(bell(t-.36,width)+.9*bell(t-.51,width)+.65*bell(t-.66,width));
  }
  function eyeLines(a,y,width){
    const x=a-.92,t=y+.27;
    return bell(x-.18,.165)*(bell(t-.39*x,width)+bell(t+.19*x,width)+.86*bell(t+.84*x,width));
  }
  // The head is a closed horizontal section. Store displacements once so
  // changing expression never accumulates a permanent change to the mesh.
  for(let j=0,k=0;j<=rows;j++) for(let i=0;i<=cols;i++,k++){
    const y=.86-1.72*j/rows,theta=longitude(2*i/cols-1);
    const x=1.48*sin(theta)*(1-.05*y*y),a=abs(x),front=max(0,min(1,cos(theta)*3));
    const orbit=bell(a-.56,.41),eye=orbit*bell(y+.27,.22);
    const rim=orbit*bell(y-.015,.13),cheek=bell(a-.8,.41)*bell(y+.69,.29);
    const nose=.34*bell(x,.17)*bell(y+.68,.63)+.14*bell(x,.25)*bell(y+.85,.15);
    base[k*3]=x;base[k*3+1]=y;
    base[k*3+2]=(1.28-.14*y*y)*cos(theta)+front*(nose-.17*eye+.09*rim+.16*cheek+.11*orbit*bell(y+.27,.13));
    raise[k]=front*.165*bell(y-.085,.235)*bell(a-.53,.54);
    squeeze[k]=front*orbit*(-.58*(y+.27)*bell(y+.27,.21)+.058*bell(y+.54,.19));
    folds[k]=front*browLines(x,y,.032);
    fan[k]=front*eyeLines(a,y,.03);
    uu[k]=i*(size-1)/cols;vv[k]=j*(height-1)/rows;
  }
  base[3*n+1]=.86;base[3*n+4]=-.86;
  mesh.hp.set(base);
  function shape(){
    const brow=state.part==="brow",s=state.strength;
    amount=.55*state.lines/4+s*(1-.38*state.lines/4);
    for(let i=0;i<n;i++){
      const d=(brow?raise[i]:squeeze[i])*s;
      mesh.hp[3*i+1]=base[3*i+1]+d;
      mesh.hp[3*i+2]=base[3*i+2]+d*.14-.044*amount*(brow?folds[i]:fan[i]);
    }
  }
  function paint(){
    const brow=state.part==="brow";
    for(let j=0,k=0;j<height;j++) for(let i=0;i<size;i++,k++){
      const y=.86-1.72*j/(height-1),theta=longitude(2*i/(size-1)-1);
      const x=1.48*sin(theta)*(1-.05*y*y),a=abs(x);
      let r=234,g=166,b=128;
      mask[k]=0;
      // Short hair from the temples round the back.
      const hairline=1.36+.13*sin(5*y+1)+.035*sin(61*y)+.02*sin(143*y),side=abs(theta);
      if(side>hairline){
        const strand=.8+.2*sin(side*160+4*sin(9*y))*sin(23*y+side*31),edge=min(1,(side-hairline)*9);
        r+=(92*strand-r)*edge;g+=(60*strand-g)*edge;b+=(44*strand-b)*edge;
      }
      if(cos(theta)>.2){
        const q=(a-.565)/.36,mid=-.27+.026*q,span=max(0,1-q*q);
        const upper=mid+.115*span,lower=mid-.085*span;
        const opening=y>lower&&y<upper;
        const browY=.02+.095*span+.018*q;
        const browHair=bell(y-browY,.043-.011*min(1,q))*max(0,min(1,(1.18-abs(q))*5));
        const shade=1-.18*bell(q,1)*bell(y+.26,.225)-.09*bell(y-upper-.058,.011)*span;
        // Single hairs, and a little unevenness in the skin.
        const hair=browHair*(.62+.38*cos(210*a-150*(y-browY)*max(-1,min(1,(a-.42)*7))));
        const grain=1+.022*sin(x*331+y*97)*sin(y*283-x*61);
        const f=shade*grain*(1-.86*hair);
        r*=f;g*=f;b*=f;
        if(opening){const lid=1-.3*bell(y-upper,.05)-.13*q*q;r=250*lid;g=238*lid;b=222*lid}
        if(span>0){
          const lash=1-.8*bell(y-upper,.014)-.26*bell(y-lower,.009);
          r*=lash;g*=lash;b*=lash;
        }
        mask[k]=opening?-1:brow?browLines(x,y,.012):eyeLines(a,y,.013);
        if(state.muscle){
          const radius=Math.hypot((a-.56)/.535,(y+.27)/.32);
          const active=brow?a>.055&&a<.86+.12*y&&y>browY&&y<.83:a>.085&&radius<1.15&&radius>.69;
          if(active){
            const fibre=.87+.13*cos(brow?x*110+2*sin(4*y):radius*56);
            r=200*fibre;g=77*fibre;b=63*fibre;mask[k]=0;
          }
        }
      }
      tex[3*k]=r;tex[3*k+1]=g;tex[3*k+2]=b;
    }
  }
  // Use the eye-and-cheek lab's depth-buffered triangle projection.
  const gain=new Float32Array(mesh.n);
  function illuminate(){
    const angle=38*PI/180, up=sin(angle), forward=cos(angle), p=mesh.hp;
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
  const surface=document.createElement("canvas"),buffer=surface.getContext("2d");
  let image,zbuf;
  // Rasterise projected triangles with interpolated colour coordinates
  // and a depth buffer so the nose occludes the far cheek in profile.
  function triangle(a,b,c,w,h,pixels,cap=false){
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
        const z=t*p[3*a+2]+u*p[3*b+2]+v*p[3*c+2]+3;
        if(z<=zbuf[k]) continue;
        zbuf[k]=z;
        const at=3*(Math.round(uu[a]*t+uu[b]*u+uu[c]*v)+size*Math.round(vv[a]*t+vv[b]*u+vv[c]*v));
        if(cap){
          // The cut shows skin, fat and bone round the brain. t is 1 in the middle.
          const q=1-t,X=t*mesh.hp[3*a]+u*mesh.hp[3*b]+v*mesh.hp[3*c],Z=t*mesh.hp[3*a+2]+u*mesh.hp[3*b+2]+v*mesh.hp[3*c+2];
          const fold=sin(11*X+3*sin(7*Z))*sin(10*Z+3*sin(8*X)),split=bell(X,.022);
          const [r,g,b2]=q>.965?[222,150,116]:q>.92?[245,205,118]:q>.89?[176,84,74]:q>.8?[238,224,196]:q>.775?[150,70,66]:
            [226-52*split-(abs(fold)<.13?44:0),158-58*split-(abs(fold)<.13?46:0),146-52*split-(abs(fold)<.13?40:0)];
          pixels[4*k]=r;pixels[4*k+1]=g;pixels[4*k+2]=b2;pixels[4*k+3]=255;continue;
        }
        // The lids move across the eye. Sample the iris in deformed
        // head coordinates so it stays circular as the opening narrows.
        const m=mask[at/3],light=gain[a]*t+gain[b]*u+gain[c]*v;
        if(m<0){
          const q=mesh.hp;
          const X=q[3*a]*t+q[3*b]*u+q[3*c]*v;
          const dx=abs(X)-.565,dy=q[3*a+1]*t+q[3*b+1]*u+q[3*c+1]*v+.254;
          const r2=dx*dx+dy*dy;
          if(r2<.0144){
            const glint=(dx+(X>0?.034:-.034))**2+(dy-.039)**2<.00028;
            const dark=r2<.003||r2>.011;
            pixels[4*k]=glint?255:dark?42:99;
            pixels[4*k+1]=glint?248:dark?24:60;
            pixels[4*k+2]=glint?229:dark?19:35;
            pixels[4*k+3]=255;continue;
          }
        }
        const f=light*(1-.49*amount*max(0,m));
        pixels[4*k]=tex[at]*f; pixels[4*k+1]=tex[at+1]*f; pixels[4*k+2]=tex[at+2]*f; pixels[4*k+3]=255;
      }
    }
  }
  const quick=small?244:312;
  let still=0;
  const centre={c:[0,0,0],r:1.16};
  // Quick while the face moves, sharper once it is still.
  function draw(sharp){
    if(!visible||!w) return;
    const W=sharp===true?max(quick,min(quick*2.5|0,node.width)):quick,H=Math.round(W*.75);
    if(surface.width!==W||!image){
      surface.width=W;surface.height=H;
      image=buffer.createImageData(W,H);zbuf=new Float32Array(W*H);
    }
    shape();illuminate();
    image.data.fill(0);zbuf.fill(0);
    const pitch=cam.pitch*PI/180;
    centre.r=max(1.16,.89*cos(pitch)+1.55*abs(sin(pitch)));
    scene.begin(W,H,centre);scene.xform(mesh.hp,mesh.cp,mesh.sp,mesh.n,false);
    for(const f of faces){
      triangle(f[0],f[1],f[2],W,H,image.data);
      triangle(f[0],f[2],f[3],W,H,image.data);
    }
    for(let i=0;i<cols;i++){
      triangle(n,i+1,i,W,H,image.data,true);
      triangle(n+1,n-stride+i,n-stride+i+1,W,H,image.data,true);
    }
    buffer.putImageData(image,0,0);
    ctx.clearRect(0,0,w,h);ctx.drawImage(surface,0,0,w,h);
    dirty=false;if(sharp!==true) still=0;
  }
  function fit(){
    w=node.clientWidth;h=w*.75;
    const dpr=window.__exportDpr||min(2,devicePixelRatio);
    node.style.height=h+"px";node.width=w*dpr;node.height=h*dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);dirty=true;
  }
  node.__fit=fit;new ResizeObserver(fit).observe(node);fit();
  new IntersectionObserver(l=>{visible=l.at(-1).isIntersecting;dirty=true}).observe(node);
  function stop(){cam.spin=false;by("Spin").setAttribute("aria-pressed",false)}
  function view(y,p){stop();cam.yaw=y;cam.pitch=max(-85,min(85,p));dirty=true}
  function turn(dx,dy){view(cam.yaw+dx,cam.pitch+dy)}
  R3D.turnable(node,{turn,start:stop});
  node.onkeydown=e=>{
    if(!/^Arrow/.test(e.key)) return;
    e.preventDefault();turn(e.key==="ArrowLeft"?-8:e.key==="ArrowRight"?8:0,e.key==="ArrowUp"?8:e.key==="ArrowDown"?-8:0);
  };
  function play(on){
    state.playing=on;phase=Math.acos(1-2*state.strength);
    by("Play").textContent=on?"Pause":"Repeat movement";
  }
  function respect(){stop();play(false);by("Spin").disabled=motion.matches}
  motion.addEventListener("change",respect);respect();
  by("Spin").onclick=()=>{cam.spin=!cam.spin;by("Spin").setAttribute("aria-pressed",cam.spin)};
  for(const b of document.querySelectorAll("[data-xangle]")) b.onclick=()=>view(+b.dataset.xangle,0);
  const strength=by("Strength");
  function describe(){
    const brow=state.part==="brow";
    by("Action").textContent=(brow?"A muscle in the forehead, frontalis, lifts the eyebrows. Skin above the brows gathers into horizontal forehead lines.":"A ring of muscle around the eye, orbicularis oculi, narrows the opening. Lines can fan out from the outer corner of the eye. These are called crow’s feet.")+(state.muscle?" Red bands mark the active muscle.":"");
    by("Guide").textContent=state.muscle?"Hide the muscle to see the creases in the overlying skin.":state.lines?"Choose Relax. The muscle stops pulling, but some grooves remain. These are called static lines.":"Choose Relax. In this example the folds disappear when movement stops. These are called dynamic lines.";
    by("Muscle").setAttribute("aria-pressed",state.muscle);
    by("Muscle").textContent=state.muscle?"Hide muscle":"Show muscle";
    for(const b of document.querySelectorAll("[data-expression]")) b.setAttribute("aria-pressed",state.part===b.dataset.expression);
    dirty=true;
  }
  function focusPart(key){
    state.part=key;view(key==="eye"?-24:0,0);paint();describe();
  }
  function setStrength(v){play(false);state.strength=v;strength.value=Math.round(v*100);dirty=true}
  for(const b of document.querySelectorAll("[data-expression]")) b.onclick=()=>focusPart(b.dataset.expression);
  by("Rest").onclick=()=>setStrength(0);
  by("Peak").onclick=()=>setStrength(1);
  by("Play").onclick=()=>play(!state.playing);
  by("Muscle").onclick=()=>{state.muscle=!state.muscle;paint();describe()};
  by("Reset").onclick=()=>{state.lines=0;by("Lines").value=0;state.muscle=false;setStrength(.9);focusPart("brow")};
  strength.oninput=()=>setStrength(+strength.value/100);
  by("Lines").oninput=()=>{state.lines=+by("Lines").value;describe()};
  function step(dt,real){
    if(cam.spin){cam.yaw+=18*real;dirty=true}
    if(state.playing){
      phase=(phase+dt*PI*.57)%(2*PI);
      state.strength=.5-.5*cos(phase);strength.value=Math.round(state.strength*100);dirty=true;
    }
  }
  let last=0;
  function frame(now){
    requestAnimationFrame(frame);
    const dt=min(.1,(now-last)/1000);
    if(!dirty&&dt<.032) return;
    last=now;
    if(document.hidden||!visible) return;
    step(dt,dt);
    if(dirty) draw();
    else if(still<9&&++still===9) draw(true);
  }
  const narrow=matchMedia("(max-width:930px)");
  const original=by("Action").parentNode;
  function arrange(){
    if(narrow.matches) by("Guide").after(by("Action"));
    else original.append(by("Action"));
  }
  narrow.addEventListener("change",arrange);arrange();
  focusPart("brow");requestAnimationFrame(frame);
  window.expressionModel={node,mesh,cam,state,step,draw,focusPart,faceCount:faces.length+2*cols};
})();
