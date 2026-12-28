import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { checkJoint } from "./joints.mjs";

export async function checkBiceps(browser, base, dir, timed) {
  const read = path => readFile(new URL(path, import.meta.url), "utf8");
  const pool = await read("../muscles/recruitment.js");
  assert((await read("../../organs/muscles.html")).includes(pool));
  return checkJoint(browser,base,dir,timed,"biceps",130,()=>{
      const check=(v,msg)=>{if(!v) throw Error(msg)};
      const mesh=id=>organ.meshes.find(m=>m.part===id);
      const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
      const near=(a,b)=>distance(a,b)<.001;
      const end=m=>m.hp.slice(-3);
      const cord=mesh("tendon");
      check(mesh("clavicle") && mesh("humerus"),"shoulder girdle");
      const ulna=mesh("ulna");
      for(const grip of ["up","down"]){
        palm.value=grip;
        const volume={},previous={short:0,long:0};
        for(let angle=0;angle<=130;angle++){
          bend.value=angle;change("hold");
          const {arm,reach,force}=organ.state;
          check(arm>0 && Math.abs(arm*force-3*9.81*reach)<1e-6,"torque");
          const r=mesh("radius"),p=end(cord);
          const axis=r.hp;
          const wrist=end(r);
          check(Math.hypot(...ulna.hp.slice(0,3))<2.2,"ulna left elbow");
          check((wrist[2]>end(ulna)[2])===(grip==="up"),"radius must cross ulna");
          const onAxis=axis.slice(0,3).map((x,i)=>x+(wrist[i]-x)/6);
          check(distance(p,onAxis)<1,"insertion outside radius");
          for(const id of ["short","long"]){
            const [root,belly]=organ.meshes.filter(m=>m.part===id);
            const half=3*belly.n/16;
            const mid=i=>belly.hp.slice(i,i+3).map((x,j)=>(x+belly.hp[i+j+half])/2);
            const start=mid(0),finish=mid(belly.hp.length-2*half);
            check(near(end(root),start) && near(finish,cord.hp),"detached "+id);
            {
              const i=3*belly.n/8;
              const width=distance(belly.hp.slice(3*i),belly.hp.slice(3*i+half));
              const v=width*width*distance(start,finish);
              if(!angle) volume[id]=v;
              check(width>=previous[id]-.00001 && Math.abs(v-volume[id])<.001,"thickening");
              previous[id]=width;
            }
          }
        }
      }
      bend.value=90;palm.value="up";change("lift");
      const {share,force}=organ.state;
      change("hold");const hold=organ.state.share;
      change("lower");
      check(share>hold && hold>organ.state.share && force===organ.state.force,"movement");
      train.value="strength";change("hold");check(organ.state.share<hold,"training");
      train.value="none";bed.value=60;change("hold");check(organ.state.share>hold,"bed rest");
      bed.value=0;kg.value=0;change("hold");check(!organ.state.share,"unloaded");
      kg.value=3;change("hold");
    });
}
