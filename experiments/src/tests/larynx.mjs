import { checkStudio } from "./studio.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export async function checkLarynx(browser,base,dir,timed=true){
  const files=await Promise.all(["model","simulation","page","signals","quest"].map(name=>readFile(new URL("../larynx/"+name+".js",import.meta.url))));
  assert(files.reduce((n,f)=>n+f.length,0)<60000);
  const page=await browser.newPage({viewport:{width:1250,height:940}});
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.setDefaultTimeout(7500);
  await page.goto(base+"/larynx/voice.html");
  await page.waitForSelector("#parts button");
  const capture=name=>page.screenshot({path:join(dir,"larynx-"+name+".png"),fullPage:true});
  const select=(id,index)=>page.selectOption("#"+id,{index});
  const faces=await page.evaluate(()=>organ.faceCount);
  assert(faces>1000&&faces<5000);
  await capture("quick-start");
  assert(await page.evaluate(()=>organ.project(5,0,0)[0]<organ.project(-5,0,0)[0]),"from above, the left fold is on the viewer's left");
  await page.selectOption("#speed","-1");
  await page.click("#sound");
  await page.waitForFunction(()=>playing&&running&&cycle>1);
  // Step a known interval without depending on the browser frame rate.
  await page.click("#sound");
  assert(await page.evaluate(()=>{
    phaseNow=.45;
    sampling();
    last=1000;
    tick(1250);
    run(false);
    return cycle===Math.floor((state.hz-1)/4)&&Math.abs(phaseNow-.45-cycle/(state.hz-1))<.001;
  }));
  await page.selectOption("#speed","0");
  const held=await page.evaluate(()=>phaseNow);
  await page.click("#sound");
  await page.waitForFunction(()=>cycle>2);
  assert.equal(await page.evaluate(()=>phaseNow),held);
  await page.click("#sound");
  assert(await page.evaluate(()=>!running&&!playing));
  for(const id of [6,8,9,10,11,12]){
    await select("preset",id);
    assert(await page.isDisabled("#animate"));
    assert.match(await page.textContent("#strobe"),/No steady lock/);
  }
  await select("preset",0);
  assert(await page.isEnabled("#animate"));
  await page.click("#reset");
  assert(!await page.isVisible("#strobe"));
  assert.equal(await page.locator("#parts button").count(),3);
  assert(!await page.isVisible("#analysis"));
  await page.fill("#p0","202");
  await page.check("#full");
  assert(await page.isVisible("#analysis"));
  assert.equal(await page.inputValue("#p0"),"202");
  await page.click("#panes button:nth-child(3)");
  await page.fill("#p11","175");
  await page.check("#simple");
  assert(await page.isVisible("#vowels")&&!await page.isVisible("#p11"));
  await page.check("#full");
  assert(await page.isVisible("#p11"));
  assert.equal(await page.inputValue("#p11"),"175");
  await page.click("#reset");
  await capture("superior");
  const stats=await page.evaluate(()=>{
    let peak=0;
    for(const [i,p] of Voice.presets.entries())for(let v=0;v<5;v++){
      const s=Voice.solve(Voice.setup(p,i,v,0)), samples=Voice.synth(s,44100);
      for(const x of samples)peak=Math.max(peak,Math.abs(x));
      if(!samples.some(x=>x!==0))throw Error("unexpected silence");
      if(![6,9,11,13].includes(i)&&!s.on)throw Error("missing oscillation "+i);
      if(i===0&&!(s.open>.5&&s.open<.7))throw Error("modal closure");
      if(i===1&&s.open!==1)throw Error("breathy leak");
      if(i===6&&s.on)throw Error("breathing is unvoiced");
    }
    const zero=Voice.solve(Voice.setup([130,0,...Voice.presets[0].slice(2)],0,0,0));
    if(Voice.synth(zero,44100).some(x=>x!==0))throw Error("pressure zero");
    const a=state.areas;
    // Infer fundamental from the first autocorrelation maximum near the target.
    let lag=0,best=-Infinity;
    for(let n=300;n<380;n++){
      let total=0;
      for(let i=0;i<20000;i++)total+=samples[i]*samples[i+n];
      if(total>best){best=total;lag=n;}
    }
    const test=(index,value,example=0)=>{
      const p=Voice.presets[example].slice();
      p[index]=value;
      return Voice.solve(Voice.setup(p,example,0,0));
    };
    if(test(4,70).hz<=state.hz||test(10,165).hz>=state.hz)throw Error("tension and mass");
    if(test(7,100).open!==1||Math.max(...state.pressures)<=0)throw Error("abduction or contact");
    for(const [id,p] of Voice.presets.entries()){
      const s=Voice.solve(Voice.setup(p,id,0,0));
      for(let j=0;j<=32;j++)for(const h of [0,.5,1]){
        const l=Voice.opening(s,j/32,1,h),r=Voice.opening(s,j/32,-1,h);
        for(let i=0;i<=24;i++){
          const t=i/24,left=Voice.edge(s,t,1,l,r),right=Voice.edge(s,t,-1,r,l);
          if(!(left+right>=-1e-6)||i===0&&(left||right))throw Error("edge contact");
        }
      }
    }
    return {peak,hz:44100/lag,closed:Math.min(...a),open:Math.max(...a),seen:new Set(Array.from({length:4000},(_,i)=>organ.pick(210+i%80*5,Math.floor(i/80)*10))).size};
  });
  assert(stats.peak<1&&stats.peak>.1&&stats.seen>=5);
  assert(stats.closed===0&&stats.open>0&&Math.abs(stats.hz-130)<1);
  console.log("larynx",faces,"faces, audio",stats);
  async function download(suffix,selector="#save"){
    const waiting=page.waitForEvent("download");
    await page.click(selector);
    const file=await waiting;
    assert(file.suggestedFilename().endsWith(suffix));
    const data=await readFile(await file.path());
    await file.delete();
    return data;
  }
  const wav=await download(".wav");
  assert.equal(wav.toString("ascii",0,4),"RIFF");
  assert.equal(wav.readUInt32LE(24),44100);
  assert.equal(wav.length,44+2*88200);
  await page.click("#sound");
  await page.waitForFunction(()=>playing&&ac.state==="running"&&source.node.loop);
  await page.click("#vowels button:nth-child(3)");
  assert(await page.evaluate(()=>vowel===2&&playing));
  await page.click("#sound");
  assert(await page.evaluate(()=>!source&&!playing));
  await page.click("#animate");await page.waitForFunction(()=>phaseNow!==.45);
  await page.fill("#phase","950");
  assert(await page.evaluate(()=>!running&&phaseNow===.95));
  await page.click("#parts button[value='4']");
  assert(await page.isVisible("#info"));await page.keyboard.press("Escape");
  await page.click(".tabs button:nth-child(2)");
  assert.equal((await download("area.csv")).toString().trim().split("\n").length,513);
  await select("view",1);await select("preset",5);await capture("nodules");
  await select("view",2);await select("preset",4);await capture("section");
  await page.click(".tabs button:nth-child(4)");
  await capture("asymmetry");
  const rows=(await download("kymogram.csv")).toString().trim().split("\n");
  assert.equal(rows.length,770);
  assert(rows.slice(1).every(row=>row.split(",").every(x=>Number.isFinite(+x))));
  assert(rows.slice(1,257).some((row,i)=>row.split(",")[1]!==rows[257+i].split(",")[1]));
  for(const [i,name] of [[5,"flow"],[6,"contact"]]){
    await page.click(".tabs button:nth-child("+i+")");
    assert.equal((await download(name+".csv")).toString().trim().split("\n").length,513);
  }
  await select("view",0);await select("layer",1);
  assert(await page.evaluate(()=>organ.faceCount<5000));
  await page.fill("#p4","75");await capture("muscles");
  await select("layer",2);await select("view",4);await capture("nerves");
  await page.click("#panes button:nth-child(3)");await page.fill("#p11","175");
  await page.click("#panes button:nth-child(4)");await page.fill("#p18","12");
  assert(await page.evaluate(()=>state.fm[1]>Voice.vowels[vowel][1]));
  await select("layer",0);
  await select("preset",10);
  const high=await page.evaluate(()=>state.hz);
  await page.fill("#at","0.2");
  assert(await page.evaluate(()=>state.hz)<high);
  await select("preset",0);
  await select("view",3);await capture("anterior");
  await select("view",4);await capture("posterior");
  await select("preset",6);assert(await page.isDisabled("#phase"));
  await page.click("#reset");await page.click("#labels");
  await page.click(".tabs button:nth-child(3)");
  await page.waitForFunction(()=>spectrum&&Math.max(...spectrum)===0);
  const bins=(await download("spectrum.csv")).toString().trim().split("\n");
  assert.equal(bins.length,Math.floor(5000*4096/44100)+2);
  await page.locator("#model").press("ArrowRight");
  assert.equal(await page.evaluate(()=>cam.yaw),10);
  await page.click("#home");await page.click("#expand");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  if(timed){
    const session=await page.context().newCDPSession(page);
    for(const rate of [1,4]){
      await session.send("Emulation.setCPUThrottlingRate",{rate});
      const ms=await page.evaluate(()=>{
        // Playback capped at 30 draws/s. Turn the camera every fifth
        // redraw to exercise both static and changing tissue caches.
        function measure(n){
          const start=performance.now();
          for(let i=0;i<n;i+=2){
            if(i%10===0){organ.interactive();organ.cam.yaw+=2;organ.refresh();}
            organ.draw(i/n);
          }
          return (performance.now()-start)/n;
        }
        measure(40);return measure(160);
      });
      console.log("larynx",rate+"x",ms.toFixed(2),"ms/frame at 30 draws/s");
      assert(ms<=(rate===1?4:12));
    }
    await session.send("Emulation.setCPUThrottlingRate",{rate:1});
  }
  await page.click("#reset");
  await checkQuest(page,capture,download);
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.reload();await page.waitForSelector("#parts button");
  assert(await page.evaluate(n=>!running&&organ.low&&organ.faceCount<n&&document.documentElement.scrollWidth<=innerWidth,faces));
  await capture("phone");
  await page.click("#start");
  await page.click("#parts button[value='4']");
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&!running));
  await capture("quest-phone");
  await page.click("#exit");
  await page.check("#full");
  await page.click("#animate");
  await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
  await page.waitForFunction(()=>!visible);
  const frozen=await page.evaluate(()=>phaseNow);
  await page.waitForTimeout(180);
  assert.equal(await page.evaluate(()=>phaseNow),frozen);
  await page.evaluate(()=>window.scrollTo(0,0));
  await page.waitForFunction(previous=>visible&&phaseNow!==previous&&$("parts").children.length>0,frozen);
  assert.deepEqual(errors,[]);
  await page.close();
  await checkStudio(browser,base,dir);
}

