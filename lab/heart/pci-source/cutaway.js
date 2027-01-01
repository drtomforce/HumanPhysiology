// Explanatory longitudinal section. Radii describe a circular lumen at its narrowest point.
function makeSection(canvas) {
  const c=canvas.getContext("2d"), mid=90,R=52;
  c.scale(2,2);
  const grad=(top,bottom,stops)=>{
    const g=c.createLinearGradient(0,top,0,bottom);
    for(const [t,col] of stops)g.addColorStop(t,col);
    return g;
  };
  const wall=grad(19,161,[[0,"#6f222c"],[.05,"#d8646c"],[.13,"#913041"],[.86,"#792534"],[.93,"#c24e60"],[1,"#632030"]]);
  const blood=grad(38,142,[[0,"#5b1d30"],[.4,"#9c2735"],[.65,"#932131"],[1,"#54182d"]]);
  const plaque=grad(38,142,[[0,"#a3582d"],[.25,"#edab4d"],[.46,"#ffe09a"],[.54,"#fbd991"],[.72,"#d99142"],[1,"#a3552d"]]);
  function channel(sign,at,outer){
    c.beginPath();c.moveTo(-2,mid+sign*R);
    for(let x=0;x<=480;x+=2)c.lineTo(x,mid+sign*at(x));
    for(let x=480;x>=0;x-=2)c.lineTo(x,mid+sign*outer(x));
    c.closePath();
  }
  function line(x1,y1,x2,y2,stroke,w){
    c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=stroke;c.lineWidth=w;c.stroke();
  }
  function mesh(x,y,r){
    c.save();c.translate(x,y);
    const length=242, n=14, step=length/n,rows=r>12?4:1;
    const steel=grad(-r,r,[[0,"#90b7d0"],[.25,"#f7fdff"],[.64,"#9abbcf"],[1,"#effaff"]]);
    c.lineJoin="round";
    c.beginPath();
    for(let j=0;j<rows;j++){
      const h=r/rows;
      for(let i=0;i<n;i++){
        const a=i*step-length/2,b=-r+2*h*j;
        c.moveTo(a,b+h);c.lineTo(a+step/2,b);c.lineTo(a+step,b+h);c.lineTo(a+step/2,b+2*h);c.closePath();
      }
    }
    c.strokeStyle="#1625329c";c.lineWidth=2.7;c.stroke();
    c.strokeStyle=steel;c.lineWidth=r>12?1.55:1.15;c.stroke();
    c.restore();
  }
  return ({stage,before,after,offset:travel,progress,phase,markers,closed,forkX,forkZone,forkName})=>{
    const f=stage===2?progress:stage===3?1:0;
    const removing=stage===3&&progress<1;
    const carried=stage===1||stage===2||removing;
    const radius=x=>{
      const dx=Math.abs(x-240);
      const initial=before*.01*Math.pow(Math.cos(Math.min(1,dx/116)*Math.PI/2),2);
      const final=after*.01*(1-Math.min(1,Math.max(0,dx-121)/37)**2)**2;
      return R*(1-initial*(1-f)-final*f);
    };
    // Let the wall move outward as well as widening the inner channel.
    // Approximate positive stretch by retaining the initial plaque annulus
    // locally where the lumen expands. A small shoulder is schematic.
    const outer=x=>{
      const dx=Math.abs(x-240);
      const old=R*(1-before*.01*Math.cos(Math.min(1,dx/116)*Math.PI/2)**2);
      return Math.sqrt(R*R+Math.max(0,radius(x)**2-old*old));
    };
    c.clearRect(0,0,480,180);
    c.fillStyle=blood;c.fillRect(0,38,480,104);
    for(const side of [-1,1]){
      channel(side,outer,x=>outer(x)+16);
      c.fillStyle=wall;c.fill();
      for(let i=0;i<5;i++){
        c.beginPath();
        for(let x=0;x<=480;x+=3)c.lineTo(x,mid+side*(outer(x)+2+3*i+Math.sin(x*.068+i)*1.3));
        c.strokeStyle=i%2?"#5015254d":"#ffafb041";c.lineWidth=1.6;c.stroke();
      }
      channel(side,radius,outer);c.fillStyle=plaque;c.fill();
      c.save();c.clip();
      for(let i=0;i<96;i++){
        const x=126+(i*79)%229, y=mid+side*(outer(x)-2-(i*17)%40);
        c.beginPath();c.ellipse(x,y,1+i%6,1+i%3,.12*side,0,Math.PI*2);
        c.fillStyle=i%2?"#fcda875c":"#a15e282b";c.fill();
      }
      c.restore();channel(side,radius,outer);c.lineWidth=1.4;c.strokeStyle="#ffc375";c.stroke();

    }
    // One opening, rotated into the plane of this educational section.
    // Draw its mouth before the mesh so the struts remain visible across it.
    if(forkX>20 && forkX<460){
      const x=forkX, h=mid-radius(x), out=mid-outer(x)-16;
      const paused=closed&&forkZone!=="upstream";
      c.save();
      const depth=Math.max(0,out);
      c.beginPath();c.moveTo(x-15,0);c.lineTo(x-17,depth+6);
      c.lineTo(x+17,depth+6);c.lineTo(x+15,0);
      c.fillStyle="#a3434c";c.fill();
      c.beginPath();c.moveTo(x-10,0);
      for(let i=-11;i<=11;i++)c.lineTo(x+i,mid-radius(x+i)+1);
      c.lineTo(x+10,0);c.closePath();
      c.fillStyle=paused?"#5d3441":"#922130";c.fill();
      for(const d of [-1,1])line(x+d*10,0,x+d*11,mid-radius(x+d*11),"#ee946f",1.3);
      if(!paused&&markers){
        for(let i=phase*25;i<h-4;i+=25){
          c.beginPath();c.ellipse(x,h-4-i,2,4,0,0,Math.PI*2);
          c.fillStyle="#ff9991";c.fill();
        }
      }
      c.font="bold 14px Arial";
      c.textBaseline="middle";
      c.textAlign=x>240?"right":"left";
      const dx=x>240?-1:1;
      const labelX=x+dx*21;
      c.strokeStyle="#121a27";c.lineWidth=4;c.lineJoin="round";
      c.strokeText(forkName,labelX,11,190);
      c.fillStyle="#e0f9f4";c.fillText(forkName,labelX,11,190);
      c.restore();
    }
    if(!closed && markers){
      for(let i=0;i<24;i++){
        const row=i%3, x=(Math.floor(i/3)*64 + row*23 + phase*64)%512-16, free=radius(x);
        const dir=row===1?-1:1;
        const occupied=stage===2?3.6*(1-f)+(R*(1-after/100)-.6)*f:
          removing?3.6+(R*(1-after/100)-4.2)*Math.max(0,1-progress/.4):carried?4:0;
        if(free<=occupied+.5)continue;
        const y=mid+dir*(occupied+(free-occupied)*[.26,.52,.76][row]);
        const ry=Math.min(3.2,(free-occupied)*.18);
        c.beginPath();c.ellipse(x,y,5.6,ry,0,0,2*Math.PI);
        c.fillStyle="#ff9991ad";c.fill();
        c.beginPath();c.ellipse(x,y,3,ry/2,0,0,2*Math.PI);
        c.fillStyle="#bc383c";c.fill();
      }
    }
    const mountedR=3.6;
    const meshRadius=mountedR*(1-f)+(R*(1-after/100)-.6)*f;
    const r=removing?mountedR+(meshRadius-mountedR)*Math.max(0,1-progress*2.5):meshRadius;
    if(carried){
      if(stage===1){
        for(const x of [119,361])line(x,mid-30,x,mid+30,"#ffc15a",2);
      }
      const offset=stage===1?travel:removing?-490*Math.max(0,(progress-.4)/.6):0;
      line(0,mid,478+offset*(removing?1:0),mid,"#e1e9ed",1.3);
      c.save();c.translate(offset,0);
      line(-120,mid,132,mid,"#60b6f2",4);
      c.beginPath();c.moveTo(92,mid-2);c.lineTo(119,mid-r);c.lineTo(361,mid-r);c.lineTo(388,mid-2);
      c.lineTo(388,mid+2);c.lineTo(361,mid+r);c.lineTo(119,mid+r);c.lineTo(92,mid+2);c.closePath();
      c.fillStyle=grad(mid-r,mid+r,[[0,"#538cb9"],[.18,"#98e6ff"],[.47,"#3987c4"],[.9,"#236ba2"],[1,"#87c9ff"]]);c.fill();
      line(112,mid,375,mid,"#d6f1ff",1.5);
      if(!removing)mesh(240,mid,r);
      if(stage===1)for(const x of [119,361])line(x,mid-10,x,mid+10,"#effaff",4);
      c.restore();
    }
    if(stage===3)mesh(240,mid,meshRadius);
  };
}
