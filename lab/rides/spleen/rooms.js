const Rooms=Build();
const trip=(()=>{
  const {fixed,place,tube,within}=Rooms,tau=Math.PI*2;
  const copper="#f79b58",yellow="#ffdc49",green="#80ce86",pale="#ffe5c5";
  let pigment=location.hash==="#bilirubin";
  // A cutaway with a side view of the sinus. The lens stays in front of
  // the slit, so the reader sees the whole deformation on both passes.
  const slit=Recording.slit;
  function room(id,wall){
    const blood=id==="oldCell"||id==="carrier";
    const hull=tube([[0,0,3],[0,0,1],[0,0,-1],[0,0,-3],[0,0,-5]],u=>.002+(blood?.93:1.55)*Math.sin(Math.PI*u)**.38,12,12);
    const path=Ride.makePath([2.4,1.4,.4,-.6,-1.6].map(z=>fixed([0,0,z])),place);
    const end=id==="slits"?1:.5,position=t=>1.35+(blood?2.45:.39)*smooth(0,end,t);
    const stops=[{id,t:0,still:id==="slits"?.25:id==="haemSplit"?.43:id==="destination"?.46:.28}];
    if(id==="slits")stops.push({id:"held",t:.5,still:.86});
    const rods=[];
    const rod=(a,b,w,colour)=>rods.push({a,b,w,colour,glow:.93});
    if(id==="slits"){
      // Stave cells bound one open slit. The cords behind them use the
      // oblique paths of the spleen lab's magnified pulp.
      for(const sign of [-1,1]){
        rod([sign*.128,0,0],[sign*1.25,0,0],.106,[113,167,218]);
        for(let i=0;i<5;i++){
          const x=sign*(.09+.22*i);
          rod([x,.07,-.38],[x+.08,.45,-.48],.017,[214,157,165]);
          rod([x+.08,.45,-.48],[x-.03,.96,-.38],.017,[214,157,165]);
        }
      }
      rod([-1,-.38,-.37],[1,-.38,-.37],.47,[85,93,164]);
    }
    function sprites(t){
      const dots=[],z=2.4-position(t);
      const put=(p,size,paint)=>dots.push({p,size,paint,room:id,through:true});
      const ball=(x,y,d,r,c,alpha=1)=>put([x,y,d],r,(ctx,q)=>Molecules.ball(ctx,q.x,q.y,q.r,c,alpha));
      function cell(p,r,sx,sy,alpha,mine=true){
        put(p,r,(ctx,q)=>{
          ctx.save();ctx.translate(q.x,q.y);ctx.scale(sx,sy);ctx.globalAlpha=alpha;
          Cells.paintCell(ctx,{x:0,y:0,r:q.r},Cells.ARTERIAL,.1,.79,mine);
          if(mine){ctx.beginPath();ctx.arc(0,0,q.r*1.06,0,tau);ctx.strokeStyle="#ffe7ad";ctx.lineWidth=1.6;ctx.stroke();}
          ctx.restore();
        });
      }
      if(blood){
        for(let i=0;i<26;i++){
          const a=i*2.4+t,r=.29+.35*mulb(i),d=1.12-.18*i-.7*t;
          if(d>z+.56)continue;
          put([r*Math.cos(a),r*Math.sin(a),d],.113,(ctx,q)=>{
            ctx.globalAlpha=smooth(.08,.33,q.d)*(1-smooth(1.7,3.8,q.d));
            Cells.paintCell(ctx,q,id==="oldCell"?Cells.ARTERIAL:Cells.VENOUS,a,.7);
            ctx.globalAlpha=1;
          });
        }
        if(id==="oldCell")cell([0,0,z],.114,1,1,1);
      }
      if(id==="slits"){
        const s=slit(t);
        for(let j=0;j<5;j++)cell([-.9+j*.42+.35*t,-.35,-.18],.099,1,.74,1,false);
        cell([s.x,s.y,.025],.148,s.sx,s.sy,s.alpha);
      }
      if(id==="eaten"){
        const close=smooth(.04,.44,t);
        ball(0,-.29,-.25,.48,"#9371ae");
        ball(-.11,-.37,.02,.17,"#644084");
        for(let j=0;j<22;j++){
          const a=(j/21-.5)*(3.45+2.7*close);
          ball(.34*Math.sin(a),-.32*Math.cos(a)-.06,.091,.087,"#bf95cf");
        }
        cell([0,.4-.46*close,.055],.15,1,1,1-smooth(.3,.48,t));
      }
      if(id==="haemSplit"){
        const split=smooth(.08,.32,t);
        const tone=(a,b,u)=>"#"+R3D.cmix(R3D.rgb(a),R3D.rgb(b),u).map(x=>Math.round(x).toString(16).padStart(2,"0")).join("");
        const ring=tone(tone("#c86171",green,smooth(.11,.22,t)),yellow,smooth(.32,.4,t));
        for(let j=0;j<12;j++){
          const a=tau*j/12;
          ball(lerp(.24*Math.cos(a),.21+.11*Math.sin(j*1.3),split),lerp(.24*Math.sin(a),.045*(j-5.5),split),.04*Math.sin(a),.066,
            ring);
        }
        ball(-.26*split,0,.06,.098,copper);
      }
      if(id==="destination"){
        // Marrow precursors or liver plates around a bile canaliculus.
        for(let i=0;i<16;i++){
          const a=i*2.4,r=.44+.28*mulb(i),x=r*Math.cos(a),y=r*Math.sin(a);
          ball(x,y,-.15,.175,pigment?"#cf7756":"#b95d88");
          ball(x,y,-.018,.075,pigment?"#85406d":"#76408a");
        }
        if(pigment)for(let j=0;j<11;j++)ball(.28,j*.12-.6,-.15,.082,"#92bb5d");
        else cell([0,0,-.08],.32,1,1,1,false);
      }
      if(id==="carrier"||id==="destination"){
        const arrival=id==="destination"?smooth(.05,.4,t):0;
        const x=pigment?.28*arrival:0,d=blood?z:.12;
        for(let j=0;j<9;j++){
          const a=j*tau/9;
          ball(.112*Math.cos(a)-.37*arrival,.092*Math.sin(a),d-.045,.062,pigment?"#7ebfec":"#bfa4fb",1-arrival);
        }
        ball(x,0,d+.02,.065,pigment?yellow:copper);
        if(pigment&&arrival)for(const sign of [-1,1])ball(x,.093*sign,d+.02,.044,pale,arrival);
      }
      return dots;
    }
    return {start:0,end,stops,position,path,place,lag:.7,up:[0,1,0],rest(){},pose(){},doors:[],portals:[],
      rooms:[{id,meshes:[hull.mesh],colour:()=>wall,objects:[{strands:()=>rods}]}],roomAt:()=>id,
      clearance:(_,p)=>within(hull.axis,p),sprites,drawTraveller(){}};
  }
  const scenes=[room("oldCell",[185,68,84]),room("slits",[163,74,97]),room("eaten",[131,73,109]),
    room("haemSplit",[115,71,112]),room("carrier",[138,65,90]),room("destination",[157,90,90])];
  // Body journey leg times. Each branch starts at the same haem split.
  const start=[0,20,140,1940,9140],times=[20,120,1800,7200];
  const journey=joinScenes(scenes.map((trip,i)=>({trip,real:start[i]||0,lasts:times[i]||1})));
  const spleen=[1.54,.21,.42],liver=[-1.42,.09,.43],hip=[-.42,-1.91,.37];
  const lines=[[[0,1.77,.25],[.38,1.05,.32],[.96,.6,.35],spleen],
    [[1.12,-1.49,.22],[.36,-1.63,.32],hip],[spleen,[.76,.11,.44],[0,-.23,.43],liver]];
  function choose(on){
    pigment=on;Object.assign(STOPS,on?pigmentCards:ironCards);
    const seconds=on?8:25;
    Object.assign(journey.parts[4],{rate:seconds/.5,lasts:seconds});
    Object.assign(journey.parts[5],{real:9140+seconds,rate:on?2400:2,lasts:on?1200:1});
  }
  scenes.forEach((s,i)=>{
    const line=i===0?lines[0]:i===4?lines[1]:null;
    s.map={line,at(t){
      const route=i===4?lines[pigment?2:1]:line;
      if(!route)return i===5?(pigment?liver:hip):spleen;
      const u=clamp(t/s.end)*(route.length-1),k=Math.min(route.length-2,Math.floor(u));
      return route[k].map((x,j)=>lerp(x,route[k+1][j],u-k));
    }};
  });
  const phase=t=>t<.5?"Old cell":t<1?"Flexible":t<1.5?"Stiff cell":t<2?"Uptake":t<2.5?"Haem":pigment?t<3.25?"Bilirubin":"Conjugated":"Iron";
  function select(on){choose(on);scenes[4].map.line=lines[on?2:1];}
  select(pigment);
  return Object.assign(journey,{select,lines,phase,isPigment:()=>pigment,
    links:()=>pigment?[]:[[spleen,lines[1][0]]],
    gauge:t=>({label:t<.5?"Artery":t<2.5?"Spleen":t<3?"Plasma":pigment?"Liver":"Marrow",text:phase(t),share:t/3.5,colour:t<2?"#ed7984":pigment?yellow:copper}),
    state:t=>t<.5?"Splenic artery":t<2.5?"Magnified red pulp":pigment?"Splenic vein → portal vein → liver":"Dotted path skips liver, heart and lungs",
    timeText(t,speed){
      const sec=journey.clock(t),rate=journey.parts[journey.sceneAt(t)].rate*speed/30;
      return (sec<60?Math.floor(sec)+" s":Math.floor(sec/60)+" min")+" · "+(rate>=1?rate.toFixed(2)+" times faster":"slowed "+(1/rate).toFixed(2)+" times");
    }});
})();
