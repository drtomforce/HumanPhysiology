/* One peptide in a mixed meal. Gold follows one nitrogen through two
   possible fates. Intermediates and the spaces between membranes are condensed. */
const Amino = (() => {
  const M=Molecules, gold="#ffca42", teal="#59cfbd", blue="#86adff", coral="#ff7966";
  const jej=Tract.jejunum();
  const villus=villiTrip({id:"villi",seconds:12,colour:"villus",
    stops:T=>[{id:"villus",t:0,still:T*.45}]});
  const brush=villiTrip({id:"microvilli",seconds:8,colour:"microvillus",slim:.62,apart:.8,move:.5,
    stops:()=>[{id:"brush",t:0,still:.19}]});
  const gate=(wave,z)=>M.protein(wave(z),.29,Array.from({length:9},(_,i)=>{
    const a=2*Math.PI*i/9;
    return [Math.cos(a),Math.sin(a),0,.41,i%2?teal:"#408e90"];
  }),.08);
  const cell=M.trip({length:6,end:.6,keys:[[0,0],[.6,1]],
    sheets:[{z:-1.7,hole:.31},{z:-4.3,hole:.31}],
    fluids:[[-1.7,"#e2af77"],[-4.3,"#aa6557"],[-99,"#d4a897"]],
    proteins:wave=>[gate(wave,-1.7),gate(wave,-4.3)],
    stops:[{id:"uptake",t:0,still:.11}]});

  function blood(id,seconds,bend,size){
    const s=capillaryTrip({id,seconds,busy:0,side:[.2,.95,0],walls:["capillary","capillaryLight"],
      line:CAPILLARY_WAY.map(([x,y,z])=>[x*bend,y*bend,z])});
    s.sprites=t=>{
      const list=[];
      for(let j=0;j<(id==="portal"?23:6);j++){
        const d=.32+j*(id==="portal"?.11:.43), u=s.position(t)+d;
        if(u>s.path.length-.05) break;
        const p=s.path.at(u), a=j*2.4+t, radius=id==="portal"?.106:.046;
        p[0]+=radius*Math.cos(a); p[1]+=radius*Math.sin(a);
        list.push({p,room:"capillary",size,paint(ctx,q){Cells.paintCell(ctx,q,Cells.ARTERIAL*.8,a,.93);}});
      }
      return list;
    };
    return s;
  }
  const cap=blood("villusCap",.52,.8,.102), portal=blood("portal",.64,.42,.033);
  const sinus=blood("sinusoid",.59,.18,.069);
  const liver=M.trip({length:6.4,end:1,keys:[[0,0],[.4,.46],[1,1]],
    sheets:[{z:-1.25,hole:.32,colour:"#d28170"},{z:-2.55,hole:.31,colour:"#d6a36e"}],
    fluids:[[-1.25,"#b65955"],[-2.55,"#e1ba91"],[-99,"#995653"]],
    proteins:wave=>[gate(wave,-2.55),...Array.from({length:18},(_,i)=>{
      const p=wave(-3.1-i*.22);
      p[0]+=.65*Math.cos(i*2.4);p[1]+=.65*Math.sin(i*2.4);
      return M.protein(p,.19,[[0,0,0,1,"#965686"],[.75,.6,0,.68,"#efab87"]],.06);
    })],stops:[{id:"liver",t:0,still:.24},{id:"fate",t:.45,still:.88}]});

  const gut=jej.map.at(jej.end);
  for(const s of [villus,brush,cell,cap]) s.map={at:()=>gut};
  // Superior mesenteric vein and portal trunk from lab/liver/anatomy.js,
  // transformed from the liver figure to the gut model's coordinates.
  const curve=document.createElementNS("http://www.w3.org/2000/svg","path");
  curve.setAttribute("d","M352 456 C350 420 346 384 342 352 C322 300 304 268 290 238");
  const length=curve.getTotalLength(), entry=[188,137,8];
  function route(u){
    const p=curve.getPointAtLength(u*length);
    return [entry[0]+(p.x-290)*.62,entry[1]-(p.y-238)*.62,entry[2]-16*(1-u)];
  }
  const line=Array.from({length:41},(_,i)=>route(i/40));
  portal.map={line,at:t=>route(t/portal.end)};
  sinus.map={at:t=>[entry[0]-19*t/sinus.end,entry[1],8]};
  liver.map={at:()=>sinus.map.at(sinus.end)};
  const scenes=[jej,villus,brush,cell,cap,portal,sinus,liver];
  let real=0;
  const ride=joinScenes(scenes.map(trip=>{const part={trip,real};real+=trip.end;return part;}));
  function form(s,t){
    if(s===jej||s===villus||(s===brush&&t<.14))return "Peptide";
    if(s!==liver||t<.46)return "Amino acid";
    if(ride.urea)return t<.69?"Nitrogen":"Urea";
    return "Protein";
  }
  function mark(ctx,{x,y,r,t},s){
    const kind=form(s,t);
    ctx.save();ctx.translate(x,y);ctx.rotate(.2*Math.sin(t*7));
    const dot=(a,b,k,c)=>M.ball(ctx,r*a,r*b,r*k,c);
    ctx.beginPath();ctx.arc(0,0,r*2,0,7);ctx.fillStyle="rgba(45,18,39,.63)";ctx.fill();
    ctx.strokeStyle="#ffe5a0";ctx.lineWidth=1.5;ctx.stroke();
    if(kind==="Urea"){
      dot(0,-1,.59,coral);dot(0,0,.59,"#8897a5");dot(-.91,.54,.6,gold);dot(.91,.54,.6,blue);
      for(const k of [-1,1]){dot(k*1.44,.19,.28,"white");dot(k*.93,1.21,.28,"white");}
    }else if(kind==="Nitrogen") dot(0,0,.78,gold);
    else if(kind==="Amino acid"){
      dot(-1,0,.64,gold);dot(0,0,.6,"#a4b2bc");dot(0,-1,.6,teal);dot(1,.15,.61,coral);
      if(s===cell&&t<.22)dot(-2.2,-.6,.48,blue);
    }else{
      const n=kind==="Peptide"?2:Math.round(2+7*smooth(.46,.93,t));
      for(let i=-n;i<=n;i++){
        const a=i*.68;
        dot(a,.59*Math.sin(a*1.7),.48,i===0?gold:[teal,blue,coral][Math.abs(i)%3]);
      }
    }
    ctx.restore();
  }
  scenes.forEach((s,i)=>{
    s.travellerSize=[.014,.017,.017,.038,.023,.02,.023,.038][i];
    s.drawTraveller=(ctx,q)=>mark(ctx,q,s);
  });
  const phase=t=>form(scenes[ride.sceneAt(t)],ride.local(t));
  const names=["Jejunum","Villus","Brush border","Gut cell","Villus blood","Portal vein","Sinusoid","Liver cell"];
  return Object.assign(ride,{phase,urea:false,choose:on=>{ride.urea=on;},
    places:[{at:entry,name:"Liver"}],links:()=>[[gut,line[0]]],
    gauge:t=>({label:names[ride.sceneAt(t)],text:phase(t),share:t/ride.end,colour:gold}),
    state:t=>["Gold marks nitrogen","Gold marks nitrogen","Peptide → amino acid","Blue · sodium","Blood capillary · lymph bypassed","Small veins skipped","Lobule · portal side toward centre",ride.urea?"Nitrogen → urea":"Amino acid → blood protein"][ride.sceneAt(t)],
    timeText:(t,speed)=>"Illustrative timing · slowed "+Math.round(30/speed)+" times"
  });
})();
