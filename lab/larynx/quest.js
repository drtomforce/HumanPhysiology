"use strict";
{
  const lesson=$("lesson"),steps=[...lesson.querySelectorAll("article")],trail=[...$("trail").children];
  const next=$("advance"),feedback=$("feedback"),choices=[...$("choices").children];
  let n=-1,answer,target,pick,won,saved,audition,voiced,activation;
  const pair=f=>f.slice(0,2).join(" + ")+" Hz";
  function read(){
    if(n<0||n>4)return;
    const {hz,on,areas,fm}=state,a=areas[Math.round(phaseNow*511)];
    const f=on?hz.toFixed(1)+" Hz":"No pitch";
    const gap=a>0&&a<.01?"<0.01 mm²":a.toFixed(2)+" mm²";
    $("value").textContent=[organ.anatomy[selected]?.[0]||"Tap to choose",f,
      running?"Playing":gap,f,pick?pair(fm):"Choose a vowel"][n];
    if(n===3)$("gauge").style.setProperty("--x",(hz-100)/92*100+"%");
    next.disabled=!won&&[selected<0,false,false,$("tune").hidden,!pick][n];
    if(!won&&feedback.textContent)feedback.textContent="";
    return [selected===4,on,!running&&a===0,Math.abs(+hz.toFixed(1)-target)<=3,pick===answer][n];
  }
  readQuest=read;
  next.onclick=()=>{
    if(won)return start(n+1);
    if(n===2)run(false);
    won=read();
    trail[n].classList.toggle("done",won);
    feedback.classList.toggle("success",won);
    feedback.textContent=steps[n].querySelector(won?".win":".miss").textContent;
    if(won){
      next.textContent=n===4?"See results →":"Next challenge →";
      if(n===3)activation=state.ct;
      if(n===4)$("shape").append($("mouth"));
    }
    next.scrollIntoView({block:"nearest"});
  };
  function start(i){
    n=-1;
    reset();
    $("tract").before($("mouth"));
    $("parameters").insertBefore(inputs[1].parentNode,inputs[2].parentNode);
    $("muscles").prepend(inputs[4].parentNode);
    $("free").hidden=i>=0;
    lesson.hidden=i<0||i===5;
    $("finish").hidden=i!==5;
    $("start").hidden=i>=0;
    $("exit").hidden=i<0;
    $("quest").classList.toggle("active",i>=0);
    trail.forEach((el,j)=>{el.classList.toggle("done",j<i);el.classList.toggle("current",i===j);});
    if(i<0)return;
    $("quest").scrollIntoView({block:"nearest"});
    // Keep the winning pitch through the vowel comparisons and the final clip.
    if(i>=4){
      inputs[4].value=activation;
      if(i===5)vowel=+answer.value;
      presets.selectedIndex=14;
      update(true);
    }
    if(i===5){
      n=i;
      $("result").textContent=vowels[vowel].textContent+" at "+$("freq").textContent;
      $("result").focus({preventScroll:true});
      return;
    }
    steps.forEach((el,j)=>el.hidden=i!==j);
    steps[i].querySelector("details").open=false;
    $("step").textContent="Challenge "+(i+1)+" / 5";
    $("measure").textContent=["Your pick","Pitch","Gap area","Pitch","F1 + F2"][i];
    $("gauge").hidden=i!==3;
    views.selectedIndex=[0,2,1,3,0][i];
    view();
    signal([0,4,1,1,2][i]);
    if(i===1){
      voiced=false;
      $("air").append(inputs[1].parentNode);
      inputs[1].value=0;
      update(true);
    }
    if(i===3){
      $("tension").append(inputs[4].parentNode);
      $("tune").hidden=true;
      $("predict").hidden=false;
      target=150+5*Math.floor(Math.random()*7);
      $("target").textContent=target+" Hz";
      $("gauge").style.setProperty("--goal",(target-100)/92*100+"%");
    }
    if(i===4){
      audition=false;
      answer=choices[Math.floor(Math.random()*3)];
      $("pair").textContent=pair(Voice.vowels[answer.value]);
      choices.forEach(b=>pressed(b,false));
    }
    pick=null;
    n=i;won=false;
    feedback.className="";
    next.textContent=i===2?"Freeze & check":"Check answer";
    read();
    $("step").focus({preventScroll:true});
  }
  for(const b of $("predict").children)b.onclick=()=>{
    $("guess").textContent=b===b.parentNode.firstChild?"You picked higher. Test it!":"You picked lower. Test it!";
    $("predict").hidden=true;
    $("tune").hidden=false;
    inputs[4].focus();
    read();
  };
  $("mystery").onclick=()=>{
    audition=true;
    listen(Voice.synth({...state,fm:Voice.vowels[answer.value]},rate));
  };
  for(const b of choices)b.onclick=()=>{
    if(!playing)audioOff();
    vowels[b.value].click();pick=b;
    if(audition&&!playing)listen(samples.slice());
    choices.forEach(c=>pressed(c,b===c));
    read();
  };
  lesson.oninput=()=>{
    if(n===1){
      // Start slow motion at voice onset. Respect a subsequent manual pause.
      if(state.on&&!voiced&&!running&&!matchMedia("(prefers-reduced-motion: reduce)").matches)run(true);
      voiced=state.on;
    }
    read();
  };
  $("restart").onclick=()=>start(n);
  $("again").onclick=()=>start(0);
  $("clip").onclick=()=>{signal(0);exportSignal();};
  // Keep the original settings separate from the shared simulation buffers.
  $("start").onclick=()=>{
    saved={state:{...state},tab,phaseNow,cam:{...cam},view:views.selectedIndex,labels,
      speed:$("speed").value,more:$("more").open,group:groups.findIndex(b=>b.getAttribute("aria-pressed")==="true")};
    start(0);
  };
  $("exit").onclick=$("explore").onclick=()=>{
    start(-1);
    const s=saved.state;
    s.p.forEach((v,i)=>inputs[i].value=v);
    presets.selectedIndex=s.id;
    vowel=s.vowel;
    $("source").selectedIndex=s.source;
    $("speed").value=saved.speed;
    $("more").open=saved.more;
    $("at").value=s.time;
    phaseNow=saved.phaseNow;
    update(true);
    panel(saved.group);signal(saved.tab);
    $("layer").selectedIndex=saved.cam.layer;
    organ.layer(saved.cam.layer);
    views.selectedIndex=saved.view;
    Object.assign(cam,saved.cam);
    $("layers").hidden=cam.view!==2||saved.view===5;
    $("space").classList.toggle("detail",cam.view!==0);
    if(!saved.labels)$("labels").click();
    camera();
    $("start").focus();
    saved=null;
  };
  $("reset").onclick=()=>n<0?reset():start(n);
}
