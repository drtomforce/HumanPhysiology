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
         'scale=window.__exportDpr?px:turning?min(px,cam.detail===2?.38:.62):min(px,1.6);');
    edit('  const low=matchMedia("(max-width:700px)").matches;\n  const {sin,cos,PI,exp', '  let low=matchMedia("(max-width:700px)").matches;\n  const normalLow=low;\n  const {sin,cos,PI,exp');
    edit('  function grid(list,part,n,m,fn,wrap=false,o={}){',`  function grid(list,part,n,m,fn,wrap=false,o={}){
    // Retain every anatomical row and an even number of columns for the cut.
    if(moving && cam.detail===2 && n>=10) n=2*Math.round(n/3);`);
    const start=html.indexOf('    const {w,h}=canvas, eye=');
    const end=html.indexOf('    }else if(inside()) bring(held);',start);
    if(start<0 || end<0) throw Error("Check larynx cache");
    edit(html.slice(start,end),`    const {w,h}=canvas, eye=[cam.yaw,cam.pitch].join();
    moving=!!cam.detail && !window.__exportDpr;
    low=normalLow || moving;
    const fresh=size(moving), look=[eye,W,H,view,selected,moving].join("|"), a=look+"|"+pose.fixedKey, b=a+"|"+pose.slowKey;
    scene.begin(W,H,frame());
    const changed=moving||fresh||a!==fixedKey;
    if(changed){
      const shape=view+"|"+pose.fixedKey+"|"+low+"|"+cam.detail;
      if(shape!==shellKey){
        faces=0; buildFixed(); shellFaces=faces; shellKey=shape; tissueKey="";
      }
      pixels.fill(0); depth.fill(-Infinity); ids.fill(0);
      for(const m of low0) render(m);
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
      for(const m of slow) if(!m.ghost) render(m);
      if(!moving){
        held=keep(held); slowKey=b;
        const c=[]; for(const x of [-7.6,7.6]) for(const y of [-5.4,2.4]) for(const z of [-9,pose.length-7]) c.push(at(x,y,z));
        const X=c.map(q=>q[0]*scale), Y=c.map(q=>q[1]*scale);
        box=[max(0,floor(min(...X))-2),max(0,floor(min(...Y))-2),min(W,ceil(max(...X))+2),min(H,ceil(max(...Y))+2)];
      }
`);
    edit('rebuild(){ fixedKey=""; }','rebuild(){ fixedKey=shellKey=""; }');
    edit('        const U=r[A+4]',`        if(moving && !ghost && !lit){
          pixels[k]=0xff000000|(min(255,r[A+2]*u+r[B+2]*v+r[D+2]*t)<<16)|(min(255,r[A+1]*u+r[B+1]*v+r[D+1]*t)<<8)|min(255,r[A]*u+r[B]*v+r[D]*t);
          continue;
        }
        const U=r[A+4]`);
  }

  // Only these three factories have the same stateless drawing interface.
  // Reuse the page's mobile geometry on turns without refitting the canvas
  // or rebuilding the full meshes when the camera comes to rest.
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
        if(cam.detail && !window.__exportDpr){
          if(!small) small=create(node,canvas,true);
          Object.assign(small.cam,cam);
          small.cam.previewScale=cam.detail===2 && !narrow?.7:1;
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
  // Only spin and pointer motion use cheaper shading. Preserve the existing
  // redraw limiter, keyboard views, paused canvases and high resolution export.
  edit('  function draw(){\n    if(!depth) return;\n    cam.labels=!flat.classList.contains("hide-labels");\n    model.draw();\n  }',`  let lastYaw, lastPitch, pointerPainted=false, draggingUntil=0, slow=false, fastFrames=0;
  function draw(){
    if(!depth) return;
    cam.labels=!flat.classList.contains("hide-labels");
    const now=performance.now(), turn=cam.yaw!==lastYaw || cam.pitch!==lastPitch;
    const active=!window.__exportDpr && ((cam.spin && turn && !hovering && lastYaw!==undefined) || now<draggingUntil);
    lastYaw=cam.yaw; lastPitch=cam.pitch;
    const detail=active ? (slow?2:1) : 0;
    if(cam.detail!==detail){
      cam.detail=detail;
      model.invalidateLabels();
    }
    model.draw();
    if(active){
      const cost=performance.now()-now;
      if(cost>5){ slow=true; fastFrames=0; }
      else if(cost>0.3 && cost<2.5 && ++fastFrames>=12){ slow=false; fastFrames=0; }
      else if(cost>=2.5) fastFrames=0;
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
        const color=cam.detail ? "rgb("+(it.pixel&255)+","+((it.pixel>>>8)&255)+","+((it.pixel>>>16)&255)+")" : it.col;
        ctx.fillStyle=color; ctx.fill(); ctx.strokeStyle=color;`);
  // Render opaque surfaces in painter order into one reusable image while rotating.
  // Only the fibre stage opts its opaque circular markers into the raster.
  if(name==="muscles"){
    edit('  model.rebuild = () => { rebuild(); view = ""; };',`  model.rebuild = () => { rebuild(); view = ""; };
  model.reuseDragFrame = () => view !== "" && g.lineDashOffset === MARK;`);
    // A single simulation drives both geometries. Keep the scene's mesh
    // array identity because projection, labels and picking all share it.
    edit("const {model,meshes,low,tone,loft,face,lathe,pipe,egg,dot,paint}=stage;",`const {model,meshes,tone,loft,face,lathe,pipe,egg,dot,paint}=stage;
  let low=stage.low, turning=false, compact=false, alternate;
  function geometry(moving){
    if(turning===moving) return;
    const saved={list:meshes.slice(),heads,ropes,switches,triads,ions,pumps};
    turning=moving;
    low=stage.low || moving;
    compact=stage.low && moving;
    if(alternate){
      meshes.length=0;
      meshes.push(...alternate.list);
      ({heads,ropes,switches,triads,ions,pumps}=alternate);
    }else{
      const length=half;
      build();
      half=length;
    }
    alternate=saved;
    for(let i=0;i<switches.length;i++) switches[i].col=saved.switches[i].col;
    for(let i=0;i<triads.length;i++) triads[i].col=saved.triads[i].col;
    shape();
  }`);
    // Straight sections need fewer intermediate rings in the moving view.
    // Keep every filament, binding site, pump, head and calcium marker.
    edit("const n=low?5:6, ends=", "const n=compact?4:low?5:6, ends=");
    edit('      lathe("myosin",ends.map', '      if(compact) ends.splice(3,2);\n      lathe("myosin",ends.map');
    edit("rows=Array.from({length:low?3:4},(_,i)=>[lerp(HALF,HALF-LONG,i/(low?2:3))",
         "rows=Array.from({length:compact?2:low?3:4},(_,i)=>[lerp(HALF,HALF-LONG,i/(compact?1:low?2:3))");
    edit('pipe("tropomyosin",[0,1,2].map', 'pipe("tropomyosin",(compact?[0,2]:[0,1,2]).map');
    edit("k=low?7:open?10:16;", "k=compact && open?6:low?7:open?10:16;");
    edit("{near:open?9:20},4,5);", "{near:open?9:20},compact?3:4,compact?4:5);");
    edit("{near:open?2:20},4,5));", "{near:open?2:20},compact?3:4,compact?4:5));");
    edit("if(!low) for(const m of heads)", "if(!stage.low) for(const m of heads)");
    edit("draw(){paint(dots)},state:()=>[half", "draw(){geometry(!!cam.detail && !window.__exportDpr);paint(dots)},state:()=>[half");
    edit("const h=half;colours();build();half=h;", "const h=half;alternate=null;turning=compact=false;low=stage.low;colours();build();half=h;");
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
    edit("    scene.paint(ctx,list,chunk,null,model.selected);",`    cam.previewScale=cam.detail===2 && w>420?.7:1;
    scene.paint(ctx,list,chunk,null,model.selected);`);
  }
  // Give each fibre face the same fields before the first turn.
  edit('m.drawItems = faces.map(f => ({z:0,t:0,m,f,col:""}));',`m.drawItems = cam.fibres
    ? faces.map(f=>({z:0,t:0,m,f,col:"",sp:m.sp,near:0,visible:false,pixel:0,x0:0,y0:0,x1:0,y1:0}))
    : faces.map(f => ({z:0,t:0,m,f,col:""}));`);
  // Only the two fibre scenes consist entirely of quads and circular markers.
  // Sort their moving faces in narrow depth bands, then resolve each band
  // with exact z values. Equal depths keep their input order, as in Array.sort.
  edit('    items.sort((a, b) => a.z - b.z);', `    if(cam.detail && cam.fibres) orderFibres(items);
    else items.sort((a, b) => a.z - b.z);`);
  edit('  // Custom strokes and opaque polygons share the same depth order.',`  let bitmap, buffer, pixels, raster, left, right;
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
    if(items.length<80) return false;
    for(const it of items) if(it.t ? !it.disc : !it.rim && !it.pixel) return false;
    // Only the moving anatomy buffer changes resolution. Labels
    // are still drawn in CSS coordinates on the original canvas.
    const ratio=cam.previewScale||1;
    const w=Math.ceil(CX*2*ratio), h=Math.ceil(CY*2*ratio);
    if(!w || !h) return false;
    if(!bitmap || bitmap.width!==w || bitmap.height!==h){
      bitmap=document.createElement("canvas");
      bitmap.width=w; bitmap.height=h;
      raster=bitmap.getContext("2d");
      buffer=raster.createImageData(w,h);
      pixels=new Uint32Array(buffer.data.buffer);
      left=new Float64Array(h).fill(w);
      right=new Float64Array(h);
    }else pixels.fill(0);
    const narrow=CX<=210 && ratio===1;
    fibreBounds=!!cam.fibres;
    for(const it of items){
      if(it.t){
        // Keep markers interleaved with faces so nearer tissue still hides them.
        const x=it.x*ratio, y=it.y*ratio, r=Math.max(1,it.r*ratio);
        const color=packed(rgb(it.col),1), edge=it.r>2?.35*ratio:0;
        const outer=(r+edge)**2, inner=(r-edge)**2;
        const endX=Math.min(w,Math.ceil(x+r+edge)), endY=Math.min(h,Math.ceil(y+r+edge));
        for(let j=Math.max(0,Math.floor(y-r-edge));j<endY;j++){
          const dy2=(j+.5-y)**2;
          for(let i=Math.max(0,Math.floor(x-r-edge));i<endX;i++){
            const d=dy2+(i+.5-x)**2;
            if(d<=outer) pixels[j*w+i]=d<=inner?color:0xffffffff;
          }
        }
        continue;
      }
      if(cam.fibres){
        scanFibre(it.sp,it.f,it,w,h,ratio);
        continue;
      }
      const s=it.m.sp, f=it.f;
      if(narrow){
        if(!it.rim) scanSmall(s,f,it.pixel,w,h,0,0,1);
        else{
          let x=0,y=0;
          for(const v of f){ x+=s[2*v]; y+=s[2*v+1]; }
          scanSmall(s,f,packed(it.rim,1),w,h,0,0,1);
          scanSmall(s,f,packed(it.rim,.38),w,h,x/f.length,y/f.length,.78);
        }
        continue;
      }
      if(!it.rim) scan(s,f,it.pixel,w,h,0,0,ratio);
      else{
        let x=0,y=0;
        for(const v of f){ x+=s[2*v]; y+=s[2*v+1]; }
        scan(s,f,packed(it.rim,1),w,h,0,0,ratio);
        scan(s,f,packed(it.rim,.38),w,h,.22*ratio*x/f.length,.22*ratio*y/f.length,.78*ratio);
      }
    }
    raster.putImageData(buffer,0,0);
    ctx.drawImage(bitmap,0,0,w/ratio,h/ratio);
    return true;
  }
  function packed(base,k){
    return 0xff000000|(Math.min(255,base[2]*k)<<16)|(Math.min(255,base[1]*k)<<8)|(Math.min(255,base[0]*k)|0);
  }
  // The same four projected corners determine both the raster spans and
  // the exact hit-test bounds. Save them in CSS pixels before scaling.
  function scanFibre(s,f,it,w,h,r){
    const a=2*f[0], b=2*f[1], c=2*f[2], d=2*f[3];
    const ax=s[a], bx=s[b], cx=s[c], dx=s[d];
    const ay=s[a+1], by=s[b+1], cy=s[c+1], dy=s[d+1];
    it.x0=Math.min(ax,bx,cx,dx); it.x1=Math.max(ax,bx,cx,dx);
    it.y0=Math.min(ay,by,cy,dy); it.y1=Math.max(ay,by,cy,dy);
    const start=Math.max(0,Math.ceil(it.y0*r-.5)), end=Math.min(h,Math.ceil(it.y1*r-.5));
    const color=it.pixel;
    for(let row=start;row<end;row++){
      const y=(row+.5)/r;
      let lo=Infinity,hi=-Infinity;
      if((ay>y)!==(by>y)) lo=hi=ax+(bx-ax)*(y-ay)/(by-ay);
      if((by>y)!==(cy>y)){
        const x=bx+(cx-bx)*(y-by)/(cy-by);
        lo=Math.min(x,lo); hi=Math.max(x,hi);
      }
      if((cy>y)!==(dy>y)){
        const x=cx+(dx-cx)*(y-cy)/(dy-cy);
        lo=Math.min(x,lo); hi=Math.max(x,hi);
      }
      if((dy>y)!==(ay>y)){
        const x=dx+(ax-dx)*(y-dy)/(ay-dy);
        lo=Math.min(x,lo); hi=Math.max(x,hi);
      }
      const offset=row*w, stop=offset+Math.min(w,Math.ceil(hi*r-.5));
      for(let p=offset+Math.max(0,Math.ceil(lo*r-.5));p<stop;p++) pixels[p]=color;
    }
  }
  // For short spans the per-edge scratch buffers cost more than testing
  // the four sides directly. Keep the narrow-screen painter for these.
  function scanSmall(s,f,color,w,h,cx,cy,scale){
      let y0=h, y1=0;
      for(let j=0;j<f.length;j++){
        const y=s[2*f[j]+1];
        if(y<y0) y0=y;
        if(y>y1) y1=y;
      }
      const end=Math.min(h,Math.ceil(cy+(y1-cy)*scale-.5));
      for(let row=Math.max(0,Math.ceil(cy+(y0-cy)*scale-.5));row<end;row++){
        const y=cy+(row+.5-cy)/scale;
        let left=w,right=0;
        for(let j=0,k=f.length-1;j<f.length;k=j++){
          const a=f[k]*2,b=f[j]*2, ay=s[a+1],by=s[b+1];
          if((ay>y)===(by>y)) continue;
          const x=cx+(s[a]+(s[b]-s[a])*(y-ay)/(by-ay)-cx)*scale;
          if(x<left) left=x;
          if(x>right) right=x;
        }
        const offset=row*w, stop=offset+Math.min(w,Math.ceil(right-.5));
        for(let p=offset+Math.max(0,Math.ceil(left-.5));p<stop;p++) pixels[p]=color;
      }
  }
  // Project each edge once, then fill its span on each intersected scanline.
  // Scratch rows are shared across faces. Use the same half-pixel inclusion
  // rule for adjacent edges so a shared boundary cannot leave a crack.
  function scan(s,f,color,w,h,cx,cy,scale){
    let start=h,end=0;
    for(let j=0,k=f.length-1;j<f.length;k=j++){
      let a=f[k]*2,b=f[j]*2;
      if(s[a+1]>s[b+1]){ const swap=a; a=b; b=swap; }
      const y0=cy+s[a+1]*scale, y1=cy+s[b+1]*scale;
      const lo=Math.max(0,Math.ceil(y0-.5)), hi=Math.min(h,Math.ceil(y1-.5));
      if(lo>=hi) continue;
      if(lo<start) start=lo;
      if(hi>end) end=hi;
      const dx=(s[b]-s[a])/(s[b+1]-s[a+1]);
      let x=cx+s[a]*scale+(lo+.5-y0)*dx;
      for(let y=lo;y<hi;y++,x+=dx){
        if(x<left[y]) left[y]=x;
        if(x>right[y]) right[y]=x;
      }
    }
    for(let y=start;y<end;y++){
      const offset=y*w, a=offset+Math.max(0,Math.ceil(left[y]-.5));
      const b=offset+Math.min(w,Math.ceil(right[y]-.5));
      if(b-a>32) pixels.fill(color,a,b);
      else for(let j=a;j<b;j++) pixels[j]=color;
      left[y]=w; right[y]=0;
    }
  }
  // Custom strokes and opaque polygons share the same depth order.`);
  edit('    faceItems = items;','    faceItems = items;\n    fibreBounds=false;\n    if(cam.detail && !window.__exportDpr && preview(ctx,items)) return;');
  edit('        const mid=(a+b+c+d)*.25;',`        const mid=(a+b+c+d)*.25;
        if(cam.detail){
          item.pixel=packed(base,mid*gain);
          continue;
        }`);
  // Newell's normal for a quad is the cross product of its diagonals.
  edit('        for (let a=0; a<f.length; a++) {\n          const p=f[a]*3, q=f[(a+1)%f.length]*3;',`        if(cam.detail && CX>210 && f.length===4){
          const a=f[0]*3,b=f[1]*3,c=f[2]*3,d=f[3]*3;
          const x=P[c]-P[a],y=P[c+1]-P[a+1],z=P[c+2]-P[a+2];
          const u=P[d]-P[b],v=P[d+1]-P[b+1],w=P[d+2]-P[b+2];
          nx=y*w-z*v; ny=z*u-x*w; nz=x*v-y*u;
          cx=P[a]+P[b]+P[c]+P[d];
          cy=P[a+1]+P[b+1]+P[c+1]+P[d+1];
          cz=P[a+2]+P[b+2]+P[c+2]+P[d+2];
        }else for (let a=0; a<f.length; a++) {
          const p=f[a]*3, q=f[(a+1)%f.length]*3;`);
  // On slow frames use the already computed face normal. Skip the second
  // lighting pass while keeping back-face rejection, selection and cut rims.
  edit('        if(i<end) for(const v of f) {',`        if(cam.detail===2){
          if(!item.visible) continue;
          items.push(item);
          const base=material(m,i,col);
          if(i>=end){ item.rim=base; continue; }
          const lam=nx*LIGHT[0]+ny*LIGHT[1]+nz*LIGHT[2];
          const front=Math.max(0,nz), rim=1-front;
          const gain=(m.part===selPart || hover===m.part?1.12:1)*(m.ao?m.ao[i]:1);
          item.pixel=packed(base,gain*(.65+.42*lam+.13*front+.19*rim*rim));
          continue;
        }
        if(i<end) for(const v of f) {`);
  edit('      // Light each shared vertex once.', '      if(cam.detail===2) continue;\n      // Light each shared vertex once.');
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
