function createEar(node){
  const cam={yaw:-9,pitch:9}, center={c:[0,0,0],r:305};
  const base=anatomyCanvas(node,cam,center);
  const {scene,ctx,low,oval}=base;
  // Fewer radial samples on thin structures leave room for the long coil.
  function tube(part,points,r,color,per=2,rf){
    const sides=low?5:r<8?5:7;
    const m=scene.tube(part,[0,0,0],points,r,R3D.rgb(color),per,sides,{rf});
    m.rings.forEach(({c,s,e},i)=>{
      for(let j=0;j<3;j++) m.hp[i*3+j]=c[j]+r*s*e[j];
    });
    m.sign.fill(1);
    return m;
  }
  const {sin,cos,PI}=Math;
  const parts={
    pinna:["Pinna","The folds of the outer ear help collect sound and locate its source."],
    canal:["Ear canal","Sound travels along the canal to the eardrum."],
    drum:["Eardrum","Pressure changes vibrate the eardrum and move the handle of the malleus."],
    malleus:["Malleus","The hammer connects the eardrum to the incus."],
    incus:["Incus","The anvil passes vibration from the malleus to the stapes."],
    stapes:["Stapes","The stirrup moves at the oval window and drives fluid motion in the inner ear."],
    middleear:["Middle ear","This air-filled cavity houses the three ossicles."],
    oval:["Oval window","The footplate of the stapes fits into this opening to the inner ear."],
    eustachian:["Eustachian tube","This tube opens when you swallow to equalize pressure across the eardrum."],
    cochlea:["Cochlea","Inside this spiral, different pitches produce peak vibration at different places along the basilar membrane."],
    vestibule:["Vestibule","The utricle and saccule sense head tilt and linear acceleration."],
    canals:["Semicircular canals","Three loops in different planes sense head rotation."],
    nerve:["Vestibulocochlear nerve","The cochlear and vestibular branches carry hearing and balance signals to the brainstem."]
  };
  const skin="#d88e70", fold="#eca686", ivory="#d6b983", teal="#478f8b";
  // A continuous cupped pinna. The profile runs from the concha over the
  // helix and back to the posterior surface. Narrow the lower pole into a lobe.
  const profile=[[0,-16],[.27,-13],[.49,3],[.64,17],[.75,9],[.87,26],[.96,23],[1,11],[.96,0],[.75,-17],[.43,-29],[0,-31]];
  const n=low?22:34, faces=[];
  for(let j=0;j<profile.length-1;j++) for(let i=0;i<n;i++){
    const a=j*n+i,b=j*n+(i+1)%n;
    faces.push([a,a+n,b+n,b]);
  }
  const pinna=scene.mesh("pinna","pinna",n*profile.length,faces);
  pinna.sign.fill(1);
  pinna.col=R3D.rgb(skin);
  pinna.ao=new Float32Array(faces.map((_,i)=>[.63,.8,1,.9,1,1.08,1,.96,.93,.9,.9][Math.floor(i/n)]));
  profile.forEach(([r,z],j)=>{
    for(let i=0;i<n;i++){
      const a=i*2*PI/n, y=r*sin(a), x=r*cos(a)*(1+.22*y-.23*Math.exp(-((y+.62)**2)/.05));
      pinna.hp.set([-217+58*x-12*y,9+132*y,z-24*x],3*(j*n+i));
    }
  });
  tube("pinna",[[-234,0,5],[-243,42,18],[-223,65,21],[-197,71,7]],7,fold,low?2:4,t=>1-.6*t);
  tube("pinna",[[-241,36,17],[-242,63,22],[-235,82,20]],5,fold,3,t=>1-.6*t);
  oval("pinna",[-199,-38,15],[15,26,13],fold,7,10);

  // The cut canal is a half cylinder with a flared end at the tympanum.
  const walls=[], columns=low?6:10, spans=low?4:8;
  for(let i=0;i<spans;i++) for(let j=0;j<columns;j++){
    const k=i*(columns+1)+j;
    walls.push([k,k+columns+1,k+columns+2,k+1]);
  }
  const canal=scene.mesh("canal","canal",(columns+1)*(spans+1),walls);
  canal.col=R3D.rgb("#c8806b");
  canal.sign.fill(1);
  for(let i=0;i<=spans;i++) for(let j=0;j<=columns;j++){
    const u=i/spans,a=PI*j/columns,r=21+14*u*u;
    canal.hp.set([-213+144*u,13+6*sin(PI*u)-r*cos(a),8-r*sin(a)],3*(i*(columns+1)+j));
  }
  for(const s of [-1,1]) tube("canal",[[-211,13+s*21,8],[-142,19+s*24,8],[-69,13+s*35,8]],5,fold,4);
  const drum=oval("drum",[-65,13,9],[6,42,32],"#b84f51",10,16);
  for(let i=0;i<drum.n;i++) drum.hp[3*i]+=.36*(drum.hp[3*i+2]-9)-.18*(drum.hp[3*i+1]-13);
  const restDrum=drum.hp.slice();
  let bow;
  // Back wall of the cut middle-ear cavity and its opening into the tube.
  oval("middleear",[-16,22,-42],[67,78,15],"#b5cdd1",8,14);
  oval("oval",[40,15,7],[6,22,12],"#936ba9",6,10);
  tube("eustachian",[[-51,-27,-20],[-22,-47,-26],[10,-85,-19],[54,-127,-9],[89,-150,8]],10,"#bb7869",3,t=>1+1.2*Math.abs(2*t-1)**3);

  // The vestibule joins the three non-coplanar loops and the cochlear base.
  oval("vestibule",[66,15,0],[27,29,25],teal,8,12);
  const loops=[
    [[56,26,0],[39,70,2],[36,118,-11],[65,148,-21],[95,119,-33],[94,66,-20],[76,29,-5]],
    [[68,34,-8],[86,88,-35],[130,109,-48],[162,84,-34],[152,52,-9],[104,40,8],[77,21,5]],
    [[58,24,7],[82,40,38],[132,48,53],[159,35,26],[137,17,-16],[100,14,-28],[74,17,-9]]
  ];
  for(const path of loops) tube("canals",path,6.6,"#54a39d",low?2:3,t=>1+.46*Math.exp(-((t-.1)**2)/.008));
  const turns=low?46:60;
  const spiral=Array.from({length:turns+1},(_,i)=>{
    const u=i/turns, [x,y]=cochPt(u);
    return [119+(x-412)*1.32,-65-(y-244)*1.32,-8+54*u];
  });
  tube("cochlea",[[68,0,0],[57,-31,-6],spiral[0],spiral[1]],13,"#509790",3);
  const coil=tube("cochlea",spiral,12,"#60aaa0",1,t=>1-.46*t);
  const auditory=tube("nerve",[[119,-65,-9],[164,-42,-23],[208,-23,-32],[266,-13,-39]],8,"#d89f39",4);
  const balance=tube("nerve",[[74,13,-12],[139,6,-18],[202,-14,-32],[266,-9,-38]],6,"#d89f39",4);

  // Only the three ossicles need new vertex positions on each sound cycle.
  const bones=R3D.scene(cam,p=>p,1800);
  function moving(m){
    scene.meshes.pop();
    m.rest=m.hp.slice();
    bones.meshes.push(m);
  }
  moving(tube("malleus",[[-60,4,20],[-50,48,15],[-43,66,10]],6,ivory,1,t=>.78+t*.7));
  moving(oval("malleus",[-43,67,8],[13,15,11],ivory,4,7));
  moving(oval("incus",[-21,69,6],[14,11,11],"#c69b65",4,7));
  moving(tube("incus",[[-20,67,6],[-13,49,10],[-5,22,12],[0,16,11]],6,"#c69b65",1,t=>1.5-t));
  moving(tube("stapes",[[36,31,9],[18,30,10],[0,16,11],[18,2,10],[36,1,9]],3.5,ivory,2));
  moving(tube("stapes",[[36,33,9],[36,-1,9]],4,ivory,1));
  let selected="",time=0,level=0,impulse=0;
  const highlight=R3D.rgb("#efb438");
  const material=m=>m.part===selected?highlight:m.col;
  function step(dt,real,elapsed=time+dt){
    time=elapsed;
    const next=P.me==="effusion"?-8:clamp(-P.mep/25,-8,14);
    if(next!==bow){
      bow=next;
      for(let j=0;j<drum.n;j++){
        const k=3*j;
        drum.hp[k]=restDrum[k]+bow*(1-((restDrum[k+1]-13)/42)**2);
      }
      base.invalidate();
    }
    level=clamp((Sim.S.L-20)/85);
    const stuck=P.me==="otoscl" ? .1 : P.me==="effusion" ? .4 : P.me==="wax" ? .25 : 1;
    impulse=(impulse+dt*.6*Sim.S.W.rate/250)%1;
    const osc=sin(2*PI*3*time)*level*stuck, angle=-4*osc*PI/180, c=cos(angle), s=sin(angle);
    for(const m of bones.meshes){
      for(let k=0;k<m.hp.length;k+=3){
        const x=m.rest[k]+36,y=m.rest[k+1]-65;
        if(m.part==="stapes") m.hp[k]=m.rest[k]+2.2*osc;
        else {
          m.hp[k]=x*c-y*s-36;
          m.hp[k+1]=x*s+y*c+65;
        }
      }
    }
  }
  function focusPart(id){
    selected=id;
    base.focusPart(id);
    for(const element of eFig.querySelectorAll("[data-part]"))
      element.classList.toggle("is-sel",element.dataset.part===id);
  }
  let whole=true, middle=false;
  function view(id){
    whole=id==="whole";
    middle=id==="middle";
    if(id==="middle"){center.c=[-10,32,0];center.r=109;cam.yaw=-6;cam.pitch=5}
    else if(id==="inner"){center.c=[110,8,0];center.r=173;cam.yaw=-19;cam.pitch=14}
    else {center.c=[0,0,0];center.r=305;cam.yaw=-9;cam.pitch=9}
    base.invalidate();
  }
  // Project paths with the same camera as the meshes.
  function path(points,part){
    const xyz=new Float32Array(points.flat());
    return {xyz,part,hidden:new Uint8Array(points.length),cp:new Float32Array(xyz.length),sp:new Float32Array(points.length*2),n:points.length};
  }
  const sound=path(Array.from({length:33},(_,i)=>[-210+137*i/32,13+6*sin(i*PI/32),6]),"canal");
  const coch=path(coil.pts,"cochlea"), nerve=path(auditory.pts,"nerve"), vestib=path(balance.pts,"nerve");
  const canalPaths=loops.map(points=>path(points,"canals"));
  const paths=[sound,coch,nerve,vestib,...canalPaths];
  function marker(p,u,r,color,alpha){
    const pos=u*(p.n-1), i=Math.floor(pos), k=2*i;
    const x=lerp(p.sp[k],p.sp[k+2],pos-i),y=lerp(p.sp[k+1],p.sp[k+3],pos-i);
    if(p.hidden[i]) return;
    ctx.beginPath();
    ctx.globalAlpha=alpha;
    if(p===sound){
      const dx=p.sp[k+2]-p.sp[k],dy=p.sp[k+3]-p.sp[k+1];
      const a=Math.atan2(dy,dx);
      ctx.arc(x-r*cos(a),y-r*sin(a),r,a-.8,a+.8);
      ctx.strokeStyle=color;
      ctx.lineWidth=2;
      ctx.stroke();
    } else {
      ctx.arc(x,y,r,0,2*PI);
      ctx.fillStyle=color;
      ctx.fill();
    }
  }
  function canalShift(){
    const b=Sim.S.T,i=Sim.S.sample;
    return clamp((test.value==="hallpike"?b.vert[i]:b.eR[i]-VEST.rest)/250,-.42,.42);
  }
  function prepare(){
    // The ossicles move only a few model units. Recheck their visibility
    // against the static anatomy whenever the view or projection changes.
    bones.begin(node.getBoundingClientRect().width,parseFloat(node.style.height),center);
    for(const m of bones.meshes){
      bones.xform(m.rest,m.cp,m.sp,m.n,false);
      const i=Math.floor(m.n/2);
      const front=scene.topFace(m.sp[2*i],m.sp[2*i+1],true);
      m.hidden=front && front.z>m.cp[3*i+2];
    }
    for(const p of paths){
      scene.xform(p.xyz,p.cp,p.sp,p.n,false);
      // Test a short group of adjacent marker positions together.
      for(let i=0;i<p.n;i+=3){
        const front=scene.topFace(p.sp[2*i],p.sp[2*i+1]);
        p.hidden.fill(front && front.part!==p.part ? 1:0,i,i+3);
      }
    }
  }
  function draw(){
    if(whole){
      const h=parseFloat(node.style.height);
      const width=node.clientWidth;
      center.r=292*Math.min(width,h)/Math.min(width,1.32*h);
    }
    const scale=base.paint(prepare);
    for(const m of bones.meshes) bones.xform(m.hp,m.cp,m.sp,m.n,false);
    const items=bones.faces(material,null,selected,null,ctx);
    let count=0;
    for(const item of items) if(!item.m.hidden) items[count++]=item;
    items.length=count;
    bones.paint(ctx,items,null,null,selected);
    if(!cam.signals) return;
    for(let i=0;i<6;i++) marker(sound,(time*.5+i/6)%1,20*scale,"#1b79bc",.25+.75*level);
    const peak=Sim.S.W.peakAt/BM_LEN;
    marker(coch,(time*.35%1)*peak,5*scale,"#104e9d",.35+.65*level);
    marker(coch,Math.min(.999,peak),9*scale,"#ffbf35",1);
    const b=Sim.S.T;
    if(b) marker(canalPaths[test.value==="hallpike"?1:2],.5+canalShift(),6*scale,"#1762ba",1);
    for(let i=0;i<5;i++){
      marker(nerve,(impulse+i/5)%1,3.8*scale,"#fff9d6",.45+.55*level);
      marker(vestib,(time*.21+i/5+.1)%1,3.4*scale,"#fff9d6",.85);
    }
    ctx.globalAlpha=1;
  }
  function pick(x,y){return bones.topFace(x,y)?.part || base.pick(x,y)}
  return {advance:balanceStep,node,cam,meshes:scene.meshes.concat(bones.meshes),get middle(){return middle},parts,view,step,draw,focusPart,pick,low,
    hint:"Choose an outer, middle or inner ear structure to explore its role.",
    get motion(){return bones.meshes[0].hp[0]},
    faceCount:base.faces()+bones.meshes.reduce((sum,m)=>sum+m.faces.length,0)};
}
buildEar();
const ear=createEar($("canvas"));
mount(ear,eFig,key=>{
  P.sound=key;
  Sim.S.L=soundAt(P);
  updateHearing();
  renderEar();
  $("output").textContent=Sim.S.L+" dB SPL · Silent simulation";
},animateEar);
$("#home").addEventListener("click",()=>ear.view("whole"));
