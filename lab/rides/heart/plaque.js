/* Magnified LAD segment. Rings, cells and the inset share one eccentric lumen.
   The 30-year trajectory is illustrative. The last interval holds the calendar
   still to contrast a cap that stays intact with a superimposed acute thrombus. */
const Plaque = (() => {
  const { fixed, place, quads, grain, sign } = Rooms;
  const R=.48, N=26, TAU=2*Math.PI, end=3.8;
  let rupture=location.hash==="#rupture", sten=0, clot=0;
  const years=t=>Math.min(30,t*10), growth=t=>.61*Math.pow(smooth(0,3,t),1.23);
  const thrombus=t=>rupture?smooth(3.37,3.71,t):0;
  const profile=z=>1-smooth(0,.84,Math.abs(z));
  const capZ=z=>1-smooth(0,.35,Math.abs(z));
  const bend=z=>.31*Math.max(0,z-1.25)**2;
  const rings=[-4,-3,-2,-1.7,-1.35,-1.08,-.9,...Array.from({length:25},(_,i)=>(i-12)/15),.95,1.2,1.5,1.85,2.2,2.55,2.9,3.25,3.6];
  const pts=[], bands=[], gold=[246,176,77], ivory=[251,221,167], dark=[120,28,44];
  for(const z of rings){
    const radius=R*(Math.abs(z)>=3 ? .98*(1-smooth(3,3.6,Math.abs(z)))+.001 : 1);
    const row={z,radius,base:bend(z), bulge:profile(z),tear:capZ(z),points:[]};
    for(let j=0;j<N;j++){
      const a=j*TAU/N, x=Math.cos(a), y=Math.sin(a);
      const q=fixed([row.base+radius*x,radius*y,-z]);
      pts.push(q); row.points.push({q:q.fixed,x,y});
    }
    bands.push(row);
  }
  const faces=quads(rings.length-1,N);
  const mesh={pts,faces,grain:grain(faces.length),sign:sign(pts,faces,(f,c)=>[bend(-c[2]),0,c[2]])};
  const paint=faces.map((f,i)=>{
    const z=(rings[Math.floor(i/N)]+rings[Math.floor(i/N)+1])/2;
    const a=TAU*(i%N+.5)/N;
    return { weight:profile(z)*(.5+.5*Math.cos(a)), tear:capZ(z), shade:mulb(i*13+1), col:[0,0,0] };
  });
  mesh.colour=(_,i)=>paint[i].col;
  function pose(t){
    sten=growth(t); clot=thrombus(t);
    for(const b of bands){
      const p=sten*b.bulge, k=clot*b.tear, radius=b.radius*(1-p)*(1-.999*k);
      for(const v of b.points){
        v.q[0]=b.base-R*p+radius*v.x;
        v.q[1]=radius*v.y;
      }
    }
    for(const f of paint){
      const a=smooth(.008,.16,sten*f.weight)*(1-smooth(.83,1,f.weight)*.14);
      const c=smooth(.01,.25,clot*f.tear), cap=smooth(.16,.42,sten)*(.38+.23*f.shade);
      for(let j=0;j<3;j++){
        const tissue=lerp(gold[j],ivory[j],cap);
        f.col[j]=lerp(lerp(wall[j],tissue,a),dark[j]*(.75+.48*f.shade),c);
      }
    }
  }
  const wall=[207,106,99];
  // The lens and its focus stay upstream, even when the lumen closes.
  const path=Ride.makePath([-2.3,-1.8,-1.3,-.88,-.54].map(z=>fixed([0,0,-z])),place);
  const position=t=>.42+.86*smooth(0,2.65,t), lag=.38;
  const clearance=(_,p)=>{
    const z=-p[2], k=sten*profile(z);
    return R*(1-k)*(1-.999*clot*capZ(z))-Math.hypot(p[0]-bend(z)+R*k,p[1]);
  };
  const cells=Array.from({length:29},(_,i)=>{
    const a=mulb(6*i+1)*TAU, r=.68*Math.sqrt(mulb(6*i+2));
    return {p:[0,0,0], room:"lad", size:.034, x:r*Math.cos(a), y:r*Math.sin(a), offset:mulb(6*i+3),
      paint(ctx,q){ if(q.r>.1) Cells.paintCell(ctx,q,Cells.ARTERIAL,a+this.time*2,.68+.23*Math.cos(a+this.time*5)); }};
  });
  function sprites(t){
    const eye=position(t)-lag-2.3;
    const travel=t>3.37 && rupture ? 3.37+.34*(1-Math.pow(1-clamp((t-3.37)/.34),2))/2 : t;
    for(const c of cells){
      const z=4.4*((c.offset+travel*2.35)%1)-2.4, k=sten*profile(z);
      const radius=R*(1-k)*(1-.999*clot*capZ(z));
      c.p[0]=bend(z)-R*k+radius*c.x; c.p[1]=radius*c.y; c.p[2]=-z;
      c.time=travel; c.size=.04*smooth(.16,.52,z-eye)*(1-smooth(1.05,1.65,z))*(1-smooth(.5,.97,clot*capZ(z)));
    }
    return cells;
  }
  // Coordinates from the LAD course in coronary.js, before its septal turn.
  const line=[[.57,.1,.45],[.64,.04,.57],[.67,-.06,.67],[.65,-.18,.75],[.61,-.29,.78]];
  const stops=["lad","ldl","foam","plaque","cap","reserve","demand","outcome"].map((id,i)=>({
    id,t:i===7?3.32:i*.5,still:i===7?end:i*.5
  }));
  return { start:0,end,stops,lag,path,place,position,pose,rest:()=>pose(0),clearance,up:[0,1,0],
    doors:[],portals:[],rooms:[{id:"lad",meshes:[mesh],colour:()=>wall,holds:p=>clearance(null,p)}],
    roomAt:()=>"lad",drawTraveller(){},sprites,beatAt:t=>(t*12)%(Recording.beats[1]-Recording.beats[0]),
    map:{line,at:t=>line[1].map((x,i)=>lerp(x,line[2][i],smooth(0,2.65,t)))},
    years,growth,thrombus,choose:on=>{rupture=on;},get rupture(){return rupture;},
    gauge:t=>({label:"LAD",text:thrombus(t)>.99?"Blocked":thrombus(t)>0?"Clot forming":t<.3?"Open lumen":"Plaque in wall",share:growth(t)+(1-growth(t))*thrombus(t),colour:"#cc7535"}),
    timeText:(t,speed)=>"Year "+Math.floor(years(t)+1e-6)+" · "+(t>=3?"Final comparison":+(3/speed).toFixed(2)+" s per year"),
    state:t=>t<3?"Red cells enlarged. Year labels are examples, not predicted milestones.":rupture?"Acute event shown separately from the years of growth.":"Cap intact. Blood can pass through the gap."
  };
})();
