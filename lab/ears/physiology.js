Object.assign(P,DEFAULTS,{sound:"talk"});
const field=experiment.field;
const pitch=field("pitch","Tone",Object.fromEntries(FREQS.map(f=>[f,f+" Hz"])),"1000");
const middle=field("middle","Middle ear",{none:"Healthy",wax:"Wax",effusion:"Fluid",perf:"Perforation",otoscl:"Otosclerosis"},"none");
const pressure=field("pressure","Middle-ear pressure",[-300,200,10],0,"daPa");
const outer=field("outer","Outer hair-cell loss",[0,100,5],0,"%");
const inner=field("inner","Inner hair-cell loss",[0,100,5],0,"%");
const test=field("balance","Balance test",{off:"Off",impR:"Right impulse",impL:"Left impulse",chair:"Rotating chair",hallpike:"Dix–Hallpike",still:"At rest"},"off");
const vestibular=field("vest","Right vestibular function",[0,100,5],100,"%");
const hydrops=field("hydrops","Ménière’s attack",null,false);
const debris=field("debris","BPPV",null,false);
const gaze=document.createElement("div");
gaze.innerHTML='<svg viewBox="0 0 360 82" aria-label="Head velocity and compensatory eye position"><g stroke="currentColor" fill="none"><ellipse cx="70" cy="40" rx="33" ry="17"/><ellipse cx="150" cy="40" rx="33" ry="17"/></g><g fill="#398b89"><circle cx="70" cy="40" r="11"/><circle cx="150" cy="40" r="11"/></g><path stroke="#d16b46" stroke-width="4"/><text x="205" y="46" fill="currentColor" font-size="12">Head velocity</text><text x="110" y="76" text-anchor="middle" fill="currentColor" font-size="11">Eye position</text></svg>';
eFig.after(gaze);
let balanceTime=0;
function updateHearing(){
  Object.assign(P,{me:middle.value,mep:+pressure.value,ohc:+outer.value,ihc:+inner.value,vR:+vestibular.value,menieres:hydrops.checked,bppv:debris.checked});
  const s=Sim.S;
  V.freq=+pitch.value;
  s.C=cochlea(P);
  s.W=wave(P,s.C,V.freq,s.L);
  s.T=test.value==="off"?null:vor(P,test.value,false);
  balanceTime=0; Sim.S.sample=0;
  gaze.hidden=!s.T;
  const stats={"Peak from base":s.W.peakAt+" mm","Fibre response":Math.round(s.W.rate)+" spikes/s","Right threshold":s.C.R[V.freq].ac.toFixed(1)+" dB HL","Tympanogram":s.C.M.tymp};
  if(s.T){
    if(test.value==="hallpike") stats["Vertical eye speed"]=s.T.peakVert.toFixed(1)+" °/s";
    else if(test.value==="still") stats["Slow phase"]=s.T.spv.toFixed(1)+" °/s";
    else stats["VOR gain"]=s.T.gain.toFixed(2);
  }
  if(experiment.compare) stats["Healthy fibre"]=Math.round(wave(DEFAULTS,null,V.freq,s.L).rate)+" spikes/s";
  experiment.report(stats,"Gold marks peak vibration. Higher pitches peak nearer the base. Blue tracks the travelling wave."+(s.T?" The balance test runs in the dark. Compare head velocity with the eye movements below the diagram.":""));
  $("a[href^='closeup']").href="closeup.html?"+new URLSearchParams({freq:V.freq,level:s.L,me:P.me,mep:P.mep,ohc:P.ohc,ihc:P.ihc,menieres:+P.menieres});
}
function balanceStep(dt){
  const b=Sim.S.T;
  if(!b) return;
  balanceTime=(balanceTime+dt/TESTS[test.value].slow)%b.T;
  const i=Math.floor(balanceTime/b.T*b.t.length);
  Sim.S.sample=i;
  gaze.querySelector("g[fill='#398b89']").setAttribute("transform","translate("+clamp(b.pos[i],-20,20)+" "+clamp(-b.vpos[i],-7,7)+")");
  gaze.querySelector("path").setAttribute("d","M260 23h"+clamp(b.H[i]*.42,-86,86));
}
