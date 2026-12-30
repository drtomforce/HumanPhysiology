// Each fold has inferior and superior cover masses coupled to a muscle body.
// Units: mm, ms, g, N. Positive displacement points away from the midline.
const Voice=(()=>{
  const PI=Math.PI, rate=22050, n=2*rate, warm=rate/5;
  const {min,max,sqrt,sin,abs}=Math;
  const vowels=[[730,1090,2440],[530,1840,2480],[270,2290,3010],[570,840,2410],[300,870,2240]];
  // Pitch setting, pressure, adduction, perturbation, CT, TA, LCA, PCA, IA, vocalis.
  const neutral=[35,40,50,5,50,30];
  const presets=[
    [130,7,80,.4], [150,8,55,.6], [130,12,95,.3], [275,10,74,.5,59,15,51,5,45,24],
    [138,9,80,2], [126,9,82,1], [130,1,0,0,20,20,10,72,5,10],
    [165,9,80,.3,52,30,50,5,50,25], [76,6,90,3,10,68,55,5,60,22],
    [125,5,32,1], [130,7,80,.5], [118,16,80,1], [98,10,86,3], [160,6,65,0]
  ].map((p,i)=>[...p,...(p.length===4?neutral:[]),
    100,i===4?155:100,100,i===4?195:100,100,i===4?135:100,65,65,0,0,0,17.5,100,100,100]);
  function setup(p,id,vowel,source){
    const [pitch,pressure,adduction,jitter,ct,ta,lca,pca,ia,voc,rm,lm,rk,lk,rd,ld,rh,lh,tongue,jaw,palate,tract,level]=p;
    const length=16+.025*(ct-35)-.016*(ta-40);
    const gap=max(0,(80-adduction)*.009+(pca-5)*.008-(lca-50)*.004-(ia-50)*.003);
    const scale=17.5/tract, fm=vowels[vowel].map((v,i)=>scale*(v+[jaw*3-tongue*1.1,tongue*6,0][i]));
    const mass=[rm,lm],rigid=[rk,lk],damping=[rd,ld],wet=[rh,lh];
    const sides=mass.map((m,i)=>{
      const q=pitch/160*Math.exp(.006*(ct-35)+.002*(voc-30)-.001*(ta-40));
      const patch=p[23+i]/100-1;
      return {patch,k:q*rigid[i]/100*(1+.18*patch), inv:q*100/m, b:damping[i]/100*Math.exp(.008*(65-wet[i])),
        body:1+(ta-40)*.007};
    });
    const leak=id===4?.36:0;
    const bias=.1+(80-adduction)*.007+(50-lca)*.0025+(40-ta)*.002+(pca-5)*.002+(50-ia)*.0008;
    const wedge=gap*.95+max(0,50-ia)*.006+max(0,pca-30)*.019;
    return {p,id,pitch,pressure,adduction,jitter,ct,ta,lca,pca,ia,voc,length,gap,leak,bias,wedge,
      breath:id===6,nodules:id===5,vowel,source,sides,fm,palate,level,gesture:id>=10&&id<=12};
  }
  function rest(s,t,side){
    const arch=sin(PI*t);
    const shape=s.nodules?.23-.46*Math.exp(-(((t-.43)/.105)**2)):0;
    return (s.bias+shape)*arch+(s.wedge+(side>0?s.leak:0))*t;
  }
  // The local patch reduces displacement at midfold. Integrate the
  // same side-specific basis used to generate the visible mesh.
  function basis(t,patch){
    if(!patch)return sin(PI*t);
    return sin(PI*t)/(1+patch*Math.exp(-(((t-.5)/.105)**2)));
  }
  function channel(s){
    const base=[],r=[],l=[];
    for(let i=0;i<24;i++){
      const t=(i+.5)/24;
      base.push(rest(s,t,1)+rest(s,t,-1));
      r.push(basis(t,s.sides[0].patch));
      l.push(basis(t,s.sides[1].patch));
    }
    const integrate=a=>a.reduce((x,y)=>x+y)*s.length/24;
    s.base=integrate(base);s.wr=integrate(r);s.wl=integrate(l);
    return (x,y)=>{
      let sum=0;
      for(let j=0;j<24;j++)sum+=max(0,base[j]+r[j]*x+l[j]*y);
      return sum*s.length/24;
    };
  }
  function solve(s){
    const [R,L]=s.sides, area=channel(s);
    const track=()=>new Float32Array(n+warm);
    const lo=track(),hi=track(),left=track(),upper=track(),flow=track(),contact=track(),areas=track(),pose=track();
    const x=new Float64Array(6),v=new Float64Array(6);
    x[0]=x[3]=.004;
    let seed=5475,fluct=0,u=0,alternate=1;
    const dt=1000/rate;
    for(let i=0;i<n+warm;i++){
      const time=(i-warm)/rate;
      if(i%64===0){seed=(1664525*seed+1013904223)>>>0;fluct=(seed/2147483648-1)*s.jitter*.01;}
      let push=s.pressure,spread=0,tension=1;
      if(s.id===10)tension=1+.38*sin(PI*(time-.5));
      if(s.id===11||s.id===12){
        const cough=s.id===11,t=time-(cough?.75:.63);
        const burst=t<0?0:Math.exp(-t*(cough?6:2.6));
        push*=burst;
        spread=t<0?-.3:(cough?1.18:.09)*burst;
      }
      const P=push*.0000980665;
      const a=area(x[0]+spread,x[3]+spread),b=area(x[1]+spread,x[4]+spread);
      const throat=min(a,b),ratio=throat/(a+.02);
      // Quasi-steady pressure up to separation at the minimum area.
      const drive=P*s.length*2.5*(1-ratio*ratio);
      // Integral of penetration = positive area minus signed area.
      const c1=max(0,(a-s.base-x[0]*s.wr-x[3]*s.wl)/(s.wr+s.wl)-spread);
      const c2=max(0,(b-s.base-x[1]*s.wr-x[4]*s.wl)/(s.wr+s.wl)-spread);
      const spring=(R.k+L.k)*.5;
      contact[i]=1000*spring*(.24*c1+.024*c2)/(s.length*1.5);
      const direction=s.breath||s.id===13?-1:1;
      if(s.id===8&&throat>0&&!areas[i-1])alternate*=-1;
      const target=direction*.69*throat*sqrt(2*P/1.2e-6);
      u+=min(1,dt/.14)*(target-u);
      flow[i]=throat>0?u:0;
      areas[i]=throat;pose[i]=spread;
      lo[i]=x[0];hi[i]=x[1];left[i]=x[3];upper[i]=x[4];
      for(let j=0;j<=3;j+=3){
        const f=j?L:R,l=x[j],h=x[j+1],m=x[j+2];
        const k=f.k*(tension+fluct), inv=dt*f.inv*tension;
        const coupling=.025*(h-l);
        const stiff=.08*(l-.3*m)-coupling+.012*l*l*l+.12*l*max(0,abs(l)-1.5)**2;
        const top=.008*(h-.3*m)+coupling+.006*h*h*h+.1*h*max(0,abs(h)-1.5)**2;
        const load=direction>0?drive*(1+(s.id===8?.21*alternate:0)):0;
        v[j]+=inv*(load+.24*spring*c1-k*stiff-.02*f.b*v[j])/.125;
        v[j+1]+=inv*(.024*spring*c2-k*top-.02*f.b*v[j+1])/.025;
        v[j+2]+=inv*(k*(.024*l+.0024*h-.1*f.body*m)-.045*f.b*v[j+2])/.18;
        for(let l=j;l<j+3;l++)x[l]+=dt*v[l];
      }
    }
    Object.assign(s,{lo,hi,left,upper,flow,contact,all:areas,pose});
    return inspect(s,s.id===11?.8:1);
  }
  function read(arr,k){
    const i=min(arr.length-2,k|0);return arr[i]+(arr[i+1]-arr[i])*(k-i);
  }
  function inspect(s,time){
    // Estimate a local period by normalized autocorrelation of area.
    const a=s.all,mid=warm+Math.round(rate*time);
    let avg=0,peak=0,best=0,lag=0;
    for(let i=mid-660;i<mid+660;i++)avg+=a[i]/1320;
    const scores=[];
    for(let d=27;d<560;d++){
      let num=0,den=0;
      for(let i=mid-660;i<mid+660;i+=4){
        const l=a[i]-avg,r=a[i+d]-avg;
        num+=2*l*r;den+=l*l+r*r;
      }
      scores[d]=den>1?num/den:0;
      if(d>28&&scores[d-1]>scores[d]&&scores[d-1]>=scores[d-2]&&scores[d-1]>best+.035){
        best=scores[d-1];lag=d-1;
      }
    }
    let crossings=0;
    for(let i=mid-660;i<mid+660;i++)
      if(a[i]<avg&&a[i+1]>=avg)crossings++;
    const on=best>.52&&crossings>=3;
    const span=on?lag+.5*(scores[lag-1]-scores[lag+1])/(scores[lag-1]+scores[lag+1]-2*best):rate*.01;
    let start=mid;
    if(on){
      for(let j=mid;j<mid+span;j++)if(a[j]>peak){peak=a[j];start=j;}
      start-=.45*span;
    }
    const areas=new Float32Array(512),flows=areas.slice(),pressures=areas.slice();
    let open=0;
    for(let i=0;i<512;i++){
      const k=start+i*span/512;
      areas[i]=read(a,k);flows[i]=read(s.flow,k);pressures[i]=read(s.contact,k);
      if(areas[i]>.001)open++;
    }
    return Object.assign(s,{time,areas,flows,pressures,traces:null,on,lock:on&&!s.gesture&&best>.99,hz:on?rate/span:0,start,span,open:open/512});
  }
  function opening(s,phase,side,h){
    const k=s.start+phase*s.span;
    const l=read(side>0?s.left:s.lo,k),u=read(side>0?s.upper:s.hi,k);
    return l+h*(u-l)+read(s.pose,k);
  }
  function edge(s,t,side,l,r){
    const a=rest(s,t,side)+basis(t,s.sides[side>0?1:0].patch)*l;
    const b=rest(s,t,-side)+basis(t,s.sides[side>0?0:1].patch)*r;
    return a-min(0,a+b)*.5;
  }
  function synth(s,sr){
    const sound=new Float32Array(sr*2), nasal=s.palate/100;
    const filters=[...s.fm,3500,4500,280,1100].map((f,j)=>{
      const r=Math.exp(-PI*[70,90,120,180,250,100,55][j]/sr);
      const a=2*r*Math.cos(2*PI*f/sr);
      return {a,b:-r*r,g:1-a+r*r,y:0,z:0};
    });
    function pole(f,x){
      x=x*f.g+f.a*f.y+f.b*f.z;
      f.z=f.y;f.y=x;return x;
    }
    const f2={...filters[1]},f3={...filters[2]};
    let seed=9423,prev=0,z=0,peak=0,energy=0,air=0;
    for(let i=-2205;i<sound.length;i++){
      const k=min(n+warm-1,warm+i*rate/sr);
      const flux=read(s.flow,k),speed=abs(flux);
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      air=.65*air+.35*(seed/2147483648-1);
      const hiss=air*speed*(.012+.16*s.gap+.1*s.leak+(s.id===11?.16:0));
      const jet=s.id===13?pole(filters[6],hiss):hiss;
      const input=flux+jet;
      z+=.36*(input-z);
      let x=z-prev;prev=z;
      if(!s.source){
        const nose=pole(filters[5],x);
        // Parallel upper resonances supplement cascade roll-off at low F1.
        const high=.08*pole(f3,x)-.16*pole(f2,x);
        for(let j=0;j<5;j++)x=pole(filters[j],x);
        x=(x+high)*(1-.65*nasal)+nose*nasal;
      }
      if(i>=0){
        sound[i]=x;
        peak=max(peak,abs(x));energy+=x*x;
      }
    }
    const target=s.breath?.045*sqrt(s.pressure):(s.on||s.gesture?.16:.085)*min(2,(s.pressure/7)**1.25);
    const gain=min(.94/(peak||1),s.level/100*target/(sqrt(energy/sound.length)||1));
    for(let i=0;i<sound.length;i++)sound[i]*=gain*min(1,i/180,(sound.length-i-1)/180);
    return sound;
  }
  return {vowels,presets,setup,solve,inspect,opening,rest,edge,synth};
})();
