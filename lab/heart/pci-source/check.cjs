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
      await page.click("#reveal");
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
        if(width<800 && stage===3){
          // The viewer is suspended while a phone user operates controls
          // below it. Verify the resumed drawing before taking the full page.
          await page.evaluate(()=>window.scrollTo(0,0));
          await page.waitForFunction(()=>{
            const m=__cor3d,c=m.node;
            if(m.dirty||c.getBoundingClientRect().top<0)return false;
            const rgba=c.getContext("2d").getImageData(0,0,c.width,c.height).data;
            let n=0;
            for(let i=3;i<rgba.length;i+=4)if(rgba[i])n++;
            return n>1000;
          });
          if(width===390)await page.screenshot({path:path.resolve(output,"pci-phone.png"),fullPage:true});
        }
        if(stage===1){
          assert(await page.isDisabled("#next"));
          assert(await page.isDisabled("#steps button:nth-child(3)"));
          assert(await page.isDisabled("#steps button:nth-child(4)"));
          for(let j=0;j<12;j++)await page.keyboard.press("ArrowUp");
          assert(await page.isEnabled("#next"));
          await page.keyboard.press("ArrowDown");
          assert(await page.isDisabled("#next"));
          await page.click("#pushStent");
          assert.equal(await page.inputValue("#position"),"74");
        }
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
              assert(S.occl===opt.value && S.pci===0 && S.sten===90 && __corLab.stHistory.length===1,"New target");
              const initial=H.supply().ratio;
              const time=S.t;
              $("next").click();assert(S.pci===1 && S.sten===90,"Delivery");
              for(let i=0;i<15&&S.shift;i++)$(S.shift<0?"pushStent":"pullStent").click();
              $("next").click();assert(S.pci===2 && !H.transmural() && !$("animate").disabled && S.balloon===1,"Inflation");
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
                const sd=H.supply();
                assert(sd.forward===0 && sd.ffr===0 && sd.collateral>0 && sd.collateral===sd.supply,"Separate collateral pathway");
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
              assert(S.pci===3 && S.sten===10 && S.balloon===0 && !S.withdrawing && m.vessels.every(v=>v.flow>0),"Reopening");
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
      await page.click("#reveal");
      if(width===1360){
        await page.emulateMedia({reducedMotion:"no-preference"});
        await page.selectOption("#duration","4");
        await page.click("#animate");
        await page.waitForFunction(()=>__heart.S.t>3.1);
        await page.click("#next");await page.waitForFunction(()=>__corLab.caseState.progress===1);
        for(let i=0;i<12;i++)await page.keyboard.press("ArrowUp");
        await page.click("#next");
        await page.waitForFunction(()=>__heart.S.balloon===1);
        await page.click("#animate");
        const held=await page.evaluate(()=>[__heart.S.t,__heart.S.balloon,__corLab.trend.length]);
        await page.waitForTimeout(300);
        assert.deepEqual(await page.evaluate(()=>[__heart.S.t,__heart.S.balloon,__corLab.trend.length]),held);
        await page.selectOption("#speed",".25");
        await page.click("#animate");
        await page.waitForTimeout(520);
        await page.click("#animate");
        const delta=await page.evaluate(()=>__heart.S.t)-held[0];
        assert(delta>0&&delta<.4,"Playback speed should slow the procedure");
        await page.selectOption("#speed","1");
        await page.click("#animate");
        await page.waitForFunction(()=>__heart.S.pci===3&&!__heart.S.withdrawing);
        await page.click("#trendPlay");
        assert.equal(await page.textContent("#trendPlay"),"Play");
        await page.selectOption("#leadPick","II");
        await page.selectOption("#leadPick","V5");
        const t=await page.evaluate(()=>__heart.S.t);
        await page.click("#locate");
        await page.click("#ecgToggle");await page.click("#ecgToggle");
        assert.equal(await page.evaluate(()=>__heart.S.t),t);
        await page.evaluate(()=>{
          const a=__corLab.stHistory;
          if(!(a[0].values.V5 < a.at(-1).values.V5 && Object.keys(a.at(-1).values).length===12))
            throw Error("Retention of ECG history through reperfusion");
        });
        await page.screenshot({path:path.resolve(output,"reperfusion.png"),fullPage:true});
        await page.evaluate(()=>{
          const app=__corLab,H=__heart,S=H.S;
          app.hold(true);
          const check=(ok,name)=>{if(!ok)throw Error(name);};
          const el=id=>document.getElementById(id);
          const choose=(id,value)=>{el(id).value=value;el(id).dispatchEvent(new Event("change"));};
          const run=dt=>{app.advanceCase(dt);__cor3d.step(dt);};
          function inflate(){
            el("next").click();
            for(let i=0;i<15&&S.shift;i++)el(S.shift<0?"pushStent":"pullStent").click();
            document.querySelectorAll("#steps button")[2].click();
          }
          const st=()=>Math.abs(H.stFor("V5"));
          for(const duration of [4,8,12]){
            el("restart").click();
            choose("duration",String(duration));
            el("animate").click();
            run(1);const t=S.t,initial=H.supply().ffr;
            inflate();
            run(.35);
            check(S.balloon>0 && S.balloon<1 && H.supply().ffr<initial,"Pressure drop on inflation");
            run(.35);
            const early=st(),beat=H.beat.n;
            run(duration-.02);
            const peak=st();
            check(S.pci===2 && S.balloon===1 && S.sten===80 && !H.transmural(),"Transient interruption");
            check(H.beat.n>beat && peak>early && H.supply().forward===0 && H.supply().collateral>0,"Reversible ischaemia");
            run(.04);
            check(S.pci===3 && S.balloon<1 && S.withdrawing,"Auto-deflation");
            run(.8);
            check(!S.withdrawing && S.balloon===0 && H.supply().forwardRatio===1 && H.supply().ffr>initial,"Reperfusion");
            check(st()>0 && st()<peak,"ST recovery lags reopening");
            run(10);
            check(st()<.01 && Math.abs(S.t-t-(duration+11.52))<1e-6,"Recovery and elapsed time");
            el("animate").click();
          }
          el("restart").click();
          check(app.trend.length===1 && S.balloon===0 && S.pci===0,"Clear prior traces");
          el("animate").click();
          inflate();run(1.2);
          el("next").click();run(.8);
          check(S.pci===3 && S.balloon===0,"Early deflation");
          run(25);
          check(app.trend.length<=350 && app.stHistory.length<90,"Bounded history");
          for(const row of app.trend){
            check(row.forward>=0 && row.forward<=1 && row.pressure>=0 && row.pressure<=1,"Normalised signals");
            check(Object.values(row.values).every(Number.isFinite),"Finite ECG shifts");
          }
          // Compare a no-balloon baseline to temporary occlusion across each target.
          for(const opt of el("stenWhere").options){
            choose("stenWhere",opt.value);
            choose("stenIn","60%");
            const baseline=H.supply().ffr;
            inflate();run(1);
            check(S.balloon===1 && H.supply().forward===0 && H.supply().collateral>0 && !H.transmural(),"Arrest "+opt.value);
            el("next").click();run(.8);
            check(H.supply().ffr>=baseline && H.supply().forward>0 && S.balloon===0,"Opening "+opt.value);
          }
          console.log("Timed response checks passed");
        });
      }
      assert.deepEqual(errors,[]);
      await page.close();
    }
    console.log("PCI prototype passed");
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1;});
