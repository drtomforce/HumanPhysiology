// Single stimulus. The coupling equations and seeded generator come from lab/muscles/simulation.js.
const Recording=(()=>{

const seeded = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const DEFAULTS={atp:100,mh:false,dan:false};
const SLOW = 20;
const CA_REST = .05, CA_REL = 2.2, SERCA_V = 150, SERCA_K = .35;
function ecConsts(p){
  const a = clamp(p.atp / 100), mh = p.mh && !p.dan;
  return {
    a, atpF: a / (a + .05) * 1.05,                                /* ATP binding slows only when ATP is very low */
    rel: CA_REL * (p.dan ? .55 : 1),                              /* dantrolene also blunts normal release */
    leak: (mh ? 130 : p.mh && p.dan ? 6 : 3) * (p.atp < 100 ? 1 + (1 - a) * .5 : 1),                      /* µM/s through RyR1 */
    serca: SERCA_V * Math.pow(a, .5),
    f1: 40, g1: 20, k2: 30, k3: 50, k4: 150
  };
}
const tnOn = ca => Math.pow(ca, 3) / (Math.pow(ca, 3) + Math.pow(.8, 3));
/* one step of the coupling chain (dt in physiological seconds); s = {ca, th, D, A1, A2, R, rel} */
function ecStep(s, K, dt, spike){
  if (spike) s.rel += K.rel;
  const r = s.rel * Math.min(1, dt / .002); s.rel -= r;                     /* release over ~2 ms */
  const pump = K.serca * s.ca * s.ca / (s.ca * s.ca + SERCA_K * SERCA_K);
  s.ca = clamp(s.ca + r + (K.leak - pump) * dt, .01, 12);
  s.th += (tnOn(s.ca) - s.th) * Math.min(1, dt / .006);
  const dA1 = K.f1 * s.th * s.D - K.g1 * s.A1, dA2 = K.k2 * s.A1, dR = K.k3 * s.A2, dD = K.k4 * K.atpF * s.R;
  s.D += (dD - dA1) * dt; s.A1 += (dA1 - dA2) * dt; s.A2 += (dA2 - dR) * dt; s.R += (dR - dD) * dt;
  const sum = s.D + s.A1 + s.A2 + s.R; s.D /= sum; s.A1 /= sum; s.A2 /= sum; s.R /= sum;
  s.atpUse = dD + pump / 2;                                              /* per head per s: cycling + 1 ATP per 2 Ca²⁺ pumped (scaled) */
  return s;
}
const FORCE_R = .1;                                                     /* a rigor bridge bears less strain than one after a stroke */
/* steady state at full activation and normal ATP, to scale force to 100% */
const XB_NORM = (() => { const K = ecConsts(DEFAULTS), s = { ca: 3, th: 1, D: 1, A1: 0, A2: 0, R: 0, rel: 0 }; for (let i = 0; i < 4000; i++){ s.ca = 3; ecStep(s, { ...K, leak: 0, serca: 0 }, .0005, false); } return { force: s.A2 + FORCE_R * s.R, att: s.A1 + s.A2 + s.R, atp: s.atpUse }; })();
function ecInit(K){
  const s = { ca: CA_REST, th: 0, D: 1, A1: 0, A2: 0, R: 0, rel: 0, atpUse: 0 };
  for (let i = 0; i < 6000; i++) ecStep(s, K, .0005, false);
  return s;
}

  const K=ecConsts(DEFAULTS), s=ecInit(K), frames=[], random=seeded(11);
  // Same eight heads and transition rates as animateEc. Use fixed 0.5 ms steps so seeking is reversible.
  const heads=Array(8).fill("D");
  let off=0;
  for(let i=0;i<=400;i++){
    frames.push({ca:s.ca,th:s.th,heads:heads.slice(),length:2.85+.55*off/60});
    ecStep(s,K,.0005,i===0);
    let strokes=0;
    heads.forEach((st,j)=>{
      const rate=st==="D"?K.f1*s.th:st==="A1"?K.k2+K.g1:st==="A2"?K.k3:K.k4*K.atpF;
      if(random()<1-Math.exp(-rate*.0005)){
        heads[j]=st==="D"?"A1":st==="A1"?(random()<K.k2/(K.k2+K.g1)?"A2":"D"):st==="A2"?"R":"D";
        if(heads[j]==="A2")strokes++;
      }
    });
    off=clamp(off-strokes*4+(heads.every(h=>h==="D") ? .01*25 : 0),-60,0);
  }
  const clock=Ride.curve([[-.2,-3.3],[0,-2.1],[.35,0],[.65,2],[.95,5],[1.25,10],[1.65,20],[2,40],[2.35,80],[2.7,200],[3,300]]);
  // Interpolate between samples for the camera, retaining discrete chemical states.
  function at(t){
    const u=clamp(clock(t)*2,0,400),a=frames[Math.floor(u)],b=frames[Math.ceil(u)];
    const sample=k=>lerp(a[k],b[k],u%1);
    return {ca:sample("ca"),th:sample("th"),length:sample("length"),heads:a.heads};
  }
  return {at,clock,show(t){this.current=at(t)}};
})();
