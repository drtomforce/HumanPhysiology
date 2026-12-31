// Orthographic sections with a shared camera. Each narrow strip joins two
// samples of the crease profile. The finer surface normal map is procedural.
(()=>{
  const cam={yaw:-18,pitch:34,spin:false}, low=innerWidth<640;
  const count=low?40:64, width=count*6, depth=width*.625;
  const {sin,cos,exp,PI}=Math;
  const centre={c:[0,0,0],r:1.55};
  const hydration=$("#hydration"), light=$("#light");
  let uv=true;
  function buffer(w,h){
    const node=document.createElement("canvas");
    node.width=w;node.height=h;
    return node.getContext("2d");
  }
  // Same underlying creases, pores and fine lines in both views.
  const fine=new Float32Array(width*depth), grain=new Float32Array(fine.length);
  const random=seeded(71);
  for(let j=0,k=0;j<depth;j++) for(let i=0;i<width;i++,k++){
    const x=i/width,y=j/depth;
    const a=sin(49*x+21*y+1.6*sin(13*y+4*x)+.3*sin(47*y));
    const b=sin(34*x-28*y+1.3*sin(17*x)+.4*sin(50*x));
    grain[k]=random()-.5;
    fine[k]=-.7*exp(-19*a*a)-.55*exp(-25*b*b)+.24*grain[k]+.22*sin(91*x+18*y);
  }
  for(let i=0;i<150;i++){
    const x=random()*width,y=random()*depth;
    for(let j=Math.max(0,Math.floor(y)-4);j<Math.min(depth,y+4);j++)
      for(let k=Math.max(0,Math.floor(x)-4);k<Math.min(width,x+4);k++)
        fine[j*width+k]-=1.6*exp(-((k-x)**2+(j-y)**2)/2.5);
  }
  function patch(node){
    const canvas=R3D.makeCanvas(node),ctx=canvas.ctx;
    const scene=R3D.scene(cam,p=>p,1e8);
    const faces=Array.from({length:count},(_,i)=>[2*i,2*i+2,2*i+3,2*i+1]);
    const mesh=scene.mesh("roof","corneum",2*(count+1),faces);
    const base=scene.mesh("base","dermis",4,[[0,1,2,3]]);
    const skin=buffer(width,depth), image=skin.createImageData(width,depth);
    const front=buffer(768,320), side=buffer(480,320);
    const slope=new Float32Array(fine.length);
    let kind=-1, floor, visible=false, dirty=true;
    function build(next){
      kind=next;
      floor=kind===0?-.63:-.48;
      base.hp.set([-1.6,floor,1,1.6,floor,1,1.6,floor,-1,-1.6,floor,-1]);
      // Taper and bend the normal field across the patch. It meets
      // the mesh profile again at each cut edge.
      const bend=[.014,.055,.16][kind];
      function height(u,z){
        const envelope=sin(PI*z);
        const t=u+.032*envelope*sin(5*z+14*u)+.007*envelope*sin(21*z+9*u);
        const groove=exp(-((t-.24)**2)/.00078)+.75*exp(-((t-.68)**2)/.0011)+.46*exp(-((t-.82)**2)/.0006);
        return .5+.008*sin(38*t+envelope*3)+.004*sin(88*t)-bend*groove*(1-.32*envelope);
      }
      for(let j=0,k=0;j<depth;j++) for(let i=0;i<width;i++,k++){
        const u=i/width,z=j/depth;
        slope[k]=(height(u+.002,z)-height(u-.002,z))/.0128;
      }
      for(let i=0;i<=count;i++){
        const u=i/count,x=3.2*u-1.6;
        const y=height(u,0);
        mesh.hp.set([x,y,1,x,y,-1],i*6);
      }
      // Draw the same section at both ends, with the top edge clipped
      // against the actual displaced boundary during projection.
      for(const wall of [front,side]){
        const w=wall.canvas.width,h=wall.canvas.height,rand=seeded(64);
        const grad=wall.createLinearGradient(0,0,0,h);
        grad.addColorStop(0,"#ce735c");grad.addColorStop(.35,"#efab87");grad.addColorStop(1,"#cb7266");
        wall.fillStyle=grad;wall.fillRect(0,0,w,h);
        wall.lineCap="round";
        for(let i=0;i<(kind===0?15:10);i++){
          const y=95+i*(kind===0?15:22);
          for(let l=0;l<3;l++){
            wall.beginPath();
            for(let x=0;x<=w;x+=4){
              const v=y+10*sin(x*.023+i*3)+6*sin(.049*x+i)+l*3;
              if(!x || (kind===2 && sin(x*.058+i*9)>.52)) wall.moveTo(x,v);
              else wall.lineTo(x,v);
            }
            wall.strokeStyle=["#a74047","#d55a55","#ffd3ac"][l];
            wall.lineWidth=[6,5,2][l];wall.stroke();
          }
        }
        wall.strokeStyle="#27676c";wall.lineWidth=2.6;
        for(let i=0;i<9;i++){
          wall.beginPath();
          const x=w*(i+.2+rand()*.65)/9;
          for(let j=0;j<=50;j++){
            const twist=kind===2 && j>26;
            wall.lineTo(x+20*sin(j*.15+i*3)+9*cos(j*.27+i*5)+(twist?18*sin(j*1.6):0),
              315-j*4.8+(twist?rand()*24:0));
          }
          wall.stroke();
        }
        wall.fillStyle="#a44c41";wall.fillRect(0,0,w,70);
        wall.fillStyle="#f1ae7b";wall.fillRect(0,0,w,61);
        wall.fillStyle="#ffd9a8";wall.fillRect(0,0,w,43);
      }
    }
    function shade(){
      const a=+light.value*PI/180, lx=-cos(a), ly=sin(a);
      const rough=[.78,.44,.2][+hydration.value], pixels=image.data;
      for(let k=0;k<fine.length;k++){
        const x=k%width;
        const dx=slope[k]+rough*(fine[x===width-1?k:k+1]-fine[x?k-1:k]);
        const dz=rough*(fine[k+width<fine.length?k+width:k]-fine[k>=width?k-width:k]);
        const d=Math.max(0,(ly-lx*dx)/Math.sqrt(1+dx*dx+dz*dz));
        const value=.61+.46*d+.08*grain[k]+.055*fine[k];
        pixels[4*k]=223*value;pixels[4*k+1]=151*value;pixels[4*k+2]=112*value;pixels[4*k+3]=255;
      }
      skin.putImageData(image,0,0);
    }
    function draw(){
      if(!visible){dirty=true;return}
      dirty=false;
      centre.r=Math.max(1.55,1.9*canvas.h/canvas.w);
      const scale=scene.begin(canvas.w,canvas.h,centre);
      scene.xform(mesh.hp,mesh.cp,mesh.sp,mesh.n,false);
      scene.xform(base.hp,base.cp,base.sp,4,false);
      ctx.clearRect(0,0,canvas.w,canvas.h);
      const s=mesh.sp,b=base.sp, yaw=cam.yaw*PI/180;
      if(cam.pitch>0) skinLook.ground(ctx,b,0,1,3);
      // Each visible wall has one vertical strip per roof interval.
      function strip(img,x,w,ax,ay,bx,by,cx,cy){
        ctx.save();
        ctx.transform((bx-ax)/w,(by-ay)/w,(cx-ax)/img.height,(cy-ay)/img.height,ax,ay);
        ctx.drawImage(img,x,0,w,img.height,0,0,w+.55,img.height);
        ctx.restore();
      }
      function wall(offset,left,right){
        const t=cam.pitch*PI/180, h=(.52-floor)*scale*cos(t);
        const x=b[left],y=b[left+1],u=b[right]-x,v=b[right+1]-y;
        ctx.save();
        ctx.beginPath();ctx.moveTo(x,y);
        for(let i=0;i<=count;i++) ctx.lineTo(s[4*i+offset],s[4*i+offset+1]);
        ctx.lineTo(b[right],b[right+1]);ctx.closePath();ctx.clip();
        strip(front.canvas,0,768,x,y-h,x+u,y+v-h,x,y);
        ctx.restore();
      }
      if(cos(yaw)>=0) wall(0,0,2);
      else wall(2,6,4);
      const end=sin(yaw)<0?count*4:0, edge=end?2:0;
      strip(side.canvas,0,480,s[end],s[end+1],s[end+2],s[end+3],b[edge],b[edge+1]);
      if(cam.pitch<0){
        skinLook.floor(ctx,b,"fibres",0,1,3);
      }else{
        for(let j=0;j<count;j++){
          const i=sin(yaw)>0?count-1-j:j,p=4*i;
          strip(skin.canvas,i*6,6,s[p+2],s[p+3],s[p+6],s[p+7],s[p],s[p+1]);
        }
      }
    }
    new IntersectionObserver(l=>{visible=l.at(-1).isIntersecting;if(visible && dirty) draw()}).observe(node);
    new ResizeObserver(draw).observe(node);
    R3D.turnable(node,{turn,start:stop});
    node.onkeydown=e=>{
      if(!["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.key)) return;
      stop();e.preventDefault();
      turn(e.key==="ArrowLeft"?-8:e.key==="ArrowRight"?8:0,e.key==="ArrowUp"?-8:e.key==="ArrowDown"?8:0);
    };
    return {node,mesh,draw,update(next){if(kind!==next) build(next);shade();draw()}};
  }
  const left=patch($("#leftSkin")),right=patch($("#rightSkin"));
  function view(yaw,pitch){
    cam.yaw=yaw;cam.pitch=clamp(pitch,-85,85);left.draw();right.draw();
  }
  const spinButton=$("#rotate");
  let frame=0,last=0;
  function stop(){
    cam.spin=false;
    spinButton.setAttribute("aria-pressed",false);
    cancelAnimationFrame(frame);
  }
  function spin(now){
    if(!cam.spin) return;
    turn(Math.min(100,now-last)*.018,0);
    last=now;frame=requestAnimationFrame(spin);
  }
  function reduced(){
    spinButton.disabled=motion.matches;
    if(motion.matches) stop();
  }
  reduced();
  motion.addEventListener("change",reduced);
  spinButton.onclick=()=>{
    if(cam.spin) return stop();
    cam.spin=true;spinButton.setAttribute("aria-pressed",true);
    last=performance.now();frame=requestAnimationFrame(spin);
  };
  $("#compare").addEventListener("click",e=>{
    if(e.target!==spinButton && e.target.closest("button")) stop();
  });
  function turn(x,y){view(cam.yaw+x,cam.pitch+y)}
  function update(){
    $("#uv").setAttribute("aria-pressed",uv);
    $("#age").setAttribute("aria-pressed",!uv);
    $("#question").textContent=uv?"Compare two patches at the same age. What changes beneath the deeper creases?":"Compare two patches with little sun exposure. Look at the thickness of the dermis, the layer that holds the collagen.";
    $("#leftTitle").textContent=uv?"Less lifetime UV":"Younger adult";
    $("#rightTitle").textContent=uv?"More lifetime UV":"Older adult";
    $("#leftText").textContent=uv?"Ageing alone can reduce collagen, the fibres that make skin strong. The red bundles here are still mostly whole.":"The thicker dermis contains a denser network of collagen bundles.";
    $("#rightText").textContent=uv?"The red bundles are broken up. Tangles of abnormal elastic material have built up near the top of the dermis. This is called solar elastosis.":"The dermis is thinner and contains less collagen. Fine folds can appear even with little sun exposure.";
    $("#degrees").textContent=light.value+"°";
    $("#explain").textContent=["Dry skin has more pronounced fine texture here. ","Try changing surface hydration while watching the fibres. ","The surface looks smoother, but the underlying collagen has stayed the same. "][+hydration.value]+
      (+light.value<45?"Low light from the side makes small ridges easier to see.":"Light from above softens the contrast between slopes. Try moving the light lower.");
    left.update(uv?1:0);right.update(uv?2:1);
  }
  $("#uv").onclick=()=>{uv=true;update()};
  $("#age").onclick=()=>{uv=false;update()};
  $("#surface").onclick=()=>view(0,85);
  $("#section").onclick=()=>view(0,0);
  $("#oblique").onclick=()=>view(-18,34);
  $("#restore").onclick=()=>{uv=true;hydration.value=1;light.value=35;update();view(-18,34)};
  hydration.oninput=light.oninput=update;
  window.skinComparison={left,right,cam};
  update();
})();
