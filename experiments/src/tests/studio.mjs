import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export async function checkStudio(browser,base,dir){
  const files=await Promise.all(["model","simulation","studio","pitch"].map(f=>readFile(new URL("../larynx/"+f+".js",import.meta.url))));
  assert(files.reduce((sum,f)=>sum+f.length,0)<60000);
  const page=await browser.newPage({viewport:{width:1250,height:940},reducedMotion:"reduce"});
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.setDefaultTimeout(7500);
  const click=s=>page.click(s);
  const shot=id=>page.screenshot({path:join(dir,"studio-"+id+".png"),fullPage:true});
  const tab=id=>click('nav a[href="#'+id+'"]');
  const fit=()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
  try{
    await page.goto(base+"/larynx/voice.html");
    await shot("entry");
    await click("#discovery a:first-of-type");
    await page.waitForSelector("#wind");
    assert(await page.evaluate(()=>!moving&&cam.view===2&&organ.faceCount<5000&&s.flows[230]>0));
    await shot("airflow");
    await click("#labels");
    const hasTrails=()=>page.evaluate(()=>ink.getImageData(0,0,overlay.width,overlay.height).data.some(x=>x));
    assert(await hasTrails());
    await page.fill("#phase","950");
    assert(!(await hasTrails()));
    await page.fill("#pressure","0");
    assert(await page.isDisabled("#listen"));
    await click("#patterns button:last-child");
    await page.fill("#pressure","12");
    assert(await page.evaluate(()=>s.breath&&s.flows[300]<0&&flowMin<=Math.min(...s.flows)));
    await click("#play");
    await page.waitForFunction(()=>streamTime>0);
    await click("#patterns button:nth-child(2)");
    assert(await page.evaluate(()=>!moving&&s.open===1));
    await page.fill("#closure","85");
    assert(await page.evaluate(()=>s.open<1));
    await page.locator("#model").press("ArrowRight");
    assert(await page.evaluate(()=>cam.view===0&&cam.yaw===10));
    await click("#home");
    await click("#labels");
    await page.selectOption("#view",{index:4});
    assert(await page.evaluate(()=>cam.layer===2));
    await click("#pathway");
    assert(await page.evaluate(()=>lesson===1&&pulse===1&&cam.view===4&&!moving));
    await shot("nerves");
    await click("#pathway");
    assert(await page.evaluate(()=>lesson===2&&cam.view===0&&s.breath));
    await click("#pathway");
    assert(await page.evaluate(()=>!lesson&&cam.view===2&&s.breath&&!moving));

    await tab("pitch");
    await page.waitForSelector("#match");
    await click("#cues button");
    await page.waitForFunction(()=>source&&Math.abs(source.playbackRate.value*s.hz-target)<.1);
    // Stand-in media device. Never request the host's microphone.
    await page.evaluate(()=>{
      Object.defineProperty(navigator.mediaDevices,"getUserMedia",{configurable:true,value:async()=>{
        throw new DOMException("Test","NotAllowedError");
      }});
    });
    await click("#mic");
    await page.waitForFunction(()=>!mic&&$("micStatus").textContent.includes("declined"));
    for(const n of [0,1,2]){
      await page.fill("#slider",String(await page.evaluate(()=>target)));
      await page.waitForFunction(i=>round>i||complete,n);
    }
    await shot("matched");
    await click("#replay");
    await page.evaluate(()=>{
      const out=audio.createMediaStreamDestination(),osc=audio.createOscillator();
      osc.frequency.value=160;osc.connect(out);osc.start();
      window.testStream=out.stream;
      Object.defineProperty(navigator.mediaDevices,"getUserMedia",{configurable:true,value:async()=>out.stream});
    });
    await click("#mic");
    await page.waitForFunction(()=>mic&&Math.abs(hz-160)<1&&!source&&$("level").value>-60);
    await page.waitForFunction(()=>round===1);
    await page.locator("#bands").scrollIntoViewIfNeeded();
    await page.waitForFunction(()=>bands.getImageData(127,0,1,160).data[3]>0);
    assert(await page.evaluate(()=>{
      const colors=bands.getImageData(127,0,1,160).data;
      // The 160 Hz component is near row 153 (25 Hz per row).
      return colors[4*153]>colors[4*55]+50;
    }));
    await shot("pitch");
    await tab("cases");
    await page.waitForFunction(()=>!mic&&testStream.getAudioTracks()[0].readyState==="ended");
    assert(await page.evaluate(()=>!bands.getImageData(0,0,128,160).data.some(x=>x)));
    await tab("pitch");
    await page.evaluate(()=>{
      Object.defineProperty(navigator.mediaDevices,"getUserMedia",{configurable:true,value:()=>new Promise(resolve=>{
        window.late=audio.createMediaStreamDestination().stream;
        window.grant=()=>resolve(late);
      })});
    });
    await click("#mic");
    await page.waitForFunction(()=>!!window.grant);
    await tab("cases");
    await page.waitForSelector("#files");
    await page.evaluate(()=>grant());
    await page.waitForFunction(()=>!mic&&late.getTracks()[0].readyState==="ended");

    const seen=new Set();
    for(let i=0;i<3;i++){
      const id=await page.evaluate(()=>s.id);
      seen.add(id);
      const answer=[5,4,1].indexOf(id);
      assert(answer>=0);
      assert(await page.evaluate(()=>{
        const travel=sides.map(a=>Math.max(...a)-Math.min(...a));
        if(s.id===4)return travel[1]<travel[0];
        if(s.id===1)return s.open===1&&travel[0]===travel[1];
        return s.nodules&&travel[0]===travel[1];
      }));
      await click("#compare button:last-child");
      assert(await page.evaluate(()=>s.id===0&&s.open<1));
      await click("#listen");
      await page.waitForFunction(()=>!!source);
      await click("#compare button:first-child");
      assert(await page.evaluate(n=>!source&&s.id===n,id));
      if(!i){
        await click("#answers button:nth-child("+((answer+1)%3+1)+")");
        assert(await page.isHidden("#nextCase"));
        await click("#clue summary");
      }
      await click("#answers button:nth-child("+(answer+1)+")");
      assert(await page.isVisible("#nextCase"));
      await shot("case-"+id);
      if(i<2)await click("#nextCase");
    }
    assert.equal(seen.size,3);
    assert.equal(await page.evaluate(()=>score),2);
    await click("#nextCase");
    assert(await page.evaluate(()=>!score&&!solved));
    for(const width of [320,375,800,860,1100]){
      await page.setViewportSize({width,height:800});
      for(const name of ["airflow","pitch","cases"]){
        await tab(name);
        await page.waitForFunction(id=>document.body.className===id,name);
        assert(await fit(),name+" overflow "+width);
        if(width===375)await shot(name+"-phone");
      }
    }
    assert.deepEqual(errors,[]);
    console.log("Studio checks passed, including synthetic microphone and permission races");
  }finally{await page.close();}
}
