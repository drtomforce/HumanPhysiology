"use strict";
const $=id=>document.getElementById(id);
const text=(id,value)=>{const el=$(id);if(el.textContent!==value)el.textContent=value;};
const pressed=(button,on)=>button.setAttribute("aria-pressed",on);
const stages=["airflow","pitch","cases"],tabs=document.querySelectorAll("nav a");
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const model=$("model"),view=$("view"),overlay=$("overlay"),plot=$("plot");
const organ=Larynx(model,identify),cam=organ.cam;
const ink=overlay.getContext("2d"),graph=plot.getContext("2d");
const mint="#60ebd2",gold="#ffda80",violet="#ccadff";
const clamp=(v,l,r)=>Math.max(l,Math.min(v,r));
let mode,s,flowMin=0,flowMax=400,pattern=0,phase=.45,moving=false,shown=true,chartShown=true;
let frame,last=0,streamTime=0,selectedCase=0,reference=false,solved=false;
let audio,source,cue,audioId=0,labels=true;
function stopSound(){
  audioId++;
  if(cue){cue.textContent=cue.dataset.title;cue=null;}
  if(source){source.stop();source.disconnect();source=null;}
  $("listen").lastElementChild.textContent=reference?"Hear reference":"Hear simulation";
}
$("listen").onclick=()=>playSound();
for(const b of $("cues").children){
  b.dataset.title=b.textContent;
  b.onclick=()=>playSound(b,b===$("cues").firstChild?target:+$("slider").value);
}
async function playSound(button,freq){
  if(mic||pending)return;
  if(source&&cue===(button||null))return stopSound();
  stopSound();
  const id=++audioId;
  try{
    audio??=new AudioContext();
    await audio.resume();
    if(id!==audioId)return;
    const samples=Voice.synth(s,44100);
    const buf=audio.createBuffer(1,samples.length,44100);
    for(let i=0;i<samples.length;i++)samples[i]*=.38;
    buf.copyToChannel(samples,0);
    const node=audio.createBufferSource();
    node.buffer=buf;node.connect(audio.destination);
    node.onended=()=>{if(node===source)stopSound();};
    if(button){
      cue=button;cue.textContent="Stop cue";
      node.playbackRate.value=freq/s.hz;
    }else $("listen").lastElementChild.textContent="Stop sound";
    source=node;node.start();
    text("error","");
  }catch{stopSound();text("error","Sound unavailable. You can still use the visual clues.");}
};

