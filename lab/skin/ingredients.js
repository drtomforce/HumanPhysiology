(()=>{
  const by=id=>document.getElementById("in"+id);
  const papers=q=>"https://pubmed.ncbi.nlm.nih.gov/?term="+encodeURIComponent(q);
  const options={
    retinoid:{
      name:"Tretinoin and fine lines",target:"Cell signalling and collagen",layers:[1,2],
      guide:"Gold rings highlight cell nuclei. The coral bundles below represent collagen. Switch the mechanism off to find the same structures without the highlights.",
      mechanism:"Tretinoin is a prescription retinoid. It binds to receptors in cell nuclei and changes gene activity. It affects how epidermal cells mature and can stimulate collagen production in sun-damaged skin.",
      evidence:"Multiple randomised trials support topical tretinoin for fine wrinkles associated with sun damage. Improvement takes time and varies between people.",
      limit:"The evidence for tretinoin does not transfer directly to a cosmetic retinol serum. Retinol must first be converted to active retinoic acid in skin.",
      safety:"Dryness, peeling and burning are common. Avoid topical retinoids during pregnancy or when planning pregnancy. Discuss prescription use with a clinician.",
      source:"Sitohang et al. · Tretinoin systematic review",url:papers("Sitohang tretinoin photoaging systematic review")
    },
    ascorbic:{
      name:"Vitamin C and sun damage",target:"Antioxidant activity",layers:[1],
      guide:"The gold symbols represent reactive molecules. The teal circles mark antioxidant activity in living skin cells. The diagram shows one possible reaction site.",
      mechanism:"Vitamin C can donate electrons to neutralise reactive molecules. It also helps enzymes involved in collagen synthesis. A topical formula must deliver active vitamin C to living tissue for these cellular effects.",
      evidence:"Small controlled studies of specific topical vitamin C formulas have reported improvements in signs of sun damage. Confidence is limited by study size and differences between products.",
      limit:"The form of vitamin C, stability and delivery matter. Its role in normal collagen synthesis cannot tell us how well a particular serum works.",
      safety:"Acidic L-ascorbic acid products can sting. Vitamin C cannot replace sunscreen.",
      source:"Humbert et al. · Topical vitamin C trial",url:papers("Humbert topical ascorbic acid photoaged skin double blind")
    },
    b3:{
      name:"Niacinamide and uneven tone",target:"Pigment transfer",layers:[1],
      guide:"The branching cell makes pigment. Brown dots show pigment packages. Toggle the mechanism to compare how many reach neighbouring cells in this illustration.",
      mechanism:"Niacinamide is a form of vitamin B3. Cell studies suggest it can reduce the transfer of pigment packages from melanocytes to nearby keratinocytes.",
      evidence:"Controlled studies of particular niacinamide formulations report modest reductions in visible hyperpigmentation. The transfer mechanism was studied separately in laboratory models.",
      limit:"The change in dot count is arbitrary. Different causes of dark marks may respond differently.",
      safety:"Often well tolerated, though a formulation can still cause stinging or redness. More concentrated products are not necessarily more effective.",
      source:"Hakozaki et al. · Pigment transfer and clinical studies",url:papers("Hakozaki niacinamide melanosome transfer hyperpigmentation")
    },
    ha:{
      name:"Hyaluronic acid and hydration",target:"Water at the surface",layers:[0],
      guide:"Blue beads represent water held near the outer cells. Teal loops represent a water-binding polymer. Look from above to see the surface film.",
      mechanism:"Topical hyaluronic acid acts as a humectant. It attracts and holds water near the skin surface. Better hydration can temporarily soften the appearance of fine surface lines.",
      evidence:"Short-term studies of hyaluronic acid creams support improved surface hydration. Evidence for lasting correction of deep wrinkles with a topical product is limited.",
      limit:"Molecular size and the cream base influence the result. A topical moisturiser cannot recreate the volume added by an injected filler.",
      safety:"Generally well tolerated. Fragrance, preservatives or other ingredients in the same product can still irritate sensitive skin.",
      source:"Pavičić et al. · Hyaluronic acid cream trial",url:papers("Pavicic hyaluronic acid cream different molecular weights wrinkles")
    },
    aha:{
      name:"Glycolic acid and texture",target:"Shedding surface cells",layers:[0],
      guide:"The pale tiles are flattened surface cells. Toggle the mechanism to see some of the outermost cells loosen. The living layers stay in place.",
      mechanism:"Glycolic acid is an alpha hydroxy acid (AHA). It can reduce cohesion between cells in the outer layer, helping them shed and changing how rough the surface feels.",
      evidence:"Controlled studies of specific AHA creams report modest improvements in some signs of photoageing, including surface roughness. Results depend on concentration, acidity and formulation.",
      limit:"These examples concern leave-on skincare. Professional peels and other acids such as salicylic acid have different effects and risks.",
      safety:"Stinging, peeling and burns are possible. AHAs can increase sun sensitivity. Use sunscreen, protective clothing and limit sun exposure during use and for a week afterwards.",
      source:"FDA · Alpha hydroxy acids and sun sensitivity",url:"https://www.fda.gov/cosmetics/cosmetic-ingredients/alpha-hydroxy-acids"
    }
  };
  const node=by("Cut"),ctx=node.getContext("2d"),cam={yaw:-20,pitch:19,spin:false};
  const scene=R3D.scene(cam,p=>p,1e8),motion=matchMedia("(prefers-reduced-motion: reduce)");
  const state={kind:"retinoid",split:true,show:true};
  const centre={c:[0,0,0],r:1.88},faces=[[0,1,3,2],[5,4,6,7],[4,0,2,6],[1,5,7,3],[4,5,1,0],[2,3,7,6]];
  const names=["Outer barrier","Living epidermis","Dermis"];
  let w,h,visible=false,dirty=true;
  function texture(width,height){
    const c=document.createElement("canvas");c.width=width;c.height=height;
    return c.getContext("2d");
  }
  function dot(p,x,y,a,b,colour){
    p.fillStyle=colour;p.beginPath();p.ellipse(x,y,a,b,0,0,7);p.fill();
  }
  function tissue(p,layer,top){
    const W=p.canvas.width,H=p.canvas.height,kind=state.show?state.kind:"";
    p.fillStyle=["#b47a4e","#c9785d","#e29a82"][layer];p.fillRect(0,0,W,H);
    if(layer===2){
      p.lineCap="round";
      for(let i=0;i<H/24;i++){
        p.beginPath();
        for(let x=0;x<=W;x+=4) p.lineTo(x,14+i*24+8*Math.sin(.024*x+i*2)+4*Math.cos(x*.054+i));
        p.lineWidth=15;p.strokeStyle=kind==="retinoid"?"#a53a34":"#b85c50";p.stroke();
        p.lineWidth=10;p.strokeStyle=kind==="retinoid"?"#d9604f":"#db8373";p.stroke();
        p.lineWidth=4;p.strokeStyle=kind==="retinoid"?"#ffbd91":"#f4af96";p.stroke();
      }
      for(let x=50;x<W;x+=170){
        const y=H*(.49+.21*Math.sin(x));
        dot(p,x,y,32,8,"#a34959");dot(p,x,y,10,5,"#602d44");
        if(kind==="retinoid"){p.strokeStyle="#ffe375";p.lineWidth=3;p.beginPath();p.arc(x,y,12,0,7);p.stroke()}
      }
      return;
    }
    const rows=top?5:layer===0?3:2,dy=H/rows,dx=layer===0?108:72;
    for(let j=0;j<rows;j++) for(let i=0;i<=W/dx+1;i++){
      const x=dx*(i-.5*(j%2)),y=j*dy;
      const loose=layer===0&&kind==="aha"&&(top||!j)&&(i+j)%3===1;
      const gap=loose?10:2;
      p.fillStyle=layer===0?(loose?"#fff0c8":"#ffd091"):j%2?"#eda57e":"#ffc69e";
      skinLook.cell(p,x+gap,y+gap*.5,dx-2*gap,dy-gap,Math.min(dy/4,13),p.fillStyle);
      if(layer===0){
        if(kind==="ha"){
          p.strokeStyle="#197b74";p.lineWidth=3;p.beginPath();
          for(let t=0;t<dx;t++) p.lineTo(x+t,y+dy*.5+6*Math.sin(t*.16));p.stroke();
          for(let t=0;t<3;t++){
            const a=x+18+32*t,b=y+dy*.5+4*Math.cos(t);
            dot(p,a,b,7,7,"#1974a3");dot(p,a-2,b-2,3,3,"#a5effc");
          }
        }
        continue;
      }
      const a=x+dx/2,b=y+dy*.55;
      if(kind==="retinoid") dot(p,a,b,18,14,"#ffdf5b");
      skinLook.nucleus(p,a,b,14,10);
      if(kind==="ascorbic"){
        p.lineWidth=4;p.strokeStyle="#118078";p.beginPath();p.arc(a+18,b-14,10,0,7);p.stroke();
        p.strokeStyle="#b76a05";p.beginPath();
        for(let l=0;l<3;l++){
          const dx=9*Math.cos(l*1.047),dy=9*Math.sin(l*1.047);
          p.moveTo(a-19-dx,b+13-dy);p.lineTo(a-19+dx,b+13+dy);
        }
        p.stroke();
      }
      for(let t=0;t<(kind==="b3"?2:5);t++) dot(p,a-14+7*t,b-20+Math.abs(2-t)*2,3.3,3.3,"#673117");
    }
    if(layer===1&&!top){
      for(let x=108;x<W;x+=216){
        p.strokeStyle="#74371f";p.lineWidth=7;p.lineCap="round";
        for(const d of [-1,1]){
          p.beginPath();p.moveTo(x,H-19);p.quadraticCurveTo(x+45*d,H-29,x+36*d,H-62);
          p.quadraticCurveTo(x+32*d,H-85,x+72*d,H-89);p.stroke();
          for(let j=0;j<4;j++) dot(p,x+d*(38+7*j),H-78-j*3,3,3,"#3e2217");
        }
        dot(p,x,H-19,25,18,"#854328");dot(p,x,H-19,12,9,"#422431");
      }
    }
  }
  const layers=names.map((name,i)=>{
    const mesh=scene.mesh("slab",name,8,faces);
    const height=[84,160,184][i];
    return {mesh,front:texture(648,height),side:texture(324,height),top:texture(648,324),height:height/216};
  });
  function build(){
    let y=214/216+(state.split?.27:0);
    for(const [i,l] of layers.entries()){
      const x=1.5,z=.75,b=y-l.height;
      l.mesh.hp.set([-x,y,z,x,y,z,-x,b,z,x,b,z,-x,y,-z,x,y,-z,-x,b,-z,x,b,-z]);
      y=b-(state.split?.27:0);
      tissue(l.front,i,false);tissue(l.side,i,false);tissue(l.top,i,true);
      for(const p of [l.front,l.side]) skinLook.depth(p,p.canvas.width,p.canvas.height);
      if(i===0) skinLook.skin(l.top,648,324,false);
    }
    dirty=true;
  }
  function plane(s,index,p,active){
    const f=faces[index],a=2*f[0],b=2*f[1],d=2*f[3],W=p.canvas.width,H=p.canvas.height;
    ctx.save();ctx.transform((s[b]-s[a])/W,(s[b+1]-s[a+1])/W,(s[d]-s[a])/H,(s[d+1]-s[a+1])/H,s[a],s[a+1]);
    ctx.drawImage(p.canvas,0,0);
    if(index===2||index===3||index===5){ctx.fillStyle="#40151040";ctx.fillRect(0,0,W,H)}
    if(active){ctx.strokeStyle="#06675e";ctx.lineWidth=4;ctx.strokeRect(2,2,W-4,H-4)}
    ctx.restore();
  }
  function draw(){
    if(!visible||!w) return;
    const angle=cam.yaw*Math.PI/180;
    skinLook.fit(centre,w,h,cam,1.5,state.split?1.27:1,.75);
    scene.begin(w,h,centre);ctx.clearRect(0,0,w,h);
    for(let j=0;j<3;j++){
      const i=cam.pitch>=0?2-j:j,l=layers[i],m=l.mesh;
      scene.xform(m.hp,m.cp,m.sp,m.n,false);
      const active=options[state.kind].layers.includes(i);
      if(cam.pitch>0&&i===2) skinLook.ground(ctx,m.sp,2,3,6);
      plane(m.sp,Math.cos(angle)>0?0:1,l.front,active);
      plane(m.sp,Math.sin(angle)>0?2:3,l.side,active);
      plane(m.sp,cam.pitch>=0?4:5,l.top,active);
    }
    dirty=false;
  }
  function fit(){
    w=node.clientWidth;h=Math.round(Math.min(w*.88,410));
    const dpr=window.__exportDpr||Math.min(2,devicePixelRatio);
    node.style.height=h+"px";node.width=w*dpr;node.height=h*dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);dirty=true;
  }
  node.__fit=fit;new ResizeObserver(fit).observe(node);fit();
  new IntersectionObserver(l=>{visible=l.at(-1).isIntersecting;dirty=true}).observe(node);
  function spin(on){cam.spin=on;by("Spin").setAttribute("aria-pressed",on)}
  function respect(){spin(false);by("Spin").disabled=motion.matches}
  motion.addEventListener("change",respect);respect();
  by("Spin").onclick=()=>spin(!cam.spin);
  function view(y,p){spin(false);cam.yaw=y;cam.pitch=Math.max(-85,Math.min(85,p));dirty=true}
  function turn(dx,dy){view(cam.yaw+dx,cam.pitch+dy)}
  for(const b of document.querySelectorAll("[data-inview]")) b.onclick=()=>{
    const v=b.dataset.inview;view(v==="angle"?-20:0,v==="top"?80:v==="front"?0:19);
  };
  R3D.turnable(node,{turn,start:()=>spin(false)});
  node.onkeydown=e=>{
    if(!/^Arrow/.test(e.key)) return;
    e.preventDefault();turn(e.key==="ArrowLeft"?-8:e.key==="ArrowRight"?8:0,e.key==="ArrowUp"?8:e.key==="ArrowDown"?-8:0);
  };
  function update(){
    const item=options[state.kind];
    for(const b of document.querySelectorAll("[data-active]")) b.setAttribute("aria-pressed",b.dataset.active===state.kind);
    for(const key of ["Name","Target","Mechanism","Evidence","Limit","Safety","Source"]) by(key).textContent=item[key.toLowerCase()];
    by("Source").href=item.url;
    by("Split").setAttribute("aria-pressed",state.split);
    by("Show").setAttribute("aria-pressed",state.show);
    by("Key").textContent="Highlighted · "+item.layers.map(i=>names[i]).join(" and ");
    by("Guide").textContent=state.show?item.guide:"Reference view. Select Show mechanism to compare the highlighted process in the same skin section.";
    build();
  }
  function focusPart(key){state.kind=key;state.show=true;view(-20,19);update()}
  for(const b of document.querySelectorAll("[data-active]")) b.onclick=()=>focusPart(b.dataset.active);
  by("Split").onclick=()=>{state.split=!state.split;update()};
  by("Show").onclick=()=>{state.show=!state.show;update()};
  by("Reset").onclick=()=>{state.split=true;focusPart("retinoid")};
  function step(dt,real){if(cam.spin){cam.yaw+=18*real;dirty=true}}
  let last=0;
  function frame(now){
    requestAnimationFrame(frame);
    const dt=Math.min(.1,(now-last)/1000);
    if(!dirty&&dt<.032) return;
    last=now;
    if(document.hidden||!visible) return;
    step(dt,dt);if(dirty) draw();
  }
  update();requestAnimationFrame(frame);
  window.ingredientModel={node,layers,cam,state,step,draw,focusPart};
})();
