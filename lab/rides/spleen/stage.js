const SPLEEN_D = "M60 150 C70 90 170 60 240 80 C285 92 300 130 285 160 C270 185 230 175 225 200 C220 225 262 235 268 262 C275 300 220 330 150 320 C85 312 50 250 60 150 Z";
const LIVER_D = "M70 150 C60 108 120 70 222 68 C322 64 420 80 500 110 C545 128 562 150 540 166 C500 192 430 206 380 216 C330 228 300 250 250 268 C190 290 120 302 88 270 C60 242 76 192 70 150 Z";
function overview(node,{onDraw}){
  return stillModel(node,{onDraw,cam:{yaw:-9,pitch:9,c:[0,0,0],r:3.1},
    names:[["Spleen",[1.76,.32,0],1],["Liver",[-1.85,.1,0],-1],["Hip marrow",[-.46,-1.92,0],-1],["Heart",[0,1.9,0],-1]],
    build({pipe,sheet}){
      function shell(edge,x,y,col){
        const layers=[-.31,-.2,0,.2,.31];
        sheet(layers.map((z,i)=>edge.map(([a,b])=>{
          const k=[.02,.79,1,.79,.02][i];return [lerp(x,a,k),lerp(y,b,k),z];
        })),col,layers.map(z=>[x,y,z]));
      }
      shell(samplePath(SPLEEN_D,20).slice(0,-1).map(([x,y])=>[1.52+(165-x)/181,.2+(200-y)/181]),1.52,.2,[150,73,109]);
      shell(samplePath(LIVER_D,27).slice(0,-1).map(([x,y])=>[-1.25+(x-300)/232,.04+(176-y)/232]),-1.25,.04,[187,96,79]);
      shell(Array.from({length:28},(_,j)=>{
        const a=j*Math.PI/14;return [.4*Math.cos(a)-.17*Math.sin(a),1.78+.46*Math.sin(a)];
      }),0,1.78,[197,72,83]);
      pipe(trip.lines[0],()=>.081,9,[229,85,80]);
      pipe(trip.lines[2],()=>.067,9,[97,138,197]);
      pipe(trip.lines[1],()=>.062,9,[213,73,89]);
      pipe([[-.95,-1.69,0],[-.44,-1.94,0],[-.25,-2.33,0]],t=>.28-.06*t,12,[233,196,151]);
    }});
}
const ride=window.__ride=stageRide(trip,{
  colours:()=>({deep:[52,20,45],marker:[255,205,94]}),outside:overview,show:Recording.show,
  map:{x:0,y:0,size:100,view:{yaw:0,pitch:0},moment:0,body(){}}
},{texts:STOPS,title:"An ageing red cell",state:trip.state,gauge:trip.gauge});
const {inside,outside}=ride;
RideHost?.ready(ride,trip);
rideFull(ride);
const paths=document.createElement("div"),changed=ride.changed;
paths.id="paths";
paths.innerHTML="<button type='button'>Iron</button><button type='button'>Bilirubin</button>";
document.querySelector("#ride").append(paths);
ride.changed=()=>{
  changed();
  paths.hidden=ride.stop<4;
  Array.from(paths.children).forEach((b,i)=>b.setAttribute("aria-pressed",String(i===Number(trip.isPigment()))));
};
Array.from(paths.children).forEach((b,i)=>b.onclick=()=>{
  trip.select(!!i);
  document.querySelector(".ride-map").width=1;
  document.querySelectorAll(".ride-stops button").forEach((item,k)=>item.textContent=STOPS[trip.stops[k].id][0]);
  ride.stop=-1;ride.go(5);
  if(!ride.playing&&!matchMedia("(prefers-reduced-motion: reduce)").matches)ride.toggle();
});
ride.sync();ride.draw();
