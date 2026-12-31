// Display aligned samples on a fixed vertical scale. The selected point is
// also reported in text so the graph does not depend on colour alone.
function series(svg,values,selected,low,high,reference){
  svg.replaceChildren();
  const x=i=>67+i*397/(values.length-1);
  const y=v=>123-103*(v-low)/(high-low);
  for(const v of [low,(low+high)/2,high]){
    el("path",{d:"M67 "+y(v)+"H464",stroke:"var(--line-strong)",opacity:.4},svg);
    el("text",{x:57,y:y(v)+6,"text-anchor":"end","font-size":18,fill:"currentColor"},svg)
      .textContent=reference?Math.round(v*100)+"%":v;
  }
  const path=data=>data.map((v,i)=>(i?"L":"M")+x(i)+" "+y(v)).join(" ");
  if(reference) el("path",{d:path(reference),fill:"none",stroke:"currentColor","stroke-width":3,"stroke-dasharray":"7 6"},svg);
  el("path",{d:path(values),fill:"none",stroke:"var(--accent)","stroke-width":4},svg);
  el("path",{d:"M"+x(selected)+" 123V"+y(values[selected]),stroke:"currentColor","stroke-dasharray":"4 4"},svg);
  el("circle",{cx:x(selected),cy:y(values[selected]),r:7,fill:"currentColor"},svg);
  return y;
}

function fatigue(){
  task.innerHTML=`
    <p>Imagine working late. Compare going to bed at 23:00 with working through the night. Move the clock to see how much sleep pressure remains.</p>
    <div class="fig-tools" id="nightChoices"><button id="bedtime">Sleep at 23:00</button><button id="stayUp">Stay awake</button></div>
    <svg class="chart" viewBox="0 0 480 144" role="img" aria-label="Modelled sleep pressure from evening to morning"></svg>
    <small>Solid line · selected schedule &nbsp; Dashed line · other schedule</small>
    <label for="nightHour">Time · <strong id="clock"></strong></label>
    <input id="nightHour" type="range" min="18" max="30.5" step=".5" value="27">
    <div class="ends"><span>18:00</span><span>06:30</span></div>
    <div class="scale">Sleep pressure <strong id="pressureValue"></strong><meter id="loadS"></meter></div>
    <small>Sleep pressure, the need for sleep, is one cause of fatigue. The percentage is a model scale. It cannot tell you how tired you are or whether you can drive.</small>`;
  $("#deeper").innerHTML=`<details class="deeper"><summary>Go deeper</summary>
    <p>Awake · S = 1 − (1 − S₀) e<sup>−t/18.2</sup><br>Asleep · S = S₀ e<sup>−t/4.2</sup></p>
    <p>S is sleep pressure, S₀ its level when you wake or fall asleep, and t the hours since. The time constants, 18.2 and 4.2 hours, come from slow waves in the EEG (<a href="https://doi.org/10.1152/ajpregu.1984.246.2.r161">Daan 1984</a>). This is Process S of the two-process model. The body clock, Process C, is not in the graph. It lowers alertness most at around 4 to 6 in the morning.</p></details>`;
  // Process S from organs/brain.html, expressed in hours after midnight.
  const wake=18.2, sleep=4.2;
  const a=Math.exp(-16.5/wake), b=Math.exp(-7.5/sleep);
  const evening=(1-a)/(1-a*b);
  let awake;
  function refresh(){
    const hours=Number($("#nightHour").value);
    const pressure=(h,up)=>up||h<23?1-(1-evening*b)*Math.exp(-(h-6.5)/wake):evening*Math.exp(-(h-23)/sleep);
    const values=up=>Array.from({length:26},(_,i)=>pressure(18+i/2,up));
    series($("#task svg"),values(awake),(hours-18)*2,0,1,values(!awake));
    $("#clock").textContent=String(Math.floor(hours)%24).padStart(2,"0")+(hours%1?":30":":00");
    $("#loadS").value=pressure(hours,awake);
    $("#pressureValue").textContent=Math.round(100*pressure(hours,awake))+"%";
    const asleep=!awake&&hours>=23&&hours<30.5;
    viewer.network(asleep?["hypothalamus","thalamus"]:["hypothalamus","stem","pfc"]);
    result.textContent=hours<23?"Both schedules start alike. Sleep pressure builds during waking. The body clock can still help you feel alert this evening.":awake?
      "Staying awake lets sleep pressure keep rising. Lack of sleep can make it harder to hold a plan in mind, a job of the prefrontal cortex. Compare the same hour after sleep.":
      "Sleep lets pressure fall. The hypothalamus helps control when you sleep and wake. A break from work helps in another way. It does not replace sleep.";
  }
  alternatives("#nightChoices",id=>{awake=id==="stayUp";refresh()});
  $("#nightHour").oninput=refresh;
}

