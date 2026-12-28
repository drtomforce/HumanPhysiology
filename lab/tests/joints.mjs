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
    await page.evaluate(({name,limit})=>{
      const control=experiment.primary;
      const cases=name==="biceps"?[
        ["lift","lower",{palm:"up"}],["lower","lift",{palm:"down"}]
      ]:name==="quadriceps"?[
        ["lift","lower",{outer:true}],["stand","sit",{outer:false}]
      ]:["push","across"].flatMap(path=>["high","low"].map(raised=>["out","return",{path,raised}]));
      for(const [first,second,fields] of cases){
        for(const [id,value] of Object.entries(fields)){
          const input=experiment.inputs[id];
          if(input.type==="checkbox") input.checked=value;
          else input.value=value;
        }
        control.value=first;bend.value=Math.round(limit/2);experiment.refresh();
        let reversals=0,previous=organ.state.angle;
        for(let i=0;i<180 && reversals<3;i++){
          const before=control.value;
          organ.advance(.1);
          const current=organ.state.angle;
          if(Math.abs(current-previous)>6) throw Error("jump in "+before);
          if(before!==control.value){
            if(current!==limit && current!==0) throw Error("early reversal");
            if(control.value!==(before===first?second:first)) throw Error("wrong return path");
            reversals++;
          }
          previous=current;
        }
        if(reversals!==3) throw Error("stopped repeating "+first);
      }
    },{name,limit});
    await page.click(".experiment header button");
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
    assert.equal(await page.locator("#play").textContent(),"Play");
    await page.evaluate(()=>{
      document.querySelector("#repeat").checked=false;
      document.querySelector("#play").click();
      organ.advance(20);
      if(document.querySelector("#play").textContent!=="Play") throw Error("single pass did not stop");
      document.querySelector("#repeat").checked=true;
    });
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
    const band=meshes("tendon")[0],patella=meshes("patella")[0];
    const sides=organ.low?8:12,rows=band.n/sides;
    const ring=i=>band.hp.slice(i*sides*3,i*sides*3+3).map((v,j)=>
      (v+band.hp[(i*sides+sides/2)*3+j])/2);
    const end=m=>m.hp.slice(-3);
    const fibula=meshes("fibula")[0];
    const hip=meshes("pelvis")[0];
    const rim=hip.hp[hip.hp.length-2]-hip.hp[1];
    for(const movement of ["lift","stand","lower","sit"]){
      let last;
      for(let a=0;a<=90;a++){
        bend.value=a;kneecap.checked=true;change(movement);
        const {arm,reach,force}=organ.state;
        check(Math.abs(arm*force-reach*9.81*10)<1e-6,"torque");
        check(Math.abs(hip.hp[hip.hp.length-2]-hip.hp[1]-rim)<.001,"pelvis tilted with thigh");
        check(Math.abs(dist(end(fibula),end(meshes("tibia")[0]))-Math.hypot(1,.5,2.28))<.001,"fibula detached");
        if(a===55) check(Math.abs(arm-4.84953)<.001,"anterior leverage changed");
        const mid=end(patella).map((v,i)=>(v+patella.hp[i])/2);
        // Recover the patella's axes from its mesh, independent of the
        // motion code. The anterior strip must follow its outer surface.
        const nx=mid[0]/Math.hypot(...mid),ny=mid[1]/Math.hypot(...mid);
        const radial=p=>p[0]*nx+p[1]*ny;
        const axial=p=>p[1]*nx-p[0]*ny;
        // Measure the actual midsection and the posterior facets.
        const n=patella.n/(rows-2);
        const point=(i,j)=>patella.hp.subarray(3*(i*n+j),3*(i*n+j+1));
        const equator=(rows-3)/2;
        const ridge=radial(point(equator,n/2));
        const thickness=radial(point(equator,0))-ridge;
        check(thickness>1.6 && thickness<1.7,"patella thickness");
        for(const sign of [-1,1]){
          const shoulder=radial(point(equator+sign*3,n/2));
          check(shoulder<ridge-.06,"posterior profile");
          const facet=radial(point(equator,n/2+sign*n/8));
          check(facet>(ridge+radial(mid))/2,"facet too convex");
        }
        check(axial(ring(1))>0 && axial(ring(rows-2))<0,"attachment sides");
        for(let i=1;i<rows-1;i++){
          const p=ring(i),front=radial(p)-radial(mid);
          check(front>0 && Math.abs(Math.hypot(front/1.25,axial(p)/2.35)-1)<.001,"detached fibres");
          for(let j=0;j<sides;j++){
            const k=(i*sides+j)*3,q=band.hp.slice(k,k+3);
            check(Math.hypot((radial(q)-radial(mid))/1.05,axial(q)/2.15,q[2]/2.42)>.999,"patella penetration");
          }
        }
        const start=ring(rows-2),finish=ring(rows-1);
        const measured=Math.abs(start[0]*finish[1]-start[1]*finish[0])/dist(start,finish);
        check(Math.abs(arm-measured)<.001,"wrong tendon line");
        check(Math.abs(document.querySelector("#moment").getTotalLength()-arm)<.001,"lever diagram");
        if(last) check(dist(last,mid)>.01 && dist(last,mid)<.1,"patella glide");
        last=mid;
        // The entire kneecap must be farther from each bone's axis
        // segment than that bone's largest radius, including the ends.
        for(const [id,r] of [["femur",3.2],["tibia",2.9]]){
          const m=meshes(id)[0],p=m.hp,d=end(m).map((v,i)=>v-p[i]);
          for(let j=0;j<patella.hp.length;j+=3){
            const q=patella.hp.slice(j,j+3);
            const t=clamp(d.reduce((sum,v,i)=>sum+v*(q[i]-p[i]),0)/Math.hypot(...d)**2);
            check(Math.hypot(...q)>3.6,"trochlear contact");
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
    const ribs=organ.meshes.filter(m=>m.part==="ribs");
    check(organ.meshes.some(m=>m.part==="scapula"),"shoulder socket");
    const ribLimit=Math.max(...ribs.flatMap(m=>Array.from(m.hp).filter((_,i)=>i%3===2).map((z,i)=>z+m.hp[i*3]/8)));
    for(const movement of ["push","across"]) for(const position of ["low","high"]){
      path.value=movement;raised.value=position;
      // Increasing the angle closes the fly, but advances the press.
      const axis=movement==="push"?2:0;
      bend.value=35;experiment.primary.value="out";experiment.refresh();
      const start=arm[arm.length-3+axis];
      organ.tick(1);
      const outward=arm[arm.length-3+axis];
      const speed=Math.abs(organ.state.angle-35);
      bend.value=35;experiment.primary.value="return";experiment.refresh();organ.tick(1);
      check(outward>start && arm[arm.length-3+axis]<start,"reversed "+movement);
      check(Math.abs(organ.state.angle-35)<speed,"return must be slower");
      train.value="strength";
      for(let angle=0;angle<=65;angle++){
        bend.value=angle;change("hold");
        const state=organ.state;
        check(Math.abs(state.arm*state.force-28*load.value)<.001,"torque");
        check(position==="low"?state.upper>state.lower:state.lower>state.upper,"regional effort");
        const end=arm.slice(-3),d=end.map((x,i)=>(x-arm[i])/32);
        const row=tendon.length/5;
        for(let j=4*row;j<tendon.length;j+=3){
          const q=tendon.slice(j,j+3).map((x,i)=>x-arm[i]);
          const t=q.reduce((sum,v,i)=>sum+v*d[i],0);
          check(t>7 && t<11 && Math.hypot(...q.map((v,i)=>v-t*d[i]))<1.3,"tendon insertion");
        }
        check(Math.hypot(tendon[0]-tendon[row-3],tendon[1]-tendon[row-2],tendon[2]-tendon[row-1])<.4,"flat tendon");
        for(const m of sheet){
          // A separating plane bounds every face, including its interior.
          // Use the outermost rib vertex. The arm is enclosed
          // in a radius 2.1 cylinder along d. Use its normal towards the fan.
          const h=m.hp;
          const nx=-d[2]/Math.hypot(d[0],d[2]),nz=d[0]/Math.hypot(d[0],d[2]);
          for(let i=0;i<h.length;i+=3){
            check(h[i+2]+h[i]/8>ribLimit,"rib contact "+movement+position+angle);
            check((h[i]-19)*nx+h[i+2]*nz>2.1,"arm contact "+movement+position+angle);
          }
        }
      }
    }
    train.value="none";change("hold");
  });
}
