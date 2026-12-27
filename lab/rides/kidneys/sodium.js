/* A single highlighted ion. The volume left in the lumen is the kidney
   model's water fraction. Osmolality includes solutes other than sodium. */
const SodiumRide = (() => {
  const V=Vessels, M=Molecules, loop=document.documentElement.dataset.loop==="on";
  const tube=Nephron.tubule(false), tal=KidneyShape.seg.tal;
  const scenes=[V.glomerulus(),V.filter(),tube];
  // Cut to the transporter halfway along the thick ascending limb.
  const at=tube.map.at, branch=tube.timeAt(Math.round(lerp(tal.from,tal.to,.55)));
  const here=at(branch);
  const segment=(a,b)=>({at,line:Array.from({length:121},(_,i)=>at(lerp(a,b,i/120)))});
  tube.end=branch;
  tube.map=segment(0,branch);
  tube.stops=tube.stops.filter(s=>s.t<branch);
  const entry=-1.85, exit=-4.15, wall=-5.85;
  function carrier(wave,z,colour,blocked){
    const parts=Array.from({length:10},(_,i)=>{
      const a=i*Math.PI/5;
      return [Math.cos(a),Math.sin(a),0,.41,i%2?colour:"#ffe3ab"];
    });
    if(blocked) parts.push([0,0,.4,.82,"#ee654f"]);
    return M.protein(wave(z),.29,parts,.07);
  }
  // With the drug, stop on the luminal side of the blocked transporter.
  const cell=M.trip({
    length:7.2,end:loop ? .36 : .74,
    keys:loop?[[0,0],[.16,.11],[.36,.13]]:[[0,0],[.14,.16],[.23,.27],[.39,.51],[.48,.61],[.74,1]],
    sheets:[{z:entry,hole:.34,colour:"#e6bf82"},{z:exit,hole:.34,colour:"#edc591"},{z:wall,hole:.42,colour:"#d98b80"}],
    fluids:[[entry,"#ebcf8b"],[exit,"#f1dcc0"],[wall,"#ddab87"],[-99,"#cc7065"]],
    proteins:wave=>[carrier(wave,entry,"#298987",loop),carrier(wave,exit,"#5069b1",false)],
    stops:loop?[{id:"blocked",t:0,still:.23}]:[{id:"nkcc",t:0,still:.125},{id:"pump",t:.29,still:.385}]
  });
  cell.map={at:()=>here};
  scenes.push(cell);
  let distal;
  if(loop){
    distal=Nephron.tubule(false);
    distal.start=branch;
    distal.map=segment(branch,distal.end);
    distal.stops=[{id:"remain",t:branch,still:lerp(branch,distal.stops.find(s=>s.id==="macula").t,.5)},
      ...distal.stops.filter(s=>s.t>branch)];
    distal.doors=[]; // The capsule doorway belongs to the first pass only.
    scenes.push(distal,Nephron.drain());
  }else{
    const cap=V.vasa(here);
    cap.stops=[{...cap.stops[0],id:"peritubular"}];
    scenes.push(cap,V.vein());
  }
  function marker(ctx,{x,y,r,t},crossing){
    ctx.save();ctx.translate(x,y);
    ctx.beginPath();ctx.arc(0,0,1.9*r,0,7);ctx.fillStyle="#321e50c0";ctx.fill();
    ctx.strokeStyle="#fff3ba";ctx.lineWidth=1.6;ctx.stroke();
    M.ball(ctx,0,0,1.43*r,"#9667e3");
    ctx.fillStyle="white";ctx.font="bold "+Math.max(10,1.1*r)+"px system-ui";
    ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("Na⁺",0,0);
    if(crossing && !loop && t<.32){
      const f=smooth(.22,.32,t);
      for(const i of [-1,0,1]){
        const a=i*2.094-.6, d=(2.65+3*f)*r;
        M.ball(ctx,Math.cos(a)*d,Math.sin(a)*d,.72*r,i?"#5fcfac":"#f5b948",1-f);
      }
    }
    ctx.restore();
  }
  let real=0;
  const ride=joinScenes(scenes.map(trip=>{
    trip.drawTraveller=(ctx,q)=>marker(ctx,q,trip===cell);
    const part={trip,real};real+=trip.end-trip.start;return part;
  }));
  function phase(t){
    const i=ride.sceneAt(t), u=ride.local(t);
    if(i===0)return "Blood";
    if(i===1)return "Filter";
    if(i===2)return "Filtrate";
    if(i===3)return loop?"Blocked":u<.2?"NKCC2":u<.43?"Tubule cell":u<.6?"Tissue fluid":"Blood";
    return loop?(i===4?"Filtrate":"Urine"):"Back in blood";
  }
  function fluid(t){
    const s=scenes[ride.sceneAt(t)];
    if(s===tube||s===distal)return s.at(ride.local(t)).f;
    if(s===cell)return tube.at(branch).f;
    return loop && ride.sceneAt(t)===5?Recording.N.fEnd:null;
  }
  function gauge(t){
    const f=fluid(t), water=f==null?"":" · Water left "+Number((f*100).toFixed(1))+"%";
    return {label:"Na⁺",text:phase(t)+water,share:t/ride.end,colour:"#a98cec"};
  }
  return Object.assign(ride,{loop,phase,fluid,gauge,
    state:t=>ride.sceneAt(t)===3?(loop?"Red · NKCC2 blocked. Na⁺ stays in the tubule.":"Violet · Na⁺   Gold · K⁺   Green · 2 Cl⁻"):
      fluid(t)==null?"Violet · Na⁺   Blue · water":"Filtered water left · "+Number((fluid(t)*100).toFixed(1))+"%",
    links:lines=>lines.slice(1).map((l,i)=>[lines[i].at(-1),l[0]]),
    timeText:(t,speed)=>"Illustrative timing · slowed "+Math.round(30/speed)+" times"
  });
})();
