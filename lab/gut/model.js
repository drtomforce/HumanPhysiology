// The whole digestive tract and a piece of its wall in 3D. Both follow the plan of the page's
// diagrams: x runs to the patient's left, y upwards (diagram y is turned over), z towards the viewer.
const {v3}=R3D;
const mixRGB=(a,b,t)=>R3D.cmix(R3D.rgb(a),R3D.rgb(b),t);

// A surface from rows of points. Every face is turned to look along facing(its centre, its row).
function sheet(scene,part,color,rows,facing,closed){
  const n=rows[0].length, wide=closed?n:n-1, faces=[];
  for(let i=0;i<rows.length-1;i++) for(let j=0;j<wide;j++){
    const k=(j+1)%n;
    faces.push([i*n+j,i*n+k,(i+1)*n+k,(i+1)*n+j]);
  }
  const m=scene.mesh("sheet",part,rows.length*n,faces);
  rows.forEach((row,i)=>row.forEach((p,j)=>m.hp.set(p,3*(i*n+j))));
  m.col=typeof color==="string"?R3D.rgb(color):color;
  faces.forEach((f,i)=>{
    m.sign[i]=v3.dot(R3D.newell(m.hp,f),facing(R3D.centroid(m.hp,f),i/wide|0))<0?-1:1;
  });
  return m;
}
const away=centres=>(c,row)=>v3.sub(c,v3.mul(v3.add(centres[row],centres[Math.min(row+1,centres.length-1)]),.5));

// a thin edge that sets a marker off from the wall behind it
const rimColor=()=>matchMedia("(prefers-color-scheme: dark)").matches?"#1c181599":"#ffffff88";

