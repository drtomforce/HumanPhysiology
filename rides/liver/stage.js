const LIVER_D = "M70 150 C60 108 120 70 222 68 C322 64 420 80 500 110 C545 128 562 150 540 166 C500 192 430 206 380 216 C330 228 300 250 250 268 C190 290 120 302 88 270 C60 242 76 192 70 150 Z";
function overview(node,{onDraw}){
  return stillModel(node,{onDraw,cam:{yaw:-10,pitch:14,c:[0,0,0],r:3.3},
    names:[["Liver",[-1.9,-1.47,0],-1],["Blood",[.3,1.3,0],-1],["LAD",trip.lad[2],1]],
    build({pipe,sheet}){
      const shape=samplePath(LIVER_D,26).slice(0,-1);
      const rings=[-.38,-.24,0,.24,.38].map((z,i)=>shape.map(([x,y])=>{
        const k=[.02,.82,1,.82,.02][i];
        return [-.6+k*(x-300)/140,-1-k*(y-176)/140,z];
      }));
      sheet(rings,[185,89,80],rings.map(row=>[-.6,-1,row[0][2]]));
      pipe(trip.liver,()=>.07,9,[112,154,223]);
      pipe(trip.vessel,()=>.15,10,[191,61,73]);
      pipe(trip.lad,()=>.11,9,[226,80,74]);
      pipe(trip.uptake,()=>.06,9,[241,145,86]);
    }});
}
const ride=window.__ride=stageRide(trip,{
  colours:()=>({deep:[56,19,40],marker:[255,216,60]}),outside:overview,show:t=>Recording.show(t),
  map:{x:0,y:0,size:100,view:{yaw:0,pitch:0},moment:0,body(){}}
},{texts:STOPS,title:document.querySelector("h1").textContent,state:trip.state,gauge:trip.gauge});
const {inside,outside}=ride;
RideHost?.ready(ride,trip);
rideFull(ride);
const fates=document.createElement("div");
fates.id="fates";
fates.innerHTML='<button type="button">Liver clearance</button><button type="button">Wall retention</button><a href="../heart/plaque.html#intact">Year 0 → 30</a>';
document.querySelector("#ride").append(fates);
const [liverButton,wallButton,onward]=fates.children,changed=ride.changed;
ride.changed=()=>{
  changed();
  const wall=trip.isWall(),choice=ride.stop===5,last=ride.stop===8;
  liverButton.hidden=!choice&&!(last&&wall);
  wallButton.hidden=!choice&&!(last&&!wall);
  onward.hidden=!last||!wall;
  liverButton.textContent=choice?"Liver clearance":"Compare liver";
  wallButton.textContent=choice?"Wall retention":"Compare wall";
};
function select(wall){
  trip.choose(wall);
  document.querySelector(".ride-map").width=1;
  document.querySelectorAll(".ride-stops button").forEach((b,i)=>b.textContent=STOPS[trip.stops[i].id][0]);
  ride.stop=-1;ride.go(6);
  if(!ride.playing&&!matchMedia("(prefers-reduced-motion: reduce)").matches)ride.toggle();
}
liverButton.onclick=()=>select(false);
wallButton.onclick=()=>select(true);
ride.sync();ride.draw();
