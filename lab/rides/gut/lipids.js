/* Follow a long-chain fatty acid, changing its carrier at the brush border
   and again at the tissue capillary. All changes can be scrubbed backwards. */
const Lipids = (() => {
  const M = Molecules, gold = "#ffc443", cream = "#ffe49b", green = "#a8ce70";
  const swallow = Tract.swallow(), stomach = Tract.mixing(), exit = Tract.emptying();
  const duo = Tract.duodenum(), jej = Tract.jejunum();
  stomach.stops[0].id = "stomachFat";
  duo.stops[0].id = "ampulla";
  duo.stops[1].id = "bileSalts";
  duo.stops.push({ id: "lipase", t: .34, still: .42 });
  const villus = villiTrip({ id: "villi", seconds: 12, colour: "villus",
    stops: T => [{ id: "villus", t: 0, still: T*.45 }] });
  const brush = villiTrip({ id: "microvilli", seconds: 6, colour: "microvillus", slim: .62, apart: .8, move: .5,
    stops: () => [{ id: "micelle", t: 0, still: .18 }] });

  // Other droplets in the meal spread out as the stomach churns.
  for(const s of [swallow,stomach,exit,jej]){
    const drops=Array.from({length:28},(_,i)=>({offset:.1+.92*mulb(i+33), a:6.28*mulb(i+76), size:.007+.01*mulb(i+88)}));
    s.sprites=t=>drops.map(({offset,a,size},i)=>{
      const d=Math.min(s.path.length-.01,s.position(t)+offset);
      const near=s.doors.some(([door])=>Math.abs(door-d)<.25);
      const p=s.path.at(d), r=near ? .043 : s===stomach ? .24 : .074;
      p[0]+=r*Math.sin(a+t*3); p[1]+=r*Math.cos(a+t*3);
      return {p,room:s.roomAt(d),size,paint(ctx,q){ M.ball(ctx,q.x,q.y,q.r,i%3?cream:gold,.8*(1-smooth(.5,1,offset))); }};
    });
  }

  // Secretion at the major papilla follows the meal model's sphincter opening.
  const { p, side } = duo.mouth, { v3 } = Rooms;
  const juice = Array.from({length: 48}, (_,i) => ({ w: mulb(i+1), speed: 1+mulb(i+91), colour: i%2 ? green : "#fff3dd" }));
  duo.sprites = t => {
    const sec = duo.sec(t), open = Recording.oddi(duo.minute + sec/60), out = [];
    for (let i=0; i<juice.length*open; i++){
      const m = juice[i], u = (m.w + sec*.05*m.speed)%1;
      const a = v3.add(p,v3.mul(side,-.025-u*.12)), b = duo.path.at(duo.mouth.s+.8*u);
      out.push({ p: v3.add(v3.mul(a,1-u),v3.mul(b,u)), size: .013, room: "duodenum",
        paint(ctx,q){ M.ball(ctx,q.x,q.y,q.r,m.colour,(1-u)*smooth(.08,.2,q.d)); } });
    }
    return out;
  };

  // Leave the bile salts in the lumen. Rebuild triglyceride in the cell
  // before the coated particle emerges at the opposite membrane.
  const cell = M.trip({ length: 5.2, end: .68, keys: [[0,0],[.22,.29],[.45,.59],[.68,1]],
    sheets: [{ z:-1.35 },{ z:-4.1, hole:.28, colour:"#eaa97b" }],
    fluids: [[-1.35,"#d1af86"],[-4.1,"#a06452"],[-99,"#d5af95"]],
    proteins: wave => Array.from({length: 10}, (_,i) => {
      const q = wave(-1.75-i*.2); q[0] += (i%2 ? 1 : -1)*.52; q[1] += .35*Math.sin(i*2);
      return M.protein(q,.18,[[0,0,0,1,"#529790"],[.6,.6,0,.7,"#91bda4"]],.14);
    }), stops: [{id:"chylomicron",t:0,still:.4}] });

  // The lymph and blood passages reuse the capillary mesh at different scales.
  const vessel = (id, seconds, walls, bend) => capillaryTrip({ id, seconds, walls, busy: 0,
    line: CAPILLARY_WAY.map(([x,y,z]) => [x*bend,y*bend,z]), side: [-.35,.94,0] });
  const lymph = vessel("lacteal",.86,["duct","contents"],.55);
  lymph.stops.push({id:"thoracicDuct",t:.38,still:.63});
  const blood = vessel("chyloRide",.62,["capillary","capillaryLight"],.55);
  for (const s of [lymph,blood]){
    s.sprites = t => {
      const here = s.position(t), list = [];
      for (let i=1;i<=9;i++){
        const d = .19*i, pos = here+d;
        if (pos>s.path.length-.08) continue;
        const q = s.path.at(pos), w = i*2.4+t;
        q[0] += .06*Math.cos(w); q[1] += .06*Math.sin(w);
        const red = s===blood && i%3===0;
        list.push({ p:q, room:"capillary",size:red ? .084 : .022,paint(ctx,f){
          if (red) Cells.paintCell(ctx,f,Cells.ARTERIAL,w,.9);
          else M.ball(ctx,f.x,f.y,f.r,cream,.86);
        }});
      }
      return list;
    };
  }
  // Two destinations with distinct interiors, on the same timeline.
  const ending = storage => M.trip({ length: 4.8, end: .65, keys:[[0,0],[.24,.23],[.65,1]],
    sheets:[{z:-2.2,colour:"#edaa8a"}], fluids:[[-2.2,"#b9645a"],[-99,storage?"#cd9856":"#873f4a"]],
    proteins: wave => Array.from({length:14},(_,i)=>{
      const q=wave(-2.6-i*.2), a=i*2.4;
      q[0]+=.78*Math.cos(a); q[1]+=.78*Math.sin(a);
      return storage ? M.protein(q,.32,[[0,0,0,1,cream]],0) :
        M.protein(q,.21,[[-.6,0,0,.92,"#bc6b52"],[.6,0,0,.92,"#bc6b52"],[0,.12,.48,.56,"#f1a674"]],.04);
    }), stops:[{id:"lpl",t:0,still:.54}] });
  const muscle=ending(false), fat=ending(true);
  let storage=false;
  const tissue=muscle;
  const scenes=[swallow,stomach,exit,duo,jej,villus,brush,cell,lymph,blood,tissue];
  const gut=jej.map.at(jej.end), neck=[336,279,0], target=[432,151,0];
  for(const s of [villus,brush,cell]) s.map={at:()=>gut};
  const line=[gut,[270,54,-20],[269,174,-24],[292,260,-12],neck];
  lymph.map={line,at:t=>{
    const f=clamp((t-.3)/.56)*4, i=Math.min(3,Math.floor(f));
    return line[i].map((x,k)=>lerp(x,line[i+1][k],f-i));
  }};
  blood.map={at:t=>neck.map((v,k)=>lerp(v,target[k],t/blood.end))};
  tissue.map={at:()=>target};
  let real=0;
  const ride=joinScenes(scenes.map(trip=>{const part={trip,real};real+=trip.end;return part;}));
  function form(i,t){
    if(i<3 || i===3 && t<duo.stops[1].t) return "Fat drop";
    if(i===3) return t<.34 ? "Emulsion" : "Fatty acid";
    if(i<6 || i===6 && t<.19) return "Micelle";
    if(i===6 || i===7 && t<.26) return "Fatty acid";
    if(i===7 && t<.38) return "Triglyceride";
    if(i<10 || t<.13) return "Chylomicron";
    if(t<.42) return "Fatty acid";
    return storage ? "Stored fat" : "Fuel";
  }
  const phase=t=>form(ride.sceneAt(t),ride.local(t));
  function marker(ctx,{x,y,r,t},kind){
    ctx.save(); ctx.translate(x,y); ctx.rotate(.26*Math.sin(6*t));
    const dot=(u,v,d,c)=>M.ball(ctx,r*u,r*v,r*d,c);
    ctx.beginPath();ctx.arc(0,0,2*r,0,7);ctx.fillStyle="rgba(57,30,22,.55)";ctx.fill();
    ctx.strokeStyle="#fff3c9";ctx.lineWidth=1.5;ctx.stroke();
    if(kind==="Fatty acid" || kind==="Triglyceride"){
      const n=kind==="Fatty acid"?0:1;
      for(let j=-n;j<=n;j++){
        dot(-1,j*.67,.36,cream);
        for(let i=0;i<6;i++)dot(-.56+.36*i,j*.67+(i%2?-.1:.1),.24,j?"#ee975c":gold);
      }
    } else if(kind==="Fat drop" || kind==="Stored fat") dot(0,0,1.52,gold);
    else if(kind==="Fuel"){
      for(let i=0;i<8;i++)dot(1.33*Math.cos(i*.785),1.33*Math.sin(i*.785),.26,cream);
      dot(0,0,.9,gold);
    } else {
      const coat=kind==="Micelle"?green:kind==="Chylomicron"?"#80d6cf":null;
      for(let i=0;i<7;i++)dot(i?.85*Math.cos(i*1.047):0,i?.85*Math.sin(i*1.047):0,.49,i%2?cream:gold);
      if(coat)for(let i=0;i<16;i++)dot(1.53*Math.cos(i*.393),1.53*Math.sin(i*.393),.23,coat);
    }
    ctx.restore();
  }
  scenes.forEach((s,i)=>{
    s.travellerSize=i<5 ? .014 : i<7 ? .017 : i===7||i===10 ? .029 : .036;
    s.drawTraveller=(ctx,q)=>marker(ctx,q,form(i,q.t));
  });
  const locations=["Oesophagus","Stomach","Stomach","Duodenum","Jejunum","Villus","Brush border","Gut cell","Lymph","Blood"];
  function place(t){
    const i=ride.sceneAt(t), u=ride.local(t);
    if(i===0 && u>=swallow.stops[2].t) return "Stomach";
    if(i===8) return u<.38 ? "Lacteal" : "Thoracic duct";
    if(i===10) return u<.24 ? "Capillary" : storage?"Fat cell":"Muscle";
    return locations[i];
  }
  const last={at:target,name:"Muscle"};
  const original=muscle.sprites;
  function choose(store){
    storage=store; last.name=store?"Fat cell":"Muscle";
    tissue.sprites=store?fat.sprites:original;
    // Retain the renderer’s projection buffers while switching the tissue palette.
    tissue.rooms[0].meshes[0].colour=store?fat.rooms[0].meshes[0].colour:muscleColour;
  }
  const muscleColour=muscle.rooms[0].meshes[0].colour;
  return Object.assign(ride,{choose,phase,places:[{at:neck,name:"Vein"},last],
    links:lines=>[...lines.slice(1).map((l,i)=>[lines[i].at(-1),l[0]]),[neck,target]],
    gauge:t=>({label:place(t),text:phase(t),share:t/ride.end,colour:gold}),
    state:t=>ride.sceneAt(t)===10?(storage?"Fat cell · stored as triglyceride":"Muscle · used for energy"):"Gold marks the fat · particles enlarged",
    timeText:(t,speed)=>"Illustrative timing · slowed "+Math.round(30/speed)+" times"
  });
})();
