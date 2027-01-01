// A constrained teaching model, not a reconstruction of device mechanics.
// Device travel and rotation are unitless. Projection never changes contact.
const cath=(()=>{
  const film=$("fluoro"), strip=$("pressureStrip"), wire=$("cathWire"), shaft=$("cathShaft");
  const depth=$("cathDepth"), turn=$("cathTurn"), angles=[...document.querySelectorAll("[data-angle]")];
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  const names=["Radial sheath","Radial artery","Brachial artery","Axillary artery","Subclavian artery","Brachiocephalic trunk","Aortic arch","Ascending aorta"];
  const stops=[0,5,21,41,53,68,85,94];
  const locationAt=p=>names[stops.findLastIndex(n=>p>=n)];
  let active=false,root=false,guide=true,angle=35,confirmed=false,bolus=null,drag=null;
  let elapsed=0,contact=false,seated=false,feed=null,release=null;
  const setText=(id,text)=>{if($(id).textContent!==text)$(id).textContent=text;};
  const pressed=(b,yes)=>b.setAttribute("aria-pressed",yes);
  function reset(){
    root=confirmed=false;guide=true;angle=35;bolus=drag=feed=release=null;
    wire.value=shaft.value=0;depth.value=26;turn.value=-82;
    update();
  }
  function mode(on){
    active=on;
    document.body.classList.toggle("catheter",on);
    pressed($("openCath"),on);pressed($("openPCI"),!on);
    if(on){
      // Start a consistent RCA case, including the underlying ECG territory.
      $("stenWhere").value="rcaProx";
      $("stenIn").value="80%";
      showStage(0,true);
      reset();
    }else{
      m.node.__fit();fitECG();
      redraw=true;
    }
  }
  $("openCath").onclick=()=>{if(!active)mode(true);};
  $("openPCI").onclick=()=>{if(active)mode(false);};
  $("retry").onclick=reset;
  $("cathPlay").onclick=()=>play(state.paused);
  $("roadmap").onclick=()=>{guide=!guide;update();};
  for(const button of angles)button.onclick=()=>{angle=+button.dataset.angle;update();};

  // In the root, shaft travel lowers the tip and lets the curve reach
  // radially. The opening is a small patch on the right anterior sinus.
  const rad=Math.PI/180, target=-31, radius=.29;
  const polar=(a,h,r)=>[Math.sin(a*rad)*r,h,Math.cos(a*rad)*r];
  const mouth=polar(target,0,radius);
  function geometry(){
    const d=+depth.value, yaw=-Number(turn.value);
    const height=(64-d)*.006, reach=.29+(d-64)*.002;
    const free=polar(yaw,height,reach);
    const distance=Math.hypot(...free.map((x,i)=>x-mouth[i]));
    const engaged=distance<.046 && d>=60 && d<=69;
    const deep=d>69 && Math.abs(yaw-target)<11;
    const wall=d>=68 && !engaged && !deep;
    const tip=engaged?mouth:deep?polar(target,-.012,radius+.05):polar(yaw,height,Math.min(radius,reach));
    return {yaw,height,tip,engaged,deep,wall};
  }
  function update(){
    const w=+wire.value,c=+shaft.value,atRoot=c===100;
    const g=geometry();
    contact=root&&(g.deep||g.wall);seated=root&&g.engaged;
    if(!seated)confirmed=false;
    const step=root?(confirmed||guide&&seated?3:2):w===100?1:0;
    for(const [i,li] of [...$("cathSteps").children].entries()){
      li.classList.toggle("past",i<step);
      li.setAttribute("aria-current",i===step?"step":"false");
    }
    $("introduce").hidden=root;$("manipulate").hidden=!root;
    for(const b of angles){b.disabled=!root;pressed(b,root?angle===+b.dataset.angle:+b.dataset.angle===0);}
    pressed($("roadmap"),guide);
    setText("fieldName",root?"Aortic root":"Right radial access");
    setText("filmTag",root?"SIM  /  "+angles.find(b=>+b.dataset.angle===angle).textContent+"  ·  ROOT":"SIM  /  AP  ·  ACCESS");
    setText("dragHint",root?"Drag ↕ to move · ↔ to turn":atRoot?"Wire supports the catheter":"Drag up to advance "+(w===100?"catheter":"wire"));
    setText("wireAt",root?"Removed":locationAt(w));setText("shaftAt",locationAt(c));
    // Keep the full scale visible. Clamping in move() enforces the lead.
    shaft.disabled=w<=4;wire.disabled=c>=96;
    for(const input of [wire,shaft,depth,turn]){
      input.style.setProperty("--p",100*(+input.value-input.min)/(input.max-input.min)+"%");
    }
    $("feedDevice").disabled=!!feed;
    setText("feedDevice",atRoot?"Remove wire & view root →":w===100?"Advance catheter →":"Advance wire →");
    let title,note,status;
    if(!root){
      status=atRoot?"Catheter in ascending aorta":w===100?"Catheter · "+locationAt(c):"Wire · "+locationAt(w);
      if(atRoot){
        title="Release the catheter curve";
        note="The wire has kept the tip straight. Remove it in this model to see the right coronary curve form above the aortic root.";
      }else if(w===100){
        title="Follow the wire";
        note="Slide the catheter over the wire into the ascending aorta. Watch the black shaft follow the fine wire around the arch.";
      }else{
        title=w?"Follow the arterial route":"Start at the right wrist";
        note=w?"Trace the J-tip wire from the arm, through the brachiocephalic trunk and arch, into the ascending aorta.":"The radial sheath is in place. Drag the J-tip wire slider or use Advance wire to move through the arterial route in stages.";
      }
    }else{
      const high=+depth.value<60,low=+depth.value>69;
      const vertical=high?"Above opening":low?"Below opening":"At opening level";
      const facing=(seated||Math.abs(g.yaw-target)<6)?"Facing opening":g.yaw>target?"Turn ↷":"Turn ↶";
      setText("depthAt",guide?vertical:"");setText("turnAt",guide?facing:"");
      if(release!==null){
        title="Releasing the catheter curve";
        note="The wire slides back and the tip takes its resting shape.";
        status="Wire withdrawal";
      }else if(contact){
        title=g.deep?"Tip too deep":"Tip against the wall";
        note="The tip pressure trace is damped. Contrast is locked. Pull back until the pulsatile waveform returns.";
        status="Damped pressure · contrast locked";
      }else if(confirmed){
        title="Selective RCA filling";
        note="Contrast outlines the right coronary artery and its branches. Replay in another projection or continue to the proximal RCA lesion.";
        status="RCA confirmed";
      }else if(seated&&guide){
        title="Check the catheter position";
        note="The tip is at the opening and pressure remains pulsatile. Test contrast to see which vessels fill.";
        status="Tip at RCA opening";
      }else{
        title=bolus&&!bolus.selective?"Contrast stays in the root":"Find the RCA opening";
        note=guide?"Move the tip to the level of the ring and rotate the curve to face it. Change projection to check apparent overlap.":"Use another projection and test contrast to locate the opening. Turn on Roadmap for alignment cues.";
        status="Searching · aortic root";
      }
    }
    setText("cathTitle",title);setText("cathNote",note);setText("filmStatus",status);
    $("cathPanel").classList.toggle("contact",contact);
    $("cathViewer").classList.toggle("contact",contact);
    $("manipulate").inert=release!==null;
    $("inject").disabled=contact||release!==null;$("toPCI").disabled=!confirmed;
    setText("inject",contact?"Locked":confirmed?"Replay contrast":"Test contrast");
    setText("waveLabel",!root||release!==null?"Wire in place":contact?"Damped":"Pulsatile");
    redraw=true;
  }
  function move(input,value){
    feed=null;
    if(input===shaft)value=Math.min(value,+wire.value===100?100:Math.max(0,+wire.value-4));
    if(input===wire&&+shaft.value)value=Math.max(value,Math.min(100,+shaft.value+4));
    input.value=value;
    bolus=null;
    update();
  }
  for(const input of [wire,shaft,depth,turn])input.oninput=()=>move(input,input.value);
  for(const b of document.querySelectorAll("[data-shift]"))b.onclick=()=>move(depth,+depth.value+Number(b.dataset.shift));
  for(const b of document.querySelectorAll("[data-turn]"))b.onclick=()=>move(turn,+turn.value+Number(b.dataset.turn));
  $("feedDevice").onclick=()=>{
    if(+shaft.value===100){
      root=true;
      if(!state.paused&&!reduce.matches)release=S.t;
      update();return;
    }
    const input=+wire.value===100?shaft:wire;
    const end=[32,62,85,100].find(n=>n>+input.value);
    if(state.paused||reduce.matches)move(input,end);
    else{
      feed={input,end,start:+input.value,time:S.t};
      update();
    }
  };
  $("inject").onclick=()=>{
    if(!root||contact||release!==null)return;
    bolus={time:S.t-(state.paused?1.1:0),selective:seated};
    confirmed=seated;
    update();
    // Keep the short contrast run visible when using controls below a phone viewport.
    if(film.getBoundingClientRect().top<0)$("cathViewer").scrollIntoView({block:"start"});
  };
  $("toPCI").onclick=()=>{
    if(!confirmed)return;
    mode(false);m.focusPart("rcaProx");detailView(true);
    window.scrollTo(0,0);
  };
  function control(){return root?depth:+wire.value===100?shaft:wire;}
  film.onkeydown=e=>{
    if(release!==null)return;
    const dx={ArrowLeft:-3,ArrowRight:3}[e.key],dy={ArrowUp:-3,ArrowDown:3}[e.key];
    if(!dy&&!(root&&dx))return;
    e.preventDefault();
    const input=dx?turn:control();
    move(input,+input.value+(dx||(root?dy:-dy)));
  };
  film.onpointerdown=e=>{
    if(release!==null)return;
    const input=control();
    if(drag)return;
    drag={input,id:e.pointerId,x:e.clientX,y:e.clientY,start:+input.value,rotation:+turn.value};
    film.setPointerCapture(e.pointerId);
  };
  film.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    if(root)turn.value=drag.rotation+(e.clientX-drag.x)*.65;
    move(drag.input,drag.start+(e.clientY-drag.y)*(root?.24:-.42));
  };
  film.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null;};

  const ctx=film.getContext("2d"), plot=strip.getContext("2d");
  const plate=document.createElement("canvas"),back=plate.getContext("2d");
  let key="",W,Ht;
  function fit(canvas,x){
    const w=canvas.clientWidth,h=canvas.clientHeight,r=Math.min(devicePixelRatio,2);
    if(canvas.width!==Math.round(w*r)||canvas.height!==Math.round(h*r)){
      canvas.width=Math.round(w*r);canvas.height=Math.round(h*r);
    }
    x.setTransform(r,0,0,r,0,0);
    return [w,h];
  }
  function line(x,pts,color,width){
    x.beginPath();
    for(const [a,b] of pts)x.lineTo(a,b);
    x.strokeStyle=color;x.lineWidth=width;x.lineCap=x.lineJoin="round";x.stroke();
  }
  function spline(pts){
    const out=[];
    for(let i=0;i<pts.length-1;i++){
      for(let j=0;j<20;j++){
        out.push(R3D.catmull(pts[Math.max(0,i-1)],pts[i],pts[i+1],pts[Math.min(pts.length-1,i+2)],j/20));
      }
    }
    return out.concat([pts.at(-1)]);
  }
  // AP overview. The extra distal portion accommodates the J tip beyond
  // the shaft even when both controls read full travel.
  const path=spline([[132,458,0],[154,370,0],[185,297,0],[210,202,0],[237,119,0],
    [272,93,0],[333,81,0],[373,110,0],[400,148,0],[396,195,0],[398,255,0]]);
  function background(){
    const id=[film.width,film.height,root,angle].join("/");
    if(id===key)return;
    key=id;
    plate.width=film.width;plate.height=film.height;
    const r=plate.width/W;
    back.setTransform(r,0,0,r,0,0);
    const s=root?Math.max(W/700,Ht/490):Math.min(W/610,Ht/505);
    const g=back.createRadialGradient(W/2,Ht*.46,0,W/2,Ht*.46,Math.max(W*.63,Ht*.74));
    g.addColorStop(0,"#c0c8cc");g.addColorStop(.58,"#96a0a6");g.addColorStop(.87,"#47535c");g.addColorStop(1,"#17212b");
    back.fillStyle=g;back.fillRect(0,0,W,Ht);
    back.save();back.translate(W/2,Ht/2);back.scale(s,s);back.translate(-360,-250);
    if(root){back.translate(358+angle*3,250);back.scale(1.65,1.65);back.translate(-440,-260);}
    function bone(pts,width){
      const p=spline(pts.map(([x,y])=>[x,y,0]));
      line(back,p,"#eef5ff34",width);line(back,p,"#434e5d23",width*.74);
    }
    for(let i=-1;i<13;i++){
      const y=25+i*40;
      bone([[425,y],[451,y+2]],35);
      for(const d of [-1,1]){
        const a=149-Math.abs(4-i)*5;
        bone([[440+d*30,y],[440+d*a*.65,y+7],[440+d*a,y+42],[440+d*a*.86,y+78],[440+d*69,y+111]],12);
      }
    }
    bone([[420,102],[340,80],[257,75]],16);
    bone([[461,102],[539,80],[621,75]],16);
    bone([[235,116],[207,192],[178,290]],25);
    bone([[182,306],[159,370],[129,462]],14);
    bone([[201,309],[181,370],[150,464]],12);
    bone([[639,116],[669,190],[698,290]],25);
    back.restore();
    // Cache grain and the anatomical background at the display resolution.
    const im=back.getImageData(0,0,plate.width,plate.height);
    let seed=5;
    for(let i=0;i<im.data.length;i+=4){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const n=(seed>>>28)-8;
      for(let j=0;j<3;j++)im.data[i+j]+=n;
    }
    back.putImageData(im,0,0);
  }
  function label(text,x,y,tx,ty){
    const size=Math.max(12,12/ctx.getTransform().a*Math.min(devicePixelRatio,2));
    ctx.font="600 "+size+"px system-ui";
    const tw=ctx.measureText(text).width;
    line(ctx,[[tx,ty],[x,y]],"#14242fde",1.3);
    ctx.fillStyle="#10212ee8";ctx.beginPath();ctx.roundRect(x-7,y-size*.8,tw+14,size*1.65,5);ctx.fill();
    ctx.fillStyle="#e1fff9";ctx.textBaseline="middle";ctx.fillText(text,x,y);
  }
  function device(pts,width){
    line(ctx,pts,"#f4fcff83",width+2);line(ctx,pts,"#161d25",width);
    line(ctx,pts,"#657079",width*.34);line(ctx,pts.slice(-4),"#080e15",width+1);
  }
  function access(){
    ctx.save();ctx.translate(W/2,Ht/2);
    const s=Math.min(W/610,Ht/505);
    ctx.scale(s,s);ctx.translate(-360,-250);
    if(guide){
      line(ctx,path,"#13566455",16);line(ctx,path,"#95fff48c",11);
      line(ctx,spline([[398,270,0],[399,157,0],[431,131,0],[465,154,0],[474,245,0],[477,420,0]]),"#2854624d",42);
      line(ctx,[[368,106],[370,39]],"#2854624d",15);
      line(ctx,[[432,134],[443,40]],"#2854624d",14);
      line(ctx,[[460,145],[524,90],[597,101]],"#2854624d",14);
      label("Radial sheath",193,423,131,455);
      label("Brachial",254,256,199,245);
      label("Subclavian",198,40,303,85);
      label("Arch",502,145,435,131);
      label("Ascending aorta",405,295,398,237);
    }
    function portion(tip){
      const t=tip/100*(path.length-1),k=Math.floor(t),a=path[k],b=path[k+1]||a;
      return path.slice(0,k+1).concat([[a[0]+(b[0]-a[0])*(t-k),a[1]+(b[1]-a[1])*(t-k)]]);
    }
    const p=portion(+wire.value*.91+Math.max(0,+wire.value-90)*.9),q=portion(+shaft.value*.91);
    const [x,y]=p.at(-1),[u,v]=p.at(-4)||[130,468];
    const a=Math.atan2(y-v,x-u);
    for(let j=1;j<=16;j++){
      const t=j*Math.PI/14;
      p.push([x+7*(Math.sin(a+t)-Math.sin(a)),y+7*(Math.cos(a)-Math.cos(a+t))]);
    }
    line(ctx,p,"#192029",2.5);
    if(+shaft.value)device(q,6);
    line(ctx,[[127,476],[139,432]],"#23313d",12);line(ctx,[[127,476],[139,432]],"#8cbfce",5);
    if(guide){
      const [x,y]=(+wire.value===100?q:p).at(-1);
      ctx.strokeStyle="#035c60";ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,15,0,7);ctx.stroke();
    }
    ctx.restore();
  }

  function aorta(X,Y,scale){
    const g=geometry(),cos=Math.cos(angle*rad),sin=Math.sin(angle*rad);
    const project=([x,y,z])=>[X+scale*(x*cos-z*sin),Y-scale*y];
    const [ox,oy]=project(mouth);
    const age=bolus?S.t-bolus.time:Infinity;
    const wash=clamp((2.3-age)/.95,0,1);
    // The projected sinus is a teaching overlay. Only contrast shows
    // the downstream arteries, projected from the existing posed cast.
    const rim=[[-.215,1.6],[-.215,.39],[-.23,.2],[-.29,.02],[-.27,-.11],
      [-.17,-.16],[0,-.12],[.16,-.16],[.27,-.11],[.29,.02],[.23,.2],[.215,.39],[.215,1.6]];
    const contour=spline(rim.map(([u,h])=>[X+scale*u,Y-scale*h,0]));
    if(guide){
      line(ctx,contour,"#185663ad",1.7);ctx.fillStyle="#5ce4d732";ctx.fill();
      ctx.beginPath();ctx.arc(ox,oy,Math.max(8,scale*.06),0,Math.PI*2);
      ctx.strokeStyle="#005760";ctx.lineWidth=2.3;ctx.stroke();
      if(!confirmed)label("RCA ostium",Math.max(13,ox-105),oy+55,ox,oy+9);
    }
    if(wash>0){
      if(bolus.selective)angiogram(project,wash,age,scale);
      else{
        const [x,y]=project(g.tip),r=scale*(.18+Math.min(age,1)*.52);
        ctx.save();ctx.clip(pathFromPoints(contour));
        const pool=ctx.createRadialGradient(x,y,0,x,y,r);
        pool.addColorStop(0,"#0e111be6");pool.addColorStop(1,"#252b3800");
        ctx.globalAlpha=wash;ctx.fillStyle=pool;ctx.fillRect(0,0,W,Ht);ctx.restore();
        // A nonselective puff can briefly reveal the root silhouette even
        // without the roadmap. It never counts as selective filling.
        ctx.save();ctx.globalAlpha=.38*wash;
        line(ctx,contour,"#192536",2);
        ctx.restore();
      }
    }
    const curve=[[0,1.8,0],[.015,.83,0],polar(g.yaw,g.height+.4,-.038),
      polar(g.yaw,g.height+.21,-.076),polar(g.yaw,g.height+.12,-.05),
      polar(g.yaw,g.height+.04,.07),polar(g.yaw,g.tip[1]+.015,.17),g.tip];
    if(release!==null){
      const t=S.t-release,bend=clamp((t-.35)/.48,0,1);
      const h=g.height-.19+t*.64;
      if(h<g.height)line(ctx,[project([0,g.height,0]),project([0,h,0])],"#192029",2);
      for(const p of curve){p[0]*=bend;p[2]*=bend;}
    }
    device(spline(curve).map(project),clamp(scale*.036,4,8));
    if(guide&&release===null){
      const [x,y]=project(g.tip);
      ctx.strokeStyle=contact?"#9c3700":seated?"#035c60":"#fff";
      ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,5,0,7);ctx.stroke();
    }
  }
  function pathFromPoints(points){
    const path=new Path2D();
    for(const [x,y] of points)path.lineTo(x,y);
    path.closePath();return path;
  }
  function angiogram(project,wash,age,scale){
    const origin=m.vessels.find(v=>v.id==="rcaProx"),start=new Map();
    m.poseTree();
    const [x,y,z]=m.toChest(origin.hp);
    ctx.save();ctx.globalAlpha=wash;
    for(const v of m.vessels){
      if(v.side!=="right")continue;
      const base=v.parent?start.get(v.parent)+v.parent.distance[v.index]:0;
      start.set(v,base);
      let prev;
      for(let i=0;i<v.n;i++){
        const d=v.distance[i],along=base+d;
        if(along>age*5.4)break;
        const [a,b,c]=m.toChest(v.hp.subarray(i*3,i*3+3));
        const p=project([mouth[0]+a-x,mouth[1]+b-y,mouth[2]+c-z]);
        if(i){
          // Subdivide the lesion so a coarse mobile sample cannot hide it.
          const span=d-v.distance[i-1],parts=v===origin?10:1;
          const point=t=>[prev[0]+t*(p[0]-prev[0]),prev[1]+t*(p[1]-prev[1])];
          for(let j=0;j<parts;j++){
            const mid=(j+.5)/parts;
            const t=(d-(1-mid)*span-S.site.lo)/(S.site.hi-S.site.lo);
            const lumen=v===origin&&t>0&&t<1?1-S.sten*.01*Math.sin(t*Math.PI)**2:1;
            const radius=v.radius[i-1]+mid*(v.radius[i]-v.radius[i-1]);
            line(ctx,[point(j/parts),point((j+1)/parts)],"#131625",Math.max(.65,scale*radius*2*lumen));
          }
        }
        prev=p;
      }
    }
    ctx.restore();
  }
  function monitor(){
    const [w,h]=fit(strip,plot);
    plot.clearRect(0,0,w,h);
    for(let i=10;i<w;i+=16)line(plot,[[i,0],[i,h]],"#192737",1);
    for(let i=10;i<h;i+=16)line(plot,[[0,i],[w,i]],"#192737",1);
    const color=contact?"#ffb170":"#ff8b93";
    plot.font="600 11px system-ui";
    plot.fillStyle=color;plot.fillText("P",9,36);
    plot.fillStyle="#53e0ca";plot.fillText("II",9,88);
    if(root&&release===null){
      const r=H.rec,points=[];
      for(let j=0;j<r.n;j++){
        const i=(r.i-1-j+r.t.length)%r.t.length;
        const age=S.t-r.t[i];
        if(age>1.5)break;
        const p=contact?72+.14*(r.pao[i]-90):r.pao[i];
        points.push([w-8-(w-33)*age/1.5,clamp(36-(p-90)*.66,6,56)]);
      }
      line(plot,points,color,1.65);
    }else{
      plot.fillStyle="#9daebe";plot.fillText("Pressure shown after wire removal",27,36);
    }
    sim.trace(plot,25,w-33,S.t-1.5,S.t,t=>91-H.ecg("II",t,H.stFor("II"))*20,"#53e0ca",1.5,1);
  }
  function frame(dt,real){
    elapsed+=real;
    if(release!==null&&(state.paused||S.t-release>.85)){
      release=null;
      update();
    }
    if(feed){
      const {input,start,end,time}=feed;
      const t=state.paused?1:clamp((S.t-time)/.65,0,1);
      input.value=start+(end-start)*t*t*(3-2*t);
      if(t===1)feed=null;
      update();
    }
    if(!redraw&&(!dt||elapsed<1/30))return;
    elapsed=0;
    setText("cathPlay",state.paused?"Play":"Pause");
    setText("cathRate",Math.round(H.beat.hr)+" bpm");
    [W,Ht]=fit(film,ctx);
    if(!W||!Ht)return;
    background();
    ctx.drawImage(plate,0,0,W,Ht);
    if(root)aorta(W*.49,Ht*.36,Math.min(W/2.95,Ht/2.9));
    else access();
    monitor();
    if(!ecg.hidden&&(ecgVisible||redraw))drawECG();
    redraw=false;
  }
  new ResizeObserver(()=>{redraw=true;}).observe(film);
  return {mode,frame,get active(){return active;}};
})();