function motivation(){
  // Seven waits, so three choices are enough to close in on the switch.
  const waits=[1,2,4,7,14,30,60], day=n=>n+(n===1?" day":" days");
  task.innerHTML=`
    <p id="ask">Go with your first thought. Which would you take?</p>
    <div class="field"><button id="soon"></button>or<button id="late"></button></div>
    <div class="marks" id="goes" aria-hidden="true"></div>
    <div id="curve" hidden><p>What 12 points might be worth to you</p>
    <svg class="chart" viewBox="0 0 480 144" role="img" aria-label="Value of twelve later points falling as the wait grows"></svg>
    <div class="ends"><span>No wait</span><span>60 days</span></div></div>
    <small>Points only, for fun. Four quick choices say little about you, and your answer may change with what is at stake.</small>`;
  let low=0, high=waits.length, picks=0;
  const soon=$("#soon"), late=$("#late");
  function offer(){
    const wait=waits[(low+high)>>1];
    soon.textContent="8 now";
    late.textContent="12 in "+day(wait);
    $("#goes").innerHTML=goes(3,Array(picks).fill(true));
  }
  function choose(patient){
    const middle=(low+high)>>1;
    if(patient) low=middle+1; else high=middle;
    picks++;
    if(low<high) offer(); else reveal();
  }
  function reveal(){
    const most=waits[low-1], refused=waits[low];
    // Twelve later equals eight now where 12/(1+kD) = 8, between the two waits.
    const turn=refused?Math.sqrt((most??.5)*refused):60, k=.5/turn;
    $("#goes").innerHTML=goes(3,[true,true,true]);
    $("#curve").hidden=false;
    series($("#task svg"),Array.from({length:61},(_,d)=>12/(1+k*d)),Math.round(turn),0,12);
    $("#ask").textContent=!refused?"You would wait 60 days or more for 12 points.":
      (most?"You would wait "+day(most)+", but not "+day(refused)+".":"You took the 8 points even against a wait of one day.")+" One last choice, a year away:";
    result.textContent="The dot marks about where 12 later is worth the same to you as 8 now. The highlighted areas help weigh up rewards.";
    if(!refused){soon.parentElement.hidden=true;return}
    soon.textContent="8 in 365 days";
    late.textContent="12 in "+day(365+refused);
    soon.onclick=()=>far(false);
    late.onclick=()=>far(true);
  }
  function far(patient){
    soon.parentElement.hidden=true;
    $("#ask").textContent=patient?"You switched. Up close, 8 now won. From a year away, the extra wait looks small.":"You held your choice. The curve would have you switch: from a year away, the extra wait looks small.";
    viewer.network(["pfc","valuation"]);
    result.textContent="It is the same wait and the same points. Putting things off can work this way: a report wins while it is weeks away, and a message wins now. A small first step, such as one heading, brings the reward closer. Delay is only one possible reason for putting work off.";
  }
  soon.onclick=()=>choose(false);
  late.onclick=()=>choose(true);
  offer();
  viewer.network(["valuation","striatum"]);
  result.textContent="Three quick choices, then one with a twist.";
}

function rumination(){
  const thoughts=[["Why do I always stumble?",1],["What is wrong with me?",1],["Everyone must have noticed.",1],["Which slide threw me?",0],["I could mark that slide in my notes.",0],["I’ll practise that part twice tomorrow.",0]].sort(()=>Math.random()-.5);
  task.innerHTML=`
    <p id="ask">You lost your place during a talk. These thoughts come up that evening. Sort them.</p>
    <blockquote class="practice" id="innerVoice"></blockquote>
    <div class="fig-tools" id="sort"><button data-loop="1">↻ In circles</button><button data-loop="0">→ Somewhere</button></div>
    <div class="marks" id="goes" aria-hidden="true"></div>
    <small>The default mode network is involved in many kinds of inward thought. Its activity alone cannot identify rumination.</small>`;
  const hits=[];
  function next(){
    $("#innerVoice").textContent="“"+thoughts[hits.length][0]+"”";
    $("#goes").innerHTML=goes(6,hits);
  }
  for(const button of task.querySelectorAll("[data-loop]")) button.onclick=()=>{
    const [thought,loop]=thoughts[hits.length], right=+button.dataset.loop===loop;
    hits.push(right);
    viewer.network(loop?["medial","posterior","angular"]:["pfc","parietal"]);
    result.textContent="“"+thought+"” "+(loop?"This one can repeat all evening without adding anything new.":"This one leaves you with something to look at or do.")+(right?"":" That was the other pile here, though the same words can serve either.");
    if(hits.length<6){next();return}
    $("#goes").innerHTML=goes(6,hits);
    $("#sort").hidden=true;
    $("#innerVoice").textContent="“What could I do differently next time?”";
    $("#ask").textContent="You matched "+hits.filter(Boolean).length+" of 6. Here is one way to turn a circle into a step:";
    result.textContent="Going over a problem can help or hurt. Planning ahead is among the helpful kinds. Dwelling on what is wrong tends to make problems harder to solve.";
  };
  next();
  viewer.network(["medial","posterior","angular"]);
  result.textContent="The medial prefrontal cortex, posterior cingulate and angular gyrus are parts of the default mode network, which is active when thoughts turn inwards.";
}

