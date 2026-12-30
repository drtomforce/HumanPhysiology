// The task container is replaced whenever the visitor changes experiment.
function alternatives(group,choose){
  const buttons=task.querySelectorAll(group+" button");
  for(const button of buttons) button.onclick=()=>{
    for(const item of buttons) item.setAttribute("aria-pressed",item===button);
    choose(button.id);
  };
  buttons[0].click();
}

function habits(){
  task.innerHTML=`
    <p>You want to capture one idea each day. Choose a cue and practise a response. Switch cues to compare their histories.</p>
    <div class="fig-tools" id="cues"><button id="afterCoffee">After coffee</button><button id="afterLunch">After lunch</button></div>
    <blockquote id="cue"></blockquote>
    <div class="fig-tools"><button id="checkPhone">Check phone</button><button id="takeNote">Write an idea</button></div>
    <p id="counts" aria-live="polite"></p><div id="trail" aria-hidden="true"></div>
    <p id="suggestion"></p>
    <div class="fig-tools"><button id="change">Put a notebook by the cup</button></div>
    <small>Each choice represents one occasion. The tally records practice only. It cannot tell when a habit has formed.</small>`;
  const logs={afterCoffee:[],afterLunch:[]};
  let cue, notebook=false;
  function refresh(){
    const log=logs[cue], coffee=cue==="afterCoffee";
    $("#change").hidden=!coffee;
    $("#cue").textContent=coffee?(notebook?"Your empty cup sits beside an open notebook.":"You finish your coffee. Your phone is beside the cup."):"You clear your lunch plate. Your phone is in your pocket.";
    const notes=log.filter(action=>action==="idea").length;
    $("#counts").textContent="Phone · "+(log.length-notes)+"     Ideas · "+notes;
    $("#trail").replaceChildren();
    for(const action of log.slice(-12)){
      const mark=document.createElement("span");
      mark.className=action;
      mark.textContent=action==="idea"?"I":"P";
      $("#trail").append(mark);
    }
    const last=log.at(-1), repeated=log.length>1 && last===log.at(-2);
    $("#suggestion").textContent=log.length?"Last "+Math.min(log.length,12)+" choices for this cue · P for phone, I for idea.":"Try the same response twice, then change it.";
    viewer.seeing(coffee?"☕":"🍽");
    viewer.show(repeated?["eyes","visual","dorsal","motor"]:["pfc","dorsal","motor"]);
    result.textContent=repeated?
      "You repeated a choice in the same setting. The diagram highlights how a cue can come to guide an action through circuits involving the basal ganglia. Two repetitions only switch the illustration.":
      "The prefrontal cortex helps keep a goal in mind. The striatum, part of the basal ganglia, helps select actions. Which reminder would make writing easier?";
  }
  alternatives("#cues",id=>{cue=id;refresh()});
  $("#checkPhone").onclick=()=>{logs[cue].push("phone");refresh()};
  $("#takeNote").onclick=()=>{logs[cue].push("idea");refresh()};
  $("#change").onclick=()=>{
    notebook=!notebook;
    $("#change").textContent=notebook?"Move the notebook away":"Put a notebook by the cup";
    refresh();
    result.textContent="The setting changed. Your earlier choices are still recorded. Try the next response and compare it with your lunch routine.";
  };
}

function ageing(){
  task.innerHTML=`
    <p>Try two everyday tasks. One asks you to scan symbols quickly. The other draws on words you already know.</p>
    <div class="fig-tools" id="abilities"><button id="speed">Processing speed</button><button id="knowledge">Vocabulary</button></div>
    <div id="example"></div>
    <p id="answer" aria-live="polite"></p>
    <strong>Across adulthood, which pattern is more typical?</strong>
    <div class="fig-tools"><button id="same">Both decline together</button><button id="different">Different trajectories</button></div>
    <small>These examples illustrate task demands. No score, estimate of age or clinical judgement is made.</small>`;
  alternatives("#abilities",id=>{
    const scan=id==="speed";
    viewer.seeing(scan?"M7K":"");
    viewer.show(scan?["eyes","visual","parietal","pfc"]:["temporal","pfc"]);
    $("#example").innerHTML=scan?
      '<p>Are the two codes identical?</p><div class="codes">M7K4R &nbsp; M7X4R</div>':
      '<p>Which word is closest in meaning to <em>brief</em>?</p>';
    const row=document.createElement("div");
    row.className="fig-tools";
    $("#example").append(row);
    const options=scan?["Identical","Different"]:["Short","Bright"];
    for(const option of options){
      const button=document.createElement("button");
      button.textContent=option;
      button.onclick=()=>{
        const correct=option===(scan?"Different":"Short");
        $("#answer").textContent=(correct?"Yes. ":"Look again. ")+(scan?"The middle letter changes from K to X. Scanning takes time even when you know every letter.":"Brief means short here. You can draw on a meaning learned years ago.");
      };
      row.append(button);
    }
    $("#answer").textContent="";
    result.textContent=scan?"Follow the visual and attention networks involved in comparing the codes.":"The temporal and frontal regions shown here contribute to working with word meanings.";
  });
  $("#same").onclick=()=>{result.textContent="Think of a reader who takes longer to scan a page yet knows more of its words. Try the other prediction."};
  $("#different").onclick=()=>{
    result.textContent="Correct. Processing speed tends to slow with age, while accumulated knowledge and vocabulary can remain strong or grow. People vary, and both tasks draw on several abilities.";
  };
}

