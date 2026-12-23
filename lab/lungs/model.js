function lungModel(node,Lung) {
  const cv=R3D.makeCanvas(node), ctx=cv.ctx;
  const cam={yaw:0,pitch:0,air:true,vessels:true,ribs:true,labels:true,glass:true,spin:false};
  const scene=R3D.scene(cam,p=>p);
  const centre={c:[0,0,0],r:1.78};
  const low=matchMedia("(max-width: 640px)").matches;
  const n=low ? 16 : 20, bands=4;
  let hover="", selected="", scale=1, length=1;
  // Rings follow the oblique fissure down towards the front. On the right
  // the horizontal fissure meets it posteriorly, ending the middle lobe.
  function shell(side) {
    const xyz=[], faces=[], parts=[], ao=[];
    for(let i=0;i<=3*bands;i++) {
      for(let j=0;j<n;j++) {
        const a=2*Math.PI*j/n, x=Math.cos(a), z=Math.sin(a);
        const oblique=.59+.29*z+.055*x*side;
        const horizontal=side<0 ? Math.min(.48,oblique) : oblique*.5;
        const u=i/bands;
        const t=u<1 ? horizontal*u*u : u<2 ? lerp(horizontal,oblique,u-1) : lerp(oblique,1,u-2);
        // Rounded apex, broad costal surface, indented left cardiac border.
        const radius=Math.sqrt(1-(1-t)**4)*(.75+.25*t);
        const medial=Math.max(0,-side*x);
        const notch=side>0 ? .19*medial*Math.exp(-((t-.72)**2)/.027)*(1+z) : 0;
        const edge=.43+.23*t;
        xyz.push(side*edge+.57*radius*x+notch,
          1.04-2.22*t+(.10*medial-.035*x*x)*t*t, .68*radius*z);
        if(i===3*bands) continue;
        const k=i*n+j, b=i*n+(j+1)%n;
        faces.push([k,b,b+n,k+n]);
        parts.push(side<0 ? (u<1?"rul":u<2?"rml":"rll") : (u<2?"lul":"lll"));
        const seam=i===2*bands || (side<0 && i===bands && horizontal<oblique);
        ao.push(seam ? .87 : 1);
      }
    }
    // Close the costal margin with a gently domed base.
    const bottom=xyz.length/3;
    xyz.push(side*.66,-1.20,0);
    for(let j=0;j<n;j++) {
      faces.push([bottom-n+j,bottom-n+(j+1)%n,bottom,bottom]);
      parts.push(side<0?"rll":"lll");
      ao.push(.82);
    }
    const mesh=scene.mesh("lung",null,bottom+1,faces,{rest:new Float32Array(xyz),parts,ao});
    mesh.sign.fill(1);
    mesh.side=side;
  }
  shell(-1);
  shell(1);
  // All structures share the same camera, depth ordering and hit testing.
  const airways=[], vessels=[], ribs=[], dots=[];
  const palette={}, colors={};
  function recolor() {
    const css=getComputedStyle(node);
    for(const key of ["lung","lung-2","lung-line","airway","airway-line","air","air-used","sel","ink","surface","muted","diaphragm","rib-line","pleura","blood-co2","blood-o2","myo"]) {
      palette[key]=css.getPropertyValue("--"+key).trim();
      colors[key]=R3D.rgb(palette[key]);
    }
  }
  recolor();
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change",recolor);
  function sphere(id,color,c,r,rows,cols) {
    const m=scene.sphere(id,c,r,rows??(id==="carina"?3:low?5:6),cols??(id==="carina"?6:low?9:12));
    m.color=color;
    m.sign.fill(1);
    m.rest=new Float32Array(m.hp.length);
    m.dirs.forEach((v,i)=>m.rest.set(R3D.v3.add(c,v),3*i));
    return m;
  }
  const heart=sphere("heart","myo",[.1,-.59,.23],[.33,.43,.32],low?6:7,low?9:11);
  for(let i=0;i<heart.n;i++){
    const y=heart.rest[3*i+1]+.58;
    heart.rest[3*i]=.1+(heart.rest[3*i]-.1)*(1+.52*y)-.42*y;
  }
  // Posterior left atrial contour receives two veins from each lung.
  sphere("heart","myo",[.035,-.37,-.012],[.237,.176,.164],low?4:5,low?7:8);

  // One continuous oval sheet with a shallow central saddle. Both surfaces
  // follow the same profile so the underside stays joined as the domes flatten.
  const diaphragm=sphere("diaphragm","diaphragm",[0,0,0],[1,1,1],low?5:7,low?14:18);
  const relief=new Float32Array(diaphragm.n);
  for(let i=0;i<diaphragm.n;i++) {
    const [x,y,z]=diaphragm.dirs[i];
    const lateral=1-Math.exp(-10*x*x);
    relief[i]=Math.abs(y)*(.137+.172*lateral-.028*x);
    diaphragm.rest[3*i]=1.34*x;
    diaphragm.rest[3*i+1]=-1.392+relief[i]+.032*Math.tanh(7*y);
    diaphragm.rest[3*i+2]=.785*z*(1+.16*x*x);
  }
  const fork=[0,.41,-.04];
  function pipe(id,color,r,points,anchored=false) {
    const airway=color==="airway";
    const m=scene.tube(id,[0,0,0],points,r,color,1,r<.045 ? 4 : low || r<.06 ? 5:6,
      {caps:false,rf:t=>1-.18*t});
    m.color=color;
    // Anchor each cardiac ostium while the distal tree follows its lung.
    if(anchored) {
      m.follow=new Float32Array(m.n);
      for(let i=0;i<m.n;i++) {
        const c=m.rings[i].c;
        const t=id==="pulmonaryVeins" ? (Math.abs(c[0])-.16)/.27 : (c[1]+.28)/.29;
        m.follow[i]=clamp(t);
      }
    }
    m.layer=airway?"air":"vessels";
    m.sign.fill(1);
    (airway?airways:vessels).push(m);
    if(airway) {
      const count=id==="trachea"?7:id==="mainBronchi"?4:2;
      for(let j=0;j<count;j++) dots.push({m,j,count,t:1,z:0});
    }
  }
  pipe("trachea","airway",.067,[[0,1.42,-.07],[0,.91,-.06],fork]);
  const carina=sphere("carina","airway-line",fork,[.067,.057,.063]);
  carina.layer="air";
  // A single trunk leaves the anterior right ventricle, curves back and
  // bifurcates below the carina. Each branch begins inside the trunk.
  const split=[.075,.035,.09];
  pipe("pulmonaryArteries","blood-co2",.083,[
    [-.075,-.415,.26],[-.075,-.39,.327],[-.07,-.365,.402],[-.062,-.325,.45],[-.055,-.286,.459],[-.042,-.244,.455],
    [.006,-.158,.408],[.055,-.074,.322],[.074,-.005,.202],split
  ],true);
  for(const s of [-1,1]) {
    const root=[s*(s<0 ? .29 : .4),s<0?.04:.09,-.07];
    pipe("mainBronchi","airway",s<0 ? .056 : .048,[fork,root]);
    const targets=[[.56,.44,.17],[.73,-.76,-.29],[.52,-.39,.34]];
    const artery=[s*.36,s<0?-.04:.028,.054];
    pipe("pulmonaryArteries","blood-co2",.055,[split,
      [s<0?-.073:.18,.053,.085],[s<0?-.22:.275,artery[1]+.026,.066],artery]);
    for(const [x,y,z] of targets) {
      const end=[s*x,y,z];
      const bend=[s*(x-.13),lerp(root[1],y,.52),z*.7];
      pipe("bronchi","airway",.036,[root,bend,end]);
      const distal=[s*(x+.13),y-.08,z-.08];
      pipe("pulmonaryArteries","blood-co2",.022,[artery,[bend[0]+s*.11,bend[1]-.08,bend[2]-.1],distal]);
      if(y>.1 || y<-.5) for(const d of [-1,1]) {
        pipe("pulmonaryArteries","blood-co2",.011,[distal,[distal[0]+s*d*.11,distal[1]+Math.sign(y)*.14,z+d*.08]]);
      }
      for(const d of [-1,1]) {
        const tip=[s*(x+d*.145),y+Math.sign(y)*.22,z+d*.11];
        pipe("bronchioles","airway",.015,[end,tip]);
      }
    }
    for(const upper of [true,false]) {
      const y=upper ? .23:-.83;
      pipe("pulmonaryVeins","blood-o2",.041,[
        [.035+s*.114,upper?-.319:-.425,-.06],
        [.035+s*.205,upper?-.284:-.447,-.118],
        [s*.32,upper?-.236:-.475,-.118],
        [s*.435,upper?-.163:-.528,-.073],
        [s*.68,y*.65-.10,.01],[s*.85,y,.11]
      ],true);
    }
    // Curved ribs sampled from posterior to anterior, split for occlusion.
    for(let row=0;row<7;row++) {
      const k=low?8:10, points=[];
      for(let i=0;i<=k;i++) {
        const a=-1.42+2.74*i/k, span=.84+.078*row;
        points.push(s*(.055+span*Math.cos(a)),.86-.244*row-.33*i/k,
          (.67+.036*row)*Math.sin(a));
      }
      const rib={rest:points,hp:new Float32Array(points.length),cp:new Float32Array(points.length),sp:new Float32Array((k+1)*2),segments:[]};
      for(let i=0;i<k;i++) rib.segments.push({t:2,rib,i,z:0,id:"ribs"});
      ribs.push(rib);
    }
  }
  const count=scene.meshes.reduce((sum,m)=>sum+m.faces.length,0);
  for(const m of scene.meshes) m.drawItems.forEach((item,i)=>{
    item.id=m.part || m.parts[i];
    item.seam=m.kind==="lung" && m.ao[i]===.87;
  });
  const all=scene.meshes.slice();
  function step(dt,real) {
    const base=Math.cbrt(Lung.cond().tlc/6);
    length=base*(1+.055*Lung.S.V);
    scale=base*(1+.02*Lung.S.V);
    if(cam.spin && !hover) cam.yaw=(cam.yaw+real*16)%360;
  }
  function project(m) {
    const p=m.hp, r=m.rest;
    const narrow=(m.part==="bronchi" || m.part==="bronchioles");
    if(m.rings) {
      const radius=m.r*(narrow ? Lung.S.airwayScale:1);
      for(let i=0;i<m.n;i++) {
        const q=m.rings[i];
        for(let j=0;j<3;j++) p[3*i+j]=q.c[j]+q.e[j]*radius*q.s;
      }
    }
    for(let i=0;i<p.length;i+=3) {
      if(r) {p[i]=r[i]; p[i+1]=r[i+1]; p[i+2]=r[i+2];}
      if(m.part==="heart") continue;
      if(m.follow) {
        const weight=m.follow[i/3];
        p[i]*=1+weight*(scale-1);
        p[i+1]+=(p[i+1]-1.04)*weight*(length-1);
        p[i+2]*=1+weight*(scale-1);
        continue;
      }
      p[i]*=scale;
      p[i+2]*=scale;
      if(m===diaphragm) {
        p[i+1]-=.028*Lung.S.V+relief[i/3]*.56*Lung.S.V;
      } else if(m.segments) p[i+1]+=.08*Lung.S.V;
      else p[i+1]=1.04+(p[i+1]-1.04)*length;
    }
    scene.xform(p,m.cp,m.sp,p.length/3,false);
  }
  function material(m,i) {
    const id=m.drawItems[i].id;
    if(id===(hover||selected)) return colors.sel;
    if(m.color) return colors[m.color];
    return id==="rml" || id==="lll" ? colors["lung-2"] : colors.lung;
  }
  // The translucent surface uses a single tint per lobe. Keep its projected
  // triangles in depth order for picking, without shading every glass face.
  function glassFaces(m,items) {
    const p=m.sp;
    for(const it of m.drawItems) {
      const [a,b,c,d]=it.f;
      const ux=p[c*2]-p[a*2], uy=p[c*2+1]-p[a*2+1];
      const vx=p[d*2]-p[b*2], vy=p[d*2+1]-p[b*2+1];
      it.visible=ux*vy-uy*vx<0;
      if(!it.visible) continue;
      it.z=(m.cp[a*3+2]+m.cp[b*3+2]+m.cp[c*3+2]+m.cp[d*3+2])*.25;
      items.push(it);
    }
  }
  // Adjacent visible quads share an edge. Trace the boundary of each
  // continuous strip once, retaining the individual faces for hit testing.
  function tintSurface(m,alternate) {
    const faces=m.drawItems,p=m.sp;
    ctx.beginPath();
    for(let i=0;i<faces.length;i++){
      const first=faces[i];
      if(!first.visible || (alternate && first.id!=="rml" && first.id!=="lll")) continue;
      const start=i, end=i+n-1-i%n;
      ctx.moveTo(p[first.f[0]*2],p[first.f[0]*2+1]);
      while(i<end && faces[i+1].visible) i++;
      for(let j=start;j<=i;j++){
        const k=faces[j].f[1]*2;
        ctx.lineTo(p[k],p[k+1]);
      }
      const last=faces[i].f[2]*2;
      ctx.lineTo(p[last],p[last+1]);
      for(let j=i;j>=start;j--){
        const k=faces[j].f[3]*2;
        ctx.lineTo(p[k],p[k+1]);
      }
      ctx.closePath();
    }
  }
  let items=[],unit=1,tint,tintHeight,tintColor;
  function draw() {
    const {w,h}=cv;
    ctx.clearRect(0,0,w,h);
    unit=scene.begin(w,h,centre);
    scene.meshes.length=0;
    for(const m of all) {
      if(m.layer && !cam[m.layer]) continue;
      project(m);
      if(!cam.glass || m.kind!=="lung") scene.meshes.push(m);
    }
    items=scene.faces(material,palette,"","",ctx);
    if(cam.glass) for(const m of all) if(m.kind==="lung") glassFaces(m,items);
    if(cam.ribs) for(const rib of ribs) {
      project(rib);
      for(const seg of rib.segments) {
        seg.z=(rib.cp[seg.i*3+2]+rib.cp[seg.i*3+5])/2;
        items.push(seg);
      }
    }
    if(cam.air) for(const dot of dots) {
      const {m,j,count}=dot;
      const t=(j+1+(Lung.S.V/Math.max(.3,Lung.S.VTt)*1.65)%1)%count/count;
      const u=t*(m.pts.length-1),k=Math.floor(u);
      const a=m.pts[k], b=m.pts[k+1];
      dotPoint[0]=lerp(a[0],b[0],u-k)*scale;
      dotPoint[1]=1.04+(lerp(a[1],b[1],u-k)-1.04)*length;
      dotPoint[2]=lerp(a[2],b[2],u-k)*scale;
      scene.xform(dotPoint,dotCamera,dotScreen,1,false);
      dot.x=dotScreen[0]; dot.y=dotScreen[1]; dot.z=dotCamera[2]+m.r*1.1;
      items.push(dot);
    }
    // In see-through mode put the rim behind the exposed anatomy. Otherwise
    // use its actual depth, including when looking up at the diaphragm.
    for(const edge of outlines) if(rim(edge)) {
      edge.z=cam.glass ? -3 : (edge.depth[edge.za]+edge.depth[edge.zb])*.5+.01;
      items.push(edge);
    }
    items.sort((a,b)=>a.z-b.z);
    ctx.lineJoin=ctx.lineCap="round";
    const active=hover||selected;
    // Lay a continuous tint behind the transparent mesh. The visible
    // silhouette also supplies the pleural rim and its pick target.
    if(cam.glass) {
      ctx.globalAlpha=.77;
      if(tintHeight!==h || tintColor!==palette.lung){
        tintHeight=h;
        tintColor=palette.lung;
        tint=ctx.createLinearGradient(0,h*.17,0,h*.9);
        tint.addColorStop(0,palette.lung);
        tint.addColorStop(1,palette["lung-2"]);
      }
      for(const m of all) if(m.kind==="lung") {
        ctx.fillStyle=tint;
        tintSurface(m,false);
        ctx.fill();
        tintSurface(m,true);
        ctx.fillStyle=palette["lung-2"];
        ctx.fill();
      }
      ctx.globalAlpha=1;
    }
    if(cam.glass) drawFissures(active);
    // Batch consecutive strokes at the same depth in the paint order.
    // Keep individual segments in items for picking and label placement.
    for(let index=0;index<items.length;index++) {
      const it=items[index];
      if(it.t===3) {
        ctx.strokeStyle=palette[active==="pleura"?"sel":"pleura"];
        ctx.lineWidth=active==="pleura"?5:2.5;
        ctx.beginPath();
        do {
          const edge=items[index++];
          ctx.moveTo(edge.p[edge.a],edge.p[edge.a+1]);
          ctx.lineTo(edge.p[edge.b],edge.p[edge.b+1]);
        } while(index<items.length && items[index].t===3);
        index--;
        ctx.stroke();
      } else if(it.t===1) {
        ctx.fillStyle=palette[Lung.S.flow>0?"air":"air-used"];
        ctx.beginPath(); ctx.arc(it.x,it.y,unit*Math.min(.019,it.m.r*.53),0,Math.PI*2); ctx.fill();
      } else if(it.t===2) {
        ctx.globalAlpha=active==="ribs" ? .92:.25;
        ctx.strokeStyle=palette[active==="ribs"?"sel":"rib-line"];
        ctx.lineWidth=unit*.042;
        ctx.beginPath();
        do {
          const seg=items[index++],p=seg.rib.sp,i=seg.i*2;
          ctx.moveTo(p[i],p[i+1]);ctx.lineTo(p[i+2],p[i+3]);
        } while(index<items.length && items[index].t===2);
        index--;
        ctx.stroke();
        ctx.globalAlpha=1;
      } else {
        const p=it.m.sp,f=it.f;
        const shell=it.m.kind==="lung";
        if(shell && cam.glass && active!==it.id) continue;
        const paint=shell && cam.glass ? palette.sel : it.col;
        ctx.beginPath();
        for(let j=0;j<f.length;j++) ctx.lineTo(p[2*f[j]],p[2*f[j]+1]);
        ctx.closePath();
        ctx.fillStyle=ctx.strokeStyle=paint;
        ctx.fill(); ctx.lineWidth=.8; ctx.stroke();
      }
    }
    if(!cam.glass) drawFissures(active);
    annotate(w,h,active);
  }
  function drawFissures(active) {
    ctx.strokeStyle=palette[active==="fissures"?"sel":"lung-line"];
    ctx.lineWidth=active==="fissures"?3:1.35;
    ctx.beginPath();
    for(const it of items) if(it.seam && it.m.side*Math.sin(cam.yaw*Math.PI/180)<.48) {
      const p=it.m.sp,a=it.f[0]*2,b=it.f[1]*2;
      ctx.moveTo(p[a],p[a+1]);ctx.lineTo(p[b],p[b+1]);
    }
    ctx.stroke();
  }
  const dotPoint=new Float32Array(3),dotScreen=new Float32Array(2),dotCamera=new Float32Array(3);
  // Edges between a front and a back face trace the pleural contour.
  const outlines=[];
  for(const m of all) if(m.kind==="lung") {
    const edges=new Map();
    for(const it of m.drawItems) for(let j=0;j<4;j++) {
      const a=it.f[j],b=it.f[(j+1)%4],key=Math.min(a,b)*m.n+Math.max(a,b);
      if(edges.has(key) && a!==m.n-1 && b!==m.n-1) outlines.push({t:3,z:0,depth:m.cp,za:a*3+2,zb:b*3+2,a:a*2,b:b*2,p:m.sp,left:edges.get(key),right:it,side:m.side});
      else edges.set(key,it);
    }
  }
  function rim(edge) {
    return edge.left.visible!==edge.right.visible &&
      edge.side*Math.sin(cam.yaw*Math.PI/180)<.48;
  }
  function distance(x,y,p,a,b) {
    const dx=p[b]-p[a],dy=p[b+1]-p[a+1];
    const t=clamp(((x-p[a])*dx+(y-p[a+1])*dy)/(dx*dx+dy*dy||1));
    return Math.hypot(x-p[a]-t*dx,y-p[a+1]-t*dy);
  }
  const short={rul:"R upper",rml:"R middle",rll:"R lower",lul:"L upper",lll:"L lower",
    pulmonaryArteries:"Pulm. artery",pulmonaryVeins:"Pulm. vein",trachea:"Trachea",
    ribs:"Ribs",heart:"Heart",mainBronchi:"Main bronchi"};
  const labels=Object.keys(parts).map(id=>({id,text:short[id]||parts[id][0],shown:false}));
  const lobeHeight={rul:.59,lul:.51,rml:-.40,rll:-.99,lll:-.94};
  const columns=[[],[]];
  function annotate(w,h,active) {
    columns[0].length=columns[1].length=0;
    for(const l of labels) {
      l.shown=false;
      if(!cam.labels) continue;
      if(w<420 && l.id!==active && !["rul","rml","rll","lul","lll","heart","trachea","diaphragm"].includes(l.id)) continue;
      if(l.id!==active && ["bronchioles","bronchi","mainBronchi","fissures","pleura"].includes(l.id)) continue;
      let found=false, best=Infinity;
      for(let j=items.length-1;j>=0;j--) {
        const it=items[j];
        if(it.id!==l.id && !(it.seam && l.id==="fissures")) continue;
        const p=it.t===2?it.rib.sp:it.m.sp;
        const a=it.t===2?it.i*2:it.f[0]*2;
        if(!it.t && it.m.kind==="lung" && it.m.side*Math.sin(cam.yaw*Math.PI/180)>.48) continue;
        if(!cam.glass && !it.t && !it.m.parts && scene.topFace(p[a],p[a+1])?.kind==="lung") continue;
        if(l.id==="pulmonaryArteries" && it.m.r!==.022) continue;
        if(l.id==="pulmonaryArteries" || l.id==="pulmonaryVeins") {
          const score=Math.abs(it.m.hp[3*it.f[0]+1]-(l.id==="pulmonaryArteries" ? .24:-.65))-.4*it.z;
          if(score>=best) continue;
          best=score;l.x=p[a];l.y=p[a+1];found=true;continue;
        }
        if(l.id in lobeHeight) {
          const y=it.m.rest[3*it.f[0]+1];
          const score=Math.abs(y-lobeHeight[l.id])-.35*it.z-.45*Math.abs(p[a]-w/2)/unit;
          if(score>=best) continue;
          best=score;
          l.x=p[a];l.y=p[a+1];found=true;continue;
        }
        l.x=p[a];l.y=p[a+1];found=true;break;
      }
      if(l.id==="pleura") {
        const e=outlines.find(rim);
        if(e){l.x=e.p[e.a];l.y=e.p[e.a+1];found=true;}
      }
      if(found) columns[Number(l.x>w/2)].push(l);
    }
    ctx.font=(w<420?"10":"12")+"px system-ui";
    ctx.textBaseline="middle";
    for(let side=0;side<2;side++) {
      const list=columns[side].sort((a,b)=>a.y-b.y);
      let prev=-12;
      for(let i=0;i<list.length;i++) {
        const l=list[i],width=ctx.measureText(l.text).width+8;
        l.left=side?w-width:0;l.right=l.left+width;
        l.cy=Math.min(h-12-(list.length-i-1)*23,Math.max(prev+23,l.y));
        prev=l.cy;l.shown=true;
        const x=side?l.left:l.right;
        ctx.strokeStyle=palette[l.id===active?"sel":"muted"];ctx.lineWidth=.85;
        ctx.beginPath();ctx.moveTo(l.x,l.y);ctx.lineTo(x,l.cy);ctx.stroke();
        ctx.beginPath();ctx.arc(l.x,l.y,2,0,Math.PI*2);ctx.fillStyle=ctx.strokeStyle;ctx.fill();
        ctx.save();ctx.strokeStyle=palette["surface"];ctx.lineWidth=3;ctx.lineJoin="round";ctx.textAlign="left";ctx.strokeText(l.text,l.left+4,l.cy);ctx.restore();
        ctx.fillStyle=palette.ink;ctx.textAlign="left";ctx.fillText(l.text,l.left+4,l.cy);
      }
    }
  }
  function pick(x,y) {
    for(const l of labels) if(l.shown && x>=l.left && x<=l.right && Math.abs(y-l.cy)<10) return l.id;

    let fallback="";
    for(let i=items.length-1;i>=0;i--) {
      const it=items[i];
      if(it.t===1) continue;
      if(it.t===3) {
        if(distance(x,y,it.p,it.a,it.b)<3) return "pleura";
        continue;
      }
      if(it.t===2) {
        if(distance(x,y,it.rib.sp,it.i*2,it.i*2+2)<unit*.021) return "ribs";
        continue;
      }
      const p=it.m.sp,f=it.f;
      if(it.seam && it.m.side*Math.sin(cam.yaw*Math.PI/180)<.48 && distance(x,y,p,2*f[0],2*f[1])<3) {
        if(!cam.glass) return "fissures";
        fallback="fissures";
        continue;
      }
      let inside=false;
      for(let j=0,k=f.length-1;j<f.length;k=j++) {
        const a=2*f[j],b=2*f[k];
        if((p[a+1]>y)!==(p[b+1]>y) && x<p[a]+(p[b]-p[a])*(y-p[a+1])/(p[b+1]-p[a+1])) inside=!inside;
      }
      if(!inside) continue;
      if(cam.glass && it.m.kind==="lung") {
        if(fallback || it.id===selected) return fallback || it.id;
        fallback=it.id;
      } else return it.id;
    }
    return fallback;
  }
  function focusPart(id) {
    selected=id;
    if(id) {
      cam.yaw=id.endsWith("ll")?155:0;cam.pitch=0;
      if(airways.some(m=>m.part===id)||id==="carina") cam.air=cam.glass=true;
      if(vessels.some(m=>m.part===id)) cam.vessels=cam.glass=true;
      if(id==="ribs") cam.ribs=true;
    }
  }
  return {node,cam,step,draw,focusPart,pick,low,faceCount:count,labels,
    highlight(id){hover=id;},select(id){selected=id;}};
}
