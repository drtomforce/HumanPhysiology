// A continuous head surface with a selectable dissection window. The same
// (u,v) coordinates drive anatomy, colour and projection, even in profile.
function skinHead(node,canvas,cam,options={}){
  const scene=R3D.scene(cam,p=>p,40);
  const small=innerWidth<640,paired=!!options.shape;
  const cols=paired?(small?40:46):(small?54:64);
  const rows=paired?(small?40:52):(small?52:60),stride=cols+1;
  const faces=[];
  for(let j=0;j<rows;j++) for(let i=0;i<cols;i++){
    const a=j*stride+i;
    faces.push([a,a+1,a+stride+1,a+stride]);
  }
  // Two shells for the ears follow the head in the same mesh.
  const around=10,rings=[[0,.35],[.34,.3],[.62,.55],[.84,1],[1,.72],[1.12,-.7]];
  const grid=(rows+1)*stride,shell=around*rings.length;
  for(let e=0;e<2;e++) for(let r=0;r<rings.length-1;r++) for(let i=0;i<around;i++){
    const at=grid+e*shell+r*around,next=(i+1)%around;
    const f=[at+i,at+around+i,at+around+next,at+next];
    faces.push(e?f:f.reverse());
  }
  const mesh=scene.mesh("head","skin",grid+2*shell,faces);
  const {sin,cos,exp,abs,sqrt,PI,max,min}=Math;
  const bell=(x,w)=>exp(-x*x/(w*w));
  const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  const centres={c:[0,-.07,0],r:1.25};
  const palette=[[250,201,165],[225,164,127],[190,127,90],[144,87,59],[94,55,42]];
  const hairs=[[96,66,46],[74,49,36],[52,35,28],[38,27,25],[30,23,23]];
  // The cranium is fuller than an ellipsoid. Geometry and colour share it.
  const width=(phi,y)=>y>0?sin(phi)**(1-.2*smooth(y/.7)):sin(phi);
  // Height of the hairline at each angle: brow, temple, sideburn, ear, nape.
  const line=[[0,.72],[.3,.75],[.75,.64],[1.06,.3],[1.27,.02],[1.42,.04],[1.55,.2],[1.85,.16],[2.1,-.25],[2.5,-.52],[PI,-.55]];
  function hairline(angle){
    const a=abs(angle);let i=1;
    while(line[i][0]<a&&i<line.length-1) i++;
    const [x0,y0]=line[i-1],[x1,y1]=line[i];
    return y0+(y1-y0)*smooth((a-x0)/(x1-x0));
  }
  let depth=0,full=0,light=0,tone=0,shade=0,detail=0;
  function geometry(){
    for(let j=0,k=0;j<=rows;j++){
      const v=j/rows, phi=PI*v, y=1.1*cos(phi), ring=width(phi,y);
      const jaw=smooth((-y-.25)/.8);
      for(let i=0;i<=cols;i++,k+=3){
        const u=(i/cols-.5)*2;
        const angle=1.43*u+(PI-1.43)*u**5;
        const x=.775*ring*sin(angle)*(1-.13*jaw),a=abs(x);
        const front=smooth(cos(angle)*2);
        let z=.88*ring*cos(angle)-.055+.49*jaw**2;
        const eye=bell(a-.306,.205), orbit=bell(a-.32,.247)*bell(y-.06,.185);
        const cheek=bell(a-.4,.26)*bell(y+.25,.26);
        const hollow=bell(a-.29,.2)*bell(y+.1-.16*(a-.29),.061);
        const rim=bell(y-.24,.08)*eye;
        const lid=.069*eye*bell(y-.049,.084);
        // Bridge, tip and wings. The bridge starts below the brow.
        const run=(.13-y)/.34, under=smooth((y+.345)/.15);
        const nose=under*((.03+.135*min(1,max(0,run))**1.2)*smooth((run+.35)*1.7)*bell(x,.062+.045*max(0,min(1,run)))
          +.045*bell(x,.09)*bell(y+.195,.085)+.085*bell(a-.098,.045)*bell(y+.235,.05));
        const lip=bell(x,.195)*(.066*bell(y+.427,.042)+.075*bell(y+.514,.048));
        const muzzle=.072*bell(x,.305)*bell(y+.399,.23);
        const chin=.062*bell(x,.278)*bell(y+.805,.14);
        const cut=smooth((1-((angle-.485)/.45)**2-((y+.081)/.435)**2)*2.1)*front;
        const soft=cheek*(.035+.105*full)-hollow*(.076-.061*full);
        let relief=-.115*orbit+.064*rim+lid+soft+nose+lip+muzzle+chin;
        if(paired){
          options.shape(mesh.hp,k,x,y,z,angle,front,relief,soft);
          finish(k,x,y,z,phi,angle);
          continue;
        }
        if(depth){
          // Every exposed surface lies beneath the intact contour.
          let delta=.029;
          if(depth>1) delta+=.056+soft+.033*cheek;
          if(depth>2) delta+=.025+.15*orbit+lid;
          relief-=cut*delta;
        }
        mesh.hp[k]=x;mesh.hp[k+1]=y;mesh.hp[k+2]=z+front*relief;
        finish(k,x,y,z,phi,angle);
      }
    }
    ears();
  }
  // Hair lifts the scalp. Below the jaw the last rows draw in to a neck.
  function finish(k,x,y,z,phi,angle){
    const p=mesh.hp,a=abs(angle);
    const lift=(.045+.06*smooth((y-.2)/.8))*smooth((y-hairline(angle)+.02)/.2);
    if(lift>0){
      const nx=x/.6,ny=y/1.21,nz=z/.77,n=lift/(Math.hypot(nx,ny,nz)||1);
      p[k]+=nx*n;p[k+1]+=ny*n;p[k+2]+=nz*n;
    }
    const start=-.97+.62*smooth((a-.55)/1.9), from=Math.acos(start/1.1);
    if(phi<=from) return;
    const t=(phi-from)/(PI-from),w=smooth(t*1.7),cap=t>.999?0:1;
    const down=start-(1.75+start)*t;
    p[k]+=(cap*.44*sin(angle)-p[k])*w;
    p[k+1]+=(down-p[k+1])*w;
    p[k+2]+=(cap*.44*cos(angle)-.17-p[k+2])*w;
  }
  function ears(){
    const p=mesh.hp;
    for(let e=0,k=3*grid;e<2;e++) for(const [r,h] of rings) for(let i=0;i<around;i++,k+=3){
      const t=2*PI*i/around,side=e?1:-1;
      // Wider above than at the lobe, and leaning back.
      const up=cos(t)*r*.215,back=sin(t)*r*(.125+.03*cos(t))+.16*up;
      p[k]=side*(.765+.085*h+.25*back);
      p[k+1]=-.045+up;
      p[k+2]=-.1-back;
    }
  }

  // A generated colour map in unwrapped coordinates. Only the surface
  // pigment changes with the pigment control. Light is applied separately.
  const size=paired?320:(small?320:512), tex=new Uint8ClampedArray(size*size*3);
  function paintSkin(){
    const base=palette[tone];
    for(let j=0,k=0;j<size;j++){
      const phi=PI*j/size, y=1.1*cos(phi), ring=width(phi,y);
      for(let i=0;i<size;i++,k+=3){
        const u=(i/size-.5)*2,angle=1.43*u+(PI-1.43)*u**5;
        const x=.775*ring*sin(angle)*(1-.13*smooth((-y-.25)/.8)),a=abs(x);
        let r=base[0],g=base[1],b=base[2];
        if(cos(angle)>.15){
          const q=(a-.31)/.192, lid=.027+.049*q*q+.016*q;
          const eye=smooth((1-abs(q))*5);
          const blush=bell(a-.41,.19)*bell(y+.21,.16);
          const under=bell(q,.91)*bell(y+.092-.035*q,.072)*shade;
          const lipline=-.47+.028*(a/.23)**2-.01*bell(a-.063,.04);
          const mouth=smooth((.244-a)*12);
          const lips=mouth*bell(y-lipline,.063-.014*bell(x,.035));
          const crease=mouth*bell(y-lipline,.009);
          const brow=eye*bell(y-.254+.05*q*q-.02*q,.027-.006*q)*(.82+.18*sin(150*x+60*y));
          const lashes=eye*bell(y-lid,.009);
          const nostril=bell(a-.093,.04)*bell(y+.267-.08*(a-.093),.015);
          const outside=a-.46;
          const fan=bell(outside-.102,.095)*(bell(y-.079+.55*outside,.007)+bell(y-.085-.105*outside,.007)+bell(y-.062+.98*outside,.007));
          const fold=eye*bell(y-lid+.09,.009);
          const forehead=bell(a,.43)*bell(y-.52,.129)*bell(sin(37*y+4*a*a),.23);
          const texture=(fan+fold+.53*forehead)*.068*detail;
          const tint=1-texture-.38*under-.66*brow-.72*lashes-.52*nostril-.43*crease
            -.13*eye*bell(y-lid-.082,.013);
          r*=tint*(1+.035*blush-.06*lips);
          g*=tint*(1-.09*blush-.34*lips-.13*under);
          b*=tint*(1-.04*blush-.14*lips);
          if(paired && depth && options.paint(tex,k,x,y,angle)) continue;
          const window=((angle-.485)/.414)**2+((y+.081)/.416)**2;
          const radius=Math.hypot((x-.313)/.232,(y-.061)/.164);
          if(!paired && depth && x>0 && window<1 && cos(angle)>.28){
            if(window>.91){r=161;g=72;b=53}
            else if(depth===3){
              const d=smooth((radius-.76)*4);
              r=71+d*169;g=44+d*172;b=34+d*139;
            }else if(depth===2 && radius>1.32){
              r=225;g=182;b=140;
            }else if(depth===2 && radius>.32){
              const fibres=sin(85*radius+sin(25*x))*.13+1;
              r=178*fibres;g=63*fibres;b=55*fibres;
            }else if(depth===1 && y<-.035-.15*bell(x-.31,.19)){
              const cell=sin(57*x+sin(32*y))*cos(y*53+sin(18*x));
              r=235+18*cell;g=173+31*cell;b=70+21*cell;
            }
          }
        }
        // Strands run down from the crown and end unevenly at the hairline.
        const strand=sin(97*angle+5*sin(5*y))*.4+sin(171*angle-9*y)*.3+sin(17*angle+3*y)*.3;
        const scalp=smooth((y-hairline(angle)+.03*strand)/.06);
        if(scalp>0){
          const hair=hairs[tone],shine=1+.17*strand+.42*bell(y-.8+.08*strand,.13);
          r+=(hair[0]*shine-r)*scalp;g+=(hair[1]*shine-g)*scalp;b+=(hair[2]*shine-b)*scalp;
        }
        tex[k]=r;tex[k+1]=g;tex[k+2]=b;
      }
    }
  }

  // Cache vertex light in head coordinates. Turning the camera around
  // the head keeps the lamp fixed relative to the face.
  const gain=new Float32Array(mesh.n);
  function illuminate(){
    const angle=light*PI/180, up=sin(angle), forward=cos(angle), p=mesh.hp;
    for(let j=0,i=0;j<=rows;j++) for(let x=0;x<=cols;x++,i++){
      const a=3*(i-(x?1:0)),b=3*(i+(x<cols?1:0));
      const d=3*(i-(j?stride:0)),e=3*(i+(j<rows?stride:0));
      const ax=p[b]-p[a],ay=p[b+1]-p[a+1],az=p[b+2]-p[a+2];
      const bx=p[d]-p[e],by=p[d+1]-p[e+1],bz=p[d+2]-p[e+2];
      const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;
      const diffuse=(ny*up+nz*forward)/(sqrt(nx*nx+ny*ny+nz*nz)||1);
      gain[i]=.5+.07*ny/(sqrt(nx*nx+ny*ny+nz*nz)||1)+.6*max(0,diffuse);
    }
    // Ears: the hollow inside the rim is darker.
    for(let i=grid;i<mesh.n;i++){
      const r=Math.floor((i-grid)%shell/around),t=(i-grid)%around*2*PI/around;
      gain[i]=(.62+.2*cos(t)*up+.22*forward*(.5-.5*sin(t)))*[.72,.76,.98,1.12,1,.8][r];
    }
  }
  const surface=document.createElement("canvas"),ctx=surface.getContext("2d");
  let image,zbuf;
  const uu=new Float32Array(mesh.n),vv=new Float32Array(mesh.n);
  for(let i=0;i<mesh.n;i++){
    uu[i]=(i%stride)*(size-1)/cols;vv[i]=Math.floor(i/stride)*(size-1)/rows;
  }
  // Ears take their colour from plain skin under the jaw.
  for(let i=grid;i<mesh.n;i++){uu[i]=(size-1)*.5;vv[i]=(size-1)*.9}
  // Rasterise projected triangles with interpolated colour coordinates
  // and a depth buffer so the nose occludes the far cheek in profile.
  function triangle(a,b,c,w,h,pixels){
    const s=mesh.sp,p=mesh.cp;
    const x=s[2*a],y=s[2*a+1],dx=s[2*b]-x,dy=s[2*b+1]-y,ex=s[2*c]-x,ey=s[2*c+1]-y;
    const det=dx*ey-dy*ex;
    if(det<=.00001) return;
    const x0=max(0,Math.ceil(x+min(0,dx,ex))),x1=min(w-1,Math.floor(x+max(0,dx,ex)));
    const y0=max(0,Math.ceil(y+min(0,dy,ey))),y1=min(h-1,Math.floor(y+max(0,dy,ey)));
    const du=ey/det,dv=-dy/det,dt=-du-dv;
    // Along a row, depth, light and place in the skin map change by fixed steps.
    const zu=p[3*b+2]-p[3*a+2],zv=p[3*c+2]-p[3*a+2],dz=zu*du+zv*dv;
    const gu=gain[b]-gain[a],gv=gain[c]-gain[a],df=gu*du+gv*dv;
    const mu=uu[b]-uu[a],mv=uu[c]-uu[a],nu=vv[b]-vv[a],nv=vv[c]-vv[a];
    for(let j=y0;j<=y1;j++){
      const U=((x0-x)*ey-(j-y)*ex)/det,V=((j-y)*dx-(x0-x)*dy)/det;
      // Only the part of the row inside the triangle: where u, v and 1-u-v are not negative.
      let lo=0,hi=x1-x0;
      for(let e=0;e<3;e++){
        const at=(e?e>1?1-U-V:V:U)+.00001,step=e?e>1?dt:dv:du;
        if(step>0) lo=max(lo,Math.ceil(-at/step));
        else if(step<0) hi=min(hi,Math.floor(-at/step));
        else if(at<0) hi=-1;
      }
      let u=U+lo*du,v=V+lo*dv,z=p[3*a+2]+u*zu+v*zv+3,f=gain[a]+u*gu+v*gv;
      for(let k=j*w+x0+lo,end=j*w+x0+hi;k<=end;k++,u+=du,v+=dv,z+=dz,f+=df){
        if(z<=zbuf[k]) continue;
        zbuf[k]=z;
        const at=3*((uu[a]+mu*u+mv*v+.5|0)+size*(vv[a]+nu*u+nv*v+.5|0)),o=4*k;
        pixels[o]=tex[at]*f;pixels[o+1]=tex[at+1]*f;pixels[o+2]=tex[at+2]*f;pixels[o+3]=255;
      }
    }
  }
  // A small image keeps turning quick. A still face gets a sharper one.
  function draw(sharp){
    const res=min((paired?(small?168:208):(small?244:276))*(sharp===true?2.5:1)|0,node.height,node.width);
    if(surface.width!==res || !image){
      surface.width=surface.height=res;
      image=ctx.createImageData(res,res);zbuf=new Float32Array(res*res);
    }
    image.data.fill(0);zbuf.fill(0);
    scene.begin(res,res,centres);
    scene.xform(mesh.hp,mesh.cp,mesh.sp,mesh.n,false);
    for(const f of faces){
      triangle(f[0],f[1],f[2],res,res,image.data);
      triangle(f[0],f[2],f[3],res,res,image.data);
    }
    // The neck fades out at the lower edge.
    for(let j=Math.floor(res*.88);j<res;j++) for(let i=0,k=4*j*res+3,f=(res-j)/(res*.12);i<res;i++,k+=4) image.data[k]*=f;
    ctx.putImageData(image,0,0);
    const side=min(canvas.w,canvas.h);
    canvas.ctx.clearRect(0,0,canvas.w,canvas.h);
    canvas.ctx.drawImage(surface,(canvas.w-side)/2,(canvas.h-side)/2,side,side);
  }
  function update(settings,rebuild,repaint){
    ({depth,full,light,tone,shade,detail}=settings);
    if(rebuild) geometry();
    if(repaint) paintSkin();
    illuminate();
  }
  return {node,mesh,draw,update};
}
