// Run with node tests/kidney-views-check.mjs. Switching projections must never
// reset the simulation or put the hidden figure in the export menu.
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const browser=await chromium.launch();
const server=createServer(async(req,res)=>{
  if(req.url!=="/organs/kidneys.html") return res.writeHead(404).end();
  res.writeHead(200,{"content-type":"text/html; charset=utf-8"});
  res.end(await readFile(new URL("../organs/kidneys.html",import.meta.url)));
}).listen(0,"127.0.0.1");
try{
  for(const view of ["simple","full"]) for(const width of [1240,390]){
    const page=await browser.newPage({viewport:{width,height:900},isMobile:width<500,hasTouch:width<500});
    const reduced=view==="full" && width===390;
    await page.emulateMedia({reducedMotion:reduced?"reduce":"no-preference"});
    const errors=[];
    page.on("pageerror",e=>{errors.push(e.message);console.error(e.message)});
    await page.addInitScript(view=>localStorage.setItem("hp.guide",JSON.stringify({seen:true,view})),view);
    await page.goto("http://127.0.0.1:"+server.address().port+"/organs/kidneys.html");
    assert.equal(await page.evaluate(()=>HPGuide.view()),view);
    for(const id of ["kidney3dSpin","nephron3dSpin"])
      assert.equal(await page.locator("#"+id).getAttribute("aria-pressed"),String(!reduced));
    assert.equal(await page.locator("[data-alt-scen-toggle]").count(),1);
    assert.equal(await page.locator("[data-section] [data-alt-scen-toggle]").count(),0);
    const panels=page.locator("#anatomy .panel:visible");
    assert.equal(await panels.count(),view==="simple"?2:4);
    const click=sel=>page.locator(sel).evaluate(el=>el.click());
    await click("[data-alt-scen-toggle]");
    await click('[data-alt-scen="ckd"]');
    assert.equal(await page.evaluate(()=>__kidney.Kid.K.p.kf),.3);
    assert.ok(await page.locator("#kidney3d").isVisible());
    assert.equal(await page.locator("#anatomy .fig-tools select").count(),0);
    assert.equal(await page.locator("#kidneyWhole").getAttribute("aria-pressed"),"true");
    await click("#kidneySection");
    assert.equal(await page.locator("#kidneySection").getAttribute("aria-pressed"),"true");
    await click("[data-alt-reset]");
    await page.waitForFunction(()=>!document.documentElement.classList.contains("gx-focus"));
    assert.equal(await page.evaluate(()=>__kidney.Kid.K.p.kf),1);
    assert.ok(await page.locator("#kidney3d").isVisible());
    assert.equal(await panels.count(),view==="simple"?2:4);
    if(await page.locator("#gx-more-anatomy[hidden]").count()) await click("#anatomy .gx-more-btn");
    for(const [name,setting,a] of [["kidney","kidneyVessels","cortex"],["nephron","nephron3dFlow","pct"]]){
      const svg=name+"Fig", canvas=name+"3d";
      const selected=()=>page.evaluate(()=>OrganPage.state().sel.anatomy);
      const check=async(id,hidden)=>{
        assert.ok(await page.locator("#"+id).isVisible());
        assert.ok(await page.locator("#"+hidden).isHidden());
        assert.deepEqual(await page.evaluate(ids=>Exporter.figures().map(f=>f.id).filter(k=>ids.includes(k)),[id,hidden]),[id]);
      };
      await check(canvas,svg);
      const tabStop=page.locator("#"+svg+" [data-part][tabindex='0']");
      assert.equal(await tabStop.count(),0);
      const figure=page.locator("#"+canvas);
      await figure.scrollIntoViewIfNeeded();
      if(name==="nephron"){
        for(const [key,on] of [["gradient",true],["fluid",true],["transport",false]]){
          const button=page.locator("#neph-"+key);
          assert.equal(await button.getAttribute("aria-pressed"),String(on));
          await click("#neph-"+key);
          assert.equal(await button.getAttribute("aria-pressed"),String(!on));
          if(key==="transport") assert.ok(await page.locator("#nephKey").isVisible());
          await click("#neph-"+key);
        }
        await page.waitForFunction(()=>{
          const D=__kidney.Kid.K.D;
          const value=sel=>Number(document.querySelector("#nephOsm "+sel).textContent);
          return value('[data-end="cd"] .fluid')===Math.round(D.uosm) &&
                 value('[data-end="cd"] .tissue')===Math.round(D.tip) &&
                 value('[data-end="tal"] .fluid')===110;
        });
      }
      assert.equal(await page.locator("#"+canvas+"Spin").getAttribute("aria-pressed"),String(!reduced));
      for(const angle of ["Left","Right","Above","Back","Front"]) await click("#"+canvas+angle);
      await click("#"+canvas+"Spin");
      assert.equal(await page.locator("#"+canvas+"Spin").getAttribute("aria-pressed"),"true");
      await click("#"+canvas+"Front");
      assert.equal(await page.locator("#"+canvas+"Spin").getAttribute("aria-pressed"),"false");
      await click("#"+canvas+"Flat");
      await check(svg,canvas);
      assert.equal(await tabStop.count(),1);
      const firstPart=await tabStop.getAttribute("data-part");
      await tabStop.press("ArrowRight");
      assert.notEqual(await page.evaluate(()=>document.activeElement.dataset.part),firstPart);
      await page.locator("#"+svg+" [data-part="+a+"]").first().dispatchEvent("click");
      await click("#"+setting);
      const readings=await page.evaluate(()=>__kidney.Kid.stat().G);
      await click("#"+canvas+"Depth");
      await check(canvas,svg);
      assert.equal(await page.locator("#"+setting).getAttribute("aria-pressed"),"false");
      assert.equal(await selected(),a);
      await page.locator("#"+canvas).press("ArrowLeft");
      if(width===1240 && view==="full") assert.ok(await page.evaluate(async id=>(await Exporter.png(id)).size>5000,canvas));
      if(process.env.KIDNEY_SHOTS) await page.locator("#"+canvas).screenshot({path:"/tmp/"+canvas+width+".png"});
      const hit=await figure.evaluate(node=>{
        const r=node.getBoundingClientRect();
        for(let y=.35;y<.8;y+=.08) for(let x=.35;x<.8;x+=.08){
          const clientX=r.left+r.width*x,clientY=r.top+r.height*y;
          node.dispatchEvent(new PointerEvent("pointermove",{pointerType:"mouse",clientX,clientY}));
          const label=document.querySelector(".tip.on");
          if(label) return {x:r.width*x,y:r.height*y,name:label.querySelector("b").textContent};
        }
      });
      assert.ok(hit?.name);
      await figure.click({position:{x:hit.x,y:hit.y}});
      const b=await selected();
      assert.equal(await page.evaluate(id=>OrganPage.get("parts."+id+".name"),b),hit.name);
      await click("#"+setting);
      await click("#"+canvas+"Flat");
      await check(svg,canvas);
      assert.equal(await selected(),b);
      assert.equal(await page.evaluate(()=>__kidney.Kid.stat().G),readings);
    }
    assert.deepEqual(errors,[]);
    console.log(view,width,"passed");
    await page.close();
  }
}finally{server.close();await browser.close()}
