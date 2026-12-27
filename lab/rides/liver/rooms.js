const Rooms=Build();
const trip=(()=>{
  const {fixed,place,tube,within}=Rooms, tau=2*Math.PI;
  const gold="#ffda54",teal="#4bd9cc",violet="#bd8fff";
  let wall=location.hash==="#wall";
  const forms=["Cholesterol","VLDL","VLDL","VLDL","IDL","LDL","LDL","LDL","Cholesterol"];
  const phase=t=>forms[Math.min(8,Math.floor(t*2))];
  const fat=t=>1-.58*smooth(1.5,2,t)-.42*smooth(2,2.5,t);
  // Cutaway of the same particle at every scale. One continuous arc for apoB.
  function cargo(ctx,{x,y,r},t){
    const wrap=smooth(.41,.72,t)*(1-smooth(3.96,4.2,t)),load=fat(t);
    const radius=r*(1.55+load*.85);
    ctx.save();ctx.translate(x,y);ctx.rotate(.2*Math.sin(3*t));
    function circle(size,fill,edge,width){
      ctx.beginPath();ctx.arc(0,0,size,0,tau);ctx.fillStyle=fill;ctx.fill();
      ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.stroke();
    }
    const vesicle=t<1.5?smooth(.89,1.05,t)-smooth(1.18,1.32,t):
      wall?smooth(3,3.13,t)-smooth(3.32,3.46,t):smooth(3.61,3.8,t)-smooth(4,4.25,t);
    if(vesicle)circle(radius*1.25,"#bfeaff26","#a7dafa",r*.16*vesicle);
    if(wrap){
      const size=radius*wrap;
      circle(size,"#451b37ed",teal,r*.11*wrap);
      for(let j=0;j<20;j++){
        const a=j*tau/20;
        Molecules.ball(ctx,size*Math.cos(a),size*Math.sin(a),.105*size,teal);
        const f=clamp(16*load-j);
        if(f)Molecules.ball(ctx,.71*size*Math.cos(a),.71*size*Math.sin(a),.17*size*f,"#fc8851");
      }
      ctx.strokeStyle=wall&&t>3.74?"#ec7272":violet;ctx.lineWidth=.21*size;ctx.lineCap="round";
      ctx.beginPath();ctx.arc(0,0,size,2.1,5.5);ctx.stroke();
    }
    Molecules.ball(ctx,0,0,r*.62,gold);
    ctx.strokeStyle="#fff6ca";ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(0,0,r*.66,0,tau);ctx.stroke();
    ctx.restore();
  }

  // The lens runs along the axis. Endocytosis and export are cutaways,
  // with the enclosing vesicle drawn around the cargo at each crossing.
  function chamber(i,ids){
    const hull=tube([[0,0,2],[0,0,0],[0,0,-2],[0,0,-4],[0,0,-6]],u=>.002+(i===1?.83:1.25)*Math.sin(Math.PI*u)**.38,14,14);
    const path=Ride.makePath([0,-1,-2,-3,-4].map(z=>fixed([0,0,z])),place);
    const position=t=>.8+2.8*t/1.5;
    const colour=()=>i===0?[184,102,83]:i===1?[184,67,85]:wall?[163,94,122]:[145,85,96];
    function sprites(t){
      const dots=[],z=-position(t);
      function add(x,y,d,size,tint,alpha=1){
        if(!alpha||d>z+.67)return;
        dots.push({p:[x,y,d],room:"lumen",size,through:true,
          paint(ctx,q){
            const fade=smooth(.07,.38,q.d)*(1-smooth(1.6,3.6,q.d))*alpha;
            if(fade<=0)return;
            if(tint==="blood"){
              ctx.globalAlpha=fade;Cells.paintCell(ctx,q,Cells.ARTERIAL,.7*t+d,.68+.23*Math.sin(d+t));ctx.globalAlpha=1;
            }else Molecules.ball(ctx,q.x,q.y,q.r,tint,fade);
          }});
      }
      function ring(d,r,n,size,tint,angle=0){
        for(let j=0;j<n;j++){
          const a=angle+tau*j/n;
          add(r*Math.cos(a),r*Math.sin(a),d,size,tint);
        }
      }
      function membrane(d){
        for(let k=0;k<5;k++)ring(d,.22+.145*k,10+6*k,.087,k%2?"#f0957d":"#feb68d",.3*k);
      }
      if(i===0){
        for(let j=0;j<64;j++){
          const a=2.4*j,rad=.46+.48*mulb(j);
          add(rad*Math.cos(a),rad*Math.sin(a),-.56-j*.038,.09+.14*mulb(j+11),j%3?"#af638c":"#ffc483");
        }
        membrane(-2.87);
        ring(-3.92,.47,7,.16,"blood");
      }else if(i===1){
        for(let j=0;j<30;j++){
          const a=j*2.4+t*.6,rad=.39+.22*mulb(j);
          add(rad*Math.cos(a),rad*Math.sin(a),-.75-j*.15+.31*t,.13,"blood");
        }
        for(let j=0;j<9;j++){
          const b=smooth(j*.07,.45+j*.07,t),a=j*2.4;
          add((.18+.45*b)*Math.cos(a),(.18+.45*b)*Math.sin(a),z-.04,.034,"#ff9954",4*b*(1-b));
        }
      }else if(wall){
        membrane(-1.22);
        // Matrix strands collect the modified particle above a macrophage.
        for(let k=0;k<5;k++)for(let j=0;j<21;j++){
          const a=tau*k/5,d=.18+.035*j;
          add(d*Math.cos(a)+.045*Math.sin(j),d*Math.sin(a),-2.03-.06*j,.054,violet);
        }
        ring(-2.94,.37,14,.126,"#ffa88b");
        for(let j=0;j<27;j++){
          const a=j*2.4,d=.22+.54*mulb(j+10);
          add(d*Math.cos(a),d*Math.sin(a),-3.18-j*.057,.084+.07*mulb(j),j%4?"#ffc661":"#fff0c1",smooth(.84,1.2,t));
        }
      }else{
        membrane(-2.09);
        // Two arms of the receptor curl towards apoB before uptake.
        for(const sign of [-1,1])for(let j=0;j<9;j++){
          const a=j*.24;
          add(sign*(.2+.07*Math.sin(a)-.08*smooth(.42,.64,t)),.06*Math.cos(a),-2.09+j*.057,.056,"#62e5af");
        }
        for(let j=0;j<8;j++)ring(-2.85-j*.21,.44+.06*Math.sin(j),12,.119,"#9f82cf",.25*j);
      }
      return dots;
    }
    return {start:0,end:1.5,lag:.7,position,path,place,up:[0,1,0],rest(){},pose(){},doors:[],portals:[],
      stops:ids.map((id,j)=>({id,t:j*.5,still:j*.5+.22})),roomAt:()=>"lumen",
      rooms:[{id:"lumen",meshes:[hull.mesh],colour}],clearance:(_,p)=>within(hull.axis,p),
      sprites,travellerSize:.046,drawTraveller:(ctx,q)=>cargo(ctx,q,q.t+i*1.5)};
  }
  const scenes=[chamber(0,["synthesis","package","exportFat"]),chamber(1,["lipase","idl","fork"]),chamber(2,["approach","capture","fate"])];
  const ride=joinScenes(scenes.map((trip,i)=>({trip,real:i*5400,lasts:i===2?1.5:5400})));
  // Liver outline and hepatic vein from lab/liver/anatomy.js. The last
  // segment uses the LAD centreline of the year-zero plaque ride.
  const liver=[[-2,-1,.4],[-1.4,-.79,.4],[-.6,-.36,.4]];
  const vessel=[[.3,1.3,0],[1,1.6,0],[1.8,1.4,0]];
  const lad=[[.57,.1,.45],[.64,.04,.57],[.67,-.06,.67],[.65,-.18,.75],[.61,-.29,.78]].map(([x,y,z])=>[1.9+(x-.57)*3,y*3,z]);
  const uptake=[[-.36,-1.34,.4],[-1,-1.18,.4],[-1.6,-1,.4]];
  const route=i=>i===0?liver:i===1?vessel:wall?lad:uptake;
  scenes.forEach((s,i)=>s.map={line:route(i),at(t){
    const line=route(i),u=clamp(t/s.end)*(line.length-1),k=Math.min(line.length-2,Math.floor(u));
    return line[k].map((x,j)=>lerp(x,line[k+1][j],u-k));
  }});
  function choose(on){
    wall=on;Object.assign(STOPS,on?WALL:CLEAR);
    scenes[2].map.line=route(2);
  }
  choose(wall);
  return Object.assign(ride,{choose,isWall:()=>wall,phase,fat,lad,uptake,liver,vessel,
    links:()=>[[liver.at(-1),vessel[0]],[vessel.at(-1),route(2)[0]]],
    gauge:t=>({label:t<1.5?"Liver":t<3?"Blood":wall?"LAD":"Liver",text:phase(t),share:t/4.5,colour:gold}),
    timeText:Recording.timeText,state:t=>t<3?"Illustrative transport time · gold marks cholesterol":"Schematic sequence · no time to plaque implied"});
})();
