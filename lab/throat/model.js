// The throat through one swallow. Positions are those of the 2D figure: X runs
// from the face to the back of the neck, Y down, and s to the person's left.
// The page's swallowFrame() poses both figures. Depth is illustrative.
function createThroat(node){
  const cam={yaw:-62,pitch:10};
  const CENTRE={c:[0,2,8],r:212}, base=anatomyCanvas(node,cam,CENTRE);
  const {scene,ctx,low}=base, {meshes}=scene;
  const {sin,cos,PI,min,max,abs,sqrt,exp,hypot}=Math;
  const ease=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
  const table=(rows,y)=>{
    let i=1;
    while(i<rows.length-1 && y>rows[i][0]) i++;
    const [a,b]=[rows[i-1],rows[i]];
    return lerp(a[1],b[1],clamp((y-a[0])/(b[0]-a[0])));
  };
  // Water and thickened drink are liquid, bread is solid.
  const LOOK={w5:["--drink","drink"],w20:["--drink","drink"],thick:["--drink-2","drink"],solid:["--bread","bread"]};
  let open=true, builders=[], pose={}, bolus=null, S=null;
  const lift=()=>[-8*pose.larynx,-20*pose.larynx];

  // A closed skin of rows × n points. place(i,j) gives [X,Y,s].
  function loft(part,rows,n,color,place,moves,style){
    const faces=[];
    for(let i=0;i<rows-1;i++) for(let j=0;j<n;j++){
      const k=(j+1)%n;
      faces.push([i*n+j,i*n+k,(i+1)*n+k,(i+1)*n+j]);
    }
    const m=scene.mesh("loft",part,rows*n,faces);
    m.col=R3D.rgb(C(color));
    if(style){
      m.palette=faces.map((_,f)=>R3D.rgb(C(style(Math.floor(f/n),f%n)[0])));
      if(part==="oesophagus") m.ids=faces.map((_,f)=>style(Math.floor(f/n),f%n)[1]);
    }
    m.update=()=>{
      for(let i=0,k=0;i<rows;i++) for(let j=0;j<n;j++,k+=3){
        const p=place(i,j);
        m.hp[k]=p[2]; m.hp[k+1]=270-p[1]; m.hp[k+2]=215-p[0];
      }
    };
    m.update();
    // The enclosed volume tells which way the skin faces.
    let volume=0;
    const v=i=>[m.hp[i*3],m.hp[i*3+1],m.hp[i*3+2]];
    for(const f of faces){
      const [a,b,c,d]=f.map(v);
      volume+=R3D.v3.dot(a,R3D.v3.cross(b,c))+R3D.v3.dot(a,R3D.v3.cross(c,d));
    }
    m.sign.fill(volume<0?-1:1);
    if(moves) builders.push(m.update);
    return m;
  }
  // The outline of the 2D figure given a width. Cut open, it ends in a flat face.
  function slab(part,outline,W,color,cut,power=3,moves=false,narrow=()=>1){
    const half=low?3:5, spots=[];
    for(let i=0;i<=half;i++){
      const s=-cos(i/half*PI/2);
      spots.push([s*W,i?(1-abs(s)**power)**(1/power):0]);
    }
    if(open) spots.push([0,.55],[0,0]);
    else for(let i=half-1;i>=0;i--) spots.push([-spots[i][0],spots[i][1]]);
    let pts=outline(), mx=0,my=0;
    const n=pts.length;
    function centre(){
      pts=outline(); mx=my=0;
      for(const p of pts){mx+=p[0]/n;my+=p[1]/n}
    }
    centre();
    if(moves) builders.push(centre);
    return loft(part,spots.length,n,color,(i,j)=>{
      const [s,k]=spots[i];
      return [mx+(pts[j][0]-mx)*k,my+(pts[j][1]-my)*k,s*narrow(j)];
    },moves,i=>[i>=half&&open?cut:color]);
  }
  // A wall round a passage. section(y) is worked out once a row, and at(p,y,a,t)
  // gives a point of it, a from 0 at the back and t outside the inner face.
  function shell(part,ys,from,to,color,section,at,thick,moves,style){
    const k=low?(open?5:8):open?6:11, rows=ys.length+2;
    let p;
    return loft(part,rows,2*k,color,(i,j)=>{
      if(!j) p=section(ys[clamp(i-1,0,ys.length-1)]);
      const end=i===0||i===rows-1, y=ys[clamp(i-1,0,ys.length-1)];
      const inner=j>=k, a=lerp(from,to,(inner?2*k-1-j:j)/(k-1));
      return at(p,y,a,inner||end?0:thick);
    },moves,style&&((i,j)=>style(ys[clamp(i,0,ys.length-1)],j)));
  }
  function rod(part,points,r,color,moves){
    const n=6, get=typeof points==="function"?points:()=>points;
    let pts=get();
    const rows=pts.length+2;
    if(moves) builders.push(()=>{pts=get()});
    let p,u,w;
    return loft(part,rows,n,color,(i,j)=>{
      if(!j){
        const q=clamp(i-1,0,pts.length-1), a=pts[max(0,q-1)], b=pts[min(pts.length-1,q+1)];
        const t=R3D.v3.norm(R3D.v3.sub(b,a)), up=abs(t[1])>.8?[1,0,0]:[0,1,0];
        p=pts[q]; u=R3D.v3.norm(R3D.v3.cross(t,up)); w=R3D.v3.cross(t,u);
      }
      const k=i===0||i===rows-1?0:r*(p[3]||1);
      const c=cos(j*2*PI/n)*k, d=sin(j*2*PI/n)*k;
      return [p[0]+u[0]*c+w[0]*d,p[1]+u[1]*c+w[1]*d,p[2]+u[2]*c+w[2]*d];
    },moves);
  }
  // blob() returns [X,Y,s,rx,ry,rs], or null to hide the shape. A drink trails a
  // tail above it. Bread is a rough lump with crust on it. Neither leaves the ball.
  const rough=(i,j)=>{const v=sin(i*127.1+j*311.7)*43758.5;return v-Math.floor(v)};
  function ball(part,blob,color,moves,look=""){
    const rows=low?5:7, n=low?6:9;
    return loft(part,rows,n,color,(i,j)=>{
      const b=blob();
      if(!b) return [300,300,0];
      const v=PI*i/(rows-1), h=2*PI*j/n, end=i===0||i===rows-1;
      const k=look==="bread"?1-.3*rough(i,end?0:j):1, q=look==="drink"?k*(1-.5*((1+cos(v))/2)):k;
      return [b[0]+b[3]*q*sin(v)*cos(h),b[1]-b[4]*k*cos(v),b[2]+b[5]*q*sin(v)*sin(h)];
    },moves,look==="bread"?(i,j)=>[rough(i+3,j+5)>.68?"--crust":color]:look==="drink"?(i,j)=>[i===2&&j%4===1?"--shine":color]:null);
  }

  /* ---------- the passage for food ---------- */
  const BACK=[...PW.map(([x,y])=>[y,x])], FRONT=[[88,258],[150,262],[185,296],[250,302],[320,314],[362,322]];
  const WIDE=[[88,22],[120,30],[200,36],[325,36],[345,28],[362,20]];
  const tubeX=y=>table([[362,342],[392,341],[440,337],[460,336]],y);
  // The stripping wave of the page's pressure map, kept above the bolus.
  function squeeze(y){
    const x=(y-150)/36;
    if(!S || x<0 || x>=6 || pose.t<TS[0]) return 0;
    const row=S.grid[Math.round(x*2)], t=clamp((pose.t-TS[0])/.05,0,TS.length-1.001), i=Math.floor(t);
    const q=clamp(lerp(row[i],row[i+1],t-i)/160);
    return bolus?q*clamp((bolus.y-bolus.ry-y)/18):q;
  }
  // Room the bolus needs at a height, a little wider than the bolus itself.
  const bulge=y=>bolus?exp(-(((y-bolus.y)/(1.3*bolus.ry))**2)):0;
  // How far back the wall stands at s, as a share of its depth in the middle.
  // The pockets beside the larynx make it broader than an ellipse.
  const round=(s,wide)=>max(0,1-(s/wide)**2)**.3;
  // Two streams side by side need more room at the edges than one.
  const pair=()=>bolus?min(1,bolus.off/8):0;
  function throatAt(y){
    const q=squeeze(y), b=bulge(y), two=pair();
    let wide=table(WIDE,y)*(1-.3*q), back=table(BACK,y)-6*q;
    if(b){
      wide=max(wide,(bolus.off+bolus.rs+1.5+8*two)*b);
      back=max(back,lerp(back,bolus.x+(bolus.rx+1.5)*(1+.35*two),b));
    }
    return {wide,back,front:min(table(FRONT,y),back-3)};
  }
  function tubeAt(y){
    const two=pair();
    const b=bulge(y), dy=-20*pose.larynx*.6, valve=ease(366,372,y-dy)*(1-ease(390,396,y-dy));
    return {x:tubeX(y),valve,deep:max(1+5*pose.ues*valve+7*(1-ease(356,370,y)),b*((bolus?.rx||0)+1.5)*(1+.35*two)),
      wide:max(9+3*pose.ues*valve+9*(1-ease(356,372,y)),b*((bolus?.rs||0)+(bolus?.off||0)+1.5+8*two))};
  }
  function placeBolus(){
    bolus=null;
    if(!pose.bolus || !pose.bolus[1]) return;
    const u=pose.bolus[0], [px,py]=along(BOLUS_PATH,u), size=kind==="solid"?1.3:{5:1,10:1.12,20:1.25}[BOLUS[kind].vol];
    const y=py+-20*pose.larynx*.5*ease(.58,.68,u)-3*(1-ease(.2,.36,u));
    // A drink runs round the larynx in two streams, which join once they are below
    // the tip of the epiglottis. Solid food goes down the middle (PMID 8978345).
    const solid=kind==="solid";
    const split=solid?0:ease(.42,.54,u)*(1-ease(334,356,y)), into=solid?ease(.46,.6,u):ease(.64,.76,u);
    const r=9*size*lerp(1,.8,split);
    const rx=lerp(r,5.4*size,into), ry=lerp(6.5*size,(solid?8:12)*size,max(split,into)), rs=lerp(r,11*size,into*(1-split));
    // Each stream runs down the pocket beside the larynx.
    const off=split*(table(WIDE,y+.7*ry)-rs-1.5);
    // Keep it off the back wall, which curves forward towards the sides.
    const front=table(FRONT,y), wide=table(WIDE,y)+2*split;
    const wall=front+(table(BACK,y)-front)*round(off+.8*rs,wide);
    let x=lerp(min(px,wall-.8*rx),tubeX(y),ease(342,364,y));
    // Solid food slides over the epiglottis, whether it stands or is folded down.
    if(solid && u>.4) for(let i=0;i<=20;i++){
      const e=epiglottis(i/20), h=(e.y-y)/(ry+3);
      if(abs(h)<1) x=max(x,e.x+(rx+3)*sqrt(1-h*h));
    }
    bolus={x,y,rx,ry,rs,off};
  }

  /* ---------- the moving parts ---------- */
  const curve=(pts,n)=>Array.from({length:n},(_,i)=>{
    const u=i/(n-1)*(pts.length-1), k=min(pts.length-2,Math.floor(u));
    return R3D.catmull(pts[max(0,k-1)],pts[k],pts[k+1],pts[min(pts.length-1,k+2)],u-k);
  });
  function tongue(){
    let b=mix(TB_REST,TB_BACK,pose.back);
    if(pose.push) b=mix(b,TB_PUSH,pose.push);
    const [dx,dy]=lift();
    b[5][1]+=dy*.6; b[4][1]+=dy*.3;
    // The tongue lies against the soft palate, not in it.
    const under=velum().slice(6).reverse();
    for(let i=0;i<4;i++){
      let best=1e9, q;
      for(let k=0;k<4;k++){
        const [a,c]=[under[k],under[k+1]], ex=c[0]-a[0], ey=c[1]-a[1], l=hypot(ex,ey);
        const t=clamp(((b[i][0]-a[0])*ex+(b[i][1]-a[1])*ey)/l/l), x=a[0]+ex*t, y=a[1]+ey*t, d=hypot(b[i][0]-x,b[i][1]-y);
        if(d<best){best=d;q=[x,y,-ey/l,ex/l,t]}
      }
      const out=(b[i][0]-q[0])*q[2]+(b[i][1]-q[1])*q[3];
      if(out<2 && best<30) b[i]=[b[i][0]+q[2]*(2-out),b[i][1]+q[3]*(2-out)];
    }
    // The underside gives way to the hyoid as it rises.
    return [[78,204],[98,188],[132,178],[172,173],[214,172],...b,[b[5][0]-14+dx*.5,b[5][1]+5],[262,299+dy],[232,298+dy*.8],[200,291+dy*.3],[150,281],[100,248],[82,226]];
  }
  function velum(){
    const v=pose.velum>=0?mix(VEL_REST,VEL_UP,pose.velum):mix(VEL_REST,VEL_SAG,-pose.velum);
    const [a,b]=[v[3],v[4]], l=hypot(b[0]-a[0],b[1]-a[1]), nx=(b[0]-a[0])/l, ny=(b[1]-a[1])/l;
    const rear=v.map(([x,y],i)=>[x-12*ny*(1-i*.12)+1,y+12*nx*(1-i*.12)+2]).reverse();
    return [...v,[b[0]+5*nx-3*ny,b[1]+5*ny+3*nx],...rear];
  }
  // The epiglottis bends as it tips, so that it lies on the arytenoids and
  // covers the inlet. The 2D figure turns it as one stiff piece.
  function epiglottis(t){
    const [dx,dy]=lift(), steps=[[8,-22,62],[10,-20,80],[10,-18,110]];
    let x=288+dx,y=322+dy,vx=0,vy=-1;
    for(let i=0;i<3;i++){
      const part=clamp(t*3-i), [a,b,turn]=steps[i], q=turn*pose.epi*PI/180;
      if(part<=0 && i) break;
      vx=a*cos(q)-b*sin(q); vy=a*sin(q)+b*cos(q);
      x+=vx*part; y+=vy*part;
    }
    const l=hypot(vx,vy);
    return {x,y,nx:-vy/l,ny:vx/l,w:table([[0,4],[.35,11],[.65,16],[.88,12],[1,3]],t)};
  }
  const apart=()=>lerp(10,1.6,pose.epi);
  const apex=side=>{const [dx,dy]=lift();return [326+dx,331+dy,side*lerp(9,6,pose.epi)]};

  function build(){
    meshes.length=0; builders=[];
    const from=-PI/2, sides=open?[-1]:[-1,1];
    /* walls */
    const steps=(a,b,n)=>Array.from({length:n},(_,i)=>lerp(a,b,i/(n-1)));
    shell("pharynx",steps(90,362,low?10:13),from,open?0:PI/2,"--mucc",throatAt,(p,y,a,t)=>{
      const roof=sqrt(1-(1-clamp((y-90)/24))**2);   // closed at the top
      return [p.front+(p.back+t-p.front)*round(sin(a),1),y,(p.wide+t)*sin(a)*roof];
    },4,true);
    shell("oesophagus",steps(356,455,low?10:12),-PI,open?0:PI,"--oesc",tubeAt,(p,y,a,t)=>{
      const wall=t*(1+.5*p.valve);
      return [p.x+(p.deep+wall)*cos(a),y,(p.wide+wall)*sin(a)];
    },4,true,y=>y>367&&y<389?["--uesc","ues"]:["--oesc","oesophagus"]);
    /* the mouth */
    slab("palate",()=>[[80,152],[118,151],[156,151],[194,151],[232,150],[234,162],[196,163],[158,164],[122,165],[86,167]],44,"--bonec","--bonec",6);
    slab("tongue",tongue,42,"--tonguec","--ggc",2.6,true);
    // Its free edge narrows to fit the rounded back of the throat.
    slab("softpalate",velum,21,"--velumc","--velum-l",4,true,j=>1-.7*((j<6?j:10-j)/5)**1.3);
    const arch=half=>open?half:[...half,...half.slice(0,-1).reverse().map(([x,y,s,...r])=>[x,y,-s,...r])];
    rod("mandible",arch(curve([[246,168,-66],[238,232,-64],[190,262,-54],[112,262,-34],[84,254,-14],[80,253,0]],low?7:9)),12,"--bonec");
    for(const side of sides) ball("tonsils",()=>{const p=throatAt(226);return [p.front+10,226,side*(p.wide-9),7,13,5]},"--lymphc",true);
    /* the voice box and windpipe rise together */
    rod("hyoid",()=>{const [dx,dy]=lift();return arch(curve([[312,292,-51],[290,299,-41],[266,300,-16],[262,300,0]],low?5:7).map(([x,y,s],i)=>[x+dx,y+dy,s,.6+.07*i]))},6,"--bonec",true);
    for(const side of sides){
      const cols=low?4:6, v=4;
      loft("thyroidcart",cols+2,2*v,"--cartc",(i,j)=>{
        const end=i===0||i===cols+1, u=clamp((i-1)/(cols-1)), inner=j>=v||end, k=(j>=v?2*v-1-j:j)/(v-1), [dx,dy]=lift();
        const x=lerp(table([[0,248],[.3,240],[1,250]],k),lerp(308,314,k),u), y=lerp(lerp(316,312,u),lerp(376,372,u),k);
        return [x+dx,y+dy,side*((inner?0:3)+33*u**.7)];
      },true);
    }
    {
      const k=low?(open?6:12):open?8:15, to=open?-PI:2*PI, start=0, sec=[[1,0],[1,.5],[1,1],[0,1],[0,.5],[0,0]];
      loft("cricoid",k+2,6,"--cartc",(i,j)=>{
        const end=i===0||i===k+1, a=lerp(start,to,clamp((i-1)/(k-1))), rear=ease(-.2,1,cos(a)), [dx,dy]=lift();
        const [o,h]=end?[.5,.5]:sec[j];
        return [292+dx+lerp(29,42,o)*cos(a),lerp(lerp(380,350,rear),lerp(396,398,rear),h)+dy,lerp(20,27,o)*sin(a)];
      },true);
    }
    shell("trachea",steps(399,452,low?7:12),open?-PI:0,open?0:2*PI,"--trachc",lift,([dx,dy],y,a,t)=>{
      return [291+dx+(27+t)*cos(a)*(cos(a)>0?.85:1),y+dy,(22+t)*sin(a)];
    },4,true,(y,j)=>[Math.floor((y-399)/4.8)%2?"--trachc":"--ringc"]);
    /* the lid, its rims and the folds: kept whole when cut open */
    const er=low?6:8, en=low?6:8;
    let p;
    loft("epiglottis",er+1,en,"--epic",(i,j)=>{
      if(!j) p=epiglottis(i/er);
      const h=2*PI*j/en, s=cos(h), k=i===er?0:1;
      const depth=(2.6*sin(h)+4*s*s*(1-.6*pose.epi))*k;
      return [p.x+p.nx*depth,p.y+p.ny*depth,p.w*s*k];
    },true);
    for(const side of [-1,1]){
      rod("aryepiglottic",()=>{
        const e=epiglottis(.5), a=apex(side);
        return [[e.x,e.y,side*(e.w-1)],[(e.x+a[0])/2,(e.y+a[1])/2+4,side*(e.w+8)/2],a];
      },2.2,"--epi-l",true);
      loft("arytenoid",4,6,"--cartc",(i,j)=>{
        const t=[0,0,.55,1][i], k=i===0?0:1-t*.85, a=apex(side), h=j*PI/3;
        return [a[0]+7*k*cos(h),a[1]+22*(1-t),a[2]+5*k*sin(h)];
      },true);
      loft("vocalfolds",low?4:6,6,"--foldc",(i,j)=>{
        const n=(low?4:6)-1, u=i/n, [dx,dy]=lift(), end=i===0||i===n?.4:1, h=j*PI/3, w=4.5;
        return [lerp(257,320,u)+dx,353+dy+3.4*end*sin(h),side*(lerp(1,apart(),u)+w+w*end*cos(h))];
      },true);
    }
    /* what is swallowed */
    const [color,look]=LOOK[kind];
    for(const side of [-1,1]) ball("bolus",()=>bolus&&(side<0||bolus.off>0)?[bolus.x,bolus.y,side*bolus.off,bolus.rx,bolus.ry,bolus.rs]:null,color,true,look);
    for(const side of sides) ball("bolus",()=>{
      const k=pose.residue?.[1]||0, [,dy]=lift();
      return k?[320,300+dy*.2,side*25,2+4*k,2+4*k,2+4*k]:null;
    },color,true);
    ball("bolus",()=>{const [dx,dy]=lift();return pose.lump?[318+dx,300+dy,0,12,9,12]:null},"--lumpc",true);
    base.invalidate();
  }

  let moving=false, selected="", key="", kind="w5", clock=0;
  function setPose(result,frame,t,id){
    const other=LOOK[kind]!==LOOK[id];
    kind=id; S=result;
    pose={velum:0,back:0,push:0,larynx:0,epi:0,ues:0,air:0,asp:0,...frame,t};
    placeBolus();
    const waves=t>0&&t<1?t:0;
    const now=[pose.velum,pose.back,pose.push,pose.larynx,pose.epi,pose.ues,pose.lump,pose.residue?.[1],waves,bolus&&Object.values(bolus)].join();
    if(other){colours();build();model.focusPart(selected)}
    if(now===key) return;
    key=now;
    for(const update of builders) update();
    moving=true;
    base.invalidate();
  }
  // Labels follow the parts they name, without a new layout every frame.
  const spot=new Map();
  function follow(){
    const still=spot.yaw===cam.yaw&&spot.pitch===cam.pitch&&spot.w===node.width&&spot.first===meshes[0];
    Object.assign(spot,{yaw:cam.yaw,pitch:cam.pitch,w:node.width,first:meshes[0]});
    for(const l of model.labels||[]){
      const m=meshes.find(m=>m.ids?m.ids.includes(l.id):m.part===l.id);
      if(!m) continue;
      let x=0,y=0;
      for(let i=0;i<m.n;i++){x+=m.sp[2*i]/m.n;y+=m.sp[2*i+1]/m.n}
      const old=spot.get(l.id);
      if(still && old && !m.ids){l.x+=x-old[0];l.y+=y-old[1]}
      spot.set(l.id,[x,y]);
    }
  }
  const dot={world:new Float32Array(3),cam:new Float32Array(3),screen:new Float32Array(2)};
  function mark(X,Y,s,r,color,alpha,scale){
    dot.world[0]=s; dot.world[1]=270-Y; dot.world[2]=215-X;
    scene.xform(dot.world,dot.cam,dot.screen,1,false);
    ctx.globalAlpha=alpha; ctx.fillStyle=color;
    ctx.beginPath(); ctx.arc(dot.screen[0],dot.screen[1],max(1.8,r*scale),0,2*PI); ctx.fill(); ctx.stroke();
  }
  // The shared cache copies a hidden canvas to the screen, which costs more than
  // the drawing when the shape changes in every frame. So draw a moving throat directly.
  const gold=R3D.rgb("#ebad35");
  const material=(m,i)=>selected&&selected===(m.ids?m.ids[i]:m.part)?gold:m.palette?m.palette[i]:m.col;
  function paintMoving(){
    const px=ctx.getTransform().a, w=node.width/px, h=node.height/px;
    ctx.clearRect(0,0,w,h);
    const scale=scene.begin(w,h,CENTRE);
    for(const m of meshes) scene.xform(m.hp,m.cp,m.sp,m.n,false);
    scene.paint(ctx,scene.faces(material,null,selected,null,ctx),null,null,selected);
    return scale;
  }
  let ink={};
  function colours(){ink={bolus:C(LOOK[kind][0]),air:C("--airc")}}
  function draw(){
    const scale=moving?paintMoving():base.paint();
    moving=false;
    follow();
    ctx.save();
    ctx.lineWidth=.8; ctx.strokeStyle="#fff9";
    // Seen through the closed walls.
    if(!open && bolus) for(const side of bolus.off?[-1,1]:[1]) mark(bolus.x,bolus.y,side*bolus.off,bolus.rx,ink.bolus,.6,scale);
    const [dx,dy]=lift();
    if(pose.asp) for(let i=0;i<5;i++){
      const u=pose.asp-i*.1;
      if(u<=0) continue;
      const [x,y]=along(ASP_PATH,min(u,pose.aspDeep||1));
      if(y<446) mark(x+dx,y+dy,0,3,ink.bolus,.95,scale);
    }
    if(cam.signals && abs(pose.air)>.02) for(let i=0;i<14;i++){
      const u=((i/14+(clock*.35*(pose.air>=0?1:-1))%1)+1)%1, [x,y]=along(AIR_NOSE,u), k=clamp((u-.62)*8);
      if(x>96 && y<446) mark(x+dx*k,y+dy*k,0,2.6,ink.air,clamp(abs(pose.air)*1.2,.15,.9),scale);
    }
    ctx.restore();
  }
  function focusPart(id){
    selected=id; base.focusPart(id);
    for(const e of sFig.querySelectorAll("[data-part]")) e.classList.toggle("chosen",e.dataset.part===id && !e.classList.contains("p-hit"));
  }
  function recolour(){colours();build();model.focusPart(selected)}
  const model={node,cam,low,parts,meshes,draw,focusPart,setPose,recolour,
    pick(x,y){const id=base.pick(x,y);return id==="bolus"?"":id},
    advance(dt){clock+=dt},
    step(dt,real,elapsed){if(elapsed===undefined) model.tick?.(dt)},
    view(name){open=name==="open";build();model.focusPart(selected)},
    get open(){return open}, get faceCount(){return base.faces()}, get pose(){return pose}, get bolus(){return bolus},
    round,throatAt,tubeAt,epiglottis,apex,
    hint:"Choose a structure in either view to explore its role."};
  pose={velum:0,back:0,push:0,larynx:0,epi:0,ues:0,air:0,asp:0,t:-2.6};
  colours();
  build();
  return model;
}
