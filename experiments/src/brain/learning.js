// Time the press itself. A click fires on release, which is later.
function onPress(button,act){
  button.onpointerdown=e=>{if(e.isPrimary && !e.button) act(e.timeStamp)};
  button.onkeydown=e=>{
    if(e.key!==" " && e.key!=="Enter") return;
    e.preventDefault();
    if(!e.repeat) act(e.timeStamp);
  };
  // Some browsers click when the space bar comes up.
  button.onkeyup=e=>{if(e.key===" ") e.preventDefault()};
  // Assistive technology can click without either.
  button.onclick=e=>{if(!e.detail) act(e.timeStamp)};
}
function median(values){
  const v=[...values].sort((a,b)=>a-b), n=v.length;
  return n?Math.round((v[(n-1)>>1]+v[n>>1])/2):null;
}
// A dot for each go: played, missed or still to come.
function goes(total,hits){
  return Array.from({length:total},(_,i)=>"<span"+(i<hits.length?' class="'+(hits[i]?"hit":"missed")+'"':"")+"></span>").join("");
}
// Kept while the page is open, never stored.
let bestReaction=null, lastReaction=null;

function attention(){
  const GOES=5;
  $("#question").textContent="How fast can you react?";
  task.innerHTML=`
    <p id="rule">Tap the pad to begin. When it turns green, tap again as fast as you can. You get five goes.</p>
    <button id="pad" data-state="idle">Start</button>
    <div class="marks" id="goes" aria-hidden="true"></div>
    <p id="progress" aria-live="polite"></p>
    <div class="fig-tools"><button class="primary" id="trap" hidden>Round 2 · The colour trap</button><button id="skip">Skip to the colour trap</button></div>
    <small>For fun only. Your screen and mouse add to every time, so compare yourself with yourself. The space bar works too.</small>`;
  const pad=$("#pad"), times=[];
  viewer.seeing("●","#1d8a52");
  let state="idle", onset=null, ready=0, timer;
  function set(next,text){pad.dataset.state=state=next;pad.textContent=text}
  function marks(){
    $("#goes").innerHTML=goes(GOES,times);
  }
  function wait(){
    set("wait","Wait for green");
    $("#progress").textContent="";
    result.textContent="";
    // One still region, so nothing is drawn while a reaction is timed.
    viewer.show(["visual"]);
    timer=setTimeout(()=>{
      if(!pad.isConnected) return;
      requestAnimationFrame(()=>{
        if(state!=="wait") return;
        set("go","Tap!");
        onset=performance.now();
      });
    },1200+Math.random()*2200);
  }
  onPress(pad,now=>{
    if(state==="idle"){
      if(now>=ready) wait();
      return;
    }
    clearTimeout(timer);
    const ms=Math.round(now-onset);
    // Under 100 ms is a lucky guess.
    const early=onset===null || ms<100;
    onset=null;
    ready=now+350;
    if(early){
      set("idle","Too soon!");
      $("#progress").textContent="That one doesn’t count. Tap to try again.";
      return;
    }
    times.push(ms);
    marks();
    viewer.show(["eyes","visual","motor","hand"]);
    result.textContent="In that time the signal ran from your eyes to the visual cortex, on to the motor cortex and down to your hand. The line on the brain traces that route.";
    if(times.length<GOES){
      set("idle",ms+" ms");
      $("#progress").textContent=(ms<=Math.min(...times)&&times.length>1?"Your fastest so far. ":"")+"Tap for go "+(times.length+1)+" of "+GOES+".";
      return;
    }
    lastReaction=median(times);
    const record=bestReaction!==null && lastReaction<bestReaction;
    set("idle",lastReaction+" ms");
    pad.disabled=true;
    $("#progress").textContent="Your middle time of "+GOES+". "+
      (bestReaction===null?"":record?"A new best!":"Your best is "+bestReaction+" ms.");
    bestReaction=Math.min(bestReaction??Infinity,lastReaction);
    $("#rule").textContent="That was only seeing and moving. What happens when you have to choose?";
    $("#skip").textContent="Try to beat it";
    $("#skip").onclick=attention;
    $("#trap").hidden=false;
    $("#trap").focus({preventScroll:true});
  });
  $("#trap").onclick=()=>colourTrap();
  $("#skip").onclick=()=>colourTrap();
  marks();
  viewer.show(["eyes","visual","motor","hand"]);
  result.textContent="How long does it take to see a colour and move a finger? Make a guess before you start.";
}

