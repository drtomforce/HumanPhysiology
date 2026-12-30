// The same world axes and camera as the whole brain. Positive z is left.
// These are landmarks for teaching, not fibre reconstructions.
function circuitViewer(node){
  const brain=createBrain(node), {cam}=brain, ctx=node.getContext("2d");
  const sites={
    eyes:["Eyes and optic nerves",-212,-62,80],
    chiasm:["Optic chiasm",-42,-30,0],
    hand:["Down to the hand",49,-200,0],
    ear:["Inner ears",8,-66,84],
    palm:["Right hand",-104,-232,-60],
    relay:["Thalamus",40,10,46],
    auditory:["Auditory cortex",8,-5,0],
    medial:["Medial prefrontal cortex",-144,68,10],
    posterior:["Posterior cingulate",79,92,9],
    angular:["Angular gyrus",113,64,99],
    insula:["Insula",-14,23,77],
    stem:["Brainstem",35,-108,0],
    sensory:["Sensory cortex",32,135,90],
    cerebellum:["Cerebellum",118,-106,75],
    motor:["Motor cortex",-14,142,84],
    dorsal:["Dorsal striatum",-22,52,43],
    thalamus:["Thalamus",16,42,19],
    temporal:["Temporal cortex",-8,-20,117],
    valuation:["Ventromedial prefrontal cortex",-149,15,12],
    acc:["Anterior cingulate",-76,91,9],
    pituitary:["Pituitary",-20,-44,0],
    terminal:["Sending terminal",0,72,0],
    nmda:["NMDA receptor",0,-36,0],
    ampa:["AMPA receptor",-62,-40,15],
    right:["Right visual cortex",183,50,-65],
    left:["Left visual cortex",183,50,65],
    bridge:["Corpus callosum",68,65,0],
    pfc:["Prefrontal cortex",-163,67,56],
    amygdala:["Amygdala",-49,-33,54],
    hypothalamus:["Hypothalamus",-14,0,0],
    vta:["Ventral tegmental area",22,-40,6],
    striatum:["Ventral striatum",-64,14,24],
    hip:["Hippocampus",9,-34,56],
    visual:["Visual cortex",181,38,64],
    parietal:["Parietal cortex",74,140,75]
  };
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  let visible=false, running=!motion.matches, dirty=true;
  let home, time=0, previous=0, route=[], paths=[], tint;
  function setView(yaw,pitch){
    cam.yaw=yaw;
    cam.pitch=clamp(pitch,-85,85);
    cam.spin=false;
    // The menu names a view only while it is that view.
    $("#view").value="";
    dirty=true;
  }
  function turn(x,y){setView(cam.yaw+x,cam.pitch+y)}
  R3D.turnable(node,{turn,start:()=>setView(cam.yaw,cam.pitch),tap(e){
    const near=spots.map(([x,y])=>Math.hypot(x-e.offsetX,y-e.offsetY)), best=Math.min(...near);
    if(best<24) choose(near.indexOf(best));
  }});
  node.onkeydown=e=>{
    const delta={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]}[e.key];
    if(delta){e.preventDefault();turn(...delta)}
  };
  $("#view").onchange=e=>{
    const choice=e.target.value;
    if(choice==="spin") cam.spin=true;
    else if(choice) setView(...(choice==="home"?home:choice.split(",").map(Number)));
    else cam.spin=false;
    e.target.value=choice;
  };
  function play(on){
    running=on;
    $("#play").textContent=on?"Pause signals":"Play signals";
  }
  play(running);
  $("#play").onclick=()=>play(!running);
  motion.onchange=()=>{play(!motion.matches);setView(cam.yaw,cam.pitch)};
  function reset(view){
    look=null;
    home=view;
    setView(...view);
  }
  // Keep the deep structures on a cached transparent layer so rotating the
  // cortex and looking through it use exactly the same projection.
  const inside=R3D.scene(cam,p=>p,1800);
  const layer=document.createElement("canvas"), surface=layer.getContext("2d");
  let previousYaw,previousPitch;
  let micro=false,activity=null,chosen=-1,spots=[];
  // What the reader is looking at, and the side of the visual field it is on.
  let look=null, keys0="", prelude=false;
  // Where the sign stands, and the middle and radius of the view that fits it.
  const SENSES={
    eyes:{at:[-318,-50,0],c:[-46,0,0],r:283},
    ear:{at:[-190,-120,190],c:[-10,-14,0],r:265},
    palm:{at:[-104,-232,-60],c:[0,-34,0],r:270}
  };
  const stimulus=()=>{const [x,y,z]=SENSES[look?.sense||"eyes"].at;return [x,y,z+115*(look?.field||0)]};
  function seeing(icon,color="#164e58",field=0,sense="eyes"){look=icon?{icon,color,field,sense}:null}
  // Follows the lateral surface of the cortex without its folds. Same shape as model.js.
  function surfaceZ(x,y){
    const u=Math.asin(Math.min(1,Math.abs(x)/221)**(1/.91)), r=Math.cos(u)**.82;
    const sy=Math.min(1,Math.abs(y-52)/(141*r));
    return 3+r*(63+80*(1-sy**(2/.9))**.4);
  }
  // Cortical areas lie on the surface, so their markers do too.
  const SURFACE=["temporal","parietal","angular","pfc","visual","left","right","motor","sensory","auditory"];
  for(const id of SURFACE){const p=sites[id];p[3]=(id==="right"?-1:1)*(surfaceZ(p[1],p[2])+3)}
  function line(way){
    const points=[], last=way.length-1;
    for(let j=0;j<=32;j++){
      const t=j/32*last, i=Math.min(last-1,Math.floor(t)), q=t-i;
      const p=k=>way[clamp(k,0,last)];
      for(let n=0;n<3;n++){
        const [a,b,c,d]=[p(i-1)[n],p(i)[n],p(i+1)[n],p(i+2)[n]];
        points.push(last===1?lerp(b,c,q):b+.5*q*(c-a+q*(2*a-5*b+4*c-d+q*(3*(b-c)+d-a))));
      }
    }
    return {points,screen:[],camera:[]};
  }
  // Optic nerve, chiasm, tract, relay in the thalamus and optic radiation.
  const nerve=d=>[[-184,-60,76*d],[-112,-46,40*d],[-42,-30,4*d]];
  const tract=d=>[[-42,-30,4*d],[-4,-20,27*d],[40,10,46*d]];
  const radiation=d=>[[40,10,46*d],[92,4,80*d],[143,20,84*d],[181,38,d*sites.visual[3]]];
  const RELAY=[40,10,46], STEM=[36,-108,4];
  // One side of each route after the first stop. Touch crosses on its way up.
  const WAYS={
    "chiasm>relay":tract(1),
    "relay>visual":radiation(1),
    "stem>relay":[STEM,[50,-62,10],[52,-22,16],RELAY],
    "relay>auditory":[RELAY,[34,-4,92],sites.auditory.slice(1)],
    "relay>sensory":[RELAY,[34,56,52],[30,104,66],sites.sensory.slice(1)],
    "palm>stem":[sites.palm.slice(1),[-20,-250,-34],[46,-222,-14],[44,-160,-13],STEM]
  };
  const hearing=d=>[[8,-66,84*d],[24,-92,50*d],STEM];
  function course(from,to){
    if(from==="ear") return [1,-1].map(e=>line(hearing(e)));
    if(WAYS[from+">"+to]) return [line(WAYS[from+">"+to])];
    const d=to==="right"?-1:1;
    if(to==="chiasm") return [1,-1].map(e=>line(nerve(e)));
    if(from==="chiasm") return [line([...tract(d),...radiation(d).slice(1)])];
    if(from==="eyes") return [1,-1].map(e=>line([...nerve(e),...tract(d).slice(1),...radiation(d).slice(1)]));
    if(to==="hand") return [line([sites.motor.slice(1),[4,80,50],[14,10,26],[32,-70,10],[44,-150,-4],[49,-200,0]])];
    const a=sites[from].slice(1), b=sites[to].slice(1), mid=a.map((v,k)=>(v+b[k])/2);
    mid[1]+=20;
    return [line([a,mid,b])];
  }
  function anatomy(keys,strengthened,open){
    inside.meshes.length=0;
    previousYaw=undefined;
    function bundle(id,points,r,color,rf){
      const thin=!!rf;
      rf??=t=>.05+.95*Math.sin(Math.PI*t)**.4;
      const m=inside.tube(id,[0,0,0],points,r,R3D.rgb(color),thin?2:3,thin?5:brain.low?6:10,
        {caps:false,rf});
      m.sign.fill(1);
      m.rings.forEach(({c,s,e},i)=>{
        for(let j=0;j<3;j++) m.hp[i*3+j]=c[j]+r*s*e[j];
      });
    }
    // A patch of cortex: across and along are half-widths, tilt follows the central sulcus.
    function patch(id,along,across,color,tilt=0){
      const [,x0,y0,z0]=sites[id], d=Math.sign(z0), rings=brain.low?3:5, n=brain.low?12:18, faces=[], at=[];
      for(let i=0;i<=rings;i++) for(let j=0;j<n;j++){
        const a=2*Math.PI*j/n, q=i/rings*(1+.09*Math.sin(3*a+x0)+.05*Math.sin(5*a));
        const y=y0+across*q*Math.sin(a), x=x0+along*q*Math.cos(a)+tilt*(y-y0);
        const edge=i===rings?0:5+1.6*Math.sin(.16*x+.1*y);
        at.push(x,y,d*(surfaceZ(x,y)+edge));
        if(i) faces.push([(i-1)*n+j,(i-1)*n+(j+1)%n,i*n+(j+1)%n,i*n+j]);
      }
      const m=inside.mesh("patch",id,at.length/3,faces);
      m.hp.set(at);m.col=R3D.rgb(color);m.sign.fill(-d);
    }
    function region(id,r,color,center=sites[id].slice(1)){
      // Small parts need few faces.
      const small=Math.max(...r)<17&&!micro;
      const m=inside.sphere(id,center,r,small?4:brain.low?6:9,small?7:brain.low?10:14);
      m.col=R3D.rgb(color);
      m.sign.fill(1);
      m.dirs.forEach((v,i)=>{
        for(let j=0;j<3;j++) m.hp[i*3+j]=center[j]+v[j];
      });
    }
    micro=keys.includes("terminal");
    // Make room in front of the brain for the eyes and what they see.
    const sense=micro?"":look?.sense, eyes=sense==="eyes";
    const {c,r}=SENSES[sense]||{c:[0,0,0],r:259};
    Object.assign(brain.center,{c,r});
    brain.invalidate();
    if(eyes) for(const d of [1,-1]){
      region("eyeball",[31,31,31],"#f3efe6",[-212,-62,80*d]);
      region("iris",[8,16,16],"#3f86a8",[-237,-62,80*d]);
      region("pupil",[5,8,8],"#1c2226",[-243,-62,80*d]);
      bundle("nerve",nerve(d),9,"#e3b94c",()=>1);
      bundle("tract",tract(d),8,"#e3b94c",()=>1);
      bundle("radiation",radiation(d),5,"#ecd384",()=>1);
      region("relay",[13,11,10],"#8a60ac",[40,10,46*d]);
    }
    if(sense==="ear") for(const d of [1,-1]){
      region("ear",[19,33,8],"#dd9f86",[8,-62,154*d]);
      region("ear",[9,17,6],"#b36f5c",[6,-64,160*d]);
      bundle("canal",[[8,-66,150*d],[8,-66,104*d]],7,"#c98873",()=>1);
      bundle("nerve",hearing(d),7,"#e3b94c",()=>1);
      // The cochlea winds about two and a half turns.
      bundle("cochlea",Array.from({length:16},(_,i)=>[8+(19-i)*Math.cos(i),-66+(19-i)*Math.sin(i),(84+i*1.2)*d]),6,"#5d8fb8",t=>1.1-.7*t);
    }
    if(sense==="palm"){
      bundle("cord",[[50,-200,0],[52,-262,0]],17,"#d1a477",()=>1);
      bundle("nerve",WAYS["palm>stem"].slice(0,3),7,"#e3b94c",()=>1);
    }
    if(micro){
      // A glutamatergic bouton and the receiving dendritic spine, enlarged.
      region("axon",[40,84,40],"#d49175",[0,174,0]);
      region("bouton",[118,88,104],"#eba47d",[0,119,0]);
      region("neck",[34,84,34],"#538f9b",[0,-174,0]);
      region("spine",[130,90,112],"#78b4bd",[0,-135,0]);
      for(const x of (strengthened?[-98,-62,62,98]:[-62,62])){
        region("ampa",[13,24,14],"#007660",[x,-34-x*x*.0036,15]);
      }
      for(const x of [-12,12]) region("nmda",[9,27,13],"#814892",[x,-38,0]);
      if(!open) region("magnesium",[10,10,10],"#494554",[0,-16,0]);
      for(const x of [-66,-32,0,32,66]){
        region("glutamate",[6,6,6],"#efac19",[x,12+Math.abs(x)*.18,12]);
      }
      if(open) for(const y of [-72,-94,-116]){
        region("calcium",[6,6,6],"#f5edd1",[y+94,y,112*Math.sqrt(1-((y+135)/90)**2-((y+94)/130)**2)]);
      }
      return;
    }
    if(keys.includes("medial")) region("medial",[31,42,10],"#248275");
    if(keys.includes("posterior")) bundle("posterior",[[26,107,9],[65,101,9],[79,92,9],[96,53,9]],13,"#91559a");
    if(keys.includes("angular")) patch("angular",27,24,"#bf733b");
    if(keys.includes("insula")) region("insula",[34,22,12],"#b76548");
    if(keys.includes("dorsal")){
      bundle("dorsal",[[-68,35,34],[-49,52,40],[-22,52,43],[10,56,42],[40,42,35]],15,"#925490");
    }
    if(keys.includes("relay")) region("relay",[34,22,20],"#8a60ac",[24,26,30]);
    if(keys.includes("auditory")) patch("auditory",30,11,"#2f8a57",.2);
    if(keys.includes("thalamus")) region("thalamus",[32,21,17],"#8a60ac");
    if(keys.includes("temporal")) patch("temporal",58,19,"#397e88",-.3);
    if(keys.includes("parietal")) patch("parietal",38,24,"#956498");
    if(keys.includes("sensory")) patch("sensory",13,52,"#9261a3",.23);
    if(keys.includes("motor")) patch("motor",13,52,"#c55d38",.23);
    if(keys.includes("valuation")) region("valuation",[33,23,11],"#268b83");
    if(keys.includes("acc")) bundle("acc",[[-56,49,10],[-82,75,9],[-76,91,9],[-35,112,9],[3,116,9]],13,"#965ba4");
    if(keys.includes("pituitary")){
      bundle("stalk",[[-14,0,0],[-18,-20,0],[-20,-44,0]],5,"#bd7840");
      region("pituitary",[16,13,16],"#cd8531");
    }
    if(keys.includes("bridge")){
      for(let x=-70;x<=70;x+=20){
        const y=84-x*x*.004;
        bundle("bridge",[[x,y+30,-89],[x,y+21,-50],[x,y,0],[x,y+21,50],[x,y+30,89]],10,"#f9df97");
      }
    }
    if(keys.includes("hip")){
      bundle("hip",[[-38,-40,62],[-19,-39,60],[9,-34,56],[42,-21,50],[63,0,43],[62,21,34]],16,"#935588");
    }
    if(keys.includes("amygdala")) region("amygdala",[23,17,14],"#c74734");
    if(keys.includes("hypothalamus")) region("hypothalamus",[18,17,15],"#ae4878");
    if(keys.includes("pfc")) patch("pfc",31,42,"#238b83");
    for(const id of ["visual","left","right"]) if(keys.includes(id)) patch(id,25,38,"#4f6fc4");
    if(keys.includes("striatum")) region("striatum",[24,20,16],"#99578e");
    if(keys.includes("vta")) region("vta",[15,15,12],"#b76d16");
  }
  function drawInside(){
    const w=node.clientWidth, h=node.clientHeight;
    if(previousYaw!==cam.yaw || previousPitch!==cam.pitch || layer.width!==node.width || layer.height!==node.height){
      previousYaw=cam.yaw;
      previousPitch=cam.pitch;
      layer.width=node.width;
      layer.height=node.height;
      surface.setTransform(ctx.getTransform());
      inside.begin(w,h,brain.center);
      for(const m of inside.meshes) inside.xform(m.hp,m.cp,m.sp,m.n,false);
      inside.paint(surface,inside.faces(m=>m.col,null,null,null,surface));
    }
    ctx.drawImage(layer,0,0,w,h);
  }
  function show(keys,color="#087669",strengthened=false,open=false){
    activity=null;keys0=keys[0];
    anatomy(keys,strengthened,open);
    time=0;
    $("#play").hidden=keys.length<2&&!look;
    tint=color;
    $("#route").replaceChildren();
    choose(-1);
    route=keys.map((key,i)=>{
      const [name,...xyz]=sites[key];
      const label=document.createElement("button");
      label.innerHTML='<b>'+(i+1)+'</b>'+name;
      label.onclick=()=>choose(i);
      $("#route").append(label);
      return {key,xyz,screen:[],camera:[]};
    });
    // Light reaches both eyes at once, so a step can hold several lines.
    paths=[];
    const near=look&&{eyes:[-238,-62,80],ear:[4,-64,160]}[keys0];
    prelude=!!near;
    if(near) paths.push({to:0,lines:[1,-1].map(d=>line([stimulus(),[near[0],near[1],near[2]*d]]))});
    for(let i=1;i<keys.length;i++) paths.push({to:i,lines:course(keys[i-1],keys[i])});
    dirty=true;
  }
  // Name a place and say what it does, from its label or its number in the figure.
  function choose(i){
    chosen=i===chosen?-1:i;
    [...$("#route").children].forEach((b,k)=>b.setAttribute("aria-pressed",k===chosen));
    $("#about").textContent=chosen<0?"":ABOUT[route[chosen].key];
    dirty=true;
  }
  function showMovement(state){
    show(["motor","sensory","cerebellum"]);
    // These sites act together. Pulse their own activity instead of drawing
    // a fictitious serial tract between them.
    paths=[];
    activity=ACT[state];
  }
  function disk(x,y,r,fill){
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fillStyle=fill;ctx.fill();
  }
  function draw(){
    if(micro) ctx.clearRect(0,0,node.clientWidth,node.clientHeight);
    else{
      ctx.globalAlpha=.68;
      brain.paintAnatomy();
      ctx.globalAlpha=1;
    }
    drawInside();
    const size=clamp(Math.min(node.clientWidth/440,node.clientHeight/320),.62,1);
    let sign=null;
    ctx.lineCap="round";
    paths.forEach(({lines,to},n)=>{
      const light=prelude&&n===0;
      ctx.setLineDash(light?[2,9]:[]);
      for(const {points,camera,screen} of lines){
        inside.xform(points,camera,screen,33,false);
        ctx.beginPath();
        for(let i=0;i<66;i+=2) ctx.lineTo(screen[i],screen[i+1]);
        ctx.strokeStyle="#fff7e6";ctx.lineWidth=(light?5:7)*size;ctx.stroke();
        ctx.strokeStyle=light?"#b57a00":tint;ctx.lineWidth=(light?3:4)*size;ctx.stroke();
      }
    });
    ctx.setLineDash([]);
    if(look&&(look.field||keys0===look.sense)){
      const at=stimulus(), camera=[], screen=[];
      inside.xform(at,camera,screen,1,false);
      const [x,y]=[clamp(screen[0],22,node.clientWidth-22),clamp(screen[1],22,node.clientHeight-22)];
      sign=[x,y];
      disk(x,y,21*size+3,"#164e58");disk(x,y,21*size+1,"#fffdf6");
      ctx.font="bold "+Math.round((look.icon.length>2?14:23)*size)+"px system-ui";
      ctx.textAlign="center";ctx.textBaseline="middle";
      ctx.fillStyle=look.color;ctx.fillText(look.icon,x,y+1);
    }
    for(const {xyz,camera,screen} of route) inside.xform(xyz,camera,screen,1,false);
    if(paths.length){
      // A short rest after the last step lets its glow fade.
      const phase=time%(paths.length+.8), now=Math.floor(phase);
      paths.forEach(({lines},i)=>{
        const since=phase-i-1;
        if(since<0||since>1.2) return;
        const radius=(24+34*since)*size;
        ctx.globalAlpha=Math.max(0,.85-.7*since);
        // Light lands on both eyes and sound on both ears. Later lines meet at one place.
        for(const {screen} of prelude&&i===0?lines:lines.slice(0,1)){
          const x=screen[64], y=screen[65], glow=ctx.createRadialGradient(x,y,0,x,y,radius);
          glow.addColorStop(0,"#ffd84d");glow.addColorStop(.5,"#ff9d2ecc");glow.addColorStop(1,"#ff9d2e00");
          disk(x,y,radius,glow);
        }
        ctx.globalAlpha=1;
      });
      if(now<paths.length) for(const {screen:s} of paths[now].lines){
        const t=phase%1*32, k=Math.floor(t)*2;
        const x=lerp(s[k],s[k+2],t%1), y=lerp(s[k+1],s[k+3],t%1);
        disk(x,y,7*size,"#593616");disk(x,y,5*size,"#ffd45b");
      }
    }
    // Each number stands away from the middle of the route, clear of the others.
    const middle=[0,1].map(k=>route.reduce((sum,p)=>sum+p.screen[k],0)/route.length);
    spots=route.map(({screen:[x,y]},i)=>{
      let dx=x-middle[0], dy=(y-middle[1])*1.4;
      const far=Math.hypot(dx,dy);
      if(far<8){dx=0;dy=i%2?1:-1}else{dx/=far;dy/=far}
      return [x+38*size*dx,y+38*size*dy];
    });
    for(let n=0;n<12;n++) for(const a of spots){
      for(const b of spots) if(a!==b){
        const dx=a[0]-b[0], dy=a[1]-b[1]||.1, gap=Math.hypot(dx,dy);
        if(gap<31*size){a[0]+=dx/gap*(31*size-gap)/2;a[1]+=dy/gap*(31*size-gap)/2}
      }
      if(sign){
        const dx=a[0]-sign[0], dy=a[1]-sign[1], gap=Math.hypot(dx,dy)||1, need=40*size;
        if(gap<need){a[0]+=dx/gap*(need-gap);a[1]+=dy/gap*(need-gap)}
      }
      a[0]=clamp(a[0],16,node.clientWidth-16);a[1]=clamp(a[1],16,node.clientHeight-16);
    }
    ctx.font="bold "+Math.round(13*size)+"px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";
    for(let i=0;i<route.length;i++){
      const point=route[i];
      const x=point.screen[0],y=point.screen[1];
      if(activity){
        const intensity=activity[point.key];
        const radius=(12+intensity*27)*size;
        ctx.globalAlpha=intensity*(.65+.15*Math.sin(5*time+i));
        disk(x,y,radius,"#ec4d19");
        disk(x,y,radius*.57,"#ffbe35");
        ctx.globalAlpha=1;
      }
      if(i===chosen){
        ctx.beginPath();ctx.arc(x,y,24*size,0,7);
        ctx.strokeStyle="#fff7e6";ctx.lineWidth=7*size;ctx.stroke();
        ctx.strokeStyle="#c8451f";ctx.lineWidth=3.5*size;ctx.stroke();
      }
      const [labelX,labelY]=spots[i], hand=point.key==="palm";
      ctx.beginPath();if(!hand) ctx.moveTo(x,y);ctx.lineTo(labelX,labelY);
      ctx.lineWidth=1.5;ctx.strokeStyle="#164e58";ctx.stroke();
      if(!hand){disk(x,y,4,"#fff7e6");disk(x,y,2,"#164e58")}
      disk(labelX,labelY,14*size,"#fff7e6");disk(labelX,labelY,12*size,i===chosen?"#b03a18":"#164e58");
      ctx.fillStyle="white";ctx.fillText(i+1,labelX,labelY);
    }
  }
  // A busy page can report several changes at once. The last one holds.
  new IntersectionObserver(entries=>{visible=entries.at(-1).isIntersecting;dirty=true}).observe(node);
  // R3D refits the backing buffer during resize. Repaint in that same frame
  // so a paused view never flashes blank as the experiment changes height.
  new ResizeObserver(()=>{
    if(visible){draw();dirty=false}
    else dirty=true;
  }).observe(node);
  function frame(now){
    const dt=Math.min(.05,(now-previous)/1000);
    previous=now;
    if(visible && (dirty||cam.spin||(running&&(paths.length||activity)))){
      if(cam.spin) cam.yaw+=dt*16;
      if(running) time+=dt*.75;
      draw();
      dirty=false;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  function network(keys){
    show(keys);
    // The visual pathway is a real route. Between the other areas none is drawn.
    paths=paths.filter((_,i)=>keys[0]==="eyes"&&i<2);
    $("#play").hidden=!paths.length;
  }
  return {reset,seeing,show,showMovement,network,redraw(){dirty=true}};
}
