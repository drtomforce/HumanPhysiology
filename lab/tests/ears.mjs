import assert from "node:assert/strict";
import {stat} from "node:fs/promises";
import {join} from "node:path";

export async function checkEars(browser,base,dir,timed){
  const page = await browser.newPage({viewport:{width:1240,height:800}});
  const errors = [];
  page.on("pageerror",e=>errors.push(e.stack));
  await page.goto(base+"/ears/index.html?fixed");
  assert.deepEqual(errors,[]);
  await page.waitForFunction(()=>visible && !dirty);
  const full = await page.evaluate(()=>{
    if(!model.cam || model.low || !["step","draw","focusPart"].every(k=>typeof model[k]==="function"))
      throw Error("Ears API");
    return model.faceCount;
  });
  const bytes = (await stat(new URL("../ears/model.js",import.meta.url))).size;
  console.log("Ears faces",full,"bytes",bytes);
  assert(full>0 && full<=5000 && bytes<=60000);
  let last = Infinity;
  for(const freq of [500,4000]){
    await page.click('button[value="'+freq+'"]');
    await page.waitForFunction(()=>!dirty);
    const peak = await page.evaluate(()=>{
      for(const canvas of [node,charts.wave.node]){
        const data = canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height).data;
        if(!data.some(x=>x)) throw Error("Blank wave");
      }
      return Sim.S.W.peakAt;
    });
    assert(peak>0 && peak<35 && peak<last);
    last = peak;
    await page.screenshot({path:join(dir,"ears-"+freq+".png")});
  }
  await page.emulateMedia({colorScheme:"dark"});
  await page.waitForTimeout(100);
  await page.screenshot({path:join(dir,"ears-dark.png")});
  await page.emulateMedia({colorScheme:"light"});
  const canvas = page.locator("#membrane");
  const points = await page.evaluate(()=>[10,130].map(i=>{
    const k = 2*(i*model.stride+1);
    const x = model.mesh.sp[k], y = model.mesh.sp[k+1];
    return {x,y,index:model.pick(x,y)};
  }));
  assert(points[0].x<points[1].x && points[0].index>=0 && points[0].index<15 && points[1].index>125);
  await canvas.click({position:{x:points[0].x,y:points[0].y}});
  const slider = page.locator("#place");
  const start = Number(await slider.inputValue());
  assert(start<15);
  await slider.press("ArrowRight");
  assert.equal(Number(await slider.inputValue()),start+1);
  await canvas.press("ArrowRight");
  await page.waitForFunction(()=>!dirty);
  assert.equal(await page.evaluate(()=>cam.yaw),-2);
  await page.screenshot({path:join(dir,"ears-position.png")});
  await page.click("#clear");
  await page.click("#reset");
  if(timed){
    const session = await page.context().newCDPSession(page);
    for(const rate of [1,4]){
      await session.send("Emulation.setCPUThrottlingRate",{rate});
      const ms = await page.evaluate(()=>{
        function run(n){
          const start = performance.now();
          for(let i=0;i<n;i++){
            wT += 1/60;
            model.step(1/60,1/60);
            model.draw();
          }
          return (performance.now()-start)/n;
        }
        run(20);
        return run(80);
      });
      assert(ms<=(rate===1?4:12),rate+"x took "+ms+" ms/frame");
      console.log("Ears",rate+"x",ms.toFixed(2),"ms/frame");
    }
    await session.send("Emulation.setCPUThrottlingRate",{rate:1});
  }
  // Verify the scheduler actually suspends a playing model and resumes it.
  await page.evaluate(()=>{
    const draw = model.draw;
    window.framesDrawn = 0;
    model.draw = ()=>{ framesDrawn++; draw(); };
    $("#play").click();
  });
  await page.waitForFunction(()=>framesDrawn>=3);
  await page.evaluate(()=>node.style.transform="translateY(200vh)");
  await page.waitForFunction(()=>!visible);
  const stopped = await page.evaluate(()=>framesDrawn);
  await page.waitForTimeout(160);
  assert.equal(await page.evaluate(()=>framesDrawn),stopped);
  await page.evaluate(()=>node.style.transform="");
  await page.waitForFunction(n=>framesDrawn>n,stopped);
  await page.setViewportSize({width:390,height:844});
  await page.reload();
  await canvas.scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>visible && !dirty);
  await page.screenshot({path:join(dir,"ears-phone.png"),fullPage:true});
  assert(await page.evaluate(n=>model.low && model.faceCount>0 && model.faceCount<n && document.documentElement.scrollWidth<=innerWidth,full));
  assert.deepEqual(errors,[]);
}
