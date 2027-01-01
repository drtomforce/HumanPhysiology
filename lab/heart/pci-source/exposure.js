// Fixed playback examples, independent of eGFR. Neither contrast planning
// nor X-ray output is a clinical calculation.
const exposure=(()=>{
  const cases=$("patient"),ledger=$("ledger"),review=$("overTarget");
  const totals={volume:0,seconds:0,runs:0};
  const shots={puff:2,cine:6};
  const still=document.createElement("canvas");
  let last=null,pending=null;
  const text=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s;};
  function timer(){
    const sec=Math.floor(totals.seconds);
    const clock=[Math.floor(sec/60),sec%60].map(n=>String(n).padStart(2,"0")).join(":");
    text("beamTime",clock);
    text("kerma",(totals.seconds*.2+totals.runs*4).toFixed(1)+" mGy");
  }
  function report(){
    const target=Number(cases.value),remaining=target-totals.volume;
    text("contrastUsed",totals.volume+" / "+target+" mL");
    text("contrastLeft",remaining<0?-remaining+" mL over target":remaining===0?"Target reached":remaining+" mL left");
    $("quantity").classList.toggle("warn",remaining<=target*.2);
    $("meter").firstElementChild.style.width=Math.min(100,totals.volume/target*100)+"%";
    text("runs",String(totals.runs));
    cases.disabled=totals.volume>0;
    timer();
  }
  // Keep compressed thumbnails for comparisons and only one large still.
  const thumb=document.createElement("canvas");
  function displayImage(id,row){
    const figure=$(id);
    figure.hidden=!row;
    if(!row)return;
    const img=figure.querySelector("img");
    img.src=row.dataset.frame;
    figure.querySelector("figcaption").textContent=row.dataset.caption;
  }
  function compare(row){
    displayImage("reference",row);
    for(const entry of ledger.children)entry.querySelector("button").setAttribute("aria-pressed",entry===row);
  }
  function savePreview(row,info){
    thumb.width=440;thumb.height=Math.round(440*still.height/still.width);
    thumb.getContext("2d").drawImage(still,0,0,thumb.width,thumb.height);
    row.dataset.frame=thumb.toDataURL("image/jpeg",.87);
    row.dataset.caption="#"+ledger.childElementCount+" · "+info.view+" · "+info.label;
    row.dataset.match=info.match;
    row.dataset.stage=info.stage;
    const prior=row.nextElementSibling;
    if(prior)prior.querySelector("button").disabled=false;
    const matches=[...ledger.children].filter(entry=>entry!==row&&entry.dataset.match===info.match);
    const match=matches.find(entry=>entry.dataset.stage==="Before")||matches[0];
    displayImage("latest",row);
    compare(match||prior);
    $("comparison").hidden=false;
  }
  function record(info,canvas){
    const ml=shots[info.kind];
    totals.volume+=ml;
    if(info.kind==="cine")totals.runs++;
    last=info;
    const scale=Math.min(1,960/Math.max(canvas.width,canvas.height));
    still.width=Math.round(canvas.width*scale);still.height=Math.round(canvas.height*scale);
    still.getContext("2d").drawImage(canvas,0,0,still.width,still.height);
    const row=document.createElement("div"),name=document.createElement("span");
    const detail=document.createElement("small"),amount=document.createElement("strong");
    const button=document.createElement("button");
    button.textContent="Compare";button.disabled=true;
    button.onclick=()=>compare(row);
    name.textContent="#"+(ledger.childElementCount+1)+" · "+info.label;
    detail.textContent=info.view+" · "+info.kind+" · "+info.result;
    amount.textContent="+"+ml+" mL";
    name.append(detail);row.append(name,amount,button);ledger.prepend(row);
    savePreview(row,info);
    report();
  }
  function request(kind,acquire){
    if(totals.volume+shots[kind]<=+cases.value){acquire();return;}
    pending=acquire;
    text("limitMessage","This "+shots[kind]+" mL injection would bring the total to "+
      (totals.volume+shots[kind])+" mL against the "+cases.value+" mL example target.");
    review.showModal();
  }
  $("allowRun").onclick=()=>{const fn=pending;pending=null;fn?.();};
  review.onclose=()=>{pending=null;};
  $("historyBtn").onclick=()=>{
    text("patientInfo",cases.selectedOptions[0].textContent+" · eGFR in mL/min/1.73 m²");
    text("caseTotal",ledger.childElementCount+" injections · "+totals.volume+" mL · "+totals.runs+" cine runs");
    $("caseHistory").showModal();
    ledger.scrollTop=0;
  };
  cases.onchange=report;
  report();
  return {request,record,still,get last(){return last;},
    advance(dt){
      if(dt<=0||document.querySelector("dialog[open]"))return;
      totals.seconds+=dt;
      timer();
    },
    reset(){
      totals.volume=totals.seconds=totals.runs=0;
      last=pending=null;
      ledger.replaceChildren();
      $("comparison").hidden=true;
      for(const img of $("comparison").querySelectorAll("img"))img.removeAttribute("src");
      still.width=thumb.width=0;
      report();
    }
  };
})();
