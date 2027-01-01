const section=makeSection($("cut"));
const stages=[
  ["Narrowed artery","Plaque leaves a small channel for blood. Compare the diameter loss with the much larger loss of open area.","Position stent →"],
  ["Stent on a balloon","Use ↑ to advance and ↓ to withdraw along the guidewire. Match both white markers to the gold lines.","Expand stent →"],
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
// Device travel is independent of the plaque coordinate. Keep both ends
// in the selected segment and within the magnified cutaway.
function moveStent(step){
  if(S.pci!==1)return;
  $("attempt").textContent="";
  const travel=Math.floor(S.extent*.45);
  const low=Math.max(-travel,S.extent/2-S.position);
  const high=Math.min(travel,100-S.extent/2-S.position);
  S.shift=Math.max(low,Math.min(high,S.shift+step));
  caseState.offset=242*S.shift/S.extent;
  const aligned=S.shift===0;
  $("pullStent").disabled=S.shift===low;
  $("pushStent").disabled=S.shift===high;
  $("alignment").textContent=aligned?"Aligned":S.shift<0?"Advance ↑":"Withdraw ↓";
  $("alignment").classList.toggle("ready",aligned);
  $("next").disabled=stepButtons[2].disabled=!aligned;
  $("next").textContent=aligned?stages[1][2]:"Align stent to expand";
  $("caption").textContent=aligned?"Both markers line up with the treatment zone. Expand when ready.":
    stages[1][1];
  updateSection();redraw=true;
}
$("pullStent").onclick=()=>moveStent(-1);
$("pushStent").onclick=()=>moveStent(1);
function showStage(index,reset=false){
  if(index===2&&(S.pci!==1||S.shift!==0))return;
  if(index===3&&S.pci!==2&&S.pci!==3)return;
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
  $("attempt").textContent="";
  $("deliver").hidden=index!==1;
  position.disabled=extent.disabled=index===1;
  $("next").disabled=false;
  stepButtons[2].disabled=index!==2;
  stepButtons[3].disabled=index<2;
  S.shift=0;
  if(index===1)moveStent(S.position<50?12:-12);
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
