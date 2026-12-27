// Prepend two close-ups to the full conduction ride. Its SA impulse stays
// at time zero on the ECG, with a schematic lead-in before that impulse.
(()=>{
  const M=Molecules, sa=Rooms.A.rest(Rooms.A.SA), colour="#52dfce";
  function mark(ctx,{x,y,r}){
    ctx.save();ctx.translate(x,y);
    ctx.beginPath();ctx.arc(0,0,r*2.15,0,7);ctx.fillStyle="#19213ec9";ctx.fill();
    ctx.strokeStyle="#affff1";ctx.lineWidth=1.6;ctx.stroke();
    const dot=(u,v,k,c)=>M.ball(ctx,r*u,r*v,k*r,c);
    for(let i=0;i<6;i++)dot(.74*Math.cos(i*Math.PI/3)-.45,.74*Math.sin(i*Math.PI/3),.45,colour);
    dot(.88,-.36,.44,colour);dot(1.38,.26,.48,"#89bfff");
    dot(-1.36,-.9,.35,"#ff8b79");dot(-1.36,.9,.35,"#ff8b79");
    ctx.restore();
  }
  const blood=M.trip({length:5,end:.44,keys:[[0,0],[.44,1]],
    sheets:[{z:-3.4,hole:.35,colour:"#eda481"}],
    fluids:[[-3.4,"#9c364b"],[-99,"#dba078"]],
    proteins:wave=>Array.from({length:14},(_,i)=>{
      const p=wave(-.3-i*.19),a=i*2.4;
      p[0]+=.78*Math.cos(a);p[1]+=.78*Math.sin(a);
      return M.protein(p,.22,[[0,0,0,1,"#e76968"],[.65,.4,0,.7,"#ffad86"]],.08);
    }),draw:mark,stops:[{id:"blood",t:0,still:.16}]});
  const z=-3.4;
  const receptor=M.trip({length:4.7,end:.86,keys:[[0,0],[.3,.46],[.48,.57],[.86,.58]],
    sheets:[{z,hole:.44,colour:"#e6ab8c"}],fluids:[[z,"#c28a76"],[-99,"#683952"]],
    proteins:wave=>Array.from({length:7},(_,i)=>{
      const p=wave(z), a=2*Math.PI*i/7;
      p[0]+=.32*Math.cos(a);p[1]+=.32*Math.sin(a);
      return M.protein(p,.15,[[0,0,0,1,"#7651a5"],[0,0,1,.95,"#ad8edf"],[0,0,-1,.95,"#926ccb"]],0);
    }),draw:mark,stops:[{id:"beta1",t:0,still:.38},{id:"camp",t:.48,still:.71}]});
  for(const s of [blood,receptor])s.map={at:()=>sa};
  const intro=[{trip:blood,real:-.33,lasts:.11},{trip:receptor,real:-.22,lasts:.22}];
  const joined=joinScenes([...intro,...trip.parts.map(p=>({...p}))]);
  const state=trip.state, offset=blood.end+receptor.end;
  const interval=Recording.pulses[1].t-Recording.pulses[0].t;
  const rate=Math.round(60/interval), ms=Math.round(interval*1000);
  Object.assign(trip,joined,{interval,offset,
    beatAt:t=>trip.P.t+joined.clock(t),
    state:t=>t<offset?"Schematic molecular view · gold marks show successive impulses":state(t-offset),
    timeText(t,speed){
      const seconds=joined.clock(t), slow=30/joined.parts[joined.sceneAt(t)].rate/speed;
      const label=seconds<0?"Before SA impulse":Math.round(seconds*1000)+" ms after SA";
      return label+" · slowed "+Math.round(slow)+" times";
    },
    gauge:t=>({label:atRest?"Rest":"Adrenaline",text:rate+" bpm · "+ms+" ms",share:t/trip.end,colour:"#ffad55"})
  });
})();
