// Nominal superior free-edge coordinates across the middle of the folds.
// Positive x is the patient's left. Repeat the kinematic cycle three times.
function edgeTraces(s){
  const traces=[];
  for(const side of [1,-1]){
    const edge=new Float32Array(769);
    const rest=Voice.rest(s,.5,side);
    for(let i=0;i<edge.length;i++)edge[i]=side*(rest+Voice.opening(s,i/256,side,1));
    traces.push(edge);
  }
  return traces;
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
    g.fillText(i===3?"3 cycles":i,a,y+h+19);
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
    if(tab===1)rows=["phase_fraction,min_area_mm2",...Array.from(state.areas,(v,i)=>[i/512,v])];
    if(tab===2)rows=["frequency_hz,relative_db",...Array.from(spectrum,(v,i)=>[i*rate/4096,v])];
    if(tab===3){
      const [l,r]=state.traces;
      rows=["cycles,left_x_mm,right_x_mm",...Array.from(l,(v,i)=>[i/256,v,r[i]])];
    }
    blob=new Blob([rows.join("\r\n")+"\r\n"],{type:"text/csv"});
  }
  const link=document.createElement("a");
  link.href=URL.createObjectURL(blob);
  link.download="larynx-"+(state.on?state.hz+"Hz-":"unvoiced-")+["voice.wav","area.csv","spectrum.csv","kymogram.csv"][tab];
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}
