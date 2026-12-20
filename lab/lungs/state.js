const $ = selector => document.querySelector(selector);
const clamp = (x,a=0,b=1) => Math.min(b,Math.max(a,x));
const lerp = (a,b,t) => a+(b-a)*t;
const NS = "http://www.w3.org/2000/svg";
function el(tag, attrs, parent) {
  const node=document.createElementNS(NS,tag);
  for (const key in attrs) node.setAttribute(key,attrs[key]);
  parent.appendChild(node);
  return node;
}
const O = {
  bindParts(svg) {
    svg.addEventListener("click", e => {
      const id=e.target.dataset.part;
      if (id && $("#part option[value="+id+"]")) choosePart(id);
    });
  }
};

// Resting subset of lungs.html mechanics(). Settle the pressure amplitude
// over successive breaths, then replay one cycle without drift.
const conditions = {
  healthy:{C:.2,R:2,Rex:1,tlc:6},
  asthma:{C:.17,R:7,Rex:1.7,tlc:6.4}
};
const S={V:0,flow:0,cond:"healthy",VTt:.5};
const Lung={S,cond:()=>conditions[S.cond]};
const duration=5, steps=1000;
const volumes=new Float64Array(steps), flows=new Float64Array(steps);
let peak, trough;
function settle() {
  const c=Lung.cond(), dt=duration/steps;
  let v=0, amplitude=3;
  for(let breath=0;breath<20;breath++) {
    peak=trough=0;
    for(let i=0;i<steps;i++) {
      const t=i*dt;
      const pressure=amplitude*(t<2 ? Math.sin(Math.PI*t/4) : Math.exp(-(t-2)/.28));
      const flow=(pressure-v/c.C)/c.R;
      flows[i]=flow<0 ? flow/c.Rex : flow;
      volumes[i]=v+=dt*flows[i];
      if(v>volumes[peak]) peak=i;
      if(v<volumes[trough]) trough=i;
    }
    amplitude*=clamp(S.VTt/(volumes[peak]-volumes[trough]),.6,1.6);
  }
}
function sample(t) {
  const i=Math.round(t/duration*steps)%steps;
  S.V=volumes[i];
  S.flow=i===peak || i===trough ? 0 : flows[i];
}
