// The same world axes and camera as the whole brain. Positive z is left.
// These are landmarks for teaching, not fibre reconstructions.
function circuitViewer(node){
  const brain=createBrain(node), {cam}=brain, ctx=node.getContext("2d");
  const sites={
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
  R3D.turnable(node,{turn,start:()=>setView(cam.yaw,cam.pitch)});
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
    home=view;
    setView(...view);
  }
  // Keep the deep structures on a cached transparent layer so rotating the
  // cortex and looking through it use exactly the same projection.
  const inside=R3D.scene(cam,p=>p,1800);
  const layer=document.createElement("canvas"), surface=layer.getContext("2d");
  let previousYaw,previousPitch;
  let micro=false,activity=null;
  function anatomy(keys,strengthened,open){
    inside.meshes.length=0;
    previousYaw=undefined;
    function bundle(id,points,r,color){
      const m=inside.tube(id,[0,0,0],points,r,R3D.rgb(color),3,brain.low?6:10,
        {caps:false,rf:t=>.05+.95*Math.sin(Math.PI*t)**.4});
      m.sign.fill(1);
      m.rings.forEach(({c,s,e},i)=>{
        for(let j=0;j<3;j++) m.hp[i*3+j]=c[j]+r*s*e[j];
      });
    }
    function region(id,r,color,center=sites[id].slice(1)){
      const m=inside.sphere(id,center,r,brain.low?6:9,brain.low?10:14);
      m.col=R3D.rgb(color);
      m.sign.fill(1);
      m.dirs.forEach((v,i)=>{
        for(let j=0;j<3;j++) m.hp[i*3+j]=center[j]+v[j];
      });
    }
    micro=keys.includes("terminal");
    if(micro){
      // A glutamatergic bouton and the receiving dendritic spine, enlarged.
      region("axon",[48,86,48],"#d49175",[0,164,0]);
      region("bouton",[143,73,112],"#eba47d",[0,104,0]);
      region("neck",[43,90,42],"#538f9b",[0,-168,0]);
      region("spine",[164,75,130],"#78b4bd",[0,-120,0]);
      for(const x of (strengthened?[-98,-62,62,98]:[-62,62])){
        region("ampa",[13,24,14],"#007660",[x,-34-x*x*.0016,15]);
      }
      for(const x of [-12,12]) region("nmda",[9,27,13],"#814892",[x,-38,0]);
      if(!open) region("magnesium",[10,10,10],"#494554",[0,-16,0]);
      for(const x of [-66,-32,0,32,66]){
        region("glutamate",[6,6,6],"#efac19",[x,12+Math.abs(x)*.18,12]);
      }
      if(open) for(const y of [-72,-94,-116]){
        region("calcium",[6,6,6],"#f5edd1",[y+94,y,130*Math.sqrt(1-((y+120)/75)**2-((y+94)/164)**2)]);
      }
      return;
    }
    if(keys.includes("medial")) region("medial",[31,42,10],"#248275");
    if(keys.includes("posterior")) bundle("posterior",[[26,107,9],[65,101,9],[79,92,9],[96,53,9]],13,"#91559a");
    if(keys.includes("angular")) region("angular",[28,24,16],"#bf733b");
    if(keys.includes("insula")) region("insula",[34,22,12],"#b76548");
    if(keys.includes("dorsal")){
      bundle("dorsal",[[-68,35,34],[-49,52,40],[-22,52,43],[10,56,42],[40,42,35]],15,"#925490");
    }
    if(keys.includes("thalamus")) region("thalamus",[32,21,17],"#8a60ac");
    if(keys.includes("temporal")) region("temporal",[54,21,14],"#397e88");
    if(keys.includes("parietal")) region("parietal",[40,24,20],"#956498");
    if(keys.includes("sensory")) bundle("sensory",[[0,88,121],[32,135,90],[36,160,40],[43,165,18]],12,"#9261a3");
    if(keys.includes("motor")) bundle("motor",[[-42,95,113],[-14,142,84],[-6,165,44],[1,170,22]],12,"#c55d38");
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
    if(keys.includes("pfc")) region("pfc",[33,49,26],"#238b83");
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
      inside.begin(w,h,{c:[0,0,0],r:259});
      for(const m of inside.meshes) inside.xform(m.hp,m.cp,m.sp,m.n,false);
      inside.paint(surface,inside.faces(m=>m.col,null,null,null,surface));
    }
    ctx.drawImage(layer,0,0,w,h);
  }
  function show(keys,color="#087669",strengthened=false,open=false){
    activity=null;
    anatomy(keys,strengthened,open);
    time=0;
    $("#play").hidden=keys.length<2;
    tint=color;
    $("#route").replaceChildren();
    route=keys.map((key,i)=>{
      const [name,...xyz]=sites[key];
      const label=document.createElement("span");
      label.innerHTML='<b>'+(i+1)+'</b>'+name;
      $("#route").append(label);
      return {key,xyz,screen:[],camera:[]};
    });
    paths=route.slice(1).map(({xyz:end},i)=>{
      const start=route[i].xyz, points=[];
      for(let j=0;j<=32;j++){
        const t=j/32;
        points.push(lerp(start[0],end[0],t),lerp(start[1],end[1],t)+Math.sin(Math.PI*t)*20,lerp(start[2],end[2],t));
      }
      return {points,screen:[],camera:[]};
    });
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
    ctx.lineCap="round";
    for(const path of paths){
      const {points,screen,camera}=path;
      inside.xform(points,camera,screen,33,false);
      ctx.beginPath();
      for(let i=0;i<66;i+=2) ctx.lineTo(screen[i],screen[i+1]);
      ctx.strokeStyle="#fff7e6";ctx.lineWidth=7;ctx.stroke();
      ctx.strokeStyle=tint;ctx.lineWidth=4;ctx.stroke();
    }
    if(paths.length){
      const phase=time%paths.length;
      const s=paths[Math.floor(phase)].screen;
      const t=phase%1*32, k=Math.floor(t)*2;
      const x=lerp(s[k],s[k+2],t%1), y=lerp(s[k+1],s[k+3],t%1);
      disk(x,y,7,"#593616");disk(x,y,5,"#ffd45b");
    }
    ctx.font="bold 13px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";
    for(let i=0;i<route.length;i++){
      const point=route[i];
      inside.xform(point.xyz,point.camera,point.screen,1,false);
      const x=point.screen[0],y=point.screen[1];
      if(activity){
        const intensity=activity[point.key];
        const radius=(12+intensity*27)*Math.min(1,node.clientWidth/440);
        ctx.globalAlpha=intensity*(.65+.15*Math.sin(5*time+i));
        disk(x,y,radius,"#ec4d19");
        disk(x,y,radius*.57,"#ffbe35");
        ctx.globalAlpha=1;
      }
      // Separate labels from the anatomy even when two sites project together.
      let offset=i===0?36:-36;
      if(route.length===3) offset=i===1?-40:35;
      if(micro) offset=i===0?-48:56;
      if(point.key==="pituitary" || point.key==="dorsal") offset=46;
      if(point.key==="hypothalamus" || point.key==="motor") offset=-46;
      if(point.key==="sensory") offset=40;
      const labelY=clamp(y+offset,16,node.clientHeight-16);
      const labelX=clamp(x+(route.length===3?(i-1)*21:0),16,node.clientWidth-16);
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(labelX,labelY);
      ctx.lineWidth=1.5;ctx.strokeStyle="#164e58";ctx.stroke();
      disk(x,y,4,"#fff7e6");disk(x,y,2,"#164e58");
      disk(labelX,labelY,14,"#fff7e6");disk(labelX,labelY,12,"#164e58");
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
    paths=[];
    $("#play").hidden=true;
  }
  return {reset,show,showMovement,network};
}