function colourTrap(arrows=false){
  $("#question").textContent=arrows?"Can you ignore the other arrows?":"Can you ignore the word?";
  task.innerHTML=`
    <div class="fig-tools" id="modes"><button id="ink">Ink colour</button><button id="arrows">Arrows</button></div>
    <p id="rule"></p>
    <div id="word" data-ink="Blue">RED</div>
    <div class="fig-tools" id="answers" hidden></div>
    <div class="marks" id="goes" aria-hidden="true"></div>
    <p id="progress"></p>
    <div class="fig-tools" id="guess" hidden><button data-guess="1">Conflicting</button><button data-guess="-1">Matching</button><button data-guess="0">About equal</button></div>
    <div id="scores"></div>
    <button class="primary" id="begin">Start 12 trials</button>
    <small>Your screen, colour vision, reading fluency and practice can all affect this short exercise.</small>`;
  const colours=arrows?["Left","Up","Right"]:["Red","Blue","Green"];
  const word=$("#word"), buttons=$("#answers");
  const glyph={Left:"←",Up:"↑",Right:"→"};
  $("#ink").setAttribute("aria-pressed",!arrows);
  $("#arrows").setAttribute("aria-pressed",arrows);
  $("#ink").onclick=()=>colourTrap(false);
  $("#arrows").onclick=()=>colourTrap(true);
  $("#rule").textContent=arrows?
    "Choose the direction of the middle arrow. Ignore its neighbours. In this example the answer is Up.":
    "Choose the ink colour quickly and accurately. Ignore what the word says. In this example the answer is Blue.";
  function stimulus(ink,label){
    word.dataset.ink=ink;
    word.textContent=arrows?glyph[label].repeat(2)+glyph[ink]+glyph[label].repeat(2):label.toUpperCase();
  }
  stimulus(colours[1],colours[0]);
  const trials=[], samples=[[],[]], hits=[];
  let onset=null;
  // Each ink appears twice with its own word and once with each other word.
  for(const ink of colours){
    for(const label of [...colours,ink]) trials.push({ink,label});
    const button=document.createElement("button");
    button.dataset.answer=button.textContent=ink;
    onPress(button,now=>answer(ink,now));
    buttons.append(button);
  }
  // Keep the stimulus visibly different on every trial, including the first.
  const example={ink:colours[1],label:colours[0]};
  function repeated(t,i){
    const previous=i?trials[i-1]:example;
    return t.ink===previous.ink && t.label===previous.label;
  }
  do{
    for(let i=trials.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [trials[i],trials[j]]=[trials[j],trials[i]];
    }
  }while(trials.some(repeated));
  function marks(){
    $("#goes").innerHTML=goes(12,hits);
  }
  function display(){
    if(!word.isConnected) return;
    $("#progress").textContent="Trial "+(hits.length+1)+" of 12";
    // Start the clock at the frame presenting the new stimulus.
    requestAnimationFrame(()=>{
      stimulus(trials[hits.length].ink,trials[hits.length].label);
      onset=performance.now();
    });
  }
  function answer(choice,now){
    if(onset===null) return;
    const {ink,label}=trials[hits.length], right=choice===ink;
    if(right) samples[Number(ink!==label)].push(now-onset);
    onset=null;
    hits.push(right);
    marks();
    word.dataset.ink="";
    word.textContent=right?"✓":"✗ "+ink;
    if(hits.length<trials.length) setTimeout(display,right?350:900);
    else setTimeout(ask,500);
  }
  function ask(){
    if(!word.isConnected) return;
    buttons.hidden=word.hidden=true;
    $("#rule").textContent="Half the trials "+(arrows?"had arrows that disagreed.":"had a word that disagreed with its ink.")+" Which half was slower for you?";
    $("#progress").textContent="Guess before you see your times.";
    $("#guess").hidden=false;
    for(const button of task.querySelectorAll("[data-guess]")) button.onclick=()=>reveal(+button.dataset.guess);
    $("#guess button").focus({preventScroll:true});
  }
  function reveal(guess){
    $("#guess").hidden=true;
    const medians=samples.map(median), top=Math.max(lastReaction??0,...medians);
    const row=(name,ms,note)=>`<div class="lane"><span>${name}</span><b>${ms===null?"–":ms+" ms"}</b><i style="width:${ms===null?0:Math.max(2,ms/top*100)}%"></i><small>${note}</small></div>`;
    $("#scores").innerHTML=(lastReaction===null?"":row("Just react",lastReaction,"See green, tap"))+
      row("Matching",medians[0],samples[0].length+" of 6 correct")+
      row("Conflicting",medians[1],samples[1].length+" of 6 correct");
    $("#progress").textContent="Middle time of your correct choices";
    let summary="You need a correct answer of each kind to compare them. Try another round.";
    if(medians.every(t=>t!==null)){
      const gap=medians[1]-medians[0], close=Math.abs(gap)<20;
      const actual=close?0:Math.sign(gap);
      summary=(guess===actual?"You called it. ":"Not what you guessed. ")+
        (close?"Your two times were within 20 ms.":"Conflicting trials took you "+Math.abs(gap)+" ms "+(gap>0?"longer.":"less."));
    }
    $("#rule").textContent=summary;
    result.textContent=(arrows?"The surrounding arrows can compete with the central one.":"Reading is so practised that the word can compete with naming the ink.")+" The anterior cingulate tracks conflict and the prefrontal cortex helps keep the rule in mind. A short run can go either way.";
    viewer.show(["acc","pfc"]);
    $("#begin").textContent="Play the whole game again";
    $("#begin").onclick=attention;
    $("#begin").hidden=false;
    $("#begin").focus({preventScroll:true});
  }
  $("#begin").onclick=()=>{
    $("#begin").hidden=true;
    $("#modes").hidden=true;
    $("#rule").textContent=arrows?"Choose the middle arrow.":"Choose the ink colour.";
    buttons.hidden=false;
    buttons.firstChild.focus({preventScroll:true});
    result.textContent="";
    word.dataset.ink="";
    word.textContent="+";
    marks();
    viewer.network(["visual","acc","pfc"]);
    setTimeout(display,600);
  };
  viewer.seeing(arrows?"→":"RED","#2f62c9");
  viewer.show(["eyes","visual","acc","pfc"]);
  result.textContent="Predict which will take longer, matching or conflicting trials. The diagram highlights areas involved in seeing, detecting conflict and following a rule.";
}