function meditation(){
  task.innerHTML=`
    <p>Try a short, self-paced attention exercise. Feel your feet against the floor or notice a nearby sound. Keep breathing normally.</p>
    <p class="practice" id="instruction"></p>
    <div class="fig-tools"><button id="wander">My mind wandered</button><button id="notice">Notice the thought</button><button id="returnFocus">Return to the anchor</button></div>
    <p id="rounds" aria-live="polite"></p>
    <small>Stop whenever you like. The counter records button choices. Wandering is an ordinary part of this exercise.</small>`;
  let rounds=0;
  const steps=[
    ["Stay with one sensation for a moment.",["pfc","parietal"],"Keeping a goal in mind and directing attention draw on frontal and parietal areas."],
    ["Imagine remembering an unfinished errand.",["medial","posterior"],"Internally directed thought often involves the default mode network. Notice where your attention went."],
    ["Silently name what happened, such as “planning”.",["insula","acc"],"The insula and anterior cingulate are among the areas researchers have associated with noticing a lapse of attention."]
  ];
  function step(i){
    const [instruction,sites,description]=steps[i];
    $("#instruction").textContent=instruction;
    for(const [j,id] of ["wander","notice","returnFocus"].entries()) $("#"+id).disabled=j!==i;
    $("#rounds").textContent="Returns to the anchor · "+rounds;
    viewer.network(sites);
    result.textContent=description+" These are examples from research. The viewer cannot tell what you are thinking.";
  }
  $("#wander").onclick=()=>step(1);
  $("#notice").onclick=()=>step(2);
  $("#returnFocus").onclick=()=>{rounds++;step(0)};
  step(0);
}

function social(){
  // The same eyes, eyebrows and mouth each time. Only skin and hair differ.
  const friends=[["Someone has just scratched Sam’s new car.","#dca27c","#46332e"],["Noor is threading a needle.","#b97a52","#1f1a1a"],["Alex is about to open an exam result.","#f0c7a4","#9a5b2c"]];
  const feelings=["Angry","Concentrating","Worried"], picks=[];
  const face=([,skin,hair])=>`<svg class="face" viewBox="0 0 120 126" role="img" aria-label="Face with lowered eyebrows and a straight mouth">
      <ellipse cx="60" cy="64" rx="48" ry="56" fill="${skin}"/><path d="M12 58Q2 5 54 4T108 56Q95 23 76 25Q36 42 21 32Z" fill="${hair}"/>
      <g fill="#382922" stroke="#382922" stroke-linecap="round" stroke-width="4"><path d="M29 48L48 54M72 54L91 48M46 91H74" fill="none"/><circle cx="40" cy="64" r="3"/><circle cx="80" cy="64" r="3"/></g></svg>`;
  task.innerHTML=`<p id="ask"></p><div id="faces"></div><div class="fig-tools" id="feelings"></div><div class="marks" id="goes" aria-hidden="true"></div>`;
  function next(){
    const friend=friends[picks.length];
    $("#ask").textContent=friend[0]+" What does the face tell you?";
    $("#faces").innerHTML=face(friend);
    $("#goes").innerHTML=goes(3,picks.map(()=>true));
  }
  for(const feeling of feelings){
    const button=document.createElement("button");
    button.textContent=feeling;
    button.onclick=()=>{
      picks.push(feeling);
      if(picks.length<3){viewer.network(["eyes","visual","temporal","amygdala"]);next();return}
      $("#goes").innerHTML=goes(3,[true,true,true]);
      $("#feelings").hidden=true;
      $("#faces").innerHTML=friends.map((f,i)=>"<figure>"+face(f)+"<figcaption>"+picks[i]+"</figcaption></figure>").join("");
      $("#ask").textContent=new Set(picks).size>1?"Look again. The eyes, eyebrows and mouth are identical. The story did the rest.":"You read all three alike, and the eyes, eyebrows and mouth are identical. Many people let the story decide.";
      viewer.network(["temporal","pfc","medial"]);
      result.textContent="In studies, identical faces were read as strikingly different emotions depending on the situation around them. Prefrontal regions help weigh alternatives. If it matters how a friend feels, asking tells you more than the face does.";
    };
    $("#feelings").append(button);
  }
  next();
  viewer.seeing("🙂");
  viewer.network(["eyes","visual","temporal"]);
  result.textContent="Visual and temporal areas help you recognise a face. Go with your first impression.";
}

