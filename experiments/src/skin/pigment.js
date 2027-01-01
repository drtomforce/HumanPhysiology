(()=>{
  const by=id=>document.getElementById("m"+id);
  const node=by("Cut"),ctx=node.getContext("2d"),cam={yaw:-18,pitch:24,spin:false};
  const state={kind:"mark",tone:2,phase:0},motion=matchMedia("(prefers-reduced-motion: reduce)");
  const cases={
    base:["Baseline","The branching cells make a brown pigment, melanin, even without a recent tan. Brown granules gather above the purple nuclei of nearby skin cells."],
    sun:["Delayed tanning","After UV, damaged skin cells can tell the pigment cells to make more pigment. This response takes days and varies between people. Gold flashes mark UV stopped by a pigment cap. Pink ones mark UV that got past."],
    melasma:["Melasma","Brown patches often appear on both cheeks or the forehead. Sunlight can worsen melasma. Hormonal changes, including pregnancy, can also play a role."],
    mark:["A mark after acne","Inflammation can make the pigment cells produce more where a spot healed. The flat mark it leaves can fade gradually. Its full name is post-inflammatory hyperpigmentation."]
  };
  const tones=["#f6d5bd","#eab18a","#c9875f","#985938","#663824","#472518"];
  // Seconds left of a flash of UV, and of extra pigment from one tapped cell.
  let sun=0,boost=0,busy=0;
  let visible=false,playing=false,dirty=true,w,h;
  function texture(width,height){
    const canvas=document.createElement("canvas");
    canvas.width=width;canvas.height=height;
    return {canvas,p:canvas.getContext("2d")};
  }
  // The cut faces are orthographic, as in the paired skincare lab.
    const scene=R3D.scene(cam,p=>p,1e8);
    const back=texture(648,300),front=texture(648,300),side=texture(324,300),roof=texture(648,324),floor=texture(648,324);
    // From below, the dermis is left out so the lowest cells show.
    const deep=()=>cam.pitch<0?244:300;
    const centre={c:[0,0,0],r:1.69};
    const faces=[[0,1,3,2],[5,4,6,7],[4,0,2,6],[1,5,7,3],[4,5,1,0],[2,3,7,6]];
    const block=scene.mesh("box","epidermis",8,faces);
    const x=1.48,y=.69,z=.74;
    block.hp.set([-x,y,z,x,y,z,-x,-y,z,x,-y,z,-x,y,-z,x,y,-z,-x,-y,-z,x,-y,-z]);
    const s=block.sp;
    function fit(){
      w=node.clientWidth;h=Math.round(Math.min(365,w*.76));
      const dpr=window.__exportDpr || Math.min(2,devicePixelRatio);
      node.style.height=h+"px";node.width=w*dpr;node.height=h*dpr;
      ctx.setTransform(dpr,0,0,dpr,0,0);dirty=true;
    }
    node.__fit=fit;new ResizeObserver(/* also paints it before it scrolls into sight */()=>{fit();draw()}).observe(node);fit();
    new IntersectionObserver(l=>{visible=l.at(-1).isIntersecting;dirty=true}).observe(node);
  function dot(p,x,y,r,h,colour){
    p.fillStyle=colour;p.beginPath();p.ellipse(x,y,r,h,0,0,Math.PI*2);p.fill();
  }
  function extra(u){
    if(state.kind==="sun") return .55;
    if(state.kind==="mark") return Math.exp(-((u-.5)**2)*68);
    if(state.kind==="melasma") return .8*Math.exp(-((u-.5)**4)*38);
    return 0;
  }
  function tissue(map){
    const p=map.p,W=map.canvas.width;
    p.fillStyle="#e8917e";p.fillRect(0,0,W,300);
    for(let i=0;i<5;i++){
      p.strokeStyle=i%2?"#ffcab0":"#cf7966";p.lineWidth=4;p.beginPath();
      for(let j=0;j<=W;j+=4) p.lineTo(j,252+11*i+5*Math.sin(j/44+i));
      p.stroke();
    }
    p.fillStyle="#c8775b";p.fillRect(0,0,W,244);
    for(let row=0;row<5;row++){
      const heights=[12,18,44,55,60],y=[8,25,58,110,171][row],height=heights[row];
      for(let a=-36+(row%2)*36;a<W+36;a+=72){
        const lift=row>1?4*Math.sin(a/48):0;
        const b=y+lift;
        skinLook.cell(p,a-35,b,70,height,Math.min(16,height/2),["#ffdfb4","#f1b890","#ffd4ac","#f8c298","#efad85"][row]);
        if(row<2) continue;
        const cy=b+height*.59;
        skinLook.nucleus(p,a,cy,14,9);
        const amount=extra(map===front || (map===back && state.kind==="melasma")?a/W:0);
        const count=Math.floor((3+state.tone*2+amount*16)*(row===2?.55:1));
        for(let i=0;i<count;i++){
          const angle=(i*7%13)/12*2.7+.22;
          dot(p,a+(18+5*(i%2))*Math.cos(angle),cy-(12+5*(i%2))*Math.sin(angle),3.2,2.7,"#502613");
        }
      }
    }
    skinLook.depth(p,W,300);
    for(const a of map!==side?[108,324,540]:[162]){
      p.lineCap="round";
      for(const d of [-1,1]){
        p.strokeStyle="#783c20";p.lineWidth=10;p.beginPath();p.moveTo(a,211);
        p.quadraticCurveTo(a+d*48,195,a+d*37,152);
        p.quadraticCurveTo(a+d*36,123,a+d*72,120);p.stroke();
        p.strokeStyle="#b87446";p.lineWidth=2.5;p.stroke();
        p.lineWidth=6;p.beginPath();p.moveTo(a+d*37,152);p.lineTo(a+d*18,133);p.lineTo(a+d*18,103);p.stroke();
      }
      const body=p.createRadialGradient(a-9,202,2,a,212,29);
      body.addColorStop(0,"#b9713f");body.addColorStop(.6,"#7d3c19");body.addColorStop(1,"#54240d");
      dot(p,a,212,29,25,body);dot(p,a,213,15,12,"#3d1c23");dot(p,a-4,209,5,3,"#7c4a57");
    }
  }
  // Each branching cell with the pool of cells it supplies, seen from below.
  const sources=[[108,0],[324,0],[540,0],[0,162],[216,162],[432,162],[648,162],[108,324],[324,324],[540,324]];
  function units(){
    const p=floor.p;
    p.fillStyle="#b8644f";p.fillRect(0,0,648,324);
    for(let j=0;j<8;j++) for(let i=0;i<14;i++){
      const x=50*i+(j%2?25:0),y=47*j;
      let best=0,near=1e9;
      sources.forEach(([a,b],k)=>{const d=(a-x)**2+(b-y)**2;if(d<near-1){near=d;best=k}});
      skinLook.cell(p,x-24,y-22,48,45,15,["#ffc3a0","#e58d78","#f5d193"][[0,1,2,1,2,0,1,2,0,1][best]]);
      if(near<400) continue;
      skinLook.nucleus(p,x,y,9,8);
      const n=Math.floor(1+state.tone+extra(x/648)*7);
      for(let k=0;k<n;k++) dot(p,x+15*Math.cos(k*2.4),y+14*Math.sin(k*2.4),2.8,2.5,"#502613");
    }
    p.lineCap="round";
    for(const [a,b] of sources){
      for(let k=0;k<6;k++){
        const t=k*Math.PI/3+.3,q=t+.35;
        for(const [c,l] of [["#5f2c14",9],["#b87446",3]]){
          p.strokeStyle=c;p.lineWidth=l;p.beginPath();p.moveTo(a,b);
          p.quadraticCurveTo(a+42*Math.cos(t),b+42*Math.sin(t),a+76*Math.cos(q),b+76*Math.sin(q));p.stroke();
        }
      }
      skinLook.ball(p,a,b,23,"#c98350","#7d3c19","#4a1f0b");dot(p,a,b,11,10,"#3d1c23");
    }
  }
  function deliver(){
    for(const [a,b] of sources) for(let k=0;k<6;k++){
      const t=k*Math.PI/3+.3,q=t+.35,n=boost>0&&busy===a+b*1000?3:1;
      for(let i=0;i<n;i++){
        const u=(state.phase+k*.37+i/n)%1,v=2*u*(1-u)*42,z=u*u*76;
        const x=a+v*Math.cos(t)+z*Math.cos(q),y=b+v*Math.sin(t)+z*Math.sin(q);
        dot(ctx,x,y,5,5,"#ffdd8a");dot(ctx,x,y,3,3,"#371709");
      }
    }
  }
  function surface(){
    const p=roof.p;
    p.fillStyle=tones[state.tone+(state.kind==="sun"?1:0)];p.fillRect(0,0,648,324);
    if(state.kind==="mark"||state.kind==="melasma"){
      const wide=state.kind==="melasma";
      for(let i=0;i<9;i++){
        const a=324+Math.sin(7*i)*(wide?152:32),b=(wide?162:270)+Math.cos(i*4)*(wide?140:35);
        const g=p.createRadialGradient(a,b,0,a,b,wide?155:93);
        g.addColorStop(0,wide?"#39150750":"#39150730");g.addColorStop(1,"#39150700");
        p.fillStyle=g;p.fillRect(0,0,648,324);
      }
    }
    skinLook.skin(p,648,324);
  }
  function transfer(index){
    for(const a of [108,324,540]) for(const d of [-1,1]){
      const n=(boost>0&&a===busy?4:0)+2+Math.round(extra(index===1 && state.kind==="mark"?0:a/648)*3);
      for(let i=0;i<n;i++){
        const t=(state.phase+i/n)%1;
        const u=t<.55?t/.55:(t-.55)/.45;
        const x=t<.55?96*u-59*u*u:37-2*u+37*u*u;
        const y=t<.55?211-32*u-27*u*u:152-58*u+26*u*u;
        dot(ctx,a+d*x,y,5,5,"#ffdd8a");dot(ctx,a+d*x,y,3,3,"#371709");
      }
    }
  }
    function plane(index,map,shade){
      const f=faces[index],a=2*f[0],b=2*f[1],d=2*f[3];
      const width=map.canvas.width,height=index<4?deep():324;
      ctx.save();
      ctx.transform((s[b]-s[a])/width,(s[b+1]-s[a+1])/width,
        (s[d]-s[a])/height,(s[d+1]-s[a+1])/height,s[a],s[a+1]);
      ctx.beginPath();ctx.rect(0,0,width,height);ctx.clip();
      ctx.drawImage(map.canvas,0,0);
      if(index===5) deliver();
      if(index<2) transfer(index);
      if(shade){ctx.fillStyle=shade;ctx.fillRect(0,0,width,height)}
      ctx.restore();
    }
  // UV falls on the front of the block. More pigment stops more of it above the nuclei.
  function rays(){
    const caught=2+state.tone+(state.kind==="base"?0:1);
    ctx.save();
    const f=faces[0],a=2*f[0],b=2*f[1],d=2*f[3];
    ctx.transform((s[b]-s[a])/648,(s[b+1]-s[a+1])/648,(s[d]-s[a])/deep(),(s[d+1]-s[a+1])/deep(),s[a],s[a+1]);
    ctx.lineCap="round";
    for(let i=0;i<9;i++){
      const x=36+72*i,stop=(i*4)%9<caught,end=stop?72:98+66*(i%2);
      const head=motion.matches?end:Math.min(end,-130+520*Math.max(0,2.6-sun-.1*(i%4)));
      if(head<=-130) continue;
      ctx.strokeStyle="#7a3ff2";ctx.lineWidth=5;ctx.beginPath();
      for(let y=Math.max(-130,head-150);y<=head;y+=5) ctx.lineTo(x+6*Math.sin(y/9),y);
      ctx.stroke();
      if(head<end) continue;
      if(stop){dot(ctx,x,end,15,8,"#ffc94d");dot(ctx,x,end,9,5,"#502613")}
      else{dot(ctx,x,end,15,11,"#e0245e");dot(ctx,x,end,6,5,"#ffd9e4")}
    }
    ctx.restore();
  }
  const at=(i,u,v,reach,name,press)=>{
    const f=faces[i],a=2*f[0],b=2*f[1],d=2*f[3];
    if(!i) v*=300/deep();
    return [s[a]+(s[b]-s[a])*u+(s[d]-s[a])*v,s[a+1]+(s[b+1]-s[a+1])*u+(s[d+1]-s[a+1])*v,reach*w/500,name,press];
  };
  function shine(){sun=2.6;view(cam.yaw,Math.max(8,Math.min(40,cam.pitch)))}
  function spots(){
    const list=[],angle=cam.yaw*Math.PI/180;
    if(cam.pitch>12) list.push(...[.2,.5,.8].map(u=>at(4,u,.5,50,"Shine UV",()=>{if(Math.cos(angle)<.3) view(-18,24);shine()})));
    const cell=key=>()=>document.querySelector("[data-cell="+key+"]").click();
    if(cam.pitch<-25) for(const [a,b] of sources.slice(4,6)) list.push(at(5,a/648,b/324,45,"Melanocyte and its pool",()=>{unit();busy=a+b*1000;boost=3}));
    if(Math.cos(angle)>.3){
      for(const x of [108,324,540]) list.push(at(0,x/648,.68,30,"Melanocyte",()=>{cell("source")();busy=x;boost=3}));
      for(let i=0;i<9;i++) if(i%3!==1) list.push(at(0,(36+72*i)/648,.45,24,"Keratinocyte",cell("target")));
      for(const u of [.2,.5,.8]) if(cam.pitch>=0) list.push(at(0,u,.93,20,"Dermis"));
    }
    return list;
  }
  function draw(){
    if(!w) return;
    skinLook.fit(centre,w,h,cam,1.48,.8,.74);
    scene.begin(w,h,centre);
    for(const i of [2,3,6,7]) block.hp[3*i+1]=y-2*y*deep()/300;
    scene.xform(block.hp,block.cp,s,8,false);
    ctx.clearRect(0,0,w,h);
    const angle=cam.yaw*Math.PI/180;
    if(cam.pitch>0) skinLook.ground(ctx,s,2,3,6);
    if(Math.cos(angle)>0) plane(0,front,null);else plane(1,back,null);
    plane(Math.sin(angle)>0?2:3,side,"#52221c42");
    plane(cam.pitch>=0?4:5,cam.pitch>=0?roof:floor,null);
    if(sun>0&&Math.cos(angle)>0) rays();
    dirty=false;
  }
  function unit(){
    focusPart("");
    by("Key").textContent="From below, with the dermis lifted away: each melanocyte reaches out to a pool of keratinocytes around it, tinted here. Together they are called an epidermal melanin unit.";
  }
  function focusPart(key){
    by("Key").textContent=key==="source"?"The brown branching cells are melanocytes. Follow the gold rings along their arms as they carry pigment packages called melanosomes.":"The peach cells are keratinocytes. Look for brown granules above their purple nuclei. This arrangement helps shield DNA from UV.";
    for(const b of document.querySelectorAll("[data-cell]")) b.setAttribute("aria-pressed",b.dataset.cell===key);
  }
  function update(){
    const k=state.kind;
    for(const b of document.querySelectorAll("[data-pig]")) b.setAttribute("aria-pressed",b.dataset.pig===k);
    by("Title").textContent=cases[k][0];by("Text").textContent=cases[k][1];
    by("Name").textContent=cases[k][0]+" on an illustrative face";
    by("Tone").setAttribute("fill",tones[state.tone+(k==="sun"?1:0)]);
    by("Patches").setAttribute("visibility",k==="melasma"?"visible":"hidden");
    by("Spots").setAttribute("visibility",k==="mark"?"visible":"hidden");
    tissue(front);tissue(back);tissue(side);surface();units();dirty=true;
  }
  for(const b of document.querySelectorAll("[data-pig]")) b.onclick=()=>{state.kind=b.dataset.pig;update();sun=0;if(state.kind==="sun") shine()};
  for(const b of document.querySelectorAll("[data-cell]")) b.onclick=()=>focusPart(b.dataset.cell);
  by("Base").oninput=()=>{state.tone=+by("Base").value;update()};
  function spin(on){cam.spin=on;by("Spin").setAttribute("aria-pressed",on)}
  function play(on){playing=on;by("Play").textContent=on?"Pause":"Play"}
  function respect(){spin(false);by("Spin").disabled=motion.matches;play(!motion.matches)}
  motion.addEventListener("change",respect);
  by("Spin").onclick=()=>spin(!cam.spin);
  by("Play").onclick=()=>{spin(false);play(!playing)};
  function view(y,p){spin(false);cam.yaw=y;cam.pitch=Math.max(-85,Math.min(85,p));dirty=true}
  function turn(dx,dy){view(cam.yaw+dx,cam.pitch+dy)}
  for(const b of document.querySelectorAll("[data-mview]")) b.onclick=()=>{
    const v=b.dataset.mview;view(Number(v)||0,v==="top"?80:v==="bottom"?-70:0);
    if(v==="bottom") unit();else if(!by("Key").textContent.startsWith("The")) focusPart("source");
  };
  const touch=skinTouch(node,spots);
  R3D.turnable(node,{turn:(dx,dy)=>{touch.hide();turn(dx,dy)},start:()=>spin(false),tap:touch.tap,hover:touch.hover});
  node.onkeydown=e=>{
    if(!/^Arrow/.test(e.key)) return;
    e.preventDefault();turn(e.key==="ArrowLeft"?-8:e.key==="ArrowRight"?8:0,e.key==="ArrowUp"?-8:e.key==="ArrowDown"?8:0);
  };
  function reset(){
    sun=boost=0;view(-18,24);respect();state.phase=.21;state.kind="mark";state.tone=2;by("Base").value=2;focusPart("source");update();
  }
  by("Reset").onclick=reset;
  function step(dt,real){
    if(cam.spin){cam.yaw+=real*18;dirty=true}
    if(playing||(boost>0&&!motion.matches)){state.phase=(state.phase+dt*.22)%1;dirty=true}
    if(sun>0||boost>0){sun-=dt;boost-=dt;dirty=true}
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
  const narrow=matchMedia("(max-width:930px)");
  const panel=by("Title").parentNode,main=panel.parentNode;
  function arrange(){
    if(narrow.matches) main.prepend(panel);
    else main.append(panel);
  }
  narrow.addEventListener("change",arrange);arrange();
  reset();requestAnimationFrame(frame);
  window.pigmentModel={node,block,cam,step,draw,focusPart,state};
})();
