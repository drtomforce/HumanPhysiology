// Run with node tests/liver-views-check.mjs. Switching projections must never
// reset the live breath or put the hidden figure in the export menu.
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const browser=await chromium.launch();
const server=createServer(async(req,res)=>{
  if(req.url!=="/organs/liver.html") return res.writeHead(404).end();
  res.writeHead(200,{"content-type":"text/html; charset=utf-8"});
  res.end(await readFile(new URL("../organs/liver.html",import.meta.url)));
}).listen(0,"127.0.0.1");
try{
  for(const view of ["simple","full"]) for(const width of [1240,390]){
    const page=await browser.newPage({viewport:{width,height:900},isMobile:width<500,hasTouch:width<500});
    const errors=[];
    page.on("pageerror",e=>{errors.push(e.message);console.error(e.message)});
    await page.addInitScript(view=>localStorage.setItem("hp.guide",JSON.stringify({seen:true,view})),view);
    await page.goto("http://127.0.0.1:"+server.address().port+"/organs/liver.html");
    assert.equal(await page.evaluate(()=>HPGuide.view()),view);
    assert.equal(await page.locator("[data-alt-scen-toggle]").count(),1);
    assert.equal(await page.locator("[data-section] [data-alt-scen-toggle]").count(),0);
    const panels=page.locator("#anatomy .panel:visible");
    assert.equal(await panels.count(),view==="simple"?3:5);
    const click=sel=>page.locator(sel).evaluate(el=>el.click());
    await click("[data-alt-scen-toggle]");
    await click('[data-alt-scen="cirrhosis"]');
    assert.equal(await page.evaluate(()=>__liver.P.fib),4);
    await click("#liver3dDepth");
    await click("#cutB");
    assert.equal(await page.evaluate(()=>__liver.V.open),false);
    await click("[data-alt-reset]");
    assert.equal(await page.evaluate(()=>__liver.P.fib),0);
    assert.ok(await page.locator("#liverFig").isVisible());
    assert.equal(await panels.count(),view==="simple"?3:5);
    if(await page.locator("#gx-more-anatomy[hidden]").count()) await click("#anatomy .gx-more-btn");
    for(const [name,setting,a,b] of [["liver","segB","rightLobe","leftLobe"],["lobule","zoneB","centralVein","portalTriad"]]){
      const svg=name+"Fig", canvas=name+"3d";
      const picker=page.locator("#"+canvas+"Depth ~ select");
      const check=async(id,hidden)=>{
        assert.ok(await page.locator("#"+id).isVisible());
        assert.ok(await page.locator("#"+hidden).isHidden());
        assert.deepEqual(await page.evaluate(ids=>Exporter.figures().map(f=>f.id).filter(k=>ids.includes(k)),[id,hidden]),[id]);
      };
      await check(svg,canvas);
      await picker.selectOption(a);
      await click("#"+setting);
      const readings=await page.locator("#flowRO").innerText();
      await click("#"+canvas+"Depth");
      await check(canvas,svg);
      assert.equal(await picker.inputValue(),a);
      await page.locator("#"+canvas).press("ArrowLeft");
      if(process.env.LIVER_SHOTS) await page.locator("#"+canvas).screenshot({path:"/tmp/"+canvas+width+".png"});
      await picker.selectOption(b);
      await click("#"+setting);
      await click("#"+canvas+"Flat");
      await check(svg,canvas);
      assert.equal(await picker.inputValue(),b);
      assert.equal(await page.locator("#flowRO").innerText(),readings);
    }
    assert.deepEqual(errors,[]);
    console.log(view,width,"passed");
    await page.close();
  }
}finally{server.close();await browser.close()}
