// Run with node tests/lung-views-check.mjs. Switching projections must never
// reset the live breath or put the hidden figure in the export menu.
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const browser=await chromium.launch();
const server=createServer(async(req,res)=>{
  if(req.url!=="/organs/lungs.html") return res.writeHead(404).end();
  res.writeHead(200,{"content-type":"text/html; charset=utf-8"});
  res.end(await readFile(new URL("../organs/lungs.html",import.meta.url)));
}).listen(0,"127.0.0.1");
try{
  for(const width of [1240,390]){
    const page=await browser.newPage({viewport:{width,height:900},isMobile:width<500,hasTouch:width<500});
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    await page.addInitScript(()=>localStorage.setItem("hp.guide",JSON.stringify({seen:true,view:"simple"})));
    await page.goto("http://127.0.0.1:"+server.address().port+"/organs/lungs.html");
    assert.equal(await page.evaluate(()=>HPGuide.view()),"simple");
    assert.equal(await page.locator("[data-conditions]").count(),1);
    assert.equal(await page.locator("[data-section] [data-conditions]").count(),0);
    for(const [id,count] of Object.entries({anatomy:1,mechanics:3,exchange:3,control:2})){
      const grids=page.locator("#"+id+" .sec-grid");
      assert.equal(await grids.count(),count);
      assert(await grids.evaluateAll(nodes=>nodes.every(n=>n.offsetHeight && !n.closest("[hidden]"))),id);
    }
    await page.evaluate(()=>HPGuide.setView("full"));
    await page.evaluate(()=>OrganPage.set({paused:true,speed:.25}));
    const snapshot=()=>page.evaluate(()=>{
      const {S}=window.__lung,{paused,speed,sel}=OrganPage.state();
      return [S.t,S.V,S.flow,S.cond,S.user,S.alt,S.PaO2,S.PaCO2,paused,speed,sel.anatomy,
        ...Array.from(document.querySelectorAll("#lungLayers button"),b=>b.getAttribute("aria-pressed"))];
    });
    async function change(dim){
      const before=await snapshot(),button=page.locator('[data-dimension="'+dim+'"]');
      await button.press("Enter");
      assert.deepEqual(await snapshot(),before);
      const id=dim===2?"anatomyFig":"lungCanvas",hidden=dim===2?"lungCanvas":"anatomyFig";
      assert(await page.locator("#"+id).isVisible());
      assert(await page.locator("#"+hidden).isHidden());
      assert(await page.locator("#"+hidden).evaluate(n=>n.hasAttribute("inert")));
      assert.deepEqual(await page.evaluate(()=>Exporter.figures().map(f=>f.id).filter(k=>["lungCanvas","anatomyFig"].includes(k))),[id]);
      assert(await page.evaluate(async id=>(await Exporter.png(id)).size>2000,id));
      assert.equal(await button.getAttribute("aria-pressed"),"true");
    }
    await page.click('[data-conditions] [data-cond="asthma"]');
    await page.click("#lungExperiment summary");
    await page.fill("#lung-m-R","2");
    assert.equal(await page.inputValue("#m-R"),"2");
    await page.click("#lungCompare");
    await page.waitForFunction(()=>document.querySelector("#lungBaseline").textContent.includes("Healthy"));
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.click("#lungParts summary");
    await page.click('[data-lung="rml"]');
    await page.click('[data-layer="ribs"]');
    await change(2);
    assert(await page.locator('#anatomyFig.hide-ribs [data-structure="rml"].pinned').count());
    assert(await page.evaluate(()=>Exporter.svg("anatomyFig").includes("<svg")));
    await page.click('#anatomyFig text[data-structure="lul"]');
    assert.equal(await page.evaluate(()=>OrganPage.state().sel.anatomy),"lul");
    await page.click('[data-layer="glass"]');
    assert(await page.locator("#anatomyFig.opaque").count());
    await page.click('[data-layer="glass"]');
    await page.click('[data-layer="air"]');
    assert(await page.locator("#anatomyFig g.l-tree").isHidden());
    await page.click('[data-layer="air"]');
    await page.click('[data-conditions] [data-cond="copd"]');
    await page.fill("#lung-m-C","1.5");
    await page.fill("#lung-alt0","1500");
    await page.fill("#lung-hco3In","20");
    await page.click("#lungCO2");
    assert(await page.evaluate(()=>__lung.S.co2 && __lung.S.alt===1500 && __lung.S.hco3m===20 && __lung.S.user.C===1.5));
    assert(await page.locator("#lungBaseline").isVisible());
    await page.click('[data-layer="labels"]');
    await page.locator("#anatomyFig").press("Home");
    assert.equal(await page.evaluate(()=>OrganPage.state().sel.anatomy),"trachea");
    await page.click("#lungTest");
    assert(await page.evaluate(()=>!!__lung.S.man));
    await change(3);
    assert(await page.evaluate(()=>!!__lung.S.man && __lung.S.user.R===2));
    assert(await page.evaluate(()=>!__lung3d.cam.labels && !__lung3d.cam.ribs && __lung.S.cond==="copd"));
    assert.equal(await page.locator('[data-lung="trachea"]').getAttribute("aria-pressed"),"true");
    await change(2);
    await page.evaluate(()=>{
      window.frames3D=0;
      const draw=__lung3d.draw;
      __lung3d.draw=()=>{frames3D++;draw()};
      OrganPage.set({paused:false});
    });
    const t=await page.evaluate(()=>__lung.S.t);
    await page.waitForFunction(t=>__lung.S.t>t+.03,t);
    assert.equal(await page.evaluate(()=>frames3D),0);
    assert.deepEqual(errors,[]);
    await page.close();
    console.log("Lung projection and export passed at",width);
  }
}finally{server.close();await browser.close()}
