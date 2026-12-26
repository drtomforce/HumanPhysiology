// One sarcomere: seven thick filaments, each among six thin ones, between two
// Z-lines. Lengths along X are to scale (100 units to a micrometre). Widths are
// stretched about ninefold, so that there is room to see between the filaments.
function createSarcomere(node){
  const cam={yaw:-30,pitch:16};
  const stage=muscleStage(node,cam,{c:[0,0,0],r:104,least:104},350,150);
  const {model,meshes,low,tone,loft,face,lathe,pipe,egg,dot,paint}=stage;
  const {sin,cos,PI,min,max,hypot,floor,abs,sign,atan2}=Math, D=PI/180;
  const UM=100, REST=2.85, HALF=REST*UM/2, A=THICK*UM/2, LONG=THIN*UM;
  const GAP=36, REACH=GAP/Math.sqrt(3), CORE=5, SLIM=2.7, PULL=6;          // PULL: how far a head swings, drawn larger than life
  const FRONT=44;                                                       // cut open, the thin filaments nearer than this are left out
  let open=true, half=HALF, ink={}, heads=[], ropes=[], switches=[], triads=[], ions=[], pumps=[];
  // Seven thick filaments and the thin ones between them.
  const thick=[[0,0]], thin=[];
  for(let i=0;i<6;i++) thick.push([GAP*cos(i*60*D),GAP*sin(i*60*D)]);
  for(const [y,z] of thick) for(let i=0;i<6;i++){
    const p=[y+REACH*cos((i*60+30)*D),z+REACH*sin((i*60+30)*D)];
    if(!thin.some(q=>hypot(q[0]-p[0],q[1]-p[1])<1)) thin.push(p);
  }
  const near=(p,q)=>Math.abs(hypot(p[0]-q[0],p[1]-q[1])-REACH)<1;
  // The two halves' thin filaments lie side by side, so they can pass each other at short lengths.
  const lane=(p,s)=>{const a=atan2(p[1],p[0]);return [p[0]-s*SLIM*sin(a),p[1]+s*SLIM*cos(a)]};
  // Outside the A band everything gives way evenly as far as the Z-line.
  const give=x=>abs(x)<=A?x:sign(x)*(A+(abs(x)-A)*(half-A)/(HALF-A));

  function build(){
    meshes.length=0; heads=[]; ropes=[]; switches=[]; triads=[]; ions=[]; pumps=[];
    half=HALF;
    ink={ca:C("--ca"),atp:C("--atp"),adp:C("--adp")};
    const rod=tone("--myosin"), shade=tone("--myosin","--ink",.22), slim=tone("--actin");
    for(const [y,z] of thick){
      const n=low?5:6, ends=[[-A,0],[-A,2.6],[-A+9,CORE],[-A/3,CORE],[A/3,CORE],[A-9,CORE],[A,2.6],[A,0]];
      lathe("myosin",ends.map(([x,r])=>[x,r,shade]),n,y,z);
      lathe("mline",[[-2,CORE,rod],[-2,7.4,rod],[2,7.4,rod],[2,CORE,rod]],5,y,z);
      // Titin runs on from the thick filament to the Z-line like a spring.
      for(const s of [-1,1]) pipe("titin",Array.from({length:low?5:7},(_,i)=>{const u=i/(low?4:6);return [s*lerp(A-2,HALF,u),y+3.2*sin(u*3*PI)*sin(u*PI)**.4,z]}),1.1,tone("--titin"),3,{gives:true,bare:true});
    }
    // The M-line's links hold the thick filaments in step.
    for(let i=1;i<7;i++) for(const j of [0,i%6+1]) pipe("mline",[[0,...thick[i]],[0,...thick[j]]],1.3,rod,3,{bare:true});
    for(const s of [-1,1]){
      const n=low?12:18, wall=tone("--zline","--mus-pale",.42), w=[[s*HALF-2.5,0],[s*HALF-2.5,34],[s*HALF-2.5,61],[s*HALF+2.5,61],[s*HALF+2.5,34],[s*HALF+2.5,0]];
      const disc=lathe("zline",w.map(([x,r])=>[x,r,wall]),n,0,0,{slides:s});
      // Its outer side covers what ends on it, and its inner side lies behind that.
      disc.drawItems.forEach((it,f)=>{const i=floor(f/n);if(i!==2) it.near=(i>2)===(s>0)?14:-14});
      for(const p of thin){
        if(open&&p[1]>FRONT) continue;
        const [y,z]=lane(p,s), rows=Array.from({length:low?3:4},(_,i)=>[lerp(HALF,HALF-LONG,i/(low?2:3)),SLIM,slim]);
        const m=lathe("actin",(s>0?rows.reverse():rows).map(([x,r,c])=>[s*x,r,c]),low?3:4,y,z,{slides:s});
        if(s<0) face(m);
        if(!open) continue;
        // Tropomyosin lies over the sites that the heads bind, and rolls aside.
        const to=thick.filter(t=>near(t,p))[0], a=atan2(to[1]-z,to[0]-y);
        const rope=pipe("tropomyosin",[0,1,2].map(i=>[s*(HALF-4-i*(LONG-8)/2),0,0]),1.7,tone("--tm"),3,{slides:s,bare:true});
        Object.assign(rope,{y,z,a}); ropes.push(rope);
        for(const u of [.6]){
          const t=egg("troponin",s*(HALF-u*LONG),0,0,[3,1.9,1.9],tone("--tn"),{slides:s},3,3);
          Object.assign(t,{y,z,a,u}); switches.push(t);
        }
      }
    }
    // Heads stand in crowns of three. Each reaches for the thin filament next to it.
    let id=0;
    const crowns=3;
    // Nothing of them shows once the reticulum is closed.
    // The nearest filament comes first, so that the label finds a head in plain sight.
    if(open) [...thick.keys()].sort((a,b)=>thick[b][1]-thick[a][1]).forEach(ti=>{
      const t=thick[ti];
      const around=thin.filter(p=>near(t,p));
      for(const s of [-1,1]) for(let c=0;c<crowns;c++) for(let h=0;h<3;h++){
        const to=around[(2*h+c)%6];
        if(abs(to[1])>FRONT) continue;     // cut away in front, out of sight against the back wall
        const p=lane(to,s), a=atan2(p[1]-t[1],p[0]-t[0]), far=hypot(p[0]-t[0],p[1]-t[1])-SLIM;
        const m=loft("crossbridge",2,3,()=>[0,0,0],rod);
        Object.assign(m,{t,a,far,s,x:s*(16+c*22+ti%3*2),which:(id++*5+ti)%HEADS,tip:[0,0,0]});
        heads.push(m);
      }
    });
    /* the reticulum round the myofibril, with a T-tubule at each end of the A band */
    const from=open?146*D:0, to=open?352*D:2*PI, k=low?7:open?10:16;
    // Seen from outside, the wall covers the filaments. Seen from inside, it lies behind them.
    const wall=(part,rows,inner,look,extra)=>{const m=face(loft(part,rows.length+2,2*k,(i,j)=>{
      const [x,r]=rows[clamp(i-1,0,rows.length-1)], back=j>=k||i===0||i===rows.length+1;
      const a=lerp(from,to,(j>=k?2*k-1-j:j)/(k-1)), q=back?inner:r;
      return [x,q*cos(a),q*sin(a)];
    },look,extra));
      m.drawItems.forEach((it,f)=>{const j=f%(2*k);const i=floor(f/2/k);it.near=!i||i===rows.length?0:j<k-1?16:j>=k&&j<2*k-1?-16:0});
      return m;
    };
    const net=tone("--sr","--sr-line",.12);
    for(const s of [-1,1]){
      triads.push(wall("ttubule",[[s*A-5,74],[s*A+5,74]],63,tone("--tt"),{gives:true}));
      wall("sr",[[s*(A+5),74],[s*(A+15),74],[s*(A+21),69],[s*(HALF-5),69]].sort((a,b)=>a[0]-b[0]),63,net,{gives:true});
    }
    wall("sr",[[-A+5,74],[-A+15,74],[-A+21,69],[-24,69],[0,68],[24,69],[A-21,69],[A-15,74],[A-5,74]].map(([x,r])=>[x,r]).sort((a,b)=>a[0]-b[0]),63,net);
    // Release channels face the T-tubule. Pumps sit along the reticulum.
    const rims=open?[to,from]:[30*D,150*D,270*D];
    for(const a of rims){
      for(const s of [-1,1]) for(const d of [-1,1]) egg("ryr1",s*A+d*5.5,a,open?69:73,[2.6,3.4,2.4],tone("--zline"),{near:open?9:20},4,5);
      for(const x of [-46,-16,16,46]) pumps.push(egg("serca",x,a,open?66:68.5,[4,3.4,3],tone("--atp"),{near:open?2:20},4,5));
    }
    const rnd=seeded(3);
    for(let i=0;i<34;i++){
      const s=i%2?1:-1, a=rims[floor(i/2)%rims.length]+(open?(floor(i/2)%2?-.03:.03):0), r=open?65+rnd()*7:75, x=s*(A+(i%4<2?-1:1)*(8+rnd()*8));
      const b=rnd()*2*PI, q=14+38*Math.sqrt(rnd());
      ions.push([[x,r*cos(a),r*sin(a)],[(rnd()*2-1)*A*.95,q*cos(b),q*sin(b)]]);
    }
    shape();
  }

  /* ---------- where the page's simulation has brought it ---------- */
  const pose=Array.from({length:HEADS},()=>({on:0,swing:0,st:"D"}));
  let roll=0, flash=0, out=[];
  function shape(){
    const slide=half-HALF;
    for(const m of meshes){
      const {rest:q,hp:p,n}=m;
      if(m.gives) for(let i=0;i<n;i++) p[3*i]=give(q[3*i]);
      else if(m.slides) for(let i=0;i<n;i++) p[3*i]=q[3*i]+m.slides*slide;
    }
    const turn=(-10+62*roll)*D;
    for(const m of ropes) aside(m,m.a+turn,SLIM+1);
    for(const m of switches) aside(m,m.a+turn,SLIM+1.8);
    for(const m of heads){
      const q=pose[m.which], y=cos(m.a),z=sin(m.a), r=lerp(CORE+7,m.far,q.on), x=m.x+m.s*lerp(4,lerp(3,3-PULL,q.swing),q.on);
      const root=[m.x,m.t[0]+y*(CORE-1),m.t[1]+z*(CORE-1)], tip=m.tip;
      tip[0]=x; tip[1]=m.t[0]+y*r; tip[2]=m.t[1]+z*r;
      // A narrow neck and a wide head.
      for(let i=0;i<2;i++) for(let j=0;j<3;j++){
        const b=j*2*PI/3, w=i?3.1:1, o=i?tip:root, v=3*(3*i+j);
        m.hp[v]=o[0]+w*cos(b)*1.25; m.hp[v+1]=o[1]-z*w*sin(b); m.hp[v+2]=o[2]+y*w*sin(b);
      }
      m.sign.fill(-1);
    }
  }
  function aside(m,a,r){
    const {rest:q,hp:p,n}=m, y=m.y+r*cos(a), z=m.z+r*sin(a);
    for(let i=0;i<n;i++){p[3*i+1]=y+q[3*i+1];p[3*i+2]=z+q[3*i+2]}
  }
  const tn=[], lit=[];
  let blue, hot;
  // E is the state of the page's 2D figure: its heads, its calcium and how far its filament has slid.
  function setPose(length,E,dt,ap){
    half=length*UM/2; roll=E.state.th; flash=ap>=.6&&ap<1.3?1:0;
    out=E.ca;
    const f=dt?1-Math.exp(-dt*9):1;
    E.heads.forEach((h,i)=>{
      const q=pose[i];
      q.on+=((h.st!=="D")-q.on)*f; q.swing+=((h.st==="A2"||h.st==="R")-q.swing)*f; q.st=h.st;
    });
    for(const m of switches) m.col=roll>.3?hot:tn[0];
    for(const m of triads) m.col=flash?lit[0]:blue;
    shape();
  }
  function colours(){tn[0]=tone("--tn");hot=tone("--ca");lit[0]=tone("--nerve");blue=tone("--tt")}
  function dots(){
    if(!cam.signals) return;
    for(let i=0;i<ions.length;i++){
      const [a,b]=ions[i], u=out[i]?.__u||0;
      dot(give(lerp(a[0],b[0],u)),lerp(a[1],b[1],u),lerp(a[2],b[2],u),2.3,ink.ca,3);
    }
    // What each head holds: ATP or what is left of it (green), ADP after the stroke (grey), nothing in rigor.
    if(!low) for(const m of heads){
      const st=pose[m.which].st;
      if(st!=="R") dot(m.tip[0]+m.s*2.6,m.tip[1],m.tip[2],1.15,st==="A2"?ink.adp:ink.atp,3);
    }
  }
  Object.assign(model,{parts:sarcomereParts,setPose,draw(){paint(dots)},heads,
    rebuild(){const h=half;colours();build();half=h;shape();model.focusPart(model.selected)},
    view(name){open=name==="open";model.rebuild()}});
  Object.defineProperties(model,{open:{get:()=>open},half:{get:()=>half},roll:{get:()=>roll},pose:{get:()=>pose},bridges:{get:()=>heads}});
  colours(); build();
  return model;
}
