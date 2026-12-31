// Apply the lab changes in memory to a standalone organ page. Refuse stale anchors.
export const pages=["throat","skin","muscles","pancreas","spleen","ears","eyes","gut"];

export function candidate(name,html){
  if(!pages.includes(name)) throw Error("Unknown page "+name);
  function edit(anchor,replacement){
    const at=html.indexOf(anchor);
    if(at<0 || html.indexOf(anchor,at+1)>=0) throw Error(name+" needs review at "+anchor.slice(0,70));
    html=html.slice(0,at)+replacement+html.slice(at+anchor.length);
  }

  if(name==="throat"){
    // Cache coordinates independently of projected images. Keep full precision in the
    // geometry key, since the renderer rounds a few pose values for its image cache.
    edit('  let fixedKey="", slowKey="", seen="", settle=0, moving=false;',`  let fixedKey="", slowKey="", moving=false;
  let shellKey="", tissueKey="", shellFaces=0;`);
    edit('scale=window.__exportDpr?px:turning?min(px,low?.8:1):min(px,1.6);',
         'scale=window.__exportDpr?px:turning?min(px,cam.detail===1?1.6:cam.detail===2?(normalLow?.8:1):.62):min(px,1.6);');
    edit('  const low=matchMedia("(max-width:700px)").matches;\n  const {sin,cos,PI,exp', '  let low=matchMedia("(max-width:700px)").matches;\n  const normalLow=low;\n  const {sin,cos,PI,exp');
    const start=html.indexOf('    const {w,h}=canvas, eye=');
    const end=html.indexOf('    }else if(inside()) bring(held);',start);
    if(start<0 || end<0) throw Error("Check larynx cache");
    edit(html.slice(start,end),`    const {w,h}=canvas, eye=[cam.yaw,cam.pitch].join();
    moving=!!cam.detail && !window.__exportDpr;
    low=normalLow || cam.detail===3;
    const fresh=size(moving), look=[eye,W,H,view,selected,moving].join("|"), a=look+"|"+pose.fixedKey, b=a+"|"+pose.slowKey;
    scene.begin(W,H,frame());
    const changed=moving||fresh||a!==fixedKey;
    if(changed){
      const shape=view+"|"+pose.fixedKey+"|"+low;
      if(shape!==shellKey){
        faces=0; buildFixed(); shellFaces=faces; shellKey=shape; tissueKey="";
      }
      pixels.fill(0); depth.fill(-Infinity); ids.fill(0);
      if(!moving) for(const m of low0) render(m);
      // A turning view will not reuse the depth buffer at the next angle.
      if(!moving) still=keep(still);
      fixedKey=a; slowKey="";
    }
    if(moving || b!==slowKey){
      if(!changed) bring(still);
      const shape=moving ? pose.slowKey : [pose.left,pose.right,pose.length,pose.tension,pose.still,pose.shut,pose.apart,pose.sore].join("|");
      if(shape!==tissueKey){
        faces=shellFaces; buildSlow(); buildFolds(); tissueKey=shape;
      }
      // Near surfaces first, so that hidden pixels fail the depth test
      // before they are coloured. The depth buffer gives the same picture.
      if(moving) for(const m of nearFirst([...low0,...slow])) render(m);
      else for(const m of slow) if(!m.ghost) render(m);
      if(!moving){
        held=keep(held); slowKey=b;
        const c=[]; for(const x of [-7.6,7.6]) for(const y of [-5.4,2.4]) for(const z of [-9,pose.length-7]) c.push(at(x,y,z));
        const X=c.map(q=>q[0]*scale), Y=c.map(q=>q[1]*scale);
        box=[max(0,floor(min(...X))-2),max(0,floor(min(...Y))-2),min(W,ceil(max(...X))+2),min(H,ceil(max(...Y))+2)];
      }
`);
    edit('  function draw(){\n    const {w,h}=canvas, eye=',`  function nearFirst(list){
    const middle=m=>{
      let count=0;
      const c=new Float32Array(3), q=new Float32Array(3), s=new Float32Array(2);
      for(let k=0;k<m.p.length;k+=21,count++) for(let a=0;a<3;a++) c[a]+=m.p[k+a];
      for(let a=0;a<3;a++) c[a]/=count;
      scene.xform(c,q,s,1,false);
      return q[2];
    };
    return list.filter(m=>!m.ghost).map(m=>[middle(m),m]).sort((a,b)=>b[0]-a[0]).map(e=>e[1]);
  }
  function draw(){
    const {w,h}=canvas, eye=`);
    edit('rebuild(){ fixedKey=""; }','rebuild(){ fixedKey=shellKey=""; }');
  }

  // Only these three factories have the same stateless drawing interface.
  // When frames stay slow, turn the page's mobile geometry instead, without
  // refitting the canvas or rebuilding the full meshes at rest.
  edit(`function anatomyCanvas(node,cam,center){
  const canvas=R3D.makeCanvas(node), {ctx}=canvas;
  const scene=R3D.scene(cam,p=>p,1800);
  const layer=document.createElement("canvas"), surface=layer.getContext("2d");
  const low=matchMedia("(max-width:700px)").matches;`,`function turningModel(create,compactOnPhone=false){
  return node=>{
    const canvas=R3D.makeCanvas(node), full=create(node,canvas,false);
    const narrow=matchMedia("(max-width:700px)").matches;
    if(narrow && !compactOnPhone) return full;
    let active=full, small, stale=true, selected="";
    return {
      node,cam:full.cam,
      get meshes(){return active.meshes},
      get foot(){return active.foot},
      focusPart(part){selected=part; full.focusPart(part); small?.focusPart(part)},
      rebuild(){full.rebuild(); stale=true},
      draw(){
        const cam=full.cam;
        if(cam.detail===3 && !window.__exportDpr){
          if(!small) small=create(node,canvas,true);
          Object.assign(small.cam,cam);
          if(stale){small.rebuild(); small.focusPart(selected); stale=false}
          active=small;
        }else active=full;
        active.draw();
      },
      places:()=>active.places(),
      pick:(x,y)=>active.pick(x,y)
    };
  };
}
function anatomyCanvas(node,cam,center,canvas=R3D.makeCanvas(node),compact=false){
  const {ctx}=canvas;
  const scene=R3D.scene(cam,p=>p,1800);
  const layer=document.createElement("canvas"), surface=layer.getContext("2d");
  const low=compact || matchMedia("(max-width:700px)").matches;`);
  edit(`function tube(part,points,r,color,per=2,rf){
    const m=scene.tube(part,[0,0,0],points,r,R3D.rgb(color),per,low?6:10,{rf});`,
    `function tube(part,points,r,color,per=2,rf,sides=low?6:10){
    const m=scene.tube(part,[0,0,0],points,r,R3D.rgb(color),per,sides,{rf});`);
  const factory={spleen:"createSlits",ears:"createEar",eyes:"createEye"}[name];
  if(factory){
    const from=html.indexOf("function "+factory+"(node){");
    const at=html.indexOf("base=anatomyCanvas(node,cam,center)",from);
    if(from<0 || at<0 || at-from>200) throw Error("Check "+factory);
    const anchor=html.slice(from,at)+"base=anatomyCanvas(node,cam,center)";
    edit(anchor,anchor.replace("(node){","(node,canvas,compact){").replace("cam,center)","cam,center,canvas,compact)"));
    edit("model:"+factory+",","model:turningModel("+factory+(name==="eyes"?",true":"")+"),");
  }
  if(name==="eyes"){
    // The moving eye has fewer segments even on small screens.
    edit("const {scene,ctx,low,tube,oval}=base, glass=",`const {scene,ctx,low,oval}=base;
  const tube=(part,points,r,color,per,rf)=>base.tube(part,points,r,color,
    compact && per>1 ? per-1 : per,rf,compact && r<=4 ? 4 : undefined);
  const glass=`);
    edit("lensColor(),12,20);","lensColor(),compact?9:12,compact?16:20);");
    edit("n=low?12:20, kx=", "n=compact?9:low?12:20, kx=");
  }
  // Spin and pointer motion paint through the pixel buffer. Tier 1 keeps the
  // model and the resolution of the still view, tier 2 draws at one pixel per
  // CSS pixel, and tier 3 also takes the compact meshes. Preserve the existing
  // redraw limiter, keyboard views, paused canvases and high resolution export.
  edit('  function draw(){\n    if(!depth) return;\n    cam.labels=!flat.classList.contains("hide-labels");\n    model.draw();\n  }',`  let lastYaw, lastPitch, pointerPainted=false, draggingUntil=0, tier=1, cost=0, warm=0, quick=0, patience=45;
  const sharp=()=>node.width>1.05*node.clientWidth;
  function draw(){
    if(!depth) return;
    cam.labels=!flat.classList.contains("hide-labels");
    const now=performance.now(), turn=cam.yaw!==lastYaw || cam.pitch!==lastPitch;
    const active=!window.__exportDpr && ((cam.spin && turn && !hovering && lastYaw!==undefined) || now<draggingUntil);
    lastYaw=cam.yaw; lastPitch=cam.pitch;
    const detail=active ? tier : 0;
    if(cam.detail!==detail){
      cam.detail=detail;
      model.invalidateLabels();
    }
    model.draw();
    if(active){
      // A running mean steps down within one very slow frame or several
      // slightly slow ones. A step up that fails doubles the wait for the next.
      const ms=performance.now()-now;
      if(warm<4) warm++;                 // the first frames also compile the code
      else if(ms>.3) cost+=.2*(ms-cost);
      if(cost>(tier===1 && sharp()?10:14) && tier<3){
        if(quick<0) patience=Math.min(2000,patience*2);
        tier=tier===1 && sharp()?2:3;
        cost=quick=warm=0;
      }else if(tier>1 && ms>.3){
        quick=cost<(tier===3?6:4.2)?quick+1:0;   // a tier up costs about 2.2 times as much
        if(quick>=patience){
          tier=tier===3 && sharp()?2:1;
          cost=warm=0; quick=-60;
        }
      }else if(quick<0) quick++;
    }
  }`);
  edit('    turn:rotate,',`    turn(dx,dy){
      draggingUntil=performance.now()+150;
      rotate(dx,dy);
      pointerPainted=!!cam.detail;
      clearTimeout(settleTimer);
      settleTimer=setTimeout(()=>{
        draggingUntil=0;
        pointerPainted=false;
        if(depth && cam.detail && !cam.spin && O.visible(node)) draw();
      },160);
    },`);
  edit('    o.animate(dt);\n    if(!depth) return;',`    o.animate(dt);
    if(!depth) return;
    // A drag already presented this frame. Keep advancing the pose and
    // allow the very next tick to paint if the pointer stops moving.
    if(pointerPainted){
      pointerPainted=false;
      if(cam.detail && !cam.spin && !window.__exportDpr && performance.now()<draggingUntil && model.reuseDragFrame?.()) return;
    }`);
  edit('  let depth=false, hovering=false;', '  let depth=false, hovering=false, settleTimer=0;');
  edit('stale=true,turning=false;', 'stale=true;');
  edit('    turning=turned;\n','');
  edit('    const {w,h}=canvas, turned=yaw!==cam.yaw||pitch!==cam.pitch, direct=turned && turning && ctx.globalAlpha===1;',
       '    const {w,h}=canvas, turned=yaw!==cam.yaw||pitch!==cam.pitch, direct=!!cam.detail && turned && ctx.globalAlpha===1;');
  edit('      stale=direct;', '      stale=!!cam.detail;');
  edit('ctx.closePath(); ctx.fillStyle = it.col; ctx.fill(); ctx.strokeStyle = it.col;',`ctx.closePath();
        const color=it.lut ? css(it.lut[it.mid|0]) : it.col;
        ctx.fillStyle=color; ctx.fill(); ctx.strokeStyle=color;`);
  // Render opaque surfaces in painter order into one reusable image while rotating.
  // Only the fibre stage opts its opaque circular markers into the raster.
  if(name==="muscles"){
    edit('  model.rebuild = () => { rebuild(); view = ""; };',`  model.rebuild = () => { rebuild(); view = ""; };
  model.reuseDragFrame = () => view !== "" && g.lineDashOffset === MARK;`);
    // A changed camera forces modelLabels to lay out all names immediately
    // after paint. Only track the old anchors when that layout can be reused.
    edit("  function paint(dots){", "  let paintedYaw, paintedPitch;\n  function paint(dots){");
    edit("    follow();\n  }\n  return {model,meshes,low,tone",`    if(!cam.detail || (paintedYaw===cam.yaw && paintedPitch===cam.pitch)) follow();
    paintedYaw=cam.yaw; paintedPitch=cam.pitch;
  }
  return {model,meshes,low,tone`);
    edit("    for (const it of list) if (it.col.flat)", "    if(!cam.detail) for (const it of list) if (it.col.flat)");
    edit("function fibreStage(node, cam, CENTRE, wide, deep){",`function fibreStage(node, cam, CENTRE, wide, deep){
  cam.fibres=true;`);
    edit("pool[used]={t:1}", "pool[used]={t:1,disc:true}");
  }
  // Give each face the same fields before the first turn.
  edit('m.drawItems = faces.map(f => ({z:0,t:0,m,f,col:""}));',`m.drawItems = faces.map(f=>({z:0,t:0,m,f,col:"",sp:m.sp,near:0,visible:false,lut:null,rim:null,
    mid:0,gx:0,gy:0,x:0,y:0,low:0,high:0,x0:0,y0:0,x1:0,y1:0}));`);
  // Only the two fibre scenes consist entirely of quads and circular markers.
  // Sort their moving faces in narrow depth bands, then resolve each band
  // with exact z values. Equal depths keep their input order, as in Array.sort.
  edit('    items.sort((a, b) => a.z - b.z);', `    if(cam.detail && cam.fibres) orderFibres(items);
    else items.sort((a, b) => a.z - b.z);`);
  edit('  // Custom strokes and opaque polygons share the same depth order.',`  let bitmap, buffer, pixels, raster, BW=0, BH=0, direct=false;
  let bands, ordered, fibreBounds=false;
  function orderFibres(items){
    if(!bands){
      bands=new Uint32Array(1024);
      ordered=[];
    }
    bands.fill(0);
    // Both models are centred near zero. Clamp outliers to the end
    // bands where the same stable insertion pass handles them.
    for(let i=0;i<items.length;i++){
      const b=Math.max(0,Math.min(1023,Math.floor(items[i].z*2+512)));
      bands[b]++;
    }
    for(let b=1;b<bands.length;b++) bands[b]+=bands[b-1];
    ordered.length=items.length;
    for(let i=items.length-1;i>=0;i--){
      const it=items[i], b=Math.max(0,Math.min(1023,Math.floor(it.z*2+512)));
      ordered[--bands[b]]=it;
    }
    for(let i=0;i<items.length;i++){
      const it=ordered[i], z=it.z;
      let j=i;
      while(j && items[j-1].z>z){items[j]=items[j-1];j--}
      items[j]=it;
    }
  }
  function preview(ctx,items){
    if(!direct) return false;
    for(const it of items) if(it.t ? !it.disc : !it.rim && !it.lut) return false;
    // Only the moving anatomy buffer changes resolution. Labels
    // are still drawn at full resolution on the original canvas.
    const px=ctx.getTransform().a, ratio=cam.detail===1?px:cam.detail===2 || CX<=210?Math.min(px,1):.7;
    const w=Math.round(CX*2*ratio), h=Math.round(CY*2*ratio);
    if(!w || !h) return false;
    if(!bitmap || BW!==w || BH!==h){
      bitmap=document.createElement("canvas");
      bitmap.width=BW=w; bitmap.height=BH=h;
      raster=bitmap.getContext("2d");
      buffer=raster.createImageData(w,h);
      pixels=new Uint32Array(buffer.data.buffer);
    }else pixels.fill(0);
    fibreBounds=true;
    for(const it of items){
      // Keep markers interleaved with faces so nearer tissue still hides them.
      if(it.t){ disc(it,ratio); continue; }
      const s=it.m.sp, f=it.f, n=f.length;
      let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity,x=0,y=0;
      for(let j=0;j<n;j++){
        const a=s[2*f[j]], b=s[2*f[j]+1];
        if(a<x0) x0=a;
        if(a>x1) x1=a;
        if(b<y0) y0=b;
        if(b>y1) y1=b;
        x+=a; y+=b;
        VX[j]=a*ratio; VY[j]=b*ratio;
      }
      it.x0=x0; it.x1=x1; it.y0=y0; it.y1=y1;
      if(it.rim){
        // The wall and lumen of opening(), with the same vertical gradients.
        const lut=shades(it.rim), extent=Math.max(x1-x/n,x/n-x0,y1-y/n,y/n-y0)||1;
        x*=ratio/n; y*=ratio/n;
        fill(n,0,lut,277.8,0,-65.3/(extent*ratio),x,y,212.5,343);
        for(let j=0;j<n;j++){ VX[j]=x+(s[2*f[j]]*ratio-x)*.78; VY[j]=y+(s[2*f[j]+1]*ratio-y)*.78; }
        fill(n,0,lut,98.6,0,44.8/(extent*ratio),x,y,53.8,143.4);
      }else fill(n,Math.max(.5,.45*ratio),it.lut,it.mid,it.gx/ratio,it.gy/ratio,it.x*ratio,it.y*ratio,it.low,it.high);
    }
    raster.putImageData(buffer,0,0);
    ctx.drawImage(bitmap,0,0,w/ratio,h/ratio);
    return true;
  }
  // A colour at 512 strengths, from 0 to twice the light. Bases repeat
  // between faces, so a frame looks up a few dozen of these tables.
  const tables=new Map();
  function shades(base){
    const key=(base[0]*4|0)*1048576+(base[1]*4|0)*1024+(base[2]*4|0);
    let lut=tables.get(key);
    if(!lut){
      if(tables.size>400) tables.clear();
      lut=new Uint32Array(512);
      for(let i=0;i<512;i++){
        const k=(i+.5)/256;
        lut[i]=0xff000000|(Math.min(255,base[2]*k)<<16)|(Math.min(255,base[1]*k)<<8)|Math.min(255,base[0]*k);
      }
      tables.set(key,lut);
    }
    return lut;
  }
  const css=c=>"rgb("+(c&255)+","+((c>>>8)&255)+","+((c>>>16)&255)+")";
  function blend(p,color,cover){
    const a=cover*256|0;
    if(a<=0) return;
    const d=pixels[p], old=d>>>24;
    if(a>=256) pixels[p]=color;
    else if(old===255)
      pixels[p]=0xff000000|((((d&0xff00ff)*(256-a)+(color&0xff00ff)*a)/256)&0xff00ff)|((((d>>>8&255)*(256-a)+(color>>>8&255)*a)>>>8)<<8);
    else{
      const alpha=a+old*(256-a)/256, k=a/alpha;
      const r=(d&255)+((color&255)-(d&255))*k, g=(d>>>8&255)+((color>>>8&255)-(d>>>8&255))*k, b=(d>>>16&255)+((color>>>16&255)-(d>>>16&255))*k;
      pixels[p]=(Math.min(255,alpha)<<24)|(b<<16)|(g<<8)|r;
    }
  }
  function disc(it,ratio){
    const x=it.x*ratio, y=it.y*ratio, r=it.r*ratio, ring=it.r>2?.35*ratio:0, R=r+ring+1;
    const base=rgb(it.col), color=0xff000000|base[2]<<16|base[1]<<8|base[0];
    const right=Math.min(BW,Math.ceil(x+R)), end=Math.min(BH,Math.ceil(y+R));
    for(let j=Math.max(0,Math.floor(y-R));j<end;j++) for(let i=Math.max(0,Math.floor(x-R));i<right;i++){
      const d=Math.sqrt((i+.5-x)**2+(j+.5-y)**2);
      if(d<r+.5) blend(j*BW+i,color,Math.min(1,r+.5-d));
      if(ring && Math.abs(d-r)<ring+.5) blend(j*BW+i,0xffffffff,.667*Math.min(1,2*ring,ring+.5-Math.abs(d-r)));
    }
  }
  // Fill the convex polygon in VX and VY, grown by e pixels as the outline of
  // the still view grows it. Every edge bounds each row on one side. Pixels
  // that an edge crosses are blended by how much of them it covers. The light
  // is linear on the screen: t at (cx,cy), changing by gx and gy, kept
  // between low and high.
  const VX=new Float64Array(64), VY=new Float64Array(64);
  const EX=new Float64Array(64), ES=new Float64Array(64), EK=new Float64Array(64), ER=new Uint8Array(64);
  function fill(n,e,lut,t,gx,gy,cx,cy,low,high){
    let area=0,x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
    for(let j=0,k=n-1;j<n;k=j++){
      const x=VX[j], y=VY[j];
      area+=VX[k]*y-x*VY[k];
      if(x<x0) x0=x;
      if(x>x1) x1=x;
      if(y<y0) y0=y;
      if(y>y1) y1=y;
    }
    if(x1+e<0 || y1+e<0 || x0-e>BW || y0-e>BH || Math.abs(area)<1e-6) return;
    const sign=area>0?1:-1;
    if(n>3) for(let j=0;j<n;j++){
      const b=(j+1)%n, c=(j+2)%n;
      if(sign*((VX[b]-VX[j])*(VY[c]-VY[b])-(VY[b]-VY[j])*(VX[c]-VX[b]))<-.02){
        // A twisted face: fill it as a fan of triangles.
        const X=Array.from(VX.subarray(0,n)), Y=Array.from(VY.subarray(0,n));
        for(let i=1;i<n-1;i++){
          VX[0]=X[0]; VX[1]=X[i]; VX[2]=X[i+1];
          VY[0]=Y[0]; VY[1]=Y[i]; VY[2]=Y[i+1];
          fill(3,e,lut,t,gx,gy,cx,cy,low,high);
        }
        return;
      }
    }
    x0-=e; y0-=e; x1+=e; y1+=e;
    const first=Math.max(0,Math.floor(y0)), last=Math.min(BH,Math.ceil(y1));
    let edges=0;
    for(let j=0,k=n-1;j<n;k=j++){
      const dy=sign*(VY[j]-VY[k]);
      if(Math.abs(dy)<1e-6) continue;
      const slope=sign*(VX[j]-VX[k])/dy, long=Math.sqrt(1+slope*slope), right=dy>0;
      ES[edges]=slope; EK[edges]=1/long; ER[edges]=right?1:0;
      EX[edges++]=VX[k]+(first+.5-VY[k])*slope+(right?e*long:-e*long);
    }
    const even=gx===0 && gy===0;
    let color=lut[t<0?0:t>511?511:t|0];
    for(let row=first;row<last;row++){
      let a=x0,b=x1,ka=1,kb=1;
      for(let j=0;j<edges;j++){
        const x=EX[j];
        EX[j]=x+ES[j];
        if(ER[j]){ if(x<b){ b=x; kb=EK[j]; } }
        else if(x>a){ a=x; ka=EK[j]; }
      }
      const inset=.5/ka, outset=.5/kb;
      if(b+outset<=a-inset) continue;
      const from=Math.max(0,Math.ceil(Math.max(a-inset,x0-.5)-.5)), to=Math.min(BW,Math.ceil(Math.min(b+outset,x1+.5)-.5));
      if(from>=to) continue;
      const level=Math.min(1,row+1-y0,y1-row), offset=row*BW;
      let u=t+gy*(row+.5-cy)+gx*(from+.5-cx);
      let solid=to, end=to;
      if(level>=.996){
        solid=Math.min(to,Math.max(from,Math.ceil(a+inset-.5)));
        end=Math.max(solid,Math.min(to,Math.floor(b-outset+.5)));
      }
      let i=from;
      for(;i<solid;i++,u+=gx){
        if(!even) color=lut[(u<low?low:u>high?high:u)|0];
        blend(offset+i,color,level*Math.min(1,.5+(i+.5-a)*ka)*Math.min(1,.5+(b-i-.5)*kb));
      }
      if(even){
        if(end-i>32) pixels.fill(color,offset+i,offset+end);
        else for(let p=offset+i;p<offset+end;p++) pixels[p]=color;
        i=Math.max(i,end);
      }else for(;i<end;i++,u+=gx) pixels[offset+i]=lut[(u<low?low:u>high?high:u)|0];
      for(;i<to;i++,u+=gx){
        if(!even) color=lut[(u<low?low:u>high?high:u)|0];
        blend(offset+i,color,level*Math.min(1,.5+(b-i-.5)*kb));
      }
    }
  }
  const power18=x=>{ const a=x*x, b=a*a, c=b*b; return c*c*a; };
  // Custom strokes and opaque polygons share the same depth order.`);
  edit('    faceItems = items;','    faceItems = items;\n    fibreBounds=false;\n    if(preview(ctx,items)) return;');
  // Moving frames take the same light field as numbers instead of a gradient.
  // A few faces, such as markers and small cells, stay on the canvas path.
  edit('    items.length = 0;',`    items.length = 0;
    let count=0;
    if(cam.detail && !window.__exportDpr) for(const m of meshes) count+=m.faces.length;
    direct=count>=160;`);
  edit('        const mid=(a+b+c+d)*.25;',`        const mid=(a+b+c+d)*.25;
        item.lut=null;
        if(direct){
          item.lut=shades(base);
          item.mid=Math.min(511,256*mid*gain);
          item.gx=item.gy=0;
          const du=(b+c-a-d)*.5, dv=(c+d-a-b)*.5, span=Math.abs(du)+Math.abs(dv);
          if(span<(m.kind==="tube"?.105:.075)) continue;
          const p=f[0]*2, q=f[1]*2, r=f[2]*2, t=f[3]*2;
          const ux=(S[q]+S[r]-S[p]-S[t])*.5, uy=(S[q+1]+S[r+1]-S[p+1]-S[t+1])*.5;
          const vx=S[r]-S[p]-ux, vy=S[r+1]-S[p+1]-uy;
          const gx=du*vy-dv*uy, gy=dv*ux-du*vx, det=ux*vy-uy*vx, size=gx*gx+gy*gy;
          const reach=.25*span*span*det*det/(size||1);
          // The muscle figures give their small faces the colour halfway.
          if(!(reach>=(cam.fibres?56.25:1))) continue;
          item.x=(S[p]+S[q]+S[r]+S[t])*.25;
          item.y=(S[p+1]+S[q+1]+S[r+1]+S[t+1])*.25;
          item.gx=256*gain*gx/det;
          item.gy=256*gain*gy/det;
          item.low=Math.max(0,256*gain*(mid-span*.5));
          item.high=Math.min(511,256*gain*(mid+span*.5));
          continue;
        }`);
  edit('+.17*Math.pow(half,18);','+.17*(cam.detail?power18(half):Math.pow(half,18));');
  // Newell's normal for a quad is the cross product of its diagonals.
  edit('        for (let a=0; a<f.length; a++) {\n          const p=f[a]*3, q=f[(a+1)%f.length]*3;',`        if(cam.detail && f.length===4){
          const a=f[0]*3,b=f[1]*3,c=f[2]*3,d=f[3]*3;
          const x=P[c]-P[a],y=P[c+1]-P[a+1],z=P[c+2]-P[a+2];
          const u=P[d]-P[b],v=P[d+1]-P[b+1],w=P[d+2]-P[b+2];
          nx=y*w-z*v; ny=z*u-x*w; nz=x*v-y*u;
          cx=P[a]+P[b]+P[c]+P[d];
          cy=P[a+1]+P[b+1]+P[c+1]+P[d+1];
          cz=P[a+2]+P[b+2]+P[c+2]+P[d+2];
        }else for (let a=0; a<f.length; a++) {
          const p=f[a]*3, q=f[(a+1)%f.length]*3;`);
  edit('      l.span=ctx.measureText(l.text).width+10;',`      // Re-measure on every stationary layout, including exports and font changes.
      if(!cam.detail || l.measured!==l.text || l.narrow!==(w<420)){
        l.span=ctx.measureText(l.text).width+10;
        l.measured=l.text;
        l.narrow=w<420;
      }`);
  // The animation updates page text before a drag. Avoid forcing layout
  // again on every move. Refits, rebuilds and theme changes refresh these
  // values, and stationary frames always read straight from the page.
  edit('  model.invalidateLabels=()=>{stale=true};',`  let labelWidth,labelHeight,ink,paper,muted;
  model.invalidateLabels=()=>{stale=true};`);
  edit('    if(!cam.labels) return;\n    const w=node.clientWidth,h=node.clientHeight;',`    if(!cam.labels) return;
    if(!cam.fibres || !cam.detail || stale || width!==node.width || height!==node.height){
      labelWidth=node.clientWidth;
      labelHeight=node.clientHeight;
      ink=style.color;
      paper=style.getPropertyValue("--surface");
      muted=style.getPropertyValue("--muted");
    }
    const w=labelWidth,h=labelHeight;`);
  edit('    const ink=style.color, paper=style.getPropertyValue("--surface"), muted=style.getPropertyValue("--muted");\n','');
  // Cache only topology. Reproject every centre and repeat occlusion tests
  // on every turn, including when a muscle deforms between camera updates.
  edit('  function layout(w,h){',`  let planned;
  function prepareLabels(meshes){
    let fresh=!planned || planned.length!==meshes.length;
    for(let i=0;!fresh && i<meshes.length;i++){
      const m=meshes[i], p=planned[i];
      fresh=p.mesh!==m || p.items!==m.drawItems || p.part!==m.part || p.ids!==m.ids;
    }
    if(!fresh) return;
    planned=meshes.map(mesh=>({mesh,items:mesh.drawItems,part:mesh.part,ids:mesh.ids}));
    for(const l of labels) l.sources=[];
    for(const m of meshes){
      if(m.ids){
        // Preserve the original face order even on a mesh spanning several parts.
        const groups=new Map();
        for(let i=0;i<m.ids.length;i++){
          const l=byId.get(m.ids[i]);
          if(!l) continue;
          let items=groups.get(l);
          if(!items){
            items=[];
            groups.set(l,items);
            l.sources.push({mesh:m,items});
          }
          items.push(m.drawItems[i]);
        }
      }else byId.get(m.part)?.sources.push({mesh:m,items:m.drawItems});
    }
  }
  function movingCentres(w,h){
    prepareLabels(model.meshes);
    for(const l of labels){
      let x=0,y=0,count=0;
      for(const {mesh:m,items} of l.sources){
        if(m.hidden) continue;
        const s=m.sp;
        for(let i=0;i<items.length;i++){
          const it=items[i];
          if(!it.visible) continue;
          const a=it.f[0]*2,b=it.f[2]*2;
          const px=(s[a]+s[b])/2,py=(s[a+1]+s[b+1])/2;
          if(px<4||px>w-4||py<5||py>h-5) continue;
          x+=px;y+=py;count++;
        }
      }
      l.x=x;l.y=y;l.count=count;
    }
  }
  function layout(w,h){`);
  edit('    for(const l of labels){l.shown=false;l.x=l.y=l.count=0}\n    for(const m of model.meshes){',
       `    for(const l of labels){l.shown=false;l.x=l.y=l.count=0}
    if(cam.detail) movingCentres(w,h);
    else for(const m of model.meshes){`);
  edit('        outer: for(const m of model.meshes){',`        outer: for(const source of cam.detail?l.sources:model.meshes){
          if(!left) break;
          const m=cam.detail?source.mesh:source;`);
  // Label and marker occlusion can ask hundreds of times about one projection.
  // Limit each search to one tile, preserving order and the exact polygon test.
  edit('  let faceItems = [];',`  let faceItems = [], queries=0, threshold=6;
  const tiles=Array.from({length:256},()=>[]);
  function tile(x,half){ return Math.max(0,Math.min(15,Math.floor(8*x/half))); }
  function indexFaces(){
    for(const list of tiles) list.length=0;
    for(const it of faceItems){
      if(it.t) continue;
      const s=it.m.sp;
      let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
      if(fibreBounds){
        left=it.x0; right=it.x1; top=it.y0; bottom=it.y1;
      }else for(const v of it.f){
        const x=s[2*v], y=s[2*v+1];
        if(x<left) left=x;
        if(x>right) right=x;
        if(y<top) top=y;
        if(y>bottom) bottom=y;
      }
      const x0=tile(left,CX), x1=tile(right,CX), y1=tile(bottom,CY);
      for(let y=tile(top,CY);y<=y1;y++) for(let x=x0;x<=x1;x++) tiles[16*y+x].push(it);
    }
  }`);
  edit('    const items = faceItems;', '    queries=0; threshold=cam.detail?1:6;\n    const items = faceItems;');
  edit('    faceItems = items;', '    queries=0; threshold=cam.detail?1:6;\n    faceItems = items;');
  edit(`    for (let i = faceItems.length - 1; i >= 0; i--){
      const it = faceItems[i]; if (it.t) continue;`,`    let list=faceItems;
    if(faceItems.length>100 && CX>0 && CY>0 && Number.isFinite(x) && Number.isFinite(y) && ++queries>=threshold){
      if(queries===threshold) indexFaces();
      list=tiles[16*tile(y,CY)+tile(x,CX)];
    }
    for (let i = list.length - 1; i >= 0; i--){
      const it = list[i]; if (it.t) continue;
      if(fibreBounds && (x<it.x0 || x>it.x1 || y<it.y0 || y>it.y1)) continue;`);
  if(name==="muscles"||name==="throat")
    edit('cam.pitch, cam.labels, model.selected].join()', 'cam.pitch, cam.labels, cam.detail, model.selected].join()');
  if(name==="spleen"){
    // The legend always uses the same camera. Rebuild and selection changes
    // still flush every tile. During a turn only the tiny sprites share angles.
    edit('cache.set(kind+phase,entry={tile,valid:false});',
         'cache.set(kind+phase,entry={tile,valid:false,inKey});');
    edit('    Object.assign(pose,inKey?{yaw:-20,pitch:15}:cam);',`    pose.yaw=inKey?-20:yaw;
    pose.pitch=inKey?15:pitch;
    pose.detail=inKey?0:cellDetail;`);
    edit('  let yaw,pitch;\n  function picture(kind,phase){','  let yaw,pitch,cellDetail;\n  function picture(kind,phase){');
    edit(`    if(yaw!==cam.yaw||pitch!==cam.pitch){
      yaw=cam.yaw; pitch=cam.pitch;
      for(const entry of cache.values()) entry.valid=false;
    }`,`    const detail=cam.detail||0;
    const a=detail?Math.round(cam.yaw/4)*4:cam.yaw;
    const b=detail?Math.round(cam.pitch/4)*4:cam.pitch;
    if(yaw!==a || pitch!==b || cellDetail!==detail){
      yaw=a; pitch=b; cellDetail=detail;
      for(const entry of cache.values()) if(!entry.inKey) entry.valid=false;
    }`);
  }
  if(name==="skin"){
    edit('    if(changed || yaw!==cam.yaw',`    const direct=!!cam.detail && !window.__exportDpr;
    if(direct || changed || yaw!==cam.yaw`);
    edit(`      layer.width=width;layer.height=height;
      surface.setTransform(c.ctx.getTransform());
      scene.paint(surface,fixed.slice());`,`      if(direct){
        c.ctx.clearRect(0,0,c.w,c.h);
        scene.paint(c.ctx,fixed.slice());
        yaw=undefined; // refresh the retained layer after motion
      }else{
        layer.width=width;layer.height=height;
        surface.setTransform(c.ctx.getTransform());
        scene.paint(surface,fixed.slice());
      }`);
    edit(`    c.ctx.clearRect(0,0,c.w,c.h);
    c.ctx.drawImage(layer,0,0,c.w,c.h);`,`    if(!direct){
      c.ctx.clearRect(0,0,c.w,c.h);
      c.ctx.drawImage(layer,0,0,c.w,c.h);
    }`);
  }
  return html;
}
