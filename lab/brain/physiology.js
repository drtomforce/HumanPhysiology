// Simulation equations from organs/brain.html. Keep in sync with the deep dive.
const STROKE_REGIONS = {
  mcaL: ["motor", "sensory", "broca", "wernicke", "auditory", "basal"], acaL: ["prefrontal", "cingulate"],
  pcaL: ["visual", "hippocampus", "thalamus"], basilar: ["brainstem", "cerebellum", "visual", "thalamus", "hippocampus"], icaL: [], none: []
};
/* below ~32 mL/100 g/min the cortex quietens; below ~12 it falls silent */
const flowFactor = () => clamp((cbfNow() - 12) / 20);
const SEG_L = {
  ica: ["M352 214 C346 200 338 186 334 168", 7], a1: ["M334 168 C320 150 306 136 298 120", 5], a2: ["M298 120 C300 90 304 60 312 22", 5],
  m1: ["M334 168 C380 166 420 160 452 150 C480 140 500 126 524 104", 6], pcom: ["M334 168 C338 196 340 222 340 250", 3],
  p1: ["M280 262 C300 256 322 252 340 250", 5], p2: ["M340 250 C380 254 420 270 452 296 C474 314 492 334 506 356", 5],
  v: ["M320 420 C306 408 292 398 280 386", 6]
};
const SEG_PART = { ica: "ica", a1: "aca", a2: "aca", m1: "mca", pcom: "pcom", p1: "pca", p2: "pca", v: "vertebral", acom: "acom", bas: "basilar" };
const FLOW0 = { icaL: 250, icaR: 250, a1L: 90, a1R: 90, acom: 0, a2L: 90, a2R: 90, m1L: 160, m1R: 160, pcomL: 0, pcomR: 0, p1L: 70, p1R: 70, p2L: 70, p2R: 70, bas: 200, vL: 100, vR: 100 };
const STROKES = {
  none: { flow: {}, isch: [], terr: null, loss: 0 },
  mcaL: { flow: { m1L: 0, icaL: 90 }, isch: ["m1L"], clot: ["m1L", .3], terr: "mca", loss: .2 },
  acaL: { flow: { a2L: 0, a1L: 0, icaL: 160 }, isch: ["a2L"], clot: ["a2L", .3], terr: "aca", loss: .06 },
  pcaL: { flow: { p2L: 0, p1L: 0, bas: 130, vL: 65, vR: 65 }, isch: ["p2L"], clot: ["p2L", .25], terr: "pca", loss: .08 },
  basilar: { flow: { bas: 0, vL: 30, vR: 30, p1L: 0, p1R: 0, pcomL: 70, pcomR: 70, icaL: 320, icaR: 320 }, isch: ["bas"], clot: ["bas", .45], terr: "bas", loss: .1 },
  icaL: { flow: { icaL: 0, icaR: 410, a1R: 250, acom: 160, a1L: -70, pcomL: -90, p1L: 160, bas: 290, vL: 145, vR: 145 }, isch: ["icaL"], clot: ["icaL", .4], terr: null, loss: 0, watershed: true }
};
const co2f = P => .35 + 1.3 / (1 + Math.exp(-(P - 40) / 12));
const limits = htn => htn ? [95, 185] : [60, 150];
function cbf100(map, co2, htn, metab = 1){
  const [LL, UL] = limits(htn), P = 50 * metab * co2f(co2);
  if (map < LL) return P * Math.max(0, (map - 20) / (LL - 20));
  if (map > UL) return P + .45 * (map - UL);
  return P;
}

