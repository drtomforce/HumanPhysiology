// Makes the parts of a figure answer to a tap. spots() lists what can be seen
// now, front first, as [x, y, reach, name, press] in CSS pixels on the canvas.
// Every press has a button or a slider on the page that does the same.
function skinTouch(node,spots){
  const tag=document.createElement("b");
  tag.className="touchTag";tag.hidden=true;tag.setAttribute("aria-hidden",true);
  node.after(tag);
  let timer;
  function near(e){
    const box=node.getBoundingClientRect(),x=e.clientX-box.left,y=e.clientY-box.top;
    let best,least=1;
    for(const s of spots()){
      const d=Math.hypot(s[0]-x,s[1]-y)/s[2];
      if(d<least){least=d;best=s}
    }
    return best;
  }
  function show(s){
    clearTimeout(timer);
    tag.hidden=!s;
    if(!s) return;
    tag.textContent=s[3];
    tag.style.left=node.offsetLeft+Math.max(50,Math.min(node.clientWidth-50,s[0]))+"px";
    tag.style.top=node.offsetTop+Math.max(30,s[1]-10)+"px";
  }
  // A finger leaves the figure as it lifts, right before the name is needed.
  node.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse") show()});
  return {
    hover(e){const s=near(e);node.style.cursor=s?"pointer":"";show(s)},
    tap(e){const s=near(e);show(s);if(!s) return;timer=setTimeout(show,2500);if(s[4]) s[4]()},
    hide:()=>show()
  };
}
