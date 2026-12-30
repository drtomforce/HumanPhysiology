const $ = selector=>document.querySelector(selector);
const clamp = (x,a=0,b=1)=>Math.max(a,Math.min(x,b));
const lerp = (a,b,t)=>a+(b-a)*t;
const O = {bindParts(){}};
function el(tag,attrs,parent){
const n = document.createElementNS("http://www.w3.org/2000/svg",tag);
for(const key in attrs) n.setAttribute(key,attrs[key]);
parent.append(n);
return n;
}
function anatomyCanvas(node,cam,center){
const canvas=R3D.makeCanvas(node), {ctx}=canvas;
const scene=R3D.scene(cam,p=>p,1800);
const layer=document.createElement("canvas"), surface=layer.getContext("2d");
const low=matchMedia("(max-width:700px)").matches;
const highlight=R3D.rgb("#ebad35");
let yaw,pitch,width,height,scale,selected="",stale=true;
const id=(m,i)=>m.ids?m.ids[i]:m.part;
const material=(m,i)=>selected===id(m,i)?highlight:(m.palette?m.palette[i]:m.col);
function paint(detail,prepare,drawLine){
const {w,h}=canvas;
if(stale||width!==w||height!==h||layer.width!==node.width||layer.height!==node.height||yaw!==cam.yaw||pitch!==cam.pitch){
stale=false;
width=w; height=h;
yaw=cam.yaw; pitch=cam.pitch;
layer.width=node.width; layer.height=node.height;
surface.setTransform(ctx.getTransform());
scale=scene.begin(w,h,center);
for(const m of scene.meshes) scene.xform(m.hp,m.cp,m.sp,m.n,false);
const items=scene.faces(material,null,selected,null,surface);
if(prepare) prepare(items);
scene.paint(surface,items,drawLine,null,selected);
if(detail) detail(surface,scale);
}
ctx.clearRect(0,0,w,h);
ctx.drawImage(layer,0,0,w,h);
return scale;
}
function pick(x,y){
const it=scene.topFace(x,y,true);
return it?id(it.m,it.m.faces.indexOf(it.f)):"";
}
function tube(part,points,r,color,per=2,rf){
const m=scene.tube(part,[0,0,0],points,r,R3D.rgb(color),per,low?6:10,{rf});
m.rings.forEach(({c,s,e},i)=>{
for(let j=0;j<3;j++) m.hp[i*3+j]=c[j]+r*s*e[j];
});
m.sign.fill(1);
return m;
}
function oval(part,c,r,color,lat=10,lon=18){
const m=scene.sphere(part,c,r,low?Math.ceil(lat*.65):lat,low?Math.ceil(lon*.65):lon);
m.col=R3D.rgb(color);
m.sign.fill(1);
m.dirs.forEach((v,i)=>{for(let j=0;j<3;j++) m.hp[i*3+j]=c[j]+v[j]});
return m;
}
function focusPart(id){selected=id;stale=true}
function invalidate(){stale=true}
const faces=()=>scene.meshes.reduce((sum,m)=>sum+m.faces.length,0);
return {node,cam,ctx,scene,low,paint,pick,tube,oval,focusPart,invalidate,faces};
}
