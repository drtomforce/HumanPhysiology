const fork=$("fork"),position=$("position"),extent=$("extent");
function place(){
  const span=+extent.value, margin=span/2+1;
  S.extent=span;
  S.position=Math.max(margin,Math.min(100-margin,+position.value));
  position.value=S.position;
  m.syncOccl();
  const v=m.vessels.find(v=>v.id===S.occl);
  const forks=m.vessels.filter(c=>c.parent===v&&!["ladMid","ladDist","rcaDist"].includes(c.id)).sort((a,b)=>a.origin-b.origin);
  const watch=fork.value;
  fork.replaceChildren();
  $("ticks").replaceChildren();
  for(const branch of forks){
    const percent=(branch.origin*100).toFixed(1)+"%";
    fork.add(new Option(branch.name+" · "+percent,branch.id));
    const tick=document.createElement("b");
    tick.style.left=branch.origin*100+"%";
    tick.dataset.id=branch.id;
    $("ticks").append(tick);
  }
  if(forks.some(c=>c.id===watch))fork.value=watch;
  else if(v.id==="ladProx")fork.value="d1";
  else if(forks.some(c=>c.zone==="covered"))fork.value=forks.find(c=>c.zone==="covered").id;
  fork.parentElement.hidden=!forks.length;
  const band=$("rail").firstElementChild;
  band.style.left=(S.position-span/2)+"%";
  band.style.width=span+"%";
  $("positionText").textContent=S.position+"%";
  position.setAttribute("aria-valuetext",S.position+"% along "+v.name);
  $("trackTitle").textContent=v.name+" · "+(S.position-span/2)+"–"+(S.position+span/2)+"%";
  describeFork();
}
function describeFork(){
  const v=m.vessels.find(v=>v.id===fork.value);
  for(const b of $("ticks").children)b.classList.toggle("chosen",b.dataset.id===fork.value);
  S.watch=v?.id;
  // The cutaway magnifies the treatment interval, with the same longitudinal
  // scale on either side. An off-screen opening is omitted, never moved.
  caseState.forkX=v?119+242*(v.origin-S.site.start)/(S.site.end-S.site.start):null;
  caseState.forkZone=v?.zone;
  caseState.forkName=v?.label||v?.name;
  if(!v){
    $("forkText").textContent="No branch openings on this segment.";
    return;
  }
  const inflation=S.pci===2;
  const detail={
    upstream:["Before the stent",inflation?"Forward supply is preserved.":"This opening is clear of the balloon."],
    covered:["Inside the span",inflation?"The balloon covers this opening.":S.pci===3?"The branch stays open through the mesh.":"The mesh will cross this opening."],
    downstream:["Beyond the stent",inflation?"Forward supply is interrupted.":"The opening lies beyond the mesh."]
  }[v.zone];
  $("forkText").innerHTML="<strong>"+detail[0]+"</strong> · "+detail[1];
  fork.setAttribute("aria-label","Track branch opening, "+v.name);
}
function detailView(on){
  camera.detail=on;
  camera.zoom=1;
  $("locate").setAttribute("aria-pressed",on);
  $("locate").textContent=on?"Overview":"Close-up";
  redraw=true;
}
$("locate").onclick=()=>detailView(!camera.detail);
fork.onchange=()=>{describeFork();m.focusPart("");redraw=true;};
function reposition(){
  place();
  stHistory.length=0;
  H.refreshSupply(true);m.step(0);
  redraw=true;
}
position.oninput=extent.onchange=reposition;
