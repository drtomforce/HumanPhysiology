(()=>{
  const by=id=>document.getElementById("r"+id);
  const node=by("Cut"),ctx=node.getContext("2d"),cam={yaw:-18,pitch:18,spin:false};
  const state={kind:"base",tone:2,phase:0,heat:true,hidden:false};
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  const cases={
    base:["At rest","With the heat trigger gone, skin blood flow can return towards its resting level. A temporary flush is a normal way to release heat."],
    rosacea:["Rosacea","In this example, redness remains across the cheeks and nose after cooling. Fine vessels can stay visible too. Inflammation can also cause bumps in rosacea."],
    irritation:["Barrier irritation","The pale flakes mark an irritated patch. The outer layer is disrupted and local inflammation can increase blood flow. Burning and dryness may accompany the change."]
  };
  const tones=["#f6d5bd","#eab18a","#c9875f","#985938","#663824"];
  let visible=false,playing=false,dirty=true,w,h,part="flow";
  const scene=R3D.scene(cam,p=>p,1e8);
  const centre={c:[0,0,0],r:1.75};
  const faces=[[0,1,3,2],[5,4,6,7],[4,0,2,6],[1,5,7,3],[4,5,1,0],[2,3,7,6]];
  const block=scene.mesh("box","epidermis",8,faces);
  for(let i=0;i<8;i++) block.hp.set([i&1?1.48:-1.48,i&2?.36:.75,i&4?-.74:.74],3*i);
  const s=block.sp;
  // Clear dermis round the vessels: the far walls behind them, the near ones in front.
  const glass=scene.mesh("box","dermis",8,faces);
  for(let i=0;i<8;i++) glass.hp.set([i&1?1.48:-1.48,i&2?-.86:.36,i&4?-.74:.74],3*i);
  function wall(i,near){
    const f=faces[i],q=glass.sp;
    ctx.beginPath();for(const k of f) ctx.lineTo(q[2*k],q[2*k+1]);ctx.closePath();
    const g=ctx.createLinearGradient(0,Math.min(...f.map(k=>q[2*k+1])),0,Math.max(...f.map(k=>q[2*k+1])));
    g.addColorStop(0,near?"#f7a58f30":"#f6b6a2");g.addColorStop(1,near?"#e2745f42":"#e39580");
    ctx.fillStyle=g;ctx.fill();
    ctx.strokeStyle=near?"#b5594a70":"#d98a76";ctx.lineWidth=1;ctx.stroke();
  }
  function fit(){
      w=node.clientWidth;h=Math.round(Math.min(365,w*.76));
      const dpr=window.__exportDpr || Math.min(2,devicePixelRatio);
      node.style.height=h+"px";node.width=w*dpr;node.height=h*dpr;
      ctx.setTransform(dpr,0,0,dpr,0,0);dirty=true;
    }
  node.__fit=fit;new ResizeObserver(/* also paints it before it scrolls into sight */()=>{fit();draw()}).observe(node);fit();
  new IntersectionObserver(l=>{visible=l.at(-1).isIntersecting;dirty=true}).observe(node);
  // Two rows of capillary loops link feeding arterioles to draining venules.
  const paths=[];
  function vessel(points,type){
    const mesh=scene.mesh("path",type,points.length,[]);
    mesh.hp.set(points.flat());
    paths.push({mesh,type,depth:0});
  }
  for(const z of [-.38,.38]){
    vessel([[-1.36,-.57,z+.12],[1.36,-.57,z+.12]],"feed");
    vessel([[-1.36,-.73,z-.12],[1.36,-.73,z-.12]],"return");
    for(let i=0;i<6;i++){
      const x=(i-2.5)*.47;
      const points=[[x-.11,-.57,z+.12],[x-.1,-.21,z+.06]];
      for(let j=0;j<=12;j++){
        const a=Math.PI*j/12;
        points.push([x-.1*Math.cos(a),.12+.16*Math.sin(a)+.045*Math.sin(i+z),z+.04*Math.cos(a)]);
      }
      points.push([x+.11,-.23,z-.06],[x+.11,-.73,z-.12]);
      vessel(points,"loop");
    }
  }
  function flow(){
    return (state.heat?.75:0)+(state.kind==="rosacea"?.48:state.kind==="irritation"?.28:0);
  }
  // A red cell is a disc with a dip. Its colour darkens as it gives up oxygen.
  function cell(x,y,r,used){
    ctx.fillStyle=used?"#8f2350":"#d3122e";ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
    ctx.fillStyle=used?"#b4567c":"#f0616b";ctx.beginPath();ctx.arc(x,y,r*.42,0,7);ctx.fill();
  }
  // Heat leaves the warm surface as rising wisps.
  function warmth(scale){
    ctx.lineCap="round";ctx.lineWidth=scale*.022;
    for(let i=0;i<7;i++){
      const u=(i+.5)/7,v=.2+.6*((i*3)%7)/6,t=(2*state.phase+i*.37)%1;
      const x=s[8]+(s[10]-s[8])*u+(s[0]-s[8])*v,y=s[9]+(s[11]-s[9])*u+(s[1]-s[9])*v-scale*.32*t;
      ctx.strokeStyle="rgba(232,92,40,"+.75*Math.sin(Math.PI*t)+")";ctx.beginPath();
      for(let j=0;j<=8;j++) ctx.lineTo(x+scale*.035*Math.sin(j*.9+6*t),y-scale*.035*j);
      ctx.stroke();
    }
  }
  function vessels(scale){
    const f=flow();
    ctx.lineCap="round";ctx.lineJoin="round";
    for(const path of paths){
      const m=path.mesh;
      scene.xform(m.hp,m.cp,m.sp,m.n,false);
      path.depth=m.cp[3*Math.floor(m.n/2)+2];
    }
    paths.sort((a,b)=>a.depth-b.depth);
    for(const {mesh:m,type} of paths){
      const loop=type==="loop",out=type==="return",p=m.sp;
      const width=scale*(loop?(state.kind==="rosacea"?.085:.062):out?.12:.1+.07*f);
      const line=new Path2D();
      for(let i=0;i<m.n;i++) line.lineTo(p[2*i],p[2*i+1]);
      skinLook.tube(ctx,line,width,out?"#76549a":"#c4474f",out?"#d9c0e4":"#ffc9bd",out?"#f5eaff":"#fff1ea");
      if(!loop){
        // Red cells stream along the straight vessels, both ways round the block.
        for(let i=0;i<22;i++){
          const u=(i/22+(out?1-state.phase:state.phase)/2)%1*(m.n-1),j=2*Math.min(m.n-2,Math.floor(u)),v=u-j/2;
          cell(p[j]*(1-v)+v*p[j+2],p[j+1]*(1-v)+v*p[j+3]+width*.17*Math.sin(5*i),scale*.03,out);
        }
        continue;
      }
      for(let i=0;i<5;i++){
        const u=(state.phase+i/5+m.hp[0]+3)%1;
        // Interpolate by distance so markers travel smoothly round the bend.
        const t=u<.37?u/.37*2:u<.57?2+(u-.37)*60:14+(u-.57)/.43*2;
        const j=Math.floor(t)*2,v=t%1;
        cell(p[j]*(1-v)+v*p[j+2],p[j+1]*(1-v)+v*p[j+3],scale*.03,u>.5);
      }
    }
  }
  const maps=faces.map((_,i)=>{
    const c=document.createElement("canvas");
    c.width=i===2||i===3?324:648;c.height=i>=4?324:86;
    return c;
  });
  function tissue(){
    const dry=state.kind==="irritation";
    maps.forEach((c,i)=>{
      const p=c.getContext("2d"),W=c.width;
      p.fillStyle=i===4?tones[state.tone]:"#bb705a";p.fillRect(0,0,W,c.height);
      if(i===4){
        p.fillStyle="rgba(176,10,39,"+(.48*flow()*(1-.14*state.tone))+")";p.fillRect(0,0,W,324);
        skinLook.skin(p,648,324);
        if(dry) for(let j=0;j<18;j++){
          p.fillStyle="#ffe1c198";p.fillRect(321+95*Math.sin(13*j),158+119*Math.cos(j),20,6);
        }
      }else if(i<4){
        for(let r=0;r<4;r++) for(let a=r%2?-27:0;a<W;a+=54){
          const gap=dry && r===0 && a>W*.3 && a<W*.7?12:2;
          p.fillStyle=["#ffdfae","#faca95","#f5b288","#eba080"][r];
          skinLook.cell(p,a,19*r,54-gap,r===3?28:17,6,p.fillStyle);
          if(r>1){
            skinLook.nucleus(p,a+25,20*r+10,9,5);
          }
        }
      }
    });
  }
  function plane(i){
    const c=maps[i],f=faces[i],a=2*f[0],b=2*f[1],d=2*f[3];
    ctx.save();
    ctx.transform((s[b]-s[a])/c.width,(s[b+1]-s[a+1])/c.width,
      (s[d]-s[a])/c.height,(s[d+1]-s[a+1])/c.height,s[a],s[a+1]);
    ctx.drawImage(c,0,0);
    if(i===2||i===3){ctx.fillStyle="#52221c30";ctx.fillRect(0,0,c.width,c.height)}
    ctx.restore();
  }
  function draw(){
    if(!w) return;
    centre.c[1]=state.heat?.12:0;
    skinLook.fit(centre,w,h,cam,1.48,state.heat?1.02:.84,.74);
    const scale=scene.begin(w,h,centre),turned=cam.yaw*Math.PI/180;
    scene.xform(block.hp,block.cp,s,8,false);
    scene.xform(glass.hp,glass.cp,glass.sp,8,false);
    ctx.clearRect(0,0,w,h);
    const front=Math.cos(turned)>0?0:1,side=Math.sin(turned)>0?2:3;
    if(cam.pitch>0) skinLook.ground(ctx,glass.sp,2,3,6);
    ctx.lineJoin="round";
    wall(1-front,false);wall(5-side,false);if(cam.pitch>=0) wall(5,false);
    if(cam.pitch>=0){vessels(scale);wall(front,true);wall(side,true)}
    if(!state.hidden){
      const angle=cam.yaw*Math.PI/180;
      plane(Math.cos(angle)>0?0:1);plane(Math.sin(angle)>0?2:3);plane(cam.pitch>=0?4:5);
    }
    if(cam.pitch<0){vessels(scale);wall(front,true);wall(side,true);wall(5,true)}
    else if(state.heat&&!state.hidden) warmth(scale);
    dirty=false;
  }
  function focusPart(key){
    part=key;
    by("Key").textContent=key==="flow"?"Red cells travel from a small artery through tiny loops, the capillaries, to a small purple vein. The loops stay below the epidermis, the outer skin.":"The top row represents the outer barrier. Select Irritated barrier and look for wider gaps between the flattened cells. These gaps show a barrier that lets more through.";
    for(const b of document.querySelectorAll("[data-rpart]")) b.setAttribute("aria-pressed",b.dataset.rpart===key);
  }
  let guessing=false;
  function update(){
    const k=state.kind,hot=state.heat,flush=k==="base"&&hot;
    for(const b of document.querySelectorAll("[data-red]")) b.setAttribute("aria-pressed",b.dataset.red===k);
    by("Heat").setAttribute("aria-pressed",hot);by("Heat").textContent=hot?"Heat on":"Heat off";
    by("Hide").setAttribute("aria-pressed",state.hidden);
    by("Hide").textContent=state.hidden?"Show epidermis":"Hide epidermis";
    by("Title").textContent=flush?"A temporary flush":cases[k][0];
    by("Text").textContent=flush?"Heat widens small arteries in the skin. More blood passes close to the surface, helping the body lose heat. Your cheeks may feel warm and look flushed.":cases[k][1];
    by("Name").textContent=by("Title").textContent+" on an illustrative face";
    by("Tone").setAttribute("fill",tones[state.tone]);
    by("Flush").setAttribute("opacity",Math.min(.95,flow()-(k==="irritation"?.28:0))*(1-.14*state.tone));
    by("Lines").setAttribute("visibility",k==="rosacea"?"visible":"hidden");
    by("Lines").setAttribute("opacity",.9-.12*state.tone);
    by("Patch").setAttribute("opacity",k==="irritation"?.6-.08*state.tone:0);
    by("Dry").setAttribute("visibility",k==="irritation"?"visible":"hidden");
    if(!guessing) by("Ask").textContent=hot?"Switch heat off. Watch the red vessel narrow and the red cells slow down. What remains on the cheeks?":k==="base"?"The flush has settled. Keep heat off and choose Rosacea to see an example of persistent redness.":k==="rosacea"?"Fine vessels remain visible even after the heat flush settles. Heat can trigger flushing in some people with rosacea.":"Cooling reduces the flush. The disrupted barrier remains, so skin may still sting.";
    if(part==="barrier" && state.hidden) by("Key").textContent="Choose Show epidermis to inspect the outer barrier.";
    else focusPart(part);
    tissue();dirty=true;
  }
  for(const b of document.querySelectorAll("[data-red]")) b.onclick=()=>{
    state.kind=b.dataset.red;
    if(guessing) state.heat=false;
    update();
    if(guessing) by("Ask").innerHTML=cooled[state.kind];
  };
  for(const b of document.querySelectorAll("[data-rpart]")) b.onclick=()=>{
    if(b.dataset.rpart==="barrier"){state.hidden=false;view(0,0)}
    focusPart(b.dataset.rpart);update();
  };
  const cooled={
    base:"<b>This one does.</b> The small arteries narrow again and the flush fades. Now try the other two.",
    rosacea:"<b>Not this one.</b> The flush fades, and fine vessels stay visible. Heat is only part of the redness here.",
    irritation:"<b>Not this one.</b> The flush fades, and the irritated patch stays until the barrier recovers."
  };
  // While a prediction is open, the three examples above are the answers.
  function ask(on){
    guessing=on;by("Guess").hidden=on;update();
    if(on) by("Ask").innerHTML="<b>All three cheeks are hot.</b> Which one goes back to its usual colour when the heat goes off? Choose it above.";
  }
  by("Guess").onclick=()=>{state.kind="base";state.heat=true;ask(true)};
  by("Heat").onclick=()=>{state.heat=!state.heat;ask(false)};
  by("Hide").onclick=()=>{state.hidden=!state.hidden;update()};
  by("Base").oninput=()=>{state.tone=+by("Base").value;update()};
  function spin(on){cam.spin=on;by("Spin").setAttribute("aria-pressed",on)}
  function play(on){playing=on;by("Play").textContent=on?"Pause":"Play"}
  function respect(){spin(false);by("Spin").disabled=motion.matches;play(!motion.matches)}
  motion.addEventListener("change",respect);
  by("Spin").onclick=()=>spin(!cam.spin);
  by("Play").onclick=()=>{spin(false);play(!playing)};
  function view(y,p){spin(false);cam.yaw=y;cam.pitch=Math.max(-85,Math.min(85,p));dirty=true}
  function turn(dx,dy){view(cam.yaw+dx,cam.pitch+dy)}
  for(const b of document.querySelectorAll("[data-rview]")) b.onclick=()=>{
    const v=b.dataset.rview;view(Number(v)||0,v==="top"?80:v==="bottom"?-80:0);
  };
  function spots(){
    const list=[],p=s;
    const put=(m,i,reach,name)=>list.push([m.sp[2*i],m.sp[2*i+1],reach*w/500,name,()=>document.querySelector("[data-rpart=flow]").click()]);
    if(!state.hidden){
      if(cam.pitch>12) for(const u of [.2,.5,.8]) list.push([p[8]+(p[10]-p[8])*u+(p[0]-p[8])/2,p[9]+(p[11]-p[9])*u+(p[1]-p[9])/2,48*w/500,state.heat?"Cool the skin":"Warm the skin",()=>by("Heat").click()]);
      const back=Math.cos(cam.yaw*Math.PI/180)<0?8:0;
      if(Math.abs(cam.pitch)<60) for(const u of [.12,.37,.63,.88]) list.push([p[back]+(p[back+2]-p[back])*u,(p[back+1]+(p[back+3]-p[back+1])*u+p[back+5]+(p[back+7]-p[back+5])*u)/2,30*w/500,"Epidermis",()=>document.querySelector("[data-rpart=barrier]").click()]);
    }
    for(const {mesh:m,type} of paths){
      if(type==="loop") for(const i of [1,15]) put(m,i,30,"Capillary loop");   /* the bend hides behind the epidermis */
      else for(const i of [0,.33,.66,1]) put(m,Math.round(i*(m.n-1)),30,type==="return"?"Venule":"Arteriole");
    }
    return list;
  }
  const touch=skinTouch(node,spots);
  R3D.turnable(node,{turn:(dx,dy)=>{touch.hide();turn(dx,dy)},start:()=>spin(false),tap:touch.tap,hover:touch.hover});
  node.onkeydown=e=>{
    if(!/^Arrow/.test(e.key)) return;
    e.preventDefault();turn(e.key==="ArrowLeft"?-8:e.key==="ArrowRight"?8:0,e.key==="ArrowUp"?-8:e.key==="ArrowDown"?8:0);
  };
  function reset(){
    guessing=false;by("Guess").hidden=false;
    view(-18,18);respect();state.phase=.21;state.kind="base";state.hidden=false;state.heat=true;state.tone=2;by("Base").value=2;focusPart("flow");update();
  }
  by("Reset").onclick=reset;
  function step(dt,real){
    if(cam.spin){cam.yaw+=real*18;dirty=true}
    if(playing){state.phase=(state.phase+dt*(.19+.23*flow()))%1;dirty=true}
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
  window.rednessModel={paths,flow,node,block,cam,step,draw,focusPart,state};
})();