const FLIP=310;
function createTract(node){
  const cam={yaw:0,pitch:4}, WHOLE={c:[272,2,-4],r:300}, DUCTS={c:[278,103,-10],r:142}, home={...WHOLE};
  const base=anatomyCanvas(node,cam,home), {scene,ctx,low,oval}=base;
  let open=false, neighbours=true, ducts=false, selected="", girth=0, streams={}, stomach;

  // A tube through 3D points with one radius per point. ids and colours can change along it.
  function pipe(part,pts,radius,sides,caps=true){
    const last=pts.length-1, m=scene.tube(part,[0,0,0],pts,1,null,1,sides,{caps,rf:t=>radius(Math.round(t*last))});
    m.rings.forEach(({c,s,e},i)=>{ for(let k=0;k<3;k++) m.hp[3*i+k]=c[k]+s*e[k]; });
    m.sign.fill(1);
    return m;
  }
  const along=(list,step)=>{ const out=[]; for(let i=0;i<list.length-1;i+=step) out.push(Math.round(i)); out.push(list.length-1); return out; };

  /* ---- the small intestine: the diagram's route, thrown into coils ---- */
  function lengths(pts){ let s=0; return pts.map((p,i)=>s+=i?Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1]):0); }
  const counts=[TR.duo,TR.jej,TR.ile].map(d=>samplePath(tFig,d).length), duoEnd=counts[0], jejEnd=duoEnd+counts[1];
  const siLen=lengths(tGeo.si), s0=siLen[duoEnd], s1=siLen[siLen.length-1];
  const siPath=tGeo.si.map(([x,y,nx,ny],i)=>{
    const s=siLen[i], coil=smooth(s0,s0+45,s)*(1-smooth(s1-75,s1-15,s)), a=(s-s0)*2*Math.PI/52;
    // the duodenum bends backwards round the pancreas; the ileum ends in the caecum
    const deep=s<s0?-6-26*smooth(0,60,s):lerp(-32,-3,smooth(s0,s0+90,s))-12*smooth(s1-60,s1,s);
    return [x+nx*11*coil*Math.sin(a),FLIP-y-ny*11*coil*Math.sin(a),deep+17*coil*Math.cos(a)];
  });
  /* ---- the colon: both sides lie at the back, the transverse and sigmoid parts hang forwards ---- */
  const cols=[TR.colon,TR.sig,TR.rect].map(d=>samplePath(tFig,d).length), colEnd=cols[0], sigEnd=colEnd+cols[1];
  const colLen=lengths(tGeo.col);
  const colPath=tGeo.col.map(([x,y],i)=>{
    const u=i/colEnd, v=(i-colEnd)/cols[1], w=(i-sigEnd)/cols[2];
    const z=u<1?-20+50*smooth(.22,.42,u)*(1-smooth(.56,.72,u))-14*smooth(.62,.75,u):
      v<1?-34+32*Math.sin(Math.PI*v)-6*v:-40-13*Math.sin(Math.PI*w);
    return [x,FLIP-y,z];
  });
  const colRadius=i=>i<colEnd+cols[1]*.9?lerp(13,11,smooth(colEnd-10,colEnd+10,i))*(.84+.22*Math.pow(Math.abs(Math.sin(Math.PI*colLen[i]/25)),.55)):
    lerp(11,12.5,smooth(sigEnd-6,sigEnd+8,i))*(1-.5*smooth(sigEnd+cols[2]*.72,tGeo.col.length-1,i));

  /* ---- the stomach: rings between its greater and lesser curves ---- */
  const greater=samplePath(tFig,"M304 128 C302 106 324 88 352 90 C384 92 404 118 404 152 C404 196 384 232 346 246 C312 258 278 248 256 230 L248 222 L240 214",2);
  const lesser=samplePath(tFig,"M318 130 C326 132 338 144 342 160 C348 184 340 208 316 218 C296 226 272 222 256 210 L246 204",2);
  const ROWS=low?18:24, SIDES=low?10:14, at=(list,u)=>list[Math.round(clamp(u)*(list.length-1))];
  const frames=Array.from({length:ROWS+1},(_,i)=>{
    const u=i/ROWS, g=at(greater,u), l=at(lesser,(u-.3)/.7), a=Math.hypot(g[0]-l[0],g[1]-l[1])/2;
    return {u,l:[l[0],FLIP-l[1]],e:[(g[0]-l[0])/(2*a),(l[1]-g[1])/(2*a)],a,
      z:-20*(1-smooth(0,.45,u))+12*smooth(.45,.8,u)-18*smooth(.8,1,u),
      stretch:smooth(0,.22,u)*(1-smooth(.82,1,u))};
  });
  const frameAt=u=>frames[Math.round(clamp(u)*ROWS)];
  // The lesser curve is held in place. Filling moves the greater curve. angle 0 is the greater curve, a quarter turn is the front.
  function gastric(f,side,front,thick=1){
    const k=1+(girth-1)*f.stretch, a=f.a*k, depth=Math.max(6,f.a*.82)*k;
    const across=a*(1+side*thick);
    return [f.l[0]+f.e[0]*across,f.l[1]+f.e[1]*across,f.z+depth*front*thick];
  }
  const regionOf=c=>FLIP-c[1]<134?"fundus":c[0]>306?"gastricBody":"antrum";
  function buildStomach(){
    const wall=C("--wall"), body=C("--mucosa"), tones={fundus:R3D.rgb(wall),gastricBody:R3D.rgb(body),antrum:mixRGB(wall,C("--muscle"),.18)};
    const ring=(f,thick,half)=>Array.from({length:half?SIDES/2+1:SIDES},(_,j)=>{
      const t=2*Math.PI*j/SIDES+(half?Math.PI:0);
      return gastric(f,Math.cos(t),Math.sin(t),thick);
    });
    const centres=frames.map(f=>gastric(f,0,0));
    const list=[sheet(scene,"gastricBody",body,frames.map(f=>ring(f,1,open)),away(centres),!open)];
    if(open){
      const out=away(centres);
      const inner=sheet(scene,"gastricBody",body,frames.map(f=>ring(f,.86,true)),(c,row)=>v3.mul(out(c,row),-1));
      list.push(inner);
      for(const s of [-1,1]) list.push(sheet(scene,"gastricBody",wall,frames.map(f=>[gastric(f,s,0),gastric(f,s,0,.86)]),()=>[0,0,1]));
      inner.inside=true;
    }
    for(const m of list){
      m.ids=m.faces.map(f=>regionOf(R3D.centroid(m.hp,f)));
      m.palette=m.ids.map(id=>m.inside?mixRGB(C("--mucosa"),C("--blood"),.16):tones[id]);
    }
    return list;
  }

  // A flat organ from its outline: elliptical slices from left to right. In the duct view its front half is cut away.
  function slab(part,d,color,x0,x1,z,depth,rows,sides){
    const cut=[];
    const edge=samplePath(tFig,d,1);
    const centres=[], rings=Array.from({length:rows+1},(_,i)=>{
      const t=.5-.5*Math.cos(Math.PI*i/rows), x=lerp(x0,x1,t), ys=edge.filter(p=>Math.abs(p[0]-x)<2.5).map(p=>FLIP-p[1]);
      const top=Math.max(...ys), bottom=Math.min(...ys), r=i===0||i===rows?.01:(top-bottom)/2;
      centres.push([x,(top+bottom)/2,z(t)]);
      cut.push(Array.from({length:7},(_,j)=>[x,(top+bottom)/2+r*(1-j/3),z(t)]));
      return Array.from({length:ducts?sides/2+1:sides},(_,j)=>{
        const a=2*Math.PI*j/sides+(ducts?Math.PI:0);
        return [x,(top+bottom)/2+r*Math.cos(a),z(t)+Math.min(depth,r*.85)*Math.sin(a)];
      });
    });
    if(ducts) sheet(scene,part,mixRGB(color,"#ffffff",.16),cut,()=>[0,0,1]);
    return sheet(scene,part,color,rings,away(centres),!ducts);
  }

  /* the ducts' depths: on the middle plane of the liver and pancreas, behind the stomach's exit between them */
  const liverZ=x=>lerp(-8,8,(x-58.5)/258.5), pancZ=x=>lerp(-24,-46,(x-227)/184);
  const papilla=siPath.slice(0,duoEnd).reduce((a,b)=>Math.hypot(b[0]-213,FLIP-b[1]-291)<Math.hypot(a[0]-213,FLIP-a[1]-291)?b:a);
  const bileZ=([x,y])=>lerp(lerp(liverZ(x)+5,-21,smooth(172,204,y)),papilla[2]+1,y>262?1-smooth(220,228,x):0);
  const depths={hep:bileZ,cystic:([x,y])=>lerp(12,bileZ([239,196]),smooth(223,239,x)),juice:([x])=>lerp(papilla[2]+1,pancZ(x)+2.5,smooth(220,228,x))};
  const lift=(list,z)=>list.map(p=>[p[0],FLIP-p[1],z(p)]);
  const run3=Object.fromEntries(["hepR","hepL","cbd","cystic","duct"].map(k=>[k,lift(samplePath(tFig,TR[k]),k==="cystic"?depths.cystic:k==="duct"?depths.juice:depths.hep)]));
  const cysticLength=run3.cystic.length;
  const ways3=Object.fromEntries(Object.entries(ways).map(([k,list])=>[k,list.map((p,i)=>{
    const inCystic=k==="empty"?i<cysticLength:k.endsWith("Store")&&i>=list.length-cysticLength;
    return [p[0],FLIP-p[1],(k==="juice"?depths.juice:inCystic?depths.cystic:depths.hep)(p)];
  })]));

  function rebuild(){
    Object.assign(home,ducts?DUCTS:WHOLE);
    girth=.72+.42*clamp(atT(Sim.R.vol,tm)/900);
    scene.meshes.length=0;
    const wall=C("--wall"), pale=mixRGB(wall,C("--serosa"),.55*clamp(P.coeliac)), wet=c=>P.cholera?R3D.cmix(c,R3D.rgb(C("--water")),.42):c;
    const line=(from,to,n)=>Array.from({length:n+1},(_,i)=>from.map((v,k)=>lerp(v,to[k],i/n)));
    /* oesophagus and its sphincter, into the top of the stomach */
    const eso=along(eso2,low?8:5).map(i=>[eso2[i][0],FLIP-eso2[i][1],lerp(-46,-22,smooth(0,1,i/(eso2.length-1)))]);
    pipe("oesophagus",eso.concat([gastric(frames[0],0,0)]),()=>6.5,low?6:9).col=R3D.rgb(wall);
    const [ex,ey,ez]=eso[eso.length-1];
    pipe("les",line([ex-.5,ey+6,ez],[ex+2,ey-6,ez],2),()=>9,low?7:10).col=R3D.rgb(C("--muscle"));
    /* stomach, and the ring of muscle at its exit */
    stomach=buildStomach();
    const exit=gastric(frames[ROWS],0,0);
    const [px,py,pz]=siPath[3];
    pipe("pylorus",line([exit[0]+4,exit[1]+1,exit[2]],[px-2,py-1,pz],2),()=>10.5,low?7:11).col=R3D.rgb(C("--muscle"));
    /* the small intestine is one tube */
    const route=along(siPath,low?4.5:3), siR=i=>i<duoEnd?8:i<jejEnd?7:6.2;
    const si=pipe("jejunum",route.map(i=>siPath[i]),i=>siR(route[i]),low?5:6,false), sides=low?5:6;
    si.ids=si.faces.map((f,i)=>{ const k=route[i/sides|0]; return k<duoEnd?"duodenum":k<jejEnd?"jejunum":"ileum"; });
    const tones={duodenum:wet(R3D.cmix(pale,R3D.rgb(C("--panc")),.16)),jejunum:wet(pale),ileum:wet(mixRGB(wall,C("--muscle"),.3))};
    si.palette=si.ids.map(id=>tones[id]);
    /* the large intestine is another */
    let colon=null;
    if(!ducts){
    const big=along(colPath,low?5:3.4), cs=low?7:9;
    colon=pipe("colon",big.map(i=>colPath[i]),i=>colRadius(big[i]),cs,false);
    colon.ids=colon.faces.map((f,i)=>{ const k=big[i/cs|0]; return k<colEnd?"colon":k<sigEnd?"sigmoid":"rectum"; });
    const deep={colon:wet(mixRGB(wall,C("--s6"),.2)),sigmoid:wet(mixRGB(wall,C("--s6"),.34)),rectum:wet(mixRGB(wall,C("--muscle"),.4))};
    colon.palette=colon.ids.map(id=>deep[id]);
    const [cx,cy,cz]=colPath[0];
    oval("caecum",[cx,cy-18,cz],[19,24,18],C("--wall"),8,12).col=deep.colon;
    const app=samplePath(tFig,TR.app,8);
    pipe("appendix",app.map(([x,y],i)=>[x,FLIP-y,cz+4+i*1.5]),i=>i===app.length-1?1.6:3.4,low?5:7).col=R3D.rgb(wall);
    const end=siPath[siPath.length-1];
    oval("icv",[end[0]+3,end[1],end[2]+1],[5,8,8],C("--muscle"),6,8);
    const out=colPath[colPath.length-1];
    pipe("anus",line([out[0],out[1]+5,out[2]],[out[0],out[1]-17,out[2]+5],3),()=>7,low?7:10).col=R3D.rgb(C("--muscle"));
    }
    /* neighbours, for orientation */
    if(neighbours){
      slab("liver",TR.liver,C("--liver"),58.5,317,t=>lerp(-8,8,t),44,low?10:14,low?8:12);
      const pear=[1.5,6,8.6,9.4,8,5.4,3,2];
      pipe("gallbladder",pear.map((_,i)=>[lerp(205,223,i/7),FLIP-lerp(222,185,i/7),lerp(22,12,i/7)]),i=>pear[i],low?7:10).col=R3D.rgb(C("--gall"));
      const green=R3D.rgb(C("--bile-wall")), thin=(part,k,r,step,col)=>{ const list=along(run3[k],step); pipe(part,list.map(i=>run3[k][i]),()=>r,low?5:6).col=col; };
      thin("bileDuct","cbd",2.8,low?6:4,green);
      thin("bileDuct","cystic",2,4,green);
      if(ducts) for(const k of ["hepR","hepL"]) thin("bileDuct",k,2.2,5,green);   // inside the liver otherwise
      if(ducts) thin("pancDuct","duct",2.3,low?9:6,R3D.rgb(C("--panc-wall")));
      oval("ampulla",[papilla[0]+7.5,papilla[1],papilla[2]+1],[4,5,5],C("--muscle"),5,8);
      slab("pancreas",TR.panc,C("--panc"),227,411,t=>lerp(-24,-46,t),11,low?8:13,low?6:9);
    }
    /* an ulcer, where the page puts it */
    const {state,where}=Sim.U;
    if(state==="yes"||state==="heal"){
      const r=state==="heal"?5:8, spot=where==="stomach"?gastric(frameAt(.8),.1,open?-.8:.98):[siPath[6][0],siPath[6][1],siPath[6][2]+8];
      oval("ulcer",spot,[r,r,3],state==="heal"?C("--mucosa"):C("--acid"),6,10);
      oval("ulcer",[spot[0],spot[1],spot[2]+2],[r*.5,r*.5,2.6],"#3a2320",5,8);
    }
    streams={};
    for(const [name,m] of Object.entries(tracers)) streams[name]={m,color:C(m.color),xyz:new Float32Array(3*m.list.length),cam:new Float32Array(3*m.list.length),scr:new Float32Array(2*m.list.length)};
    tubes.si.mesh=si; tubes.col.mesh=colon;
    base.invalidate();
  }
  /* which stretches of the bowel are in view: markers behind another part are left out */
  function lookout(path,step,reach){
    const n=Math.ceil(path.length/step), xyz=new Float32Array(3*n);
    for(let i=0;i<n;i++) xyz.set(path[i*step],3*i);
    return {step,n,xyz,reach,cam:new Float32Array(3*n),scr:new Float32Array(2*n),seen:new Uint8Array(n),mesh:null};
  }
  const eso2=samplePath(tFig,TR.eso);
  const tubes={si:lookout(siPath,9,9),col:lookout(colPath,9,15)};
  for(const [k,path] of Object.entries(ways3)) tubes[k]=lookout(path,14,5);
  function survey(){
    for(const [k,t] of Object.entries(tubes)){
      if(ways3[k] && !neighbours) continue;
      scene.xform(t.xyz,t.cam,t.scr,t.n,false);
      for(let i=0;i<t.n;i++){
        const top=scene.topFace(t.scr[2*i],t.scr[2*i+1],true);
        t.seen[i]=!top || top.z<t.cam[3*i+2]+t.reach?1:0;
      }
    }
  }
  /* a marker's place: the same share of the way as on the diagram */
  function place(name,q,i){
    if(name==="st"||name==="acid"){
      const turn=(i*.618)%1;
      if(name==="st"){
        const t=2*Math.PI*turn, r=.75*Math.sqrt(Math.abs(q.v));
        return gastric(frameAt(q.f),r*Math.cos(t),r*Math.sin(t));
      }
      const t=2*Math.PI*turn, r=.97-.4*q.u;
      return gastric(frameAt(q.f),r*Math.cos(t),r*Math.sin(t));
    }
    if(q.way) return pick(ways3[q.way],q.f);
    const colon=name==="col"||(name==="wat"&&q.v>.2), path=colon?colPath:siPath, spread=colon?6:3;
    const p=path[Math.min(path.length-1,Math.round(q.f*(path.length-1)))], t=i*2.4, r=q.v*spread;
    return [p[0]+r*Math.cos(t),p[1]+.6*r*Math.sin(t),p[2]+r*Math.sin(t)];
  }
  function hiddenAt(name,q){
    if(name==="st"||name==="acid") return false;
    if(name==="bile"||name==="juice"){
      if(!neighbours) return true;
      const t=tubes[q.way];
      return !t.seen[Math.min(t.n-1,Math.round(q.f*(ways3[q.way].length-1)/t.step))];
    }
    const colon=name==="col"||(name==="wat"&&q.v>.2);
    if(colon && ducts) return true;
    const t=tubes[colon?"col":"si"], path=colon?colPath:siPath;
    return !t.seen[Math.min(t.n-1,Math.round(q.f*(path.length-1)/t.step))];
  }
  function draw(){
    const scale=base.paint(survey), rim=rimColor();
    if(!cam.signals) return;
    for(const [name,s] of Object.entries(streams)){
      const list=s.m.list;
      for(let i=0;i<list.length;i++) if(list[i].o) s.xyz.set(place(name,list[i],i),3*i);
      scene.xform(s.xyz,s.cam,s.scr,list.length,false);
      const r=Math.max(1.5,s.m.r*scale*1.15);
      ctx.fillStyle=s.color;
      ctx.strokeStyle=rim;
      ctx.lineWidth=.7;
      ctx.beginPath();
      for(let i=0;i<list.length;i++){
        const q=list[i];
        if(!q.o || hiddenAt(name,q)) continue;
        const x=s.scr[2*i], y=s.scr[2*i+1], k=name==="acid"?r*(.4+.6*q.o):r;
        ctx.moveTo(x+k,y);
        ctx.arc(x,y,k,0,2*Math.PI);
      }
      ctx.fill();
      if(name==="st"||name==="si"||name==="col") ctx.stroke();
    }
  }
  function advance(dt){ if(cam.signals) moveTracers(dt); }
  function focusPart(id){
    selected=id;
    if(id==="pancDuct" && !ducts) view("ducts");   // it lies inside the gland
    base.focusPart(id);
    for(const e of tFig.querySelectorAll("[data-part]")) e.classList.toggle("chosen",e.dataset.part===id);
  }
  function view(mode){
    if(mode==="neighbours"){ neighbours=!neighbours; if(!neighbours) ducts=false; }
    else if(mode==="ducts"){ ducts=!ducts; if(ducts) neighbours=true; }
    else open=mode==="open";
    rebuild();
    model.onview?.();
  }
  const model={node,cam,low,parts:tractParts,advance,draw,rebuild,view,focusPart,pick:base.pick,meshes:scene.meshes,
    get open(){return open}, get neighbours(){return neighbours}, get ducts(){return ducts}, papilla, ways:ways3, get girth(){return girth},
    get faceCount(){return base.faces()}, gastric, frames, place, siPath, colPath,
    step(dt,real,elapsed){ if(elapsed===undefined) advance(dt); },
    hint:"Choose a structure in either view to read what it does."};
  return model;
}

