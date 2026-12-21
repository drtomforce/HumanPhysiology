import {checkWhole} from './whole.mjs';
import assert from "node:assert/strict";
import {stat} from "node:fs/promises";
import {join} from "node:path";

export async function checkKidneys(browser,base,dir,timed){
  await checkWhole(browser,base,dir,'kidneys',timed);
  const page = await browser.newPage({viewport:{width:1240,height:850}});
  const errors = [];
  page.on("pageerror",e=>errors.push(e.stack));
  await page.goto(base+"/kidneys/closeup.html?fixed");
  await page.waitForTimeout(150);
  assert.deepEqual(errors,[]);
  const full = await page.evaluate(()=>{
    if(!model.cam || model.low || !["step","draw","focusPart"].every(k=>typeof model[k]==="function"))
      throw Error("Nephron API");
    return model.faceCount;
  });
  const bytes = (await stat(new URL("../kidneys/closeup.js",import.meta.url))).size;
  console.log("Nephron faces",full,"bytes",bytes);
  assert(full>0 && full<=5000 && bytes<=60000);
  for(const index of [0,1]){
    await page.selectOption("select",{index});
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    const data = await page.evaluate(()=>{
      const ctx = node.getContext("2d");
      return [Kid.stat().G,nephronState().fEnd,neph.dots.length,
        ctx.getImageData(0,0,node.width,node.height).data.some(x=>x>0)];
    });
    assert(Math.abs(data[0]-(index?64.77239:124.66257))<1e-5);
    assert(Math.abs(data[1]*data[0]-(index?1.203738:1.200003))<1e-5);
    assert(data[2]>0 && data[3]);
    await page.screenshot({path:join(dir,"kidneys-"+index+".png")});
  }
  await page.emulateMedia({colorScheme:"dark"});
  await page.waitForTimeout(100);
  await page.screenshot({path:join(dir,"kidneys-dark.png")});
  await page.emulateMedia({colorScheme:"light"});
  const hits = await page.evaluate(()=>{
    const ids = new Set();
    for(let y=0;y<node.clientHeight;y+=2) for(let x=0;x<node.clientWidth;x+=2) ids.add(model.pick(x,y));
    return [...buttons.keys()].filter(id=>!ids.has(id));
  });
  assert.deepEqual(hits,[]);
  const duct = page.getByRole("button",{name:"Collecting duct"});
  await duct.focus();
  await page.keyboard.press("Enter");
  assert.equal(await duct.getAttribute("aria-pressed"),"true");
  assert(await page.locator("#nephronFig [data-part=cd].selected").count());
  await page.keyboard.press("Space");
  await page.locator("canvas").press("ArrowRight");
  assert.equal(await page.evaluate(()=>model.cam.yaw),10);
  await page.click("#reset");
  const flow = await page.evaluate(()=>[0,1].map(i=>{
    state.selectedIndex = i;
    change();
    const connected = neph.dots.every(d=>d.n.isConnected);
    const cd = neph.segs.at(-1), start = cd.s1-2;
    const [always,threshold] = neph.dots;
    always.s = threshold.s = start;
    always.u = 0;
    threshold.u = .014; // Between the two exit fractions.
    always.fade = threshold.fade = 0;
    neph.acc = 0;
    const count = neph.dots.length;
    model.step(.05,.05);
    model.draw();
    return {connected, speed:always.s-start, fade:threshold.fade,
      births:neph.acc+neph.dots.length-count};
  }));
  assert(flow.every(f=>f.connected && f.speed>0));
  assert(flow[0].births>flow[1].births && flow[0].speed>flow[1].speed);
  assert(flow[0].fade>0 && flow[1].fade===0);
  assert(await page.evaluate(()=>{
    const w = node.width, h = node.height;
    window.__exportDpr = 2;
    node.__fit();
    model.draw();
    const ok = node.width===2*w && node.height===2*h &&
      node.getContext("2d").getImageData(0,0,node.width,node.height).data.some(x=>x);
    delete window.__exportDpr;
    node.__fit();
    state.selectedIndex = 0;
    change();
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
            model.step(1/60,1/60);
            model.draw();
          }
          return (performance.now()-start)/n;
        }
        run(20);
        return run(80);
      });
      assert(ms <= (rate===1?4:12), rate+"x took "+ms+" ms/frame");
      console.log("Nephrons",rate+"x",ms.toFixed(2),"ms/frame");
    }
    await session.send("Emulation.setCPUThrottlingRate",{rate:1});
  }
  // Verify the scheduler actually suspends a playing model and resumes it.
  await page.evaluate(()=>{
    const draw = model.draw;
    window.framesDrawn = 0;
    model.draw = ()=>{ framesDrawn++; draw(); };
    pause.click();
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
  await page.goto(base+"/kidneys/closeup.html");
  await page.locator("canvas").scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>visible && !dirty);
  const time = await page.evaluate(()=>neph.t);
  await page.waitForTimeout(150);
  assert(await page.evaluate(t=>paused && neph.t===t,time));
  assert(await page.evaluate(n=>model.low && model.faceCount>0 && model.faceCount<n && document.documentElement.scrollWidth<=innerWidth,full));
  assert.deepEqual(errors,[]);
}
