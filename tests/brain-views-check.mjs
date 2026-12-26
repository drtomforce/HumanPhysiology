// Run with node tests/brain-views-check.mjs. Switching projections must never
// reset the simulation or put the hidden figure in the export menu.
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const browser=await chromium.launch();
const server=createServer(async(req,res)=>{
  if(req.url!=="/organs/brain.html") return res.writeHead(404).end();
  res.writeHead(200,{"content-type":"text/html; charset=utf-8"});
  res.end(await readFile(new URL("../organs/brain.html",import.meta.url)));
}).listen(0,"127.0.0.1");
try{
  for(const view of ["simple","full"]) for(const width of [1240,390]){
    const page=await browser.newPage({viewport:{width,height:900},isMobile:width<500,hasTouch:width<500});
    const reduced=view==="full" && width===390;
    await page.emulateMedia({reducedMotion:reduced?"reduce":"no-preference"});
    const errors=[];
    page.on("pageerror",e=>{errors.push(e.message);console.error(e.message)});
    await page.addInitScript(view=>localStorage.setItem("hp.guide",JSON.stringify({seen:true,view})),view);
    await page.goto("http://127.0.0.1:"+server.address().port+"/organs/brain.html");
    assert.equal(await page.evaluate(()=>HPGuide.view()),view);
    for(const id of ["brain3dSpin","neuron3dSpin"])
      assert.equal(await page.locator("#"+id).getAttribute("aria-pressed"),String(!reduced));
    assert.equal(await page.locator("[data-alt-scen-toggle]").count(),1);
    assert.equal(await page.locator("[data-section] [data-alt-scen-toggle]").count(),0);
    const click=sel=>page.locator(sel).evaluate(el=>el.click());
    const panels=()=>page.evaluate(()=>["anatomy","signals","sleep","blood"].map(id=>
      [...document.querySelectorAll("#"+id+" .panel")].filter(n=>!n.closest("[hidden]") && n.offsetWidth).length));
    assert.deepEqual(await panels(),view==="simple"?[2,3,2,0]:[2,5,4,5]);
    const projection=async(active,hidden)=>{
      assert.ok(await page.locator("#"+active).isVisible());
      assert.ok(await page.locator("#"+hidden).isHidden());
      assert.deepEqual(await page.evaluate(ids=>Exporter.figures().map(f=>f.id).filter(k=>ids.includes(k)),[active,hidden]),[active]);
    };
    await projection("brain3d","brainFig");
    await projection("neuron3d","neuronFig");
    await click("[data-alt-scen-toggle]");
    await click('[data-alt-scen="mca"]');
    assert.equal(await page.evaluate(()=>__brain.blood.stroke),"mcaL");
    await click("[data-alt-reset]");
    await page.waitForFunction(()=>!document.documentElement.classList.contains("gx-focus"));
    assert.deepEqual(await panels(),view==="simple"?[2,3,2,0]:[2,5,4,5]);
    assert.equal(await page.evaluate(()=>__brain.blood.stroke),"none");
    await page.evaluate(()=>OrganPage.set({paused:true}));
    await click("#brainVessels");
    await click("#naBtn");
    for(const [name,part,angles] of [["brain","frontal",["Left","Right","Above","Back","Front","Below"]],["neuron","soma",["End","Side"]]]){
      const canvas=name+"3d",svg=name+"Fig";
      const figure=page.locator("#"+canvas);
      await figure.scrollIntoViewIfNeeded();
      for(const angle of angles) await click("#"+canvas+angle);
      assert.equal(await page.locator("#"+canvas+"Spin").getAttribute("aria-pressed"),"false");
      const pixels=()=>figure.evaluate(n=>n.toDataURL());
      const initial=await pixels();
      await figure.press("ArrowRight");
      assert.ok(initial!==await pixels(),name+" rotates by keyboard");
      const layer=name==="brain"?"#brainVessels":"#neuronLabels";
      const shown=await pixels();
      await click(layer);
      assert.ok(shown!==await pixels(),name+" responds to layer changes");
      await click(layer);
      if(process.env.BRAIN_SHOTS) await figure.screenshot({path:process.env.BRAIN_SHOTS+"/"+canvas+width+".png"});
      await figure.focus();
      await page.keyboard.press("Tab");
      await page.keyboard.press("End");
      await page.keyboard.press("Enter");
      const selected=()=>page.evaluate(()=>OrganPage.state().sel.anatomy);
      assert.equal(await selected(),name==="brain"?"spinalCord":"terminal");
      const state=()=>page.evaluate(()=>[__brain.HH.S.t,__brain.HH.S.V,__brain.HH.S.naB,OrganPage.state().paused,OrganPage.state().speed]);
      const before=await state();
      assert.ok(before[2]);
      await click("#"+canvas+"Flat");
      await projection(svg,canvas);
      assert.equal(await selected(),name==="brain"?"spinalCord":"terminal");
      // Every name on the 3D figure is on the 2D one, and the other way round for the outside view.
      const names2d=await page.evaluate(id=>[...document.querySelectorAll("#"+id+" .b-label")].filter(t=>!t.closest(".only-mid")).map(t=>t.textContent).sort(),svg);
      const names3d=await page.evaluate(v=>__brain[v].labels.map(l=>l.text).sort(),name+"View");
      assert.deepEqual(names3d,names2d);
      await page.locator("#"+svg+" [data-part="+part+"]").first().evaluate(n=>n.dispatchEvent(new MouseEvent("click",{bubbles:true})));
      await click("#"+canvas+"Depth");
      await projection(canvas,svg);
      assert.equal(await selected(),part);
      assert.equal(await page.locator(layer).getAttribute("aria-pressed"),"true");
      assert.deepEqual(await state(),before);
    }
    assert.equal(await page.locator("#brainVessels").getAttribute("aria-pressed"),"true");
    // Choosing an area on the far side turns the brain back to it, still in 3D.
    await click("#brain3dRight");
    await page.evaluate(()=>OrganPage.select("anatomy","broca"));
    await projection("brain3d","brainFig");
    assert.ok(await page.evaluate(()=>__brain.brainView.labels.find(l=>l.id==="broca").shown));
    // Functional areas hides the unselected ellipses, in 3D too.
    await page.evaluate(()=>[...document.querySelectorAll("#anatomy [data-tools] button")].find(b=>b.textContent==="Functional areas").click());
    await page.locator("#brain3d").scrollIntoViewIfNeeded();
    await page.waitForFunction(()=>["broca","wernicke","motorCortex"].map(id=>__brain.brainView.labels.find(l=>l.id===id).shown).join()==="true,false,true");
    assert.deepEqual(errors,[]);
    console.log(view,width,"passed");
    await page.close();
  }
}finally{server.close();await browser.close()}