function stress(){
  // Five points to hold in mind, first in peace and then with interruptions.
  const pool=["Budget","Coffee","Garden","Station","Winter","Camera","Island","Doctor","Bridge","Music","Lemon","Window"].sort(()=>Math.random()-.5);
  const scores=[];
  let words,clock;
  task.innerHTML=`
    <p id="rule" aria-live="polite"></p>
    <p class="practice" id="points"></p>
    <i id="fuse" hidden></i>
    <div class="fig-tools" id="answers"></div>
    <div id="scores"></div>
    <small>A game, not a test. The second round also keeps you waiting longer. It cannot measure your stress or your memory.</small>`;
  const button=(text,press)=>{const b=document.createElement("button");b.textContent=text;b.onclick=()=>press(b);return b};
  const board=(rule,points,...buttons)=>{
    $("#rule").innerHTML=rule;$("#points").textContent=points;$("#points").hidden=!points;
    $("#answers").replaceChildren(...buttons);
  };
  function study(){
    words=pool.splice(0,5);
    viewer.seeing("☰");
    viewer.show(["eyes","visual","pfc"]);
    board(scores.length?"<b>Five new points.</b> This time the chair will interrupt you.":"<b>You are about to give a talk.</b> Remember these five points in order.",
      words.join(" → "),button("I have them",()=>scores.length?interrupt(3):recall()));
    result.textContent=scores.length?"Take the time you need. The clock starts when you press the button.":"Prefrontal and parietal areas help you hold a list like this in mind.";
  }
  function interrupt(left){
    if(left===3){
      viewer.show(["amygdala","hypothalamus","pituitary"],"#ab4733");
      $("#fuse").hidden=false;
      clock=setTimeout(()=>{if($("#fuse")?.hidden===false) recall()},15000);
      result.textContent="A threat to your plan can start a stress response. Follow its first steps in the figure.";
    }
    if(!left) return recall();
    const a=3+Math.floor(Math.random()*6), b=4+Math.floor(Math.random()*6), off=Math.random()<.5?1:-1;
    board("<b>“Your time is halved. How many people is that?”</b>",a+" + "+b+" = ?",
      ...[a+b,a+b+off,a+b+2*off].sort((x,y)=>x-y).map(n=>button(n,x=>{
        if(n===a+b) interrupt(left-1); else x.disabled=true;
      })));
  }
  function recall(){
    clearTimeout(clock);
    $("#fuse").hidden=true;
    viewer.show(["pfc","parietal"]);
    const said=[];
    result.textContent="Tap the points in the order you would say them.";
    board("<b>What were your points?</b>","",...[...words].sort(()=>Math.random()-.5).map(word=>button(word,b=>{
      said.push(word);b.disabled=true;b.textContent=said.length+" · "+word;
      if(said.length===5) mark(said);
    })));
  }
  function mark(said){
    scores.push(said.filter((w,i)=>w===words[i]).length);
    $("#scores").innerHTML=scores.map((n,i)=>`<label class="lane">${i?"Interrupted":"In peace"}<strong>${n} of 5</strong><meter max="5" value="${n}"></meter></label>`).join("");
    if(scores.length===1){
      board("<b>"+scores[0]+" in the right place.</b> Now try it under pressure.",words.join(" → "),button("Next talk",study));
      result.textContent="Working memory holds only a few items at once, often three to five.";
      return;
    }
    const [calm,busy]=scores;
    board("<b>"+(busy<calm?"The interruptions cost you "+(calm-busy)+".":busy>calm?"You did better with the interruptions.":"You kept just as many.")+"</b> As cortisol rises, what does it do to the signal that releases it?",
      words.join(" → "),button("Raises it",()=>feedback(false)),button("Lowers it",()=>feedback(true)));
    result.textContent="Sums and words compete for the same limited attention, so people usually recall less. Stress can add to that. A cue card helps because the list no longer has to stay in your head.";
  }
  function feedback(right){
    viewer.show(["hypothalamus","pituitary"]);
    board("<b>"+(right?"Yes, it lowers it.":"It lowers it.")+"</b> Cortisol acts back on the hypothalamus and pituitary, which helps to limit the response.","");
  }
  study();
}

