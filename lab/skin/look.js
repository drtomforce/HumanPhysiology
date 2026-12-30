// The shared look of the tissue blocks: lit skin, rounded cells, shaded tubes,
// fat, a shadow on the ground and a fit to the canvas. The costly parts are
// painted once into a texture. The figures only draw images while they turn.
const skinLook=(()=>{
  const {sin,cos,abs,max,min,exp,PI}=Math;
  function sheet(w,h){
    const c=document.createElement("canvas");
    c.width=w;c.height=h;
    return c.getContext("2d");
  }
  // Light and shade of fine creases and pores, to lay over any skin colour.
  const floors={};
  let map;
  function relief(){
    if(map) return map;
    const W=648,H=324,p=sheet(W,H),image=p.createImageData(W,H),up=new Float32Array(W*H);
    const pores=Array.from({length:60},(_,i)=>[(i*197.3)%W,(i*i*31.7+i*89)%H,3+i%3]);
    // Skin is a mosaic of small domed plateaus with furrows between them.
    const G=27,nx=W/G,ny=H/G,seed=[];
    for(let j=-1;j<=ny;j++) for(let i=-1;i<=nx;i++)
      seed.push(G*(i+.5+.42*sin(i*127.1+j*311.7)),G*(j+.5+.42*sin(i*269.5+j*183.3)));
    const row=nx+2;
    for(let y=0,k=0;y<H;y++) for(let x=0;x<W;x++,k++){
      let one=1e9,two=1e9;
      const a=x/G|0,b=y/G|0;
      for(let j=max(0,b);j<=min(ny+1,b+2);j++) for(let i=max(0,a);i<=min(nx+1,a+2);i++){
        const n=2*(j*row+i),e=(seed[n]-x)*.86,f=seed[n+1]-y,d=e*e+f*f;
        if(d<one){two=one;one=d}else if(d<two) two=d;
      }
      const edge=(Math.sqrt(two)-Math.sqrt(one))/3.4;
      up[k]=1.1*sin(x/61+1.7*sin(y/47))+.8*sin(y/39+1.3*sin(x/53))-1.25*exp(-edge*edge)-.0016*one;
    }
    for(const [a,b,r] of pores) for(let y=max(0,b-9|0);y<min(H,b+9);y++) for(let x=max(0,a-9|0);x<min(W,a+9);x++)
      up[y*W+x]-=2.2*exp(-((x-a)**2+(y-b)**2)/(r*r));
    for(let y=1,o=image.data;y<H-1;y++) for(let x=1;x<W-1;x++){
      const k=y*W+x,d=up[k+1]-up[k-1]+.8*(up[k+W]-up[k-W]),i=4*k,light=d>0;
      o[i]=light?255:78;o[i+1]=light?236:26;o[i+2]=light?212:12;o[i+3]=min(110,abs(d)*(light?62:88));
    }
    p.putImageData(image,0,0);
    return map=p.canvas;
  }
  function wash(p,w,h,from,to,...stops){
    const g=p.createLinearGradient(...from,...to);
    stops.forEach((c,i)=>g.addColorStop(i/(stops.length-1),c));
    p.fillStyle=g;p.fillRect(0,0,w,h);
  }
  let blot;
  return {
    relief,
    // Skin seen from above, lit from the back left.
    skin(p,w,h,creases=true){
      if(creases) p.drawImage(relief(),0,0,w,h);
      wash(p,w,h,[0,0],[w*.8,h],"#fff1dc4d","#fff1dc00","#4a160a38");
    },
    // A cut face gets darker with depth.
    depth(p,w,h){wash(p,w,h,[0,0],[0,h],"#fff3df38","#fff3df00","#5b141440")},
    cell(p,x,y,w,h,r,colour){
      p.beginPath();p.roundRect(x,y,w,h,r);p.fillStyle=colour;p.fill();
      const g=p.createRadialGradient(x+w*.4,y+h*.3,0,x+w*.5,y+h*.5,max(w,h)*.62);
      g.addColorStop(0,"#fff6e673");g.addColorStop(.55,"#fff6e600");g.addColorStop(1,"#8a2f1c55");
      p.fillStyle=g;p.fill();
    },
    nucleus(p,x,y,a,b){
      const g=p.createRadialGradient(x-a*.3,y-b*.35,0,x,y,a);
      g.addColorStop(0,"#d3a0b2");g.addColorStop(.5,"#99566d");g.addColorStop(1,"#6e3450");
      p.fillStyle=g;p.beginPath();p.ellipse(x,y,a,b,0,0,7);p.fill();
    },
    // Packed fat cells between two heights.
    fat(p,w,y,h,size){
      p.fillStyle="#c98a35";p.fillRect(0,y,w,h);
      for(let j=0;j*size*.8<h+size;j++) for(let x=j%2?-size/2:0;x<w+size;x+=size){
        const a=x+3*sin(x+j),b=y+size*(.42+.8*j),r=size*(.53+.04*sin(3*x+j));
        const g=p.createRadialGradient(a-r*.35,b-r*.4,0,a,b,r);
        g.addColorStop(0,"#fffbe0");g.addColorStop(.45,"#ffdc86");g.addColorStop(1,"#dd9d3d");
        p.fillStyle=g;p.beginPath();p.arc(a,b,r,0,7);p.fill();
      }
    },
    // Wavy bundles of collagen.
    fibres(p,w,h){
      p.fillStyle="#cf7a69";p.fillRect(0,0,w,h);
      for(let y=6;y<h+20;y+=19){
        const line=new Path2D();
        for(let x=-4;x<=w+6;x+=6) line.lineTo(x,y+6*sin(x/41+y)+3*sin(x/17+2*y));
        for(const [c,t] of [["#b4594e",13],["#e39583",9],["#ffd0ba",2]]){p.strokeStyle=c;p.lineWidth=t;p.stroke(line)}
      }
    },
    // The underside of a block: "cells" or "fibres". s holds its projected corners.
    under(kind){
      if(floors[kind]) return floors[kind];
      const c=floors[kind]=document.createElement("canvas"),p=c.getContext("2d");
      c.width=648;c.height=324;
      if(kind==="fibres") this.fibres(p,648,324);
      else{
        p.fillStyle="#bd6a58";p.fillRect(0,0,648,324);
        for(let j=0;j<9;j++) for(let i=0;i<17;i++){
          const x=40*i-(j%2?20:0),y=36*j;
          this.cell(p,x,y,38,34,12,"#eda48a");this.nucleus(p,x+19,y+17,8,7);
        }
      }
      p.fillStyle="#5b141430";p.fillRect(0,0,648,324);
      return c;
    },
    floor(ctx,s,kind,o,x,y){
      o*=2;x*=2;y*=2;ctx.save();
      ctx.transform((s[x]-s[o])/648,(s[x+1]-s[o+1])/648,(s[y]-s[o])/324,(s[y+1]-s[o+1])/324,s[o],s[o+1]);
      ctx.drawImage(this.under(kind),0,0);ctx.restore();
    },
    // A ball lit from the upper left.
    ball(ctx,x,y,r,light,mid,dark){
      const g=ctx.createRadialGradient(x-r*.35,y-r*.4,0,x,y,r);
      g.addColorStop(0,light);g.addColorStop(.6,mid);g.addColorStop(1,dark);
      ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
    },
    // A round tube along a Path2D, lit from the upper left.
    tube(ctx,path,width,dark,mid,light){
      for(const [c,w,d] of [[dark,1,0],[mid,.78,.05],[light,.24,.2]]){
        ctx.save();ctx.translate(-width*d,-width*d);
        ctx.strokeStyle=c;ctx.lineWidth=width*w;ctx.stroke(path);ctx.restore();
      }
    },
    // The soft shadow under a block. s holds its corners, i the first of the lower four.
    ground(ctx,s,left,right,back){
      if(!blot){
        const p=sheet(96,96),g=p.createRadialGradient(48,48,8,48,48,48);
        g.addColorStop(0,"#3b1c1285");g.addColorStop(.55,"#3b1c1245");g.addColorStop(1,"#3b1c1200");
        p.fillStyle=g;p.fillRect(0,0,96,96);blot=p.canvas;
      }
      const [a,b,d]=[left,right,back].map(i=>2*i);
      ctx.save();
      ctx.transform(s[b]-s[a],s[b+1]-s[a+1],s[d]-s[a],s[d+1]-s[a+1],s[a],s[a+1]+7);
      ctx.drawImage(blot,-.11,-.4,1.22,1.8);ctx.restore();
    },
    // Fill the canvas with a block of these half sizes at any angle.
    fit(centre,w,h,cam,X,Y,Z){
      const a=cam.yaw*PI/180,b=cam.pitch*PI/180;
      const wide=X*abs(cos(a))+Z*abs(sin(a)),tall=Y*cos(b)+(X*abs(sin(a))+Z*abs(cos(a)))*abs(sin(b));
      centre.r=max(tall,wide*h/w)*1.12;
    }
  };
})();