const terms=[
  ["Airway","Air travels through this space."],
  ["Epiglottis","This leaf of cartilage helps protect the airway during swallowing."],
  ["Aryepiglottic fold","A ridge along the rim of the larynx."],
  ["False vocal fold","This fold lies above the vibrating true fold."],
  ["True vocal fold","Air drives the two flexible edges. Watch their gap change through the cycle."],
  ["Arytenoid","The paired cartilages move the back ends of the folds."],
  ["Thyroid cartilage","The shield at the front of the larynx."],
  ["Cricoid cartilage","A ring beneath the thyroid cartilage."],
  ["Trachea","This airway connects the larynx to the lungs."],
  ["Glottis","The space between the true vocal folds."],
  ["Vocalis","A muscle in the body of the vocal fold."],
  ["Cricothyroid","Helps stretch the folds and raise pitch."],
  ["Midfold prominence","Compare the contour of the two edges with the reference."],
  ["Subglottis","The airway immediately below the folds."],
  ["Thyroarytenoid","Shortens and thickens the folds."],
  ["Lateral cricoarytenoid","Turns the vocal processes inward."],
  ["Posterior cricoarytenoid","Pulls the folds apart for breathing."],
  ["Interarytenoid","Brings the arytenoids closer together."],
  ["Recurrent laryngeal nerve","Motor supply to the intrinsic muscles shown except the cricothyroid."],
  ["External laryngeal nerve","Supplies the cricothyroid muscle."],
  ["Anterior attachment","The vocal ligaments attach to the thyroid cartilage here."]
];
function identify(id){
  const term=terms[id];
  $("info").hidden=!term;
  if(term){
    $("info").querySelector("b").textContent=term[0];
    $("info").querySelector("p").textContent=term[1];
  }
}
$("info").querySelector("button").onclick=()=>identify();
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("info").hidden){e.preventDefault();identify();}});
// A two-step anatomical demonstration, separate from the mechanical timebase.
let lesson=0,pulse=0;
function endPath(){
  if(!lesson)return;
  lesson=0;pulse=0;
  $("wind").classList.remove("tracing");
  text("pathway","Trace a nerve signal →");
  describeAir();
}
$("pathway").onclick=()=>{
  if(lesson===0){
    stopSound();
    camera(4);setMotion(false);
    lesson=1;pulse=reduced.matches?1:0;
    text("why","A branch of each recurrent laryngeal nerve carries a signal to the posterior cricoarytenoid muscle. Watch the two gold paths.");
    text("pathway","See the folds open →");
    paint();schedule();
  }else if(lesson===1){
    setAir(6);camera(1);lesson=2;
    text("why","These muscles rotate the arytenoid cartilages. The folds spread apart and the airway opens for a breath.");
    text("pathway","Follow air into the lungs →");
    paint();
  }else{
    camera(0);setMotion(!reduced.matches);
  }
  $("wind").classList.toggle("tracing",!!lesson);
  if(innerWidth<=800)model.scrollIntoView({block:"start"});
};
function nerveSignal(){
  // Projected path in the posterior view. Match the two segments in model.js.
  const a=Math.min(1,pulse*1.25),b=Math.max(0,5*pulse-4);
  const x=7+2*a-5*b,y=-24+21*a-3*b;
  ink.strokeStyle=gold;ink.fillStyle="#fff6bb";ink.lineWidth=3;
  ink.shadowColor="#ffba21";ink.shadowBlur=10;
  for(let side=-1;side<=1;side+=2){
    const X=cx+side*x*scale,Y=cy-y*scale;
    ink.beginPath();ink.moveTo(cx+side*7*scale,cy+24*scale);
    if(b)ink.lineTo(cx+side*9*scale,cy+3*scale);
    ink.lineTo(X,Y);ink.stroke();
    ink.beginPath();ink.arc(X,Y,Math.min(7,scale*.86),0,7);ink.fill();
  }
  ink.shadowBlur=0;
}
function camera(i){
  endPath();
  identify();
  view.selectedIndex=i;
  $("labels").hidden=i>1&&i!==4;
  Object.assign(cam,{view:[2,0,1,0,4][i],pitch:[0,72,85,54,0][i],yaw:0,zoom:i===0?.85:1});
  const layer=Math.max(0,i-2);
  if(layer!==cam.layer)organ.layer(layer);
  needsFit=true;organ.refresh();
  paint();
}
view.onchange=()=>camera(view.selectedIndex);
$("home").onclick=()=>camera(mode===0?0:mode===1?1:2);
model.addEventListener("turn",()=>{endPath();identify();view.selectedIndex=5;$("labels").hidden=true;paint();});
model.addEventListener("settle",()=>{needsFit=true;paint();});
model.onkeydown=e=>{
  if(e.key==="Home")$("home").click();
  const dir={ArrowUp:[0,10],ArrowDown:[0,-10],ArrowLeft:[-10,0],ArrowRight:[10,0]}[e.key];
  if(dir){e.preventDefault();organ.turn(...dir);}
};
function setMotion(value){
  moving=value;
  $("play").classList.toggle("running",moving);
  $("play").setAttribute("aria-label",moving?"Pause motion":"Play motion");
  schedule();
}
$("play").onclick=()=>{endPath();setMotion(!moving);paint();};
$("phase").oninput=()=>{
  endPath();setMotion(false);phase=$("phase").value/1000;paint();
};
function setModel(id,params=Voice.presets[id]){
  stopSound();identify();
  s=Voice.solve(Voice.setup(params,id,0,0));
  organ.update(s);
  flowMin=s.breath?Math.min(-200,200*Math.floor(Math.min(...s.flows)/200)):0;
  flowMax=s.breath?0:Math.max(200,200*Math.ceil(Math.max(...s.flows)/200));
  $("phase").disabled=!s.on;
  $("play").disabled=!s.on&&!(mode===0&&s.pressure);
  $("listen").disabled=!s.pressure;
}
const patterns=[...$("patterns").children];
function setAir(id){
  pattern=id;
  $("pressure").value=Voice.presets[id][1];
  $("closure").value=Voice.presets[id][2];
  $("closure").disabled=id===6;
  patterns.forEach(b=>pressed(b,+b.value===id));
  updateAir();
}
function updateAir(){
  endPath();
  const restart=$("play").disabled;
  const p=Voice.presets[pattern].slice();
  p[1]=+$("pressure").value;p[2]=+$("closure").value;
  setModel(pattern,p);
  text("pressureValue",s.pressure+" cmH₂O");
  text("closureValue",s.adduction+"%");
  describeAir();
  text("speed",s.on?"1/200×":"Air only");
  text("key",s.on?"One vibration cycle · mL/s":"10 milliseconds · mL/s");
  if($("play").disabled)setMotion(false);
  else if(restart&&!reduced.matches)setMotion(true);
  paint();
}
patterns.forEach(b=>b.onclick=()=>{setAir(+b.value);camera(0);setMotion(!reduced.matches);});
$("pressure").oninput=$("closure").oninput=updateAir;

