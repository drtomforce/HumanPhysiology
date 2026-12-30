// Sample the cycles immediately before and after the inspected cycle.
function edgeTraces(s){
  return [1,-1].map(side=>Float32Array.from({length:769},(_,i)=>{
    const phase=i/256-1;
    return side*Voice.edge(s,.5,side,Voice.opening(s,phase,side,1),Voice.opening(s,phase,-side,1));
  }));
}

function kymogram(g,x,y,w,h,position,traces){
  const mid=y+h/2;
  const max=Math.max(2,Math.ceil(Math.max(...traces[0],-Math.min(...traces[1]))));
  const displacement=h/(2*max);
  g.fillStyle="#0a1119";g.fillRect(x,y,w,h);
  g.fillStyle="#adbece";g.font="12px Arial";g.textAlign="right";
  g.fillText("L",x-10,y+11);g.fillText("R",x-10,y+h);
  g.fillText("0",x-10,mid+4);
  for(const [j,line] of traces.entries()){
    const top=j===0?y:y+h;
    const grad=g.createLinearGradient(0,top,0,mid);
    grad.addColorStop(0,"#ab5454");grad.addColorStop(.58,"#ffbe95");grad.addColorStop(1,"#fff4d8");
    g.beginPath();g.moveTo(x,top);
    for(let i=0;i<line.length;i++)g.lineTo(x+w*i/(line.length-1),mid-displacement*line[i]);
    g.lineTo(x+w,top);g.fillStyle=grad;g.fill();
  }
  g.textAlign="center";g.fillStyle="#adbece";
  for(let i=0;i<=3;i++){
    const a=x+i*w/3;
    g.strokeStyle="#17252a88";g.beginPath();g.moveTo(a,y);g.lineTo(a,y+h);g.stroke();
    g.fillText(state.on?(i===3?"3 cycles":i):(i===3?"30 ms":10*i),a,y+h+19);
  }
  const cursor=x+w*(1+position)/3;
  g.fillStyle="#45efd3";g.fillRect(cursor-1,y,2,h);
  return max;
}

function wav(samples,rate){
  const data=new ArrayBuffer(44+2*samples.length);
  const bytes=new DataView(data);
  const text=(at,s)=>[...s].forEach((ch,i)=>bytes.setUint8(at+i,ch.charCodeAt(0)));
  const word=(at,n)=>bytes.setUint16(at,n,true);
  const size=(at,n)=>bytes.setUint32(at,n,true);
  text(0,"RIFF");size(4,data.byteLength-8);text(8,"WAVEfmt ");size(16,16);
  word(20,1);word(22,1);size(24,rate);size(28,rate*2);word(32,2);word(34,16);
  text(36,"data");size(40,data.byteLength-44);
  for(let i=0;i<samples.length;i++)bytes.setInt16(44+2*i,Math.round(samples[i]*32767),true);
  return new Blob([data],{type:"audio/wav"});
}

function exportSignal(){
  if(timer)generate();
  let blob;
  if(tab===0)blob=wav(samples,rate);
  else{
    let rows;
    const axis=state.on?"phase_fraction,":"time_ms,",dt=(state.on?1:10)/512;
    if(tab===1)rows=[axis+"min_area_mm2",...Array.from(state.areas,(v,i)=>[i*dt,v])];
    if(tab>=4)rows=[axis+(tab===4?"flow_ml_s":"contact_kpa"),
      ...Array.from(tab===4?state.flows:state.pressures,(v,i)=>[i*dt,v])];
    if(tab===2)rows=["frequency_hz,relative_db",...Array.from(spectrum,(v,i)=>[i*rate/4096,v])];
    if(tab===3){
      const [l,r]=state.traces;
      rows=[(state.on?"cycles":"time_ms")+",left_x_mm,right_x_mm",...Array.from(l,(v,i)=>[i*(state.on?1:10)/256,v,r[i]])];
    }
    blob=new Blob([rows.join("\r\n")+"\r\n"],{type:"text/csv"});
  }
  const link=document.createElement("a");
  link.href=URL.createObjectURL(blob);
  link.download="larynx-"+(state.on?state.hz.toFixed(1)+"Hz-":"unvoiced-")+["voice.wav","area.csv","spectrum.csv","kymogram.csv","flow.csv","contact.csv"][tab];
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}
// Sagittal teaching schematic of the articulatory controls. F1 and F2
// share the settings, they are not derived from this outline.
function articulators(){
  const canvas=$("mouth"),g=canvas.getContext("2d");
  g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,290,132);
  const [front,jaw,velum]=state.p.slice(18);
  const y=77+[15,6,0,9,3][vowel]+jaw*.4;
  const tip=[95,76,61,97,96][vowel]-front*.55;
  const h=[35,14,0,20,2][vowel]+jaw*.28;
  const vel=velum*.32;
  function path(d,c,stroke="#ffd8b550"){
    const p=new Path2D(d);g.fillStyle=c;g.fill(p);g.strokeStyle=stroke;g.stroke(p);
  }
  path("M28 52Q55 36 61 14Q97 5 147 16Q177 23 173 56V124H130V103Q93 111 51 98L45 73L56 52Z","#725054");
  path("M40 47Q80 17 111 24Q165 20 164 54V124H144V93L36 "+y+"V68Q94 39 135 57Q147 50 135 43Q97 28 40 47","#0a1119");
  path("M45 67Q88 36 129 51L122 57Q82 47 50 74Z","#e8cfae");
  path("M42 "+y+"Q96 "+(y+12)+" 139 102L134 112Q68 "+(y+23)+" 42 "+(y+5)+"Z","#d3b798");
  path("M124 50Q147 "+(31+vel)+" 165 "+(43+vel)+"L161 "+(49+vel)+"Q148 "+(45+vel)+" 121 57Z","#e99a83");
  path("M55 "+(y-1)+"Q"+(tip-20)+" "+(55+h)+" "+tip+" "+(57+h)+"Q146 "+(55+h)+" 142 110Q105 104 55 "+(y-1),"#cf7367");
  g.font="11px Arial";g.fillStyle="#c6d6e0";
  for(const [x,a,b,t] of [[151,44+vel,19,"Soft palate"],[105,83+h*.42,85,"Tongue"],[78,y+10,114,"Jaw"]]){
    g.strokeStyle="#99cfc4";g.beginPath();g.moveTo(x,a);g.lineTo(181,b);g.lineTo(192,b);g.stroke();
    g.fillText(t,198,b+4);
  }
}