function sleepLearning(){
  // While a recording is unnamed, the stage buttons are the answers.
  task.innerHTML=`
    <p>You learned a new route today. Follow what the brain does with it tonight.</p>
    <div class="dare"><p id="ask" aria-live="polite"></p><button id="mystery"></button></div>
    <div class="fig-tools" id="stages"><button id="learn">Awake</button><button id="n2">N2 · Light sleep</button><button id="n3">N3 · Deep sleep</button><button id="rem">REM</button></div>
    <figure id="record">
      <figcaption id="feature"></figcaption>
      <svg viewBox="0 0 640 350" id="waves" role="img"></svg>
    </figure>
    <small>Simulated recordings, 10 seconds each. They show the stage, and cannot show what someone remembers or dreams.</small>`;
  const stages={
    learn:["wake",["visual","hip"],"Awake · Mixed rhythms","quick, mixed waves, moving eyes and a tense chin","The hippocampus is forming a memory of the route."],
    n2:["n2",["thalamus","parietal"],"N2 · Shaded bursts are sleep spindles","short, fast bursts called spindles","The thalamus and cortex make them together. They are associated with memory consolidation."],
    n3:["n3",["hip","parietal"],"N3 · Large, slow waves","tall, slow waves","The hippocampus can now replay parts of the route in time with them, which can help the memory last."],
    rem:["rem",["visual","pfc"],"REM · Active brain, slack muscles","waves close to waking, darting eyes and a slack chin","The cortex is active again, and you may be dreaming."]
  };
  let secret=null,right=0,turn=0,order=[];
  function record(id,hidden,shift){
    const [stage,,feature]=stages[id], eeg=createEEG(), svg=$("#waves");
    // Warm up the changing amplitudes before taking a ten-second sample.
    for(let i=0;i<2+shift;i++) eeg.prime(stage);
    svg.replaceChildren();
    $("#feature").textContent=hidden?"Unnamed recording":feature;
    svg.setAttribute("aria-label",hidden?"Unnamed recording of brain waves, eye movements and chin muscle":feature);
    if(stage==="n2" && !hidden) for(const mark of eeg.marks){
      const x=640*(1-(eeg.now()-mark.t)/10);
      if(mark.label==="spindle" && x>=0) el("rect",{x,width:50,height:180,fill:"var(--sel)",opacity:.35},svg);
    }
    for(const [key,name,middle,scale] of [["eeg","Brain waves",100,.6],["eog","Eyes",222,.2],["emg","Chin muscle",316,.6]]){
      let d="";
      for(let i=0;i<EEG_N;i+=2) d+=(i?"L":"M")+(i*640/EEG_N)+" "+(middle-scale*eeg.buf[key][(i+eeg.buf.i)%EEG_N]).toFixed(1);
      el("path",{d,fill:"none",stroke:"currentColor","stroke-width":1.6},svg);
      el("text",{x:4,y:middle-(key==="eeg"?80:32),"font-size":17,fill:"var(--muted)"},svg).textContent=name;
    }
  }
  const say=(text,button)=>{$("#ask").innerHTML=text;$("#mystery").textContent=button;$("#mystery").hidden=!button};
  alternatives("#stages",id=>{
    const [,sites,,signs,memory]=stages[id];
    viewer.show(sites);
    result.textContent="Look for "+signs+". "+memory;
    if(!secret){
      record(id,false,0);
      return say("<b>Could you read a sleep recording?</b> Look at each stage, then name four without labels.","Test me");
    }
    // Show the recording that was asked about, now with its name.
    const hit=id===secret;
    record(secret,false,turn);
    viewer.show(stages[secret][1]);
    result.textContent=stages[secret][4];
    if(hit) right++;
    say("<b>"+(hit?"Yes, ":"This was ")+$("#"+secret).textContent+".</b> The signs are "+stages[secret][3]+"."+(turn===4?" You named "+right+" of 4.":""),turn===4?"Try four more":"Next recording");
    for(const b of task.querySelectorAll("#stages button")) b.setAttribute("aria-pressed",b.id===secret);
    secret=null;
  });
  $("#mystery").onclick=()=>{
    if(turn%4===0){turn=right=0;order=Object.keys(stages).map(id=>[Math.random(),id]).sort((a,b)=>a[0]-b[0])}
    secret=order[turn++][1];
    record(secret,true,turn);
    viewer.show([]);
    for(const b of task.querySelectorAll("#stages button")) b.setAttribute("aria-pressed",false);
    say("<b>Recording "+turn+" of 4.</b> Which stage is it? Choose below.","");
    result.textContent="Waking and REM have similar brain waves. The chin gives them away.";
  };
}

