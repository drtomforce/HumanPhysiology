import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export async function checkLungs(browser, base, dir, timed = true) {
  const page=await browser.newPage({viewport:{width:1280,height:1100}});
  const errors=[];
  page.on("pageerror", e=>errors.push(e.stack));
  page.on("console", m=>{ if(m.type()==="error") errors.push(m.text()); });
  await page.goto(base+"/lungs/index.html?fixed");
  assert.deepEqual(errors,[]);
  const full=await page.evaluate(()=>{
    const m=window.__lung3d;
    if(!m.cam || m.low || !(m.node instanceof HTMLCanvasElement) ||
      !["step","draw","focusPart"].every(k=>typeof m[k]==="function")) throw Error("Lung API");
    return m.faceCount;
  });
  assert(full>0 && full<=5000);
  assert((await readFile(new URL("../lungs/model.js",import.meta.url))).length<=60000);
  const minima=[];
  for(const condition of ["healthy","asthma"]) {
    await page.selectOption("#condition",condition);
    for(const angle of [0,-90,180]) {
      await page.click('[data-angle="'+angle+'"]');
      const states=[];
      for(const phase of ["in","out"]) {
        await page.click("#"+phase);
        states.push(await page.evaluate(()=>{
          const m=window.__lung3d, c=m.node;
          const pixels=c.getContext("2d").getImageData(0,0,c.width,c.height).data;
          if(new Set(new Uint32Array(pixels.buffer)).size<20) throw Error("Blank lungs");
          return {v:S.V,angle:m.cam.yaw,diagram:anat.lungs.getAttribute("transform"),
            area:new Uint32Array(pixels.buffer).reduce((a,p)=>a+Number(p!==0),0)};
        }));
        await page.locator("main").screenshot({path:join(dir,"lungs-"+[condition,angle,phase].join("-")+".png")});
      }
      const [a,b]=states;
      assert.equal(a.angle,angle);
      assert(a.v>b.v && a.area>b.area && a.diagram!==b.diagram);
      if(!angle) minima.push(b.v);
    }
  }
  assert(minima[1]>minima[0],"Obstructed expiration leaves more volume above FRC");
  assert(await page.evaluate(()=>{
    // Signed flow must agree with the displacement of the air particles.
    let inward=false, outward=false;
    for(let i=1;i<steps;i++) {
      sample(i*duration/steps);
      if(S.flow>0) inward=true;
      if(S.flow<0) outward=true;
      if(S.flow*(S.V-volumes[i-1])<0) return false;
    }
    const c=model.node, old=c.width;
    window.__exportDpr=2;
    c.__fit();
    model.draw();
    const scaled=c.width===Math.round(c.getBoundingClientRect().width*2);
    delete window.__exportDpr;
    c.__fit();
    return scaled && c.width===old && inward && outward;
  }));
  if (timed) {
    const session=await page.context().newCDPSession(page);
    for(const [rate,limit] of [[1,4],[4,12]]) {
      await session.send("Emulation.setCPUThrottlingRate",{rate});
      const ms=await page.evaluate(()=>{
        const times=[];
        for(let r=-1;r<7;r++) {
          const start=performance.now();
          for(let i=0;i<50;i++) {
            sample(i/10);
            model.step(.1,.1);
            model.draw();
          }
          if(r>=0) times.push((performance.now()-start)/50);
        }
        return times.sort((a,b)=>a-b)[3];
      });
      console.log("Lungs",full,"faces",rate+"×",ms.toFixed(2),"ms/frame");
      if(ms<=0 || ms>limit) errors.push(rate+"× lung frame time "+ms);
    }
    await session.send("Emulation.setCPUThrottlingRate",{rate:1});
  }
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({colorScheme:"dark",reducedMotion:"reduce"});
  await page.goto(base+"/lungs/index.html");
  await page.locator("#lungCanvas").scrollIntoViewIfNeeded();
  await page.selectOption("#part","rml");
  await page.locator("#lungCanvas").press("ArrowRight");
  assert(await page.evaluate(full=>{
    const c=model.node;
    return !playing && model.low && model.faceCount<full && model.cam.yaw===20 &&
      document.documentElement.scrollWidth<=innerWidth &&
      c.getContext("2d").getImageData(0,0,c.width,c.height).data.some(x=>x);
  },full));
  await page.locator("#lab").screenshot({path:join(dir,"lungs-phone-dark.png")});
  await page.setViewportSize({width:390,height:600});
  await page.evaluate(()=>{
    node.blur();
    window.scrollTo(0,0);
    if(visible(node)) throw Error("Expected lung canvas below phone viewport");
    const draw=model.draw;
    model.draw=()=>{ throw Error("Drew offscreen"); };
    try { refresh(); } finally { model.draw=draw; }
  });
  assert.deepEqual(errors,[]);
  await page.close();
}