function nutrition(){
  // Half-hour samples from data/vitals.json, noon through 15:00.
  // The site can show US units. Its page says which when it opens this one.
  const us=document.documentElement.dataset.units==="us";
  const glucose=[4.8,5.4,6.9,6.6,6.1,5.6,5.3], share=glucose.map(v=>v/glucose[0]);
  const guesses={follows:share,steady:share.map(()=>1),drops:share.map(v=>2-v)};
  let guess=null;
  task.innerHTML=`
    <p>You eat lunch at 12:15, and glucose in your blood climbs. <b>What happens to the amount your brain uses?</b></p>
    <div class="fig-tools" id="fuel"><button id="follows">It rises too</button><button id="steady">It stays level</button><button id="drops">It falls</button></div>
    <svg class="chart" viewBox="0 0 480 144" role="img" aria-label="Glucose from noon through 15:00, compared with noon"></svg>
    <div class="ends"><span>12:00</span><span>15:00</span></div>
    <label for="mealTime">Time · <strong id="mealClock"></strong></label>
    <input type="range" id="mealTime" min="0" max="6" value="0">
    <p>Blood glucose · <strong id="bloodSugar"></strong><br>Brain glucose use · <strong id="brainUse"></strong></p>
    <div class="dare" id="sharper" hidden><p id="sharpAsk" aria-live="polite"><b>So will lunch make you think faster?</b></p>
      <div class="fig-tools"><button id="boost">Yes</button><button id="unknown">Cannot tell from this</button></div></div>
    <small>One day for the site’s healthy adult. The example covers ordinary meals only.</small>`;
  function update(){
    const i=Number($("#mealTime").value), meal=i===1||i===2, svg=$("#task svg");
    $("#mealClock").textContent=(12+Math.floor(i/2))+(i%2?":30":":00");
    $("#bloodSugar").textContent=us?Math.round(glucose[i]*18.016)+" mg/dL":glucose[i].toFixed(1)+" mmol/L";
    $("#brainUse").textContent=guess?Math.round(78*MET[meal?"meal":"rest"].glu)+" mg/min":"make your guess";
    // Everything is a share of its noon level, so blood and brain fit one scale.
    const y=series(svg,share,i,.5,1.5,guesses[guess]||share);
    svg.querySelector("path[stroke='var(--accent)']").setAttribute("stroke","#b8483e");
    if(guess) el("path",{d:"M67 "+y(1)+"H464",stroke:"#16776b","stroke-width":5},svg);
    const label=(text,at,fill)=>{el("text",{x:462,y:at,"text-anchor":"end","font-size":17,fill},svg).textContent=text};
    label("Blood",y(1.34),"#a63c32");
    if(guess) label(guess==="steady"?"Brain, as you guessed":"Brain",y(1)+20,"#16776b");
    if(guess==="drops") label("Your guess",y(.62),"currentColor");
    viewer.network(meal?["stem","hypothalamus"]:["hypothalamus","pfc"]);
  }
  $("#mealTime").oninput=update;
  for(const b of task.querySelectorAll("#fuel button")) b.onclick=()=>{
    guess=b.id;
    for(const x of task.querySelectorAll("#fuel button")) x.setAttribute("aria-pressed",x===b);
    $("#sharper").hidden=false;
    $("#mealTime").value=2;
    update();
    result.textContent=(guess==="steady"?"Yes. ":"It stays level. ")+"Blood glucose rises by "+Math.round(share[2]*100-100)+"% at 13:00, and the brain keeps using the same amount. It takes what it needs, and an ordinary meal does not change that.";
  };
  for(const b of task.querySelectorAll("#sharper button")) b.onclick=()=>{
    $("#sharpAsk").innerHTML="<b>"+(b.id==="unknown"?"Right.":"Not from this chart.")+"</b> It shows how much fuel is available and used. It does not measure how well anyone thinks.";
  };
  result.textContent="The red line shows blood glucose. Choose where you think the brain’s line goes.";
  update();
}
