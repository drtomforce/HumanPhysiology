(()=>{
  const by=id=>document.getElementById("g"+id);
  const cam={yaw:-14,pitch:52,spin:false},motion=matchMedia("(prefers-reduced-motion: reduce)");
  const state={a:{water:2,oil:0},b:{water:2,oil:4},angle:52};
  const {sin,cos,exp,PI}=Math,rad=PI/180;
  const count=innerWidth<640?32:48,W=count*5,H=W*.6;
  const fine=new Float32Array(W*H),pores=new Float32Array(W*H);
  let seed=617,dirty=true;
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  // The same relief field is used on both sides, including follicle positions.
  for(let j=0,k=0;j<H;j++) for(let i=0;i<W;i++,k++){
    const u=i/W,v=j/H;
    const a=sin(38*u+18*v+1.3*sin(16*v+9*u)+.34*sin(36*v));
    const b=sin(26*u-21*v+sin(18*u)+.35*sin(41*u));
    fine[k]=-.68*exp(-16*a*a)-.55*exp(-23*b*b)+.16*(rand()-.5)+.1*sin(103*u+16*v);
  }
  for(let n=0;n<75;n++){
    const x=rand()*W,y=rand()*H;
    for(let i=Math.max(0,Math.floor(x)-4);i<Math.min(W,x+4);i++)
      for(let j=Math.max(0,Math.floor(y)-4);j<Math.min(H,y+4);j++)
        pores[j*W+i]-=exp(-((i-x)**2+(j-y)**2)/2.1);
  }
  function buffer(width,height){
    const c=document.createElement("canvas");c.width=width;c.height=height;
    return c.getContext("2d");
  }
  const edge=buffer(768,200);
  edge.fillStyle="#cb785a";edge.fillRect(0,0,768,200);
  for(let r=0;r<6;r++){
    const y=[0,43,59,80,110,147][r];
    for(let i=r%2?-30:0;i<768;i+=60){
      edge.fillStyle=["#ffdda5","#f3bd82","#ffd3a1","#efad83","#ef9c7d","#d78268"][r];
      edge.beginPath();edge.roundRect(i,y,58,[41,14,19,28,35,51][r],6);edge.fill();
      if(r>=3){
        edge.fillStyle="#974e55";edge.beginPath();edge.ellipse(i+30,y+10+r,10,5,0,0,7);edge.fill();
      }
    }
  }
  function patch(node,settings){
    const ctx=node.getContext("2d"),scene=R3D.scene(cam,p=>p,1e8);
    const centre={c:[0,0,0],r:1.55};
    const faces=Array.from({length:count},(_,i)=>[2*i,2*i+2,2*i+3,2*i+1]);
    const mesh=scene.mesh("roof","corneum",2*(count+1),faces);
    const base=scene.mesh("base","epidermis",4,[[0,1,2,3]]);
    base.hp.set([-1.6,-.38,1,1.6,-.38,1,1.6,-.38,-1,-1.6,-.38,-1]);
    const skin=buffer(W,H),image=skin.createImageData(W,H),pixels=image.data;
    const normals=new Float32Array(W*H*3);
    let water=-1,visible=false,w,h;
    function fit(){
      w=node.clientWidth;h=Math.round(Math.min(w*.82,350));
      const dpr=window.__exportDpr||Math.min(2,devicePixelRatio);
      node.style.height=h+"px";node.width=w*dpr;node.height=h*dpr;
      ctx.setTransform(dpr,0,0,dpr,0,0);dirty=true;
    }
    node.__fit=fit;new ResizeObserver(fit).observe(node);fit();
    new IntersectionObserver(l=>{visible=l.at(-1).isIntersecting;dirty=true}).observe(node);
    function build(){
      water=settings.water;
      const relief=.68-.135*water;
      for(let i=0;i<=count;i++){
        const u=i/count,x=3.2*u-1.6;
        const y=.38-.062*x*x+relief*(.039*sin(61*u)+.024*cos(87*u));
        mesh.hp.set([x,y,1,x,y,-1],i*6);
      }
      for(let j=0,k=0;j<H;j++) for(let i=0;i<W;i++,k++){
        const a=i?k-1:k,b=i<W-1?k+1:k,c=j?k-W:k,d=j<H-1?k+W:k;
        const x=.4*(i/W-.5)+relief*(fine[a]-fine[b])+.42*(pores[a]-pores[b]);
        const z=relief*(fine[c]-fine[d])+.42*(pores[c]-pores[d]);
        const scale=1/Math.sqrt(x*x+1+z*z);
        normals[k*3]=x*scale;normals[k*3+1]=scale;normals[k*3+2]=z*scale;
      }
    }
    // Diffuse plus a view-dependent Blinn–Phong highlight. Both patches
    // see the same directional lamp in model coordinates.
    function shade(){
      const yaw=cam.yaw*rad,pitch=cam.pitch*rad,angle=state.angle*rad;
      const lx=-sin(.24)*cos(angle),ly=sin(angle),lz=-cos(.24)*cos(angle);
      let hx=lx-sin(yaw)*cos(pitch),hy=ly+sin(pitch),hz=lz+cos(yaw)*cos(pitch);
      const inv=1/Math.max(.00001,Math.hypot(hx,hy,hz));
      hx*=inv;hy*=inv;hz*=inv;
      const shine=.055+.19*settings.oil;
      for(let k=0,i=0;k<fine.length;k++,i+=3){
        const x=normals[i],y=normals[i+1],z=normals[i+2];
        const diff=Math.max(0,x*lx+y*ly+z*lz);
        let spec=Math.max(0,x*hx+y*hy+z*hz);
        spec*=spec;spec*=spec;spec*=spec;spec*=spec;spec*=spec;spec*=spec;
        const gloss=spec*shine*diff;
        const value=.49+.54*diff+.085*pores[k]+.035*fine[k];
        pixels[4*k]=211*value+82*gloss;pixels[4*k+1]=136*value+142*gloss;
        pixels[4*k+2]=99*value+169*gloss;pixels[4*k+3]=255;
      }
      skin.putImageData(image,0,0);
    }
    function draw(){
      if(!visible||!w) return;
      if(water!==settings.water) build();
      if(cam.pitch>0) shade();
      const pitch=cam.pitch*rad,rotation=cam.yaw*rad;
      const extent=1.6*Math.abs(sin(rotation))+Math.abs(cos(rotation));
      centre.r=Math.max(1.47,1.91*h/w,extent*Math.abs(sin(pitch))+.43*cos(pitch));
      const scale=scene.begin(w,h,centre);
      scene.xform(mesh.hp,mesh.cp,mesh.sp,mesh.n,false);
      scene.xform(base.hp,base.cp,base.sp,4,false);
      ctx.clearRect(0,0,w,h);
      const s=mesh.sp,b=base.sp,yaw=cam.yaw*rad;
      const offset=cos(yaw)>=0?0:2,lo=offset?6:0,hi=offset?4:2;
      const height=.825*scale*cos(cam.pitch*rad);
      ctx.save();ctx.beginPath();ctx.moveTo(b[lo],b[lo+1]);
      for(let j=0;j<=count;j++) ctx.lineTo(s[4*j+offset],s[4*j+offset+1]);
      ctx.lineTo(b[hi],b[hi+1]);ctx.closePath();ctx.clip();
      ctx.transform((b[hi]-b[lo])/768,(b[hi+1]-b[lo+1])/768,0,height/200,b[lo],b[lo+1]-height);
      ctx.drawImage(edge.canvas,0,0);ctx.restore();
      const end=sin(yaw)<0?count*4:0,l=end?2:0;
      ctx.save();ctx.transform((s[end+2]-s[end])/768,(s[end+3]-s[end+1])/768,
        (b[l]-s[end])/200,(b[l+1]-s[end+1])/200,s[end],s[end+1]);
      ctx.drawImage(edge.canvas,0,0);ctx.fillStyle="#5c240e33";ctx.fillRect(0,0,768,200);ctx.restore();
      if(cam.pitch<0){
        ctx.fillStyle="#aa6151";ctx.beginPath();
        for(let i=0;i<8;i+=2) ctx.lineTo(b[i],b[i+1]);
        ctx.fill();
      }else if(cam.pitch>0){
        for(let j=0;j<count;j++){
          const i=sin(yaw)>0?count-1-j:j,p=4*i;
          ctx.save();ctx.transform((s[p+6]-s[p+2])/5,(s[p+7]-s[p+3])/5,
            (s[p]-s[p+2])/H,(s[p+1]-s[p+3])/H,s[p+2],s[p+3]);
          ctx.drawImage(skin.canvas,i*5,0,5,H,0,0,5.75,H);ctx.restore();
        }
      }
    }
    R3D.turnable(node,{turn,start:stop});
    node.onkeydown=e=>{
      if(!/^Arrow/.test(e.key)) return;
      e.preventDefault();turn(e.key==="ArrowLeft"?-8:e.key==="ArrowRight"?8:0,e.key==="ArrowUp"?8:e.key==="ArrowDown"?-8:0);
    };
    return {node,mesh,draw,get visible(){return visible}};
  }
  const left=patch(by("A"),state.a),right=patch(by("B"),state.b);
  function stop(){cam.spin=false;by("Spin").setAttribute("aria-pressed",false)}
  function view(y,p){stop();cam.yaw=y;cam.pitch=Math.max(-85,Math.min(85,p));dirty=true}
  function turn(dx,dy){view(cam.yaw+dx,cam.pitch+dy)}
  function focusPart(key){
    if(key==="top") view(0,85);
    else if(key==="edge") view(0,0);
    else view(-14,52);
  }
  function respect(){stop();by("Spin").disabled=motion.matches}
  motion.addEventListener("change",respect);respect();
  by("Spin").onclick=()=>{cam.spin=!cam.spin;by("Spin").setAttribute("aria-pressed",cam.spin)};
  for(const b of document.querySelectorAll("[data-gview]")) b.onclick=()=>focusPart(b.dataset.gview);
  let tries=null;
  const levels=["Very low","Low","Medium","High","Very high"];
  function describe(s){return levels[s.water]+" water · "+levels[s.oil].toLowerCase()+" oil"}
  function update(){
    const {a,b,angle}=state;
    by("DescA").textContent=tries===null?describe(a):"A mystery";by("DescB").textContent=describe(b);
    by("Angle").textContent=angle+"°";
    by("Light").value=angle;by("Light").setAttribute("aria-valuetext",angle+" degrees");
    for(const key of ["Water","Oil"]){
      const value=b[key.toLowerCase()];by(key).value=value;by(key).setAttribute("aria-valuetext",levels[value]);
    }
    const oil=a.oil!==b.oil,water=a.water!==b.water;
    let note="The patches match. Change just one slider on B to isolate its effect.";
    if(oil&&water) note="Both water and oil differ. Fine ridges can still catch a sharp reflection when oil sits on a dry surface.";
    else if(oil) note="Water and texture match. The oilier patch can show a stronger highlight. Turn both patches to see that reflection shift.";
    else if(water) note="Oil is the same on both sides. The drier patch has more pronounced fine ridges. Choose Profile to see their outline.";
    if(tries!==null) note="Oil changes the bright highlight. Water changes the fine ridges, which show best in low light.";
    by("Note").textContent=note+(angle<30?" Grazing light brings out differences between slopes.":"");
    dirty=true;
  }
  // Match a hidden mixture by eye. tries is null when no match is under way.
  function say(bold,text){by("Ask").innerHTML="<b>"+bold+"</b> "+text}
  function matching(on){
    tries=on?0:null;
    by("Check").hidden=!on;by("Copy").disabled=on;
    by("Play").textContent=on?"New patch":"Another patch";
  }
  by("Play").onclick=()=>{
    const {a,b}=state, pick=()=>Math.floor(Math.random()*5);
    do{a.water=pick();a.oil=pick()}while(a.water===2||a.oil===2);
    b.water=b.oil=2;state.angle=52;
    matching(true);focusPart("angle");update();
    say("Make B look like A.","Set the water and oil below, and move the lamp to see more. Then check.");
  };
  by("Check").onclick=()=>{
    const {a,b}=state;
    tries++;
    const hint=(x,y,more,less)=>x===y?"":x>y?more:less;
    const hints=[hint(a.water,b.water,"A holds more water","A holds less water"),hint(a.oil,b.oil,"A has more oil","A has less oil")].filter(Boolean);
    if(hints.length){say("Not yet.",hints.join(", and ")+"."+(hints.length===1?" The other slider is right.":""));return}
    say("Matched in "+tries+(tries===1?" try.":" tries."),"It was "+describe(a).toLowerCase().replace(" · "," and ")+". By eye alone, shine tells you about oil and says little about water.");
    matching(false);update();
  };
  function example(key){
    if(tries!==null){matching(false);say("Match the patch.","Copy a mystery patch with the two sliders.")}
    state.a.water=key==="water"?0:2;state.a.oil=key==="water"?2:0;
    state.b.water=key==="water"?4:key==="both"?0:2;state.b.oil=key==="water"?2:4;
    state.angle=key==="water"?22:52;
    focusPart("angle");update();
  }
  for(const b of document.querySelectorAll("[data-glow]")) b.onclick=()=>example(b.dataset.glow);
  by("Copy").onclick=()=>{Object.assign(state.a,state.b);update()};
  by("Reset").onclick=()=>example("oil");
  by("Light").oninput=()=>{state.angle=+by("Light").value;update()};
  by("Water").oninput=()=>{state.b.water=+by("Water").value;update()};
  by("Oil").oninput=()=>{state.b.oil=+by("Oil").value;update()};
  function step(dt,real){if(cam.spin){cam.yaw+=18*real;dirty=true}}
  function draw(){left.draw();right.draw();dirty=false}
  let last=0;
  function frame(now){
    requestAnimationFrame(frame);
    const dt=Math.min(.1,(now-last)/1000);
    if(!dirty&&dt<.032) return;
    last=now;
    if(document.hidden||!(left.visible||right.visible)) return;
    step(dt,dt);if(dirty) draw();
  }
  example("oil");requestAnimationFrame(frame);
  window.radianceModel={left,right,cam,state,step,draw,focusPart};
})();