function decisions(){
  task.innerHTML=`
    <p>Choose five guaranteed points or a draw worth ten points if you win and zero otherwise. Change the chance of winning and choose again.</p>
    <label for="chance">Chance of winning · <strong id="percent"></strong></label>
    <input id="chance" type="range" min="0" max="100" step="5" value="50">
    <div class="fig-tools"><button id="safe">Take 5 points</button><button id="uncertain">Draw once</button></div>
    <p id="outcome" aria-live="polite"></p>
    <div id="values"><label>Sure <meter min="0" max="10" value="5"></meter>5</label>
    <label>Draw <meter id="expectedDraw" min="0" max="10"></meter><span id="mean"></span></label></div>
    <small>Expected points per choice over many repetitions</small>
    <div class="fig-tools"><button id="sample">Simulate 100 draws</button></div>
    <div id="draws" aria-hidden="true"></div>
    <p id="observed" aria-live="polite"></p>`;
  const chance=$("#chance"), win=()=>Math.random()*100<Number(chance.value);
  function update(){
    const mean=Number(chance.value)/10;
    $("#percent").textContent=chance.value+"%";
    $("#expectedDraw").value=mean;
    $("#mean").textContent=mean;
    $("#draws").replaceChildren();
    $("#observed").textContent=$("#outcome").textContent="";
    viewer.show(["valuation","striatum"]);
    result.textContent="The draw averages "+mean+" points, "+(mean===5?"the same as":mean>5?"more than":"less than")+" the sure choice. The prefrontal cortex contributes to valuing options. How much does certainty matter to you?";
  }
  chance.oninput=update;
  $("#safe").onclick=()=>{
    $("#outcome").textContent="You took 5 points. This choice has the same outcome every time.";
    viewer.show(["valuation","motor"]);
    result.textContent="The model highlights evaluating an option and making a response. Taking the sure points removes uncertainty even if the draw has a higher average.";
  };
  $("#uncertain").onclick=()=>{
    const points=win()?10:0;
    $("#outcome").textContent="You drew "+points+" points. Prediction error relative to the average · "+(points-Number(chance.value)/10)+" points.";
    viewer.show(["vta","striatum"]);
    result.textContent="Compare this outcome with the expected value. Some dopamine neurons signal a difference between the two. One draw tells you little about the average.";
  };
  $("#sample").onclick=()=>{
    let wins=0;
    $("#draws").replaceChildren();
    for(let i=0;i<100;i++){
      const dot=document.createElement("span");
      if(win()){wins++;dot.className="won"}
      $("#draws").append(dot);
    }
    $("#observed").textContent=wins+" of 100 draws won · "+wins/10+" points per draw. Filled circles are wins. Compare the sample average with the expected value.";
  };
  update();
}

