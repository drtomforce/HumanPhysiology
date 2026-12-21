import assert from "node:assert/strict";
import {stat} from "node:fs/promises";
import {join} from "node:path";

export async function checkEyes(browser,base,dir,timed){
  const page = await browser.newPage({viewport:{width:1240,height:800}});
  const errors = [];
  page.on("pageerror",e=>errors.push(e.stack));
  await page.goto(base+"/eyes/index.html?fixed");
  assert.deepEqual(errors,[]);
  await page.waitForFunction(()=>visible && !dirty);
  const full = await page.evaluate(()=>{
    if(!model.cam || model.low || !["step","draw","focusPart"].every(k=>typeof model[k]==="function"))
      throw Error("Eyes API");
    return model.faceCount;
  });
  const bytes = (await stat(new URL("../eyes/model.js",import.meta.url))).size;
  console.log("Eyes faces",full,"bytes",bytes);
  assert(full>0 && full<=5000 && bytes<=60000);
  for(const lesion of ["none","lon"]){
    await page.selectOption("select",lesion);
    for(const side of ["off","L","R"]){
      await page.click('#torchChoice button[value="'+side+'"]');
      await page.waitForFunction(()=>!dirty);
      assert(await page.evaluate(([lesion,side])=>{
        const expected = pupils({...P,lesion},side);
        const ctx = node.getContext("2d");
        return V.torch===side && [model.left,model.right].every(m=>{
          const k = m.part;
          return Math.abs(m.radius-expected[k]*1.4)<.001 &&
            Math.abs(+PW.pupils[k].getAttribute("r")-m.radius)<=.051 &&
            +PW.torch[k].getAttribute("opacity")===Number(k===side) &&
            ctx.getImageData(m.sp[0],m.sp[1],1,1).data[3]>0;
        });
      },[lesion,side]));
      await page.screenshot({path:join(dir,"eyes-"+lesion+"-"+side+".png")});
    }
  }
  await page.emulateMedia({colorScheme:"dark"});
  await page.waitForTimeout(100);
  await page.screenshot({path:join(dir,"eyes-dark.png")});
  await page.emulateMedia({colorScheme:"light"});
  const canvas = page.locator("canvas");
  await canvas.press("ArrowRight");
  await canvas.press("ArrowDown");
  await page.waitForFunction(()=>!dirty);
  const points = await page.evaluate(()=>[model.left,model.right].map(m=>{
    const x = m.sp[0]+1, y = m.sp[1]+1;
    return {x,y,id:model.pick(x,y)};
  }));
  assert.deepEqual(points.map(p=>p.id),["L","R"]);
  assert(points[0].x>points[1].x);
  assert(await page.evaluate(()=>PW.pupils.R.cx.baseVal.value<PW.pupils.L.cx.baseVal.value));
  for(const [x,side] of [[180,"R"],[380,"L"]]){
    await page.click('.pw-eye[cx="'+x+'"]');
    assert.equal(await page.evaluate(()=>V.torch),side);
  }
  await page.selectOption("select","rtract");
  assert(await page.evaluate(()=>{
    const marker=svg.querySelector('[data-lesion="rtract"]').getBoundingClientRect();
    const plot=svg.getBoundingClientRect();
    return marker.x+marker.width/2<plot.x+plot.width/2 &&
      CELLS.every(([x],i)=>Sim.S.field.L[i]===(x>0) && Sim.S.field.R[i]===(x>0));
  }));
  await page.selectOption("select","lon");
  for(const {x,y,id} of points){
    await canvas.click({position:{x,y}});
    assert.equal(await page.evaluate(()=>V.torch),id);
  }
  await page.screenshot({path:join(dir,"eyes-angled.png")});
  await page.locator('#torchChoice button[value="L"]').press("Enter");
  assert.equal(await page.evaluate(()=>V.torch),"L");
  await page.click("#reset");
  assert.deepEqual(await page.evaluate(()=>[cam.yaw,cam.pitch]),[0,0]);
  await page.click("#swing");
  const diameter = await page.evaluate(()=>Sim.S.pu.L);
  await page.waitForFunction(()=>V.torch==="R" && !dirty);
  assert(await page.evaluate(d=>Sim.S.pu.L<d && Sim.S.pu.L===Sim.S.pu.R &&
    model.left.radius===model.right.radius && PW.torch.R.getAttribute("opacity")==="1",diameter));
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.waitForFunction(()=>!swinging && document.querySelector("#swing").disabled);
  await page.click('#torchChoice button[value="L"]');
  assert.equal(await page.evaluate(()=>Sim.S.pu.R),diameter);
  assert(await page.evaluate(()=>{
    const w = node.width, h = node.height;
    window.__exportDpr = 2;
    node.__fit();
    model.draw();
    const ok = node.width===2*w && node.height===2*h &&
      [model.left,model.right].every(m=>node.getContext("2d").getImageData(2*m.sp[0],2*m.sp[1],1,1).data[3]>0);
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
            model.cam.yaw = 24*Math.sin(i/15);
            model.step(1/60,1/60);
            model.draw();
          }
          return (performance.now()-start)/n;
        }
        run(20);
        return run(80);
      });
      assert(ms<=(rate===1?4:12),rate+"x took "+ms+" ms/frame");
      console.log("Eyes",rate+"x",ms.toFixed(2),"ms/frame");
    }
    await session.send("Emulation.setCPUThrottlingRate",{rate:1});
  }
  await page.evaluate(()=>{
    const draw = model.draw;
    window.framesDrawn = 0;
    model.draw = ()=>{ framesDrawn++; draw(); };
    node.style.transform = "translateY(200vh)";
  });
  await page.waitForFunction(()=>!visible);
  const stopped = await page.evaluate(()=>framesDrawn);
  await page.click('#torchChoice button[value="off"]');
  await page.waitForTimeout(150);
  assert.equal(await page.evaluate(()=>framesDrawn),stopped);
  await page.evaluate(()=>node.style.transform="");
  await page.waitForFunction(n=>framesDrawn>n,stopped);
  await page.setViewportSize({width:390,height:844});
  await page.reload();
  await canvas.scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>visible && !dirty);
  await page.screenshot({path:join(dir,"eyes-phone.png"),fullPage:true});
  assert(await page.evaluate(n=>model.low && model.faceCount>0 && model.faceCount<n && document.documentElement.scrollWidth<=innerWidth,full));
  assert.deepEqual(errors,[]);
}
