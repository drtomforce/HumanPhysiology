import assert from "node:assert/strict";
import { readFile,writeFile } from "node:fs/promises";
import { join } from "node:path";
import { time } from "./muscles.mjs";

export async function checkJoint(browser,base,dir,timed,name,limit,geometry) {
  let bytes=0,full;
  for(const file of ["stage","joint","recruitment",name])
    bytes+=(await readFile(new URL("../muscles/"+file+".js",import.meta.url))).length;
  assert(bytes<=60000);
  const errors=[];
  for(const width of [1250,390]){
    const page=await browser.newPage({viewport:{width,height:1050},reducedMotion:"reduce"});
    page.on("pageerror",error=>errors.push(error.stack));
    page.setDefaultTimeout(7000);
    await page.goto(base+"/muscles/"+name+".html?fixed");
    await page.waitForFunction(()=>window.organ?.labels.some(l=>l.shown));
    const faces=await page.evaluate(()=>{
      if(document.documentElement.scrollWidth>innerWidth) throw Error("overflow");
      for(const key of ["draw","step","focusPart","pick"]) if(typeof organ[key]!=="function") throw Error(key);
      return organ.faceCount;
    });
    console.log(name,width,faces,"faces",bytes,"bytes");
    assert(faces>0 && faces<=5000);
    if(width===1250) full=faces;
    else assert(faces<full);
    assert(await page.locator("[data-layer=spin]").isDisabled());
    await page.screenshot({path:join(dir,name+"-"+width+".png"),fullPage:true});
    await page.evaluate(geometry);
    if(width===390) await page.emulateMedia({colorScheme:"dark"});
    for(const angle of [0,limit]){
      const png=await page.evaluate(angle=>{
        bend.value=angle;experiment.refresh();
        const c=organ.node,sheet=document.createElement("canvas");
        sheet.width=c.width*2;sheet.height=c.height*2;
        const g=sheet.getContext("2d");
        g.fillStyle=getComputedStyle(c).getPropertyValue("--surface");
        g.fillRect(0,0,sheet.width,sheet.height);
        for(let i=0;i<16;i++){
          organ.cam.yaw=i*22.5;organ.cam.pitch=0;organ.step(0,0);organ.draw();
          if(i%4===0) g.drawImage(c,i%8?c.width:0,i>=8?c.height:0);
        }
        return sheet.toDataURL();
      },angle);
      await writeFile(join(dir,name+"-"+width+"-"+angle+".png"),Buffer.from(png.split(",")[1],"base64"));
    }
    await page.click(".experiment header button");
    const start=await page.evaluate(()=>organ.state.angle);
    await page.click("#play");
    await page.waitForFunction(start=>organ.state.angle!==start,start);
    await page.click("#play");
    if(timed && width===1250) await time(name,page);
    await page.close();
  }
  assert.deepEqual(errors,[]);
}

export function checkQuadriceps(...args){
  return checkJoint(...args,"quadriceps",90,()=>{
    const check=(v,msg)=>{if(!v) throw Error(msg)};
    const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
    const meshes=id=>organ.meshes.filter(m=>m.part===id);
    const [upper,lower]=meshes("tendon"),patella=meshes("patella")[0];
    const end=m=>m.hp.slice(-3);
    for(const movement of ["lift","stand","lower","sit"]){
      let last;
      for(let a=0;a<=90;a++){
        bend.value=a;kneecap.checked=true;change(movement);
        const {arm,reach,force}=organ.state;
        check(Math.abs(arm*force-reach*9.81*10)<1e-6,"torque");
        const pivot=end(upper);
        check(dist(pivot,lower.hp)<.001,"broken tendon");
        const mid=end(patella).map((v,i)=>(v+patella.hp[i])/2);
        check(dist(mid,pivot)<.001,"patella detached");
        if(last) check(dist(last,mid)>.01 && dist(last,mid)<.1,"patella glide");
        last=mid;
        // The entire kneecap must be farther from each bone's axis
        // segment than that bone's largest radius, including the ends.
        for(const [id,r] of [["femur",3.2],["tibia",2.9]]){
          const m=meshes(id)[0],p=m.hp,d=end(m).map((v,i)=>v-p[i]);
          for(let j=0;j<patella.hp.length;j+=3){
            const q=patella.hp.slice(j,j+3);
            const t=clamp(d.reduce((sum,v,i)=>sum+v*(q[i]-p[i]),0)/Math.hypot(...d)**2);
            check(dist(q,d.map((v,i)=>p[i]+v*t))>r,id+" contact at "+a);
          }
        }
        kneecap.checked=false;change(movement);
        check(organ.state.arm<arm && (reach<.01 || organ.state.force>force),"leverage");
      }
    }
    kneecap.checked=true;outer.checked=false;change("hold");
    organ.step(0,0);organ.draw();
    check(meshes("rectus").every(m=>m.drawItems.every(it=>!it.visible)),"outer layer");
    check(meshes("deep")[1].drawItems.some(it=>it.visible),"deep layer");
  });
}

export function checkPectoral(...args){
  return checkJoint(...args,"pectoral",65,()=>{
    const check=(v,msg)=>{if(!v) throw Error(msg)};
    const sheet=organ.meshes.filter(m=>["upper","lower"].includes(m.part)&&m.faces.length>3*m.n/4);
    check(sheet.length===15,"fan");
    const arm=organ.meshes.find(m=>m.part==="arm").hp;
    const tendon=organ.meshes.find(m=>m.part==="tendon").hp;
    for(const movement of ["push","across"]) for(const position of ["low","high"]){
      path.value=movement;raised.value=position;
      train.value="strength";
      for(let angle=0;angle<=65;angle++){
        bend.value=angle;change("hold");
        const state=organ.state;
        check(Math.abs(state.arm*state.force-28*load.value)<.001,"torque");
        check(position==="low"?state.upper>state.lower:state.lower>state.upper,"regional effort");
        const end=arm.slice(-3),d=end.map((x,i)=>(x-arm[i])/32);
        const mid=tendon.slice(-3);
        check(Math.hypot(...mid.map((v,i)=>v-arm[i]-9*d[i]))<1.3,"arm attachment");
        for(const m of sheet){
          // A separating plane bounds every face, including its interior.
          // The rib centrelines lie behind z=3-x/8. The arm is enclosed
          // in a radius 2.1 cylinder along d. Use its normal towards the fan.
          const h=m.hp;
          const nx=-d[2]/Math.hypot(d[0],d[2]),nz=d[0]/Math.hypot(d[0],d[2]);
          for(let i=0;i<h.length;i+=3){
            check(h[i+2]+h[i]/8>3.77,"rib contact "+movement+position+angle);
            check((h[i]-19)*nx+h[i+2]*nz>2.1,"arm contact "+movement+position+angle);
          }
        }
      }
    }
    train.value="none";change("hold");
  });
}
