// The same view and layer controls serve whole organs and magnified views.
// Each page retains its physiology clock, camera bounds and visibility observer.
function modelPanel(model,refresh,names,layer){
  const {node,cam}=model, motion=matchMedia("(prefers-reduced-motion: reduce)");
  const views=document.createElement("div"), layers=document.createElement("div");
  for(const [row,title] of [[views,"Camera views"],[layers,"Model layers"]]){
    row.className="fig-tools";
    row.setAttribute("role","group");
    row.setAttribute("aria-label",title);
  }
  const reset=document.querySelector("#home,#reset");
  const presets=reset.closest("div");
  node.before(views,layers);
  if(presets?.querySelector("[data-view]")) layers.append(...presets.children);
  views.append(reset);
  if(presets && !presets.textContent.trim()) presets.remove();
  function button(row,title,handler){
    const b=document.createElement("button");
    b.type="button";
    b.textContent=title;
    b.onclick=handler;
    row.append(b);
    return b;
  }
  function toggle(title,key,value){
    const b=button(key==="spin"?views:layers,title,()=>set(!cam[key]));
    b.dataset.layer=key;
    function set(on){
      cam[key]=on;
      b.setAttribute("aria-pressed",on);
      refresh();
    }
    set(value);
    return set;
  }
  const range=model.left?30:model.mesh?35:0;
  const pitch=cam.pitch;
  const angles=range?[["Left",-range,pitch],["Right",range,pitch],["Above",0,model.mesh?65:25]]:
    names?.frontal?[["Front",90,0],["Left",0,0],["Right",180,0]]:
    [["Left",-90,0],["Right",90,0],["Back",180,0],["Above",0,75]];
  for(const [title,y,p] of angles) button(views,title,()=>{
    cam.yaw=y;
    cam.pitch=p;
    refresh();
  });
  const spin=toggle("Spin","spin",false);
  toggle("Labels","labels",true);
  if(layer) toggle(layer,"signals",true);
  function respect(){
    views.querySelector("[data-layer=spin]").disabled=motion.matches;
    if(motion.matches) spin(false);
  }
  respect();
  motion.addEventListener("change",respect);
  function stop(){if(cam.spin) spin(false)}
  node.addEventListener("pointerdown",stop);
  node.addEventListener("keydown",stop);
  for(const row of [views,layers]) row.addEventListener("click",e=>{
    if(e.target.closest("button") && e.target.dataset.layer===undefined) stop();
  });
  if(names) modelLabels(model,names);
  let direction=1;
  return dt=>{
    if(!cam.spin) return;
    cam.yaw+=dt*16*direction;
    // The globe and the uncoiled membrane have bounded cameras.
    if(range && Math.abs(cam.yaw)>=range){
      cam.yaw=Math.sign(cam.yaw)*range;
      direction=-Math.sign(cam.yaw);
    }
    refresh();
  };
}

