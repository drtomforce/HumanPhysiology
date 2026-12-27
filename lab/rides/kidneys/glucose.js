/* One filtered glucose molecule. R.F, R.Rg and R.E are whole-kidney rates,
   independent of which molecule the camera follows. */
const GlucoseRide = (() => {
  const { R } = Recording, V = Vessels, spill = R.E > 0;
  const tube = Nephron.tubule(false), scenes = [V.artery(), V.afferent(), V.glomerulus(), V.filter(), tube];
  const gold = "#ffc443", violet = "#af92ff";
  // A glucose ring and, during SGLT2 uptake only, a sodium ion.
  function marker(ctx, {x,y,r,t}, paired){
    ctx.save(); ctx.translate(x,y);
    ctx.fillStyle = "rgba(54,24,44,.7)"; ctx.strokeStyle = "#ffedb3"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0,0,1.9*r,0,7); ctx.fill(); ctx.stroke();
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3+.23*Math.sin(6*t);
      Molecules.ball(ctx,r*Math.cos(a),r*Math.sin(a),.62*r,i ? gold : "#ff765f");
    }
    if(paired && t<.32) Molecules.ball(ctx, r*(2.45+5*smooth(.22,.32,t)), -.6*r, .87*r, violet, 1-smooth(.25,.32,t));
    ctx.restore();
  }
  let cell, capillary;
  if(spill){
    tube.stops[1].id="overflow";
    scenes.push(Nephron.drain());
  } else {
    const {from,to}=KidneyShape.seg.pct;
    tube.end=tube.timeAt(Math.round(lerp(from,to,.42)));
    tube.stops=tube.stops.slice(0,2);
    const at=tube.map.at;
    tube.map={at,line:Array.from({length:64},(_,i)=>at(tube.end*i/63))};
    const here=at(tube.end);
    // Two transporters on opposite membranes. The final sheet is the capillary wall.
    const entry=-1.85, exit=-4.15, wall=-5.85;
    function carrier(wave,z,colour){
      const parts=Array.from({length:10},(_,i)=>{
        const a=i*Math.PI/5;
        return [Math.cos(a),Math.sin(a),0,.41,i%2?colour:"#ffe3ab"];
      });
      return Molecules.protein(wave(z),.29,parts,.07);
    }
    cell=Molecules.trip({
      length:7.2,end:.74,keys:[[0,0],[.14,.16],[.23,.27],[.39,.51],[.48,.61],[.74,1]],
      sheets:[{z:entry,hole:.34,colour:"#e6bf82"},{z:exit,hole:.34,colour:"#edc591"},{z:wall,hole:.42,colour:"#d98b80"}],
      fluids:[[entry,"#ebcf8b"],[exit,"#f1dcc0"],[wall,"#ddab87"],[-99,"#cc7065"]],
      proteins:wave=>[carrier(wave,entry,"#298987"),carrier(wave,exit,"#5069b1")],
      stops:[{id:"sglt2",t:0,still:.125},{id:"glut2",t:.29,still:.385}]
    });
    cell.map={at:()=>here};
    // Reuse the capillary geometry at the proximal exit, in the cortex.
    capillary=V.vasa(here);
    capillary.stops=[{...capillary.stops[0],id:"peritubular"}];
    scenes.push(cell,capillary,V.vein());
  }
  let real=0;
  const ride=joinScenes(scenes.map(trip=>{
    trip.drawTraveller=(ctx,q)=>marker(ctx,q,trip===cell);
    const part={trip,real}; real+=trip.end-trip.start; return part;
  }));
  function phase(t){
    const i=ride.sceneAt(t), u=ride.local(t);
    if(i<3) return "Blood";
    if(i===3) return "Filter";
    if(i===4) return "Filtrate";
    if(spill) return "Urine";
    if(i===5) return u<.22?"SGLT2":u<.43?"Tubule cell":u<.6?"GLUT2":"Tissue fluid";
    return "Back in blood";
  }
  function gauge(t){
    const i=ride.sceneAt(t);
    const text=i<4?"Glucose":i===4?"Filtered":spill?"Excreted":"Reclaimed";
    return {label:phase(t),text,share:t/ride.end,colour:gold};
  }
  const rates="Glucose (mg/min) · filtered "+Math.round(R.F)+" · reclaimed "+Math.round(R.Rg)+" · urine "+Math.round(R.E);
  return Object.assign(ride,{phase,gauge,
    state:t=>cell && scenes[ride.sceneAt(t)]===cell ? "Gold ring · glucose    Violet · sodium    Teal · SGLT2    Blue · GLUT2" : rates,
    links:lines=>lines.slice(1).map((l,i)=>[lines[i].at(-1),l[0]]),
    timeText:(t,speed)=>"Illustrative timing · slowed "+Math.round(30/speed)+" times"
  });
})();
