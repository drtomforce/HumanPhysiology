// The two scales use the page's outlines and particle paths. Depth is schematic.
function createLiver(node){
  const cam={yaw:-9,pitch:micro?20:8};
  const base=anatomyCanvas(node,cam,micro?{c:[210,12,0],r:219}:{c:[313,0,0],r:302});
  const {scene,ctx,low,tube,oval}=base;
  const figure=micro?bFig:lFig;
  let active="",streams=[],numbers=[];
  const point=(x,y,z)=>[x,230-y,z];
  const depth=(id,x,y)=>{
    if(id==="ivc") return -82;
    if(id==="hepaticVeins") return 8;
    if(id==="portalVein") return 7;
    if(id==="hepaticArtery") return 14;
    if(id==="bileDucts") return 22;
    if(id==="varices") return 7+35*clamp((352-y)/150);
    return 0;
  };
  const flowIds={pv:"portalVein",ha:"hepaticArtery",hv:"hepaticVeins",ivc:"ivc",bd:"bileDucts",col:"varices"};
  function liver(){
    // Loft vertical sections through the frontal contour. Flatten the front
    // of the cutaway so the vascular tree is exposed, retaining the back.
    const outline=samplePath(lFig,LIVER_D,1);
    const rows=low?28:48,n=low?12:20,faces=[],ids=[],xyz=[],palette=[];
    const tint=lFig.querySelector('[data-part="rightLobe"]').getAttribute("fill");
    const scar=P.fib>=2.5?P.fib/4:0;
    const dark=R3D.rgb(mix(tint,C("--liver-line"),.16));
    const bright=R3D.rgb(tint);
    for(let i=0;i<=rows;i++){
      const x=70+476*(1-Math.cos(i*Math.PI/rows))/2;
      const edge=outline.filter(p=>Math.abs(p[0]-x)<3).map(p=>p[1]);
      const top=Math.min(...edge),bottom=Math.max(...edge),mid=(top+bottom)/2;
      const r=i===0||i===rows?0:(bottom-top)/2;
      for(let j=0;j<n;j++){
        const a=j*2*Math.PI/n;
        const ripple=Math.sin(1.7*i+2*j)*Math.cos(1.4*j-i);
        const size=r*(1+.045*scar*ripple);
        const y=mid-size*Math.cos(a);
        let z=size*Math.sin(a)*.85;
        if(V.open && z>=0) z=.04*z;
        xyz.push(x,230-y,z);
        if(i===rows) continue;
        const k=i*n+j,b=i*n+(j+1)%n;
        faces.push([k,b,b+n,k+n]);
        ids.push(x<300+(y-72)*.11?"rightLobe":"leftLobe");
        palette.push(scar && ripple>.35?dark:bright);
      }
    }
    const gland=scene.mesh("liver","rightLobe",xyz.length/3,faces,{ids,palette});
    gland.hp.set(xyz);gland.sign.fill(1);
    oval("caudate",point(285,152,-73),[24,42,23],C("--liver-2"),8,12);
    const gall=oval("gallbladder",point(247,292,20),[20,42,19],C("--gall"),8,14);
    for(let i=0;i<gall.n;i++){
      const y=gall.hp[3*i+1]+62;
      gall.hp[3*i]=247+.18*y+(gall.hp[3*i]-247)*(1-y*.009);
    }
    // Follow the anterior mesh ring, including any surface nodules.
    // The ligament stays attached as the front opens and closes.
    const ligament=[];
    for(let j=0;j<=n/2;j++){
      const k=3*(rows/2*n+j);
      ligament.push(xyz.slice(k,k+3));
    }
    tube("falciform",ligament,2,"#ebc4a0",1);
    for(const path of lFig.querySelectorAll("path[stroke]:not(.l-hit)")){
      const id=path.closest("[data-part]")?.dataset.part;
      if(!Object.values(flowIds).includes(id)) continue;
      const pts=samplePath(lFig,path.getAttribute("d"),(low?48:30)*(id==="varices"?.32:1));
      const line=pts.map(([x,y])=>point(x,y,depth(id,x,y)));
      const r=+path.getAttribute("stroke-width")*.55;
      tube(id,line,Math.max(2,r),path.getAttribute("stroke"),1);
    }
    tube("hepaticVeins",[point(300,88,8),point(300,88,-82)],5,C("--hvein"),1);
    if(P.stone) oval("bileDucts",point(289,372,26),[8,10,7],"#d39732",6,10);
    if(Sim.port.hvpg>=12){
      const h=12+35*clamp((Sim.port.hvpg-12)/10);
      oval("ascites",point(300,460-h,-110),[267,h,75],C("--ascites"),6,16);
    }
    // Apply the same scale about the hilum as the reference diagram.
    for(const m of scene.meshes){
      if(["ivc","ascites","varices"].includes(m.part)) continue;
      for(let i=0;i<m.hp.length;i+=3){
        m.hp[i]=300+(m.hp[i]-300)*Sim.scale;
        m.hp[i+1]=45+(m.hp[i+1]-45)*Sim.scale;
      }
    }
    if(V.seg) for(const t of lFig.querySelectorAll(".l-num")){
      const x=+t.getAttribute("x"), y=+t.getAttribute("y");
      const dx=t.textContent==="I"?-12:t.textContent==="IV"?12:0;
      numbers.push({title:t.textContent,pos:Float32Array.from(point(x+dx,y,35)),x:0,y:0});
    }
  }
  function lobule(){
    // Each plate follows a radial row of hepatocytes in the reference.
    const ids=[],faces=[],xyz=[],palette=[];
    // Combine adjacent cells of one colour into a tapered plate. Keep
    // individual fat deposits and every boundary between metabolic zones.
    for(let i=0;i<Sim.cells.length;){
      const cell=Sim.cells[i++],{a,zone}=cell;
      let end=cell;
      while(i<Sim.cells.length){
        const next=Sim.cells[i];
        if(next.a!==a || next.zone!==zone || next.fat!==cell.fat) break;
        end=next;i++;
      }
      const k=xyz.length/3, c=Math.cos(a),s=Math.sin(a);
      for(const z of [-32,30]) for(const [p,u,v] of [[cell,-5,-1],[end,5,-1],[end,5,1],[cell,-5,1]])
        xyz.push(p.x+u*c-v*p.w*.45*s,230-p.y-u*s-v*p.w*.45*c,z);
      const color=R3D.rgb(cell.fat?C("--fat"):cell.fill);
      for(const f of [[0,1,2,3],[7,6,5,4],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]]){
        faces.push(f.map(i=>i+k));ids.push("zone"+zone);palette.push(color);
      }
    }
    const plates=scene.mesh("plates","hepatocyte",xyz.length/3,faces,{ids,palette});
    plates.zones=ids;plates.hp.set(xyz);plates.sign.fill(1);
    function column(id,x,y,r,color){
      tube(id,[point(x,y,-44),point(x,y,42)],r,C(color),1);
    }
    column("centralVein",LX,LY,17,"--hvein");
    for(let i=0;i<6;i++){
      const [x,y]=corner(i);
      column("portalTriad",x-4,y+2,7,"--portal");
      column("portalTriad",x+6,y-4,4,"--artery");
      column("portalTriad",x+5,y+7,4,"--bile");
      if(P.fib>=2) tube("portalTriad",[point(x,y,34),point(lerp(x,LX,.075*P.fib),lerp(y,LY,.075*P.fib),34)],3,C("--scar"),1);
    }
    for(const [key,id,r,col] of [["blood","sinusoid",2,"--sinus"],["bile","canaliculus",1,"--bile"]])
      for(const f of bDyn[key]) tube(id,f.pts.map(([x,y])=>point(x,y,32)),r,C(col),1);
    // A small gap beside the sinusoid corresponds to the magnified inset.
    const [a,b]=bDyn.blood[0].pts;
    tube("disse",[point(a[0],a[1]+4,30),point(b[0],b[1]+4,30)],1.5,C(P.fib>=2?"--scar":"--sinus"),1);
    for(const c of bFig.querySelectorAll("g>path[data-part=stellate]")){
      const [x,y]=c.getAttribute("d").slice(1).split(" ").map(parseFloat);
      if(x<390) oval("stellate",point(x+4,y,36),[4,4,3],c.getAttribute("stroke"),4,6);
    }
    for(const c of bFig.querySelectorAll("ellipse[data-part=kupffer]")){
      const x=+c.getAttribute("cx"),y=+c.getAttribute("cy");
      if(x<400) oval(c.dataset.part,point(x,y,36),[5,4,3],c.getAttribute("fill"),4,6);
    }
  }
  function focusPart(id){
    active=id;
    if(micro && scene.meshes.length){
      const plates=scene.meshes[0];
      plates.ids=id==="hepatocyte"?null:plates.zones;
    }
    base.focusPart(id);
    for(const e of figure.querySelectorAll("[data-part]"))
      e.classList.toggle("chosen",e.dataset.part===id && !e.classList.contains("l-hit"));
  }
  function rebuild(){
    scene.meshes.length=0; streams=[];numbers=[];
    if(micro) lobule(); else liver();
    for(const [key,value] of Object.entries(micro?bDyn:lDyn)){
      if(!value) continue;
      for(const f of [].concat(value)){
        const xyz=new Float32Array(f.pts.length*3);
        f.pts.forEach(([x,y],i)=>{
          const z=micro?35:depth(flowIds[key],x,y);
          const sc=micro||key==="ivc"||key==="col"?1:Sim.scale;
          xyz.set(point(300+(x-300)*sc,185+(y-185)*sc,z),3*i);
        });
        streams.push({f,xyz,camera:new Float32Array(xyz.length),screen:new Float32Array(f.pts.length*2)});
      }
    }
    model.focusPart(active);
  }
  function advance(dt){
    if(!cam.signals) return;
    beatT+=dt*O.vitals().hr/60;
    if(micro) animateLobule(dt);else animateLiver(dt);
  }
  const pos=new Float32Array(2),tmp=new Float32Array(3);
  function draw(){
    const scale=base.paint();
    if(cam.signals) for(const {f,xyz,camera,screen} of streams){
      scene.xform(xyz,camera,screen,f.pts.length,false);
      ctx.fillStyle=f.color;ctx.strokeStyle="#fff";ctx.lineWidth=.85;
      for(const u of f.u){
        if(u<0) continue;
        const t=u*(f.pts.length-1),i=Math.min(Math.floor(t),f.pts.length-2),k=2*i;
        ctx.beginPath();
        ctx.arc(lerp(screen[k],screen[k+2],t-i),lerp(screen[k+1],screen[k+3],t-i),Math.max(1.8,f.r*scale*1.35),0,Math.PI*2);
        ctx.fill();ctx.stroke();
      }
    }
    for(const marker of numbers){
      const {title,pos:src}=marker;
      scene.xform(src,tmp,pos,1,false);
      marker.x=pos[0];marker.y=pos[1];
      ctx.fillStyle=active==="couinaud"?"#efb72e":"#fff7ef";
      ctx.beginPath();ctx.arc(pos[0],pos[1],11,0,Math.PI*2);ctx.fill();
      ctx.fillStyle="#332820";ctx.font="bold 11px system-ui";ctx.textAlign="center";ctx.fillText(title,pos[0],pos[1]+4);
    }
  }
  function pick(x,y){
    for(const marker of numbers) if(Math.hypot(marker.x-x,marker.y-y)<=11) return "couinaud";
    return base.pick(x,y);
  }
  const model={node,cam,low,parts,advance,draw,focusPart,rebuild,meshes:scene.meshes,pick,
    step(dt,real,elapsed){if(elapsed===undefined) advance(dt)},
    get faceCount(){return base.faces()},
    hint:"Choose a structure in either view to explore its role."};
  return model;
}