// The paths illustrate direction and the pulse of volume flow, not
// computational fluid dynamics. Only draw them on the unrotated section.
let cx,cy,scale,needsFit=true;
$("labels").onclick=()=>{
  labels=!labels;pressed($("labels"),labels);paint();
};
function fitSection(){
  const origin=organ.project(0,0,0);
  cx=origin[0];cy=origin[1];scale=organ.scale;
}
function trails(q){
  const dir=Math.sign(q);
  if(!dir)return;
  const count=clamp(Math.round(Math.abs(q)*.16),5,72);
  const color=dir>0?mint:violet;
  ink.strokeStyle=color;ink.lineCap="round";
  for(let i=0;i<count;i++){
    const u=(i*.618034+streamTime)%1,y=(u*29-14.5)*dir;
    const spread=clamp((Math.abs(y)-1)/8,0,1);
    const width=(s.breath?1.35:.16)+spread*(y<0?4.7:2.6);
    const x=(i*17%53/26-1)*width;
    const X=cx+x*scale,Y=cy-y*scale;
    const length=scale*(.48+.85*(1-spread));
    ink.globalAlpha=.35+.55*(i%9)/8;
    ink.lineWidth=clamp(scale*.21,1.3,3.8);
    ink.beginPath();ink.moveTo(X,Y);
    ink.lineTo(X-x*.12*scale*dir*Math.sign(y),Y+length*dir);ink.stroke();
  }
  ink.globalAlpha=1;
}
function callout(title,dx,dy,offset,side){
  const x=cx+dx*scale,y=cy-dy*scale;
  const small=overlay.clientWidth<520;
  ink.font=(small?"11":"13")+"px Arial";
  const length=ink.measureText(title).width;
  const end=cx+side*Math.min(overlay.clientWidth/2-length-17,scale*(cam.view===4?18:14));
  const edge=y+offset*scale;
  ink.strokeStyle="#c7d7e6";ink.lineWidth=1;
  ink.beginPath();ink.moveTo(x,y);ink.lineTo((end+x)*.5,edge);ink.lineTo(end,edge);ink.stroke();
  ink.beginPath();ink.arc(x,y,3,0,7);ink.fillStyle=mint;ink.fill();
  ink.textAlign=side===1?"left":"right";ink.fillStyle="#fff";
  ink.shadowColor="#000";ink.shadowBlur=5;ink.fillText(title,end+side*6,edge+4);ink.shadowBlur=0;
}
function annotate(){
  if(!labels)return;
  if(cam.view===2){
    callout("Vocal fold",-2,.4,1,-1);
    callout("False fold",5,4,2,1);
    callout("Subglottis",0,-6,-2,1);
  }else if(view.selectedIndex===1){
    callout("Epiglottis",-5,13,0,-1);
    callout("Vocal fold",2,1,1,1);
    callout("Glottis",0,-3,-2,-1);
  }else if(view.selectedIndex===4){
    callout("Recurrent nerve",-8,-13,-2,-1);
    callout("Muscle",4,-6,-2,1);
  }
}
function paint(){
  if(!s)return;
  const k=Math.round(phase*511),q=s.flows[k];
  if(shown){
    organ.draw(phase);
    ink.clearRect(0,0,overlay.clientWidth,overlay.clientHeight);
    if(needsFit){fitSection();needsFit=false;}
    if(mode===0&&cam.view===2)trails(q);
    annotate();
    if(lesson===1)nerveSignal();
    text("legend",lesson===1?"Posterior view · Signal path":lesson===2?"Airway open · Inhalation":mode===0&&cam.view===2?(q>0?"↑ Outward flow":q<0?"↓ Inward flow":"No flow"):
      mode===1?"Illustrative motion · "+(mic?"Mic pitch":"Practice pitch"):
      mode===2&&view.selectedIndex===2?"Patient’s left  ←   →  Right":"Drag to turn · Tap a structure");
    $("phase").value=Math.round(phase*1000);
    text("percent",s.on?Math.round(phase*100)+"%":"—");
  }
  if(mode===0){
    text("flux",Math.round(q)+" mL/s");
    text("area",s.areas[k].toFixed(1)+" mm²");
  }
  if(chartShown)drawGraph(k);
}
function resize(canvas,g){
  const dpr=Math.min(2,devicePixelRatio);
  canvas.width=canvas.clientWidth*dpr;canvas.height=canvas.clientHeight*dpr;
  g.setTransform(dpr,0,0,dpr,0,0);
}
function schedule(){
  const animate=moving&&(shown||chartShown);
  const sampling=mode===1&&!complete;
  const tracing=lesson===1&&pulse<1&&shown;
  if(!frame&&!document.hidden&&(animate||sampling||tracing))
    frame=requestAnimationFrame(tick);
}
let lastDraw=0,lastListen=0;
function tick(now){
  frame=0;
  const dt=last?Math.min(100,now-last):0;
  last=now;
  if(mode===1&&now-lastListen>=45){
    pitchTick(now);lastListen=now;
  }
  if(moving){
    const freq=mode===1?hz:s.hz;
    if(freq)phase=(phase+dt*freq/200000)%1;
    if(mode===0)streamTime=(streamTime+dt*Math.min(.001,Math.abs(s.flows[Math.round(phase*511)])*.000002))%1;
  }
  if(lesson===1&&pulse<1&&shown){
    pulse=reduced.matches?1:Math.min(1,pulse+dt/1800);
    if(pulse===1)paint();
  }
  if(now-lastDraw>=33){
    if(moving||lesson===1)paint();
    else if(mode===1&&chartShown)drawGraph(0);
    lastDraw=now;
  }
  schedule();
}

