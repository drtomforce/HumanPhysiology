"use strict";
// An arterial cast. x points to the patient's left, y up the long axis
// and z anterior. Positions are relative to the radius of the AV groove.
function createCoronaryModel(node,sim,onSelect){
  const {heart:H}=sim, S=H.S;
  const rad=Math.PI/180, clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
  const cam={yaw:-12,pitch:6,zoom:1,spin:false,labels:true,flow:true,tree:"all"};
  const tilt=32*rad, tip=-23*rad;
  function toChest(p){
    const x=p[0]*Math.cos(tilt)-p[1]*Math.sin(tilt), y=p[0]*Math.sin(tilt)+p[1]*Math.cos(tilt);
    return [x,y*Math.cos(tip)-p[2]*Math.sin(tip),y*Math.sin(tip)+p[2]*Math.cos(tip)];
  }
  const {begin,xform}=R3D.scene(cam,toChest,8);
  const centre={c:toChest([.065,-.54,.02]),r:1.55};
  const vessels=[], byId=new Map();
  let samples=3;
  let selected="",hover="",ramus=false,leftSA=false,dom="",blocked=new Set();
  const point=(u,theta)=>{
    const a=theta*rad, r=Math.sqrt(Math.max(0,1-Math.max(0,u)**2.12));
    return [1.035*r*Math.sin(a)+.21*u*u,-1.82*u,.83*r*Math.cos(a)+.12*u*u];
  };
  // Each branch begins at a knot of a previously defined parent. Catmull
  // interpolation passes through the knots, including at the ostia.
  function add(id,name,seg,parent,knot,width,end,pts,label="",at=.54){
    const trunk=byId.get(parent), index=knot*samples;
    if(parent && !trunk?.pts[knot]) throw Error("Missing origin for "+id);
    const line=pts.map(p=>p.length===2?point(...p):p);
    if(trunk) line.unshift(trunk.pts[knot]);
    const n=(line.length-1)*samples+1;
    const v={id,name,seg,parent:trunk,index,pts:line,label,at,n,
      colour:sim.owner(seg,dom),side:trunk?trunk.side:id==="lm"?"left":"right",
      rest:new Float32Array(3*n),hp:new Float32Array(3*n),
      cp:new Float32Array(3*n),sp:new Float32Array(2*n),
      radius:new Float32Array(n),distance:new Float32Array(n),length:0,flow:0,offset:0};
    for(let i=0;i<n;i++){
      const j=Math.min(line.length-2,Math.floor(i/samples)), t=i/samples-j;
      const p=R3D.catmull(line[Math.max(0,j-1)],line[j],line[j+1],line[Math.min(line.length-1,j+2)],t);
      v.rest.set(p,3*i);
      if(i) v.length+=Math.hypot(p[0]-v.rest[i*3-3],p[1]-v.rest[i*3-2],p[2]-v.rest[i*3-1]);
      v.distance[i]=v.length;
    }
    for(let i=0;i<n;i++) v.radius[i]=(width+(end-width)*v.distance[i]/v.length)*.5;
    vessels.push(v); byId.set(id,v);
    return v;
  }
  function build(){
    samples=low?2:3;
    dom=S.dom;
    vessels.length=0; byId.clear();
    // Left coronary sinus, short left main behind the pulmonary outflow.
    add("lm","Left main","lm","",0,.085,.081,[[.104,.155,.137],[.197,.141,.201],[.316,.105,.313]],"Left main",.42);
    add("ladProx","Proximal LAD","ladProx","lm",2,.072,.062,[[.37,.102,.55],[.002,25],[.075,23],[.148,24],[.222,25]]);
    add("ladMid","Mid LAD","ladMid","ladProx",5,.062,.047,[[.305,25],[.38,23],[.46,24],[.54,26],[.628,25]],"LAD",.63);
    add("ladDist","Distal LAD","ladDist","ladMid",5,.047,.012,[[.714,25],[.786,28],[.86,31],[.92,34],[.966,42],[.993,65],[1,90]]);
    add("d1","First diagonal","d1","ladProx",4,.044,.008,[[.194,36],[.266,45],[.324,55],[.403,61],[.506,66],[.555,71]],"D1",.62);
    add("d1a","First diagonal · lateral division","d1","d1",2,.021,.005,[[.266,53],[.31,62],[.365,68]]);
    add("d2","Second diagonal","ladMid","ladMid",2,.037,.006,[[.432,35],[.476,41],[.557,48],[.64,55],[.705,61]],"D2");
    add("d2a","Second diagonal · side branch","ladMid","d2",2,.017,.004,[[.55,38],[.615,41]]);
    add("d3","Third diagonal","ladDist","ladDist",1,.026,.004,[[.741,40],[.786,49],[.851,62],[.877,76]]);
    if(ramus) add("ri","Ramus intermedius","lm","lm",2,.038,.006,[[.48,.06,.46],[.05,52],[.114,60],[.184,66],[.255,74],[.337,78]],"Ramus");
    // Interventricular septum between anterior and posterior grooves.
    // The inward paths are chords, never arcs over the exterior.
    function perforator(id,name,parent,knot,opposite,reach,calibre){
      const p=byId.get(parent).pts[knot],u=-p[1]/1.82;
      const q=point(u,opposite), pts=[];
      for(let j=1;j<=4;j++){
        const f=j*reach/4;
        pts.push([p[0]+(q[0]-p[0])*f+.015*Math.sin(j),p[1]-.14*f+.015*Math.cos(j),p[2]+(q[2]-p[2])*f]);
      }
      add(id,name,byId.get(parent).seg,parent,knot,calibre,.004,pts);
    }
    [["ladProx",3,.56],["ladProx",5,.48],["ladMid",1,.61],["ladMid",3,.54],["ladMid",5,.49],["ladDist",1,.46],["ladDist",3,.39]]
      .forEach(([p,k,r],i)=>perforator("s"+(i+1),"Anterior septal "+(i+1),p,k,202,r,i===0?.029:.019));
    add("rvL","Right ventricular branch of LAD","ladMid","ladMid",1,.023,.004,[[.36,15],[.415,7],[.468,2]]);
    add("rvLa","Apical right ventricular branch","ladDist","ladDist",2,.016,.004,[[.816,15],[.84,5],[.87,-8]]);
    // Circumflex in the left AV groove, passing the obtuse margin.
    const left=dom==="left", right=dom==="right";
    const cxEnd=left ? [[0,154],[.008,172],[.006,188],[.004,202]] :
      right ? [[.014,147],[.045,153]] : [[0,153],[.002,171]];
    add("lcx","Circumflex","lcx","lm",2,.067,right?.014:.046,[[.51,.118,.254],[.69,.097,.285],[-.018,72],[.002,89],[.018,105],[.01,121],[.004,139],...cxEnd],"Circumflex",.36);
    add("om","First obtuse marginal","om","lcx",3,.044,.007,[[.067,75],[.163,80],[.262,84],[.359,84],[.451,87],[.563,84],[.646,87]],"OM1");
    add("om1a","First marginal · side branch","om","om",3,.022,.004,[[.313,77],[.404,74],[.45,72]]);
    add("om2","Second obtuse marginal","lcx","lcx",5,.04,.007,[[.096,102],[.169,105],[.267,104],[.37,110],[.51,109],[.62,113],[.731,108],[.791,100]],"OM2");
    add("om2a","Second marginal · side branch","lcx","om2",4,.022,.005,[[.405,101],[.49,97],[.534,96]]);
    add("om3","Third obtuse marginal","lcx","lcx",7,.031,.005,[[.1,136],[.179,131],[.31,134],[.417,130],[.512,134],[.585,128]]);
    add("la1","Anterior left atrial","lcx","lcx",2,.02,.004,[[.66,.25,.12],[.722,.36,-.054],[.65,.53,-.213]]);
    add("la2","Lateral left atrial","lcx","lcx",5,.024,.004,[[.96,.21,-.31],[.81,.335,-.43],[.78,.41,-.57],[.654,.51,-.71]]);
    add("la3","Posterior left atrial","lcx","lcx",7,.021,.004,[[.58,.18,-.744],[.45,.284,-.864],[.35,.446,-.855]]);
    // RCA from the right sinus, anterior then inferior AV groove.
    add("rcaProx","Proximal RCA","rcaProx","",0,.074,.061,[[-.213,.156,.356],[-.237,.125,.51],[-.32,.08,.644],[-.016,-27],[-.006,-40],[0,-55],[.012,-72]],"RCA",.61);
    const rcEnd=left ? [[.03,-135],[.13,-141]] : [[.01,-135],[.008,-148],[.004,-158]];
    add("rcaDist","Distal RCA","rcaDist","rcaProx",6,.061,left?.01:.048,[[.01,-87],[.004,-101],[0,-118],...rcEnd]);
    add("conus","Conus branch","rcaProx","rcaProx",1,.033,.005,[[-.15,.18,.651],[-.049,.239,.744],[.085,.25,.794],[.159,.318,.786]],"Conus");
    add("conus2","Conus · inferior division","rcaProx","conus",2,.018,.004,[[.033,-1],[.123,3],[.177,9]]);
    if(leftSA) add("sa","SA nodal artery","lcx","lcx",1,.026,.006,[[.31,.327,.013],[.126,.514,-.163],[-.194,.646,-.24],[-.44,.746,-.162],[-.662,.812,-.063],[-.811,.747,-.02]],"SA nodal",.81);
    else add("sa","SA nodal artery","rcaProx","rcaProx",2,.026,.006,[[-.427,.267,.542],[-.514,.421,.403],[-.601,.571,.27],[-.673,.754,.178],[-.77,.819,.043],[-.811,.747,-.02]],"SA nodal",.72);
    add("ra1","Anterior right atrial","rcaProx","rcaProx",4,.021,.004,[[-.706,.173,.615],[-.765,.342,.535],[-.854,.435,.462]]);
    add("ra2","Lateral right atrial","rcaDist","rcaDist",1,.024,.004,[[-1.126,.173,-.042],[-1.118,.356,-.116],[-1.025,.502,-.219]]);
    add("ra3","Posterior right atrial","rcaDist","rcaDist",3,.02,.004,[[-.853,.146,-.52],[-.69,.25,-.61],[-.592,.367,-.547]]);
    add("rv1","Anterior right ventricular","rcaProx","rcaProx",3,.029,.006,[[.075,-24],[.17,-17],[.24,-16],[.317,-10],[.423,-8]]);
    add("rv2","Right ventricular free wall","rcaProx","rcaProx",5,.032,.006,[[.11,-46],[.205,-44],[.301,-37],[.388,-33],[.498,-25],[.554,-27]]);
    add("rv2a","Free wall · side branch","rcaProx","rv2",3,.017,.004,[[.344,-28],[.412,-21]]);
    add("am","Acute marginal","rcaProx","rcaProx",6,.043,.007,[[.103,-73],[.224,-68],[.353,-66],[.496,-58],[.59,-55],[.693,-43],[.812,-41],[.9,-22]],"Acute marginal",.56);
    add("am1","Acute marginal · anterior division","rcaProx","am",3,.023,.004,[[.399,-54],[.514,-46],[.569,-37]]);
    add("am2","Second acute marginal","rcaDist","rcaDist",1,.029,.004,[[.1,-91],[.24,-87],[.34,-90],[.468,-82],[.603,-76],[.677,-69]]);
    add("rv3","Inferior right ventricular","rcaDist","rcaDist",3,.027,.005,[[.14,-116],[.275,-123],[.412,-115],[.564,-116],[.68,-103]]);
    // Crux and inferior wall. In co-dominance the PDA comes from
    // the right, while the posterolateral supply comes from the left.
    const crux=left?"lcx":"rcaDist", ck=byId.get(crux).pts.length-1;
    add("pda","Posterior descending","pda",crux,ck,.046,.006,[[.104,201],[.195,203],[.29,201],[.38,199],[.499,202],[.617,201],[.746,201],[.858,194],[.925,195]],"PDA");
    for(let i=1;i<=5;i++) perforator("ps"+i,"Posterior septal "+i,"pda",i+1,25,.25+i*.012,.017);
    add("pdL","Inferior left ventricular","pda","pda",3,.023,.004,[[.353,193],[.413,185],[.498,183],[.579,179]]);
    add("pdR","Inferior septal margin","pda","pda",5,.021,.004,[[.552,216],[.615,220],[.702,232],[.768,236]]);
    const plParent=right?"rcaDist":"lcx", pk=right?ck:left?9:byId.get("lcx").pts.length-1;
    add("pl","Posterolateral","pl",plParent,pk,.038,.006,
      right?[[.002,193],[.019,183],[.072,174],[.154,166],[.26,161],[.341,164],[.485,159],[.62,157]]:
        [[.075,174],[.154,166],[.26,161],[.341,164],[.485,159],[.62,157]],"Posterolateral",.57);
    add("pl2","Posterolateral · lateral division","pl","pl",right?4:2,.025,.005,[[.201,155],[.275,150],[.371,148],[.48,143]]);
    add("pl3","Posterolateral · inferior division","pl","pl",right?6:4,.019,.004,[[.421,168],[.543,170],[.673,163]]);
    add("av","AV nodal artery",right?"pl":crux,right?"pl":crux,right?1:ck,.026,.004,[[-.237,.016,-.598],[-.177,.075,-.432],[-.114,.118,-.327]],"AV nodal",.66);
    S.saSource=byId.get("sa").seg;
    S.avSource=byId.get("av").seg;
    if(!byId.has(selected)) selected="";
    syncOccl();
  }
  function syncOccl(){
    if(dom!==S.dom) return build();
    blocked=new Set(S.occl && S.sten?sim.downstream(S.occl,S.dom):[]);
  }
  function step(dt,real=dt){
    if(cam.spin) cam.yaw+=real*14;
    const supply=Math.min(1,H.supply().ratio);
    for(const v of vessels){
      const vent=v.side==="right" && v.seg!=="pda" && v.seg!=="pl" ? .22:.9;
      const factor=blocked.has(v.seg)?S.sten>=100?0:supply:1;
      v.flow=Math.max(0,S.Pa-vent*S.el*S.Plv)/95*factor;
      v.offset=(v.offset+v.flow*.85*dt)%.23;
    }
  }
  // Apply the same base-fixed shortening and twist to all knots, including
  // intraseptal ones. Reuse the parent's deformed fork even at peak systole.
  function pose(v,sq,kick){
    const p=v.hp;
    for(let i=0;i<p.length;i+=3){
      const x=v.rest[i],y=v.rest[i+1],z=v.rest[i+2];
      const u=clamp(-y/1.82,0,1), a=-.12*sq*u;
      const s=Math.sin(a), c=Math.cos(a);
      const radius=1-.12*sq*Math.min(1,u*4)-kick*clamp(y,0,.8);
      p[i]=.21*u*u+((x-.21*u*u)*c+(z-.12*u*u)*s)*radius;
      p[i+1]=y*(y<0?1-.11*sq:1-kick);
      p[i+2]=.12*u*u+((z-.12*u*u)*c-(x-.21*u*u)*s)*radius;
    }
    if(v.parent) for(let j=0;j<3;j++) p[j]=v.parent.hp[3*v.index+j];
    xform(p,v.cp,v.sp,v.n,true);
  }

  const ctx=node.getContext("2d"), tile=document.createElement("canvas"),surface=tile.getContext("2d");
  let w=0,h=0,W=0,Y=0,ratio=1,scale=1,buffer,zbuf,ids,coverage,F,low=false,dirty=true;
  const labels=[], candidates=[], picks=[];
  const primary=new Set(["lm","ladMid","lcx","rcaProx","pda"]);
  const short={ladProx:"Prox LAD",ladDist:"Dist LAD",rcaDist:"Dist RCA",ri:"Ramus",lcx:"LCx",am:"AM",pl:"PL",lm:"LM",sa:"SA nodal",av:"AV nodal"};
  // Palette tables keep the cylindrical lighting continuous around bends.
  function palette(r,g,b){
    const t=new Uint8ClampedArray(256*3);
    for(let j=0;j<256;j++){
      const glow=Math.max(0,j-177)*1.75, f=j/157;
      t[3*j]=r*f+glow;t[3*j+1]=g*f+glow;t[3*j+2]=b*f+glow;
    }
    return t;
  }
  const colours={lm:palette(242,111,85),lad:palette(238,76,65),lcx:palette(242,145,73),
    rca:palette(220,65,99),selected:palette(64,219,196),blocked:palette(132,105,125)};
  function fit(){
    const rect=node.getBoundingClientRect();
    w=rect.width; h=rect.height;
    if(!w||!h) return;
    const dpr=window.__exportDpr || Math.min(2,devicePixelRatio||1);
    node.width=Math.round(w*dpr); node.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    low=w<490&&!window.__exportDpr;
    if(vessels.length && samples!==(low?2:3)){build();step(0);}
    ratio=window.__exportDpr || Math.min(dpr,low?1.5:1.25);
    W=tile.width=Math.ceil(w*ratio); Y=tile.height=Math.ceil(h*ratio);
    buffer=surface.createImageData(W,Y); zbuf=new Float32Array(W*Y); ids=new Uint8Array(W*Y); coverage=new Float32Array(W*Y);
    dirty=true;
  }
  node.__fit=fit;
  new ResizeObserver(()=>{
    fit();
    const box=node.getBoundingClientRect();
    if(box.bottom>0 && box.top<innerHeight) draw();
  }).observe(node);
  fit();
  // Rasterise tapered, round segments with a depth test at every crossing.
  // Samples use screen pixels for coverage and camera units for depth.
  function tube(v,k,id,table,light){
    const a=2*k,b=3*k;
    const x=v.sp[a]*ratio-.5,y=v.sp[a+1]*ratio-.5,z=v.cp[b+2];
    const dx=v.sp[a+2]*ratio-.5-x,dy=v.sp[a+3]*ratio-.5-y,dz=v.cp[b+5]-z;
    const inv=1/(dx*dx+dy*dy||1), f=scale*8/(8-z);
    const start=Math.max(.79,v.radius[k]*f), dr=Math.max(.79,v.radius[k+1]*f)-start;
    const pad=start+1;
    const l=Math.max(0,Math.floor(x+Math.min(0,dx)-pad)), r=Math.min(W-1,Math.ceil(x+Math.max(0,dx)+pad));
    const top=Math.max(0,Math.floor(y+Math.min(0,dy)-pad)), bot=Math.min(Y-1,Math.ceil(y+Math.max(0,dy)+pad));
    const data=buffer.data;
    for(let j=top;j<=bot;j++) for(let i=l;i<=r;i++){
      const px=i-x,py=j-y, t=clamp((px*dx+py*dy)*inv,0,1);
      const sx=px-dx*t, sy=py-dy*t, rr=start+dr*t, dd=sx*sx+sy*sy;
      if(dd>(rr+.5)*(rr+.5)) continue;
      const dist=Math.sqrt(dd), alpha=Math.min(1,rr+.5-dist);
      const nz=Math.sqrt(Math.max(0,1-dd/(rr*rr)));
      const d=z+dz*t+rr*nz/f, index=j*W+i;
      // Adjacent spans overlap at each joint. Keep the nearest centreline
      // within one vessel, while separate branches occlude by depth.
      if(ids[index]===id ? rr-dist<=coverage[index] : ids[index] && d<zbuf[index]) continue;
      coverage[index]=rr-dist;
      const lam=.83*nz-(.34*sx+.45*sy)/rr;
      const sq=lam>0?lam*lam:0, fourth=sq*sq;
      const level=Math.min(255,Math.max(0,(67+105*lam+54*fourth*fourth*sq)*light))|0;
      const p=4*index;
      zbuf[index]=d;ids[index]=id;
      data[p]=table[3*level];data[p+1]=table[3*level+1];data[p+2]=table[3*level+2];data[p+3]=255*alpha;
    }
  }
  function dots(v,id){
    if(!cam.flow||v.flow<=0||v.length<.28) return;
    let k=0;
    for(let s=v.offset;s<v.length;s+=.23){
      while(k<v.n-2&&v.distance[k+1]<s) k++;
      const t=(s-v.distance[k])/(v.distance[k+1]-v.distance[k]||1),a=k*2;
      const x=v.sp[a]+(v.sp[a+2]-v.sp[a])*t, y=v.sp[a+1]+(v.sp[a+3]-v.sp[a+1])*t;
      if(ids[Math.floor(y*ratio)*W+Math.floor(x*ratio)]!==id) continue;
      const radius=v.radius[k]*F;
      if(radius<1.65) continue;
      ctx.moveTo(x+radius*.31,y);ctx.arc(x,y,radius*.31,0,2*Math.PI);
    }
  }
  function markLesion(){
    if(!S.occl||!S.sten) return;
    const v=byId.get(S.occl);
    if(!v?.visible) return;
    const k=Math.round(samples*.55), x=v.sp[k*2], y=v.sp[k*2+1], radius=Math.max(5,v.radius[k]*F);
    ctx.beginPath();ctx.arc(x,y,radius+4,0,Math.PI*2);
    ctx.lineWidth=2;ctx.strokeStyle="#ffe29d";ctx.stroke();
    ctx.fillStyle="#ffba58";ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#401729";ctx.beginPath();ctx.arc(x,y,radius*(1-S.sten/100),0,Math.PI*2);ctx.fill();
    if(S.sten===100){
      ctx.beginPath();ctx.moveTo(x-3,y-3);ctx.lineTo(x+3,y+3);ctx.moveTo(x+3,y-3);ctx.lineTo(x-3,y+3);
      ctx.strokeStyle="#50222a";ctx.stroke();
    }
  }
  function callouts(){
    labels.length=0; picks.length=0;
    if(!cam.labels) return;
    const narrow=w<570, gap=narrow?27:33;
    const limit=narrow?6:9;
    ctx.font=(narrow?"500 11px":"500 14px")+' "Segoe UI",Arial,sans-serif';
    for(let i=0;i<vessels.length;i++){
      const v=vessels[i],active=selected===v.id;
      if(!v.visible||(!v.label&&!active)) continue;
      const k=Math.round((v.n-1)*v.at),x=v.sp[2*k],y=v.sp[2*k+1],z=v.cp[3*k+2];
      if(y<55||y>h-50||x<6||x>w-6) continue;
      if(!active && zbuf[Math.floor(y*ratio)*W+Math.floor(x*ratio)]>z+.12) continue;
      const a=candidates[i] ||= {};
      a.x=x; a.y=y; a.v=v;
      a.text=active && !v.label?(narrow?(short[v.id]||v.id.toUpperCase()):v.name):narrow?
        (short[v.id]||v.label):v.label;
      a.active=active;
      a.score=active?10:z+(primary.has(v.id)?.85:0);
      labels.push(a);
    }
    labels.sort((a,b)=>b.score-a.score);
    labels.length=Math.min(limit,labels.length);
    labels.sort((a,b)=>a.y-b.y);
    for(let side=0;side<2;side++){
      const right=!!side;
      let count=0;
      for(const a of labels) if((a.x>w/2)===right) count++;
      let last=74;
      for(const a of labels){
        if((a.x>w/2)!==right) continue;
        const edge=right?w-(narrow?12:25):narrow?12:25, dir=right?-1:1;
        const width=ctx.measureText(a.text).width;
        const row=clamp(h/2+(a.y-h/2)*1.18,last,h-74-gap*(--count));
        const end=edge+dir*(width+8);
        last=row+gap;
        const bright=a.active||a.v.id===hover;
        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(end+dir*11,row);ctx.lineTo(end,row);
        ctx.strokeStyle=bright?"#54edcf":"#bacddd95";ctx.lineWidth=1;ctx.stroke();
        ctx.beginPath();ctx.arc(a.x,a.y,2.4,0,Math.PI*2);
        ctx.fillStyle=bright?"#54edcf":"#e7eef8";ctx.fill();
        ctx.textAlign=right?"right":"left";ctx.lineWidth=3;ctx.strokeStyle="#101923";
        ctx.strokeText(a.text,edge,row+4);ctx.fillText(a.text,edge,row+4);
        a.lo=right?edge-width:edge; a.hi=a.lo+width; a.row=row;picks.push(a);
      }
    }
  }
  function draw(){
    if(!w||!h) return;
    dirty=false;
    const sq=clamp((126-S.Vlv)/79,-.7,1.4);
    const kick=S.rhythm==="afib"?0:.09*clamp((S.Pla-6)/6,0,1);
    centre.r=1.48/cam.zoom;
    F=begin(w,h,centre); scale=F*ratio;
    let x0=W,y0=Y,x1=0,y1=0;
    for(const v of vessels){
      v.visible=cam.tree==="all"||cam.tree===v.side;
      if(!v.visible) continue;
      pose(v,sq,kick);
      for(let k=0;k<v.n;k++){
        const x=v.sp[2*k]*ratio,y=v.sp[2*k+1]*ratio;
        x0=Math.min(x,x0);x1=Math.max(x,x1);
        y0=Math.min(y,y0);y1=Math.max(y,y1);
      }
    }
    const pad=scale*.06+3;
    x0=Math.max(0,Math.floor(x0-pad));y0=Math.max(0,Math.floor(y0-pad));
    x1=Math.min(W,Math.ceil(x1+pad));y1=Math.min(Y,Math.ceil(y1+pad));
    ids.fill(0);
    for(let j=y0;j<y1;j++) buffer.data.fill(0,(j*W+x0)*4,(j*W+x1)*4);
    for(let i=0;i<vessels.length;i++){
      const v=vessels[i];
      if(!v.visible) continue;
      const focus=v.id===selected||v.id===hover;
      const table=focus?colours.selected:blocked.has(v.seg)&&S.sten===100?colours.blocked:colours[v.colour];
      for(let j=0;j<v.n-1;j++){
        const light=focus?1.1:clamp(.83+.32*v.cp[3*j+2],.42,1.12)*(selected?.78:1);
        tube(v,j,i+1,table,light);
      }
    }
    ctx.clearRect(0,0,w,h);
    if(W===node.width && Y===node.height){
      ctx.putImageData(buffer,0,0,x0,y0,x1-x0,y1-y0);
    }else{
      surface.putImageData(buffer,0,0,x0,y0,x1-x0,y1-y0);
      ctx.drawImage(tile,x0,y0,x1-x0,y1-y0,x0/ratio,y0/ratio,(x1-x0)/ratio,(y1-y0)/ratio);
    }
    ctx.beginPath();
    for(let i=0;i<vessels.length;i++) if(vessels[i].visible) dots(vessels[i],i+1);
    ctx.fillStyle="#fff6e3d9";ctx.fill();
    markLesion();callouts();
  }
  function pick(e){
    const r=node.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    for(const a of picks) if(Math.abs(y-a.row)<13&&x>=a.lo-5&&x<=a.hi+5) return a.v.id;
    const size=Math.ceil((e.pointerType==="touch"?13:6)*ratio),cx=Math.floor(x*ratio),cy=Math.floor(y*ratio);
    let best=size*size, id=0;
    for(let j=Math.max(0,cy-size);j<Math.min(Y,cy+size+1);j++)for(let i=Math.max(0,cx-size);i<Math.min(W,cx+size+1);i++){
      const d=(j-cy)**2+(i-cx)**2;
      if(d<=best&&ids[j*W+i]){best=d;id=ids[j*W+i];}
    }
    return id?vessels[id-1].id:"";
  }
  function select(id){
    selected=byId.has(id)?id:"";
    const v=byId.get(selected);
    if(v && cam.tree!=="all" && cam.tree!==v.side) cam.tree="all";
    onSelect(v);
    dirty=true;
  }
  const views={front:[-12,6],left:[-90,0],right:[90,0],back:[168,0],above:[0,80],below:[0,-80]};
  function stop(){
    cam.spin=false;
    document.querySelector("#spin").setAttribute("aria-pressed","false");
  }
  function turn(dx,dy){
    cam.yaw+=dx;cam.pitch=clamp(cam.pitch+dy,-85,85);
    document.querySelector("#view").value="custom";dirty=true;
  }
  function view(id){
    stop();
    [cam.yaw,cam.pitch]=views[id];cam.zoom=1;
    document.querySelector("#view").value=id; dirty=true;
  }
  function zoom(factor){cam.zoom=clamp(cam.zoom*factor,.65,3);dirty=true;}
  R3D.turnable(node,{
    start:stop,turn,
    tap(e){const id=pick(e);select(id===selected?"":id);},
    hover(e){
      const id=pick(e);
      if(id===hover)return;
      hover=id;dirty=true;
      node.style.cursor=id?"pointer":"grab";node.title=byId.get(id)?.name||"";
    }
  });
  node.addEventListener("pointerleave",()=>{hover="";dirty=true;});
  node.addEventListener("wheel",e=>{e.preventDefault();zoom(Math.exp(-clamp(e.deltaY,-150,150)*.0015));},{passive:false});
  node.addEventListener("keydown",e=>{
    const d={ArrowLeft:[-15,0],ArrowRight:[15,0],ArrowUp:[0,-15],ArrowDown:[0,15]}[e.key];
    if(d){stop();turn(...d);}
    else if(e.key==="+"||e.key==="=") zoom(1.2);
    else if(e.key==="-") zoom(1/1.2);
    else if(e.key==="Home")view("front");
    else return;
    e.preventDefault();
  });
  // Advance every tick. Paint both panels together at 30 Hz, with
  // immediate feedback on changes to controls and camera.
  let elapsed=0;
  function frame(dt,real,force=false,visible=true){
    step(dt,real);
    elapsed+=real;
    if(!force && !(visible&&dirty) && !((dt||cam.spin)&&elapsed>=1/30-.0001)) return false;
    elapsed=clamp(elapsed-1/30,0,1/30);
    if(visible) draw();
    return true;
  }
  build();
  return {node,cam,vessels,step,draw,frame,syncOccl,view,zoom,focusPart:select,
    toggleVeins(){ /* Arteries only, including when called by the organ host. */ },
    get low(){return low;},get dirty(){return dirty;},get selected(){return selected;},
    get faceCount(){return vessels.reduce((n,v)=>n+v.n-1,0);},
    variants(ri,sa){ramus=ri;leftSA=sa;build();select(selected);}};
}
