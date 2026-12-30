(()=>{
  const get=id=>document.getElementById("h"+id);
  const node=get("Skin"),canvas=R3D.makeCanvas(node),ctx=canvas.ctx;
  const cam={yaw:-22,pitch:16,spin:false},scene=R3D.scene(cam,p=>p,1e7);
  const centre={c:[0,0,0],r:1.75};
  const {sin,cos,PI}=Math,small=innerWidth<640;
  const state={year:10,flush:false,dry:false,index:80,adult:90};
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  let running=!motion.matches,dirty=true,visible=false,phase=0,flow=.4,part="collagen";
  const parts={
    collagen:"The coral bundles are collagen. Drag the year slider to see them thin as the dermis becomes shallower. The changes are exaggerated for visibility.",
    vessel:"Follow the red and blue blood vessels. Switch on a hot flush to see the vessels widen and the skin colour change.",
    gland:"The blue coil is a sweat gland. During a flush, watch fluid travel up the duct to a bead at the pore.",
    surface:"The top layer holds water inside flattened cells. Switch on Drier surface and look from above to see the fine texture change."
  };
  const X=1.42,Z=.78,base=-.76;
  const quads=[[0,1,3,2],[5,4,6,7],[4,0,2,6],[1,5,7,3],[4,5,1,0],[2,3,7,6]];
  const roof=scene.mesh("layer","surface",8,quads);
  const floor=scene.mesh("layer","fat",8,quads);
  function slab(m,a,b){
    m.hp.set([-X,a,Z,X,a,Z,-X,b,Z,X,b,Z,-X,a,-Z,X,a,-Z,-X,b,-Z,X,b,-Z]);
  }
  slab(floor,base,base-.22);
  // Depth-sort short runs of each fibre. Keep the end vertices in common
  // so adjacent strokes stay connected as the tissue changes shape.
  const strokes=[], paths=[];
  const mix=(a,b)=>"#"+[1,3,5].map(i=>Math.round(.6*parseInt(a.slice(i,i+2),16)+.4*parseInt(b.slice(i,i+2),16)).toString(16).padStart(2,"0")).join("");
  function strand(id,colour,highlight,r,n,at){
    const m=scene.mesh("strand",id,n+1,[]);
    m.rest=new Float32Array(m.hp.length);
    for(let i=0;i<=n;i++) m.rest.set(at(i/n),3*i);
    paths.push(m);
    for(let i=0;i<n;i+=4) strokes.push({m,i,end:Math.min(n,i+4),z:0,colour,highlight,r,mid:mix(colour,highlight)});
    return m;
  }
  const lines=small?8:12;
  for(let i=0;i<lines;i++){
    const side=i%2?1:-1;
    strand("collagen",i%3?"#c66d58":"#b95853","#f8b49a",.048,small?12:20,t=>[
      2.7*(t-.5),-.53+.79*i/(lines-1)+.07*sin(12*t+i*3)+.04*cos(21*t+i),
      side*(t-.5)*.84+.12*sin(7*t+i)
    ]);
  }
  for(const [z,y,c,h] of [[.5,-.61,"#bd3441","#fa8477"],[.28,-.63,"#50579c","#a7b3ed"]]){
    strand("vessel",c,h,.07,20,t=>[2.72*(t-.5),y+.025*sin(9*t),z]);
    for(const x of [-1.12,-.36,1.08]){
      strand("vessel",c,h,.033,12,t=>[x+.035*sin(PI*t),y+.025*sin(9*(x/2.72+.5))+t*(.33-y-.025*sin(9*(x/2.72+.5))),z]);
    }
    strand("vessel",c,h,.039,8,t=>[2.72*(t-.5),.33,z]);
  }
  for(let i=0;i<8;i++){
    const x=-1.22+.345*i;
    strand("vessel","#ca4743","#fc9680",.022,8,t=>[x+.04*sin(PI*t),.33+.175*sin(PI*t),.5-.22*t]);
  }
  strand("gland","#186889","#72cee4",.068,40,t=>[
    .6+.152*sin(8*PI*t),-.47+.32*t,.48+.152*cos(8*PI*t)
  ]);
  const duct=strand("gland","#186889","#72cee4",.05,20,t=>[
    .6+.034*sin(4*PI*t),-.15+1.01*t,.632
  ]);
  const tone=document.createElement("canvas");
  tone.width=560;tone.height=310;
  const brush=tone.getContext("2d");
  // Cell layers on the cut edge of the skin, and fat lobules under it.
  const edge=document.createElement("canvas"),fat=document.createElement("canvas"),bed=document.createElement("canvas");
  edge.width=fat.width=bed.width=560;bed.height=310;edge.height=100;fat.height=84;
  {
    const p=edge.getContext("2d"),q=fat.getContext("2d");
    p.fillStyle="#b9654f";p.fillRect(0,0,560,100);
    for(let r=0;r<5;r++) for(let x=r%2?-24:0;x<560;x+=48){
      const [y,h,c]=[[1,10,"#ffe2b6"],[13,11,"#fbcf9c"],[26,20,"#f7bd91"],[48,23,"#f0ad84"],[73,26,"#e59a78"]][r];
      skinLook.cell(p,x+1,y,46,h,Math.min(9,h/2),c);
      if(r>1)skinLook.nucleus(p,x+24,y+h/2,7,4.5);
    }
    skinLook.fat(q,560,0,84,38);skinLook.depth(q,560,84);
    skinLook.fat(bed.getContext("2d"),560,0,310,56);
  }
  function print(map,s,f,shade){
    const [a,b,,d]=f.map(i=>2*i),{width:u,height:v}=map;
    ctx.save();
    ctx.transform((s[b]-s[a])/u,(s[b+1]-s[a+1])/u,(s[d]-s[a])/v,(s[d+1]-s[a+1])/v,s[a],s[a+1]);
    ctx.drawImage(map,0,0);
    if(shade){ctx.fillStyle=shade;ctx.fillRect(0,0,u,v)}
    ctx.restore();
  }
  function texture(){
    brush.fillStyle=state.flush?"#bd695b":"#c88a66";
    brush.fillRect(0,0,560,310);
    const gap=state.dry?4:1;
    for(let i=0;i<9;i++) for(let j=0;j<13;j++){
      const x=48*j-(i%2)*24,y=35*i;
      brush.fillStyle=state.flush?"#ed967e":"#efba91";
      brush.beginPath();brush.roundRect(x+gap/2,y+gap/2,48-gap,35-gap,6);brush.fill();
      if(state.dry){
        brush.strokeStyle="#ffe2c0";brush.lineWidth=2;
        brush.beginPath();brush.moveTo(x+8,y+5);brush.lineTo(x+36,y+5);brush.stroke();
      }
    }
    skinLook.skin(brush,560,310);
  }
  const glass=scene.mesh("layer","dermis",8,quads);
  function wall(i,near){
    const f=quads[i],q=glass.sp;
    ctx.beginPath();for(const k of f) ctx.lineTo(q[2*k],q[2*k+1]);ctx.closePath();
    ctx.fillStyle=near?"#f2917a24":["#f3b5a1","#f3b5a1","#e6a08b","#e6a08b"][i];ctx.fill();
    ctx.strokeStyle=near?"#b5594a70":"#d98a76";ctx.lineWidth=1;ctx.stroke();
  }
  function reshape(){
    const compression=1-.19*state.year/15;
    const top=base+1.36*compression;
    slab(roof,top+.26,top);slab(glass,top,base);
    for(const m of paths){
      for(let i=0;i<m.hp.length;i+=3){
        const y=m.rest[i+1];
        m.hp[i]=m.rest[i];
        m.hp[i+1]=y>.60?top+(y-.60):base+(y-base)*compression;
        m.hp[i+2]=m.rest[i+2];
      }
    }
  }
  function face(m,index,colour){
    const f=m.faces[index],s=m.sp;
    ctx.beginPath();
    for(let i=0;i<4;i++) ctx.lineTo(s[2*f[i]],s[2*f[i]+1]);
    ctx.closePath();ctx.fillStyle=colour;ctx.fill();
    if(index===4 && m===roof){
      ctx.save();
      ctx.transform((s[10]-s[8])/560,(s[11]-s[9])/560,(s[0]-s[8])/310,(s[1]-s[9])/310,s[8],s[9]);
      ctx.drawImage(tone,0,0);ctx.restore();
    }
  }
  function layer(m){
    const top=m===roof,angle=cam.yaw*PI/180;
    const map=top?edge:fat,hot=top&&state.flush;
    print(map,m.sp,m.faces[cos(angle)>=0?0:1],hot?"#d8302a33":"");
    print(map,m.sp,m.faces[sin(angle)>=0?2:3],hot?"#7c1b1b55":"#52221c42");
    if(!top) print(bed,m.sp,m.faces[cam.pitch>=0?4:5],cam.pitch>=0?"":"#5b141430");
    else face(m,cam.pitch>=0?4:5,top?"#f1bc94":"#f2d287");
  }
  function dot(x,y,r,colour){
    ctx.fillStyle=colour;ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.fill();
  }
  function pore(scale){
    const i=duct.sp.length-2,x=duct.sp[i],y=duct.sp[i+1];
    dot(x,y,scale*.042,"#784839");
    if(state.flush){
      const size=scale*(.05+.054*phase);
      dot(x,y-size*.44,size,"#2799bd");
      dot(x-size*.32,y-size*.75,size*.33,"#cbf3f5");
    }
  }
  const order=(a,b)=>a.z-b.z;
  function draw(){
    centre.c[1]=(roof.hp[1]-.98)/2;
    skinLook.fit(centre,canvas.w,canvas.h,cam,1.42,.98+centre.c[1]+.06,.78);
    const scale=scene.begin(canvas.w,canvas.h,centre);
    for(const m of scene.meshes) scene.xform(m.hp,m.cp,m.sp,m.n,false);
    ctx.clearRect(0,0,canvas.w,canvas.h);
    if(cam.pitch<0) pore(scale);
    if(cam.pitch>0) skinLook.ground(ctx,floor.sp,2,3,6);
    layer(cam.pitch<0?roof:floor);
    const front=cos(cam.yaw*PI/180)>=0?0:1,side=sin(cam.yaw*PI/180)>=0?2:3;
    wall(1-front,false);wall(5-side,false);
    for(const k of strokes) k.z=k.m.cp[3*k.i+2]+k.m.cp[3*k.end+2];
    strokes.sort(order);
    ctx.lineJoin="round";ctx.lineCap="butt";
    for(const k of strokes){
      const s=k.m.sp,id=k.m.part;
      const radius=k.r*scale*(id==="collagen"?1-.48*state.year/15:id==="vessel"&&state.flush?1.65:1);
      const line=new Path2D();
      // Each run overlaps the next by one step, which hides the joints.
      for(let i=Math.max(0,k.i-1);i<=Math.min(k.m.n-1,k.end+1);i++) line.lineTo(s[2*i],s[2*i+1]);
      skinLook.tube(ctx,line,radius*1.75,k.colour,k.mid,part===id?"#fff6ea":k.highlight);
      // Blood keeps moving, faster and through wider vessels in a flush.
      if(id==="vessel"&&k.m.n>9){
        const a=2*(k.i+Math.floor(flow*4)),f=flow*4%1,red=k.colour==="#bd3441";
        dot(s[a]*(1-f)+s[a+2]*f,s[a+1]*(1-f)+s[a+3]*f,radius*.44,red?"#ffd9cf":"#dfe4ff");
      }
      if(k.m===duct && state.flush){
        const a=2*(k.i+Math.floor(phase*4)),f=phase*4%1;
        dot(s[a]*(1-f)+s[a+2]*f,s[a+1]*(1-f)+s[a+3]*f,scale*.021,"#d4f9ff");
      }
    }
    wall(front,true);wall(side,true);
    layer(cam.pitch<0?floor:roof);
    if(cam.pitch>=0) pore(scale);
    dirty=false;
  }
  function spots(){
    const list=[],size=node.clientWidth/500,b=roof.sp;
    const press=key=>()=>document.querySelector("[data-hpart="+key+"]").click();
    if(cam.pitch>10) for(const u of [.2,.5,.8]) list.push([b[8]+(b[10]-b[8])*u+(b[0]-b[8])/2,b[9]+(b[11]-b[9])*u+(b[1]-b[9])/2,42*size,"Outer layer",press("surface")]);
    const names={vessel:"Blood vessel",gland:"Sweat gland",collagen:"Collagen"};
    // The coil is small and sits among fibres, so it wins over them.
    for(const id of ["gland","vessel","collagen"]) for(const m of paths) if(m.part===id)
      for(let i=2;i<m.n;i+=4) list.push([m.sp[2*i],m.sp[2*i+1],(id==="gland"?30:id==="vessel"?17:13)*size,names[id],press(id)]);
    const f=floor.sp;
    for(const u of [.15,.5,.85]) list.push([f[0]+(f[2]-f[0])*u,(f[1]+(f[3]-f[1])*u+f[5]+(f[7]-f[5])*u)/2,24*size,"Fat"]);
    return list;
  }
  function update(){
    state.year=+get("Year").value;
    state.index=100-2*state.year;state.adult=100-state.year;
    get("Years").textContent=state.year+(state.year===1?" year":" years");
    get("Meno").textContent=state.index;
    get("Adult").textContent=state.adult;
    get("Cursor").setAttribute("transform","translate("+(42+388*state.year/15)+" 0)");
    get("DotM").setAttribute("cy",20+8*state.year);
    get("DotA").setAttribute("cy",20+4*state.year);
    get("Flush").setAttribute("aria-pressed",state.flush);
    get("Dry").setAttribute("aria-pressed",state.dry);
    get("Status").textContent="Year "+state.year+" · Collagen index "+state.index+". "+
      (state.flush?"Vessels widen and sweat rises through the blue duct. Switch off the flush to compare.":"The vessels are at rest and the sweat gland is quiet.")+
      (state.dry?" The outer cells have more visible seams.":"");
    reshape();texture();dirty=true;
  }
  function focusPart(id){
    if(!parts[id]) return;
    part=id;
    for(const b of document.querySelectorAll("[data-hpart]")) b.setAttribute("aria-pressed",id===b.dataset.hpart);
    get("Part").textContent=parts[id];dirty=true;
  }
  for(const b of document.querySelectorAll("[data-hpart]")) b.onclick=()=>focusPart(b.dataset.hpart);
  get("Year").oninput=update;
  get("Flush").onclick=()=>{state.flush=!state.flush;focusPart(state.flush?"vessel":"collagen");update()};
  get("Dry").onclick=()=>{state.dry=!state.dry;focusPart("surface");update()};
  function spin(value){cam.spin=value;get("Spin").setAttribute("aria-pressed",value)}
  function play(value){running=value;get("Play").textContent=value?"Pause":"Play"}
  get("Spin").onclick=()=>spin(!cam.spin);
  get("Play").onclick=()=>{if(running) spin(false);play(!running)};
  function respect(){get("Spin").disabled=motion.matches;if(motion.matches) spin(false);play(!motion.matches)}
  motion.addEventListener("change",respect);respect();
  function view(yaw,pitch){spin(false);cam.yaw=yaw;cam.pitch=pitch;dirty=true}
  function turn(dx,dy){view(cam.yaw+dx,Math.max(-85,Math.min(85,cam.pitch+dy)))}
  for(const b of document.querySelectorAll("[data-hview]")) b.onclick=()=>{
    const v=b.dataset.hview;
    view(Number(v)||0,v==="above"?75:v==="below"?-75:0);
  };
  const touch=skinTouch(node,spots);
  R3D.turnable(node,{turn:(dx,dy)=>{touch.hide();turn(dx,dy)},start:()=>spin(false),tap:touch.tap,hover:touch.hover});
  node.onkeydown=e=>{
    if(!/^Arrow/.test(e.key)) return;
    e.preventDefault();
    turn(e.key==="ArrowLeft"?-8:e.key==="ArrowRight"?8:0,e.key==="ArrowUp"?-8:e.key==="ArrowDown"?8:0);
  };
  function reset(){
    view(-22,16);phase=.45;get("Year").value=10;
    state.flush=state.dry=false;respect();focusPart("collagen");update();
  }
  get("Reset").onclick=reset;
  new IntersectionObserver(l=>{visible=l.at(-1).isIntersecting;dirty=true}).observe(node);
  new ResizeObserver(()=>{dirty=true}).observe(node);
  function step(dt,real){
    if(cam.spin){cam.yaw+=real*18;dirty=true}
    if(running){flow=(flow+dt*(state.flush?1.5:.45))%1;if(state.flush) phase=(phase+dt*.75)%1;dirty=true}
  }
  let last=0;
  function frame(now){
    requestAnimationFrame(frame);
    const dt=Math.min(.1,(now-last)/1000);
    if(!dirty && dt<.032) return;
    last=now;
    if(!visible||document.hidden) return;
    step(dt,dt);if(dirty) draw();
  }
  // Put both experiments directly beside the canvas on narrow screens.
  const compact=matchMedia("(max-width: 930px)");
  const years=document.querySelector("#hormoneLab .hYears"),buttons=get("Flush").parentNode;
  const key=document.querySelector("#hormoneLab .hKey");
  function layout(){
    if(compact.matches) node.after(years,buttons);
    else {key.before(years);get("Status").before(buttons)}
  }
  compact.addEventListener("change",layout);layout();
  reset();requestAnimationFrame(frame);
  window.hormoneModel={cam,node,state,meshes:scene.meshes,step,draw,focusPart};
})();
