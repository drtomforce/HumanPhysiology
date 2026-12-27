/* The pancreatic and hepatic landmarks use the shared abdominal model.
   The two inputs illustrate a resting and a stimulated beta cell. */
const Insulin = (() => {
  const M=Molecules, teal="#42e0c3", blue="#33a6ca", gold="#ffca49";
  // Beta cell from lab/pancreas/simulation.js
const hillG = G => G * G / (G * G + 64);                         /* glucokinase: S0.5 ≈ 8 mmol/L, Hill ≈ 2 */
const atpRatio = G => 1 + 6 * hillG(Math.max(0, G));             /* ATP/ADP, 1 (fasting) to 7 */
const katpOpen = (r, su) => 1 / (1 + Math.pow(r / 3.3, 3)) * (su ? .75 : 1);   /* open probability; a sulfonylurea closes a quarter */
const activity = o => clamp((.62 - o) / .5);                     /* share of time the cell fires (burst plateau fraction) */
const caOf = D => .1 + .5 * D;                                   /* mean cytosolic Ca²⁺, µmol/L */
const fCa = c => Math.pow(c, 4) / (Math.pow(c, 4) + Math.pow(.4, 4));        /* exocytosis: Ca²⁺ cooperativity ~4 */
const KR = (G, amp) => .3 * (.2 + hillG(G)) * (1 + .6 * amp);     /* granule refilling (/min): the amplifying pathway, cAMP */
const KE = amp => .5 * (1 + .5 * amp);                           /* release rate constant (/min) at full Ca²⁺ */
/* steady (second-phase) secretion in pmol/kg/min for β-cell function b (1 = healthy) */
function ssSecretion(G, b, su, amp){
  const f = fCa(caOf(activity(katpOpen(atpRatio(G), su)))), kr = KR(G, amp), ke = KE(amp);
  return b * (.9 * clamp((G - 2.5) / 2.5) + 66 * ke * f * kr / (kr + ke * f));
}
  const basal=ssSecretion(5,1,false,0), fed=ssSecretion(7,1,false,.5);
  let fasting=false;
  const secretion=()=>fasting?basal:fed;
  const density=()=>Math.round(2+10*secretion()/fed);
  // Two linked chains for the hormone, a ring for glucose.
  function molecule(ctx,x,y,r,sugar,a=1){
    const ball=(u,v,k,c)=>M.ball(ctx,x+r*u,y+r*v,r*k,c,a);
    if(sugar){
      for(let i=0;i<6;i++)ball(Math.cos(i*Math.PI/3),Math.sin(i*Math.PI/3),.6,i?gold:"#ff7856");
    }else{
      for(let i=-2;i<=2;i++){
        const w=.43*Math.sin(i*1.6);
        ball(.56*i,w-.46,.48,blue);
        ball(.56*i,w+.46,.48,teal);
      }
    }
  }
  function mark(ctx,{x,y,r},sugar){
    ctx.save();
    ctx.fillStyle="#241630aa";ctx.strokeStyle=sugar?"#ffefb0":"#afffee";ctx.lineWidth=1.6;
    ctx.beginPath();ctx.arc(x,y,r*1.95,0,7);ctx.fill();ctx.stroke();
    molecule(ctx,x,y,r,sugar);ctx.restore();
  }
  const granule=M.trip({length:4.7,end:.58,keys:[[0,0],[.58,1]],
    sheets:[{z:-1.9,hole:.39,colour:"#d69a88"},{z:-3.35,hole:.35,colour:"#de9278"}],
    fluids:[[-1.9,"#985777"],[-3.35,"#c28d86"],[-99,"#be6360"]],
    proteins:()=>[],stops:[{id:"beta",t:0,still:.06},{id:"release",t:.18,still:.28}]});
  const particles=granule.sprites;
  granule.sprites=t=>{
    const out=particles(t);
    for(let i=0;i<density();i++){
      const d=.65+3.9*((mulb(i+19)+t*1.2)%1), p=granule.path.at(d);
      const a=i*2.4, r=.2+.31*smooth(0,.6,Math.min(Math.abs(d-1.9),Math.abs(d-3.35)));
      p[0]+=r*Math.cos(a);p[1]+=r*Math.sin(a);
      out.push({p,size:.041,room:"cell",paint(ctx,q){molecule(ctx,q.x,q.y,q.r,false,M.mist(q.d));}});
    }
    return out;
  };
  function vessel(id,seconds,bend,size){
    const s=capillaryTrip({id,seconds,busy:0,side:[.2,.95,0],walls:["capillary","capillaryLight"],
      line:CAPILLARY_WAY.map(([x,y,z])=>[x*bend,y*bend,z])});
    s.sprites=t=>{
      const list=[];
      for(let i=0;i<25;i++){
        const red=i%3===0, d=s.position(t)+.23+i*.117;
        if(d>s.path.length-.05)break;
        const p=s.path.at(d), a=i*2.4+t, radius=red?.14-size:.112;
        p[0]+=radius*Math.cos(a);p[1]+=radius*Math.sin(a);
        const sugar=i%3===1;
        if(!red && !sugar && i>density()*2)continue;
        list.push({p,room:"capillary",size:red?size:.011,paint(ctx,q){
          if(red)Cells.paintCell(ctx,q,Cells.ARTERIAL*(id==="muscle"?1:.8),a,.95);
          else molecule(ctx,q.x,q.y,q.r,sugar,.9);
        }});
      }
      return list;
    };
    return s;
  }
  const portal=vessel("portal",.57,.51,.035), liver=vessel("liver",.48,.21,.067);
  const muscle=vessel("muscle",.5,.65,.1);
  // Bring the camera to the extracellular face of the receptor. Insulin
  // stays here. A cut then picks up a different traveller outside GLUT4.
  const receptor=M.trip({length:5,end:.8,keys:[[0,0],[.3,.42],[.56,.59],[.8,.60]],
    sheets:[{z:-1.55,hole:.28,colour:"#ce8070"},{z:-3.86,colour:"#dba07b"}],
    fluids:[[-1.55,"#b25258"],[-3.86,"#d4977e"],[-99,"#99424a"]],
    proteins:wave=>[-1,1].map(k=>{
      const p=wave(-3.77);p[0]+=.16*k;
      return M.protein(p,.13,[[0,0,0,.81,"#8c68b8"],[0,0,1,.8,"#ab86d6"],
        [k*.45,0,2,.86,"#9170cd"],[k*.6,0,3,.85,"#b18be1"],[0,0,-1,.87,"#7456a9"]],0);
    }),stops:[{id:"wall",t:0,still:.1},{id:"bind",t:.35,still:.66}]});
  const membrane=-2.2;
  const glucose=M.trip({length:5.7,end:.93,keys:[[0,0],[.32,.22],[.48,.4],[.93,1]],
    sheets:[{z:membrane,hole:.31,colour:"#dba07b"}],
    fluids:[[membrane,"#d4977e"],[-99,"#8d3942"]],
    proteins:wave=>{
      const parts=Array.from({length:10},(_,i)=>[Math.cos(i*.628),Math.sin(i*.628),0,.41,i%2?"#5088bb":"#7bc0ec"]);
      const gate=M.protein(wave(membrane),.29,parts,.04);
      // Striated fibres use the rest band proportions of lab/muscles/model.js.
      // Project each band at its own depth so it fades independently.
      const fibres=Array.from({length:8},(_,i)=>Array.from({length:33},(_,j)=>{
        const z=-2.72-j*.14,a=i*Math.PI/4;
        const p=[.72*Math.cos(a),.72*Math.sin(a),z];
        const colour=j%10===0?"#803540":Math.abs(j%10-5)<5*1.6/2.85?"#bc625b":"#ee9d82";
        return {p,room:"cell",size:.116,paint(ctx,q){M.ball(ctx,q.x,q.y,q.r,colour,M.mist(q.d));}};
      })).flat();
      return [gate,...fibres];
    },stops:[{id:"glut",t:0,still:.29},{id:"fuel",t:.54,still:.78}]});
  const background=glucose.sprites;
  glucose.sprites=t=>{
    const out=background(t);
    // Glucose arriving at the surface. The highlighted example can enter
    // in either state, while the number of neighbouring arrivals changes.
    for(let i=0;i<(fasting?2:11);i++){
      const d=.7+1.43*((mulb(4+i)+t*1.5)%1), p=glucose.path.at(d), a=i*2.4;
      const r=.18+.51*smooth(0,.8,2.2-d);
      p[0]+=r*Math.cos(a);p[1]+=r*Math.sin(a);
      out.push({p,room:"cell",size:.032,paint(ctx,q){molecule(ctx,q.x,q.y,q.r,true,M.mist(q.d));}});
    }
    return out;
  };
  // Splenic and portal veins from lab/pancreas/anatomy.js, transformed
  // to the abdominal map. Dashed transit skips the heart and lungs.
  const vein=document.createElementNS("http://www.w3.org/2000/svg","path");
  vein.setAttribute("d","M565 150 C500 168 430 196 360 214 C320 224 285 230 258 234 C255 170 248 100 238 0");
  const len=vein.getTotalLength(), route=u=>{
    const p=vein.getPointAtLength(u*len);
    return [221+(p.x-258)*.52,133-p.y*.57,-38+u*42];
  };
  const islet=route(0), target=[454,179,0], end=[168,141,8];
  granule.map={at:()=>islet};
  portal.map={line:Array.from({length:49},(_,i)=>route(i/48)),at:t=>route(t/portal.end)};
  const start=route(1);
  liver.map={line:[start,end],at:t=>end.map((x,i)=>lerp(start[i],x,t/liver.end))};
  for(const s of [muscle,receptor,glucose])s.map={at:()=>target};
  let real=0;
  const ride=joinScenes([granule,portal,liver,muscle,receptor,glucose].map(trip=>{
    trip.travellerSize=trip.rooms[0].id==="cell" ? .035 : .021;
    trip.drawTraveller=(ctx,q)=>mark(ctx,q,trip===glucose);
    const part={trip,real};real+=trip.end;return part;
  }));
  const phase=t=>ride.sceneAt(t)===5?"Glucose":"Insulin";
  const places=[{at:islet,name:"Islet"},{at:target,name:"Muscle"}];
  return Object.assign(ride,{places,phase,density,links:()=>[[end,target]],
    choose:value=>{fasting=value;},isFasting:()=>fasting,
    gauge:t=>({label:fasting?"Fasting":"Breakfast",text:phase(t),share:t/ride.end,colour:phase(t)==="Glucose"?gold:teal}),
    state:t=>["Pancreatic islet","Splenic → portal vein","Liver sinusoid","Muscle · heart and lung transit skipped","Muscle surface","GLUT4 → muscle fibre"][ride.sceneAt(t)],
    timeText:(t,speed)=>"Illustrative timing · slowed "+Math.round(30/speed)+" times"
  });
})();