let mic=null,pending=false,request=0,hz=0,target=0,round=0,complete=false,held=0,armed=false;
let since=0,pitchTime=0;
const historyHz=new Float32Array(120);
const privacy="Optional · Pitch and level stay on this device. No audio is saved or sent.";
function meter(freq){
  hz=freq;
  const ratio=hz/target;
  $("marker").style.left=clamp(50+(ratio-1)*100,0,100)+"%";
  $("marker").hidden=!hz;
  text("pitchValue",hz?Math.round(hz)+" Hz":"—");
  const hit=ratio>=.95&&ratio<=1.05;
  const direction=hz<target?"Try a little higher ↑":"Try a little lower ↓";
  const hint=armed||mic?"Hold it here":"Move slider to begin";
  text("guide",complete?"Three matches!":!hz?"Waiting for a steady pitch":hit?hint:direction);
  return hit;
}
function newTarget(){
  stopSound();armed=false;held=since=0;$("hold").value=0;
  target=Math.round(+$("base").value*[1,1.12,.94][round]);
  historyHz.fill(0);
  text("goal",target+" Hz");
  text("round","Round "+(round+1)+" of 3");
  text("progress",round+" / 3 matched");
  meter(mic?0:+$("slider").value);
  paint();
}
function resetPitch(){
  text("readingLabel",mic?"Mic estimate":"Practice");
  complete=false;$("practice").hidden=!!mic;round=0;$("award").hidden=true;
  $("slider").disabled=false;
  text("startHz",$("base").value+" Hz");
  newTarget();schedule();
}
$("base").oninput=resetPitch;
$("replay").onclick=resetPitch;
$("slider").oninput=()=>{
  stopSound();armed=true;meter(+$("slider").value);
};
function stopMic(message=privacy){
  request++;pending=false;
  if(mic){
    mic.stream.getTracks().forEach(track=>track.stop());
    mic.input.disconnect();mic.analyser.disconnect();
    mic=null;
  }
  pressed($("mic"),false);
  text("mic","Use microphone");
  text("micStatus",message);
  $("practice").hidden=complete;$("inputLevel").hidden=true;
  $("level").value=-80;text("db","");
  text("readingLabel","Practice");
  armed=false;
  historyHz.fill(0);
  $("spectrum").hidden=true;
  bands.clearRect(0,0,128,160);
  if(!complete&&target){meter(+$("slider").value);since=held=0;$("hold").value=0;}
  if(mode===1)paint();
}
$("mic").onclick=async()=>{
  if(pending||mic){stopMic();return;}
  if(complete)resetPitch();
  if(!navigator.mediaDevices?.getUserMedia){
    stopMic("Microphone unavailable. Try HTTPS or localhost, or play with the slider.");return;
  }
  stopSound();
  const id=++request;
  let stream;
  pending=true;armed=false;
  text("mic","Cancel request");text("micStatus","Allow microphone access in your browser, or cancel to keep practicing.");
  try{
    audio??=new AudioContext();
    await audio.resume();
    if(id!==request)return;
    stream=await navigator.mediaDevices.getUserMedia({audio:{autoGainControl:false,noiseSuppression:false},video:false});
    if(id!==request){stream.getTracks().forEach(t=>t.stop());return;}
    const input=audio.createMediaStreamSource(stream),analyser=audio.createAnalyser();
    analyser.fftSize=audio.sampleRate>96000?8192:4096;
    analyser.minDecibels=-90;analyser.maxDecibels=-15;
    analyser.smoothingTimeConstant=0;
    input.connect(analyser);
    const size=analyser.fftSize;
    mic={input,stream,analyser,data:new Float32Array(size),measure:pitchReader(audio.sampleRate,size),
      bins:new Uint8Array(analyser.frequencyBinCount),step:4000*size/(160*audio.sampleRate)};
    $("spectrum").hidden=false;
    stream.getAudioTracks()[0].onended=()=>{if(id===request)stopMic("Microphone disconnected. Try the slider.");};
    pending=false;
    text("mic","Stop microphone");pressed($("mic"),true);
    text("readingLabel","Mic estimate");
    text("micStatus","Listening locally · Estimated pitch and digital level. Anatomy is simulated.");
    $("practice").hidden=true;$("inputLevel").hidden=false;
    newTarget();schedule();
  }catch(e){
    if(stream)stream.getTracks().forEach(t=>t.stop());
    if(id===request)stopMic(e.name==="NotAllowedError"?"Access declined. The practice slider still works.":"No microphone signal available. Try the practice slider.");
  }
};
// Reduce the live FFT to 160 rows of 25 Hz. Retain only the displayed
// colour columns. Leaving the activity also clears the display.
const bands=$("bands").getContext("2d");
const column=bands.createImageData(1,160);
let bandsVisible=false;
new IntersectionObserver(entries=>bandsVisible=entries.at(-1).isIntersecting).observe($("bands"));
function spectrogram(){
  const {bins,step,analyser}=mic;
  analyser.getByteFrequencyData(bins);
  for(let i=0;i<160;i++){
    let v=0;
    for(let k=Math.floor(i*step);k<(i+1)*step;k++)v=Math.max(v,bins[k]);
    const j=4*(159-i);
    column.data[j]=10+v*.45+Math.max(0,v-150)*1.5;
    column.data[j+1]=15+v*v/290;
    column.data[j+2]=36+Math.min(190,v*1.1)-Math.max(0,v-200)*1.7;
    column.data[j+3]=255;
  }
  bands.drawImage($("bands"),-1,0);
  bands.putImageData(column,127,0);
}
function pitchTick(now){
  if(complete)return;
  if(mic){
    const {analyser,data,measure}=mic;
    analyser.getFloatTimeDomainData(data);
    let sum=0;
    for(let i=0;i<data.length;i++)sum+=data[i]*data[i];
    const db=Math.max(-80,Math.round(10*Math.log10(sum/data.length)));
    $("level").value=db;text("db",db+" dBFS");
    armed=true;
    hz=measure(data);
  }
  if(now-pitchTime>=60){
    if(mic&&bandsVisible)spectrogram();
    historyHz.copyWithin(0,1);historyHz[historyHz.length-1]=hz;
    pitchTime=now;
  }
  if(meter(hz)&&armed&&!pending&&now-lastListen<160){
    if(!since)since=now;
    held=now-since;
  }else since=held=0;
  $("hold").value=held;
  if(held>=800){
    if(round<2){round++;newTarget();}
    else{
      complete=true;
      text("progress","3 / 3 matched");text("guide","Three matches!");
      if(mic){stopMic("Well done! Microphone stopped.");text("readingLabel","Last match");}
      stopSound();$("practice").hidden=true;$("slider").disabled=true;
      $("award").hidden=false;
    }
  }
}

