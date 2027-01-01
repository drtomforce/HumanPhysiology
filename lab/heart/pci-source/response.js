// Plot current model outputs against actual simulation timestamps. A compact
// second history retains the procedure after it leaves the 1.5 s ECG strip.
$("trendPlay").onclick=()=>play(state.paused);
const trend=[],chart=$("trend"),pen=chart.getContext("2d");
const windowSeconds=24, rowColours=["#55e4cb","#89bfff","#ffc278"];
for(const lead of leadNames)$("leadPick").add(new Option(lead,lead));
$("leadPick").value="V5";
$("leadPick").onchange=()=>{redraw=true;};
function pushTrend(sample){
  if(trend.length && sample.time-trend.at(-1).time<.07)return;
  const sd=H.supply();
  trend.push({...sample,forward:sd.forwardRatio,pressure:sd.ffr,balloon:S.balloon});
  while(trend.length>1&&trend[1].time<S.t-windowSeconds)trend.shift();
}
let chartWidth=0,chartHeight=0;
function sizeChart(){
  const rect=chart.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);
  chartWidth=rect.width;chartHeight=rect.height;
  chart.width=Math.round(chartWidth*d);chart.height=Math.round(chartHeight*d);
  pen.setTransform(d,0,0,d,0,0);
  redraw=true;
}
new ResizeObserver(sizeChart).observe(chart);
sizeChart();
function drawTrend(){
  const w=chartWidth,h=chartHeight,lead=$("leadPick").value;
  if(!w||!h)return;
  const sd=H.supply(),st=H.stFor(lead);
  const write=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value;};
  write("supplyNow",Math.round(100*sd.forwardRatio)+"%");
  write("pressureNow",sd.ffr.toFixed(2));
  write("stNow",(st>0?"+":"")+st.toFixed(2)+" mV");
  const height=h-23,r=height/3,dx=(w-10)/windowSeconds;
  const at=t=>w-5+(t-S.t)*dx;
  const y=(s,i)=>r*i+6+(r-12)*(i===0?1-s.forward:i===1?1-s.pressure:.5-s.values[lead]/.8);
  pen.clearRect(0,0,w,h);
  pen.fillStyle="#0d1721";pen.fillRect(0,0,w,height);
  pen.fillStyle="#6aabf938";
  let start=null;
  for(const s of trend){
    if(s.balloon>0 && start===null)start=s.time;
    if(s.balloon===0 && start!==null){
      pen.fillRect(at(start),0,at(s.time)-at(start),height);
      start=null;
    }
  }
  if(start!==null)pen.fillRect(at(start),0,w-at(start),height);
  pen.font="11px system-ui";pen.textAlign="center";
  pen.strokeStyle="#263747";pen.lineWidth=1;pen.beginPath();
  for(let t=0;t<=windowSeconds;t+=w<440?8:4){
    const x=at(S.t-t);
    pen.moveTo(x,0);pen.lineTo(x,height);
    pen.fillStyle="#9fb4c9";pen.fillText(t?"−"+t+" s":"Now",Math.min(w-15,Math.max(17,x)),h-6);
  }
  for(const yy of [r,r*2,r*2.5]){pen.moveTo(0,yy);pen.lineTo(w,yy);}
  pen.stroke();
  for(let i=0;i<3;i++){
    pen.strokeStyle=rowColours[i];pen.lineWidth=1.8;pen.beginPath();
    for(const s of trend)pen.lineTo(at(s.time),y(s,i));
    const last=y({forward:sd.forwardRatio,pressure:sd.ffr,values:{[lead]:st}},i);
    pen.lineTo(w-5,last);pen.stroke();
    pen.fillStyle=rowColours[i];pen.beginPath();pen.arc(w-5,last,3,0,Math.PI*2);pen.fill();
  }
}
