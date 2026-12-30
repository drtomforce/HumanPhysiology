"use strict";
const $=id=>document.getElementById(id);
const icons={
  save:"M12 3V15M7 10L12 15L17 10M4 15V20H20V15",
  book:"M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20",
  reset:"M4 10A8.3 8.3 0 1 1 5 17M4 4V10H10",
  cube:"M12 2L21 7V17L12 22L3 17V7ZM3 7L12 12L21 7M12 12V22",
  expand:"M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15",
  shrink:"M9 4V9H4M20 9H15V4M15 20V15H20M4 15H9V20",
  plus:"M12 5V19M5 12H19",minus:"M5 12H19",
  home:"M3 9V4H8M16 4H21V9M21 15V20H16M8 20H3V15M12 8a4 4 0 1 0 .01 0",
  wave:"M1 12H4L7 6L10 19L14 3L17 16L20 12H23",
  sliders:"M3 6H6M10 6H21M3 12H14M18 12H21M3 18H8M12 18H21M6 6a2 2 0 1 1 4 0a2 2 0 1 1-4 0M14 12a2 2 0 1 1 4 0a2 2 0 1 1-4 0M8 18a2 2 0 1 1 4 0a2 2 0 1 1-4 0",
  volume:"M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19",
  mouse:"M5 10V9A7 7 0 1 1 19 9V15A7 7 0 1 1 5 15ZM12 6V10",
  close:"M6 6L18 18M6 18L18 6",play:"M7 5L19 12L7 19Z",pause:"M6 5H10V19H6ZM14 5H18V19H14Z",stop:"M6 6H18V18H6Z"
};
function icon(name,size=18){
  const fill=["play","pause","stop"].includes(name)?"currentColor":"none";
  return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="'+fill+'" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[name]+'"/></svg>';
}
document.querySelectorAll("[data-icon]").forEach(el=>el.insertAdjacentHTML("afterbegin",icon(el.dataset.icon,el.tagName==="H2"?22:18)));
const organ=window.organ=Larynx($("model"),focusPart);
const {cam,node}=organ;
const presets=$("preset"),views=$("view"), phase=$("phase"), graph=$("graph");
const vowels=[...$("vowels").children],tabs=[...document.querySelector(".tabs").children];
const settings=[
  ["Pitch setting",70,370,1,"Hz"],["Subglottal pressure",0,20,.5,"cmH₂O"],
  ["Adduction",0,100],["Tension variation",0,5,.1],
  ...["Cricothyroid","Thyroarytenoid","Lateral cricoarytenoid","Posterior cricoarytenoid","Interarytenoid","Vocalis"].map(n=>[n,0,100]),
  ...["Mass","Stiffness","Viscosity","Hydration"].flatMap((n,i)=>Array(2).fill([n,i===3?0:60,i===3?100:200])),
  ["Tongue fronting",-20,20],["Jaw opening",-20,20],["Nasal coupling",0,100],["Tract length",14,21,.1," cm"],["Output level",0,120],["Midfold stiffness",100,300],["Midfold stiffness",100,300]
];
const groups=[...$("panes").children];
function panel(i){
  groups.forEach((b,j)=>pressed(b,i===j));
  document.querySelectorAll(".pane").forEach((el,j)=>el.hidden=i!==j);
}
groups.forEach((b,i)=>b.onclick=()=>panel(i));
const inputs=settings.map(([name,min,max,step=1],i)=>{
  const label=document.createElement("label");
  label.className="parameter";
  label.innerHTML='<output for="p'+i+'"></output>'+name+'<input type="range" id="p'+i+'" min="'+min+'" max="'+max+'" step="'+step+'" aria-label="'+name+'">';
  $(i<3?"parameters":i===3?"extra":i<10?"muscles":i<18||i>=23?"tissue":"tract").append(label);
  const input=label.lastElementChild;
  if(i>=10&&i<18||i>=23)input.setAttribute("aria-label",((i<23?i:i-1)%2?"Left ":"Right ")+name);
  input.oninput=()=>{
    if(presets.selectedIndex<4)presets.selectedIndex=14;
    update();
  };
  return input;
});
function tint(input){
  input.style.setProperty("--p",100*(input.value-input.min)/((+input.max||100)-input.min)+"%");
}
function pressed(btn,yes){btn.setAttribute("aria-pressed",yes);}
function toggle(btn){const yes=btn.getAttribute("aria-pressed")!=="true";pressed(btn,yes);return yes;}
let graphVisible=true;
let state,vowel=0,tab=0,labels=true,selected=-1,phaseNow=.45,running=false,visible=true;
let samples,spectrum,ac,source,master,playing=false,timer;
const rate=44100;
function stopSource(){
  if(!source)return;
  const t=ac.currentTime;
  source.gain.gain.cancelScheduledValues(t);
  source.gain.gain.setTargetAtTime(0,t,.012);
  source.node.stop(t+.08);source=null;
}
function playBuffer(){
  stopSource();
  const buf=ac.createBuffer(1,samples.length,rate);
  buf.copyToChannel(samples,0);
  const node=ac.createBufferSource(), gain=ac.createGain();
  node.buffer=buf;node.loop=true;
  const now=ac.currentTime;
  gain.gain.setValueAtTime(0,now);
  gain.gain.setTargetAtTime(1,now,.022);
  node.connect(gain);gain.connect(master);node.start();
  node.onended=()=>{node.disconnect();gain.disconnect();};
  source={node,gain};
}
const volume=$("level").querySelector("input");
volume.oninput=()=>{tint(volume);if(master)master.gain.setTargetAtTime(volume.value/100,ac.currentTime,.015);};
$("volume").onclick=()=>{
  $("level").hidden=!$("level").hidden;
  $("volume").setAttribute("aria-expanded",!$("level").hidden);
  if(!$("level").hidden)volume.focus();
};
document.addEventListener("pointerdown",e=>{
  if(!e.target.closest(".listen")&&!$("level").hidden)$("volume").click();
});
function audioOff(){
  if(linked){run(false);linked=false;}
  playing=false;stopSource();$("sound").innerHTML=icon("volume")+"Play sound";
}
$("sound").onclick=async()=>{
  if(playing){audioOff();return;}
  try{
    if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.connect(ac.destination);volume.oninput();}
    await ac.resume();
    if(timer)generate();playing=true;
    if(state.on&&!running&&!matchMedia("(prefers-reduced-motion: reduce)").matches){run(true);linked=true;}
    playBuffer();$("sound").innerHTML=icon("stop")+"Stop sound";
  }catch{audioOff();$("status").textContent="Audio unavailable. Check your browser’s sound permissions.";}
};
function generate(){
  clearTimeout(timer);timer=null;
  samples=Voice.synth(state,rate);spectrum=null;
  if(playing)playBuffer();
  chart();
}
function update(now=false){
  const id=presets.selectedIndex;
  const config=Voice.setup(inputs.map(el=>+el.value),id,vowel,$("source").selectedIndex);
  // Resonance-only adjustments leave tissue motion unchanged.
  if(state&&state.id===id&&config.p.every((v,i)=>i>=18&&i<=22||v===state.p[i]))
    Object.assign(state,config);
  else state=Voice.solve(config);
  inputs.forEach((input,i)=>{
    input.previousElementSibling.textContent=input.value+(i<2?" ":"")+(settings[i][4]||"%");
    tint(input);
  });
  vowels.forEach((btn,i)=>{pressed(btn,i===vowel);btn.disabled=!!state.source;});
  articulators();
  $("formants").textContent=state.source?"Vocal tract bypassed.": "F1 – F3 · "+state.fm.map(Math.round).join(" / ")+" Hz";
  $("window").hidden=!state.gesture;
  if(!state.gesture)$("at").value=1;
  inspect();
  if(now)generate();else if(!timer)timer=setTimeout(generate,45);
}
function inspect(){
  Voice.inspect(state,+$("at").value);
  spectrum=null;
  $("at").nextElementSibling.textContent=state.time.toFixed(2)+" s";
  tint($("at"));
  $("status").textContent=state.breath&&state.pressure?"Open airway · Inward flow":!state.on?
    (state.pressure?"No stable vibration at this setting.":"No driving pressure."):"";
  $("freq").textContent=state.on?state.hz.toFixed(1)+" Hz":"—";
  $("period").textContent=state.on?(1000/state.hz).toFixed(2)+" ms":"—";
  $("oq").textContent=state.on?Math.round(state.open*100)+"%":"—";
  if(!state.on){run(false);linked=false;phaseNow=.45;}
  else if(playing&&!running&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&phase.disabled){run(true);linked=true;}
  phase.disabled=$("animate").disabled=$("speed").disabled=!state.on;
  organ.update(state);
  paint(true);
}
$("at").oninput=()=>{inspect();chart();};
function preset(){
  $("at").value=presets.selectedIndex===11?.8:1;focusPart();
  Voice.presets[presets.selectedIndex].forEach((value,i)=>inputs[i].value=value);
  update(true);
}
presets.onchange=preset;
vowels.forEach((btn,i)=>btn.onclick=()=>{vowel=i;update(true);});
$("source").onchange=()=>update(true);
function focusPart(id){
  selected=id||-1;
  $("info").hidden=selected<0;
  if(selected>=0){
    const [name,desc]=organ.anatomy[id];
    $("info").querySelector("strong").textContent=name;
    $("info").querySelector("p").textContent=desc;
  }
  for(const btn of $("parts").children)pressed(btn,+btn.value===selected);
}
$("info").querySelector("button").onclick=()=>focusPart();
$("labels").onclick=()=>{labels=toggle($("labels"));focusPart();annotate();};
function annotate(){
  const parts=$("parts"), svg=$("leaders");
  parts.replaceChildren();svg.replaceChildren();
  if(!labels)return;
  const W=node.clientWidth,H=node.clientHeight;
  const side=Math.min(1,W/760);
  let entries=[
    [1,-1,-4,17,-10.6],[2,1,10.1,7,-4],[3,-1,-5.7,3.8,-1.7],
    [4,1,2.4,.65,-1.6],[9,-1,0,0,3.5],[5,1,3.6,8.5,9.8]
  ];
  if(cam.view===1)entries=[[3,-1,-5.6,3,-4],[4,1,2,.75,-2],[9,-1,0,0,2],[5,1,3.5,8,9]];
  if(cam.view===1&&state.nodules)entries.push([12,-1,-.8,.7,-1.1]);
  if(cam.view===2)entries=[[1,-1,-3,14,-11],[3,1,5.6,3,0],[4,-1,-1.5,.75,0],[10,1,3,-1,0],[13,-1,1,-6,0],[7,1,9,-12,0]];
  if(cam.layer||cam.view===3||cam.view===4||views.selectedIndex===5){
    entries=[];
    // Pick a visible point near each structure's projected centre.
    for(const id of cam.layer?[18,19,17,15,14,16,10,11,5,7,6,8,4,20]:[1,6,8,5,7,4,3,11]){
      let sx=0,sy=0,n=0;
      const sign=entries.length%2?1:-1;
      for(let y=45;y<H-35;y+=6)for(let x=0;x<W;x+=6){
        if(organ.pick(x,y)===id&&sign*(x-W/2)>=0){sx+=x;sy+=y;n++;}
      }
      if(n<7)continue;
      let dist=Infinity,anchor;
      for(let y=45;y<H-35;y+=4)for(let x=0;x<W;x+=4){
        const d=(x-sx/n)**2+(y-sy/n)**2;
        if(d<dist&&organ.pick(x,y)===id){dist=d;anchor=[x,y];}
      }
      if(anchor)entries.push([id,sign,...anchor]);
      if(entries.length>=5)break;
    }
  }
  const lines=[];
  for(const [id,sign,...pos] of entries){
    if(id===4&&pos.length===3)pos[0]=sign*(2.2+state.gap*2+(sign>0?state.leak*.5:0));
    if(id===9)pos[0]=state.leak*.35;
    const [x,y]=pos.length===2?pos:organ.project(...pos);
    if(x<12||x>W-12||y<28||y>H-25)continue;
    const b=document.createElement("button");
    b.value=id;b.textContent=organ.anatomy[id][0];
    b.onclick=()=>focusPart(selected===id?null:id);
    pressed(b,selected===id);parts.append(b);
    const gap=Math.min(W*.267,organ.scale*(cam.view===1?8:15)+24*side);
    const tx=sign<0?Math.max(4,W/2-gap-b.offsetWidth):Math.min(W-b.offsetWidth-4,W/2+gap);
    const end=sign<0?tx+b.offsetWidth+3:tx-3;
    const ty=Math.max(82,Math.min(H-78,H/2+(y-H/2)*1.31));
    lines.push({b,x,y,tx,ty,sign,end});
  }
  for(const sign of [-1,1]){
    const list=lines.filter(l=>l.sign===sign).sort((a,b)=>a.ty-b.ty);
    const spacing=Math.min(56,(H-159)/Math.max(1,list.length-1));
    for(let i=1;i<list.length;i++)list[i].ty=Math.max(list[i].ty,list[i-1].ty+spacing);
    let limit=H-78;
    for(const l of list.reverse()){
      l.ty=Math.min(l.ty,limit);limit=l.ty-spacing;
      const {b,x,y,tx,ty,end}=l;
      b.style.left=tx+"px";b.style.top=ty-b.offsetHeight/2+"px";
      const elbow=x+sign*Math.min(Math.abs(ty-y)+19,Math.abs(x-end)*.65);
      svg.insertAdjacentHTML("beforeend",'<path d="M'+x+' '+y+' L'+elbow+' '+ty+' H'+end+'" stroke="#b3c6d4" fill="none" stroke-opacity=".8"/><circle cx="'+x+'" cy="'+y+'" r="4" fill="#59ecd2" stroke="#1b414a" stroke-width="1.5"/>');
    }
  }
}
function axes(){
  const g=$("axis").getContext("2d");g.setTransform(2,0,0,2,34,34);g.clearRect(-34,-34,68,68);
  g.font="bold 10px Arial";g.textAlign="center";g.textBaseline="middle";
  const [x,y]=organ.project(0,0,0);
  for(const [name,v,color] of [["A",[0,0,-1],"#60dfca"],["L",[1,0,0],"#ff918a"],["S",[0,1,0],"#8ab2ff"]]){
    const [a,b]=organ.project(...v);
    const dx=(a-x)*21/organ.scale,dy=(b-y)*21/organ.scale;
    g.strokeStyle=g.fillStyle=color;g.lineWidth=1.6;g.beginPath();g.moveTo(-dx*.65,-dy*.65);g.lineTo(dx,dy);g.stroke();
    if(Math.hypot(dx,dy)>12)g.fillText(name,dx*1.35,dy*1.35);
  }
  g.fillStyle="#e0edff";g.beginPath();g.arc(0,0,3,0,7);g.fill();
}
function paint(refresh=false){
  if(!state)return;
  if((tab===1||tab>=3)&&graphVisible)chart();
  if(!visible)return;
  phase.value=Math.round(phaseNow*1000);tint(phase);
  $("percent").textContent=state.on?Math.round(100*phaseNow)+"%":"—";
  organ.draw(phaseNow);
  if(refresh){annotate();axes();}
}
function camera(){
  organ.refresh();paint(true);
}
function view(){
  if(views.selectedIndex===5)views.selectedIndex=cam.view===2?2:0;
  cam.view=views.selectedIndex;
  $("layers").hidden=cam.view!==2;
  if(cam.view===2){$("layer").selectedIndex=0;if(cam.layer)organ.layer(0);}
  $("space").classList.toggle("detail",cam.view!==0);
  cam.zoom=1;cam.pitch=[72,85,0,0,0][cam.view];cam.yaw=cam.view===3?180:0;
  focusPart();camera();
}
views.onchange=view;
$("layer").onchange=()=>{
  const i=$("layer").selectedIndex;
  if(cam.view===2||cam.view===1)views.selectedIndex=0;
  organ.layer(i);view();
  if(i===1||i===2)panel(1);
};
node.addEventListener("turn",()=>{
  views.selectedIndex=5;$("layers").hidden=true;focusPart();
  $("space").classList.add("turning");
  paint();axes();
});
node.addEventListener("settle",()=>{
  $("space").classList.remove("turning");paint(true);
});
function zoom(delta){cam.zoom=Math.max(.65,Math.min(3.2,cam.zoom*delta));camera();}
$("in").onclick=()=>zoom(1.15);$("out").onclick=()=>zoom(1/1.15);$("home").onclick=view;
node.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.001));};
node.onkeydown=e=>{
  const dir={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key];
  if(dir){organ.turn(...dir);e.preventDefault();}
  if(e.key==="+"||e.key==="=")zoom(1.15);
  if(e.key==="-")zoom(1/1.15);
  if(e.key==="Home")view();
};
$("expand").onclick=()=>{
  const big=$("viewer").classList.toggle("big");
  $("expand").innerHTML=icon(big?"shrink":"expand");
  $("expand").title=big?"Exit expanded view":"Expand viewer";
  $("expand").setAttribute("aria-label",$("expand").title);
};
const guide=document.querySelector("dialog");
$("guide").onclick=()=>guide.showModal();
guide.querySelector("button").onclick=()=>guide.close();
document.addEventListener("keydown",e=>{
  if(e.key!=="Escape"||guide.open)return;
  if(!$("info").hidden)focusPart();
  else if(!$("level").hidden)$("volume").click();
  else if($("viewer").classList.contains("big"))$("expand").click();
});
let request,last,linked=false;
function tick(t){
  if(last&&t-last>=32){
    phaseNow=(phaseNow+(t-last)*state.hz/(1000*+$("speed").value))%1;
    last=t;paint();
  }
  if(!last)last=t;
  request=requestAnimationFrame(tick);
}
function run(on){
  running=on;
  cancelAnimationFrame(request);last=0;
  if(running&&visible)request=requestAnimationFrame(tick);
  const btn=$("animate");
  btn.innerHTML=icon(on?"pause":"play");
  btn.title=on?"Pause animation":"Play animation";btn.setAttribute("aria-label",btn.title);
}
$("animate").onclick=()=>{linked=false;run(!running);};
phase.oninput=()=>{linked=false;run(false);phaseNow=+phase.value/1000;paint();};
// Hann-windowed FFT of the actual synthesized buffer, relative to peak.
function fft(){
  const n=4096, offset=Math.round(rate*state.time)-2048, re=new Float64Array(n),im=new Float64Array(n);
  for(let i=0,j=0;i<n;i++){
    re[j]=samples[i+offset]*(.5-.5*Math.cos(2*Math.PI*i/n));
    let bit=n>>1;while(bit&&j&bit){j^=bit;bit>>=1;}j|=bit;
  }
  for(let size=2;size<=n;size*=2){
    for(let i=0;i<size/2;i++){
      const c=Math.cos(2*Math.PI*i/size),d=-Math.sin(2*Math.PI*i/size);
      for(let j=i;j<n;j+=size){
        const k=j+size/2,x=c*re[k]-d*im[k],y=d*re[k]+c*im[k];
        re[k]=re[j]-x;im[k]=im[j]-y;re[j]+=x;im[j]+=y;
      }
    }
  }
  const mag=re.slice(0,Math.floor(5000*n/rate)+1).map((x,i)=>Math.hypot(x,im[i]));
  const peak=Math.max(...mag)||1;
  return mag.map(x=>Math.max(-80,20*Math.log10(x/peak||1e-5)));
}
function chart(){
  if(!samples||!state)return;
  const w=graph.clientWidth,h=graph.clientHeight,dpr=Math.min(2,devicePixelRatio);
  if(!w)return;
  if(graph.width!==Math.floor(w*dpr)||graph.height!==Math.floor(h*dpr)){
    graph.width=w*dpr;graph.height=h*dpr;
  }
  const g=graph.getContext("2d");
  g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);
  const x=tab>=4?62:46,y=10,W=w-x-32,H=h-36, cols=w>710?10:5;
  if(tab===3){
    state.traces ||= edgeTraces(state);
    const span=kymogram(g,x,y,W,H,phaseNow,state.traces);
    const legend="Midpoint · Upper margins · ±"+span+" mm from midline";
    if($("klabel").textContent!==legend)$("klabel").textContent=legend;
    graph.setAttribute("aria-label","Midpoint motion. Left fold above, right below.");
    return;
  }
  let data,top,bottom,unit,end;
  const event=tab===0&&state.gesture;
  graph.style.cursor=event||state.on&&tab!==0&&tab!==2?"crosshair":"default";
  if(event){
    // Keep the min/max envelope at screen resolution for short bursts.
    end=2;unit="s";top=1;bottom=-1;
    const count=Math.floor(W);
    data=new Float32Array(count*2);
    for(let i=0;i<samples.length;i++){
      const bin=2*Math.floor(i*count/samples.length);
      data[bin]=Math.min(data[bin],samples[i]);data[bin+1]=Math.max(data[bin+1],samples[i]);
    }
  }else if(tab===0){
    end=50;unit="ms";data=samples.subarray(Math.round(rate*(state.time-.025)),Math.round(rate*(state.time+.025))+1);
    top=Math.ceil(Math.max(.04,...data.map(Math.abs))*10)/10;bottom=-top;
  }else if(tab>=4){
    data=tab===4?state.flows:state.pressures;
    const step=tab===4?100:.1;
    top=step*Math.ceil(Math.max(.01,...data)/step);
    bottom=step*Math.floor(Math.min(0,...data)/step);
    end=100;unit="%";
  }else if(tab===1){
    data=state.areas;top=4*Math.ceil(Math.max(1,...data)/4);bottom=0;end=100;unit="%";
  }else{
    data=spectrum||=fft();top=0;bottom=-80;end=5;unit="kHz";
  }
  if(!state.on&&unit==="%"){unit="ms";end=10;}
  g.font="12px Arial";g.fillStyle="#91a5b7";g.textAlign="center";g.lineWidth=1;
  for(let j=0;j<=cols;j++){
    const a=x+W*j/cols;
    g.strokeStyle="#263341";g.beginPath();g.moveTo(a,y);g.lineTo(a,y+H);g.stroke();
    g.fillText((end*j/cols)+(j===cols?" "+unit:""),a,h-5);
  }
  g.textAlign="right";
  for(let j=0;j<=4;j++){
    const a=y+H*j/4;
    g.strokeStyle=j===2&&tab===0?"#3e5061":"#263341";
    g.beginPath();g.moveTo(x,a);g.lineTo(x+W,a);g.stroke();
    const value=+(top-(top-bottom)*j/4).toFixed(2);
    g.fillText(j===0&&tab>0?value+[""," mm²"," dB",""," mL/s"," kPa"][tab]:value,x-6,a+4);
  }
  if(tab===2&&!state.source){
    g.save();
    g.setLineDash([3,5]);g.strokeStyle="#ffb88a90";
    g.textAlign="center";g.fillStyle="#ffc296";
    state.fm.forEach((value,i)=>{
      const a=x+W*value/5000;
      const offset=(W<600&&i===1)?17:0;
      g.fillText("F"+(i+1),a,y+9+offset);
      g.beginPath();g.moveTo(a,y+14+offset);g.lineTo(a,y+H);g.stroke();
    });
    g.restore();
  }
  g.beginPath();
  const Y=v=>y+H*(top-v)/(top-bottom);
  for(let i=0;i<data.length;i++)g.lineTo(x+W*i/(data.length-1),Y(data[i]));
  g.lineWidth=1.65;g.lineJoin="round";g.strokeStyle="#58e1cb";g.stroke();
  g.lineTo(x+W,Y(tab?bottom:0));g.lineTo(x,Y(tab?bottom:0));g.closePath();
  g.fillStyle="#42eac51c";g.fill();
  if(event||tab===1||tab>=4){
    const a=x+W*(event?state.time/2:phaseNow);
    g.strokeStyle="#fff";g.beginPath();g.moveTo(a,y);g.lineTo(a,y+H);g.stroke();
    if(!event){
      const value=data[Math.round(phaseNow*511)];
      g.fillStyle="white";g.beginPath();g.arc(a,Y(value),4,0,Math.PI*2);g.fill();
      g.textAlign=phaseNow>.65?"right":"left";
      g.fillText(value.toFixed(tab===4?0:2)+[""," mm²","",""," mL/s"," kPa"][tab],a+(phaseNow>.65?-9:9),y+13);
    }
  }
  graph.setAttribute("aria-label",[event?"Audio amplitude, two seconds":"Audio amplitude, 50 milliseconds","Minimum glottal area in square millimetres","Relative spectrum up to 5 kilohertz in decibels","","Airflow in mL/s","Estimated mean contact pressure in kPa"][tab]);
}
$("save").onclick=exportSignal;
graph.onclick=e=>{
  const left=tab>=4?62:46;
  const k=Math.min(1,Math.max(0,(e.offsetX-left)/(graph.clientWidth-left-32)));
  if(!tab&&state.gesture){$("at").value=2*k;$("at").oninput();return;}
  if(tab===0||tab===2||!state.on)return;
  phase.value=1000*(tab===3?k*3%1:k);phase.oninput();
};
function signal(i){
  $("klabel").hidden=i!==3;
  graph.style.cursor=i===1||i>=3?"crosshair":"default";
  $("save").title=i===0?"Save sound as WAV":"Save "+tabs[i].textContent.toLowerCase()+" as CSV";
  $("save").setAttribute("aria-label",$("save").title);
  tab=i;tabs.forEach((b,j)=>pressed(b,i===j));chart();
}
tabs.forEach((b,i)=>b.onclick=()=>signal(i));
function reset(){
  run(false);audioOff();phaseNow=.45;labels=true;pressed($("labels"),true);
  panel(0);$("layer").selectedIndex=0;if(cam.layer)organ.layer(0);
  $("more").open=false;$("source").selectedIndex=vowel=presets.selectedIndex=views.selectedIndex=0;
  if(!$("level").hidden)$("volume").click();
  $("speed").value=200;signal(0);preset();view();
}
$("reset").onclick=reset;
organ.resize();volume.oninput();reset();
node.__fit=()=>{organ.resize();paint(true);};
new ResizeObserver(node.__fit).observe(node);
new ResizeObserver(chart).observe(graph);
new IntersectionObserver(([entry])=>{graphVisible=entry.isIntersecting;if(graphVisible)chart();}).observe(graph);
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;run(running);
  if(visible)paint(true);
}).observe(node);
document.addEventListener("visibilitychange",()=>{if(document.hidden)audioOff();});
window.addEventListener("pagehide",audioOff);
