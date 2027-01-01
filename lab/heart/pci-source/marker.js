  // Use arc length on the relaxed vessel as a material coordinate. Resizing
  // changes the display samples, never a branch's location on the segment.
  function lengths(v,line){
    let last=line[0], k=0;
    for(let j=0;j<line.length-1;j++){
      for(let i=1;i<=12;i++){
        const p=R3D.catmull(line[Math.max(0,j-1)],line[j],line[j+1],line[Math.min(line.length-1,j+2)],i/12);
        v.length+=Math.hypot(p[0]-last[0],p[1]-last[1],p[2]-last[2]);
        if(i%(12/samples)===0)v.distance[++k]=v.length;
        last=p;
      }
    }
    v.length=v.distance[k];
  }
  function mapSite(){
    const target=byId.get(S.occl);
    if(!target)return;
    const start=(S.position-S.extent/2)/100, end=(S.position+S.extent/2)/100;
    S.site={id:target.id,start,end,lo:start*target.length,hi:end*target.length};
    const width=target.radius[0]+(target.radius[target.n-1]-target.radius[0])*S.position/100;
    S.site.turns=clamp(Math.round((S.site.hi-S.site.lo)/(1.45*width)),2,24);
    blocked.clear();
    for(const v of vessels){
      if(v===target)v.zone="target";
      else if(v.parent===target){
        v.origin=target.distance[v.index]/target.length;
        v.zone=v.origin<start?"upstream":v.origin>end?"downstream":"covered";
      }else v.zone=v.parent?.zone||"other";
      if(v.parent!==target)v.origin=null;
      v.affected=v.zone==="target"||v.zone==="covered"||v.zone==="downstream";
      if(v.affected)blocked.add(v.seg);
    }
    S.territories=blocked;
    dirty=true;
  }
  // Shade the inside of the visible vessel at the same depth as its wall.
  // Axial and circumferential coordinates form two opposed sets of struts.
  // The host tube's depth and vessel ID tests handle all other crossings.
  const lerpInk=(a,b,t)=>a+(b-a)*t;
  function implant(data,p,along,side,rr,nz){
    const lesion=(along-S.site.lo)/(S.site.hi-S.site.lo);
    const t=lesion-(S.pci===1?S.shift/S.extent:0);
    if(S.pci===1 && lesion>=0 && lesion<=1 && Math.abs(side)>.26){
      if(Math.min(lesion,1-lesion)<.035||Math.abs(side)>1-S.sten*.01*Math.sin(lesion*Math.PI)**2){
        data[p]=255;data[p+1]=174;data[p+2]=55;
      }
      return;
    }
    if(t<0||t>1)return;
    const stage=S.pci, u=Math.abs(side), end=Math.min(t,1-t);
    let r,g,b;
    if(!stage){
      const lumen=1-S.sten*.01*Math.sin(t*Math.PI)**2;
      if(u<lumen && end>.035) return;
      r=255;g=174;b=55;
    }else{
      const progress=S.pciProgress??1;
      const radius=stage===1?.26:stage===2?.26+.74*progress:1;
      if(u>radius)return;
      const angle=Math.asin(clamp(side/radius,-1,1))/Math.PI;
      const turns=S.site.turns;
      const a=t*turns, b0=angle*(stage===1?2:4);
      const stripe=Math.min(Math.abs(a+b0-Math.round(a+b0)),Math.abs(a-b0-Math.round(a-b0)));
      const wire=clamp(.97*ratio/rr,.045,.185);
      const edge=Math.min(stripe,end*turns/1.6);
      const steel=clamp(1.45-edge/wire,0,1);
      const balloon=stage===1||stage===2;
      r=lerpInk(balloon?60:22,219,steel);
      g=lerpInk(balloon?155:112,245,steel);
      b=lerpInk(balloon?236:115,255,steel);
    }
    const light=.45+.6*nz;
    data[p]=r*light;data[p+1]=g*light;data[p+2]=b*light;
  }
  const wholeCentre=centre.c;
  function centreView(){
    const v=byId.get(S.occl);
    if(!cam.detail||!v){
      centre.c=wholeCentre;centre.r=1.48/cam.zoom;
      return;
    }
    // Follow the moving lesion even during rotation. The heart's radius is
    // independent of the window, so zooming remains centred on the device.
    const s=(S.site.lo+S.site.hi)/2;
    let k=0;
    while(k<v.n-2&&v.distance[k+1]<s)k++;
    const t=(s-v.distance[k])/(v.distance[k+1]-v.distance[k]);
    const pos=j=>v.hp[3*k+j]*(1-t)+v.hp[3*k+3+j]*t;
    centre.c=toChest([pos(0),pos(1),pos(2)]);
    centre.r=clamp((S.site.hi-S.site.lo)*1.12,.24,1.3)/cam.zoom;
  }