const cases=[
  {id:5,title:"The rehearsal",story:"A singer notices a rough voice after rehearsals. Scrub through one cycle. What do the two edges look like?",
    clue:"Look for two small bumps facing each other at the midpoint. Compare the contour with the reference.",
    why:"Paired nodules. Two local bumps change the shape of the gap as the folds meet. This model imposes the bumps on both edges."},
  {id:4,title:"An uneven duet",story:"A teacher describes a weak, airy voice. Compare the two edges from above. Do they move equally far?",
    clue:"Check the R and L travel values. From above, the patient’s left is on your left.",
    why:"Reduced left fold motion. The left edge travels less than the right. A motion difference alone cannot identify its cause."},
  {id:1,title:"The airy vowel",story:"A presenter can hear air escaping through a held vowel. Freeze the smallest gap. Does it ever close?",
    clue:"Look for 100% open time together with equal left and right travel and smooth edges.",
    why:"Symmetric air leak. Both edges move equally but stay separated, so air continues to pass during the whole cycle."}
];
const sides=[new Float32Array(512),new Float32Array(512)];
const compare=[...$("compare").children],answers=[...$("answers").children];
let order=[],index=0,score=0,missed=false;
function setCase(ref){
  reference=ref;setModel(ref?0:cases[selectedCase].id);
  compare.forEach((b,i)=>pressed(b,i===Number(ref)));
  for(let i=0;i<512;i++){
    const a=Voice.opening(s,i/511,-1,1),b=Voice.opening(s,i/511,1,1);
    sides[0][i]=Voice.edge(s,.5,-1,a,b);
    sides[1][i]=Voice.edge(s,.5,1,b,a);
  }
  text("open",Math.round(s.open*100)+"%");
  text("travel",sides.map(v=>(Math.max(...v)-Math.min(...v)).toFixed(2)).join(" / ")+" mm");
  text("key","R · solid mint   /   L · dashed gold");
  paint();
}
compare.forEach((b,i)=>b.onclick=()=>setCase(i===1));
function present(){
  selectedCase=order[index];solved=missed=false;
  const c=cases[selectedCase];
  text("caseNo","Case "+(index+1)+" / 3");
  text("score",score+" / 3 first try");
  text("story",c.title);text("question",c.story);
  $("clue").open=false;$("clue").querySelector("p").textContent=c.clue;
  $("nextCase").hidden=$("feedback").hidden=true;
  answers.forEach(b=>{b.className="";b.disabled=false;});
  phase=.45;setCase(false);camera(2);
  setMotion(!reduced.matches);
}
function startCases(){
  index=score=0;order=[0,1,2];
  for(let i=2;i>=1;i--){
    const j=Math.floor(Math.random()*(i+1));
    [order[i],order[j]]=[order[j],order[i]];
  }
  present();
}
answers.forEach((b,i)=>b.onclick=()=>{
  if(solved)return;
  if(reference)setCase(false);
  $("feedback").hidden=false;
  if(i===selectedCase){
    solved=true;if(!missed)score++;
    answers.forEach(a=>a.disabled=a!==b);
    b.className="correct";
    text("feedback",cases[i].why);
    text("score",score+" / 3 first try");
    $("nextCase").hidden=false;
    text("nextCase",index===2?"Play again · "+score+"/3 first try":"Next case →");
  }else{
    missed=true;b.className="wrong";
    text("feedback",["Look again. Are there bumps on both edges?","Compare both travel values. Is the left smaller?","A symmetric leak needs equal travel and a gap that never closes."][i]);
  }
});
$("nextCase").onclick=()=>{
  if(index===2)startCases();else{index++;present();}
  $("story").scrollIntoView({block:"nearest"});
};

