// A cutaway in a skeletal muscle fibre. The lens travels down Z, following
// one illustrative ion between the store and the right half of a sarcomere.
const trip=(()=>{
  const {tube,fixed,place,within}=Build();
  const fibre=tube([[0,0,4],[0,0,2],[0,0,0],[0,0,-2]],u=>.001+1.9*Math.sin(Math.PI*u)**.45,10,12);
  const path=Ride.makePath([3,2,1,0,-1].map(z=>fixed([0,0,z])),place);
  const position=t=>1.15+1.2*smooth(0,1.25,t)+.13*smooth(1.25,1.8,t);
  const stamps=[0,.58,.96,1.26,1.51,1.9,2.2,2.47];
  const stops=Object.keys(STOPS).map((id,i)=>({id,t:stamps[i],still:stamps[i]}));
  // Spread a discrete power stroke over a short exposure, including the bound ion.
  const slide=t=>2.1*((Recording.at(t-.012).length+Recording.at(t).length+Recording.at(t+.012).length)/3-2.85);
  const ion=t=>{
    const out=smooth(.4,.94,t),back=smooth(1.58,2.1,t);
    return [lerp(lerp(-.36,slide(t),smooth(.67,.94,t)),.42,smooth(1.58,1.86,t)),.72-.71*(out-back),.11+.08*Math.sin(Math.PI*(out-back))];
  };
  const aim=t=>{
    const [,y]=ion(t),follow=smooth(.25,.95,t);
    return [(-.36+.36*smooth(.64,.94,t)-.1*smooth(1.28,1.57,t)+.52*smooth(1.58,1.93,t))*.76*follow,y*.78*follow-.17*smooth(.97,1.28,t)+.17*smooth(1.55,1.84,t),0];
  };
  // Pre-shaded spheres for protein subunits, depth sorted by the ride camera.
  const cache=new Map();
  function paint(ctx,{x,y,r}){
    let tile=cache.get(this.tint);
    if(!tile){
      tile=document.createElement("canvas");tile.width=tile.height=96;
      const pen=tile.getContext("2d"),g=pen.createRadialGradient(32,26,2,48,48,48);
      g.addColorStop(0,"#fff4ee");g.addColorStop(.38,this.tint);g.addColorStop(.88,this.tint);g.addColorStop(1,"#36203e");
      pen.fillStyle=g;pen.beginPath();pen.arc(48,48,48,0,7);pen.fill();
      pen.globalCompositeOperation="source-atop";
      const shadow=pen.createLinearGradient(36,12,56,94);
      shadow.addColorStop(0,"#220f3600");shadow.addColorStop(1,"#200a38b0");
      pen.fillStyle=shadow;pen.fillRect(0,0,96,96);cache.set(this.tint,tile);
    }
    ctx.drawImage(tile,x-r,y-r,2*r,2*r);
    if(this.focus){
      ctx.beginPath();ctx.arc(x,y,r*1.45,0,7);ctx.lineWidth=2;ctx.strokeStyle="#fff";ctx.stroke();
    }
  }
  let rods=[];
  function sprites(t){
    const dots=[],s=Recording.at(t),dx=slide(t),open=smooth(.32,.54,t)-smooth(.69,.97,t);
    rods=[];
    const bead=(x,y,z,size,tint,focus=false)=>dots.push({p:[x,y,z],room:"cell",size,tint,focus,paint,through:true});
    const rod=(a,b,w,colour)=>rods.push({a,b,w,colour,glow:.95});
    // Lumen above the release channel and pump. Leave both pores clear.
    for(let i=-16;i<=16;i++){
      const x=i*.085;
      bead(x,.92,-.05,.082,"#538bb5");
      if(Math.abs(x+.36)>.13&&Math.abs(x-.42)>.13)bead(x,.48,-.05,.077,"#5789b2");
    }
    for(const side of [-1,1])for(let i=0;i<3;i++){
      bead(-.36+side*(.064+.065*open),.4+i*.084,.05,.077,"#ba86f6");
      bead(.42+side*.109,.4+i*.084,.05,.08,"#49cf9a");
    }
    rod([-.58,1.33,-.08],[-.58,.65,-.08],.16,[183,98,106]);
    if(t<.54)bead(-.58,1.3-.67*smooth(0,.35,t),.02,.079,"#ffdf55");
    for(let j=0;j<28;j++){
      const a=smooth(j/28,j/28+.18,s.ca/1.6);
      bead(lerp(2*mulb(j+32)-1,1.8*mulb(j+59)-.9,a),lerp(.62+.19*mulb(j+98),.04+.26*mulb(j+124),a),-.09-.3*mulb(j+70),.022,"#61ffea");
    }
    // Actin double helix, regulatory strand and troponin.
    for(let i=-17;i<=22;i++){
      const x=i*.055+dx, a=i*.47;
      for(const side of [-1,1])bead(x,-.117+side*.045*Math.sin(a),side*.045*Math.cos(a),.053,"#fc8675");
      bead(x,-.17+.115*s.th+.017*Math.sin(a),.083,.031,"#ffc552");
    }
    for(let i=-2;i<=3;i++)bead(i*.33+dx,-.054,.08,.063,s.th>.2?"#61ffea":"#edba57");
    rod([-1.25,-.53,0],[1.25,-.53,0],.145,[132,106,210]);
    for(let j=0;j<8;j++){
      const x=([0,1,2,4,5,6,3,7][j]-3.5)*.255,st=s.heads[j],attached=st!=="D",pulled=st==="A2"||st==="R";
      const p=[x+(pulled?-.093:attached?0:.048),attached?-.231:-.35,.04];
      rod([x,-.5,0],p,.043,[184,138,246]);
      bead(...p,.068,"#b991ff");
      if(st==="D")bead(p[0]+.052,p[1],.095,.021,"#fff09c");
    }
    bead(...ion(t),.042,"#43fff1",true);
    return dots;
  }
  const line=[[-.36,.72,.11],[-.36,.48,.11],[0,.01,.11],[-.15,.01,.11],[.42,.48,.11],[.42,.72,.11]];
  return {start:0,end:2.7,stops,position,lag:.65,aim,path,place,up:[0,1,0],doors:[],portals:[],
    rooms:[{id:"cell",colour:()=>[135,70,92],meshes:[fibre.mesh],objects:[{strands:()=>rods}]}],
    clearance:(_,p)=>within(fibre.axis,p),roomAt:()=>"cell",rest(){},pose(){},drawTraveller(){},sprites,
    map:{line,at:ion},clock:t=>Recording.clock(t)/1000,
    timeText(t,speed){
      const slope=(Recording.clock(t+.0001)-Recording.clock(t-.0001))/.0002;
      return (t<.35?"Impulse arrives":Recording.clock(t).toFixed(1)+" ms")+" · "+Recording.at(t).length.toFixed(2)+" µm · slowed "+Math.round(30000/(speed*slope))+" times";
    },
    gauge:t=>({label:"Free Ca²⁺",text:Recording.at(t).ca.toFixed(2)+" µM",share:Recording.at(t).ca/2,colour:"#29b8ad"})};
})();