const deficits={"none": [], "mcaL": ["Weak right face and arm", "Numb right face and arm", "Trouble speaking or understanding words (aphasia)", "Can’t see to the right in both eyes", "Eyes look towards the left"], "acaL": ["Weak and numb right leg", "Lack of drive or motivation", "Trouble controlling the bladder"], "pcaL": ["Can’t see to the right in both eyes", "Trouble reading", "Numbness from the thalamus", "Memory problems"], "basilar": ["Dizziness and loss of balance", "Double vision", "Weakness on both sides", "Trouble swallowing and speaking", "Drowsiness or coma"], "icaL": ["Often none if the circle is complete", "At risk: the borders between territories (watershed zones)"]};
const field=experiment.field;
const stroke=field("stroke","Block an artery",{none:"None",mcaL:"Left middle cerebral",acaL:"Left anterior cerebral",pcaL:"Left posterior cerebral",basilar:"Basilar",icaL:"Left internal carotid"},"none");
const mapControl=field("map","Mean pressure",[30,200,1],90,"mmHg");
const carbon=field("co2","Arterial CO₂",[15,80,1],40,"mmHg");
const htn=field("htn","Chronic hypertension",null,false);
const vessels=field("vessels","Circle of Willis",null,false);
stroke.oninput=()=>vessels.checked=true;
let flow=50;
const cbfNow=()=>flow;
function affected(region,left=true){
  return (left || stroke.value==="basilar") && STROKE_REGIONS[stroke.value].includes(region);
}
// Shared junctions in brain coordinates. Positive z is the patient's left.
// Path order follows the signed flow table, including right-to-left ACom.
const arteries=[];
function artery(id,width,...points){
  const xyz=new Float32Array(63), last=points.length-1, steps=20/last;
  for(let i=0;i<last;i++){
    const a=points[i], b=points[i+1];
    for(let j=0;j<steps;j++){
      xyz.set(R3D.catmull(points[i-1]||a,a,b,points[i+2]||b,j/steps),3*(i*steps+j));
    }
  }
  xyz.set(points[last],60);
  arteries.push({id,width,xyz,cp:new Float32Array(63),sp:new Float32Array(42)});
}
const anteriorL=[-98,-53,15], anteriorR=[-98,-53,-15];
const apex=[-3,-75,0], confluence=[26,-177,0];
for(const side of [1,-1]){
  const branch=(id,...points)=>artery(id+(side===1?"L":"R"),SEG_L[id][1],...points);
  const anterior=side===1?anteriorL:anteriorR;
  const fork=[-52,-65,side*46], origin=[-38,-83,side*46], posterior=[23,-76,side*48];
  // PCom leaves the supraclinoid ICA before its ACA/MCA bifurcation.
  branch("ica",[-12,-165,side*79],[-22,-120,side*67],[-46,-102,side*54],origin,fork);
  branch("a1",fork,[-74,-61,side*25],anterior);
  branch("a2",anterior,[-135,-32,side*13],[-176,12,side*16]);
  branch("m1",fork,[-48,-56,side*100],[-91,5,side*137]);
  branch("pcom",origin,[-7,-87,side*40],posterior);
  branch("p1",apex,[3,-78,side*27],posterior);
  branch("p2",posterior,[73,-66,side*95],[148,-22,side*107]);
  branch("v",[52,-206,side*29],[38,-193,side*18],confluence);
}
artery("acom",3.5,anteriorR,anteriorL);
artery("bas",7,confluence,[5,-125,0],apex);
function drawBlood(ctx,scene,t,scale){
  ctx.save();
  ctx.lineCap="round";
  const S=STROKES[stroke.value];
  const size=scale*clamp(Math.sqrt(flow/50),.45,1.5);
  ctx.lineJoin="round";
  // Outline the entire network first so a border never cuts across a junction.
  for(let pass=0;pass<2;pass++) for(const a of arteries){
    const p=a.sp;
    if(!pass) scene.xform(a.xyz,a.cp,p,21,false);
    ctx.beginPath();
    ctx.moveTo(p[0],p[1]);
    for(let i=2;i<42;i+=2) ctx.lineTo(p[i],p[i+1]);
    ctx.lineWidth=Math.max(2.4,a.width*size)+(pass?0:2);
    ctx.strokeStyle=!pass?"#fff4decc":S.isch.includes(a.id)?"#46284b":"#aa1c31";
    ctx.stroke();
  }
  // Zero net flow stops the marker, leaving the communicating vessel open.
  for(const a of arteries){
    const p=a.sp,q=S.flow[a.id]??FLOW0[a.id];
    if(q && flow>0){
      const u=((t*q*flow/10000)%1+1)%1*20,i=Math.floor(u)*2;
      ctx.fillStyle="#fff4d7";
      ctx.beginPath();ctx.arc(lerp(p[i],p[i+2],u%1),lerp(p[i+1],p[i+3],u%1),clamp(a.width*size*.29,.75,2),0,TAU);ctx.fill();
    }
    if(S.clot?.[0]===a.id){
      const k=Math.round(S.clot[1]*20)*2;
      ctx.beginPath();ctx.arc(p[k],p[k+1],6,0,TAU);ctx.fillStyle="#24142c";ctx.fill();
      ctx.strokeStyle="white";ctx.lineWidth=1.5;ctx.stroke();
    }
  }
  ctx.restore();
}
function updateBrain(){
  const m=MET[state],remaining=1-STROKES[stroke.value].loss;
  flow=cbf100(+mapControl.value,+carbon.value,htn.checked,m.cbf);
  $("output").textContent="Brain blood flow · "+Math.round(flow*14*remaining)+" mL/min";
  const stats={"Perfusion":flow.toFixed(1)+" mL/100 g/min","Oxygen use":Math.round(50*m.o2*remaining)+" mL/min","EEG":m.band+" · "+m.hz+" Hz"};
  if(experiment.compare) stats["Healthy flow"]=Math.round(700*m.cbf)+" mL/min";
  const message=stroke.value==="icaL"?"The communicating arteries reroute flow in this complete circle.":stroke.value==="none"?"Compare pressure and CO₂ effects during wakefulness and sleep.":"Purple marks affected sites. Possible deficits include "+deficits[stroke.value].join(", ").toLowerCase()+".";
  experiment.report(stats,message+(vessels.checked?" The vessels show through the brain. Rotate below to see the ring.":""));
}
const EEG=createEEG();
const trace=document.createElementNS("http://www.w3.org/2000/svg","svg");
trace.setAttribute("viewBox","0 0 640 98");
trace.setAttribute("aria-label","Simulated EEG for the selected sleep or waking stage, most recent ten seconds");
trace.innerHTML='<text x="0" y="12" font-size="12" fill="currentColor">EEG · 10 seconds</text><path fill="none" stroke="currentColor" stroke-width="1"/>';
brainSvg.after(trace);
let lastStage="",lastTrace=-1;
function eegTrace(dt,t){
  if(lastStage!==state){EEG.prime(state);lastStage=state;lastTrace=-1}
  EEG.advance(dt,state);
  if(t-lastTrace<.09) return;
  lastTrace=t;
  const b=EEG.buf;
  let d="";
  for(let i=0;i<EEG_N;i+=2) d+=(i?"L":"M")+(i*640/EEG_N)+" "+(55-b.eeg[(i+b.i)%EEG_N]*.24).toFixed(1);
  trace.lastChild.setAttribute("d",d);
}
