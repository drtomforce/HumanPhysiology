import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { time } from "./muscles.mjs";

export async function checkBiceps(browser, base, dir, timed) {
  const read = path => readFile(new URL(path, import.meta.url), "utf8");
  const pool = await read("../muscles/recruitment.js");
  assert((await read("../../organs/muscles.html")).includes(pool));
  assert(pool.length + (await read("../muscles/biceps.js")).length +
    (await read("../muscles/joint.js")).length + (await read("../muscles/stage.js")).length <= 60000);
  const errors = [];
  let full;
  for (const width of [1250,390]) {
    const page = await browser.newPage({ viewport:{width,height:1050}, reducedMotion:"reduce" });
    page.on("pageerror", e => errors.push(e.stack));
    await page.goto(base + "/muscles/biceps.html?fixed");
    await page.waitForFunction(() => window.organ?.labels.some(l=>l.shown), null, {timeout:5000});
    const faces = await page.evaluate(()=>organ.faceCount);
    console.log("biceps",width,faces,"faces");
    assert(faces>0 && faces<=5000);
    if(width===1250) full=faces;
    else assert(faces<full);
    assert(await page.locator("[data-layer=spin]").isDisabled());
    await page.screenshot({path:join(dir,"biceps-"+width+".png"),fullPage:true});
    await page.evaluate(()=>{
      const check=(v,msg)=>{if(!v) throw Error(msg)};
      const mesh=id=>organ.meshes.find(m=>m.part===id);
      const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
      const near=(a,b)=>distance(a,b)<.001;
      const end=m=>m.hp.slice(-3);
      const cord=mesh("tendon");
      for(const grip of ["up","down"]){
        palm.value=grip;
        let volume,previous=0;
        for(let angle=0;angle<=130;angle++){
          bend.value=angle;change("hold");
          const {arm,reach,force}=organ.state;
          check(arm>0 && Math.abs(arm*force-3*9.81*reach)<1e-6,"torque");
          const r=mesh("radius"),p=end(cord);
          const axis=r.hp;
          const wrist=end(r);
          const onAxis=axis.slice(0,3).map((x,i)=>x+(wrist[i]-x)/6);
          check(distance(p,onAxis)<1,"insertion outside radius");
          for(const id of ["short","long"]){
            const [root,belly]=organ.meshes.filter(m=>m.part===id);
            const half=3*belly.n/16;
            const mid=i=>belly.hp.slice(i,i+3).map((x,j)=>(x+belly.hp[i+j+half])/2);
            const start=mid(0),finish=mid(belly.hp.length-2*half);
            check(near(end(root),start) && near(finish,cord.hp),"detached "+id);
            if(id==="long"){
              const i=3*belly.n/8;
              const width=distance(belly.hp.slice(3*i),belly.hp.slice(3*i+half));
              const v=width*width*distance(start,finish);
              if(!angle) volume=v;
              check(width>=previous-.00001 && Math.abs(v-volume)<.001,"thickening");
              previous=width;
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
    if(width===390) await page.emulateMedia({colorScheme:"dark"});
    for(const angle of [0,130]){
      const url=await page.evaluate(angle=>{
        bend.value=angle;experiment.refresh();
        const c=organ.node, sheet=document.createElement("canvas");
        sheet.width=800;sheet.height=800;
        for(let i=0;i<16;i++){
          organ.cam.yaw=i*22.5;organ.cam.pitch=0;organ.step(0,0);organ.draw();
          if(i%4===0) sheet.getContext("2d").drawImage(c,i%8?400:0,i>=8?400:0,400,400);
        }
        return sheet.toDataURL();
      },angle);
      await writeFile(join(dir,"biceps-"+width+"-"+angle+".png"),Buffer.from(url.split(",")[1],"base64"));
    }
    await page.click(".experiment header button");
    await page.click("#play");
    await page.waitForFunction(()=>organ.state.angle>90,null,{timeout:3000});
    await page.click("#play");
    if(timed && width===1250) await time("biceps",page);
    await page.close();
  }
  assert.deepEqual(errors,[]);
}
