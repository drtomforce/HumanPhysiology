// One surviving parent molecule. The extraction fraction describes the whole
// portal input, separate from the path of this selected molecule.
const trip=(()=>{
  const dig=location.hash.startsWith("#digoxin"),name=dig?"digoxin":"propranolol";
  const X=dig?2:203,Q=87,extracted=Math.round(100*X/(Q+X)); // pharmacology.html, baseline clH / Q
  const parent=dig?"#d1a2ff":"#77baff",product="#ffd365";
  const {fixed,place,tube,within}=Rooms;
  const villi=villiTrip({id:"villi",seconds:15,colour:"villus",stops:()=>[{id:"villi",t:0,still:.28}]});
  const gut=Molecules.trip({length:5,end:.5,keys:[[0,0],[.5,1]],
    sheets:[{z:-1.6,hole:.22},{z:-3.6,hole:.22}],
    fluids:[[-1.6,"#efb677"],[-3.6,"#ac5968"],[-99,"#d68272"]],
    proteins:wave=>Array.from({length:12},(_,i)=>{
      const p=wave(-1.6),a=i*2.4;
      p[0]+=.56*Math.cos(a);p[1]+=.56*Math.sin(a);
      return Molecules.protein(p,.14,[[0,0,0,1,"#369d99"],[0,0,1,.95,"#87dcc7"]],.06);
    }),stops:[{id:"absorb",t:0,still:.23}]});
  // A sinusoid or vessel with cells drifting past the camera. The liver
  // plates face the blood. A second visit shows transformation in close-up.
  function channel(id){
    const hepatic=id==="first"||(!dig&&id==="later"),arterial=id==="systemic";
    const hull=tube([[0,0,2],[0,0,0],[0,0,-2],[0,0,-4],[0,0,-6]],u=>.002+.92*Math.sin(Math.PI*u)**.38,14,14);
    const path=Ride.makePath([0,-1,-2,-3,-4].map(z=>fixed([0,0,z])),place);
    const position=t=>.8+5.6*t;
    function sprites(t){
      const list=[],z=-position(t);
      function add(x,y,d,size,colour,alpha=1){
        if(d>z+.66||!alpha)return;
        list.push({p:[x,y,d],room:id,size,through:true,paint(ctx,q){
          const a=alpha*smooth(.06,.34,q.d)*(1-smooth(1.7,3.8,q.d));
          if(!a)return;
          if(colour)Molecules.ball(ctx,q.x,q.y,q.r,colour,a);
          else {ctx.globalAlpha=a;Cells.paintCell(ctx,q,arterial?Cells.ARTERIAL:Cells.VENOUS,d+2*t,.73);ctx.globalAlpha=1;}
        }});
      }
      for(let j=0;j<28;j++){
        const a=j*2.4+t,r=.29+.21*mulb(j);
        add(r*Math.cos(a),r*Math.sin(a),-.56-j*.16-t,.113,null);
      }
      if(hepatic)for(let j=0;j<16;j++)for(const side of [-1,1]){
        const d=-.45-.29*j;
        add(.76*side,0,d,.29,"#ed997a");add(.59*side,0,d,.1,"#955786");
      }
      if(id==="first")for(let j=0;j<18;j++){
        const a=j*2.4,u=smooth(.03,.44,t),taken=mulb(j+81)<extracted/100;
        add(lerp(.23*Math.cos(a),taken?(j%2?.58:-.58):.25*Math.cos(a),u),.21*Math.sin(a),z-.16-.06*j,.042,parent,taken?1-smooth(.34,.48,t):1);
      }
      if(id==="later"&&!dig)for(let j=0;j<12;j++){
        const a=j*Math.PI/6;
        add(.22*Math.cos(a),.22*Math.sin(a),-2.2,.087,j%2?"#7ed8ca":"#599d99");
      }
      return list;
    }
    return {start:0,end:.5,lag:.7,position,path,place,up:[0,1,0],rest(){},pose(){},doors:[],portals:[],
      stops:[{id,t:0,still:id==="later"?.41:.27}],roomAt:()=>id,rooms:[{id,meshes:[hull.mesh],
      colour:()=>hepatic?[174,89,85]:arterial?[193,63,74]:[130,69,106]}],clearance:(_,p)=>within(hull.axis,p),sprites};
  }
  // Approach the receptor or pump from outside, then leave on the blood side.
  const target=Molecules.trip({length:4.7,end:.5,keys:[[0,0],[.29,.57],[.5,.57]],
    sheets:[{z:-3.4,hole:.39}],fluids:[[-3.4,"#bc7764"],[-99,"#573751"]],
    proteins:wave=>Array.from({length:8},(_,i)=>{
      const p=wave(-3.4),a=i*Math.PI/4;
      p[0]+=.3*Math.cos(a);p[1]+=.3*Math.sin(a);
      return Molecules.protein(p,.142,[[0,0,0,1,"#357e91"],[0,0,1,.95,"#69dfcc"],[0,0,-1,.95,"#519bab"]],0);
    }),stops:[{id:"target",t:0,still:.32}]});
  const scenes=[villi,gut,channel("portal"),channel("first"),channel("systemic"),target,channel("later"),Vessels.filter()];
  // Body journey leg durations, in seconds, starting just after dissolution.
  const durations=[dig?1800:1350,dig?1800:1350,6,30,8,dig?43210:11700,dig?144000:28806,dig?15:22];
  let elapsed=1208;
  const journey=joinScenes(scenes.map((trip,i)=>{
    const part={trip,real:elapsed,lasts:durations[i]};elapsed+=part.lasts;return part;
  }));
  const changed=t=>!dig&&t>=3.25;
  const phase=t=>changed(t)?"Metabolite":dig?"Digoxin":"Propranolol";
  scenes.forEach((s,i)=>{
    s.travellerSize=i===0?.016:i===7?.03:.038;
    s.drawTraveller=(ctx,{x,y,r,t})=>{
      const converted=changed(journey.parts[i].from+t);
      ctx.save();ctx.translate(x,y);ctx.rotate(.2*Math.sin(6*t));
      ctx.beginPath();ctx.arc(0,0,1.95*r,0,7);ctx.fillStyle="#211831d9";ctx.fill();
      ctx.strokeStyle="#fff6d8";ctx.lineWidth=1.6;ctx.stroke();
      const n=converted?3:dig?5:6;
      for(let k=0;k<n;k++){
        const a=k*2*Math.PI/n;
        Molecules.ball(ctx,r*Math.cos(a),r*Math.sin(a),r*.62,converted?product:parent);
      }
      if(dig||converted)Molecules.ball(ctx,0,0,.53*r,converted?"#fff1c7":"#f2ceff");
      ctx.restore();
    };
  });
  const start=[285,15,34],liver=[157,163,40],heart=[326,248,32],kidney=[441,126,40];
  const lines=[[start,[272,19,32]],[[272,19,32],[263,25,32]],[[263,25,32],[234,68,31],[193,109,32],[171,140,38]],
    [[171,140,38],liver],[[302,266,25],heart],[heart,dig?[353,215,34]:[336,238,34]],
    dig?[[363,174,34],[400,138,39]]:[liver,[170,195,32]],[kidney,[451,117,43]]];
  scenes.forEach((s,i)=>{
    const line=lines[i];
    s.map={line,at(t){
      const u=clamp(t/s.end)*(line.length-1),k=Math.min(line.length-2,Math.floor(u));
      return line[k].map((x,j)=>lerp(x,line[k+1][j],u-k));
    }};
  });
  const locations=["Villi","Gut cell","Portal vein","First pass","Artery",dig?"Muscle":"Heart",dig?"Blood":"Liver","Filter"];
  return Object.assign(journey,{dig,name,parent,phase,lines,extracted,
    links:()=>[3,5,6].map(i=>[lines[i].at(-1),lines[i+1][0]]),
    gauge:t=>({label:locations[journey.sceneAt(t)],text:phase(t),share:t/journey.end,colour:changed(t)?product:parent}),
    state:t=>journey.sceneAt(t)===3?extracted+"% of portal input removed":"Example journey · enlarged marker",
    timeText(t,speed){
      const sec=journey.clock(t),rate=journey.parts[journey.sceneAt(t)].rate*speed/30;
      return Math.floor(sec/3600)+" h "+Math.floor(sec/60)%60+" min · "+(rate>=1?rate.toFixed(2)+" times faster":"slowed "+(1/rate).toFixed(2)+" times");
    }});
})();
