const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path");
const { chromium }=require("playwright");
const output=fs.mkdtempSync(path.join(require("node:os").tmpdir(),"coronary-pci-"));
console.log("Screenshots",output);
const file=path.resolve(__dirname,"../coronary-pci.html");
(async()=>{
  const browser=await chromium.launch(fs.existsSync("/usr/bin/chromium")?{executablePath:"/usr/bin/chromium"}:{});
  const errors=[];
  try {
    for(const width of [1360,390,320]){
      const page=await browser.newPage({viewport:{width,height:width>800?1070:844},reducedMotion:"reduce",hasTouch:width<800});
      page.on("pageerror",e=>errors.push(e.message));
      await page.route("**/*",route=>{
        if(route.request().url().endsWith("coronary-pci.html"))return route.fulfill({body:fs.readFileSync(file),contentType:"text/html"});
        errors.push(route.request().url());return route.abort();
      });
      await page.goto("http://localhost/coronary-pci.html");
      await page.waitForFunction(()=>window.__corLab);
      assert.deepEqual(errors,[]);
      for(let stage=0;stage<4;stage++){
        assert(await page.evaluate(stage=>{
          const {state,caseState}=__corLab;
          return state.paused && caseState.stage===stage && !__heart.transmural()
            && document.documentElement.scrollWidth<=innerWidth
            && document.getElementById("cut").getContext("2d").getImageData(480,180,1,1).data[3]>0;
        },stage),"Layout or motion at "+width+" stage "+stage);
        if(width===1360){
          await page.mouse.move(1,1);
          await page.screenshot({path:path.resolve(output,"pci-"+stage+".png"),fullPage:true});
        }
        if(width===390 && stage===3)await page.screenshot({path:path.resolve(output,"pci-phone.png"),fullPage:true});
        if(stage!==3)await page.click("#next");
      }
      await page.click("#locate");
      await page.waitForFunction(()=>__cor3d.cam.detail&&!__cor3d.dirty);
      if(width===1360)await page.screenshot({path:path.resolve(output,"pci-close-up.png"),fullPage:true});
      await page.evaluate(()=>{
        const m=__cor3d,S=__heart.S,v=m.vessels.find(v=>v.id===S.occl);
        const {lo,hi}=S.site,s=(lo+hi)/2;
        let k=0;
        while(v.distance[k+1]<s)k++;
        const f=(s-v.distance[k])/(v.distance[k+1]-v.distance[k]);
        for(const volume of [55,126])for(let yaw=0;yaw<360;yaw+=45){
          S.Vlv=volume;m.cam.yaw=yaw;m.cam.pitch=yaw%90?-25:25;m.draw();
          for(let j=0;j<3;j++){
            const mid=v.cp[3*k+j]*(1-f)+v.cp[3*k+3+j]*f;
            if(Math.abs(mid)>1e-5)throw Error("Stent centre drift");
          }
        }
      });
      await page.click("#locate");
      if(width!==320) {
        const cases=await page.evaluate(()=>{
          const $=id=>document.getElementById(id);
          const change=(id,v)=>{const el=$(id);el.value=v;el.dispatchEvent(new Event("change"));};
          const H=__heart,S=H.S,m=__cor3d,assert=(ok,message)=>{if(!ok)throw Error(message);};
          let count=0;
          for(const dom of ["right","left","co"]){
            change("dom",dom);
            for(const opt of $("stenWhere").options){
              change("stenWhere",opt.value);
              change("stenIn","90%");
              assert(S.occl===opt.value && S.pci===0 && S.sten===90 && !__corLab.stHistory.length,"New target");
              const initial=H.supply().ratio;
              const time=S.t;
              $("next").click();assert(S.pci===1 && S.sten===90,"Delivery");
              $("next").click();assert(S.pci===2 && !H.transmural() && $("animate").disabled,"Inflation");
              S.el=0;S.Pa=95;m.step(0);m.draw();
              const target=m.vessels.find(v=>v.id===opt.value);
              const move=(pos,span)=>{
                $("extent").value=span;
                $("position").value=pos;
                $("position").dispatchEvent(new Event("input"));
                assert(S.position===pos && S.extent===span,"Placement");
                assert(S.site.lo>0&&S.site.hi<target.length,"Extent");
              };
              for(const [pos,span] of [[7,12],[50,50],[74,30],[93,12]]){
                move(pos,span);
                assert(target.inlet>0&&target.flow===0,"Inlet and outlet");
                for(const v of m.vessels){
                  let first=v;
                  while(first.parent && first.parent!==target)first=first.parent;
                  let expected="other";
                  if(v===target)expected="target";
                  else if(first.parent===target){
                    const d=target.distance[first.index]*100/target.length;
                    expected=d<pos-span/2?"upstream":d>pos+span/2?"downstream":"covered";
                  }
                  assert(v.zone===expected,"Origin "+v.id);
                  assert((v.flow===0)===["covered","downstream","target"].includes(expected),"Temporary arrest "+S.occl+" to "+v.id);
                }
                if(opt.value==="ladProx"){
                  const d1=m.vessels.find(v=>v.id==="d1");
                  assert(d1.zone===(pos===93?"upstream":pos===74?"covered":"downstream"),"D1 case");
                  assert(H.affected().has("d1")===(pos!==93),"D1 electrical territory");
                  assert(m.vessels.find(v=>v.id==="d1a").zone===d1.zone,"D1 subdivision");
                }
              }
              move(74,30);
              $("next").click();
              assert(S.pci===3 && S.sten===10 && !S.withdrawing && m.vessels.every(v=>v.flow>0),"Reopening");
              assert(H.supply().ratio>initial && !H.transmural() && S.t===time,"Capacity and clock");
              for(const residual of ["30%","20%","10%"]){
                change("result",residual);
                assert(S.sten===parseInt(residual) && $("area").textContent.endsWith(Math.round((1-S.sten/100)**2*100)+"%"),"Area");
              }
              $("restart").click();
              assert(S.sten===90 && S.pci===0 && S.occl===opt.value,"Restart");
              count++;
            }
          }
          return count;
        });
        console.log(width,cases,"artery and dominance combinations passed");
      }
      await page.click("#reset");
      await page.waitForFunction(()=>window.__heart?.S.occl==="ladProx" && __heart.S.dom==="right" && __heart.S.pci===0);
      if(width===1360){
        await page.emulateMedia({reducedMotion:"no-preference"});
        await page.click("#animate");await page.waitForFunction(()=>__heart.S.t>3.1);
        await page.click("#next");await page.waitForFunction(()=>__corLab.caseState.progress===1);
        await page.click("#next");const held=await page.evaluate(()=>__heart.S.t);
        await page.waitForTimeout(900);
        assert.equal(await page.evaluate(()=>__heart.S.t),held);
        await page.click("#next");
        await page.waitForFunction(()=>__heart.S.t>3.3&&!__heart.S.withdrawing);
        await page.waitForTimeout(600);
        assert(await page.evaluate(()=>{
          const a=__corLab.stHistory;
          return a[0].values.V4 < a.at(-1).values.V4 && Object.keys(a.at(-1).values).length===12;
        }),"Rolling ECG should retain preceding ischaemic samples");
        await page.click("#animate");
        const t=await page.evaluate(()=>__heart.S.t);
        await page.click("#locate");
        await page.click("#ecgToggle");await page.click("#ecgToggle");
        assert.equal(await page.evaluate(()=>__heart.S.t),t);
      }
      assert.deepEqual(errors,[]);
      await page.close();
    }
    console.log("PCI prototype passed");
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1;});