// Read the projected mesh after the depth pass. Keep label positions until
// the camera, selected anatomy, resolution or the set of meshes changes.
function modelLabels(model,names){
  const {node,cam,meshes,draw,pick,focusPart}=model;
  const ctx=node.getContext("2d"), style=getComputedStyle(node);
  const labels=model.labels=Object.entries(names).map(([id,name])=>({
    id,text:id==="nerve"?"VIII nerve":id==="canals"?"Balance canals":Array.isArray(name)?name[0]:name
  }));
  const byId=new Map(labels.map(l=>[l.id,l])), sides=[[],[]];
  let yaw,pitch,width,height,first,active="",stale=true;
  model.focusPart=id=>{active=id;stale=true;focusPart(id)};
  model.pick=(x,y)=>{
    if(cam.labels) for(const l of labels)
      if(l.shown && x>=l.left && x<=l.right && Math.abs(y-l.cy)<11) return l.id;
    return pick(x,y);
  };
  function layout(w,h){
    const small=w<420, horizontal=names.pinna || names.soma || names.frontal;
    const compact=small && names.glomerulus;
    sides[0].length=sides[1].length=0;
    for(const l of labels){l.shown=false;l.x=l.y=l.count=0}
    for(const m of meshes){
      if(m.hidden) continue;
      const s=m.sp;
      for(let i=0;i<m.faces.length;i++){
        const it=m.drawItems[i];
        if(!it.visible) continue;
        const l=byId.get(m.ids?m.ids[i]:m.part);
        if(!l) continue;
        const a=it.f[0]*2,b=it.f[2]*2;
        const x=(s[a]+s[b])/2,y=(s[a+1]+s[b+1])/2;
        if(x<4||x>w-4||y<5||y>h-5) continue;
        l.x+=x;l.y+=y;l.count++;
      }
    }
    for(const l of labels){
      if(!l.count) continue;
      l.x/=l.count;l.y/=l.count;
      if(compact && !["afferent","glomerulus","pct","tdl","tal","cd"].includes(l.id) && l.id!==active) continue;
      if(pick(l.x,l.y)!==l.id){
        // A projected centre can lie outside a curved or partly hidden mesh.
        // Look along the same mesh for another exposed patch.
        let found=false,tries=0;
        outer: for(const m of meshes){
          if(m.hidden || (!m.ids && m.part!==l.id)) continue;
          for(let i=m.faces.length-1;i>=0 && tries<8;i-=Math.max(1,Math.floor(m.faces.length/17))){
            if(!m.drawItems[i].visible || (m.ids && m.ids[i]!==l.id)) continue;
            const a=m.faces[i][0]*2,b=m.faces[i][2]*2;
            const x=(m.sp[a]+m.sp[b])/2,y=(m.sp[a+1]+m.sp[b+1])/2;
            if(x<4||x>w-4||y<5||y>h-5) continue;
            tries++;
            if(pick(x,y)===l.id){l.x=x;l.y=y;found=true;break outer}
          }
        }
        if(!found) continue;
      }
      if(names.pinna && l.id!==active){
        const detail=["malleus","incus","stapes","oval"].includes(l.id);
        if(detail && !model.middle) continue;
        if(small && ["vestibule","oval","middleear"].includes(l.id)) continue;
        if(!model.middle && ["vestibule","middleear"].includes(l.id)) continue;
      }
      l.span=ctx.measureText(l.text).width+10;
      sides[Number(horizontal?l.y>h/2:l.x>w/2)].push(l);
    }
    for(let side=0;side<2;side++){
      const list=sides[side];
      if(horizontal){
        list.sort((a,b)=>a.x-b.x);
        let room=w, end=0;
        for(const l of list) room-=l.span;
        while(room<0){
          const i=list.findLastIndex(l=>l.id!==active);
          if(i<0) break;
          room+=list[i].span;
          list.splice(i,1);
        }
        for(const l of list){
          l.left=Math.max(end,Math.min(end+room,l.x-l.span/2));
          room-=l.left-end;
          end=l.right=l.left+l.span;
          l.cy=side?h-14:14;
          l.shown=true;
        }
        continue;
      }
      list.sort((a,b)=>a.y-b.y);
      let prev=-10;
      for(let i=0;i<list.length;i++){
        const l=list[i], span=l.span;
        l.left=side?w-span:0;
        l.right=l.left+span;
        l.cy=Math.min(h-12-(list.length-i-1)*25,Math.max(prev+25,l.y));
        if(l.x>l.left-15 && l.x<l.right+15)
          l.cy=l.y<h/2?Math.max(prev+25,l.cy-52):Math.min(h-12-(list.length-i-1)*25,l.cy+52);
        prev=l.cy;
        l.shown=true;
      }
    }
  }
  model.draw=()=>{
    draw();
    if(!cam.labels) return;
    const w=node.clientWidth,h=node.clientHeight;
    ctx.save();
    ctx.font=(w<420?"10.5":"12")+"px system-ui";
    ctx.textBaseline="middle";
    ctx.textAlign="left";
    if(stale||width!==node.width||height!==node.height||yaw!==cam.yaw||pitch!==cam.pitch||first!==meshes[0]){
      width=node.width;height=node.height;yaw=cam.yaw;pitch=cam.pitch;first=meshes[0];stale=false;
      layout(w,h);
    }
    const ink=style.color, paper=style.getPropertyValue("--surface"), muted=style.getPropertyValue("--muted");
    /* no box behind a name: its line stops at the text, and a thin outline keeps it readable over the model */
    ctx.lineJoin="round";
    for(const l of labels){
      if(!l.shown) continue;
      ctx.strokeStyle=l.id===active?ink:muted;
      ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(l.x,l.y);
      const under=l.x>l.left && l.x<l.right;
      ctx.lineTo(under?l.x:l.x<l.left?l.left:l.right,under?l.cy+Math.sign(l.y-l.cy)*9:l.cy);
      ctx.stroke();
      ctx.fillStyle=ctx.strokeStyle;
      ctx.beginPath();ctx.arc(l.x,l.y,2.4,0,Math.PI*2);ctx.fill();
    }
    for(const l of labels){
      if(!l.shown) continue;
      const on=l.id===active;
      if(on){ ctx.fillStyle=ink; ctx.fillRect(l.left,l.cy-10,l.right-l.left,20); }
      else { ctx.strokeStyle=paper; ctx.lineWidth=3; ctx.strokeText(l.text,l.left+5,l.cy); }
      ctx.fillStyle=on?paper:ink;
      ctx.fillText(l.text,l.left+5,l.cy);
    }
    ctx.restore();
  };
}