function drawGraph(k){
  const g=graph,w=plot.clientWidth,h=plot.clientHeight;
  const left=46,W=w-left-14,top=12,H=h-34;
  let lo=-.3,hi=.9;
  if(mode===0){
    lo=flowMin;hi=flowMax;
  }else if(mode===1){
    lo=Math.floor(target*.5);hi=Math.ceil(target*1.5);
    for(let i=0;i<historyHz.length;i++){
      const v=historyHz[i];
      if(v&&v<lo)lo=Math.floor(v/20)*20;
      if(v>hi)hi=Math.ceil(v/20)*20;
    }
  }
  const span=hi-lo;
  g.clearRect(0,0,w,h);
  g.font="12px Arial";g.textAlign="right";g.lineWidth=1;
  for(let i=0;i<5;i++){
    const y=top+H*i/4;
    g.fillStyle="#a5bbd1";
    g.fillText(+(hi-span*i/4).toFixed(1),left-9,y+4);
    g.strokeStyle="#2d3b49";g.beginPath();g.moveTo(left,y);g.lineTo(left+W,y);g.stroke();
  }
  if(mode===1){
    g.fillStyle="#ffda8030";
    g.fillRect(left,top+(hi-1.05*target)*H/span,W,.1*target*H/span);
  }
  if(mode===0){
    g.strokeStyle="#f3fbff";const x=left+k*W/511;
    g.beginPath();g.moveTo(x,top);g.lineTo(x,top+H);g.stroke();
  }
  for(let j=0;j<(mode===2?2:1);j++){
    const data=mode===0?s.flows:mode===1?historyHz:sides[j];
    g.strokeStyle=j?gold:mode===1||s.breath?violet:mint;
    g.lineWidth=j?2:2.4;
    g.beginPath();
    let line=false;
    for(let i=0;i<data.length;i++){
      const v=data[i];
      if(mode===1&&!v){line=false;continue;}
      const y=top+H*clamp((hi-v)/span,0,1);
      const x=left+W*i/(data.length-1);
      if(line)g.lineTo(x,y);else g.moveTo(x,y);
      line=true;
    }
    if(j){
      g.setLineDash(dash);g.stroke();g.setLineDash(solid);
    }else g.stroke();
  }
  g.fillStyle="#a5bbd1";
  g.textAlign="left";g.fillText(mode===1?"Earlier":"0",left,h-2);
  g.textAlign="right";g.fillText(mode===1?"Now":s.on?"100%":"10 ms",w-14,h-2);
  if(mode===2){
    g.fillStyle="#fff";const x=left+k*W/511;
    g.fillRect(x,top,1,H);
  }
}
const dash=[8,6],solid=[];
plot.onclick=e=>{
  if(mode===1||!s.on)return;
  $("phase").value=1000*clamp((e.offsetX-46)/(plot.clientWidth-60),0,1);
  $("phase").oninput();
};
// The Go deeper note of each activity. Sources are in the fact-check ledger, page "experiments".
const notes=[
`<p>The model finds the flow from Q = 0.69 A √(2P/ρ). Q is the flow, A the gap, P the pressure and ρ the density of air, 1.2 kg/m³. At 7 cmH₂O (686 Pa), a gap of 10 mm² lets through about 230 mL/s. Half the gap means half the flow. Half the pressure across the same gap still leaves 71%.</p>
<p>Air has mass, so the flow lags slightly behind the gap. When the folds do not close completely, the voice is often weak or breathy (<a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5412481/">Zhang 2016</a>). The trails show direction and pulsing only. They are not a calculation of how the air swirls.</p>
<p>To breathe in, the posterior cricoarytenoid opens the folds. It is the only muscle of the larynx that does (<a href="https://pubmed.ncbi.nlm.nih.gov/12671414/">Maranillo 2003</a>). Its nerve takes a long way round. The left one loops under the aorta, the right one under the subclavian artery.</p>`,
`<p>The gold band is within 5% of the target, or about 0.85 of a semitone either way. The second target is 12% above the first, close to two semitones. The third is 6% below it, about one.</p>
<p>The microphone estimate uses a simple form of the YIN method. It shifts the sound against a copy of itself. The shortest shift T at which the two match well is the period, and F = 1/T (<a href="https://doi.org/10.1121/1.1458024">de Cheveigné 2002</a>). Noise, a second voice or strong overtones can put it an octave out. The level is in decibels below the loudest signal the microphone can record, so it does not measure loudness in the room.</p>
<p>Pressure matters too. In one model, more pressure alone raised the pitch by up to 20 Hz per kPa, which is about 10 cmH₂O (<a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5412481/">Zhang 2016</a>). In a study of 40 people, trained singers matched pitches better, and people without training differed a lot from each other (<a href="https://doi.org/10.1016/j.jvoice.2009.10.010">Estis 2011</a>).</p>`,
`<p>Nodules may form where the tissue is strained. In a computer model, some patterns of vibration put high stress on the middle of the fold. Once there was a lump, the shearing stress was high at its base (<a href="https://doi.org/10.1177/000348949810700711">Jiang 1998</a>).</p>
<p>A fold that hardly moves often has a damaged nerve. Among 291 hospital patients with a paralysed fold, surgery was the cause in 40%, most often on the thyroid, and a tumour in 30%, most often in the lung (<a href="https://doi.org/10.1159/000099226">Chen 2007</a>). In a mathematical model, a large enough difference in tension between the sides made the vibration irregular, even chaotic (<a href="https://doi.org/10.1121/1.412061">Steinecke 1995</a>).</p>
<p>Open time is the share of the cycle in which any gap remains. Stroboscopy builds its slow picture from many cycles, so it can misjudge how regular a voice is. High-speed recording shows each cycle (<a href="https://pubmed.ncbi.nlm.nih.gov/19289706/">Kendall 2009</a>).</p>`
];
function route(){
  endPath();
  stopSound();stopMic();
  mode=Math.max(0,stages.indexOf(location.hash.slice(1)));
  document.body.className=stages[mode];
  tabs.forEach((t,i)=>{
    if(i===mode)t.setAttribute("aria-current","page");else t.removeAttribute("aria-current");
  });
  ["wind","match","files"].forEach((id,i)=>$(id).hidden=i!==mode);
  text("error","");
  $("listen").hidden=mode===1;
  graph.clearRect(0,0,plot.width,plot.height);
  text("speed",mode===1?"Pitch ÷ 200":"1/200×");
  text("chartTitle",["Airflow through the glottis","Pitch history","Edge displacement · mm"][mode]);
  text("explain",[
    "Positive flow leaves the lungs. Negative flow enters them. Trails illustrate direction and pulsing. Select a point on the trace to freeze a voiced cycle.",
    "The gold band is within 5% of the target. Gaps mean no clear pitch. The folds in the picture are simulated and move at the pitch shown.",
    "The lines follow the middle of each fold’s upper edge. Zero is the midline, and a negative value means the edge crossed it. Travel is how far the edge moves. Open time counts any gap along the folds. These fictional cases cannot diagnose a condition."
  ][mode]);
  $("more").innerHTML=notes[mode];
  plot.setAttribute("aria-label",$("chartTitle").textContent);
  phase=.45;
  if(mode===0){setAir(0);camera(0);}
  if(mode===1){
    setModel(0);resetPitch();camera(1);
    text("key","Hz · gold target band");
  }
  if(mode===2)startCases();
  setMotion(!reduced.matches);
  paint();
}
window.addEventListener("hashchange",route);
function cleanup(){
  stopSound();
  if(pending||mic)stopMic("Microphone stopped when you left this page.");
  cancelAnimationFrame(frame);frame=0;last=0;
}
document.addEventListener("visibilitychange",()=>document.hidden?cleanup():schedule());
window.addEventListener("pagehide",cleanup);
window.addEventListener("pageshow",schedule);
reduced.addEventListener("change",()=>{if(reduced.matches)setMotion(false);});
organ.resize();
resize(overlay,ink);resize(plot,graph);route();
new ResizeObserver(()=>{organ.resize();resize(overlay,ink);needsFit=true;paint();}).observe(model);
new ResizeObserver(()=>{resize(plot,graph);paint();}).observe(plot);
new IntersectionObserver(entries=>{
  shown=entries.at(-1).isIntersecting;
  if(shown)paint();
  schedule();
}).observe(model);
new IntersectionObserver(entries=>{
  chartShown=entries.at(-1).isIntersecting;
  if(chartShown)paint();
  schedule();
}).observe(plot);

function describeAir(){
  text("why",!s.pressure?"No pressure difference, no flow. Raise the pressure to supply energy.":
    s.breath?"Inhalation reverses the flow. The folds spread apart and air travels toward the lungs.":
    !s.on?"No sustained vibration here. Try 7 cmH₂O and 80% closure.":
    s.open===1?"Some air slips through all cycle. Bring the folds closer and look for a flat stretch at zero flow.":
    "The folds meet during part of each cycle. Freeze the trace at zero flow, then open the gap again.");
}
