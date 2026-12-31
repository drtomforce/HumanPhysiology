// Guess the next stop of a signal from the eyes, the ears or a hand.
function senses(){
  const kinds={
    sight:["◆","#a8432c","eyes",["eyes","chiasm","relay","visual"],"See","You see a diamond.",
      "It ends at the back of the brain, far from the eyes. In the optic chiasm, fibres from the inner half of each retina cross."],
    hear:["♪","#164e58","ear",["ear","stem","relay","auditory"],"Hear","You hear a note.",
      "Signals from each ear reach both sides of the brain, so damage on one side rarely causes deafness. The figure shows one side."],
    touch:["✋","#164e58","palm",["palm","stem","relay","sensory"],"Touch","Something touches your right hand.",
      "The route crosses in the brainstem, so touch on your right hand arrives in the left side of the brain."]
  };
  const names={chiasm:"Optic chiasm",stem:"Brainstem",relay:"Thalamus",visual:"Visual cortex",auditory:"Auditory cortex",
    sensory:"Sensory cortex",hip:"Hippocampus",motor:"Motor cortex"};
  const done=new Set();
  task.innerHTML=`
    <div class="fig-tools" id="senses">${Object.entries(kinds).map(([id,k])=>`<button id="${id}">${k[4]}</button>`).join("")}</div>
    <p id="rule" aria-live="polite"></p>
    <div class="fig-tools" id="answers"></div>
    <div class="marks" id="goes" aria-hidden="true"></div>`;
  alternatives("#senses",id=>{
    const [icon,color,from,route,,event,lesson]=kinds[id], first=[];
    let missed=false;
    // Hearing is clearest from the front, with an ear on each side.
    viewer.reset(id==="hear"?[60,8]:id==="touch"?[34,10]:[14,14]);
    viewer.seeing(icon,color,0,from);
    result.textContent="";
    function ask(said){
      const at=first.length, next=route[at+1];
      viewer.show(route.slice(0,at+1));
      $("#goes").innerHTML=goes(3,first);
      $("#answers").replaceChildren();
      if(!next){
        done.add(id);
        const n=first.filter(Boolean).length;
        $("#rule").textContent=said+" That is the whole route. You found "+n+" of 3 stops first time.";
        result.textContent=lesson+(done.size===3?
          " You have now followed all three, and each one stopped in the thalamus. Smell is the exception among the senses: it can reach the cortex without that stop.":
          " Try another sense. Which stop do they share?");
        return;
      }
      $("#rule").textContent=said+" Where does the signal go next?";
      missed=false;
      const others=at===0?["hip","motor"]:at===1?["hip",route[3]]:["visual","auditory","sensory"].filter(k=>k!==next);
      for(const key of [next,...others].sort(()=>Math.random()-.5)){
        const button=document.createElement("button");
        button.textContent=names[key];
        button.dataset.stop=key;
        button.onclick=()=>{
          if(key!==next){
            missed=button.disabled=true;
            $("#rule").textContent=key===route[3]?"It gets there in the end, but it makes a stop first. Which one?":"Not the "+names[key].toLowerCase()+". Try another.";
            return;
          }
          first.push(!missed);
          ask("Yes, the "+names[key].toLowerCase()+".");
          $("#answers button,#senses button:not([aria-pressed=true])").focus({preventScroll:true});
        };
        $("#answers").append(button);
      }
    }
    ask(event);
  });
}
