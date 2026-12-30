// "True or myth?" above the figure. After each answer the page's own controls
// show the evidence. A card is [statement, whether it is true, why, show()],
// or [question, selector of the right part's button, why] for a part to find.
// Tapping a part in the figure presses the same button.
function skinMyths(cards){
  const box=document.createElement("div");
  box.className="dare";
  box.innerHTML='<p id="myth" aria-live="polite"></p><div class="fig-tools"><button data-myth="1">True</button><button data-myth="0">Myth</button><button id="mythNext" hidden></button></div>';
  document.querySelector("main").before(box);
  const text=box.firstChild, answers=box.querySelectorAll("[data-myth]"), next=box.querySelector("#mythNext");
  let at=0,right=0,find=null;
  function ask(){
    const [question,answer]=cards[at],part=typeof answer==="string";
    find=part?{missed:false,answer:document.querySelector(answer)}:null;
    text.innerHTML=part?"<b>Find it.</b> "+question+" Tap it in the figure, or use the buttons below the figure.":"<b>True or myth?</b> "+question;
    for(const b of answers) b.hidden=part;
    next.hidden=true;
  }
  function tell(hit,verdict,why){
    const last=++at===cards.length;
    right+=hit;
    text.innerHTML="<b>"+verdict+"</b> "+why+(last?" You got "+right+" of "+cards.length+(find?.missed?" first time":"")+".":"");
    for(const x of answers) x.hidden=true;
    find=null;
    next.hidden=false;next.textContent=last?"Start again":"Next";
    if(last) at=right=0;
  }
  for(const b of answers) b.onclick=()=>{
    const [,truth,why,show]=cards[at], hit=!!+b.dataset.myth===truth;
    show();
    tell(hit,(hit?"Yes, it is ":"It is ")+(truth?"true":"a myth")+".",why);
    next.focus({preventScroll:true});
  };
  // Every part button on the page is a possible answer while a card asks for one.
  const parts=cards.map(c=>c[1]).find(a=>typeof a==="string")?.match(/\[[\w-]+/)[0]+"]";
  addEventListener("click",e=>{
    const b=find&&e.target.closest?.(parts);
    if(!b) return;
    if(b===find.answer) tell(!find.missed,"Yes, the "+b.textContent.toLowerCase()+".",cards[at][2]);
    else{find.missed=true;text.innerHTML="<b>That is the "+b.textContent.toLowerCase()+".</b> "+cards[at][0]}
  });
  next.onclick=()=>{ask();if(!find) answers[0].focus({preventScroll:true})};
  ask();
}
// Press a control of the page, or set a slider.
function skinShow(selector,value){
  const node=document.querySelector(selector);
  if(value===undefined) return node.click();
  node.value=value;node.dispatchEvent(new Event("input",{bubbles:true}));
}
