const viewer=circuitViewer($("canvas"));
const task=$("#task"), result=$("#result");

function hemispheres(){
  task.innerHTML=`
    <p>Imagine looking at the plus sign. A diamond appears beside it. Which visual cortex receives the cue first?</p>
    <div class="field"><button id="west">Left field</button><strong>+</strong><button id="east">Right field</button></div>
    <p>Predict the first visual cortex</p>
    <div class="fig-tools"><button id="guessLeft">Left hemisphere</button><button id="guessRight">Right hemisphere</button></div>
    <small>Switch sides and try again. Both eyes can see the same cue.</small>`;
  let west;
  function cue(left){
    west=left;
    $("#west").setAttribute("aria-pressed",left);
    $("#east").setAttribute("aria-pressed",!left);
    viewer.seeing("◆","#a8432c",left?1:-1);
    viewer.show(["bridge"]);
    result.textContent="The gold fibres connect the two hemispheres. Choose a hemisphere to reveal the route.";
  }
  function guess(right){
    viewer.show(["eyes","chiasm",...(west?["right","bridge","left"]:["left","bridge","right"])]);
    result.textContent=(right===west?"Correct. ":"Try following the numbers. ")+
      "The "+(west?"left":"right")+" field reaches the "+(west?"right":"left")+
      " visual cortex first. Both eyes see the cue. In the optic chiasm, fibres from the inner half of each retina cross, so the two signals travel on together. Fibres in the back of the corpus callosum let visual areas share information. This division of the visual field tells us nothing about a person’s creativity or reasoning style.";
  }
  $("#west").onclick=()=>cue(true);
  $("#east").onclick=()=>cue(false);
  $("#guessLeft").onclick=()=>guess(false);
  $("#guessRight").onclick=()=>guess(true);
  cue(true);
}

function emotion(){
  task.innerHTML=`
    <p>A colleague sends a short message.</p>
    <blockquote>“Can we talk after lunch?”</blockquote>
    <p>Keep the words fixed. Compare two ways of reading them.</p>
    <div class="fig-tools"><button id="alarm">I’ve made a mistake</button><button id="review">What else could it mean?</button></div>
    <p id="action"></p>
    <small>Which part of your interpretation is evidence, and which part is a guess?</small>`;
  function compare(review){
    $("#alarm").setAttribute("aria-pressed",!review);
    $("#review").setAttribute("aria-pressed",review);
    viewer.seeing("✉");
    viewer.show(["eyes","visual",...(review?["pfc","amygdala"]:["amygdala","hypothalamus"])],review?"#087669":"#a43d28");
    $("#action").textContent=review?
      "They might need help planning a meeting. You could ask what to prepare.":
      "You notice a racing heart and feel an urge to avoid the conversation.";
    result.textContent=review?
      "Looking for another explanation uses the prefrontal cortex, which helps you steer your thoughts. It can calm the response of the amygdala. The situation is still uncertain, and the feeling may persist.":
      "Something that feels like a threat can activate the amygdala. Through the hypothalamus, it helps prepare the body for action. That response cannot tell you what your colleague meant.";
  }
  $("#alarm").onclick=()=>compare(false);
  $("#review").onclick=()=>compare(true);
  compare(false);
}

function reward(){
  task.innerHTML=`
    <p>A game offers up to ten points. Set your expectation, then choose what happens. Try the same prize twice.</p>
    <label for="expected">Expected points · <strong id="value"></strong></label>
    <input type="range" min="0" max="10" step=".1" value="4" id="expected">
    <div class="fig-tools"><button data-prize="0">No prize</button><button data-prize="4">4 points</button><button data-prize="10">10 points</button></div>
    <div id="meter" aria-hidden="true"><div id="bar"></div></div>
    <small>Worse than expected ← &nbsp; Matched &nbsp; → Better than expected</small>
    <p id="history"></p>`;
  const input=$("#expected"), history=[];
  function prepare(){
    viewer.show(["vta","striatum"]);
    $("#value").textContent=input.value;
    $("#bar").style.width="0";
    result.textContent="A small area in the brainstem, the ventral tegmental area, sends dopamine to reward circuits. Some of its nerve cells signal the difference between what you got and what you expected. What if the prize matches your prediction?";
  }
  input.oninput=prepare;
  for(const button of task.querySelectorAll("[data-prize]")){
    button.onclick=()=>{
      const prize=Number(button.dataset.prize), expected=Number(input.value);
      const error=+(prize-expected).toFixed(1);
      const next=Math.round((expected+error*.5)*10)/10;
      input.value=next;
      $("#value").textContent=next;
      const color=error<0?"#a43d28":"#087669";
      viewer.show(["vta","striatum"],error===0?"#656572":color);
      Object.assign($("#bar").style,{left:50+Math.min(0,error)*5+"%",width:Math.abs(error)*5+"%",background:color});
      history.push((error>0?"+":"")+error);
      $("#history").textContent="Recent prediction errors · "+history.slice(-6).join(" → ");
      result.textContent=prize+" − "+expected+" = "+history.at(-1)+". "+
        (error>0?"Better than expected.":error<0?"Worse than expected.":"Exactly as expected, even if you won points.")+
        " This example moves the next prediction halfway towards the prize, rounded to one decimal. The bar shows the error in points. The dot shows the pathway only.";
    };
  }
  prepare();
}

