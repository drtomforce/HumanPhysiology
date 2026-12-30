(()=>{
  const by=id=>document.getElementById("r"+id);
  const node=by("Cut"),ctx=node.getContext("2d"),cam={yaw:-18,pitch:18,spin:false};
  const state={kind:"base",tone:2,phase:0,heat:true,hidden:false};
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  const cases={
    base:["At rest","With the heat trigger gone, skin blood flow can return towards its resting level. A temporary flush is a normal way to release heat."],
    rosacea:["Rosacea","In this example, redness remains across the cheeks and nose after cooling. Fine visible vessels are called telangiectasias. Inflammation can also cause bumps in rosacea."],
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
  function fit(){
      w=node.clientWidth;h=Math.round(Math.min(365,w*.76));
      const dpr=window.__exportDpr || Math.min(2,devicePixelRatio);
      node.style.height=h+"px";node.width=w*dpr;node.height=h*dpr;
      ctx.setTransform(dpr,0,0,dpr,0,0);dirty=true;
    }
  node.__fit=fit;new ResizeObserver(fit).observe(node);fit();
  new IntersectionObserver(l=>{visible=l.at(-1).isIntersecting;dirty=true}).observe(node);
  // Two rows of capillary loops link feeding arterioles to draining venules.
  const paths=[];
  function vessel(points,type){
    const mesh=scene.mesh("path",type,points.length,[]);
    mesh.hp.set(points.flat());
    paths.push({mesh,type,depth:0});
  }
  for(const z of [-.38,.38]){
    vessel([[-1.46,-.57,z+.12],[1.46,-.57,z+.12]],"feed");
    vessel([[-1.46,-.73,z-.12],[1.46,-.73,z-.12]],"return");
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
      const width=scale*(loop?(state.kind==="rosacea"?.069:.042):out?.105:.084+.067*f);
      ctx.beginPath();
      for(let i=0;i<m.n;i++) ctx.lineTo(p[2*i],p[2*i+1]);
      ctx.strokeStyle=out?"#612f59":"#932137";ctx.lineWidth=width;ctx.stroke();
      ctx.strokeStyle=out?"#ad6687":"#f46458";ctx.lineWidth=width*.59;ctx.stroke();
      if(!loop) continue;
      for(let i=0;i<3;i++){
        const u=(state.phase+i/3+m.hp[0]+3)%1;
        // Interpolate by distance so markers travel smoothly round the bend.
        const t=u<.37?u/.37*2:u<.57?2+(u-.37)*60:14+(u-.57)/.43*2;
        const j=Math.floor(t)*2,v=t%1;
        ctx.beginPath();ctx.arc(p[j]*(1-v)+v*p[j+2],p[j+1]*(1-v)+v*p[j+3],scale*.022,0,Math.PI*2);
        ctx.fillStyle="#ffdf8c";ctx.fill();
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
        for(let j=0;j<320;j++){
          p.fillStyle="#59270d29";p.beginPath();p.arc(324+320*Math.sin(j*21),162+161*Math.cos(11*j),2,0,7);p.fill();
        }
        if(dry) for(let j=0;j<18;j++){
          p.fillStyle="#ffe1c198";p.fillRect(321+95*Math.sin(13*j),158+119*Math.cos(j),20,6);
        }
      }else if(i<4){
        for(let r=0;r<4;r++) for(let a=r%2?-27:0;a<W;a+=54){
          const gap=dry && r===0 && a>W*.3 && a<W*.7?12:2;
          p.fillStyle=["#ffdfae","#faca95","#f5b288","#eba080"][r];
          p.beginPath();p.roundRect(a,19*r,54-gap,r===3?28:17,6);p.fill();
          if(r>1){
            p.fillStyle="#a65c67";p.beginPath();p.ellipse(a+25,20*r+10,9,5,0,0,7);p.fill();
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
    const scale=scene.begin(w,h,centre);
    scene.xform(block.hp,block.cp,s,8,false);
    ctx.clearRect(0,0,w,h);
    if(cam.pitch>=0) vessels(scale);
    if(!state.hidden){
      const angle=cam.yaw*Math.PI/180;
      plane(Math.cos(angle)>0?0:1);plane(Math.sin(angle)>0?2:3);plane(cam.pitch>=0?4:5);
    }
    if(cam.pitch<0) vessels(scale);
    dirty=false;
  }
  function focusPart(key){
    part=key;
    by("Key").textContent=key==="flow"?"Gold dots follow blood from the red arteriole through tiny capillary loops to the purple venule. The loops stay in the dermis, below the epidermis.":"The top row represents the outer barrier. Select Irritated barrier and look for wider gaps between the flattened cells. These gaps illustrate increased permeability.";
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
    if(!guessing) by("Ask").textContent=hot?"Switch heat off. Watch the red vessel narrow and the gold dots slow down. What remains on the cheeks?":k==="base"?"The flush has settled. Keep heat off and choose Rosacea to see an example of persistent redness.":k==="rosacea"?"Fine vessels remain visible even after the heat flush settles. Heat can trigger flushing in some people with rosacea.":"Cooling reduces the flush. The disrupted barrier remains, so skin may still sting.";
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
  R3D.turnable(node,{turn,start:()=>spin(false)});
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
