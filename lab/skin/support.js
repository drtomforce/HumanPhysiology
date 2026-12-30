(()=>{
  const by=id=>document.getElementById("s"+id);
  const cam={yaw:-24,pitch:0,spin:false},motion=matchMedia("(prefers-reduced-motion: reduce)");
  const reference={fat:4,bone:4,tissue:4};
  const state={...reference,layer:"skin"};
  const examples={hollow:[0,4,4],fold:[4,0,3],jaw:[4,4,0],all:[1,1,1]};
  const legends={
    skin:"Both faces have the same lighting, pigment and expression. Change one setting on B and follow the contour from the lower eyelid to the jaw.",
    fat:"Gold marks the superficial cheek fat. The darker amber opening shows a deeper fat compartment. Adjust deep cheek fat and compare its extent.",
    tissue:"The pale strands represent connective tissue attachments. Adjust soft tissue support to see how the position of the overlying cheek changes relative to these anchors.",
    bone:"Ivory marks the bony support of the midface. Turn to Oblique and adjust bone projection. The model holds the lower jaw bone fixed."
  };
  const {sin,cos,abs,exp,min,max}=Math;
  const bell=(x,w)=>exp(-x*x/(w*w));
  const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  const windowAt=(angle,y)=>((angle-.715)/.525)**2+((y+.405)/.389)**2;
  let dirty=true;
  function sample(node,settings){
    const canvas={ctx:node.getContext("2d"),w:0,h:0};
    let visible=false,last="";
    // Apply changes in the same anatomical coordinates as the eye and cheek.
    function shape(p,k,x,y,z,angle,front,relief,soft){
      const a=abs(x),loss=1-settings.fat/4,recession=1-settings.bone/4,drop=1-settings.tissue/4;
      const mid=bell(a-.29,.24)*bell(y+.25,.205);
      const deep=bell(a-.38,.235)*bell(y+.204,.195);
      const lower=bell(a-.43,.163)*bell(y+.68,.155)*front;
      const cheek=bell(a-.45,.218)*bell(y+.36,.26)*front;
      const groove=bell(a-(.19-.49*(y+.28)),.045)*bell(y+.388,.15);
      const anchor=bell(a-.295,.058)*bell(y+.68,.13);
      const bone=-.093*recession*mid*smooth((y+.59)/.20);
      const surface=soft-.112*loss*deep+drop*(.05*lower-.043*anchor+.035*cheek)
        -(.022+.022*recession+.026*drop)*groove;
      const cut=state.layer==="skin"?0:smooth((1-windowAt(angle,y))*4);
      const tissue=state.layer==="bone"?-.108:state.layer==="tissue"?-.046+.023*cheek:
        surface-.04;
      const move=drop*(1-cut*(state.layer==="bone"?1:state.layer==="tissue"?.65:0));
      p[k]=x+Math.sign(x)*move*.05*lower;
      p[k+1]=y-move*(.111*cheek+.079*lower);
      p[k+2]=z+front*(relief-soft+bone+surface*(1-cut)+tissue*cut);
    }
    function paint(tex,k,x,y,angle){
      const w=windowAt(angle,y);
      if(w>=1) return false;
      const a=abs(x);
      let r=151,g=66,b=49;
      if(w<.93){
        if(state.layer==="bone"){
          const ridge=bell(y+.18,.077)+.7*bell(y+.7,.062);
          r=221+28*ridge;g=192+33*ridge;b=145+54*ridge;
        }else if(state.layer==="tissue"){
          const strand=bell(sin(29*y+4*sin(5*a)+settings.tissue*.24*a),.26);
          const web=bell(sin(72*a+8*y),.23);
          r=164+84*strand+20*web;g=73+145*strand+36*web;b=64+115*strand+22*web;
        }else{
          const cell=sin(66*x+sin(28*y))*cos(y*63+sin(22*x));
          const deep=((angle-.548)/(.155+.03*settings.fat))**2+((y+.262)/(.083+.022*settings.fat))**2;
          const border=deep>.85&&deep<1.12;
          r=border?163:deep<1?208+18*cell:247+11*cell;
          g=border?81:deep<1?123+23*cell:185+31*cell;
          b=border?38:deep<1?45+13*cell:85+25*cell;
        }
      }
      tex[k]=r;tex[k+1]=g;tex[k+2]=b;return true;
    }
    const model=skinHead(node,canvas,cam,{shape,paint});
    function update(){
      const key=state.layer+(state.layer==="fat"?settings.fat:state.layer==="tissue"?settings.tissue:"");
      model.update({depth:state.layer==="skin"?0:1,full:1,light:47,tone:1,shade:0,detail:1},true,key!==last);
      last=key;dirty=true;
    }
    function fit(){
      canvas.w=node.clientWidth;canvas.h=min(425,canvas.w*1.12);
      const dpr=window.__exportDpr||min(2,devicePixelRatio);
      node.style.height=canvas.h+"px";node.width=canvas.w*dpr;node.height=canvas.h*dpr;
      canvas.ctx.setTransform(dpr,0,0,dpr,0,0);dirty=true;
    }
    node.__fit=fit;new ResizeObserver(fit).observe(node);fit();
    new IntersectionObserver(l=>{visible=l.at(-1).isIntersecting;dirty=true}).observe(node);
    R3D.turnable(node,{turn,start:stop});
    node.onkeydown=e=>{
      if(!/^Arrow/.test(e.key)) return;
      e.preventDefault();turn(e.key==="ArrowLeft"?-8:e.key==="ArrowRight"?8:0,e.key==="ArrowUp"?8:e.key==="ArrowDown"?-8:0);
    };
    return {node,mesh:model.mesh,update,get visible(){return visible},draw(sharp){if(visible) model.draw(sharp)}};
  }
  const left=sample(by("A"),reference),right=sample(by("B"),state);
  function stop(){cam.spin=false;by("Spin").setAttribute("aria-pressed",false)}
  function view(y,p){stop();cam.yaw=y;cam.pitch=max(-85,min(85,p));dirty=true}
  function turn(dx,dy){view(cam.yaw+dx,cam.pitch+dy)}
  function respect(){stop();by("Spin").disabled=motion.matches}
  motion.addEventListener("change",respect);respect();
  by("Spin").onclick=()=>{cam.spin=!cam.spin;by("Spin").setAttribute("aria-pressed",cam.spin)};
  for(const b of document.querySelectorAll("[data-sview]")) b.onclick=()=>view(+b.dataset.sview,0);
  const inputs=["Fat","Bone","Tissue"];
  function update(){
    for(const id of inputs){
      const el=by(id),v=state[id.toLowerCase()];
      el.value=v;
      const label=["Lowest","Lower","Middle","Higher","Reference"][v];
      el.setAttribute("aria-valuetext",label);el.nextElementSibling.textContent=label;
    }
    const match=Object.keys(examples).find(key=>examples[key].every((v,i)=>v===state[inputs[i].toLowerCase()]));
    for(const b of document.querySelectorAll("[data-support]")) b.setAttribute("aria-pressed",b.dataset.support===match);
    const notes=[];
    if(state.fat<4) notes.push("Less deep fat leaves a hollow below the eye.");
    if(state.bone<4) notes.push("Less forward projection beside the nose changes the slope into the nasolabial fold.");
    if(state.tissue<4) notes.push("The cheek sits lower and the jawline looks fuller beside the chin.");
    by("Finding").textContent=notes.length?"In sample B, "+notes.join(" ").replace(/^./,c=>c.toLowerCase()):"The two faces match. Change just one setting to see its effect.";
    right.update();
  }
  function focusPart(key){
    state.layer=key;
    for(const b of document.querySelectorAll("[data-support-layer]")) b.setAttribute("aria-pressed",b.dataset.supportLayer===key);
    by("Legend").textContent=legends[key];
    view(-24,0);left.update();update();
  }
  for(const id of inputs) by(id).oninput=()=>{state[id.toLowerCase()]=+by(id).value;update()};
  for(const b of document.querySelectorAll("[data-support-layer]")) b.onclick=()=>focusPart(b.dataset.supportLayer);
  function example(key){
    [state.fat,state.bone,state.tissue]=examples[key];focusPart("skin");
    if(key==="jaw") view(0,0);
  }
  for(const b of document.querySelectorAll("[data-support]")) b.onclick=()=>example(b.dataset.support);
  by("Match").onclick=()=>{Object.assign(state,reference);update()};
  by("Reset").onclick=()=>example("all");
  function step(dt,real){if(cam.spin){cam.yaw+=18*real;dirty=true}}
  let still=0;
  function draw(){left.draw();right.draw();dirty=false;still=0}
  let last=0;
  function frame(now){
    requestAnimationFrame(frame);
    const dt=min(.1,(now-last)/1000);
    if(!dirty&&dt<.032) return;
    last=now;
    if(document.hidden||!(left.visible||right.visible)) return;
    step(dt,dt);
    if(dirty) draw();
    else if(still<4&&++still===4){left.draw(true);right.draw(true)}
  }
  example("all");requestAnimationFrame(frame);
  window.supportModel={left,right,cam,state,step,draw,focusPart};
})();
