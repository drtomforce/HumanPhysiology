// Kinematic glottis, in mm. Positive x is the patient's left. t runs
// from anterior commissure to vocal process. h is lower to upper lip.
const Voice = (() => {
  const TAU = Math.PI * 2;
  const presets = [
    // Hz, cmH2O, adduction %, left excursion %, left lag in degrees, jitter %
    [130, 7, 80, 100, 0, .4],
    [145, 7, 52, 100, 0, .6],
    [130, 12, 97, 100, 0, .3],
    [310, 9, 65, 100, 0, .5],
    [138, 9, 78, 20, 52, 3],
    [126, 8, 80, 100, 0, 1.1],
    [130, 0, 0, 100, 0, 0]
  ];
  // Peterson & Barney vowel means and approximate bandwidths from organs/throat.html.
  const vowels = [[730,1090,2440],[530,1840,2480],[270,2290,3010],[570,840,2410],[300,870,2240]];
  const bw = [70,90,120,180,250];
  function setup(p, preset, vowel, source) {
    const [hz,pressure,adduction,left,delay,jitter] = p;
    const breath = preset === 6, nodules = preset === 5;
    const gap = Math.max(0, .78 - adduction/100);
    const threshold = (nodules ? 5 : preset === 4 ? 7 : 3) + 2 * gap + .000035*(hz-130)**2;
    const on = !breath && pressure > threshold && adduction >= 32;
    const amplitude = on ? Math.min(1.95, .74*Math.sqrt(pressure-threshold)*Math.sqrt(130/hz)) : 0;
    const oq = Math.max(.38, Math.min(.95, .72-.1*Math.log2(Math.max(pressure,1)/7)+(.8-adduction/100)*.65));
    const leak = (1-left/100)*1.6;
    return {hz, pressure, adduction, left:left/100, delay:delay/360, jitter:jitter/100,
      breath,nodules,gap,threshold,on,amplitude,oq,leak,vowel,source};
  }
  function opening(s,phase,side,h) {
    const x = phase - h*.115 - (side>0 ? s.delay : 0);
    const k = (x-Math.floor(x))/s.oq;
    if (k>=1) return 0;
    // Slower opening than closure. Stagger the peak between the two margins.
    return s.amplitude*(side>0 ? s.left : 1)*Math.pow(Math.sin(Math.PI * Math.pow(k,1.74)),1.18);
  }
  function rest(s,t,side) {
    const residual = side>0 ? s.leak : 0;
    const wedge = 4.5*s.gap + residual;
    const mound = s.nodules ? .65*Math.sin(Math.PI*t)* (1-Math.exp(-(((t-.43)/.095)**2))) : 0;
    return t*wedge + mound;
  }
  function cycle(s) {
    // At each level integrate 32 longitudinal strips and use the minimum
    // area through the channel as a quasi-steady flow constriction.
    const areas = new Float32Array(512);
    let base=0, bow=0, open=0;
    for(let i=0;i<32;i++){
      const t=(i+.5)/32;
      base += .5*(rest(s,t,-1)+rest(s,t,1));
      bow += .5*Math.sin(Math.PI*t);
    }
    for(let i=0;i<areas.length;i++){
      let narrow=Infinity;
      for(let j=0;j<=4;j++){
        narrow = Math.min(narrow,opening(s,i/512,-1,j/4)+opening(s,i/512,1,j/4));
      }
      areas[i] = base + narrow*bow;
      if(areas[i]>.001) open++;
    }
    s.areas = areas;
    s.open = open/areas.length;
    return s;
  }
  function synth(s,rate) {
    // Two seconds, integral number of periods. A cyclic modulation keeps
    // the phase continuous across the loop. Seeded noise for A/B comparisons.
    const n=2*rate, sound = new Float32Array(n);
    let seed=5475;
    function noise(){seed = (1664525*seed+1013904223)>>>0;return seed/2147483648-1;}
    const jitter = Float64Array.from({length:2*s.hz},noise);
    const air = Float32Array.from({length:n},noise);
    const fm = [...vowels[s.vowel],3500,4500];
    const filters = fm.map((f,j)=>{
      const r=Math.exp(-Math.PI*bw[j]/rate), a=2*r*Math.cos(TAU*f/rate);
      return {a, b:-r*r, gain:1-a+r*r, y:0, z:0, u:0, v:0};
    });
    let last=0, lp=0, high=0, prev=0, peak=0, energy=0;
    const aspiration = s.on ? .015+.45*s.gap+.09*s.leak+(s.nodules?.06:0) : .6;
    const smooth = 1-Math.exp(-TAU*(s.on ? 650+130*s.pressure : 5500)/rate);
    for(let i=-Math.floor(rate*.12);i<n;i++){
      const k=(i+n)%n, time=k/rate;
      const pos=time*s.hz, whole=Math.floor(pos), frac=pos-whole;
      const drift=.036*Math.sin(TAU*2*time)+.022*Math.sin(TAU*5.5*time);
      const phase = pos+drift+s.jitter*((1-frac)*jitter[whole]+frac*jitter[(whole+1)%jitter.length]);
      const j=(phase-Math.floor(phase))*512, l=j|0;
      const area=s.areas[l]+(s.areas[(l+1)%512]-s.areas[l])*(j-l);
      high=.93*high+air[k]-prev; prev=air[k];
      const flow=(s.on ? 1.8*Math.pow(area,.81) : 0) + high*aspiration*(.35+area/35);
      lp+=smooth*(flow-lp);
      let x=(lp-last)*(1+.025*Math.sin(TAU*3*time)); last=lp;
      // Lip radiation (first difference) and cascade of all-pole formants.
      if(!s.source){
        // A parallel path to F2 and F3 keeps high resonances audible
        // when F1 is low. These weights are perceptual tuning parameters.
        const excitation=x;
        let upper=0;
        for(let j=0;j<filters.length;j++){
          const f=filters[j];
          x=x*f.gain+f.a*f.y+f.b*f.z;
          f.z=f.y; f.y=x;
          if(j===1||j===2){
            const r=excitation*f.gain+f.a*f.u+f.b*f.v;
            f.v=f.u; f.u=r;
            upper+=r*(j===1?-.22:.115);
          }
        }
        x+=upper;
      }
      if(i>=0){sound[i]=x; peak=Math.max(peak,Math.abs(x));energy+=x*x;}
    }
    const rms=Math.sqrt(energy/n);
    const level = s.breath ? .055 : (s.on ? .17*Math.min(1,s.amplitude*1.6) : .06)*Math.pow(s.pressure/7,1.4);
    const gain=Math.min(level/(rms||1),.94/(peak||1));
    for(let i=0;i<n;i++) sound[i]*=gain;
    return sound;
  }
  return {presets,setup,rest,opening,cycle,synth,vowels};
})();
