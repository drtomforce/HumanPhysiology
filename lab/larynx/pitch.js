// Fixed-window YIN difference and cumulative mean normalization. Work at
// ~12 kHz and interpolate the first clear dip for a sustained single voice.
function pitchReader(rate,size=4096){
  const step=Math.max(1,Math.round(rate/12000)),sr=rate/step;
  const last=Math.ceil(sr/70),first=Math.floor(sr/420);
  const x=new Float32Array(Math.floor(size/step)),d=new Float32Array(last+2);
  const n=x.length-last-1;
  return function measure(samples){
    if(n<last)return 0;
    let energy=0,sum=0;
    for(let i=0;i<x.length;i++){
      let v=0;
      for(let j=0;j<step;j++)v+=samples[i*step+j];
      x[i]=v/step;
      energy+=x[i]*x[i];
    }
    if(energy/x.length<.000004)return 0;
    for(let t=1;t<=last+1;t++){
      let diff=0;
      for(let j=0;j<n;j++){
        const a=x[j]-x[j+t];
        diff+=a*a;
      }
      sum+=diff;
      d[t]=sum?diff*t/sum:1;
      const k=t-1;
      if(k>=first&&d[k]<.15&&d[k]<d[t]&&d[k]<=d[k-1]){
        const shift=.5*(d[t]-d[k-1])/(2*d[k]-d[t]-d[k-1]);
        const hz=sr/(k+shift);
        return hz>=70&&hz<=420?hz:0;
      }
    }
    return 0;
  };
}
