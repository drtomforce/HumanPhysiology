const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path");
const { chromium }=require("playwright");
const output=fs.mkdtempSync(path.join(require("node:os").tmpdir(),"contrast-lab-"));
const body=fs.readFileSync(path.resolve(__dirname,"../coronary-pci.html"));
console.log("Screenshots",output);
(async()=>{
  const browser=await chromium.launch(fs.existsSync("/usr/bin/chromium")?{executablePath:"/usr/bin/chromium"}:{});
  const errors=[];
  try{
    for(const width of [1360,390,320]){
      const page=await browser.newPage({viewport:{width,height:width>800?920:844},reducedMotion:"reduce",hasTouch:width<800});
      page.on("pageerror",err=>errors.push(err.message));
      page.setDefaultTimeout(5000);
      await page.route("**/*",route=>{
        if(["/coronary-pci.html","/catheter-lab.html"].includes(new URL(route.request().url()).pathname))
          return route.fulfill({body,contentType:"text/html"});
        errors.push(route.request().url());return route.abort();
      });
      const click=id=>page.click("#"+id);
      const change=(id,value)=>page.locator("#"+id).evaluate((el,n)=>{
        el.value=n;el.dispatchEvent(new Event("input"));
      },value);
      const time=()=>page.evaluate(()=>__heart.S.t);
      const picture=async name=>{
        await page.evaluate(()=>window.scrollTo(0,0));
        await page.mouse.move(1,1);
        await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"Overflow "+width);
        await page.screenshot({path:path.join(output,width+"-"+name+".png")});
      };
      const ink=()=>page.evaluate(()=>{
        const c=document.querySelector("#fluoro"),x=c.getContext("2d");
        const data=x.getImageData(0,0,c.width,c.height).data;
        let n=0;
        for(let i=0;i<data.length;i+=4)if(data[i]===19&&data[i+1]===22&&data[i+2]===37)n++;
        return n;
      });
      await page.goto("http://localhost/coronary-pci.html?mode=catheter");
      await page.waitForFunction(()=>window.__corLab);
      const volume=async n=>assert.equal(await page.textContent("#contrastUsed"),n+" / 40 mL");
      await page.selectOption("#patient","40");
      await volume(0);
      await change("cathWire",100);await change("cathShaft",100);
      await click("feedDevice");
      await click("puff");
      await volume(2);
      assert(await page.isDisabled("#patient"));
      assert(await page.isDisabled("#toPCI"));
      assert.equal(await page.textContent("#runs"),"0");
      await change("cathDepth",85);
      assert(await page.isDisabled("#puff")&&await page.isDisabled("#inject"));
      await click("retry");await volume(2);
      await change("cathWire",100);await change("cathShaft",100);await click("feedDevice");
      await change("cathDepth",64);await change("cathTurn",31);await click("puff");
      await volume(4);
      assert(await page.isEnabled("#toPCI"));
      await picture("puff");
      const partial=await ink();
      await click("inject");await volume(10);
      await picture("full");
      assert(await ink()>partial+100);
      assert.equal(await page.textContent("#kerma"),"4.0 mGy");
      await page.click('[data-angle="-35"]');
      await click("holdImage");
      assert.match(await page.textContent("#filmTag"),/HOLD.*LAO/);
      assert(await page.isDisabled("#puff")&&await page.isDisabled("#inject"));
      await click("holdImage");
      assert.match(await page.textContent("#filmTag"),/RAO/);
      await volume(10);
      await click("toPCI");await volume(10);
      await click("reveal");
      await page.click('[data-angle="35"]');
      await click("inject");await volume(16);
      await click("next");await click("inject");
      await picture("delivery");
      for(let i=0;i<12;i++)await page.keyboard.press("ArrowRight");
      assert(await page.isEnabled("#next"));
      await volume(22);
      await click("next");
      await page.waitForFunction(()=>document.querySelector("#inject").disabled);
      assert(await page.isDisabled("#puff"));
      await click("next");
      await click("inject");await volume(28);
      await picture("final");
      await click("historyBtn");
      assert.equal(await page.locator("#ledger>div").count(),6);
      assert.match(await page.textContent("#caseTotal"),/28 mL · 4 cine/);
      assert.match(await page.textContent("#ledger"),/Root only/);
      await page.locator("#ledger button").nth(2).click();
      assert.match(await page.textContent("#reference figcaption"),/Before/);
      assert.match(await page.textContent("#latest figcaption"),/After/);
      await picture("review");
      await page.keyboard.press("Escape");
      await volume(28);
      await click("inject");await click("inject");
      await volume(40);
      assert.equal(await page.textContent("#contrastLeft"),"Target reached");
      await click("puff");await click("cancelRun");await volume(40);
      await click("puff");await click("allowRun");await volume(42);
      assert.equal(await page.textContent("#contrastLeft"),"2 mL over target");
      assert.equal(await page.textContent("#runs"),"6");
      await click("restart");await volume(42);
      await click("showFilm");await click("openCath");await volume(42);
      await click("reset");await volume(0);
      assert.equal(await page.locator("#ledger>div").count(),0);
      assert.equal(await page.textContent("#kerma"),"0.0 mGy");
      if(width===1360){
        await page.selectOption("#patient","100");
        await click("openPCI");await click("reveal");await click("showFilm");
        for(const target of await page.locator("#stenWhere option").evaluateAll(els=>els.map(e=>e.value))){
          await page.selectOption("#stenWhere",target);
          await page.click("#steps button:nth-child(2)");
          await click("inject");
          await page.waitForFunction(()=>document.querySelector("#filmTag").textContent.includes("DELIVERY"));
          assert(await ink()>100,target+" not visible");
        }
        await click("cathPlay");
        const t=await time();
        await page.waitForFunction(t=>__heart.S.t>t+2.6,t);
        await click("holdImage");
        const read=()=>page.evaluate(()=>["contrastUsed","beamTime","kerma","runs"].map(id=>document.getElementById(id).textContent));
        const locked=await read();
        const then=await time();
        await page.waitForFunction(t=>__heart.S.t>t+1.1,then);
        assert.deepEqual(await read(),locked);
        await click("holdImage");
        await page.waitForFunction(k=>document.querySelector("#kerma").textContent!==k,locked[2]);
      }
      await page.close();
      assert.deepEqual(errors,[]);
      console.log(width,"contrast totals, lockouts, image review, stent stages and budget checks passed");
    }
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
