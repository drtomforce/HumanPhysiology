// Orthographic 3D meshes in millimetres. Use the lab's camera and touch
// convention. A depth buffer resolves overlapping lips and cut surfaces.
function Larynx(node, selectPart) {
  const cam={yaw:0,pitch:65,zoom:1,view:0,layer:0};
  const scene=R3D.scene(cam, p=>p, 1e8);
  const ctx=node.getContext("2d");
  const {sin,cos,PI,exp,abs,sqrt,max,min}=Math;
  const tau=2*PI;
  const anatomy=[
    ["Airway","The glottis is the space between the true vocal folds. Air passes up from the trachea during phonation."],
    ["Epiglottis","This leaf of elastic cartilage helps protect the entrance to the larynx during swallowing."],
    ["Aryepiglottic fold","A mucosal ridge running from the epiglottis to the arytenoid region, forming the lateral rim of the inlet."],
    ["False vocal fold","The vestibular fold lies above the true vocal fold, separated from it by the laryngeal ventricle."],
    ["Vocal fold","The vibrating free edge runs from the anterior commissure to the vocal process of the arytenoid. The upper margin trails the lower margin in this model."],
    ["Arytenoid","The paired arytenoid cartilages move on the cricoid. Here they are covered by mucosa. Their vocal processes set the posterior separation of the folds."],
    ["Thyroid cartilage","The two laminae meet anteriorly to form a shield around the vocal folds."],
    ["Cricoid cartilage","A complete ring with a high posterior plate that supports the arytenoids."],
    ["Trachea","Cartilage rings support the airway below the cricoid and are open posteriorly."],
    ["Glottis","The opening between the vocal folds. Follow the glottal area trace while moving the cycle slider."],
    ["Vocalis","The medial part of the thyroarytenoid muscle forms the body of the vocal fold."],
    ["Cricothyroid muscle","Contraction tilts the thyroid relative to the cricoid and helps stretch the folds."],
    ["Vocal nodule","A small bilateral prominence on the vibrating edge can leave a gap on either side during closure."],
    ["Subglottis","The airway below the true vocal folds leads down to the trachea."],
    ["Thyroarytenoid","Shortens and thickens the folds. Its medial portion is the vocalis."],
    ["Lateral cricoarytenoid","Rotates the vocal processes inward to adduct the folds."],
    ["Posterior cricoarytenoid","Rotates the vocal processes outward to abduct the folds."],
    ["Interarytenoid","Draws the arytenoids together and narrows the posterior opening."],
    ["Recurrent laryngeal nerve","Motor supply to the intrinsic muscles shown except the cricothyroid. Branches are schematic."],
    ["External laryngeal nerve","The external branch of the superior laryngeal nerve supplies the cricothyroid."],
    ["Anterior attachment","The vocal ligaments attach anteriorly to the inner thyroid cartilage. The exposed band marks this connection."]
  ];
  let s, ratio, w,h,scale,low,section=false,faces=0,dirty=true;
  let base, frame, depth, depth0, ids, ids0, pixels, background, bbox;
  let fixed=[], moving=[], restore=[];
  const point=new Float32Array(3), screen=new Float32Array(2), rotated=new Float32Array(3);
  function project(x,y,z){
    point[0]=x; point[1]=y; point[2]=z;
    scene.xform(point,rotated,screen,1,false);
    return [screen[0]/ratio,screen[1]/ratio,rotated[2]];
  }

  // A repeatable vascular pattern in surface coordinates. Diffuse mottling
  // is kept small so the boundary of the fold stays readable.
  function tissue(){
    const c=document.createElement("canvas");
    c.width=c.height=512;
    const g=c.getContext("2d");
    let seed=23;
    const rand=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296);
    function branch(x,y,a,n,width){
      g.beginPath();g.moveTo(x,y);
      let fork;
      for(let j=0;j<n;j++){
        a+=(rand()-.5)*.51;
        x+=cos(a)*3; y+=sin(a)*3;
        g.lineTo(x,y);
        if(j===n>>1) fork=[x,y,a];
      }
      g.strokeStyle="rgba(102,0,0,.32)";g.lineWidth=width;g.stroke();
      if(width>.6) branch(fork[0],fork[1],fork[2]+(rand()>.5?.7:-.7),n>>1,width*.66);
    }
    for(let i=0;i<80;i++) branch(rand()*512,rand()*512,rand()*tau,20+Math.floor(rand()*45),rand()*1.7+.3);
    const data=g.getImageData(0,0,512,512).data, tex=new Float32Array(512*512);
    for(let i=0;i<tex.length;i++){
      const u=i%512,v=i>>9;
      tex[i]=.023*sin(.047*u+sin(.032*v)*3)*cos(.082*v)+.017*cos(.19*u+.08*v)+.05*(rand()-.5)-.38*data[i*4+3]/255;
    }
    return tex;
  }
  const texture=tissue();
  // One grid per continuous surface. Rows carry intrinsic colour and
  // ambient occlusion, including the dark recess of the ventricle.
  function grid(id,n,m,fn,wrap=false,dynamic=false){
    if(cam.layer&&[1,2,3,13].includes(id))return;
    if(cam.layer===3&&id===11)return;
    const count=(n+1)*(m+1);
    const mesh={id,n,m,wrap,p:new Float32Array(count*3),q:new Float32Array(count*3),
      xy:new Float32Array(count*2),rgb:new Float32Array(count*3),shade:new Float32Array(count*6)};
    for(let j=0,k=0;j<=m;j++) for(let i=0;i<=n;i++,k++){
      const [x,y,z,color,ao=1]=fn(i/n,j/m,i,j);
      mesh.p.set([x,y,z],k*3);
      for(let a=0;a<3;a++) mesh.rgb[k*3+a]=color[a]*ao;
    }
    faces+=n*m;
    (dynamic?moving:fixed).push(mesh);
    return mesh;
  }
  const pink=[228,126,118], blush=[248,164,147], rose=[192,79,79], dark=[107,37,48],
    red=[176,58,56], bone=[185,201,200], ivory=[251,221,183], pearl=[255,240,214];
  function build(){
    fixed=[];moving=[];faces=0;
    const n=low?28:56;
    const GA=(x,a,b)=>exp(-(((x-a)/b)**2));
    // Transverse loft. Anterior is -z. The ventricular ridges are
    // narrower laterally, exposing the pale superior fold surfaces.
    function loft(id,rows,modify){
      grid(id,n,rows.length-1,(u,v,i,j)=>{
        const a=tau*u, ca=cos(a), sa=sin(a);
        const [r,y,front,back,col,ao]=rows[j];
        const p=[sa*r,y,-ca*(ca>0?front:back),col,ao];
        if(modify) modify(p,ca,sa,j,v);
        return p;
      },true);
    }
    // Airway and subglottic funnel.
    loft(13,[
      [7,-26,7,7,dark,.32],[7,-14,7,7,dark,.38],[7.2,-8,8,7.8,dark,.43],
      [6,-4,8.2,8.4,rose,.47],[5.3,-1,8.4,8.6,rose,.55],
      [6.8,.4,8.7,9,pink,.6],[8,1,9.3,9.6,dark,.6]
    ]);
    loft(3,[
      [8,1,9.3,9.6,dark,.6],[7,1.3,9,9.4,dark,.78],
      [5.4,1.9,8.5,8.8,rose,.88],[4.8,2.7,8.35,8.6,pink],
      [5.1,3.55,8.55,8.9,blush],[6.1,4,8.8,9,pink],
      [7.6,4.3,9,9.5,rose,.95],[8.6,5.4,9.5,10,pink,.85]
    ],(p,c,a,j,v)=>{
      p[0]*=1-.12*c*sin(v*PI);p[1]-=1.5*c*c*sin(v*PI);p[2]+=c*.5*sin(v*PI)*c*c;if(j===7&&c<0)p[2]-=.84*GA(p[0],0,3.8);
    });
    // Paired posterior prominences and interarytenoid notch.
    loft(2,[
      [8.6,5.4,9.5,10,pink,.85],[8.65,6,9.7,10.1,pink,.92],
      [8.9,6.7,10,10.5,pink],[9.3,7.3,10.3,10.8,blush],
      [9.9,7.8,10.8,11.3,blush],[10.6,8.1,11,12,blush],
      [11.4,7.9,11.5,12.6,pink],[12.15,7.35,12.2,13,pink],
      [12.85,6.1,12.6,13.4,pink],[13.2,4,13.1,13.5,rose],
      [13.1,2,13.2,13.2,red],[11.3,-5,12,12,red,.76],
      [9,-11,9,9.9,dark],[8.4,-14,8,8.4,rose]
    ],(p,c,a,j,v)=>{
      const lip = (j===0||j>=11)?0:sin(PI*j/11);
      const x=abs(p[0]);
      const lobe=c<0?GA(x,3.7+1.6*s.gap,1.62+1.38*lip):0;
      const ridge=c<0?GA(x,6.75+s.gap,1.56):0;
      p[1]+=lip*(4.1*c+1.45*GA(c,-.68,.16)-1.2*GA(c,0,.35))
          +lobe*5.35*GA(j,4,3.55)*min(j,1)+ridge*1.7*lip;
      if(c<0){
        p[2]-=min(j,1)*GA(j,2,2.4)*(lobe*2.08+1.52*GA(x,0,3.8));
        if(j===0)p[2]-=.84*GA(x,0,3.8);
        if(j>0&&j<7)p[4]=(.88+.12*lobe)*(1-.24*GA(x,0,1.6));
      }
      p[0]+=lip*(.29*sin(4*PI*c)*a+.1*sin(6*c));
    });
    // The lower tracheal lumen recedes into shadow in superior views.
    grid(0,n,1,(u,v)=>[v*7.1*sin(tau*u),-25.98,v*7.1*cos(tau*u),[16,6,10]],true);
    // The epiglottis curls laterally, narrowing to the petiole.
    const tree=[[0,1.3,-9.6,.6],[4,3,-10,1.1],[8,6,-10.9,1.6],[11,8.8,-11.4,1.6],
      [14,10.1,-11.8,1.5],[16,11,-12.1,1.3],[18,10.2,-12.6,1.25],
      [19.5,8.6,-13.1,1.05],[20.6,5.2,-13.45,.75],[21,0,-13.6,0]];
    grid(1,low?24:40,tree.length-1,(u,v,i,j)=>{
      const [y,r,z,d]=tree[j], a=u*tau,x=r*sin(a);
      return [x,y-.014*x*x+.35*sin(x*.6)*v,z+.043*x*x+d*cos(a)+.58*cos(.65*x)*v+2.2*GA(y,21,3.1),
        j>6?[255,185,158]:j<3?rose:[248,147,136],.8+.2*v];
    },true);
    function bulb(id,x,y,z,rx,ry,rz,col,tilt=0){
      grid(id,low?10:16,low?7:10,(u,v)=>{
        const a=tau*u,b=PI*v,dx=rx*sin(b)*sin(a);
        return [x+dx+tilt*sin(b)*cos(a),y+ry*sin(b)*cos(a),z+rz*cos(b),col,.85+.15*sin(b)];
      },true);
    }
    // Tracheal wall and incomplete cartilage rings.
    loft(8,[[7,-26,7,7,dark],[8,-26,8,8,dark],[8.1,-13,8,8,rose]]);
    for(let i=0;i<3;i++){
      grid(8,low?16:28,6,(u,v)=>{
        const a=(u-.5)*5.1,r=8.05+sin(PI*v)*.99;
        return [r*sin(a),-25.75+4*i+v*3.1,-r*cos(a),bone,.81+.19*sin(PI*v)];
      });
    }
    loft(7,[[8,-15,8,8,rose],[9.3,-15,9,9,bone],[10,-14,9.5,10,bone],
      [10.4,-11,10,10.5,bone],[10,-10,9.6,10,bone],[8.7,-10,8.7,9,bone]],
      (p,c,a,j,v)=>{p[1]+=9*v*(1-c)/2; p[2]+=max(0,-c)*v*2;});
    // A tapered muscle belly or nerve segment along its attachment axis.
    function band(id,a,b,r,drive=0){
      const {norm,sub,cross}=R3D.v3;
      const d=norm(sub(b,a)),e=norm(cross(d,[0,1,.1])),f=cross(d,e);
      const color=id===20?ivory:id===5?bone:id>=18?[255,206,74]:[177+drive*.63,73-drive*.32,66-drive*.25];
      grid(id,id>=18?6:10,id>=18?2:6,(u,v)=>{
        const w=r*(id>=18?1:.36+.64*sin(PI*v)**.66)*(1+drive*.002);
        const p=a.map((z,i)=>z+(b[i]-z)*v+w*(e[i]*cos(tau*u)+f[i]*sin(tau*u)));
        return [...p,color,.9+.1*sin(PI*v)];
      },true);
    }
    const root=8-s.length;
    if(cam.layer){
      const half=3+s.wedge*.65-.009*(s.ia-50);
      const anchor=-15.2-(s.ct-35)*.016;
      if(cam.layer!==3){
        band(20,[0,-.8,anchor],[0,-.8,root+.5],1.12);
        band(17,[-half,3,11],[half,3,11],1.6,s.ia);
      }
      for(const side of [-1,1]){
        const pivot=side*half,process=side*(s.wedge+(side>0?s.leak:0));
        bulb(5,pivot,2.4,9.7,2.5,4.1,2.45,bone,side*.35);
        const outer=[pivot+side*2.7,.3,9.1+s.wedge];
        band(5,[pivot,1,9.6],[process,0,8],1.52);
        band(5,[pivot,1,9.6],outer,1.35);
        if(cam.layer===3)continue;
        band(14,[side*1.6,-1.7,anchor+.9],[pivot+side*2,-1,8.6],1.85,s.ta);

        band(15,[side*8,-6,1],outer,1.8,s.lca);
        band(16,[side*2.1,-11,11.3],outer,2.2,s.pca);
        if(cam.layer===2){
          const branch=[side*9,-3,10];
          band(18,[side*7,-24,8],branch,.34);
          band(18,branch,[pivot,4,12],.27);
          band(18,branch,[side*4,-6,12.7],.25);
          band(18,branch,[side*8,0,3],.24);
          band(18,[side*8,0,3],[side*3,0,-3],.22);
          band(19,[side*15,11,-2],[side*14,-4,-8],.32);
          band(19,[side*14,-4,-8],[side*6,-10,-11.6],.3);
        }
      }
    }
    // Thyroid laminae, superior notch and cornua.
    grid(6,low?28:44,10,(u,v,i,j)=>{
      const a=(u-.5)*4.16,c=cos(a),b=sin(a);
      const top=5+4*GA(abs(a),.45,.35)-2*GA(a,0,.13)+9*GA(abs(a),2.08,.14);
      const edge=sin(PI*v)**.38;
      const r=12.35+v*1.55+edge*.88;
      const x=Math.sign(a)*sin(min(1.56,abs(a)*1.09))*(r-1.6*GA(abs(a),2.08,.32));
      return [x,-9+3*b*b+(top+9-3*b*b)*v-5*(1-v)*GA(abs(a),2.08,.14),
        -(r+.52)*c-max(0,c)*(s.ct-35)*.025*v-1.34*GA(a,0,.42)+1.2*b*b,bone,.78+.18*edge+.04*sin(6*a+v)];
    });
    for(const side of [-1,1]){
      bulb(11,side*5.6,-9.6,-9.7,3.25,4.8-.01*s.ct,1.9+.008*s.ct,[170+.8*s.ct,58,56],side*2.2);
      if(cam.layer===3)continue;
      const widths=[6.5,6.1,4.8,3,1.65,.83,.34,.1,0,0,0,0,0,.24,.8,1.8,4,6.3];
      const heights=[-3.5,-.4,.15,.53,.78,.94,.9,.82,.65,.1375,-.375,-.8875,-1.4,-1.87,-2.35,-3.15,-3.86,-4.3];
      const colors=[dark,rose,pink,ivory,pearl,pearl,pearl,pearl,ivory,ivory,ivory,ivory,pink,pink,rose,red,red,dark];
      if(cam.layer){
        const muscle=[193+.6*s.voc,85-.5*s.voc,74-.4*s.voc];
        colors.splice(1,5,red,red,muscle,muscle,blush);
      }
      const fold=grid(4,low?14:26,widths.length-1,(t,v,i,j)=>{
        return [0,heights[j],root+s.length*t,colors[j],(.64+.36*sin(PI*t)**.48)*(j>12?.78:1)];
      },false,true);
      fold.side=side;fold.widths=widths;fold.heights=heights;
    }
    dirty=true;
  }
  function deform(mesh,phase){
    const {side,n,m,p,widths,heights}=mesh;
    for(let j=0,k=0;j<=m;j++){
      const level=min(1,max(0,(heights[j]+1.4)/2.05));
      const travel=Voice.opening(s,phase,side,level);
      const other=Voice.opening(s,phase,-side,level);
      for(let i=0;i<=n;i++,k+=3){
        const t=i/n,bow=sin(PI*t);
        const edge=Voice.edge(s,t,side,travel,other);
        const span=max(sqrt(max(0,1-(2*t-1)**2*.94)),(edge+.55)/6.5);
        const influence=max(0,1-widths[j]/6.5);
        p[k]=side*(widths[j]*span+edge*influence);
        p[k+1]=heights[j]*(1+.003*(s.ta-40))+influence*bow*travel*.13;
      }
    }
  }
  // Vertex lighting, then scan convert triangles with interpolated depth,
  // diffuse colour, gloss and texture coordinates. No per-pixel allocation.
  function render(g){
    const {id,n,m,wrap,p,q,xy,rgb,shade}=g;
    scene.xform(p,q,xy,(n+1)*(m+1),false);
    for(let j=0,k=0;j<=m;j++) for(let i=0;i<=n;i++,k++){
      const a=3*(k-(i?1:wrap?1-n:0)),b=3*(k+(i<n?1:wrap?1-n:0));
      const c=3*(k-(j?n+1:0)),d=3*(k+(j<m?n+1:0));
      const ax=q[b]-q[a],ay=q[b+1]-q[a+1],az=q[b+2]-q[a+2];
      const bx=q[d]-q[c],by=q[d+1]-q[c+1],bz=q[d+2]-q[c+2];
      let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;
      const len=(z<0?-1:1)/(sqrt(x*x+y*y+z*z)||1);
      x*=len;y*=len;z*=len;
      const diffuse=max(0,-.43*x+.55*y+.71*z);
      const rim=max(0,.66*x+.45*y-.25*z);
      const gloss=max(0,-.24*x+.31*y+.92*z);
      const light=(.55+.53*diffuse+.39*rim)*(1-min(1,max(0,(cam.pitch-35)/30))*min(.52,max(0,-(p[3*k+1]+4)*.03)));
      const f=6*k;
      shade[f]=rgb[3*k]*light;
      shade[f+1]=rgb[3*k+1]*light;
      shade[f+2]=rgb[3*k+2]*light;
      shade[f+3]=gloss;
      shade[f+4]=i/n*(id===4?370:1024);
      shade[f+5]=j/m*(id===4?230:380);
    }
    for(let j=0,k=0;j<m;j++,k++) for(let i=0;i<n;i++,k++){
      triangle(g,k,k+1,k+n+1);
      triangle(g,k+n+1,k+1,k+n+2);
    }
  }
  function triangle(g,a,b,c){
    const {id,p,q,xy,shade:r}=g;
    if(section && (id===11 || id===6 || p[3*a+2]+p[3*b+2]+p[3*c+2]>.001))return;
    const x=xy[a*2], y=xy[a*2+1], xb=xy[b*2], yb=xy[b*2+1], xc=xy[c*2], yc=xy[c*2+1];
    const x0=max(0,Math.ceil(min(x,xb,xc))),x1=min(w-1,Math.floor(max(x,xb,xc)));
    const y0=max(0,Math.ceil(min(y,yb,yc))),y1=min(h-1,Math.floor(max(y,yb,yc)));
    const det=(yb-yc)*(x-xc)+(xc-xb)*(y-yc);
    if(abs(det)<.001 || x1<x0 || y1<y0)return;
    const du=(yb-yc)/det,dv=(yc-y)/det;
    const A=a*6,B=b*6,C=c*6,za=q[3*a+2],zb=q[3*b+2],zc=q[3*c+2];
    const wet=id===1||id===2||id===3||id===5;
    let part=id===2 && p[a*3+2]>6 && abs(p[a*3])<6.2 ? 5 : id;
    if(cam.layer&&id===4&&a<5*(g.n+1))part=a<2*(g.n+1)?14:10;
    if(id===4&&s.nodules&&abs(p[a*3+2]+1.12)<1&&abs(p[a*3])<1.6)part=12;
    for(let j=y0;j<=y1;j++){
      let u=du*(x0-xc)+(xc-xb)*(j-yc)/det, v=dv*(x0-xc)+(x-xc)*(j-yc)/det;
      for(let i=x0,k=j*w+i;i<=x1;i++,k++,u+=du,v+=dv){
        const t=1-u-v;
        if(u<-.00001||v<-.00001||t<-.00001)continue;
        const z=za*u+zb*v+zc*t;
        if(z<depth[k])continue;
        const ghost=id===6&&cam.layer>0&&cam.layer<3;
        if(!ghost){depth[k]=z;ids[k]=part;}
        const U=r[A+4]*u+r[B+4]*v+r[C+4]*t,V=r[A+5]*u+r[B+5]*v+r[C+5]*t;
        let noise=texture[((V&511)<<9)+(U&511)]*(wet?1.25:.35);
        if(id>=14&&id<=17)noise+=.038*sin(U*.27+.7*sin(V*.035));
        let gloss=r[A+3]*u+r[B+3]*v+r[C+3]*t;
        gloss*=gloss;gloss*=gloss;gloss*=gloss;gloss*=gloss;
        const spec=(wet?65:17)*gloss*gloss + (wet?12:7)*gloss;
        const R=min(255,(r[A]*u+r[B]*v+r[C]*t)*(1+noise*.62)+spec);
        const G=min(255,(r[A+1]*u+r[B+1]*v+r[C+1]*t)*(1+noise)+spec);
        const D=min(255,(r[A+2]*u+r[B+2]*v+r[C+2]*t)*(1+noise)+spec);
        const color=0xff000000|(D<<16)|(G<<8)|R;
        if(ghost){
          const old=pixels[k],mask=0xfcfcfc;
          pixels[k]=old?(0xff000000|((old&mask)>>>2)*3+((color&mask)>>>2)):(0x42ffffff&color);
        }else pixels[k]=color;
      }
    }
  }
  let turning=false, settle;
  // Reduce the raster during a drag. Delay rebuilding the high-resolution
  // depth cache until the last pointer or key event has settled.
  function interactive(){
    if(!turning){turning=true; resize();}
    clearTimeout(settle);
    settle=setTimeout(()=>{
      turning=false;resize();node.dispatchEvent(new Event("settle"));
    },180);
  }
  function resize(){
    low=node.clientWidth<600||turning;
    ratio=window.__exportDpr || (turning ? min(1,320/node.clientHeight) :
      min(max(1.3,devicePixelRatio),1.6,1300/node.clientWidth,760/node.clientHeight));
    node.width=w=Math.round(node.clientWidth*ratio);
    node.height=h=Math.round(node.clientHeight*ratio);
    base=ctx.createImageData(w,h);frame=ctx.createImageData(w,h);
    pixels=new Uint32Array(frame.data.buffer);background=new Uint32Array(base.data.buffer);
    depth=new Float32Array(w*h);depth0=new Float32Array(w*h);
    ids=new Uint8Array(w*h);ids0=new Uint8Array(w*h);
    if(s)build();
  }
  function draw(phase=.45){
    if(!w||!h||!s)return;
    if(dirty){
      section=cam.view===2;
      const close=cam.view===1, outside=cam.view===3||cam.view===4;
      const dim=section?39:close?27:outside?60:43;
      scale=cam.zoom*min(h/dim,w/(dim*(low?1.13:1)));
      scene.begin(w,h,{c:[0,section||close?1:outside?-4:-.65,0],r:min(w,h)*.47/scale});
      pixels.fill(0);depth.fill(-Infinity);ids.fill(0);
      // Render the upper tissues first to reject hidden fragments early.
      for(const g of fixed)if(g.id<=3&&g.id!==0)render(g);
      for(const g of fixed)if(g.id===0||g.id>3&&g.id!==6)render(g);
      for(const g of fixed)if(g.id===6)render(g);
      background.set(pixels);depth0.set(depth);ids0.set(ids);
      let left=w,right=0,top=h,bottom=0;
      for(const x of [-7,7]) for(const y of [-5.2,2]) for(const z of [8-s.length,8]){
        const v=project(x,y,z);
        left=min(left,v[0]*ratio);right=max(right,v[0]*ratio);
        top=min(top,v[1]*ratio);bottom=max(bottom,v[1]*ratio);
      }
      bbox=[max(0,Math.floor(left)-2),max(0,Math.floor(top)-2),min(w,Math.ceil(right)+2),min(h,Math.ceil(bottom)+2)];
      restore=[];
      for(let j=bbox[1];j<bbox[3];j++){
        const at=w*j+bbox[0],end=w*j+bbox[2];
        restore.push({at,color:background.subarray(at,end),z:depth0.subarray(at,end),part:ids0.subarray(at,end)});
      }
    }else{
      for(const row of restore){
        pixels.set(row.color,row.at);depth.set(row.z,row.at);ids.set(row.part,row.at);
      }
    }
    for(const g of moving){deform(g,phase);render(g);}
    if(dirty)ctx.putImageData(frame,0,0);
    else ctx.putImageData(frame,0,0,bbox[0],bbox[1],bbox[2]-bbox[0],bbox[3]-bbox[1]);
    if(section)cut();
    dirty=false;
  }
  function cut(){
    ctx.save();ctx.scale(ratio,ratio);
    function surface(coords,color){
      ctx.beginPath();
      for(const [x,y] of coords) ctx.lineTo(...project(x,y,0));
      ctx.closePath();
      const bounds=coords.map(p=>p[1]),a=project(0,max(...bounds),0),b=project(0,min(...bounds),0);
      const grad=ctx.createLinearGradient(0,a[1],0,b[1]);
      grad.addColorStop(0,color);grad.addColorStop(1,R3D.rgbs(R3D.rgb(color),.72));
      ctx.fillStyle=grad;ctx.fill();
    }
    for(const g of moving){
      const side=g.side, edge=[];
      function cap(points,col){surface(points.map(([x,y])=>[x*side,y]),col);}
      cap([[5.3,-1],[6,-4],[7.2,-8],[7,-14],[7,-26],[8,-26],[8.5,-14],[10,-12],[10,-7],[12,-5],[13,1],[12,4],[8,1]],"#a9534c");
      cap([[8.4,-14.9],[9.3,-15],[10,-14],[10.4,-7.2],[9.8,-6],[8.6,-5.7],[8,-9]],"#a4b9b9");
      cap([[11.5,-6.5],[12.8,-6],[14,2],[13.85,5],[13.2,5.5],[12.6,4],[12,-2]],"#c6d5d0");
      for(let j=0;j<=g.m;j++){
        const k=3*((g.n+1)*j+g.n/2);
        edge.push([g.p[k],g.p[k+1]]);
      }
      surface(edge,"#fff5dc");
      for(const [offset,color] of [[.1,"#eeb895"],[.34,"#e3cf90"]]){
        surface(edge.slice(1,-1).map(([x,y],j)=>[x+side*offset,y+(j<7?-.65:j<11?0:.65)*offset]),color);
      }
      surface(edge.slice(1,-1).map(([x,y],j)=>[x+side*.68,y+(j<7?-.52:j<11?0:.47)]),"#ad4743");
      surface([[4.8,2.7],[5.1,3.55],[6.1,4],[7.6,4.3],[8.6,5.4],[10,6.65],[11.4,6.7],[12.7,5.5],[13,2],[11.5,-5],[6,-4],[6,.4],[8,1],[7,1.3],[5.4,1.9]].map(([x,y])=>[x*side,y]),"#c87568");
    }
    ctx.restore();
  }
  function pick(x,y){
    if(section){
      const X=abs((x*ratio-w/2)/scale),Y=1-(y*ratio-h/2)/scale;
      if(X>=2.4&&X<=5.4&&Y<-.5&&Y>-2.4)return 10;
      if(X>12&&X<13.7&&Y>-6&&Y<5)return 6;
    }
    const id=ids[Math.round(y*ratio)*w+Math.round(x*ratio)];
    return id===0&&cam.pitch>45?9:id;
  }
  function turn(dx,dy){
    interactive();
    if(cam.view===2)cam.view=0;
    cam.yaw+=dx;cam.pitch=min(85,max(-85,cam.pitch+dy));dirty=true;
    node.dispatchEvent(new Event("turn"));
  }
  R3D.turnable(node,{turn,tap(e){
    const b=node.getBoundingClientRect();
    selectPart(pick(e.clientX-b.left,e.clientY-b.top));
  }});
  return {node,cam,draw,project,pick,anatomy,resize,turn,interactive,
    get faceCount(){return faces;},get low(){return low;},
    update(next){const rebuild=!s||s.p.slice(2,10).join()!==next.p.slice(2,10).join()||s.id!==next.id;s=next;if(rebuild&&w)build();},
    layer(value){cam.layer=value;build();},refresh(){dirty=true;},
    get scale(){return scale/ratio;}
  };
}
