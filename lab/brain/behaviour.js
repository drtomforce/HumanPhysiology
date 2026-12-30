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
  task.innerHTML=`
    <p>You learn a route past a fountain, a bridge and a gate. Compare the circuits during learning and sleep.</p>
    <div class="fig-tools" id="stages"><button id="learn">Learn</button><button id="n2">N2 · Light sleep</button><button id="n3">N3 · Deep sleep</button><button id="rem">REM</button></div>
    <figure id="record">
      <figcaption>Simulated EEG · 10 seconds</figcaption>
      <svg viewBox="0 0 640 220" id="waves" role="img"></svg>
      <small id="feature"></small>
    </figure>
    <p>Which stage shows the largest slow waves?</p>
    <div class="fig-tools" id="predict"><button>N2</button><button>N3</button><button>REM</button></div>
    <p id="prediction" aria-live="polite"></p>
    <small>The traces use the same scale. The scalp EEG cannot reveal which route someone remembers. The moving dot illustrates a circuit independently of the trace.</small>`;
  const stages={
    learn:["wake",["visual","hip"],"Awake · Mixed rhythms","Visual details help the hippocampus form a memory of the route. Switch to N2 and look for short bursts."],
    n2:["n2",["thalamus","parietal"],"N2 · Shaded bands mark spindle onsets","The thalamus and cortex work together to generate sleep spindles. These brief bursts are associated with memory consolidation."],
    n3:["n3",["hip","parietal"],"N3 · Large, slow waves","During deep sleep, hippocampal activity can replay parts of the sequence in coordination with cortical slow waves. This can help stabilise the memory."],
    rem:["rem",["visual","pfc"],"REM · Faster, lower amplitude activity","The cortex becomes more active again. Visual regions can be active during dreaming. The trace alone cannot identify dream content."]
  };
  alternatives("#stages",id=>{
    const [stage,sites,feature,description]=stages[id];
    viewer.show(sites);
    const eeg=createEEG();
    // Warm up the changing amplitudes before taking a ten-second sample.
    eeg.prime(stage);
    eeg.prime(stage);
    const svg=$("#waves");
    svg.replaceChildren();
    svg.setAttribute("aria-label",feature);
    if(stage==="n2") for(const mark of eeg.marks){
      const x=640*(1-(eeg.now()-mark.t)/10);
      if(mark.label==="spindle" && x>=0) el("rect",{x,width:16,height:220,fill:"var(--sel)",opacity:.4},svg);
    }
    let d="";
    for(let i=0;i<EEG_N;i+=2){
      const y=110-.62*eeg.buf.eeg[(i+eeg.buf.i)%EEG_N];
      d+=(i?"L":"M")+(i*640/EEG_N)+" "+y.toFixed(1);
    }
    el("path",{d,fill:"none",stroke:"currentColor","stroke-width":1.6},svg);
    $("#feature").textContent=feature;
    result.textContent=description;
  });
  for(const button of task.querySelectorAll("#predict button")){
    button.onclick=()=>{
      $("#prediction").textContent=button.textContent==="N3"?"Correct. The large delta waves stand out in deep sleep.":"Compare the height and spacing of the waves in N3 with the other stages.";
    };
  }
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
  task.innerHTML=`
    <p>Compare a quiet moment with a moderate run. Then look at what researchers studied over months of training.</p>
    <div class="fig-tools" id="effort"><button id="resting">Rest</button><button id="running">Moderate run</button><button id="training">Repeated training</button></div>
    <div id="acute">
      <blockquote id="flow"></blockquote>
      <p>Relative activity in the model</p>
      <div id="regions"></div>
      <small>Larger orange circles show more activity. Bars and circle sizes are illustrative. Blood flow and oxygen use are estimates from the brain lab.</small>
      <p>Will brain blood flow keep rising as you run harder?</p>
      <div class="fig-tools"><button id="moreFlow">Yes</button><button id="lessFlow">Not necessarily</button></div>
      <p id="effortAnswer" aria-live="polite"></p>
    </div>
    <div id="longTerm" hidden>
      <blockquote>Remembering a route asks the hippocampus to link landmarks with places.</blockquote>
      <p>In a study of older adults, an aerobic walking programme increased the volume of the front part of the hippocampus on average. Researchers also assessed spatial memory. Later analyses that pooled several trials found no clear effect on the size of the whole hippocampus.</p>
      <p>The highlighted hippocampus shows where researchers looked. Its size stays fixed here.</p>
      <a href="https://doi.org/10.1073/pnas.1015950108">Read the training study · Erickson et al., 2011</a>
      <a href="https://doi.org/10.1007/s11357-023-00971-7">Read a pooled analysis · Balbim et al., 2024</a>
      <p><a href="#memory">Try the spatial memory task →</a></p>
    </div>`;
  alternatives("#effort",id=>{
    const training=id==="training";
    $("#acute").hidden=training;
    $("#longTerm").hidden=!training;
    $("#effortAnswer").textContent="";
    if(training){
      viewer.show(["hip"]);
      result.textContent="A single run changes activity and blood supply within minutes. Training studies ask a different question about changes over time. An individual memory benefit cannot be predicted from this demonstration.";
      return;
    }
    const running=id==="running", state=running?"exercise":"rest";
    viewer.showMovement(state);
    const m=MET[state];
    $("#flow").textContent="Brain blood flow · "+Math.round(700*m.cbf)+" mL/min     Oxygen use · "+Math.round(50*m.o2)+" mL/min";
    $("#regions").replaceChildren();
    for(const [key,name] of [["motor","Motor cortex"],["sensory","Sensory cortex"],["cerebellum","Cerebellum"]]){
      const row=document.createElement("label"), bar=document.createElement("meter");
      bar.value=ACT[state][key];
      row.append(name,bar);
      $("#regions").append(row);
    }
    result.textContent=running?
      "In this run, brain blood flow rises by "+Math.round((m.cbf/MET.rest.cbf-1)*100)+"%. Motor areas send movement commands, sensory signals report each footfall and the cerebellum helps coordinate your stride. The brain can also use lactate as fuel.":
      "At rest the brain still needs a continuous supply of oxygen. Predict which regions will become more active when you start moving.";
  });
  $("#moreFlow").onclick=()=>{$("#effortAnswer").textContent="Consider what happens to carbon dioxide when breathing becomes very rapid. Try again."};
  $("#lessFlow").onclick=()=>{$("#effortAnswer").textContent="Correct. During very hard exercise, breathing can lower carbon dioxide in the blood. Brain blood vessels then narrow and flow can fall back towards resting levels."};
}
