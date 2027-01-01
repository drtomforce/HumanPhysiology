// Display times are in simulated seconds. The heart clock is authoritative
// even when the procedure is viewed slowly, paused or off screen.
const ramp=.7;
function setClock(index,previous){
  const animate=!state.paused&&!reduce.matches;
  const expanding=index===2 && animate;
  const withdrawing=index===3 && previous===2 && animate;
  const moving=expanding||withdrawing||(index===1&&previous===0&&animate);
  caseState.start=S.t-(moving?0:ramp);
  caseState.release=index===2?caseState.start+ramp+Number($("duration").value):Infinity;
  caseState.removing=withdrawing;
  syncBalloon(S.t);
}
function syncBalloon(time){
  const elapsed=time-caseState.start;
  const progress=elapsed>=ramp-1e-9?1:Math.max(0,elapsed/ramp);
  caseState.progress=S.pciProgress=progress;
  // Occupancy here means the fraction of the open equivalent diameter
  // excluded by the device. Plaque severity stays independent of it.
  S.balloon=S.pci===2?progress:caseState.removing?Math.max(0,1-progress/.4):0;
  S.withdrawing=caseState.removing && progress<1;
  caseState.closed=S.balloon===1;
}
function advanceCase(dt){
  if(!(dt>0))return;
  const until=S.t+dt;
  while(S.t<until-1e-9){
    if(S.t>=caseState.release-1e-9)showStage(3);
    const end=Math.min(until,caseState.release,S.t+.025);
    syncBalloon(end);
    H.advance(end-S.t);
    recordST();
  }
  if(S.t>=caseState.release-1e-9)showStage(3);
}
function updateTimer(){
  const blocked=S.pci===2, time=Math.max(0,caseState.release-S.t);
  const title=blocked?(caseState.closed?"Balloon inflated":"Expanding balloon"):
    S.withdrawing?"Deflating balloon":stages[S.pci][0];
  const text=blocked?(state.paused?"Paused · ":"")+Math.min(time,+$("duration").value).toFixed(1)+" s left":
    S.pci===3?(S.withdrawing?"Reopening":"Balloon out"):"";
  if($("stageTitle").textContent!==title)$("stageTitle").textContent=title;
  if($("remaining").textContent!==text)$("remaining").textContent=text;
  $("remaining").hidden=!text;
  $("remaining").classList.toggle("released",S.pci===3);
  const description=blocked&&state.paused?"Press Play to continue the heartbeat, ECG and countdown. You can also deflate now.":stages[S.pci][1];
  if($("caption").textContent!==description)$("caption").textContent=description;
  const fill=blocked?Math.min(1,time/+$("duration").value):0;
  $("countdown").style.transform="scaleX("+fill+")";
}
function restartBaseline(){
  // Equilibrate for the chosen lesion only. A paused or relocated balloon
  // must not acquire a fully developed response without elapsed heart time.
  const occupied=S.balloon;
  S.balloon=0;
  H.refreshSupply(true);
  S.balloon=occupied;
  H.refreshSupply(false);
  stHistory.length=0;
  trend.length=0;
  recordST();
}
