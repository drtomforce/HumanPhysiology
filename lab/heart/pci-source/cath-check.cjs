const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path");
const { chromium }=require("playwright");
const output=fs.mkdtempSync(path.join(require("node:os").tmpdir(),"cath-lab-"));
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
      await page.goto("http://localhost/"+(width===390?"catheter-lab.html":"coronary-pci.html?mode=catheter"));
      await page.waitForFunction(()=>window.__corLab);
      assert(await page.isVisible("#fluoro"));
      assert(!await page.isVisible("#corCanvas"));
      assert(await page.isDisabled("#cathShaft"));
      const t=await time();
      await change("cathWire",62);await change("cathShaft",85);
      assert.equal(await page.inputValue("#cathShaft"),"58");
      await change("cathWire",5);
      assert.equal(await page.inputValue("#cathWire"),"62");
      await picture("access");
      await click("retry");

      await page.keyboard.press("ArrowUp");
      assert.equal(await page.inputValue("#cathWire"),"3");
      for(let i=0;i<9;i++)await click("feedDevice");
      await picture("root");
      await page.keyboard.press("ArrowUp");
      await page.keyboard.press("ArrowRight");
      assert.equal(await page.inputValue("#cathDepth"),"29");
      assert.equal(await page.inputValue("#cathTurn"),"-79");
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("ArrowLeft");
      assert.equal(await page.inputValue("#cathDepth"),"26");
      assert.equal(await page.inputValue("#cathTurn"),"-82");
      assert(await page.isVisible("#inject"));
      assert.equal(await ink(),0);
      await click("roadmap");await click("inject");
      assert.match(await page.textContent("#cathTitle"),/stays in the root/);
      assert(await page.isDisabled("#toPCI"));
      await change("cathDepth",86);
      assert.match(await page.textContent("#cathTitle"),/wall/);
      assert(await page.isDisabled("#inject"));
      await change("cathTurn",31);
      assert.match(await page.textContent("#cathTitle"),/too deep/);
      assert(await page.isDisabled("#inject"));
      await change("cathDepth",64);
      await click("roadmap");
      assert.equal(await page.textContent("#waveLabel"),"Pulsatile");
      assert(await page.isDisabled("#toPCI"));
      await click("inject");await picture("selective");
      assert(await ink()>100,"Missing RCA opacification");
      assert(await page.isEnabled("#toPCI"));
      for(const angle of [0,-35,35]){
        await page.click('[data-angle="'+angle+'"]');
        assert(await page.isEnabled("#toPCI"));
      }
      await change("cathTurn",0);
      assert(await page.isDisabled("#toPCI"));
      await change("cathTurn",31);
      assert(await page.isDisabled("#toPCI"));
      assert.equal(t,await time(),"Pause advanced the clock");
      await click("inject");await click("toPCI");
      await page.waitForSelector("#monitorDock #ecg12");
      assert(await page.evaluate(()=>__heart.S.occl==="rcaProx"&&__heart.S.sten===80&&__heart.S.pci===0));
      assert.equal(t,await time());
      assert(await page.isVisible("#fluoro"));
      assert(!await page.isVisible("#cut"));
      await click("action");
      await click("action");
      assert.equal(await page.evaluate(()=>__heart.S.pci),1);
      await click("reveal");assert(await page.isVisible("#cut"));
      await click("reveal");assert(!await page.isVisible("#alignment"));
      for(let i=0;i<12;i++)await page.keyboard.press("ArrowUp");
      await click("action");await click("action");
      await picture("ecg");
      await page.keyboard.press("ArrowDown");
      assert(!await page.isVisible("#inject"));
      await click("withdraw");await picture("return");
      for(let i=0;i<10;i++)await page.keyboard.press("ArrowDown");
      await picture("arm");
      for(let i=0;i<10;i++)await page.keyboard.press("ArrowDown");
      assert.equal(await page.inputValue("#exitTravel"),"0");
      assert.equal(await page.textContent("#filmStatus"),"Catheter fully removed");
      assert(await page.evaluate(()=>__heart.S.pci===3&&__heart.S.sten===10));
      await picture("complete");
      await click("reset");

      assert.equal(await page.inputValue("#cathWire"),"0");
      if(width===1360){
        await page.emulateMedia({reducedMotion:"no-preference"});
        await click("cathPlay");await click("feedDevice");
        await page.waitForFunction(()=>Number(document.querySelector("#cathWire").value)>0);
        await page.waitForFunction(()=>!document.querySelector("#feedDevice").disabled);
        assert.equal(await page.inputValue("#cathWire"),"32");
        await change("cathWire",100);await change("cathShaft",100);
        await click("feedDevice");
        await page.waitForFunction(()=>!document.querySelector("#inject").disabled);
        await change("cathDepth",64);await change("cathTurn",31);await click("inject");
        const begin=await time();
        await page.waitForFunction(t=>__heart.S.t>t+.7,begin);
        assert(await ink()>100);
        await page.waitForFunction(t=>__heart.S.t>t+2.5,begin);
        assert.equal(await ink(),0,"Contrast failed to wash out");
        await click("reset");
        assert.equal(await page.inputValue("#cathWire"),"0");
      }
      await page.close();
      assert.deepEqual(errors,[]);
      console.log(width,"access, depth, contact, projection, selective filling and RCA handoff passed");
    }
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
