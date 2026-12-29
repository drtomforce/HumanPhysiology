// Each ink appears twice with its own word and once with each other word.
function attention(arrows=false){
  task.innerHTML=`
    <div class="fig-tools" id="modes"><button id="ink">Ink colour</button><button id="arrows">Arrows</button></div>
    <p id="rule"></p>
    <div id="word" data-ink="Blue">RED</div>
    <div class="fig-tools" id="answers" hidden></div>
    <button class="primary" id="begin">Start 12 trials</button>
    <p id="progress"></p><div id="scores"></div>
    <small>Use the same input method throughout. Screen timing, colour vision, reading fluency and practice can all affect this short exercise.</small>`;
  const colours=arrows?["Left","Up","Right"]:["Red","Blue","Green"];
  const word=$("#word"), buttons=$("#answers");
  const glyph={Left:"←",Up:"↑",Right:"→"};
  $("#ink").setAttribute("aria-pressed",!arrows);
  $("#arrows").setAttribute("aria-pressed",arrows);
  $("#ink").onclick=()=>attention(false);
  $("#arrows").onclick=()=>attention(true);
  $("#rule").textContent=arrows?
    "Choose the direction of the middle arrow. Ignore its neighbours. In this example the answer is Up.":
    "Choose the ink colour quickly and accurately. Ignore what the word says. In this example the answer is Blue.";
  function stimulus(ink,label){
    word.dataset.ink=ink;
    word.textContent=arrows?glyph[label].repeat(2)+glyph[ink]+glyph[label].repeat(2):label.toUpperCase();
  }
  stimulus(colours[1],colours[0]);
  const trials=[], samples=[[],[]];
  let index=0, onset;
  for(const ink of colours){
    for(const label of [...colours,ink]) trials.push({ink,label});
    const button=document.createElement("button");
    button.dataset.answer=button.textContent=ink;
    button.onclick=()=>answer(ink);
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
  function display(){
    const {ink,label}=trials[index];
    stimulus(ink,label);
    $("#progress").textContent="Trial "+(index+1)+" of 12";
    // Start the clock at the frame presenting the new stimulus.
    onset=null;
    requestAnimationFrame(()=>{onset=performance.now()});
  }
  function answer(choice){
    if(onset===null || index===trials.length) return;
    const {ink,label}=trials[index];
    if(choice===ink) samples[Number(ink!==label)].push(performance.now()-onset);
    if(++index<trials.length){display();return}
    buttons.hidden=true;
    $("#progress").textContent="Median response time for correct choices";
    word.hidden=true;
    const medians=samples.map((values,i)=>{
      values.sort((a,b)=>a-b);
      const n=values.length;
      const median=n?Math.round((values[(n-1)>>1]+values[n>>1])/2):null;
      const line=document.createElement("p");
      line.textContent=(i?"Conflicting":"Matching")+" · "+n+" of 6 correct · "+(n?median+" ms":"No correct trials");
      $("#scores").append(line);
      return median;
    });
    let summary="Try another round to compare both conditions.";
    if(medians.every(t=>t!==null)){
      const gap=medians[1]-medians[0];
      summary=gap?"Your median was "+Math.abs(gap)+" ms "+(gap>0?"longer":"shorter")+" on conflicting trials.":"The two medians matched.";
    }
    result.textContent=summary+(arrows?" The surrounding arrows can compete with the central one.":" Reading can compete with naming the ink.")+" The anterior cingulate tracks conflict and the prefrontal cortex helps keep the rule in mind. A short run can go either way.";
    viewer.show(["acc","pfc"]);
  }
  $("#begin").onclick=()=>{
    $("#begin").hidden=true;
    $("#modes").hidden=true;
    $("#rule").textContent=arrows?"Choose the middle arrow.":"Choose the ink colour.";
    buttons.hidden=false;
    buttons.firstChild.focus({preventScroll:true});
    result.textContent="";
    display();
  };
  viewer.show(["visual","acc","pfc"]);
  result.textContent="Predict which will take longer, matching or conflicting trials. The diagram highlights areas involved in seeing, detecting conflict and following a rule.";
}

function stress(){
  task.innerHTML=`
    <p>You’re about to give a talk. You have three points to remember, and the chair announces that your time has been cut in half.</p>
    <div class="fig-tools"><button id="plan">Rehearsing</button><button id="pressure">Under pressure</button><button id="support">Use a cue card</button></div>
    <blockquote id="thought"></blockquote>
    <div id="feedback" hidden>
      <p>The hypothalamus releases CRH. The pituitary responds with ACTH, which tells the adrenal glands above the kidneys to release cortisol.</p>
      <strong>As cortisol rises, what does its feedback tend to do to ACTH release?</strong>
      <div class="fig-tools"><button id="rise">Increase it</button><button id="fall">Reduce it</button></div>
    </div>
    <small>These are possible experiences. The example cannot estimate your hormone levels or predict your performance.</small>`;
  function select(id){
    for(const button of task.querySelectorAll(".fig-tools:first-of-type button")){
      button.setAttribute("aria-pressed",button.id===id);
    }
    $("#feedback").hidden=id!=="pressure";
    if(id==="pressure"){
      viewer.show(["amygdala","hypothalamus","pituitary"],"#ab4733");
      $("#thought").textContent="“What if I run out of time? What was my second point?”";
      result.textContent="Stress can make it harder to hold a plan in mind. The amygdala can help start a hormonal response through the hypothalamus. Follow the first steps in the brain, then predict the feedback.";
    }else{
      const card=id==="support";
      viewer.show(card?["visual","pfc"]:["pfc","parietal"]);
      $("#thought").textContent=card?"On the card · Problem → Evidence → Next step":"“First the problem, then the evidence, then my proposal.”";
      result.textContent=card?
        "You can look up the next heading while you speak. The card changes what you have to remember. You may still feel stressed.":
        "Working memory keeps the next points available while you speak. Prefrontal and parietal areas help with this task. Try changing the time limit.";
    }
  }
  for(const id of ["plan","pressure","support"]) $("#"+id).onclick=()=>select(id);
  $("#rise").onclick=()=>{result.textContent="Try again. Think about what would keep the response from continuing to grow."};
  $("#fall").onclick=()=>{
    result.textContent="Correct. Cortisol feeds back to reduce CRH and ACTH release. This helps limit the response. The two markers show where feedback acts in the brain and pituitary.";
    viewer.show(["hypothalamus","pituitary"]);
  };
  select("plan");
}

function plasticity(){
  task.innerHTML=`
    <p>Compare a test pulse before and after a burst of glutamate release. The peach terminal sends the signal to the blue dendritic spine.</p>
    <p><strong>1.</strong> Test the connection.</p>
    <button id="probe">Send test pulse</button>
    <p><strong>2.</strong> Try a burst alone. Then pair it with electrical activity in the receiving cell.</p>
    <label><input id="depol" type="checkbox"> Depolarise the receiving cell</label>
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
      "The same test pulse now produces a stronger response. More AMPA receptors are available. This illustrates one form of long-term potentiation. A real skill involves many changing connections.":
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
      "Depolarisation relieves the magnesium block. With glutamate bound, calcium can enter through NMDA receptors. This can lead to more AMPA receptors at the synapse. Test again.":
      "In this model magnesium blocks the NMDA channel during the burst. The burst alone leaves the connection unchanged.";
  };
  test();
}
