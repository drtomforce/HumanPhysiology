// A whole muscle between two bones. Cut open, it is drawn out like a telescope:
// a fascicle from the muscle, a fibre from the fascicle, a myofibril from the
// fibre. Each step is drawn larger than the one before.
//
// The resting shape is built once. Shortening is one map for all of it: lengths
// along X times k, widths times 1/√k. So the volume stays the same and nothing
// can come apart or leave the part that holds it.
function createMuscle(node){
  const cam={yaw:-34,pitch:16};
  const stage=muscleStage(node,cam,{c:[0,14,0],r:150,least:150},490,130);
  const {model,meshes,low,tone,lathe,pipe,egg,curve,dot,paint}=stage;
  const {sin,cos,PI,min,max,sqrt,floor,round}=Math, D=PI/180;
  const ORIGIN=-150, CUT=-15, FACE=72, STRIP=122, INNER=150, END=213;   // rest positions along X
  const REST=2.85, UM=15/REST, THICK_UM=1.6;                              // one sarcomere is 15 units long at rest
  let open=true, k=1, g=1, sl=REST, ink={}, capillaries=[], nerve=[], grains=[];
  const belly=x=>9+63*max(0,1-(x/150)**2)**.8;
  const along=x=>ORIGIN+(x-ORIGIN)*k;
  const ease=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};

  // The stripes of a chain of sarcomeres that starts at the Z-line at x: [where, offset, look].
  // Only the I bands give way when the sarcomere shortens.
  const stripe={};
  function edge([z,where]){
    const i=(sl-THICK_UM)/2*UM, a=THICK_UM*UM;
    return along(z)+(where==="z"?0:where==="z+"?1.2:where==="a"?i:where==="h"?i+a*.4:where==="h+"?i+a*.6:where==="a+"?i+a:where);
  }
  function chain(z,count,fine){
    const out=[];
    for(let n=0;n<count;n++){
      const s=z+15*n;
      out.push([[s,"z"],...stripe.z],[[s,"z+"],...stripe.i],[[s,"a"],...stripe.a],...(fine?[[[s,"h"],...stripe.h],[[s,"h+"],...stripe.a]]:[]),[[s,"a+"],...stripe.i]);
    }
    return out;
  }
  // A lathe whose rows may be edges of a stripe.
  function banded(part,rows,n,y=0,z=0){
    const m=lathe(part,rows.map(([x,r,look,id])=>[Array.isArray(x)?edge(x):x,r,look,id]),n,y,z);
    m.edges=rows.map(r=>Array.isArray(r[0])?r[0]:null);
    return m;
  }

  function build(){
    meshes.length=0; capillaries=[]; nerve=[]; grains=[];
    k=1; g=1; sl=REST;
    const n=low?12:18, red=tone("--mus"), pale=tone("--fasc"), wrap=tone("--sheath"), grain=[red,tone("--mus","--mus-2",.6)];
    Object.assign(stripe,{z:[tone("--zline"),"zline"],i:[tone("--mus-pale"),"iband"],a:[tone("--mus-2","--myosin",.45),"aband"],h:[tone("--mus-2","--myosin",.2),"aband"]});
    ink={ca:C("--cap"),nerve:C("--nerve"),gly:C("--gly"),thick:C("--myosin")};

    /* bones and tendons */
    for(const side of open?[-1]:[-1,1]){
      const still=side<0?{fixed:true}:{slides:true};
      const bone=tone("--surface-2","--tendon-line",.22), x=side*207;
      stage.face(stage.loft("bone",6,low?7:10,(i,j)=>{
        const y=[-44,-44,-38,38,44,44][i], r=[0,13,11,11,13,0][i], a=2*PI*j/(low?7:10);
        return [x+r*cos(a),y,r*sin(a)];
      },bone,still));
      const rope=[tone("--tendon"),tone("--tendon","--tendon-line",.22)];
      const rows=[[198,11],[190,9],[178,8],[164,8.5],[154,10.2],[side<0?140:149,side<0?16:9.6]].map(([x,r])=>[side*x,r,rope]);
      lathe("tendon",side<0?rows:rows.reverse(),low?8:12,0,0,still);
    }
    // The tendon organ lies where the tendon meets the fibres.
    pipe("gto",Array.from({length:low?7:11},(_,i)=>{const u=i/(low?6:10);return [-176+26*u,3+4*sin(u*5*PI),9+3*u*u]}),1.5,tone("--nerve"),low?3:4,{fixed:true,near:3});

    /* the belly, in its epimysium */
    const xs=(a,b,c)=>Array.from({length:c},(_,i)=>lerp(a,b,i/(c-1)));
    // Only the bare part of the belly is built. The epimysium has the same shape and covers the rest.
    const to=open?-58:58, skin=xs(to-3,open?CUT:150,open?4:low?8:12).map(x=>[x,belly(x),grain]), face=tone("--sheath","--mus",.2);
    if(open){
      const R=belly(CUT);
      lathe("muscle",[...skin,[CUT,R,face,"perimysium"],[CUT,R*.72,face,"perimysium"],[CUT,R*.42,face,"perimysium"],[CUT,0,face]],n);
    }else lathe("muscle",skin,n);
    const coat=[tone("--sheath","--mus",.34),tone("--sheath","--mus",.44)];
    lathe("epimysium",[...xs(-150,to,low?6:open?8:14).map(x=>[x,belly(x)+1.6,coat]),[to,belly(to),coat]],n,0,0,{near:2});

    /* the motor nerve and its branches */
    const gold=tone("--nerve"), onBelly=(x,a,up=3)=>[x,(belly(x)+up)*cos(a*D),(belly(x)+up)*sin(a*D)];
    const fork=onBelly(-42,14,3), trunk=[[-70,158,14],[-66,128,14],[-56,98,16],fork];
    pipe("motornerve",curve(trunk,low?6:9),3,gold,low?4:6);
    for(const [x,a] of open?[[-24,48],[-30,-28]]:[[-6,50],[-4,-24],[30,20]])
      pipe("motornerve",curve([fork,onBelly((fork[0]+x)/2,(14+a)/2),onBelly(x,a),onBelly(x+6,a+4,0)],low?4:6),1.7,gold,low?3:4,{near:9});
    nerve=curve(trunk,14);

    if(open){
      /* the cut face: 19 fascicles, one of them drawn out, with a muscle spindle between two */
      const rnd=seeded(11), cut=[tone("--fasc","--mus-pale",.22),pale];
      const spots=[];
      for(let ring=1;ring<3;ring++) for(let i=0;i<6*ring;i++){
        const a=(i/ring*60+30)*D, corner=ring===1||i%2===0;
        spots.push([(ring===1?29:corner?56:50)*cos(a),(ring===1?29:corner?56:50)*sin(a),ring]);
      }
      const place=spots.findIndex(([y,z,ring])=>ring===2&&y>45&&z>15);
      spots.forEach(([y,z,ring],i)=>{
        if(i===place) return;
        const x=CUT+4+rnd()*(ring===1?5:10);
        lathe("fascicle",[[CUT,12.6,red],[x,12.6,cut],[x,0,cut]],low?6:8,y,z);
      });
      const [sy,sz]=spots[place];
      lathe("spindle",[[CUT,3,tone("--mus-pale")],[-4,4],[6,7.4],[18,7.8],[30,4.4],[39,1.6],[42,0]].map(([x,r])=>[x,r,tone("--mus-pale")]),low?6:8,sy,sz);
      const coil=low?14:26;
      pipe("spindle",Array.from({length:coil},(_,i)=>{const u=i/(coil-1), a=u*6*PI;return [3+20*u,sy+8.4*cos(a),sz+8.4*sin(a)]}),1.1,gold,3,{near:2});
      pipe("spindle",curve([[23,sy+8,sz],[24,88,30],[-6,122,24],[-67,132,14]],low?5:8),1.1,gold,3);

      /* the fascicle, peeled out of its perimysium */
      const sheath=[tone("--sheath","--mus",.12),tone("--sheath","--mus",.24)], fibres=[red,pale];
      lathe("fascicle",[[CUT,13,sheath,"perimysium"],[-6,13,sheath,"perimysium"],[4,20,sheath,"perimysium"],[14,31,sheath,"perimysium"],[24,35.5,sheath,"perimysium"],
        [34,35.5,sheath,"perimysium"],[34,33.5,fibres],[FACE-14,33.5,fibres],[FACE,33.5,wrap,"endomysium"],[FACE,20,wrap,"endomysium"],[FACE,0,wrap]],low?12:16);
      for(let i=0;i<6;i++){
        const a=(i*60+30)*D, x=FACE+3+rnd()*5;
        lathe("fibre",[[FACE,10.3,wrap,"endomysium"],[x,10.3,cut],[x,0,cut]],low?6:8,22.6*cos(a),22.6*sin(a));
      }

      /* one fibre: endomysium, then the sarcolemma, then what is inside */
      const film=[tone("--sheath","--mus",.3),tone("--sheath","--mus",.4)], bands=[];
      for(let x=103,i=0;x<STRIP;x+=low?6:3.2,i++) bands.push([x,25,i%2?red:tone("--mus","--mus-2",.75),"sarcolemma"]);
      lathe("fibre",[[FACE,10,film,"endomysium"],[78,10,film,"endomysium"],[85,18,film,"endomysium"],[93,26,film,"endomysium"],[102,26.4,film,"endomysium"],[102,25,red,"sarcolemma"],
        ...bands.slice(1),[STRIP,25,tone("--mus-pale")],[STRIP,14,tone("--mus-pale")],[STRIP,0,red]],low?12:16);
      for(const a of [104,158,235,320]) egg("nuclei",112,a*D,24.6,[6.5,2.4,4],tone("--nuc"),{near:1});
      egg("satellite",109,66*D,26.6,[7.5,2.6,4.4],tone("--nuc","--surface",.38),{near:2});
      const plate=[110,26,7];
      pipe("motornerve",curve([fork,[-12,104,24],[46,98,26],[88,66,20],plate],low?8:13),1.7,gold,low?3:4);
      egg("motornerve",110,15*D,26,[6,2,5],gold,{near:2});
      nerve=[...nerve,...curve([fork,[-12,104,24],[46,98,26],[88,66,20],plate],20)];

      /* capillaries run along the fascicle and on beside the fibre */
      const count=round(4*Sim.C.capil), off=x=>lerp(35.2,28.4,ease(76,94,x));
      for(let c=0;c<count;c++){
        const a0=(118+c*360/count)*D, path=Array.from({length:low?8:13},(_,i)=>{
          const x=lerp(36,121,i/(low?7:12)), a=a0+.16*sin(x/11+c*2);
          return [x,off(x)*cos(a),off(x)*sin(a)];
        });
        capillaries.push(path);
        pipe("capillary",path,1.9,tone("--cap"),low?3:4,{near:2});
      }

      /* myofibrils side by side, with mitochondria and glycogen between them */
      const six=low?5:6, tip=[tone("--mus-pale"),tone("--mus-pale","--mus",.4)];
      for(let i=0;i<6;i++){
        const a=i*60*D, y=16.6*cos(a), z=16.6*sin(a), x=INNER+1+rnd()*4;
        banded("myofibril",[[STRIP,7.8,stripe.i[0]],...chain(STRIP+[3,0,5,1,4,2][i],2).map(([x,look])=>[x,7.8,look]).filter(([[z,w]])=>edge([z,w])<x-1),[x,7.8,tip],[x,0,tip]],six,y,z);
      }
      const mito=round(14*Sim.C.mito);
      for(let c=0;c<mito;c++) egg("mito",STRIP+5+(floor(c/6)*8+(c*5%7))%24,((c%6)*60+30)*D,21.5,[4.2,2,2.2],tone("--mito"),{near:2},4,4);
      const rg=seeded(5);
      for(let i=0;i<40;i++){
        const a=rg()*360, d=((a+30)%60-30)*D, r=16.6*cos(d)+sqrt(max(0,7.8**2-(16.6*sin(d))**2));
        grains.push([STRIP+3+rg()*24,r*cos(a*D),r*sin(a*D)]);
      }

      /* one myofibril: in its reticulum with T-tubules, then bare, so the sarcomeres show */
      const inner=stripe.i[0], m=low?9:12;
      const body=[[INNER-6,7,inner],[154,7,inner],[161,13,inner],[166,17,inner],...chain(168,3,true).map(([x,look,id])=>[x,17,look,id])];
      const mf=banded("myofibril",[...body,[[END,"z"],17,...stripe.z],[[END,"z+"],17,tip],[[END,"z+"],0,tip]],m);
      mf.trunk=true;
      const lace=[tone("--sr"),tone("--sr","--sr-line",.4)], tube=tone("--tt");
      const sleeve=[], T=(z,w)=>sleeve.push([[z,w,-1.1],20.4,tube,"ttubule"],[[z,w,1.1],20.4,tube,"ttubule"],[[z,w,1.1],19,lace]);
      sleeve.push([[168,"z"],17,lace],[[168,"z"],19,lace],[[168,"a",-1.1],19,lace]); T(168,"a");
      sleeve.push([[168,"a+",-1.1],19,lace]); T(168,"a+");
      sleeve.push([[183,"a",-1.1],19,lace]); T(183,"a");
      sleeve.push([[183,"h"],19,lace],[[183,"h"],17,lace]);
      const s=lathe("sr",sleeve.map(([[z,w,d=0],r,look,id])=>[edge([z,w])+d,r,look,id]),m,0,0,{near:1});
      s.edges=sleeve.map(([e])=>e);
    }
    shape(true);
  }

  // Put every point where this sarcomere length takes it.
  let key="";
  function shape(force){
    const now=k.toFixed(5)+g.toFixed(5)+open;
    if(now===key && !force) return;
    key=now;
    const slide=along(150)-150;
    for(const m of meshes){
      if(m.fixed) continue;
      const {rest:q,hp:p,n}=m, per=m.edges&&n/m.edges.length;
      for(let i=0;i<n;i++){
        const x=q[3*i],y=q[3*i+1],z=q[3*i+2];
        if(m.slides){p[3*i]=x+slide;continue}
        // The far end of the nerve stays where it comes from.
        const w=m.part==="motornerve"||m.part==="spindle"?1-ease(96,140,y):1;
        const e=m.edges?.[floor(i/per)];
        p[3*i]=e?edge(e)+(e[2]||0):lerp(x,along(x),w);
        p[3*i+1]=y*lerp(1,g,w); p[3*i+2]=z*lerp(1,g,w);
      }
    }
  }
  function setPose(length,thick){
    sl=length; k=sl/REST; g=thick/sqrt(k);
    shape();
  }
  const spot=(path,u)=>{const i=clamp(u)*(path.length-1), a=min(path.length-2,floor(i)), t=i-a;return path[a].map((v,j)=>lerp(v,path[a+1][j],t))};
  function dots(){
    const n=grains.length*(model.glycogen??1), on=model.selected==="glycogen";
    for(let i=0;i<n;i++){const [x,y,z]=grains[i];dot(along(x),y*g,z*g,on?1.9:1.3,on?"#ebad35":ink.gly)}
    if(open) for(let q=-2;q<=2;q++) for(let r=max(-2,-2-q);r<=min(2,2-q);r++)
      dot(edge([END,"z+"])+.4,(q+r/2)*6*g,r*5.2*g,1.1,ink.thick,1);
    if(!cam.signals) return;
    // The blood and the impulses are those of the 2D figure.
    if(open) A.rbc?.forEach((c,i)=>{
      const path=capillaries[floor(i/4)];
      if(path){const [x,y,z]=spot(path,c.__u);dot(along(x),y*1.05*g,z*1.05*g,2.1,ink.ca,4)}
    });
    if(model.act>.03) for(let i=0;i<4;i++){
      const [x,y,z]=spot(nerve,(nerveU+i/4)%1), w=1-ease(96,140,y);
      dot(lerp(x,along(x),w),y*lerp(1,g,w)+1,z*lerp(1,g,w)+1,3,ink.nerve,5);
    }
  }
  Object.assign(model,{parts:muscleParts,setPose,draw(){paint(dots)},
    rebuild(){const [a,b]=[sl,g*sqrt(k)];build();setPose(a,b);model.focusPart(model.selected)},
    view(name){open=name==="open";model.rebuild()},edge,along});
  Object.defineProperties(model,{open:{get:()=>open},shortening:{get:()=>k},girth:{get:()=>g}});
  build();
  return model;
}
