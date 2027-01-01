const section=makeSection($("cut"));
const stages=[
  ["Narrowed artery","Plaque leaves a small channel for blood. Compare the diameter loss with the much larger loss of open area.","Show delivery →"],
  ["Stent on a balloon","A guidewire crosses the narrowing. A folded balloon carries the thin metal mesh into position.","Expand stent →"],
  ["Balloon inflated","The balloon briefly interrupts forward flow. Watch the ECG as the heart continues to beat. Deflation is automatic.","Deflate now →"],
  ["Stent in place","The mesh supports a wider channel. Plaque remains in the wall. Blood flow can improve even while ECG changes persist.","Compare before ↺"]
];
const stepButtons=[...document.querySelectorAll("#steps button")];
const caseState={stage:0,before:80,after:10,progress:1,phase:0,markers:true};
const anatomyViews={ladProx:"front",ladMid:"front",lm:"front",rcaProx:"front",rcaDist:"back",pda:"back",lcx:"left",om:"left",d1:"front"};

const area=p=>Math.round((1-p/100)**2*100);
const pct=p=>p+"%";
function updateSection(){
  const v=m.vessels.find(v=>v.id===S.occl);
  if(!v)return;
  caseState.phase=v.offset/.23;
  caseState.markers=camera.flow;
  section(caseState);
}
function showStage(index,reset=false){
  const prev=caseState.stage, before=parseInt($("stenIn").value),after=parseInt($("result").value);
  Object.assign(caseState,{before,after,stage:index});
  S.pci=index;
  S.occl=$("stenWhere").value;
  S.sten=index===3?after:before;
  place();
  setClock(index,prev);
  if(reset || index<prev || index===0)restartBaseline();
  else H.refreshSupply(false);
  if(reset){
    detailView(false);
    camera.tree="all";$("layer").value="all";
    m.view(anatomyViews[S.occl]);
    m.focusPart("");
  }
  m.step(0);
  const [title,caption,next]=stages[index];
  $("stageTitle").textContent=title;
  $("caption").textContent=caption;
  $("cut").setAttribute("aria-label",$("stenWhere").selectedOptions[0].textContent+". "+title+". "+caption);
  $("next").textContent=next;
  $("duration").disabled=index===2;
  updateTimer();
  $("narrow").innerHTML=pct(before)+(index===3?' → <em>'+pct(after)+'</em>':index===2?' initially':'');
  $("area").innerHTML=index===2?'Occupied':pct(area(before))+(index===3?' → <em>'+pct(area(after))+'</em>':'');
  $("stageNote").textContent=index===2?"Balloon inflation · Illustrative timing":"Last 1.5 s · Each lead ends at the current beat";
  for(const [i,b] of stepButtons.entries()){
    b.setAttribute("aria-pressed",i===index);
    b.classList.toggle("done",i<index);
  }
  updateSection();
  redraw=true;
}
for(const [i,b] of stepButtons.entries())b.onclick=()=>{if(i!==caseState.stage)showStage(i);};
$("next").onclick=()=>showStage((caseState.stage+1)%4);
$("restart").onclick=()=>showStage(0,true);
$("stenIn").onchange=$("stenWhere").onchange=()=>showStage(0,true);
$("result").onchange=()=>{
  caseState.after=parseInt($("result").value);
  if(S.pci===3)showStage(3);
  redraw=true;
};

const stHistory=[];
const leadNames=sim.GRID12.flat();
function recordST(){
  const t=S.t;
  if(stHistory.length && t===stHistory.at(-1).time)return;
  if(stHistory.length && t-stHistory.at(-1).time<.02)return;
  const values={};
  for(const lead of leadNames)values[lead]=H.stFor(lead);
  stHistory.push({time:t,values});
  pushTrend(stHistory.at(-1));
  while(stHistory.length>1&&stHistory[1].time<t-1.6)stHistory.shift();
}
