(()=>{
  const get=id=>document.getElementById(id);
  const node=get("portrait"), canvas=R3D.makeCanvas(node);
  const cam={yaw:-12,pitch:0,spin:false};
  const {min,max}=Math;
  const head=skinHead(node,canvas,cam),mesh=head.mesh;
  let still=0;
  function draw(){head.draw();dirty=false;still=0}
  const inputs=["fullness","pigment","elevation","tone","lines"].map(get);
  const [fill,pigment,light,tone,lines]=inputs;
  const names=["skin","fat","muscle","bone"];
  const descriptions=[
    "Skin • Look at the curve from the lower lid to the cheek. The same skin colour can look different across that curve.",
    "Fat • The yellow lumps are cheek fat. Change fullness and watch how the surface on the other side follows the fat beneath it.",
    "Muscle • A ring of muscle around the eye closes the eyelids. It is called orbicularis oculi. The model leaves out the other muscles.",
    "Bone • The rim of the eye socket meets the cheekbone below and to the side. The dark hollow is the eye socket, shown without the eye."
  ];
  let depth=0, visible=false, dirty=true;
  function refresh(){dirty=true}
  let previousDepth,previousVolume,lastColour;
  function update(){
    inputs.forEach((el,i)=>{
      const value=i===2?el.value+"°":i===3?["Light","Light medium","Medium","Deep","Very deep"][el.value]:["Low","Lower","Medium","Higher","High"][el.value];
      el.nextElementSibling.textContent=value;
      el.setAttribute("aria-valuetext",value);
    });
    get("finding").textContent=+light.value>35?
      "With the lamp overhead, the slope below the lid catches less light. Lower the angle to see how much of the dark band remains.":
      "With light from the front, the hollow shows less. Extra pigment still darkens the skin. This comparison cannot tell you the cause in a real person.";
    get("structure").textContent=descriptions[depth];
    const rebuild=previousDepth!==depth || previousVolume!==fill.value;
    const colourKey=[depth,tone.value,lines.value,pigment.value].join("/");
    head.update({depth,full:+fill.value/4,light:+light.value,tone:+tone.value,shade:+pigment.value/4,detail:+lines.value},rebuild,colourKey!==lastColour);
    previousDepth=depth;previousVolume=fill.value;lastColour=colourKey;
    refresh();
  }
  const rotation=get("faceSpin"), motion=matchMedia("(prefers-reduced-motion: reduce)");
  function stop(){cam.spin=false;rotation.setAttribute("aria-pressed",false)}
  function reduced(){rotation.disabled=motion.matches;if(motion.matches) stop()}
  reduced();motion.addEventListener("change",reduced);
  rotation.onclick=()=>{cam.spin=!cam.spin;rotation.setAttribute("aria-pressed",cam.spin)};
  function turn(dx,dy){cam.yaw+=dx;cam.pitch=max(-85,min(85,cam.pitch+dy));refresh()}
  R3D.turnable(node,{turn,start:stop});
  node.onkeydown=e=>{
    if(!/^Arrow/.test(e.key)) return;
    e.preventDefault();stop();
    turn(e.key==="ArrowLeft"?-8:e.key==="ArrowRight"?8:0,e.key==="ArrowUp"?-8:e.key==="ArrowDown"?8:0);
  };
  function focusPart(id){
    depth=names.indexOf(id);
    if(depth<0) depth=0;
    for(const b of document.querySelectorAll("[data-depth]")) b.setAttribute("aria-pressed",+b.dataset.depth===depth);
    stop();cam.yaw=-12;cam.pitch=0;update();
  }
  for(const b of document.querySelectorAll("[data-depth]")) b.onclick=()=>focusPart(names[b.dataset.depth]);
  for(const b of document.querySelectorAll("[data-angle]")) b.onclick=()=>{stop();cam.yaw=+b.dataset.angle;cam.pitch=0;refresh()};
  for(const el of inputs) el.oninput=update;
  function example(f,p){fill.value=f;pigment.value=p;light.value=55;focusPart("skin")}
  get("hollow").onclick=()=>example(0,0);
  get("colour").onclick=()=>example(3,4);
  get("both").onclick=()=>example(0,4);
  get("faceReset").onclick=()=>{tone.value=1;lines.value=1;example(3,0)};
  // A hidden cause. Only the lamp and the view can be changed until the guess.
  let cause=null;
  const answers=document.querySelectorAll("[data-case]"), say=(bold,text)=>{get("caseText").innerHTML="<b>"+bold+"</b> "+text};
  function investigate(on){
    get("faceLab").classList.toggle("onCase",on);
    for(const b of answers) b.hidden=!on;
    get("caseNew").hidden=on;
  }
  get("caseNew").onclick=()=>{
    cause=Math.random()<.5?0:1;
    example(cause?3:0,cause?4:0);
    investigate(true);
    say("What makes the dark band?","Move the lamp down towards the front and watch what stays.");
  };
  for(const b of answers) b.onclick=()=>{
    const right=+b.dataset.case===cause;
    investigate(false);
    get("caseNew").textContent="Another face";
    say((right?"Yes. ":"Not this time. ")+["It is a hollow.","It is pigment."][cause],
      ["The band fades as the lamp comes to the front, because it was a shadow.","The band stays whatever the lamp does, because the skin itself is darker."][cause]+" Choose Both below to see them together.");
  };
  new ResizeObserver(refresh).observe(node);
  new IntersectionObserver(l=>{visible=l.at(-1).isIntersecting;refresh()}).observe(node);
  function step(dt,real){if(cam.spin) turn(18*real,0)}
  let last=0;
  function frame(now){
    if(visible && !document.hidden){
      step(0,min(.1,(now-last)/1000));
      if(dirty) draw();
      else if(still<9&&++still===9) head.draw(true);
    }
    last=now;requestAnimationFrame(frame);
  }
  update();requestAnimationFrame(frame);
  window.faceModel={cam,node,mesh,draw,step,focusPart};
})();
