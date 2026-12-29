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
    <small>Sleep pressure is one contributor to fatigue. The percentage is a model scale. It cannot measure concentration, exhaustion or readiness to drive.</small>`;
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
      "Staying awake lets sleep pressure keep rising. Lack of sleep can make prefrontal tasks such as holding a plan in mind harder. Compare the same hour after sleep.":
      "Sleep lets pressure fall. The hypothalamus helps regulate sleep and waking. An earlier break from work and a night of sleep are different forms of recovery.";
  }
  alternatives("#nightChoices",id=>{awake=id==="stayUp";refresh()});
  $("#nightHour").oninput=refresh;
}

function motivation(){
  task.innerHTML=`
    <p>You can take eight points now or twelve later. Change the wait and compare your choice with the model.</p>
    <div class="fig-tools"><button id="nowChoice">8 now</button><button id="laterChoice">12 later</button></div>
    <label for="delayDays">Wait · <strong id="days"></strong></label>
    <input id="delayDays" type="range" min="0" max="30" value="7">
    <label for="discount">How strongly delay matters in this example</label>
    <select id="discount"><option value=".02">A little</option><option value=".1" selected>Moderately</option><option value=".25">A lot</option></select>
    <div class="scale">Value now <strong>8.0</strong><meter max="12" value="8"></meter>
      Value of waiting today <strong id="laterValue"></strong><meter id="laterMeter" max="12"></meter></div>
    <p id="choice" aria-live="polite"></p>
    <div class="fig-tools"><button id="startSmall">Apply this to procrastination</button></div>
    <small>The later reward always pays twelve. The example divides twelve by one plus a chosen rate times days. The settings do not measure your motivation.</small>`;
  function update(){
    const days=Number($("#delayDays").value);
    const value=12/(1+days*Number($("#discount").value));
    $("#days").textContent=days+(days===1?" day":" days");
    $("#laterValue").textContent=value.toFixed(1);
    $("#laterMeter").value=value;
    $("#choice").textContent="";
    viewer.network(["valuation","striatum"]);
    result.textContent="The model gives "+(value===8?"both options equal value.":value>8?"more value to waiting.":"more value to the immediate reward.")+" The highlighted areas contribute to evaluating rewards. Your own choice can differ.";
  }
  $("#delayDays").oninput=$("#discount").onchange=update;
  $("#nowChoice").onclick=()=>{$("#choice").textContent="You chose eight now. Would a shorter wait change your choice?"};
  $("#laterChoice").onclick=()=>{$("#choice").textContent="You chose twelve later. How long would you be willing to wait?"};
  $("#startSmall").onclick=()=>{
    viewer.network(["pfc","dorsal"]);
    result.textContent="A finished report may feel distant while checking a message offers something now. Try making the first step concrete, such as writing one heading. Delay is only one possible reason for putting work off.";
  };
  update();
}

function rumination(){
  task.innerHTML=`
    <p>You lose your place during a presentation. Explore three ways the same memory can occupy your attention afterwards.</p>
    <div id="thoughtModes" class="fig-tools"><button id="reflect">Reflect</button><button id="repeatThought">Replay it</button><button id="makePlan">Make a plan</button></div>
    <blockquote id="innerVoice"></blockquote>
    <p id="prompt"></p>
    <small>The default mode network is involved in many kinds of inward thought. Its activity alone cannot identify rumination.</small>`;
  alternatives("#thoughtModes",id=>{
    const plan=id==="makePlan", repeat=id==="repeatThought";
    viewer.network(plan?["pfc","parietal"]:["medial","posterior","angular"]);
    $("#innerVoice").textContent=plan?"“I’ll mark the next transition on my notes.”":repeat?"“Why did I stumble? Why did I stumble? Why did I stumble?”":"“I lost my place just after the second slide.”";
    $("#prompt").textContent=plan?"What is one action you could check off?":repeat?"Did the next repetition add information?":"Which part of that memory is observable?";
    result.textContent=plan?"Planning draws on networks that help hold a goal and guide attention. You can return to the memory later.":"The medial prefrontal cortex, posterior cingulate and angular gyrus are parts of the default mode network. "+(repeat?"Here the same negative question repeats without a new answer. Compare the markers with reflection.":"Remembering what happened can be useful. Try replaying the same question.");
  });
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
  task.innerHTML=`
    <p>A friend falls quiet while you are talking. Their eyebrows draw together. What could that mean?</p>
    <svg class="face" viewBox="0 0 120 126" role="img" aria-label="Illustrated face with lowered eyebrows and a straight mouth">
      <ellipse cx="60" cy="64" rx="48" ry="56" fill="#dca27c"/>
      <path d="M12 58Q2 5 54 4T108 56Q95 23 76 25Q36 42 21 32Z" fill="#46332e"/>
      <g fill="#382922" stroke="#382922" stroke-linecap="round" stroke-width="4">
        <path d="M29 48L48 54M72 54L91 48M46 91H74" fill="none"/>
        <circle cx="40" cy="64" r="3"/><circle cx="80" cy="64" r="3"/>
      </g><path d="M60 65L56 77H64" fill="none" stroke="#985f43" stroke-width="3"/>
    </svg>
    <div class="fig-tools"><button id="guessFeeling">They’re angry with me</button><button id="consider">They might be concentrating</button></div>
    <blockquote id="reply">Choose an interpretation, then ask.</blockquote>
    <button id="askFriend" disabled>Ask how they’re feeling</button>`;
  function guess(angry){
    viewer.network(["temporal",angry?"amygdala":"pfc"]);
    $("#reply").textContent=angry?"You feel defensive. What evidence do you have?":"You pause. What information is missing?";
    $("#askFriend").disabled=false;
    result.textContent="The expression stayed the same. "+(angry?"The amygdala helps tag emotionally important cues.":"Prefrontal regions help weigh alternative interpretations.")+" Neither interpretation is certain.";
  }
  $("#guessFeeling").onclick=()=>guess(true);
  $("#consider").onclick=()=>guess(false);
  $("#askFriend").onclick=()=>{
    viewer.network(["temporal","medial"]);
    $("#reply").textContent="“I hardly slept last night. Could we take a break?”";
    result.textContent="In this story your friend is tired. An empathic response might be “Of course. Would you like some quiet or company?” Asking gave you context the expression alone could not supply.";
  };
  viewer.network(["visual","temporal"]);
  result.textContent="Visual and temporal areas help you recognise a face. Separate what you see from what you infer about the person.";
}

function nutrition(){
  // Half-hour samples from data/vitals.json, noon through 15:00.
  // The site can show US units. Its page says which when it opens this one.
  const us=document.documentElement.dataset.units==="us", k=us?18.016:1;
  const glucose=[4.8,5.4,6.9,6.6,6.1,5.6,5.3].map(v=>v*k);
  task.innerHTML=`
    <p>Lunch is at 12:15 in the modelled day. Compare blood glucose with the brain’s estimated glucose use before and after the meal.</p>
    <label for="mealTime">Time · <strong id="mealClock"></strong></label>
    <input type="range" id="mealTime" min="0" max="6" value="0">
    <p>Blood glucose · <strong id="bloodSugar"></strong></p>
    <svg class="chart" viewBox="0 0 480 144" role="img" aria-label="Blood glucose from noon through 15:00"></svg>
    <div class="ends"><span>12:00</span><span>15:00</span></div>
    <p>Brain glucose use · <strong id="brainUse"></strong></p>
    <strong>Does a higher reading mean sharper thinking?</strong>
    <div class="fig-tools"><button id="boost">Yes</button><button id="unknown">Cannot tell</button></div>
    <small>These samples describe the site’s healthy adult on one day. The example covers ordinary meal changes only.</small>`;
  function update(){
    const i=Number($("#mealTime").value), meal=i===1||i===2;
    $("#mealClock").textContent=(12+Math.floor(i/2))+(i%2?":30":":00");
    $("#bloodSugar").textContent=us?Math.round(glucose[i])+" mg/dL":glucose[i].toFixed(1)+" mmol/L";
    $("#brainUse").textContent=Math.round(78*MET[meal?"meal":"rest"].glu)+" mg/min";
    series($("#task svg"),glucose,i,us?70:4,us?150:8);
    viewer.network(meal?["stem","hypothalamus"]:["hypothalamus","pfc"]);
    result.textContent=meal?"The brainstem and hypothalamus receive signals about a meal. Blood glucose rises, while the brain model keeps its glucose use steady.":"Blood concentration and the rate at which the brain uses glucose are different quantities. Compare noon with 13:00.";
  }
  $("#mealTime").oninput=update;
  $("#boost").onclick=()=>{result.textContent="Compare the units. A blood concentration tells you neither how fast the brain uses fuel nor how well someone performs."};
  $("#unknown").onclick=()=>{result.textContent="Correct. Glucose transport helps maintain the brain’s supply across ordinary meal changes. This model does not predict cognitive performance."};
  update();
}