function plasticity(){
  task.innerHTML=`
    <p>Compare a test pulse before and after a burst of glutamate release. The peach terminal sends the signal to the blue dendritic spine.</p>
    <p><strong>1.</strong> Test the connection.</p>
    <button id="probe">Send test pulse</button>
    <p><strong>2.</strong> Try a burst alone. Then pair it with electrical activity in the receiving cell.</p>
    <label><input id="depol" type="checkbox"> Make the receiving cell active (depolarise it)</label>
    <div class="fig-tools"><button class="primary" id="pair">Send burst</button></div>
    <p><strong>3.</strong> Repeat the same test pulse.</p>
    <div id="response"><span></span></div>
    <p id="strength"></p>
    <small>Green shapes are AMPA receptors. Purple marks NMDA, grey marks magnesium and gold marks glutamate. The bar is a qualitative comparison. Receptor counts and practice effects are illustrative.</small>`;
  let strong=false;
  function test(){
    viewer.show(["terminal","ampa"],"#007660",strong);
    $("#response span").style.width=strong?"85%":"42%";
    $("#strength").textContent=strong?"Test pulse · Enhanced response":"Test pulse · Baseline response";
    result.textContent=strong?
      "The same test pulse now produces a stronger response. More AMPA receptors are available. This lasting change is called long-term potentiation. A real skill involves many changing connections.":
      "This is the baseline. Glutamate activates AMPA receptors, producing a fast response. Can a burst change what happens to the next test pulse?";
  }
  $("#probe").onclick=test;
  $("#pair").onclick=()=>{
    const open=$("#depol").checked;
    strong=strong||open;
    viewer.show(["terminal","nmda"],"#784591",strong,open);
    $("#response span").style.width="0";
    $("#strength").textContent="Burst complete · Send a test pulse to compare";
    result.textContent=open?
      "The active cell pushes the magnesium out of the channel. With glutamate bound, calcium can enter through the NMDA receptors. This can lead to more AMPA receptors at the synapse. Test again.":
      "In this model magnesium blocks the NMDA channel during the burst. The burst alone leaves the connection unchanged.";
  };
  test();
}