function exerciseBrain(){
  let guess=0;
  task.innerHTML=`
    <div class="fig-tools" id="effort"><button id="resting">Rest</button><button id="running">Moderate run</button><button id="training">A year of walking</button></div>
    <div id="acute">
      <p id="flow"></p>
      <div id="estimate"><label for="flowGuess"><b>How much blood will your brain get on a run?</b> <strong id="guessed"></strong></label>
        <input type="range" id="flowGuess" min="400" max="2000" step="50" value="700"><button id="go">Start running</button></div>
      <div id="compare"></div>
      <p>Activity in the model</p>
      <div id="regions"></div>
      <div class="dare" id="harder"><p id="effortAnswer" aria-live="polite"></p>
        <div class="fig-tools"><button id="moreFlow">Keeps rising</button><button id="lessFlow">Falls back</button></div></div>
    </div>
    <div id="longTerm" hidden>
      <p id="trialAsk" aria-live="polite"></p>
      <div class="fig-tools" id="trial"><button>It shrank</button><button>No change</button><button>It grew</button></div>
      <div id="trialRead" hidden><a href="https://doi.org/10.1073/pnas.1015950108">Read the trial · Erickson et al., 2011</a><br>
      <a href="https://doi.org/10.1007/s11357-023-00971-7">Read the pooled trials · Balbim et al., 2024</a></div>
      <p><a href="#memory">Try the spatial memory task →</a></p>
    </div>
    <small>Orange circles grow with activity. Activity is illustrative, and flow and oxygen use are estimates for the site’s adult.</small>`;
  const rows=(node,list,max)=>node.replaceChildren(...list.map(([name,value,unit=""])=>{
    const row=document.createElement("label"), bar=document.createElement("meter");
    bar.max=max;bar.value=value;
    row.append(name+(unit&&" · "+value+unit),bar);
    return row;
  }));
  alternatives("#effort",id=>{
    const training=id==="training", running=id==="running";
    $("#acute").hidden=training;
    $("#longTerm").hidden=!training;
    if(training){
      $("#trialAsk").innerHTML="<b>Older adults walked regularly for a year.</b> What happened to the front of the hippocampus, on average?";
      $("#trial").hidden=false;$("#trialRead").hidden=true;
      viewer.show(["hip"]);
      result.textContent="A single run changes activity within minutes. A training study asks what changes over months.";
      return;
    }
    const state=running?"exercise":"rest", m=MET[state], flow=x=>Math.round(700*x.cbf);
    viewer.showMovement(state);
    $("#flow").textContent="Brain blood flow · "+flow(m)+" mL/min. Oxygen use · "+Math.round(50*m.o2)+" mL/min.";
    $("#estimate").hidden=running;
    $("#compare").hidden=$("#harder").hidden=!running;
    rows($("#compare"),[["Rest",700],...(guess?[["Your estimate",guess]]:[]),["Moderate run",flow(m)]].map(x=>[...x," mL/min"]),2000);
    rows($("#regions"),[["Motor cortex","motor"],["Sensory cortex","sensory"],["Cerebellum","cerebellum"]].map(([name,key])=>[name,ACT[state][key]]),1);
    $("#effortAnswer").innerHTML="<b>Now run as hard as you can.</b> What happens to the flow?";
    result.textContent=running?
      (guess?Math.abs(guess-flow(m))<=50?"Close. ":guess>flow(m)?"Less than you expected. ":"More than you expected. ":"")+"Flow to the brain rises by only "+Math.round((m.cbf/MET.rest.cbf-1)*100)+"% here. Working muscle can receive about ten times its resting flow in an all-out effort. The brain needs a steady supply, even at rest.":
      "At rest the brain already needs a steady supply of blood and oxygen.";
    guess=0;
  });
  const show=()=>{$("#guessed").textContent=$("#flowGuess").value+" mL/min"};
  $("#flowGuess").oninput=show;show();
  $("#go").onclick=()=>{guess=Number($("#flowGuess").value);$("#running").click()};
  for(const b of task.querySelectorAll("#harder button")) b.onclick=()=>{
    $("#effortAnswer").innerHTML="<b>"+(b.id==="lessFlow"?"Yes, it falls back.":"It falls back.")+"</b> Very hard breathing lowers carbon dioxide in the blood. Brain vessels then narrow, and flow drops towards its resting level.";
  };
  for(const b of task.querySelectorAll("#trial button")) b.onclick=()=>{
    $("#trialAsk").innerHTML="<b>"+(b.textContent==="It grew"?"Yes, it grew.":"It grew.")+"</b> It gained about 2% in this trial, while the hippocampus shrank in the comparison group.";
    $("#trial").hidden=true;$("#trialRead").hidden=false;
    result.textContent="One trial is a start. When researchers later pooled several, they found no clear effect on hippocampal size. That is why studies are repeated.";
  };
}
