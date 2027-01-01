// Gut and kidney outlines in one schematic map. Dotted routes omit the
// intervening circulation, including the lungs and repeated trips to the liver.
function drugModel(node,{onDraw}){
  return stillModel(node,{onDraw,cam:{yaw:-10,pitch:9,c:[285,93,0],r:280},
    names:[["Liver",[135,183,0],-1],["Gut",[217,-74,0],-1],["Kidney",[464,118,0],1],["Heart",[327,260,0],1]],
    build({pipe,sheet,thin}){
      pipe(thin(GutShape.small,6),()=>11,9,[220,138,99]);
      const liver=samplePath(GutShape.TR.liver,16).slice(0,-1).map(([x,y])=>[x,310-y]);
      const kidney=Array.from({length:36},(_,j)=>{
        const [x,y]=KidneyShape.edge(j*Math.PI/18);return [445-.27*x,115+.27*y];
      });
      function organ(edge,x,y,col){
        const layers=[-27,-17,0,17,27];
        sheet(layers.map((z,i)=>edge.map(([a,b])=>{
          const k=[.01,.8,1,.8,.01][i];return [lerp(x,a,k),lerp(y,b,k),z];
        })),col,layers.map(z=>[x,y,z]));
      }
      organ(liver,170,168,[181,83,74]);organ(kidney,445,115,[178,86,99]);
      const heart=Array.from({length:32},(_,i)=>{const a=i*Math.PI/16;return [322+34*Math.cos(a)+12*Math.sin(a),245+42*Math.sin(a)];});
      organ(heart,322,245,[206,79,86]);
      pipe(trip.lines[2],()=>6,9,[109,132,203]);
      pipe([[166,188,30],[214,233,12],[297,245,21]],()=>5,8,[116,136,188]);
      pipe([[323,260,25],[372,276,24],[391,129,28],[433,116,29]],()=>6,9,[218,87,86]);
    }});
}
const ride=window.__ride=stageRide(trip,{
  colours:()=>({deep:[49,22,47],marker:R3D.rgb(trip.parent),villus:[239,155,117],contents:[238,194,126],crypt:[166,76,73],strand:[241,194,147]}),
  outside:drugModel,show:Recording.show,map:{x:0,y:0,size:100,view:{yaw:0,pitch:0},moment:0,body(){}}
},{texts:STOPS,title:"An oral drug",state:trip.state,gauge:trip.gauge});
const {inside,outside}=ride;
RideHost?.ready(ride,trip);
rideFull(ride);
const compare=document.createElement("a"),changed=ride.changed;
compare.id="compareDrug";
compare.textContent=trip.dig?"Compare propranolol":"Compare digoxin";
document.querySelector("#ride").append(compare);
ride.changed=()=>{
  changed();
  compare.href=(trip.dig?"#propranolol/":"#digoxin/")+ride.t.toFixed(7);
};
addEventListener("hashchange",()=>location.reload());
const seek=Number(location.hash.split("/")[1]);
if(Number.isFinite(seek)&&seek>0){ride.intro(false);ride.to(seek);}
ride.sync();ride.draw();
