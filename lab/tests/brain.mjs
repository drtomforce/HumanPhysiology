import {checkCognition} from "./cognition.mjs";
import {checkWhole} from './whole.mjs';
import assert from "node:assert/strict";
import {stat} from "node:fs/promises";
import {join} from "node:path";

export async function checkBrain(browser,base,dir,timed){
  await checkCognition(browser,base,dir);
  await checkWhole(browser,base,dir,'brain',timed);
  const page = await browser.newPage({viewport:{width:1240,height:850}});
  const errors = [];
  page.on("pageerror",e=>errors.push(e.stack));
  await page.goto(base+"/brain/closeup.html?fixed");
  assert.deepEqual(errors,[]);
  await page.waitForFunction(()=>visible && svgVisible && !dirty);
  const full = await page.evaluate(()=>{
    if(!model.cam || model.low || !["step","draw","focusPart"].every(k=>typeof model[k]==="function"))
      throw Error("Neuron API");
    return model.faceCount;
  });
  const bytes = (await stat(new URL("../brain/closeup.js",import.meta.url))).size;
  console.log("Neuron faces",full,"bytes",bytes);
  assert(full>0 && full<=5000 && bytes<=60000);
  for(const index of [0,1,2]){
    await page.selectOption("select",{index});
    await page.waitForFunction(()=>!dirty);
    const data = await page.evaluate(()=>{
      const ctx = node.getContext("2d");
      return [HH.S.spikes.length,model.spike>=0,+neu.dot.getAttribute("opacity"),
        +neu.dot.getAttribute("cx")===(NODES_X[model.spike] || 0),
        ctx.getImageData(0,0,node.width,node.height).data.some(x=>x>0)];
    });
    const fires = index===1;
    assert.deepEqual(data,[+fires,fires,+fires,true,true]);
    await page.screenshot({path:join(dir,"brain-"+index+".png")});
  }
  await page.selectOption("select",{index:1});
  await page.emulateMedia({colorScheme:"dark"});
  await page.waitForTimeout(100);
  await page.screenshot({path:join(dir,"brain-dark.png")});
  await page.emulateMedia({colorScheme:"light"});
  const hits = await page.evaluate(()=>{
    const ids = new Set();
    for(let y=0;y<node.clientHeight;y+=2) for(let x=0;x<node.clientWidth;x+=2) ids.add(model.pick(x,y));
    return [...buttons.keys()].filter(id=>!ids.has(id));
  });
  assert.deepEqual(hits,[]);
  const hillock = page.getByRole("button",{name:"Axon hillock"});
  await hillock.focus();
  await page.keyboard.press("Enter");
  assert.equal(await hillock.getAttribute("aria-pressed"),"true");
  assert(await page.locator("#neuronFig [data-part=axonHillock].selected").count());
  await page.keyboard.press("Space");
  await page.locator("canvas").press("ArrowRight");
  assert.equal(await page.evaluate(()=>model.cam.yaw),10);
  await page.click("#reset");
  // Trace two pulse periods, including subthreshold voltage changes.
  const traces = await page.evaluate(()=>[0,1,2].map(i=>{
    $("select").selectedIndex = i;
    change();
    let min = Infinity, max = -Infinity;
    const steps = new Set();
    for(let n=0;n<200;n++){
      HH.advance(.25);
      model.step(.01,.01);
      min = Math.min(min,HH.S.V);
      max = Math.max(max,HH.S.V);
      steps.add(model.spike);
    }
    return {min,max,positions:steps.size,spikes:HH.S.spikes.length};
  }));
  assert(traces[0].spikes===0 && traces[0].positions===1);
  assert(traces[1].spikes>=2 && traces[1].max>0 && traces[1].positions===8);
  assert(traces[2].spikes===0 && traces[2].max<0 && traces[2].positions===1);
  assert(traces[2].max-traces[2].min>traces[0].max-traces[0].min);
  assert(await page.evaluate(()=>{
    $("select").selectedIndex = 1;
    change();
    const w = node.width, h = node.height;
    window.__exportDpr = 2;
    node.__fit();
    model.draw();
    const ok = node.width===2*w && node.height===2*h &&
      node.getContext("2d").getImageData(0,0,node.width,node.height).data.some(x=>x);
    delete window.__exportDpr;
    node.__fit();
    return ok;
  }));
  if(timed){
    const session = await page.context().newCDPSession(page);
    for(const rate of [1,4]){
      await session.send("Emulation.setCPUThrottlingRate",{rate});
      const ms = await page.evaluate(()=>{
        function run(n){
          const start = performance.now();
          for(let i=0;i<n;i++){
            if(i%10===0) model.cam.yaw += 2;
            HH.advance(1000/60/HH_SLOW);
            model.step(1/60,1/60);
            model.draw();
          }
          return (performance.now()-start)/n;
        }
        run(20);
        return run(80);
      });
      assert(ms <= (rate===1?4:12), rate+"x took "+ms+" ms/frame");
      console.log("Neuron",rate+"x",ms.toFixed(2),"ms/frame");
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
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto(base+"/brain/closeup.html");
  await page.locator("canvas").scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>visible && !dirty);
  const time = await page.evaluate(()=>HH.S.t);
  await page.waitForTimeout(150);
  assert(await page.evaluate(t=>paused && HH.S.t===t,time));
  assert(await page.evaluate(n=>model.low && model.faceCount>0 && model.faceCount<n && document.documentElement.scrollWidth<=innerWidth,full));
  assert.deepEqual(errors,[]);
}