async function checkQuest(page,capture,download){
  const tap=selector=>page.click(selector);
  const check=()=>tap("#advance");
  const success=()=>page.isVisible("#feedback.success");
  // Include a filter-only change. Resetting the lab can reuse the same
  // mechanics buffers, but must preserve the visitor's vowel and controls.
  await tap("#vowels button:nth-child(3)");
  await tap("#panes button:nth-child(4)");
  await tap("#start");
  assert(await page.isDisabled("#advance"));
  const wrong=page.locator("#parts button[value='3']");
  await wrong.focus();
  await page.setViewportSize({width:1220,height:940});
  await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
  assert(await wrong.evaluate(b=>document.activeElement===b));
  await page.keyboard.press("Enter");
  await check();
  await page.setViewportSize({width:1250,height:940});
  assert(!await success());
  await tap("#parts button[value='4']");await check();
  assert(await success());
  await check();
  assert(await page.evaluate(()=>!state.on&&state.pressure===0));
  await check();assert(!await success());
  await page.fill("#p1","5");
  assert(await page.evaluate(()=>state.on&&!state.gesture&&running&&cam.view===2));
  await check();assert(await success());await check();
  assert(await page.evaluate(()=>!running&&cam.view===1));
  await check();assert(!await success());
  await page.fill("#phase","950");await check();
  assert(await success());
  await check();
  assert(await page.isDisabled("#advance"));
  assert(await page.evaluate(()=>cam.view===3));
  await tap("#predict button:last-child");await check();
  assert(!await success());
  const goal=parseInt(await page.innerText("#target"));
  await page.fill("#p4",String(Math.round(60+(goal-150)/.91)));
  await check();assert(await success());
  const matched=await page.evaluate(()=>state.hz);
  await capture("pitch-game");await check();
  const answer=await page.evaluate(()=>Voice.vowels.findIndex(v=>v[0]===parseInt($("pair").textContent)));
  assert([0,2,4].includes(answer));
  await tap('#choices button[value="'+(answer+2)%6+'"]');
  assert(await page.evaluate(()=>!source));
  await check();assert(!await success());
  await tap("#mystery");
  await page.waitForFunction(()=>source&&!source.node.loop);
  assert(await page.evaluate(id=>{
    const ref=Voice.synth({...state,fm:Voice.vowels[id]},rate);
    return source.node.buffer.getChannelData(0).every((s,i)=>s===ref[i]);
  },answer));
  await tap('#choices button[value="'+answer+'"]');
  await check();assert(await success());
  assert(await page.isVisible("#shape canvas"));
  await check();
  assert(await page.isVisible("#finish"));
  assert.equal(await page.evaluate(()=>state.hz),matched);
  assert.equal(await page.evaluate(()=>vowel),answer);
  await tap(".tabs button:nth-child(3)");
  assert.equal((await download(".wav","#clip")).length,44+2*88200);
  await capture("finish");
  await tap("#reset");
  assert.equal(await page.evaluate(()=>state.hz),matched);
  assert.equal(await page.locator("#trail .done").count(),5);
  await tap("#again");
  assert.equal(await page.locator("#trail .done").count(),0);
  await tap("#exit");
  assert(await page.evaluate(()=>vowel===2&&state.fm[0]===270&&!playing&&!source&&!running));
  assert(await page.isVisible("#free #mouth"));
  await tap("#reset");
}
