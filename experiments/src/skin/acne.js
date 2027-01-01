(()=>{
  const get=id=>document.getElementById("p"+id);
  const node=get("Cut"),canvas=R3D.makeCanvas(node),ctx=canvas.ctx;
  const cam={yaw:-19,pitch:19,spin:false},scene=R3D.scene(cam,p=>p,1e8);
  const centre={c:[0,-.22,-.6],r:1.88};
  const small=innerWidth<640,steps=small?20:36;
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  const state={kind:"open",oil:1,phase:.15};
  let squeeze=0;
  const options={
    clear:["Clear follicle","Oil travels past the hair and spreads over the skin. A visible opening is normal.",9,"#a36649","#c58861","#e2a883"],
    closed:["Whitehead","The pore is plugged, and skin covers the plug. It forms a small pale or skin-coloured bump. Its other name is a closed comedone.",38,"none","#fff0d6","#edb08b"],
    open:["Blackhead","The pore is plugged, and the top of the plug meets the air. Pigment and contact with air darken the tip. It is not dirt. Its other name is an open comedone.",27,"#4e3028","#c48b66","#dc9c7d"],
    inflamed:["Inflamed spot","Swelling around the follicle raises the surface. Its colour may look red, violet or darker than nearby skin.",60,"none","#ef9782","#d65348"]
  };
  const labels={
    gland:"The gold pouches on the right make oil, called sebum. Follow the gold droplets along the short duct into the side of the hair follicle.",
    hair:"The dark shaft grows from the bulb at the base. The hair and the oil gland share one opening in the skin.",
    pore:"This pore is the opening of a hair follicle. Compare the surface above a covered plug with the exposed tip of a blackhead.",
    plug:"Shed cells and oil can collect in the upper follicle. A plug restricts the route by which sebum reaches the surface."
  };
  let part="gland",visible=false,dirty=true,playing=!motion.matches;
  const {sin,cos,PI}=Math;
  const colours=["#eab18a","#e9ac82","#ecaf87","#f0b78b","#efb489","#eaae85","#efbd90",
    "#f2c6a5","#bc7253","#e6a18b","#d68a74","#e9b361","#c58e49"];
  const rings=colours.length+1,faces=[];
  for(let j=0;j<rings-1;j++) for(let i=0;i<steps;i++){
    const a=j*(steps+1)+i;
    faces.push([a,a+steps+1,a+steps+2,a+1]);
  }
  const tissue=scene.mesh("section","follicle",rings*(steps+1),faces);
  const plane=scene.mesh("cut","section",3,[]);
  plane.hp.set([-1.5,1,0,1.5,1,0,-1.5,-1.4,0]);
  // The flat skin round the opening, for its creases.
  const flat=scene.mesh("cut","top",6,[]);
  flat.hp.set([-1.5,.79,-1.5,1.5,.79,-1.5,-1.5,.79,0,-1.5,-1.4,0,1.5,-1.4,0,-1.5,-1.4,-1.5]);
  const surface=scene.mesh("hair","shaft",3,[]);
  surface.hp.set([0,.79,0,-.08,1.11,0,-.24,1.33,0]);
  const sheet=document.createElement("canvas");
  sheet.width=900;sheet.height=810;
  const pen=sheet.getContext("2d");
  pen.scale(1.5,1.5);pen.translate(0,60);
  const profile=[];
  // The surface swells or sinks towards the chosen example.
  let relief=null;
  const swell=[[45,45,43,42,42,42,42],[28,28,30,34,41,42,42],[-33,-31,-25,-7,24,40,42],[0,2,9,24,40,42,42]];
  const aim=()=>swell[["clear","open","inflamed","closed"].indexOf(state.kind)];
  function shape(){
    const open=state.kind==="open",clear=state.kind==="clear",red=state.kind==="inflamed";
    if(!relief||motion.matches) relief=aim().slice();
    const heights=relief;
    const radii=[0,12,32,55,90,140,300];
    profile.length=0;
    for(let i=0;i<7;i++) profile.push([radii[i],heights[i]]);
    profile.push([300,55],[300,80],[300,90],[300,399],[300,414],[300,480],[0,480]);
    // The top and the cut wall follow the same radial profile.
    for(let j=0;j<rings;j++){
      const [radius,h]=profile[j];
      for(let i=0;i<=steps;i++){
        const a=i/steps*PI;
        tissue.hp.set([radius*cos(a)/200,1-h/200,-radius*sin(a)/200],3*(j*(steps+1)+i));
      }
    }
    const coloursHere=colours.slice();
    if(open){coloursHere[0]="#51312a";coloursHere[1]="#674133"}
    if(clear) coloursHere[0]="#7a4335";
    if(red) coloursHere.splice(0,6,"#ef9481","#e78976","#da6b60","#cb5649","#df8070","#edaa84");
    if(state.kind==="closed") coloursHere.splice(0,3,"#ffe6c3","#fbd7ad","#f7c596");
    for(let i=0;i<faces.length;i++){
      const j=Math.floor(i/steps),a=PI*((i%steps)+.5)/steps;
      const gain=j<6?1-.06*cos(a):.87-.13*cos(a);
      tissue.drawItems[i].colour=R3D.rgbs(R3D.rgb(coloursHere[j]),gain);
    }
    section(clear,open,red);
  }
  function line(path,colour,width){
    pen.lineWidth=width;pen.strokeStyle=colour;pen.stroke(new Path2D(path));
  }
  function oval(x,y,rx,ry,c){
    pen.fillStyle=c;pen.beginPath();pen.ellipse(x,y,rx,ry,0,0,2*PI);pen.fill();
  }
  // What lies inside, in three dimensions. Positions are those of the painted section.
  const inside=(id,list)=>{
    const m=scene.mesh("inside",id,list.length,[]);
    list.forEach(([x,y,z],i)=>m.hp.set([(x-300)/200,1-y/200,z],3*i));
    return m;
  };
  const lobes=[[443,177,-.06,44],[496,200,.02,39],[494,255,-.1,42],[432,257,.05,45],[455,218,.17,46]];
  const gland=inside("gland",lobes),duct=inside("duct",[[451,228,-.05],[410,214,-.05],[365,206,-.05],[295,203,-.05]]);
  const canal=inside("follicle",Array.from({length:13},(_,i)=>{
    const t=i/12,u=1-t;
    return [u*u*u*300+3*u*u*t*301+3*u*t*t*284+t*t*t*236,u*u*u*42+3*u*u*t*181+3*u*t*t*300+t*t*t*361,-.05];
  }));
  function sebum(scale){
    // The skin above and the fat below hide what sticks out past the edges of the cut.
    const f=flat.sp,ex=f[8]-f[6],ey=f[9]-f[7];
    ctx.save();
    if(cos(cam.yaw*PI/180)>1e-6){
      ctx.beginPath();ctx.moveTo(f[4]-ex,f[5]-ey);ctx.lineTo(f[4]+2*ex,f[5]+2*ey);
      ctx.lineTo(f[6]+2*ex,f[7]+2*ey);ctx.lineTo(f[6]-ex,f[7]-ey);ctx.clip();
    }
    const size=scale/200*(1+.13*sin(PI*Math.max(0,squeeze)));
    for(const i of lobes.map((_,i)=>i).sort((a,b)=>gland.cp[3*a+2]-gland.cp[3*b+2]))
      skinLook.ball(ctx,gland.sp[2*i],gland.sp[2*i+1],lobes[i][3]*size,"#fff3b0","#f0b938","#bb7421");
    ctx.restore();
  }
  // Seen through the clear dermis from the side or the back.
  function depths(scale){
    const line=m=>{const p=new Path2D();for(let i=0;i<m.n;i++) p.lineTo(m.sp[2*i],m.sp[2*i+1]);return p};
    const u=scale/200,c=canal.sp,clear=state.kind==="clear",red=state.kind==="inflamed";
    const follicle=()=>{
      if(red){
        const g=ctx.createRadialGradient(c[4],c[5],20*u,c[4],c[5],165*u);
        g.addColorStop(0,"#b0283acc");g.addColorStop(1,"#b0283a00");
        ctx.fillStyle=g;ctx.fillRect(c[4]-170*u,c[5]-170*u,340*u,340*u);
      }
      ctx.lineCap="butt";
      skinLook.tube(ctx,line(canal),62*u,"#ac5d48","#f0b795","#fff0df");
      if(!clear){
        const y=c[3]*.6+c[5]*.4,x=c[2]*.6+c[4]*.4,wide=(red?84:66)*u;
        const g=ctx.createRadialGradient(x-wide*.35,y-wide*.6,0,x,y,wide*1.5);
        g.addColorStop(0,"#ffe9c4");g.addColorStop(.6,"#eeb283");g.addColorStop(1,"#a8563f");
        ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(x,y,wide,(42+58*cos(cam.pitch*PI/180))*u,0,0,7);ctx.fill();
      }
      skinLook.ball(ctx,c[24],c[25],42*u,"#ffd9bd","#d98a6a","#8f4433");
    };
    const oil=()=>{skinLook.tube(ctx,line(duct),34*u,"#ac6143","#f3c069","#fff1c4");sebum(scale)};
    ctx.lineJoin="round";
    if(gland.cp[2]<canal.cp[20]){oil();follicle()}else{follicle();oil()}
  }
  // The round outer wall: cells above, a clear dermis and fat below.
  const wrap=document.createElement("canvas");wrap.width=936;wrap.height=438;
  {
    const p=wrap.getContext("2d");
    p.fillStyle="#f0a48f5c";p.fillRect(0,0,936,360);
    for(let y=70;y<350;y+=23) for(const [c,t] of [["#c5685860",7],["#ffd9c680",2]]){
      p.strokeStyle=c;p.lineWidth=t;p.beginPath();
      for(let x=0;x<=936;x+=8) p.lineTo(x,y+7*sin(x/39+y));
      p.stroke();
    }
    p.fillStyle="#f5c69c";p.beginPath();p.moveTo(0,0);p.lineTo(936,0);
    for(let x=936;x>=0;x-=4) p.lineTo(x,43+8*sin(x/8));
    p.fill();p.strokeStyle="#b96751";p.lineWidth=5;p.stroke();
    p.fillStyle="#ffdda9";p.fillRect(0,0,936,10);
    for(let r=0;r<2;r++) for(let x=r*12;x<936;x+=24) skinLook.nucleus(p,x,18+13*r,6.5,3.4);
    skinLook.fat(p,936,362,80,40);
  }
  const under=document.createElement("canvas");under.width=600;under.height=300;
  skinLook.fat(under.getContext("2d"),600,0,300,44);
  function half(o,x,y,image,shade){
    const s=flat.sp;
    ctx.save();
    ctx.transform((s[2*x]-s[2*o])/600,(s[2*x+1]-s[2*o+1])/600,(s[2*y]-s[2*o])/300,(s[2*y+1]-s[2*o+1])/300,s[2*o],s[2*o+1]);
    ctx.beginPath();ctx.arc(300,0,299,0,PI);ctx.clip();
    ctx.drawImage(image,0,0);ctx.fillStyle=shade;ctx.fillRect(0,0,600,300);ctx.restore();
  }
  function section(clear,open,red){
    pen.clearRect(0,-60,600,540);
    pen.save();pen.lineCap="round";
    pen.beginPath();pen.moveTo(0,480);
    for(let j=6;j>=0;j--) pen.lineTo(300-profile[j][0],profile[j][1]);
    for(let j=1;j<=6;j++) pen.lineTo(300+profile[j][0],profile[j][1]);
    pen.lineTo(600,480);pen.closePath();pen.clip();
    const skin=pen.createLinearGradient(0,0,0,460);
    skin.addColorStop(0,"#ffdfb6");skin.addColorStop(.24,"#f6b399");skin.addColorStop(1,"#d7806c");
    pen.fillStyle=skin;pen.fillRect(0,-40,600,540);
    for(let i=0;i<17;i++){
      const y=114+i*18;
      const wave="M0 "+y+"q70 "+(33*sin(i))+" 145 0t145 0t145 0t165 0";
      line(wave,"#c96f60",9);line(wave,i%2?"#f3ab95":"#e89683",6);line(wave,"#ffd9c4",1.6);
    }
    const boundary=new Path2D("M0 85 "+Array.from({length:12},(_,i)=>"q12 -23 25 0t25 0").join(" "));
    boundary.lineTo(600,-40);boundary.lineTo(0,-40);boundary.closePath();
    pen.fillStyle="#f5c69c";pen.fill(boundary);pen.strokeStyle="#b96751";pen.lineWidth=6;pen.stroke(boundary);
    // Living cells of the epidermis, flatter towards the surface.
    for(let r=0;r<3;r++) for(let x=r%2?0:12;x<600;x+=24){
      const d=Math.abs(x-300);
      if(d>66) skinLook.nucleus(pen,x,(d<140?profile[4][1]:42)+17+13*r-(r===2?3*cos(x/8):0),6.5,2.6+r*.9);
    }
    pen.strokeStyle="#ffdda9";pen.lineWidth=11;pen.beginPath();
    for(let j=6;j>=0;j--) pen.lineTo(300-profile[j][0],5+profile[j][1]);
    for(let j=1;j<=6;j++) pen.lineTo(300+profile[j][0],5+profile[j][1]);
    pen.stroke();
    if(red){
      const halo=pen.createRadialGradient(300,106,38,300,106,176);
      halo.addColorStop(0,"#af2939");halo.addColorStop(1,"rgba(189,44,55,0)");
      pen.fillStyle=halo;pen.fillRect(105,-40,390,350);
    }
    skinLook.depth(pen,600,480);skinLook.fat(pen,600,408,80,40);
    // A continuous follicular wall, widening around retained material.
    const follicle="M300 37 C301 181 284 300 236 361";
    line(follicle,"#ac5d48",67);line(follicle,"#f7cca4",56);
    oval(233,364,42,40,"#b35b46");oval(233,364,34,33,"#f1ae88");
    if(!clear){
      oval(300,108,red?87:67,106,"#ac5849");
      oval(300,108,red?77:58,97,"#f7c49c");
    }
    const channel="M451 228 Q387 203 295 203";
    line(channel,"#ac6143",38);line(channel,"#f8cb78",25);
    const shaft="M231 367 Q283 301 290 215 L300 "+(clear?42:145);
    line(shaft,"#552d21",15);line(shaft,"#92603e",4);oval(231,367,16,19,"#54291c");
    if(!clear){
      const tip=relief[0]+(open?0:red?23:14);
      const plug=new Path2D("M268 "+tip+" Q300 "+(tip-4)+" 332 "+tip+
        " C331 47 398 138 308 187 Q297 195 284 181 C211 126 271 55 268 "+tip);
      pen.fillStyle="#d79841";pen.fill(plug);pen.save();pen.clip(plug);
      for(let i=0;i<16;i++){
        const y=tip+i*13;
        line("M248 "+y+"q25 12 50 0t55 0",i%2?"#ffdf98":"#eab563",9);
      }
      if(open){pen.fillStyle="#55362a";pen.fillRect(255,24,90,23)}
      pen.restore();
    }
    if(part==="gland") line("M523 154 Q582 215 525 290","#8f5522",3);
    if(part==="pore") line("M244 25Q300 74 355 25","#793f2c",4);
    if(part==="hair") line("M201 353Q192 410 257 409","#88402f",4);
    if(part==="plug"&&!clear) line("M225 81Q213 156 272 197","#8e4430",4);
    pen.restore();
  }
  function creases(){
    const s=flat.sp;
    ctx.save();
    ctx.transform((s[2]-s[0])/600,(s[3]-s[1])/600,(s[4]-s[0])/300,(s[5]-s[1])/300,s[0],s[1]);
    ctx.beginPath();ctx.arc(300,300,299,PI,2*PI);ctx.arc(300,300,86,2*PI,PI,true);ctx.clip();
    skinLook.skin(ctx,600,300);ctx.restore();
  }
  function cut(){
    const s=plane.sp;
    ctx.save();ctx.transform((s[2]-s[0])/600,(s[3]-s[1])/600,(s[4]-s[0])/480,(s[5]-s[1])/480,s[0],s[1]);
    ctx.drawImage(sheet,0,-60,600,540);
    if(state.kind==="inflamed") for(let i=0;i<14;i++){
      // Immune cells gather round the follicle.
      const a=2.4*i+.5*sin(2*PI*state.phase+i),r=84+13*(i%3);
      const x=300+r*cos(a),y=128+.95*r*sin(a);
      if(y>175&&x>290||y<70&&Math.abs(x-300)<62) continue;
      ctx.beginPath();ctx.arc(x,y,11,0,7);ctx.fillStyle="#fff4f4";ctx.fill();
      ctx.lineWidth=1.5;ctx.strokeStyle="#a98bc0";ctx.stroke();
      ctx.fillStyle="#7d55a0";
      for(const [u,v] of [[-4,-2],[3,-4],[1,4]]){ctx.beginPath();ctx.arc(x+u,y+v,3.9,0,7);ctx.fill()}
    }
    const n=[3,6,9][state.oil]+(squeeze>0?6:0),length=state.kind==="clear"?300:154;
    for(let i=0;i<n;i++){
      const d=((state.phase+i/n)%1)*length;
      const t=Math.min(1,d/142);
      const x=447-144*t+(d>142?(d-142)*.036:0),y=203+22*(1-t)**2-Math.max(0,d-142);
      ctx.beginPath();ctx.arc(x,y,7,0,7);ctx.fillStyle="#a65c05";ctx.fill();
      ctx.beginPath();ctx.arc(x-1,y-1,5,0,7);ctx.fillStyle="#ffdd4b";ctx.fill();
    }
    if(state.kind==="clear"){
      // Oil that got out spreads as a thin film.
      const film=34+26*state.oil+70*sin(PI*Math.max(0,squeeze));
      ctx.beginPath();ctx.ellipse(300,42,film,5,0,PI,2*PI);ctx.fillStyle="#ffd75ccc";ctx.fill();
    }
    ctx.restore();
  }
  // Where a point of the painted section lands on the canvas.
  const spot=(x,y,reach,name,press)=>{
    const s=plane.sp,u=x/600,v=y/480;
    return [s[0]+(s[2]-s[0])*u+(s[4]-s[0])*v,s[1]+(s[3]-s[1])*u+(s[5]-s[1])*v,reach*Math.hypot(s[4]-s[0],s[5]-s[1])/480,name,press];
  };
  const press=key=>()=>document.querySelector("[data-pdetail="+key+"]").click();
  function spots(){
    if(Math.abs(cam.pitch)>65) return [];
    if(cos(cam.yaw*PI/180)<.25){
      const u=canvas.h/480;
      if(cos(cam.yaw*PI/180)>1e-6) return [];
      return [[gland.sp[8],gland.sp[9],75*u,"Oil gland",()=>{press("gland")();squeeze=motion.matches?0:1}],
        [canal.sp[14],canal.sp[15],34*u,"Hair follicle",press("hair")],[canal.sp[24],canal.sp[25],40*u,"Hair root",press("hair")]];
    }
    const list=[spot(468,220,95,"Oil gland",()=>{press("gland")();squeeze=motion.matches?0:1}),spot(252,325,62,"Hair",press("hair")),
      spot(300,state.kind==="clear"?70:20,42,"Pore",press("pore")),spot(110,440,50,"Fat"),spot(300,440,50,"Fat"),spot(490,440,50,"Fat"),
      spot(90,250,85,"Collagen in the dermis"),spot(70,58,45,"Epidermis"),spot(530,58,45,"Epidermis")];
    if(state.kind!=="clear") list.push(spot(300,115,62,"Plug",press("plug")));
    if(state.kind==="inflamed") list.push(spot(400,115,40,"Immune cells"),spot(200,115,40,"Immune cells"));
    return list;
  }
  const sorted=tissue.drawItems.slice();
  const byZ=(a,b)=>a.z-b.z;
  function draw(){
    skinLook.fit(centre,canvas.w,canvas.h,cam,1.5,1.24,.9);
    const scale=scene.begin(canvas.w,canvas.h,centre);
    for(const m of scene.meshes) scene.xform(m.hp,m.cp,m.sp,m.n,false);
    ctx.clearRect(0,0,canvas.w,canvas.h);
    if(cam.pitch>0) skinLook.ground(ctx,flat.sp,3,4,5);
    const s=tissue.sp,p=tissue.cp;
    for(const item of sorted){
      const [a,b,c,d]=item.f;
      item.z=p[3*a+2]+p[3*b+2]+p[3*c+2]+p[3*d+2];
    }
    sorted.sort(byZ);
    ctx.lineJoin="round";ctx.lineWidth=.85;
    const front=cos(cam.yaw*PI/180)>1e-6;
    // Pass 0 fills the far side of the dermis, then come the parts inside, then the near side.
    const wall=[],body=new Path2D();
    for(const item of sorted){
      const j=Math.floor(item.f[0]/(steps+1)),[a,b,c,d]=item.f;
      if(j<6||j>11) continue;
      if((s[2*b]-s[2*a])*(s[2*d+1]-s[2*a+1])-(s[2*b+1]-s[2*a+1])*(s[2*d]-s[2*a])>0) continue;
      if(j===9) wall.push(a%(steps+1));
      ctx.fillStyle=ctx.strokeStyle="#eba792";ctx.beginPath();
      for(const i of item.f) ctx.lineTo(s[2*i],s[2*i+1]);
      ctx.closePath();ctx.fill();ctx.stroke();
      item.f.forEach((i,k)=>body[k?"lineTo":"moveTo"](s[2*i],s[2*i+1]));body.closePath();
    }
    if(!front){ctx.save();ctx.clip(body);depths(scale);ctx.restore()}
    for(const i of wall){
      const a=2*(6*(steps+1)+i),b=a+2,d=a+12*(steps+1),w=936/steps;
      ctx.save();ctx.transform((s[b]-s[a])/w,(s[b+1]-s[a+1])/w,(s[d]-s[a])/438,(s[d+1]-s[a+1])/438,s[a],s[a+1]);
      ctx.drawImage(wrap,i*w,0,w,438,0,0,w+.6,438);
      ctx.fillStyle="rgba(82,34,28,"+(.2+.16*cos(PI*(i+.5)/steps))+")";ctx.fillRect(0,0,w+.3,438);ctx.restore();
    }
    for(const item of sorted){
      const ring=Math.floor(item.f[0]/(steps+1));
      if(ring>5&&ring<12) continue;
      const [a,b,c,d]=item.f;
      if((s[2*b]-s[2*a])*(s[2*d+1]-s[2*a+1])-(s[2*b+1]-s[2*a+1])*(s[2*d]-s[2*a])>0) continue;
      ctx.fillStyle=ctx.strokeStyle=item.colour;
      ctx.beginPath();for(const i of item.f) ctx.lineTo(s[2*i],s[2*i+1]);
      ctx.closePath();ctx.fill();ctx.stroke();
    }
    if(cam.pitch>0) creases();
    if(cam.pitch<0) half(3,4,5,under,"#5b141430");
    if(front){cut();sebum(scale)}
    if(state.kind==="clear" && (cam.pitch>=0||cos(cam.yaw*PI/180)>0)){
      const a=surface.sp;
      ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.quadraticCurveTo(a[2],a[3],a[4],a[5]);
      ctx.lineWidth=.061*scale;ctx.strokeStyle="#583524";ctx.stroke();
    }
    dirty=false;
  }
  function focusPart(key){
    part=key;
    get("Detail").textContent=key==="plug"&&state.kind==="clear"?"The passage is clear. Select a whitehead or blackhead to reveal retained cells and oil.":labels[key];
    for(const b of document.querySelectorAll("[data-pdetail]")) b.setAttribute("aria-pressed",b.dataset.pdetail===key);
    shape();dirty=true;
  }
  function update(){
    const k=state.kind,[title,text,r,fill,top,mid]=options[k];
    for(const b of document.querySelectorAll("[data-pore]")) b.setAttribute("aria-pressed",b.dataset.pore===k);
    get("Title").textContent=title;get("Text").textContent=text;
    get("MirrorName").textContent=title+" seen from above";
    get("Centre").setAttribute("r",k==="open"?16:6);
    get("Centre").setAttribute("fill",fill);
    get("Bump").setAttribute("r",r);
    get("Top").setAttribute("stop-color",top);get("Mid").setAttribute("stop-color",mid);
    get("Red").setAttribute("opacity",k==="inflamed"?1:0);
    get("Hair").setAttribute("opacity",k==="clear"?1:0);
    get("Glint").setAttribute("opacity",k==="open"?0:.15+.21*state.oil);
    const level=["Lower","Typical","Higher"][state.oil];
    get("Amount").textContent=level;get("Oil").setAttribute("aria-valuetext",level);
    get("Flow").textContent=level+" oil output. "+(k==="clear"?"Gold droplets can reach the surface beside the hair.":"The plug restricts flow near the opening. The droplets stop beneath it.");
    focusPart(part);
  }
  for(let i=0;i<52;i++){
    const dot=document.createElementNS("http://www.w3.org/2000/svg","circle"),a=i*2.4,r=43+67*((i*23)%53)/53;
    dot.setAttribute("cx",110+cos(a)*r);dot.setAttribute("cy",110+sin(a)*r);
    dot.setAttribute("r",1+i%3*.55);dot.setAttribute("fill","#a9664a");dot.setAttribute("opacity",".45");get("Dots").append(dot);
  }
  for(const b of document.querySelectorAll("[data-pore]")) b.onclick=()=>{state.kind=b.dataset.pore;update()};
  for(const b of document.querySelectorAll("[data-pdetail]")) b.onclick=()=>focusPart(b.dataset.pdetail);
  get("Oil").oninput=()=>{state.oil=+get("Oil").value;update()};
  function spin(on){cam.spin=on;get("Spin").setAttribute("aria-pressed",on)}
  function play(on){playing=on;get("Play").textContent=on?"Pause":"Play"}
  function respect(){get("Spin").disabled=motion.matches;if(motion.matches) spin(false);play(!motion.matches)}
  motion.addEventListener("change",respect);
  get("Spin").onclick=()=>spin(!cam.spin);
  get("Play").onclick=()=>{if(playing) spin(false);play(!playing)};
  function view(y,p){spin(false);cam.yaw=y;cam.pitch=p;dirty=true}
  function turn(dx,dy){view(cam.yaw+dx,Math.max(-85,Math.min(85,cam.pitch+dy)))}
  for(const b of document.querySelectorAll("[data-pview]")) b.onclick=()=>{
    const v=b.dataset.pview;view(Number(v)||0,v==="above"?75:v==="below"?-75:0);
  };
  const touch=skinTouch(node,spots);
  R3D.turnable(node,{turn:(dx,dy)=>{touch.hide();turn(dx,dy)},start:()=>spin(false),tap:touch.tap,hover:touch.hover});
  node.onkeydown=e=>{
    if(!/^Arrow/.test(e.key)) return;
    e.preventDefault();turn(e.key==="ArrowLeft"?-8:e.key==="ArrowRight"?8:0,e.key==="ArrowUp"?-8:e.key==="ArrowDown"?8:0);
  };
  function reset(){
    view(-19,19);respect();state.phase=.15;state.kind="open";state.oil=1;part="gland";get("Oil").value=1;update();
  }
  get("Reset").onclick=reset;
  new IntersectionObserver(l=>{visible=l.at(-1).isIntersecting;dirty=true}).observe(node);
  new ResizeObserver(()=>{dirty=true}).observe(node);
  function step(dt,real){
    if(cam.spin){cam.yaw+=real*18;dirty=true}
    if(playing){state.phase=(state.phase+dt*(.18+.09*state.oil))%1;dirty=true}
    if(squeeze>0){squeeze-=dt/1.6;dirty=true}
    const to=aim();
    if(relief.some((v,i)=>v!==to[i])){
      const near=relief.every((v,i)=>Math.abs(v-to[i])<.4);
      relief=relief.map((v,i)=>near?to[i]:v+(to[i]-v)*Math.min(1,dt*7));
      shape();dirty=true;
    }
  }
  let last=0;
  function frame(now){
    requestAnimationFrame(frame);
    const dt=Math.min(.1,(now-last)/1000);
    if(!dirty && dt<.032) return;
    last=now;
    if(!visible||document.hidden) return;
    step(dt,dt);if(dirty) draw();
  }
  // Keep the stimulus control and linked appearance within reach on phones.
  const compact=matchMedia("(max-width: 930px)");
  const surfaceView=document.querySelector("#acneLab .pSurface");
  const controls=document.querySelector("#acneLab .pControls");
  const playback=get("Play").parentNode;
  const second=surfaceView.parentNode;
  function arrange(){
    if(compact.matches){
      node.before(surfaceView);
      node.after(controls,playback);
    }else get("Flow").before(surfaceView,controls,playback);
    second.querySelector("h2").textContent=compact.matches?"Where does the oil go?":"At the surface";
  }
  compact.addEventListener("change",arrange);arrange();
  reset();requestAnimationFrame(frame);
  window.acneModel={node,cam,step,draw,focusPart,state,tissue};
})();
