// Run with node tests/liver-views-check.mjs. Switching projections must never
// reset the simulation or put the hidden figure in the export menu.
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
    const reduced=view==="full" && width===390;
    await page.emulateMedia({reducedMotion:reduced?"reduce":"no-preference"});
    const errors=[];
    page.on("pageerror",e=>{errors.push(e.message);console.error(e.message)});
    await page.addInitScript(view=>localStorage.setItem("hp.guide",JSON.stringify({seen:true,view})),view);
    await page.goto("http://127.0.0.1:"+server.address().port+"/organs/liver.html");
    assert.equal(await page.evaluate(()=>HPGuide.view()),view);
    for(const id of ["liver3dSpin","lobule3dSpin"])
      assert.equal(await page.locator("#"+id).getAttribute("aria-pressed"),String(!reduced));
    assert.equal(await page.locator("[data-alt-scen-toggle]").count(),1);
    assert.equal(await page.locator("[data-section] [data-alt-scen-toggle]").count(),0);
    const panels=page.locator("#anatomy .panel:visible");
    assert.equal(await panels.count(),view==="simple"?3:5);
    const click=sel=>page.locator(sel).evaluate(el=>el.click());
    await click("[data-alt-scen-toggle]");
    await click('[data-alt-scen="cirrhosis"]');
    assert.equal(await page.evaluate(()=>__liver.P.fib),4);
    assert.ok(await page.locator("#liver3d").isVisible());
    assert.equal(await page.locator("#anatomy .fig-tools select").count(),0);
    assert.equal(await page.evaluate(()=>__liver.V.open),false);
    await click("#cutB");
    assert.equal(await page.evaluate(()=>__liver.V.open),true);
    await click("[data-alt-reset]");
    await page.waitForFunction(()=>!document.documentElement.classList.contains("gx-focus"));
    assert.equal(await page.evaluate(()=>__liver.P.fib),0);
    assert.ok(await page.locator("#liver3d").isVisible());
    assert.equal(await panels.count(),view==="simple"?3:5);
    if(await page.locator("#gx-more-anatomy[hidden]").count()) await click("#anatomy .gx-more-btn");
    for(const [name,setting,a] of [["liver","segB","rightLobe"],["lobule","zoneB","centralVein"]]){
      const svg=name+"Fig", canvas=name+"3d";
      const selected=()=>page.evaluate(()=>OrganPage.state().sel.anatomy);
      const check=async(id,hidden)=>{
        assert.ok(await page.locator("#"+id).isVisible());
        assert.ok(await page.locator("#"+hidden).isHidden());
        assert.deepEqual(await page.evaluate(ids=>Exporter.figures().map(f=>f.id).filter(k=>ids.includes(k)),[id,hidden]),[id]);
      };
      await check(canvas,svg);
      const figure=page.locator("#"+canvas);
      await figure.scrollIntoViewIfNeeded();
      assert.equal(await page.locator("#"+canvas+"Spin").getAttribute("aria-pressed"),String(!reduced));
      for(const angle of ["Left","Right","Above","Back","Front"]) await click("#"+canvas+angle);
      await click("#"+canvas+"Spin");
      assert.equal(await page.locator("#"+canvas+"Spin").getAttribute("aria-pressed"),"true");
      await click("#"+canvas+"Front");
      assert.equal(await page.locator("#"+canvas+"Spin").getAttribute("aria-pressed"),"false");
      await click("#"+canvas+"Flat");
      await check(svg,canvas);
      const names=await page.locator("#"+svg+" .l-label").allTextContents();
      for(const t of name==="liver"?["Stomach","Oesophagus"]:["Kupffer cell","Stellate cell","Bile canaliculus"]) assert.ok(names.includes(t),t);
      if(name==="liver") assert.ok(await page.evaluate(()=>["stomach","oesophagus"].every(p=>__liver.liverView.meshes.some(m=>m.part===p))));
      await page.locator("#"+svg+" [data-part="+a+"]").first().dispatchEvent("click");
      await click("#"+setting);
      const readings=await page.locator("#flowRO").innerText();
      await click("#"+canvas+"Depth");
      await check(canvas,svg);
      assert.equal(await selected(),a);
      await page.locator("#"+canvas).press("ArrowLeft");
      if(process.env.LIVER_SHOTS) await page.locator("#"+canvas).screenshot({path:"/tmp/"+canvas+width+".png"});
      const hit=await figure.evaluate(node=>{
        const r=node.getBoundingClientRect();
        for(let y=.35;y<.8;y+=.08) for(let x=.35;x<.8;x+=.08){
          const clientX=r.left+r.width*x,clientY=r.top+r.height*y;
          node.dispatchEvent(new PointerEvent("pointermove",{pointerType:"mouse",clientX,clientY}));
          const label=document.querySelector(".tip.on");
          if(label) return {x:r.width*x,y:r.height*y,name:label.textContent};
        }
      });
      assert.ok(hit?.name);
      // Tab leaves the canvas for its parts: one stop, arrow keys between them.
      const part=()=>page.evaluate(()=>document.activeElement.closest(".part-keys")?document.activeElement.dataset.part:"");
      await figure.focus();
      await page.keyboard.press("Tab");
      await page.keyboard.press("Home");
      const seen=[];
      for(let p=await part();!seen.includes(p);p=await part()){
        assert.ok(p,name+" part has the focus");
        seen.push(p);
        await page.keyboard.press("ArrowRight");
      }
      const drawn=await page.locator("#"+svg+" [data-part]").evaluateAll(l=>[...new Set(l.filter(e=>e.style.display!=="none").map(e=>e.dataset.part))]);
      assert.deepEqual(seen,drawn);
      await page.keyboard.press("End");
      await page.keyboard.press("Enter");
      assert.equal(await selected(),drawn.at(-1));
      if(process.env.LIVER_SHOTS) await page.screenshot({path:process.env.LIVER_SHOTS+"/"+canvas+width+"-keys.png"});
      await page.keyboard.press("Tab");
      assert.equal(await part(),"");
      await figure.click({position:{x:hit.x,y:hit.y}});
      const b=await selected();
      assert.equal(await page.evaluate(id=>OrganPage.get("parts."+id+".name"),b),hit.name);
      await click("#"+setting);
      await click("#"+canvas+"Flat");
      await check(svg,canvas);
      assert.equal(await selected(),b);
      assert.equal(await page.locator("#flowRO").innerText(),readings);
    }
    assert.deepEqual(errors,[]);
    console.log(view,width,"passed");
    await page.close();
  }
}finally{server.close();await browser.close()}
