(()=>{
  const by=id=>document.getElementById("el"+id);
  const cam={yaw:-18,pitch:19,spin:false},motion=matchMedia("(prefers-reduced-motion: reduce)");
  const state={mode:"age",load:4,t:0,playing:false};
  let held=null;
  const {sin,cos,exp,PI}=Math,rad=PI/180,N=innerWidth<640?48:80;
  const cases={
    firm:["Greater resistance","Less resistance","Apply the same pull. Compare the height of the folds before release.","The same pull produces a smaller fold here.","This sample lifts further. Both recover the same fraction of their lift at each step.","The two samples differ in resistance. Their recovery rates match."],
    age:["Younger adult","Older adult","Start at the same height and release. Which fold stays raised longer?","More continuous collagen bundles are shown in this sample.","Fewer collagen bundles and slower recoil illustrate one possible pattern of ageing.","The older sample settles more slowly in this example. Age alone cannot predict how firm skin will feel."],
    uv:["Less lifetime UV","More lifetime UV","Compare two samples of the same age at equal lift. Look for changes in the fibre network.","The teal elastic fibres form a more regular network.","Chronic sun exposure can fragment collagen and leave tangled elastic material.","Abnormal elastic material can accumulate in sun-damaged skin. More visible material does not imply better recoil."]
  };
  let dirty=true;
  // Fast and slow components model a relative recovery, with exact endpoints.
  function decay(k,t){return (exp(-k*t)-exp(-k))/(1-exp(-k))}
  function lift(b,t){
    const peak=.23+.19*state.load;
    const slow=b&&state.mode!=="firm";
    const scale=state.mode==="firm"?(b?1:.64):1;
    const tail=slow?(state.mode==="age"?.52:.64):.23;
    return peak*scale*((1-tail)*decay(slow?8:16,t)+tail*decay(slow?2:4,t));
  }
  const ridge=new Float32Array(N+1),pull=new Float32Array(N+1);
  for(let i=0;i<=N;i++){
    const x=3.2*i/N-1.6;
    ridge[i]=exp(-3.9*x*x)*(1-x*x/2.56);
    pull[i]=.38*x*exp(-1.6*x*x)*(1-x*x/2.56);
  }
  const shades=Array.from({length:65},(_,i)=>'rgb('+(177+i)+','+(103+i)+','+(73+i)+')');
  // The end of the strip, where the fibres are cut across.
  const end=document.createElement("canvas");end.width=240;end.height=160;
  {
    const p=end.getContext("2d");
    p.fillStyle="#d98a70";p.fillRect(0,0,240,160);
    for(let r=0;r<5;r++) for(let x=r%2?9:22;x<240;x+=27){
      const y=42+25*r+4*sin(x);
      skinLook.ball(p,x,y,8,"#ffc9b0","#cf6a58","#a0453d");
      if((x+r)%4===1) skinLook.ball(p,x+13,y+9,3,"#5fb0a4","#206860","#123f3a");
    }
    p.fillStyle="#ffda99";p.fillRect(0,0,240,20);
    p.strokeStyle="#bc644c";p.lineWidth=5;p.beginPath();
    for(let x=0;x<=240;x+=4) p.lineTo(x,23+3*sin(x/7));
    p.stroke();skinLook.depth(p,240,160);p.fillStyle="#52221c30";p.fillRect(0,0,240,160);
  }
  function patch(node,b){
    const ctx=node.getContext("2d"),scene=R3D.scene(cam,p=>p,1e8);
    const centre={c:[0,.16,0],r:1.55};
    const faces=[];
    for(let i=0;i<N;i++){
      const k=i*4;
      faces.push([k,k+4,k+5,k+1],[k+2,k+3,k+7,k+6],[k,k+2,k+6,k+4],[k+1,k+5,k+7,k+3]);
    }
    faces.push([0,1,3,2],[4*N,4*N+2,4*N+3,4*N+1]);
    const mesh=scene.mesh("fold","dermis",4*(N+1),faces);
    const s=mesh.sp,p=mesh.hp;
    let visible=false,w,h;
    function fit(){
      w=node.clientWidth;h=Math.round(Math.min(w*.8,345));
      const dpr=window.__exportDpr||Math.min(2,devicePixelRatio);
      node.style.height=h+"px";node.width=w*dpr;node.height=h*dpr;
      ctx.setTransform(dpr,0,0,dpr,0,0);dirty=true;
    }
    node.__fit=fit;new ResizeObserver(fit).observe(node);fit();
    new IntersectionObserver(l=>{visible=l.at(-1).isIntersecting;dirty=true}).observe(node);
    function shape(amount){
      for(let i=0;i<=N;i++){
        const x=3.2*i/N-1.6-pull[i]*amount,y=ridge[i]*amount;
        for(let j=0;j<4;j++){
          const k=12*i+j*3;
          p[k]=x;p[k+1]=j<2?.13+y:-.85+.72*y;p[k+2]=j%2?-.74:.74;
        }
      }
    }
    function quad(i,j,k,l,colour){
      ctx.beginPath();ctx.moveTo(s[i],s[i+1]);ctx.lineTo(s[j],s[j+1]);
      ctx.lineTo(s[k],s[k+1]);ctx.lineTo(s[l],s[l+1]);ctx.closePath();
      ctx.fillStyle=ctx.strokeStyle=colour;ctx.fill();ctx.stroke();
    }
    // Interpolate every fibre between the same upper and lower boundaries.
    function line(off,depth,amp,freq,phase,colour,width,broken,amount){
      ctx.beginPath();ctx.strokeStyle=colour;ctx.lineWidth=width;
      for(let i=0;i<=N;i++){
        const a=i*8+off,u=i/N;
        const q=depth+amp*sin(freq*u+phase)*(1-.68*ridge[i]*amount);
        const x=s[a]+(s[a+4]-s[a])*q,y=s[a+1]+(s[a+5]-s[a+1])*q;
        if(!i || (broken&&sin(32*u+phase)>.68)) ctx.moveTo(x,y);
        else ctx.lineTo(x,y);
      }
      ctx.stroke();
    }
    function section(off,amount,scale){
      const uv=b&&state.mode==="uv",age=b&&state.mode==="age";
      ctx.beginPath();
      for(let i=0;i<=N;i++) ctx.lineTo(s[8*i+off],s[8*i+off+1]);
      for(let i=N;i>=0;i--) ctx.lineTo(s[8*i+off+4],s[8*i+off+5]);
      ctx.closePath();
      const body=ctx.createLinearGradient(0,s[8*(N/2)+off+1],0,Math.max(s[off+5],s[8*N+off+5]));
      body.addColorStop(0,"#f6b592");body.addColorStop(1,"#d9826b");
      ctx.fillStyle=body;ctx.fill();
      ctx.save();ctx.clip();
      ctx.lineCap="round";
      line(off,.065,0,0,0,"#ffda99",scale*.17,false,amount);
      line(off,.155,.019,88,0,"#bc644c",scale*.036,false,amount);
      const n=age?4:6;
      for(let r=0;r<n;r++){
        const depth=.26+.62*r/(n-1);
        line(off,depth,.044,43,r*2,"#b64f45",scale*.057,uv,amount);
        line(off,depth-.008,.044,43,r*2,"#ffb398",scale*.022,uv,amount);
      }
      for(let r=0;r<3;r++) line(off,.34+.23*r,uv?.117:.062,uv?95:27,3*r,"#206860",scale*(uv?.027:.021),false,amount);
      ctx.restore();
    }
    // The crest of the fold, where a finger can take hold.
    function crest(){
      const k=4*N;
      return [(s[k]+s[k+2])/2,(s[k+1]+s[k+3])/2];
    }
    const upright=()=>Math.abs(cam.pitch)<55;
    // Gloved fingertips pinch the fold and open when it is let go.
    function finger(side,scale){
      if(!upright()||state.t>.12) return;
      // Seen from the end of the fold, one finger is behind the other.
      const face=cos(cam.yaw*rad),[x,y]=crest(),tx=x+scale*side*face*(.25+4*state.t),ty=y+scale*(.1-3*state.t);
      // Out along the finger, and across it.
      const lean=.42*side*face,size=Math.hypot(lean,.91),ux=lean/size,uy=-.91/size,at=(d,e)=>[tx+scale*(ux*d-uy*side*e),ty+scale*(uy*d+ux*side*e)];
      ctx.lineCap="round";
      const round=ctx.createLinearGradient(...at(.5,-.24),...at(.5,.24));
      round.addColorStop(0,"#2b7a73");round.addColorStop(.65,"#4db3a8");round.addColorStop(1,"#318a82");
      for(const [c,width] of [["#23645f",.5],[round,.46]]){
        ctx.strokeStyle=c;ctx.lineWidth=width*scale;ctx.beginPath();
        ctx.moveTo(tx,ty);ctx.lineTo(...at(4,0));ctx.stroke();
      }
      ctx.strokeStyle="#8fd3ca";ctx.lineWidth=.08*scale;ctx.beginPath();
      ctx.moveTo(...at(.05,.1));ctx.lineTo(...at(.42,.1));ctx.stroke();
      ctx.strokeStyle="#2c7d76";ctx.lineWidth=.03*scale;
      for(const d of [.58,.66]){
        ctx.beginPath();ctx.moveTo(...at(d,-.19));ctx.quadraticCurveTo(...at(d-.06,0),...at(d,.19));ctx.stroke();
      }
    }
    function handle(){
      if(!upright()||held||state.t>0&&state.t<1) return;
      const [x,y]=crest();
      ctx.beginPath();ctx.arc(x,y,Math.min(13,.17*size),0,2*PI);ctx.fillStyle="#fffdf8ee";ctx.fill();
      ctx.strokeStyle="#1f6d66";ctx.lineWidth=2;ctx.stroke();
      ctx.beginPath();
      for(const d of [-1,1]){const u=Math.min(4,.05*size);ctx.moveTo(x-u,y+u*d);ctx.lineTo(x,y+2*u*d);ctx.lineTo(x+u,y+u*d)}
      ctx.stroke();
    }
    function grabs(e){
      const box=node.getBoundingClientRect(),[x,y]=crest();
      return upright()&&Math.hypot(e.clientX-box.left-x,e.clientY-box.top-y)<34;
    }
    // Registered before the turning gesture, which it stops when the skin is held.
    node.addEventListener("pointerdown",e=>{
      if(held||!e.isPrimary||e.button>0||!grabs(e)) return;
      e.stopImmediatePropagation();stop();
      const part=state.mode==="firm"&&!b?.64:1;
      held={id:e.pointerId,y:e.clientY,from:lift(b,state.t)/part,part,unit:size*cos(cam.pitch*rad)};
      try{node.setPointerCapture(e.pointerId)}catch(_){}
      tug(e);
    });
    function tug(e){
      const peak=held.from+(held.y-e.clientY)/held.unit/held.part;
      state.load=(Math.max(.02,Math.min(1.2,peak))-.23)/.19;
      state.t=0;play(false);curves();dirty=true;
    }
    node.addEventListener("pointermove",e=>{
      if(held?.id===e.pointerId) tug(e);
      else if(!held) node.style.cursor=grabs(e)?"ns-resize":"";
    });
    for(const type of ["pointerup","pointercancel","lostpointercapture"]) node.addEventListener(type,e=>{
      if(held?.id!==e.pointerId) return;
      held=null;release();
    });
    let size=100;
    function draw(){
      if(!visible||!w) return;
      const amount=lift(b,state.t),yaw=cam.yaw*rad,pitch=cam.pitch*rad;
      shape(amount);
      centre.r=Math.max(1.48,1.82*h/w,(1.6*Math.abs(sin(yaw))+.74*Math.abs(cos(yaw)))*Math.abs(sin(pitch))+1.16*cos(pitch));
      const scale=size=scene.begin(w,h,centre);
      scene.xform(p,mesh.cp,s,mesh.n,false);
      ctx.clearRect(0,0,w,h);ctx.lineJoin="round";ctx.lineWidth=.85;
      const far=sin(yaw)>0?1:-1;
      if(cam.pitch>0) skinLook.ground(ctx,s,2,4*N+2,3);
      finger(far,scale);ctx.lineJoin="round";ctx.lineWidth=.85;
      const side=sin(yaw)>0?0:8*N;
      const off=cos(yaw)>=0?0:2;
      for(let j=0;j<N;j++){
        const i=side===0?N-1-j:j,a=i*8+(cam.pitch<0?4:0);
        const slope=(p[12*i+13]-p[12*i+1])/(p[12*i+12]-p[12*i]);
        const shade=Math.round(32+31*slope/Math.sqrt(1+slope*slope));
        quad(a,a+2,a+10,a+8,cam.pitch<0?"#ba6450":shades[shade]);
        // Creases of the skin, stretched along with the strip.
        const u=648/N,o=i*u;
        ctx.save();ctx.transform((s[a+8]-s[a])/u,(s[a+9]-s[a+1])/u,(s[a]-s[a+2])/324,(s[a+1]-s[a+3])/324,s[a+2],s[a+3]);
        ctx.drawImage(cam.pitch<0?skinLook.under("fibres"):skinLook.relief(),o,0,u,324,0,0,u,324);ctx.restore();
      }
      ctx.save();
      ctx.transform((s[side+2]-s[side])/240,(s[side+3]-s[side+1])/240,(s[side+4]-s[side])/160,(s[side+5]-s[side+1])/160,s[side],s[side+1]);
      ctx.drawImage(end,0,0);ctx.restore();
      section(off,amount,scale);
      finger(-far,scale);handle();
    }
    R3D.turnable(node,{turn,start:stop});
    node.onkeydown=e=>{
      if(!/^Arrow/.test(e.key)) return;
      e.preventDefault();turn(e.key==="ArrowLeft"?-8:e.key==="ArrowRight"?8:0,e.key==="ArrowUp"?8:e.key==="ArrowDown"?-8:0);
    };
    return {node,mesh,draw,get visible(){return visible}};
  }
  const left=patch(by("A"),false),right=patch(by("B"),true);
  function stop(){cam.spin=false;by("Spin").setAttribute("aria-pressed",false)}
  function view(y,p){stop();cam.yaw=y;cam.pitch=Math.max(-85,Math.min(85,p));dirty=true}
  function turn(dx,dy){view(cam.yaw+dx,cam.pitch+dy)}
  function focusPart(key){
    if(key==="top") view(0,82);
    else if(key==="front") view(0,0);
    else view(-18,19);
  }
  function play(on){
    state.playing=on;
    by("Play").textContent=on?"Pause":state.t===1?"Replay":state.t===0?"Release":"Resume";
  }
  function respect(){stop();play(false);by("Spin").disabled=motion.matches}
  motion.addEventListener("change",respect);respect();
  by("Spin").onclick=()=>{cam.spin=!cam.spin;by("Spin").setAttribute("aria-pressed",cam.spin)};
  for(const button of document.querySelectorAll("[data-ev]")) button.onclick=()=>focusPart(button.dataset.ev);
  const cursor=by("Cursor"),dotA=by("DotA"),dotB=by("DotB"),time=by("Time");
  function marker(){
    const x=5+390*state.t;
    cursor.setAttribute("x1",x);cursor.setAttribute("x2",x);
    dotA.setAttribute("cx",x);dotA.setAttribute("cy",67-51*lift(false,state.t));
    dotB.setAttribute("cx",x);dotB.setAttribute("cy",67-51*lift(true,state.t));
    time.value=Math.round(state.t*100);
  }
  // Two unnamed samples in a random order. The older one is always patch B.
  const pair=document.querySelector("#elasticLab .pair"), sections=[...pair.children], guesses=document.querySelectorAll("[data-guess]");
  let puzzle=null;
  function say(bold,text){by("Ask").innerHTML="<b>"+bold+"</b> "+text}
  function settle(){
    puzzle=null;pair.append(...sections);
    pair.classList.remove("unnamed");by("Graph").style.visibility="";
    for(const b of guesses) b.hidden=true;
    by("Again").hidden=true;by("Start").hidden=false;by("Start").textContent="Mix them up";
    say("Which is older?","Can you tell two unnamed samples apart by how they settle?");
  }
  function names(){
    const {swap,open}=puzzle, info=cases.age;
    by("TitleA").textContent="Sample "+(swap?2:1)+(open?" · "+info[0]:"");
    by("TitleB").textContent="Sample "+(swap?1:2)+(open?" · "+info[1]:"");
    if(open) return;
    by("Task").textContent="Both start at the same height.";
    by("DescA").textContent=by("DescB").textContent=by("Read").textContent="";
  }
  function release(){state.t=0;play(true);dirty=true}
  by("Again").onclick=release;
  by("Start").onclick=()=>{
    settle();
    puzzle={swap:Math.random()<.5,open:false};
    if(puzzle.swap) pair.append(sections[0]);
    pair.classList.add("unnamed");by("Graph").style.visibility="hidden";
    state.mode="age";state.load=4;focusPart("angle");pinch();
    for(const b of guesses) b.hidden=false;
    by("Again").hidden=false;by("Start").hidden=true;
    say("Which is the older adult?","Watch the folds settle. Turn them to compare the fibres.");
    release();
  };
  for(const b of guesses) b.onclick=()=>{
    const older=puzzle.swap?0:1;
    puzzle.open=true;pair.classList.remove("unnamed");by("Graph").style.visibility="";
    pinch();
    // Stop part-way, where the difference shows.
    state.t=.3;marker();
    for(const g of guesses) g.hidden=true;
    by("Again").hidden=true;by("Start").hidden=false;by("Start").textContent="Mix them again";
    say(+b.dataset.guess===older?"Yes.":"Look again.","Sample "+(older+1)+" is the older adult. It settles more slowly and has fewer collagen bundles. Real skin also varies with the body site and its thickness, so a pinch cannot tell someone’s age.");
  };
  function pinch(){
    state.t=0;play(false);dirty=true;
    const info=cases[state.mode];
    for(const button of document.querySelectorAll("[data-elastic]")) button.setAttribute("aria-pressed",button.dataset.elastic===state.mode);
    by("TitleA").textContent="A · "+info[0];by("TitleB").textContent="B · "+info[1];
    by("Task").textContent=info[2];by("DescA").textContent=info[3];by("DescB").textContent=info[4];
    by("Read").textContent=info[5]+" Drag the recovery slider to inspect any moment.";
    by("LoadText").textContent=state.mode==="firm"?"Pull on both samples":"Pinch height on both samples";
    curves();
    if(puzzle) names();
  }
  function curves(){
    by("Load").value=state.load;
    for(const id of ["A","B"]){
      let d="";
      for(let j=0;j<=100;j++) d+=(j?"L":"M")+(5+3.9*j)+" "+(67-51*lift(id==="B",j/100));
      by("Trace"+id).setAttribute("d",d);
    }
    marker();
  }
  for(const b of document.querySelectorAll("[data-elastic]")) b.onclick=()=>{settle();state.mode=b.dataset.elastic;pinch()};
  by("Load").oninput=()=>{state.load=+by("Load").value;pinch()};
  by("Lift").onclick=()=>{state.load=+by("Load").value;pinch()};
  by("Play").onclick=()=>{if(state.t===1) state.t=0;play(!state.playing);dirty=true};
  time.oninput=()=>{state.t=+time.value/100;play(false);dirty=true};
  settle();
  by("Reset").onclick=()=>{settle();state.mode="age";state.load=4;focusPart("angle");pinch()};
  function step(dt,real){
    if(cam.spin){cam.yaw+=18*real;dirty=true}
    if(state.playing){state.t=Math.min(1,state.t+dt/4);if(state.t===1) play(false);dirty=true}
  }
  function draw(){left.draw();right.draw();marker();dirty=false}
  let last=0;
  function frame(now){
    requestAnimationFrame(frame);
    const dt=Math.min(.1,(now-last)/1000);
    if(!dirty&&dt<.032) return;
    last=now;
    if(document.hidden||!(left.visible||right.visible)) return;
    step(dt,dt);if(dirty) draw();
  }
  pinch();requestAnimationFrame(frame);
  window.elasticityModel={left,right,cam,state,step,draw,focusPart,lift};
})();
