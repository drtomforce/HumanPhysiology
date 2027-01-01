  // Project a location marker aligned to the selected artery. The detailed
  // mesh in the cutaway is schematic, as is the length of this locator.
  function markLesion(){
    const v=byId.get(S.occl);
    if(!v?.visible)return;
    const k=Math.round(samples*.55),x=v.sp[k*2],y=v.sp[k*2+1];
    const r=Math.max(7,v.radius[k]*F+2),colour=["#ffce70","#e1edf9","#78cbff","#51f5d4"][S.pci];
    ctx.save();ctx.translate(x,y);
    ctx.rotate(Math.atan2(v.sp[k*2+3]-v.sp[k*2-1],v.sp[k*2+2]-v.sp[k*2-2]));
    ctx.beginPath();ctx.arc(0,0,r+8,0,Math.PI*2);ctx.strokeStyle=colour+"66";ctx.lineWidth=1.5;ctx.stroke();
    if(S.pci===0){
      ctx.beginPath();ctx.arc(0,0,r+3,0,Math.PI*2);
      ctx.fillStyle="#401729";ctx.fill();
      ctx.strokeStyle=colour;ctx.lineWidth=2;ctx.stroke();
      ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fillStyle="#ffba58";ctx.fill();
      ctx.fillStyle="#401729";ctx.beginPath();ctx.arc(0,0,r*(1-S.sten/100),0,Math.PI*2);ctx.fill();
    }else{
      const a=S.pci===1?r*.39:r*.93;
      ctx.fillStyle=S.pci===2?"#338bce":"#492235b8";
      ctx.fillRect(-r*1.35,-a,r*2.7,a*2);
      ctx.strokeStyle=colour;ctx.lineWidth=1.4;ctx.strokeRect(-r*1.35,-a,r*2.7,a*2);
      ctx.beginPath();
      for(let j=0;j<4;j++){
        const u=(j-2)*.675*r;
        ctx.moveTo(u,-a);ctx.lineTo(u+.675*r,a);
        ctx.moveTo(u,a);ctx.lineTo(u+.675*r,-a);
      }
      ctx.strokeStyle="#f1fbff";ctx.lineWidth=1;ctx.stroke();
    }
    ctx.restore();
  }
