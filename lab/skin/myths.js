// "True or myth?" above the figure. After each answer the page's own controls
// show the evidence. A card is [statement, whether it is true, why, show()].
function skinMyths(cards){
  const box=document.createElement("div");
  box.className="dare";
  box.innerHTML='<p id="myth" aria-live="polite"></p><div class="fig-tools"><button data-myth="1">True</button><button data-myth="0">Myth</button><button id="mythNext" hidden></button></div>';
  document.querySelector("main").before(box);
  const text=box.firstChild, answers=box.querySelectorAll("[data-myth]"), next=box.querySelector("#mythNext");
  let at=0,right=0;
  function ask(){
    text.innerHTML="<b>True or myth?</b> "+cards[at][0];
    for(const b of answers) b.hidden=false;
    next.hidden=true;
  }
  for(const b of answers) b.onclick=()=>{
    const [,truth,why,show]=cards[at], hit=!!+b.dataset.myth===truth, last=++at===cards.length;
    right+=hit;show();
    text.innerHTML="<b>"+(hit?"Yes, it is ":"It is ")+(truth?"true":"a myth")+".</b> "+why+(last?" You got "+right+" of "+cards.length+".":"");
    for(const x of answers) x.hidden=true;
    next.hidden=false;next.textContent=last?"Start again":"Next";
    next.focus({preventScroll:true});
    if(last) at=right=0;
  };
  next.onclick=()=>{ask();answers[0].focus({preventScroll:true})};
  ask();
}
// Press a control of the page, or set a slider.
function skinShow(selector,value){
  const node=document.querySelector(selector);
  if(value===undefined) return node.click();
  node.value=value;node.dispatchEvent(new Event("input",{bubbles:true}));
}
