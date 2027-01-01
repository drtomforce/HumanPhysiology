(()=>{
  const by=id=>document.getElementById("care"+id);
  const TEWL = { healthy: 6, eczema: 16, emollient: 10 };
  const names={healthy:"Intact barrier",eczema:"Eczema",emollient:"Eczema with emollient"};
  const cam={yaw:-22,pitch:25,spin:false};
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  const minutes=by("Minutes"),coverage=by("Coverage"),spf=by("SPF"),condition=by("Condition");
  let mode="barrier",running=!motion.matches,dirty=true;
  const fraction=()=>+coverage.value/100;
  const transmission=()=>1-fraction()+fraction()/Number(spf.value);
  const state={};
  function view(yaw,pitch){
    cam.yaw=yaw;cam.pitch=Math.max(-85,Math.min(85,pitch));dirty=true;
  }
  function stop(){cam.spin=false;by("Spin").setAttribute("aria-pressed",false)}
  function turn(x,y){view(cam.yaw+x,cam.pitch+y)}
  function texture(w,h){
    const c=document.createElement("canvas");
    c.width=w;c.height=h;return c.getContext("2d");
  }
  function bead(ctx,x,y,r){
    ctx.fillStyle="#12658b";ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
    ctx.fillStyle="#75e8fa";ctx.beginPath();ctx.arc(x-r*.2,y-r*.25,r*.58,0,7);ctx.fill();
  }
  // Procedural maps are painted once per experimental state. Under
  // orthographic projection a single affine transform maps each cut face.
  function tissue(ctx,type,top){
    const w=ctx.canvas.width,h=ctx.canvas.height;
    const damaged=type==="eczema", lipids=type==="emollient";
    ctx.fillStyle=damaged?"#995045":lipids?"#ac712d":"#bf813a";
    ctx.fillRect(0,0,w,h);
    const rows=top?4:5,dy=h/rows,dx=108;
    for(let row=0;row<rows;row++){
      const gap=damaged?3:lipids?5:6;
      for(let i=0;i<=Math.ceil(w/dx);i++){
        const x=i*dx-(row%2)*dx/2,y=row*dy;
        if(damaged && (i+row*3)%5===2) continue;
        const ink=ctx.createLinearGradient(0,y,0,y+dy);
        ink.addColorStop(0,"#ffe7c0");ink.addColorStop(.22,top?"#f6c391":"#ffcf99");
        ink.addColorStop(1,top?"#d8946c":"#e9a079");
        ctx.fillStyle=ink;
        ctx.beginPath();ctx.roundRect(x+gap/2,y+gap/2,dx-gap,dy-gap,7);ctx.fill();
        if(type==="more"||type==="less"){
          const n=type==="more"?5:1;
          for(let k=0;k<n;k++) bead(ctx,x+17+k*18,y+dy/2+5*Math.sin(i+3*k+row),5.4);
        }
      }
      if(!damaged){
        ctx.fillStyle="#ffce55";ctx.fillRect(0,row*dy-1,w,2);
      }
    }
    if(type==="filter"){
      const end=w*fraction();
      ctx.fillStyle=top?"rgba(45,133,132,.83)":"#328984";
      ctx.fillRect(0,0,end,top?h:11);
      if(top && end>0){
        ctx.fillStyle="#9fdfd7";
        for(let x=6;x<end;x+=17) for(let y=8;y<h;y+=17) ctx.fillRect(x,y,3,3);
      }
    }
  }
  function patch(letter){
    const node=by(letter),ctx=node.getContext("2d");
    const scene=R3D.scene(cam,p=>p,1e8);
    const front=texture(648,230),side=texture(324,230),roof=texture(648,324);
    const centre={c:[0,.27,0],r:1.55};
    const faces=[[0,1,3,2],[5,4,6,7],[4,0,2,6],[1,5,7,3],[4,5,1,0],[2,3,7,6]];
    const block=scene.mesh("box","corneum",8,faces);
    const marks=scene.mesh("markers","transport",40,[]);
    const x=1.48,z=.74,y=.53;
    block.hp.set([-x,y,z,x,y,z,-x,-y,z,x,-y,z,-x,y,-z,x,y,-z,-x,-y,-z,x,-y,-z]);
    const s=block.sp;
    let visible=false,type="",phase=0,count=0,w,h,cache="";
    function fit(){
      w=node.clientWidth;h=Math.round(Math.min(310,w*.74));
      const dpr=window.__exportDpr || Math.min(2,devicePixelRatio);
      node.style.height=h+"px";node.width=w*dpr;node.height=h*dpr;
      ctx.setTransform(dpr,0,0,dpr,0,0);dirty=true;
    }
    node.__fit=fit;new ResizeObserver(fit).observe(node);fit();
    new IntersectionObserver(l=>{visible=l.at(-1).isIntersecting;dirty=true}).observe(node);
    function set(next){
      type=next;
      const key=type+(type==="filter"?coverage.value:"");
      if(key===cache) return;
      cache=key;tissue(front,type,false);tissue(roof,type,true);tissue(side,type==="filter"?"bare":type,false);
      count=TEWL[type]?TEWL[type]:type==="bare"||type==="filter"?10:0;
      for(let i=0;i<count;i++){
        const u=(i+.5)/count;
        marks.hp[i*6]=marks.hp[i*6+3]=x*(2*u-1);
        marks.hp[i*6+2]=marks.hp[i*6+5]=z*(i%2?.4:-.4);
        marks.hp[i*6+4]=y;
      }
    }
    let floor;
    function plane(index,map,shade){
      const f=faces[index],a=2*f[0],b=2*f[1],d=2*f[3];
      const width=map.canvas.width,height=map.canvas.height;
      ctx.save();
      ctx.transform((s[b]-s[a])/width,(s[b+1]-s[a+1])/width,
        (s[d]-s[a])/height,(s[d+1]-s[a+1])/height,s[a],s[a+1]);
      if(index===5){
        // From below: the undersides of the lowest cells.
        if(!floor){floor=texture(width,height);tissue(floor,"bare",true)}
        ctx.drawImage(floor.canvas,0,0);ctx.fillStyle="#5b141438";ctx.fillRect(0,0,width,height);
      }else ctx.drawImage(map.canvas,0,0);
      if(type==="filter" && (index===2||index===3) && (index===2?fraction()>0:fraction()===1)){
        ctx.fillStyle="#328984";ctx.fillRect(0,0,width,11);
      }
      if(shade){ctx.fillStyle=shade;ctx.fillRect(0,0,width,height)}
      ctx.restore();
    }
    function particles(scale){
      const sun=type==="filter"||type==="bare";
      for(let i=0;i<count;i++){
        const u=(phase+i*.38197)%1;
        marks.hp[i*6+1]=y+.04+.78*(sun?1-u:u);
      }
      scene.xform(marks.hp,marks.cp,marks.sp,count*2,false);
      const m=marks.sp;
      for(let i=0;i<count;i++){
        const j=4*i;
        if(sun){
          const filtered=type==="filter" && (i+.5)/count<fraction();
          ctx.strokeStyle="#8456ac";ctx.lineWidth=Math.max(1.3,scale*.021);
          ctx.beginPath();ctx.moveTo(m[j],m[j+1]);ctx.lineTo(m[j+2],m[j+3]);ctx.stroke();
          if(!filtered){
            ctx.beginPath();ctx.moveTo(m[j+2],m[j+3]);
            ctx.lineTo(m[j+2],m[j+3]+scale*.36*Math.cos(cam.pitch*Math.PI/180));ctx.stroke();
          }
          ctx.fillStyle="#8456ac";ctx.beginPath();ctx.arc(m[j],m[j+1],scale*.032,0,7);ctx.fill();
        }else bead(ctx,m[j],m[j+1],Math.max(2,scale*.044));
      }
    }
    function step(dt){phase=(phase+dt*.54)%1}
    function draw(){
      if(!visible || !w) return;
      centre.r=Math.max(1.42,1.8*h/w);
      const scale=scene.begin(w,h,centre);
      scene.xform(block.hp,block.cp,s,8,false);
      ctx.clearRect(0,0,w,h);
      if(cam.pitch<0) particles(scale);
      else skinLook.ground(ctx,s,2,3,6);
      const angle=cam.yaw*Math.PI/180;
      plane(Math.cos(angle)>0?0:1,front,null);
      plane(Math.sin(angle)>0?2:3,side,"#52221c42");
      plane(cam.pitch>=0?4:5,roof,null);
      if(cam.pitch>=0) particles(scale);
    }
    R3D.turnable(node,{turn,start:stop});
    node.onkeydown=e=>{
      if(!/^Arrow/.test(e.key)) return;
      e.preventDefault();stop();
      turn(e.key==="ArrowLeft"?-8:e.key==="ArrowRight"?8:0,e.key==="ArrowUp"?-8:e.key==="ArrowDown"?8:0);
    };
    return {node,block,draw,step,set,get visible(){return visible},get count(){return count}};
  }
  const left=patch("A"),right=patch("B");
  function card(id,title,main,extra){
    by("Name"+id).textContent=title;
    by("Value"+id).innerHTML="<strong>"+main+"</strong><span>"+extra+"</span>";
  }
  function update(){
    const t=+minutes.value, sun=mode==="sun", binding=mode==="binding";
    for(const b of document.querySelectorAll("[data-care]")) b.setAttribute("aria-pressed",b.dataset.care===mode);
    by("Cover").hidden=by("Filter").hidden=!sun;
    by("Time").hidden=binding;by("Barrier").hidden=sun||binding;
    by("Pause").hidden=binding;by("Dare").hidden=!sun;
    for(const [input,suffix] of [[minutes," min"],[coverage,"%"]]){
      input.nextElementSibling.textContent=input.value+suffix;
      input.setAttribute("aria-valuetext",input.value+suffix);
    }
    state.mode=mode;state.minutes=t;
    if(sun){
      const k=transmission();
      state.a=t;state.b=t*k;
      left.set("bare");right.set("filter");
      card("A","Bare skin","100%","Burning UV let through");
      card("B","SPF "+spf.value+" · "+coverage.value+"% covered",(100*k).toFixed(1)+"%","Average let through");
      by("Guide").textContent="Purple rays show UV arriving. Teal marks the sunscreen film.";
      by("Result").textContent="Over "+t+" minutes at constant UV, the average burning dose equals "+(t*k).toFixed(1)+" minutes on bare skin. Each missed spot still gets the full dose. This cannot tell you how long to stay in the sun.";
      by("Mechanism").textContent="The filters in a sunscreen absorb or scatter UV at the surface. Choose Above and reduce coverage to see why a gap matters. The drawing marks where rays meet the film. Some UV still passes through.";
      by("Evidence").textContent="SPF is measured in a standard test of sunburn. It does not tell you about UVA, the rays that reach deeper. Look for “broad spectrum” on the label. Reapply after swimming, sweating or towelling.";
      by("More").innerHTML="Share let through = (1 − c) + c / SPF, where c is the share of skin covered. With SPF 50 and c = 0.8 that is 0.2 + 0.016, or 21.6%. The gap makes up nearly all of it. SPF also depends on the amount used, and thinner layers protect less (<a href='https://doi.org/10.1111/j.1600-0781.2009.00408.x'>Schalka 2009</a>).";
      by("Math").textContent="The model assumes labelled performance on covered skin at the SPF test thickness of 2 mg/cm². The average fraction transmitted is the uncovered fraction plus the covered fraction divided by SPF. The film stays constant. Real applications can be thinner, uneven or worn away.";
    }else if(binding){
      left.set("less");right.set("more");state.a=state.b=null;
      card("A","Less water binding","Less retained","Inside the cells");
      card("B","More water binding","More retained","Inside the cells");
      by("Guide").textContent="Blue dots represent water held inside the flattened outer cells.";
      by("Result").textContent="Compare the blue dots inside the cells with the gold layers of fat between them. The fat stays the same here.";
      by("Mechanism").textContent="A protein in the outer skin breaks down into small molecules that hold water inside the flat outer cells. This is the skin’s own moisturiser. It helps the outer layer stay supple.";
      by("Evidence").textContent="This is how skin itself works. The picture does not show how well a product works or how much water an ingredient adds.";
      by("More").innerHTML="The protein is filaggrin. Its breakdown supplies amino acids for the natural moisturising factor inside the corneocytes. About 9% of people of European origin carry one of two variants that switch the gene off, and these strongly raise the risk of eczema (<a href='https://doi.org/10.1038/ng1767'>Palmer 2006</a>).";
      by("Math").textContent="This view holds the lipid barrier constant. Dot counts have no numerical scale. Water content and the rate at which water escapes are different measurements.";
    }else{
      const b=condition.value;
      left.set("eczema");right.set(b);
      state.a=TEWL.eczema*t/60;state.b=TEWL[b]*t/60;
      card("A","Eczema without emollient",TEWL.eczema+" g/m²/h",state.a.toFixed(1)+" g/m² lost");
      card("B",names[b],TEWL[b]+" g/m²/h",state.b.toFixed(1)+" g/m² lost");
      by("Guide").textContent="Blue dots show escaping water. Gold seams show the fats between cells.";
      by("Result").textContent="Over "+t+" minutes, the "+(b==="healthy"?"intact barrier":"emollient example")+" loses "+(state.a-state.b).toFixed(1)+" g/m² less water than the untreated eczema example. Both rates are held constant.";
      by("Mechanism").textContent="Layers of fat seal the spaces between the outer cells. Eczema can damage this seal. A plain moisturiser, called an emollient, can help restore it, so less water escapes.";
      by("Evidence").textContent="The rates come from this site’s model of forearm skin. They cannot predict what a particular cream does. A large review in 2022 found that using emollients on healthy babies probably does not prevent eczema. Two later trials found fewer cases, so the question is still open.";
      by("More").innerHTML="The seal is made of sheets of ceramides, cholesterol and free fatty acids. The type matters too. In a computer simulation, membranes with ceramide NP let through almost half as much water as those with ceramide NS, which is associated with an impaired barrier (<a href='https://doi.org/10.1021/acs.molpharmaceut.5c00580'>Reuter 2025</a>). Water loss = rate × time, so 16 g/m²/h for 90 minutes is 24 g/m².";
      by("Math").textContent="Transepidermal water loss is measured in grams per square metre per hour. Multiply the rate by elapsed hours. This excludes sweat. The clock starts with each barrier already in the state shown and does not model treatment onset.";
    }
    dirty=true;
  }
  function focusPart(id){mode=id;update()}
  for(const b of document.querySelectorAll("[data-care]")) b.onclick=()=>focusPart(b.dataset.care);
  for(const el of [minutes,coverage,spf,condition]) el.oninput=update;
  // Guess which protection leaks more, then see each one on patch B.
  let guess;
  for(const b of document.querySelectorAll("[data-dare]")) b.onclick=()=>{
    const first=!guess;
    guess=guess||b.dataset.dare;
    spf.value=b.dataset.dare;coverage.value=spf.value==="50"?80:100;
    update();
    const leak=(factor,part)=>(100*(1-part+part/factor)).toFixed(1)+"%";
    by("Ask").innerHTML="<b>"+(guess==="50"?"Yes, the missed fifth.":"Surprisingly, SPF 50 with a gap.")+"</b> It lets through "+leak(50,.8)+" on average, and SPF 15 everywhere lets through "+leak(15,1)+". Here the gap matters more than the number on the bottle. "+(first?"Press the other one to compare.":"");
    for(const other of document.querySelectorAll("[data-dare]")) other.setAttribute("aria-pressed",other===b);
    if(first&&cam.pitch<60) view(-22,55);
  };
  function play(){by("Pause").textContent=running?"Pause":"Play"}
  by("Pause").onclick=()=>{running=!running;play()};
  function respect(){by("Spin").disabled=motion.matches;if(motion.matches){stop();running=false}play()}
  motion.addEventListener("change",respect);respect();
  by("Spin").onclick=()=>{cam.spin=!cam.spin;by("Spin").setAttribute("aria-pressed",cam.spin)};
  by("Angle").onclick=()=>{stop();view(-22,25)};
  by("Front").onclick=()=>{stop();view(0,0)};
  by("Above").onclick=()=>{stop();view(0,80)};
  by("Reset").onclick=()=>{
    guess=null;by("Ask").innerHTML="<b>Guess first.</b> Which lets more burning UV through, on average?";
    for(const b of document.querySelectorAll("[data-dare]")) b.removeAttribute("aria-pressed");
    minutes.value=60;coverage.value=100;spf.value=30;condition.value="emollient";
    running=!motion.matches;play();by("Angle").click();update();
  };
  function step(dt,real){if(cam.spin) turn(18*real,0);if(running){left.step(dt);right.step(dt)}}
  function draw(){left.draw();right.draw();dirty=false}
  let last=0;
  function frame(now){
    requestAnimationFrame(frame);
    const dt=Math.min(.1,(now-last)/1000);
    if(!dirty && dt<.032) return;
    last=now;
    if(document.hidden||!(left.visible||right.visible)) return;
    step(dt,dt);
    if(dirty||running && mode!=="binding") draw();
  }
  update();requestAnimationFrame(frame);
  window.careModel={left,right,cam,step,draw,focusPart,state};
})();