function memory(){
  task.innerHTML=`
    <p>Study the numbered locations in order. Hide them, then tap the same squares from first to last.</p>
    <label>Sequence length <select id="length"><option>3</option><option>5</option><option>7</option></select></label>
    <div class="tiles"></div>
    <div class="fig-tools"><button class="primary" id="hide">Hide and recall</button><button id="again">New pattern</button></div>
    <details><summary>What happens during deep sleep?</summary>
    <p>During deep sleep, the hippocampus can replay patterns of activity with the cortex. This helps consolidate memories. The short task here tests immediate recall only.</p>
    <button id="replay">Show sleep replay circuit</button></details>`;
  const cells=Array.from({length:9},(_,i)=>{
    const cell=document.createElement("button");
    $(".tiles").append(cell);
    cell.onclick=()=>choose(i);
    return cell;
  });
  let pattern,choices;
  function paint(study,done=false){
    cells.forEach((cell,i)=>{
      const index=(study||done?pattern:choices).indexOf(i);
      const wrong=done && pattern[index]!==choices[index];
      cell.className=index<0?"":wrong?"miss":"filled";
      cell.textContent=index<0?"":index+1;
      cell.disabled=study||done||index>=0;
      cell.setAttribute("aria-label","Square "+(i+1)+(index>=0?", step "+(index+1):"")+(wrong?", missed":""));
    });
  }
  function study(){
    const available=cells.map((_,i)=>i);
    pattern=Array.from({length:+$("#length").value},()=>available.splice(Math.floor(Math.random()*available.length),1)[0]);
    choices=[];
    $("#hide").hidden=false;
    paint(true);
    viewer.seeing("▦");
    viewer.show(["eyes","visual","hip"]);
    result.textContent="Study the layout. Visual cortex processes the pattern. The hippocampus helps form memories of places and events.";
  }
  function choose(i){
    choices.push(i);
    const done=choices.length===pattern.length;
    paint(false,done);
    if(!done){
      result.textContent="Choose location "+(choices.length+1)+" of "+pattern.length+".";
      return;
    }
    const score=pattern.filter((x,j)=>choices[j]===x).length;
    result.textContent=score+" of "+pattern.length+" positions correct. The grid shows the original order. "+
      (score===pattern.length?"Try another length.":"Missed steps appear in red. You chose squares "+choices.map(x=>x+1).join(", ")+" counting from the top left, row by row.");
  }
  $("#hide").onclick=()=>{
    $("#hide").hidden=true;
    paint(false);
    viewer.show(["pfc","parietal"]);
    result.textContent="Keep the sequence in mind. Prefrontal cortex supports working memory. Start with the first square.";
    cells[0].focus({preventScroll:true});
  };
  $("#length").onchange=$("#again").onclick=study;
  $("#replay").onclick=()=>{
    viewer.show(["hip","visual"]);
    result.textContent="The dot traces one example of hippocampal replay towards cortex. Compare the deep sleep EEG on the brain page.";
  };
  study();
}

