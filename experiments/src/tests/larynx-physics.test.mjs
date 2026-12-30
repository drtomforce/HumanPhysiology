import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";

const code=readFileSync(new URL("../larynx/simulation.js",import.meta.url),"utf8");
const V=runInNewContext(code+"\nVoice");
function solve(id=0, changes={}){
  const p=Object.assign(V.presets[id].slice(),changes);
  return V.solve(V.setup(p,id,0,0));
}
const modal=solve();
const peak=a=>Math.max(...a);
const mean=a=>a.reduce((x,y)=>x+y)/a.length;

test("steady pressure sustains motion with no programmed tension variation",()=>{
  const s=solve(0,{3:0});
  assert(s.on&&s.hz>120&&s.hz<145);
  const maxPhase=h=>{
    const lip=Array.from({length:512},(_,i)=>V.opening(s,i/512,1,h));
    return lip.indexOf(peak(lip));
  };
  assert(maxPhase(0)<maxPhase(1));
  assert(peak(s.pressures)>0);
  assert(peak(s.flows)>0);
  for(let i=0;i<s.flow.length;i++){
    if(s.all[i]===0)assert.equal(s.flow[i],0);
  }
  const off=solve(0,{1:0});
  assert(!off.on&&off.flow.every(v=>v===0)&&V.synth(off,44100).every(v=>v===0));
});

test("the surface aperture agrees with mechanical area at both lips",()=>{
  for(const s of [modal,solve(4),solve(5),solve(0,{23:250,11:143})]){
    for(let i=0;i<512;i+=8){
      const cross=h=>{
        const l=V.opening(s,i/512,1,h),r=V.opening(s,i/512,-1,h);
        let sum=0;
        for(let j=0;j<24;j++){
          const t=(j+.5)/24;
          const gap=V.edge(s,t,1,l,r)+V.edge(s,t,-1,r,l);
          assert(gap>=-1e-6);
          sum+=gap;
        }
        return sum*s.length/24;
      };
      // The mesh interpolates positions and the plots interpolate samples.
      assert(Math.abs(Math.min(cross(0),cross(1))-s.areas[i])<.25);
    }
  }
});

test("swapping tissue controls mirrors the two sides",()=>{
  const r=solve(0,{10:120,12:140,14:110,16:40,23:225});
  const l=solve(0,{11:120,13:140,15:110,17:40,24:225});
  assert(Math.abs(l.hz-r.hz)<.1);
  assert(Math.abs(peak(l.areas)-peak(modal.areas))>1);
  assert(solve(0,{11:145}).hz<modal.hz);
  assert(Math.abs(peak(l.upper)-peak(r.hi))<.01);
  assert(Math.abs(peak(l.upper)-peak(l.hi))>.01);
});

test("pressure direction, registers and time-varying gestures",()=>{
  assert(mean(solve(1).flows)>mean(modal.flows));
  assert(peak(solve(2).pressures)>peak(modal.pressures));
  assert(solve(3).hz>modal.hz&&solve(8).hz<modal.hz);
  for(const id of [6,13])assert(mean(solve(id).flows)<0);
  assert(!solve(9).on);
  const glide=solve(10), cough=solve(11);
  const high=glide.hz;
  assert(V.inspect(glide,.15).hz<high);
  assert(peak(cough.flows)>400);
  assert.equal(peak(V.inspect(cough,.2).flows),0);
});

test("tract adjustments affect the output while leaving the source unchanged",()=>{
  const other=solve(0,{18:12,19:5,20:30,21:16});
  assert.deepEqual(modal.flow,other.flow);
  assert.notDeepEqual(V.synth(modal,44100),V.synth(other,44100));
  assert.deepEqual(V.synth({...modal,source:1},44100),V.synth({...other,source:1},44100));
});

test("high drive, asymmetric stiffness and extreme pitch produce finite samples",()=>{
  for(const pitch of [70,370])for(const adduction of [0,100]){
    const s=solve(10,{0:pitch,1:20,2:adduction,3:5,4:100,9:100,
      10:60,11:200,12:200,13:60,14:200,15:60,16:0,17:100,23:300});
    for(const values of [s.lo,s.hi,s.left,s.upper,s.all,s.flow,s.contact])
      assert(values.every(Number.isFinite));
    assert(V.synth(s,44100).every(x=>Math.abs(x)<1));
  }
});
