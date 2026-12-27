// The lab sarcomere's 2.85 µm resting span, 1.6 µm myosin and 1.32 µm actin.
// The map enlarges the overlap on its right, one unit per 0.25 µm.
function sarcomere(node,{onDraw}){
  return stillModel(node,{onDraw,cam:{yaw:-14,pitch:16,c:[-2,0,0],r:6.8},
    names:[["Ca²⁺ store",[.4,.7,0],1],["Actin",[2,-.12,0],1],["Myosin",[-3,-.53,0],-1]],
    build({pipe}){
      for(const side of [-1,1]){
        const end=-2+5.7*side;
        pipe([[end,-1,0],[end,1,0]],()=>.12,10,[200,129,107]);
        for(const z of [-.6,0,.6])pipe([[end,-.12,z],[end-side*5.28,-.12,z]],()=>.09,8,[238,116,100]);
      }
      for(const z of [-.3,.3])pipe([[-5.2,-.53,z],[1.2,-.53,z]],()=>.16,10,[145,100,210]);
      pipe([[-1.4,.72,0],[1.4,.72,0]],()=>.2,12,[68,146,199]);
    }});
}
const ride=window.__ride=stageRide(trip,{
  colours:()=>({deep:[49,22,47],marker:[61,241,222]}),outside:sarcomere,
  map:{x:-25,y:-25,size:150,view:{yaw:0,pitch:0,r:3.1,c:[0,0,0]},moment:0,body(){}}
},{texts:STOPS,title:"Calcium in a twitch",state:()=>"One skeletal muscle twitch",gauge:trip.gauge});
const {inside,outside}=ride;
RideHost?.ready(ride,trip);
rideFull(ride);