const experiments=new Map([
  ["fatigue",[fatigue,"Mental fatigue and recovery","What changes after a night awake?",[-20,18],"../../../organs/brain.html?scenario=allNighter","Explore an all-nighter"]],
  ["motivation",[motivation,"Motivation and delay","Would you wait for more?",[-26,25],"#decisions","Explore decisions"]],
  ["rumination",[rumination,"The default mode network","Round in circles, or getting somewhere?",[-10,28],"#emotion","Explore appraisal"]],
  ["meditation",[meditation,"Focused attention","What happens when attention wanders?",[-15,25],"#attention","Try the reaction game"]],
  ["social",[social,"Social cues and empathy","Can you tell how a friend feels?",[16,16],"#emotion","Compare interpretations"]],
  ["nutrition",[nutrition,"Glucose and the brain","Does lunch give the brain more fuel?",[-12,20],"../../../organs/pancreas.html?view=full#glucose","Explore blood glucose"]],
  ["exercise",[exerciseBrain,"The brain during exercise","What changes on a run?",[-12,12],"../../../explore/exercise.html?view=full#systems","Explore whole-body exercise"]],
  ["habits",[habits,"Cues and routines","What do you reach for next?",[16,20],"#reward","Compare reward learning"]],
  ["ageing",[ageing,"Cognitive ageing","Do all abilities change together?",[16,16],"../../../explore/lifespan.html?view=full#systems","Explore the lifespan"]],
  ["sleep",[sleepLearning,"Learning and replay","What changes while you sleep?",[-10,22],"../../../organs/brain.html?view=full#sleep","Explore sleep stages"]],
  ["decisions",[decisions,"Value and uncertainty","A sure five points or a chance at ten?",[-40,29],"#reward","Explore prediction errors"]],
  ["attention",[attention,"Attention and conflict","How fast can you react?",[16,18],"../../../organs/brain.html?view=full#anatomy","Explore the cortex"]],
  ["stress",[stress,"Working memory under pressure","What changes before a presentation?",[14,16],"../../../organs/glands.html?view=full#adrenal","Explore cortisol through the day"]],
  ["plasticity",[plasticity,"Inside a synapse","How does a synapse grow stronger?",[-12,12],"../../../organs/brain.html?view=full#anatomy","See the whole neuron"]],
  ["senses",[senses,"Sight, hearing and touch","Where does a signal go next?",[14,14],"#hemispheres","See what crosses over"]],
  ["hemispheres",[hemispheres,"Sharing a visual cue","Which side sees the diamond?",[-90,72],"../../../organs/eyes.html","Explore visual fields"]],
  ["emotion",[emotion,"Cortex and limbic system","How does interpretation change a response?",[14,16],"../../../organs/brain.html?view=full#anatomy","Explore brain anatomy"]],
  ["reward",[reward,"The reward circuit","How surprising is a prize?",[-25,12],"../../../organs/brain.html?view=full#signals","Explore neural signals"]],
  ["memory",[memory,"From seeing to remembering","Can you recall the order?",[16,18],"../../../organs/brain.html?view=full#sleep","Explore sleep and EEG"]]
]);
function loadExperiment(){
  const hash=location.hash.slice(1);
  const key=experiments.has(hash)?hash:"hemispheres";
  const [start,title,question,view,url,label]=experiments.get(key);
  const menu=$("#experimentMenu");
  menu.value=key;
  const group=menu.selectedOptions[0].parentElement;
  $("#related").replaceChildren();
  for(const option of group.children){
    const link=document.createElement("a");
    link.href="#"+option.value;
    link.textContent=option.textContent;
    if(option.value===key) link.setAttribute("aria-current","page");
    $("#related").append(link);
  }
  $("#position").textContent=(menu.selectedIndex+1)+" / "+menu.length;
  const move=step=>location.hash=menu.options[(menu.selectedIndex+step+menu.length)%menu.length].value;
  $("#prev").onclick=()=>move(-1);
  $("#next").onclick=()=>move(1);
  menu.onchange=()=>location.hash=menu.value;
  $("#title").textContent=title;
  $("#question").textContent=question;
  $("#more").href=url;
  $("#more").textContent=label+" →";
  const micro=key==="plasticity";
  $("canvas").setAttribute("aria-label","Rotate the "+(micro?"synapse":"brain")+" with arrow keys or drag");
  $("#view").setAttribute("aria-label",micro?"View of the synapse":"View of the brain");
  viewer.reset(view);
  $("#deeper").open=false;
  $("#deeper div").innerHTML="";
  start();
}
// The notes are a file of their own, fetched when a reader first opens one.
const deeper=$("#deeper");
deeper.ontoggle=()=>{
  if(!deeper.open) return;
  const fill=()=>{$("#deeper div").innerHTML=DEEPER[$("#experimentMenu").value]};
  if(window.DEEPER) return fill();
  const file=document.createElement("script");
  file.src="deeper.js";
  file.onload=fill;
  file.onerror=()=>{$("#deeper div").textContent="This note could not be loaded. Close it and try again."};
  document.head.append(file);
};
window.addEventListener("hashchange",loadExperiment);
$("#reset").onclick=loadExperiment;
loadExperiment();
// In one column the figure would be out of sight below the activity. It stays
// at the foot of the screen instead, small, until the reader enlarges it.
const column=matchMedia("(max-width:950px) and (min-height:600px)");
let large=false;
function place(){
  const node=$("canvas"), small=column.matches&&!large;
  document.body.classList.toggle("pinned",small);
  $("#see").textContent=large?"Smaller":"Larger";
  node.dataset.more=0;
  node.__fit();
  if(small){node.dataset.more=168-node.clientHeight;node.__fit()}
  // Refitting clears the canvas, even when it ends at the same size.
  viewer.redraw();
}
$("#see").onclick=()=>{
  large=!large;
  place();
  if(large) $("canvas").scrollIntoView({block:"center"});
};
column.onchange=place;
window.addEventListener("resize",place);
place();