// A piece of the wall, cut open. Each layer ends a little before the next one inside it, and the cut
// shows them all in section. The rings narrow with the force of the page's slow-wave model.
const LAYERS=[
  // part, outer and inner radius, right-hand end
  ["serosa",104,99,-98],["longitudinal",99,86,-48],["myenteric",86,82,-44],["circular",82,64,34],["submucosa",64,49,86],["mucosa",49,36,150]
];
function createWall(node){
  const cam={yaw:-28,pitch:20}, base=anatomyCanvas(node,cam,{c:[0,-6,0],r:152}), {scene,ctx,low,oval}=base;
  const X0=-150, A0=-.12*Math.PI, A1=1.44*Math.PI, SIDES=low?11:14;   // the wall is missing towards the viewer, above
  const spin=(x,r,a)=>[x,r*Math.sin(a+Math.PI*.72),r*Math.cos(a+Math.PI*.72)];
  const angles=Array.from({length:SIDES+1},(_,j)=>lerp(A0,A1,j/SIDES));
  const columns=(x1,step)=>{ const n=Math.max(2,Math.round((x1-X0)/step)); return Array.from({length:n+1},(_,i)=>lerp(X0,x1,i/n)); };
  const outward=c=>[0,c[1],c[2]], inward=c=>[0,-c[1],-c[2]];
  const cells=[], nerves=[];
  let meal;
  function rebuild(){
    scene.meshes.length=cells.length=nerves.length=0;
    const tone={serosa:"--serosa",longitudinal:"--muscle-2",myenteric:"--plexus",circular:"--muscle",submucosa:"--submucosa",mucosa:"--mucosa"};
    LAYERS.forEach(([part,r1,r0,x1],k)=>{
      const color=C(tone[part]), xs=columns(x1,low?40:30), before=k?LAYERS[k-1][3]:X0;
      const shade=(m,stripe)=>{ const dark=R3D.cmix(m.col,[60,25,20],.16); m.palette=m.faces.map((f,i)=>stripe(i)?dark:m.col); };
      // outer surface: only the length that the layer outside it leaves bare
      const bare=[before,...xs.filter(x=>x>before+2)];
      if(part!=="myenteric"){
        const skin=sheet(scene,part,color,bare.map(x=>angles.map(a=>spin(x,r1,a))),outward);
        if(part==="longitudinal") shade(skin,i=>i%SIDES%2);
        if(part==="circular") shade(skin,i=>(i/SIDES|0)%2);
      }
      // the two cut faces and the step at the end
      for(const a of [A0,A1]) sheet(scene,part,color,xs.map(x=>[spin(x,r1,a),spin(x,r0,a)]),()=>{
        const [,y,z]=spin(0,1,a+(a===A0?-Math.PI/2:Math.PI/2));
        return [0,y,z];
      });
      for(const [x,side] of [[x1,1],[X0,-1]]) sheet(scene,part,color,[r1,r0].map(r=>angles.map(a=>spin(x,r,a))),()=>[side,0,0]);
      if(part==="mucosa"){
        const fold=j=>r0+(j%2?5:-5);
        const lining=sheet(scene,part,color,xs.map(x=>angles.map((a,j)=>spin(x,j===0||j===SIDES?r0:fold(j),a))),inward);
        lining.col=mixRGB(color,C("--blood"),.14);
      }
    });
    /* nerve nets: between the muscle layers, and in the submucosa */
    const net=(part,r,x0,x1,n,size)=>{
      for(const x of [lerp(x0,x1,.22),lerp(x0,x1,.78)]){
        const m=scene.tube(part,[0,0,0],angles.map((a,i)=>spin(x+4*Math.sin(i*1.3),r+1.5,a)),1.5,R3D.rgb(C("--plexus")),1,4);
        m.rings.forEach(({c,e},i)=>{ for(let k=0;k<3;k++) m.hp[3*i+k]=c[k]+1.5*e[k]; });
        m.sign.fill(1);
      }
      for(let i=0;i<n;i++){
        const a=lerp(A0+.25,A1-.25,(i+.5)/n), x=lerp(x0,x1,i%2?.78:.22);
        const m=oval(part,spin(x,r+1,a),[size*1.4,size,size],C("--plexus"),4,6);
        if(part==="myenteric") nerves.push(m);
      }
    };
    net("myenteric",84.5,-44,34,low?5:7,6);
    net("meissner",66.5,38,84,low?4:5,4.5);
    /* pacemaker cells, between the ganglia */
    for(let i=0;i<(low?5:8);i++) cells.push(oval("icc",spin(-5+(i%3-1)*7,85.5,lerp(A0+.15,A1-.15,(i+.5)/(low?5:8))),[7,3,3],C("--s4"),3,6));
    for(const m of scene.meshes) m.rest=m.hp.slice();
    for(const m of cells) m.calm=m.col;
    for(const m of nerves) m.calm=m.col;
    last=-1; meal=C("--chyme");
    shape();
  }
  // The force some seconds ago, further along: the contraction crosses the piece from left to right.
  const N=25, squeeze=new Float32Array(N), CROSS={stomach:6,duodenum:1.6,ileum:2.4,colon:4};
  let last=-1, wait=0;
  function forceAt(age){
    const b=SW.buf;
    if(!b.length) return 0;
    const t=SW.t-age;
    let lo=0, hi=b.length-1;
    while(lo<hi){ const m=lo+hi>>1; if(b[m][0]<t) lo=m+1; else hi=m; }
    return b[lo][2];
  }
  function shape(){
    let sum=0;
    for(let i=0;i<N;i++){ squeeze[i]=1-.42*clamp(forceAt(CROSS[site]*i/(N-1))); sum+=squeeze[i]*(i+1); }
    const key=Math.round(sum*2.5)+(SW.up>0?.5:0)+(SW.spikeVis>.3?.25:0);
    if(key===last) return;
    last=key;
    for(const m of scene.meshes){
      const {hp,rest}=m;
      for(let k=0;k<hp.length;k+=3){
        const u=clamp((rest[k]-X0)/300)*(N-1), i=Math.min(N-2,u|0), s=lerp(squeeze[i],squeeze[i+1],u-i);
        hp[k+1]=rest[k+1]*s;
        hp[k+2]=rest[k+2]*s;
      }
    }
    for(const m of cells) m.col=SW.up>0?R3D.cmix(m.calm,[255,255,255],.55):m.calm;
    for(const m of nerves) m.col=SW.spikeVis>.3?R3D.cmix(m.calm,[255,255,255],.45):m.calm;
    base.invalidate();
  }
  const chyme=Array.from({length:26},(_,i)=>({x:rnd()*300-150,a:rnd()*2*Math.PI,r:26*Math.sqrt(rnd()),k:(i%3+1)/2}));
  const xyz=new Float32Array(78), put=new Float32Array(78), scr=new Float32Array(52);
  function advance(dt){
    for(let left=dt;left>1e-6;left-=1/30) stepSW(Math.min(left,1/30));
    for(const q of chyme){ q.x+=dt*(4+14*SW.force)*q.k*.8; if(q.x>150) q.x-=300; }
    // the contraction is slow: 11 shapes a second look continuous
    wait-=dt;
    if(wait<=0){ wait=.09; shape(); }
  }
  function draw(){
    const scale=base.paint(), rim=rimColor();
    if(!cam.signals) return;
    chyme.forEach((q,i)=>{
      const s=squeeze[clamp(Math.round((q.x+150)/300*(N-1)),0,N-1)];
      xyz[3*i]=q.x; xyz[3*i+1]=q.r*s*Math.sin(q.a); xyz[3*i+2]=q.r*s*Math.cos(q.a);
    });
    scene.xform(xyz,put,scr,chyme.length,false);
    ctx.fillStyle=meal;
    ctx.strokeStyle=rim;
    ctx.lineWidth=.7;
    ctx.beginPath();
    for(let i=0;i<chyme.length;i++){
      const x=scr[2*i], y=scr[2*i+1], top=scene.topFace(x,y,true);
      if(top && top.z>put[3*i+2]+4) continue;
      ctx.moveTo(x+3.4*scale,y);
      ctx.arc(x,y,3.4*scale,0,2*Math.PI);
    }
    ctx.fill();
    ctx.stroke();
  }
  function focusPart(id){
    base.focusPart(id);
    for(const e of zFig.querySelectorAll("[data-part]")) e.classList.toggle("chosen",e.dataset.part===id);
  }
  const model={node,cam,low,parts:wallParts,advance,draw,rebuild,focusPart,pick:base.pick,meshes:scene.meshes,squeeze,
    get faceCount(){return base.faces()}, step(dt,real,elapsed){ if(elapsed===undefined) advance(dt); },
    hint:"Choose a layer in either view to read what it does."};
  return model;
}
