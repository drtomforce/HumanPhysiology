import assert from "node:assert/strict";
import { stat } from "node:fs/promises";
import { join } from "node:path";

const median = values => [...values].sort((a,b) => a-b)[Math.floor(values.length/2)];
async function open(browser, base, path, width, faults) {
  const page = await browser.newPage({ viewport:{width, height:950}, reducedMotion:"reduce", colorScheme:"light" });
  page.on("pageerror", e => faults.push(e.stack));
  await page.addInitScript(() => localStorage.setItem("hp.guide", JSON.stringify({seen:true,view:"full"})));
  await page.route("https://**/*", route => route.abort());
  await page.goto(base + path + "?hour=10.5#coronary");

  assert.deepEqual(faults, []);
  await page.evaluate(() => {
    (window.__corLab||window.OrganPage).hold(true);
    const m = window.__cor3d;
    if (m.cam.spin || m.node.id !== "corCanvas" ||
        !["step","draw","syncOccl","focusPart","toggleVeins"].every(k => typeof m[k] === "function"))
      throw Error("Cor3D contract");
    m.node.__fit();
    m.step(0,0);
    m.draw();
  });
  return page;
}

async function benchmark(pages) {
  const sessions = await Promise.all(pages.map(p => p.context().newCDPSession(p)));
  for (const rate of [1,4]) {
    const times = [[],[]];
    for (let round=-1;round<5;round++) for (const i of round%2 ? [1,0] : [0,1]) {
      await sessions[i].send("Emulation.setCPUThrottlingRate", {rate});
      const ms = await pages[i].evaluate(() => {
        const m = __cor3d;
        let elapsed = 0;
        for (let n=0;n<32;n++) {
          __heart.advance(1/60);
          const start = performance.now();
          if(window.__corLab) m.frame(1/60,1/60);
          else { m.step(1/60,1/60); m.draw(); }
          elapsed += performance.now()-start;
        }
        return elapsed/32;
      });
      await sessions[i].send("Emulation.setCPUThrottlingRate", {rate:1});
      if (round>=0) times[i].push(ms);
    }
    console.log("Warm runs (ms per tick)",times.map(t=>t.map(x=>+x.toFixed(2))));
    const faces = await Promise.all(pages.map(p=>p.evaluate(()=>__cor3d.faceCount)));
    console.log(rate+"× median ms/frame (live, lab)", times.map(t=>median(t).toFixed(2)), "faces",faces);
    assert(times.flat().every(ms=>ms>0 && isFinite(ms)));
    if (rate===1) assert(await pages[1].evaluate(()=>!__cor3d.low), "Desktop must use full mesh");
    assert(median(times[1]) <= (rate===1?4:12), rate+"× frame budget");
  }
}

const paths=["/organs/heart.html","/heart/index.html"];
async function pair(pages,dir,width,view,sten){
  const states=[];
  for(const [i,page] of pages.entries()){
    states.push(await page.evaluate(async ({view,sten})=>{
      const m=__cor3d,H=__heart,S=H.S;
      const input=document.querySelector("#stenIn");
      input.value=sten;
      input.dispatchEvent(new Event("input"));
      if(window.__corLab) {
        const el=document.querySelector("#view");
        el.value=view; el.dispatchEvent(new Event("change"));
      }else {
        [...document.querySelectorAll("#corViews button")].find(b=>b.textContent.toLowerCase()===view).click();
      }
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      H.advance(.2);m.step(.2,20);m.draw();
      window.__corLab?.drawECG();
      const c=m.node, data=c.getContext("2d").getImageData(0,0,c.width,c.height).data;
      if(new Set(new Uint32Array(data.buffer)).size<20) throw Error("Blank arteries");
      if(document.documentElement.scrollWidth>innerWidth) throw Error("Horizontal overflow");
      return [S.t,S.Vlv,S.occl,S.sten];
    },{view,sten}));
    await page.locator(i?"#viewer":"#corCanvas").screenshot({path:join(dir,width+"-"+view+"-"+sten+(i?"":"-live")+".png")});
    if(i&&view==="front") await page.screenshot({path:join(dir,width+"-simulator.png"),fullPage:true});
  }
  assert.deepEqual(states[0],states[1]);
}

// Compare every point actually painted by the standalone ECG to the live
// heart's electrical signal. Both hearts receive identical steps and inputs.
async function signals(pages) {
  const traces=[];
  for(const page of pages) traces.push(await page.evaluate(()=>{
    const H=__heart,S=H.S, out=[];
    const grid=["I","aVR","V1","V4","II","aVL","V2","V5","III","aVF","V3","V6"];
    for(const rhythm of ["sinus","afib","avb3","lbbb","sinus"]){
      S.rhythm=rhythm;H.reset();
      if(rhythm==="lbbb"){S.occl="ladProx";S.sten=100;}
      for(let j=0;j<40;j++) H.advance(.04);
      if(window.__corLab){
        const c=document.getElementById("ecg12"),ctx=c.getContext("2d"),lines=[],labels=[];
        const {beginPath,lineTo,stroke,fillText}=ctx;
        let path;
        ctx.beginPath=function(){ path=[]; beginPath.call(this); };
        ctx.lineTo=function(x,y){ path.push(y); lineTo.call(this,x,y); };
        ctx.stroke=function(){ if(path.length>370)lines.push(path); stroke.call(this); };
        ctx.fillText=function(s,...args){labels.push(s.split(" ")[0]);fillText.call(this,s,...args);};
        __corLab.drawECG();
        Object.assign(ctx,{beginPath,lineTo,stroke,fillText});
        if(lines.length!==12||labels.join()!==grid.join()) throw Error("12-lead layout");
        const rh=c.getBoundingClientRect().height/3;
        for(const [i,ys] of lines.entries()) for(const y of ys)
          out.push(((Math.floor(i/4)+.64)*rh-y)*3.5/rh);
      }else for(const lead of grid){
        const st=H.stFor(lead),sample=t=>out.push(H.ecg(lead,t,st));
        sample(S.t-1.5);
        for(let i=Math.ceil((S.t-1.5)/.004+.01);i<=Math.floor(S.t/.004-.01);i++)sample(i*.004);
        sample(S.t);
      }
    }
    return out;
  }));
  assert.equal(traces[0].length,traces[1].length);
  assert(traces[0].every((v,i)=>Math.abs(v-traces[1][i])<1e-5),"ECG divergence");
  console.log(traces[0].length,"ECG samples matched");
}

async function anatomy(page){
  await page.evaluate(()=>{
    const m=__cor3d,H=__heart,S=H.S,$=id=>document.getElementById(id);
    const check=(v,msg)=>{if(!v)throw Error(msg);};
    const choose=(id,value)=>{const el=$(id);el.value=value;el.dispatchEvent(new Event("change"));};
    const vessel=id=>m.vessels.find(v=>v.id===id);
    const source=(id,parent)=>check(vessel(id).parent.id===parent,id+" origin "+parent);
    check(!window.OrganPage && !document.querySelector("iframe") && document.querySelectorAll("canvas").length===2,"Standalone");
    check(__corLab.state.paused&&!m.cam.spin,"Reduce motion");
    $("stenIn").value=0;$("stenIn").dispatchEvent(new Event("input"));
    let filling=0,squeeze=0,nf=0,ns=0;
    for(let i=0;i<150;i++){
      H.advance(.02);m.step(.02);
      const v=vessel("ladMid");
      if(S.el<.1){filling+=v.flow; nf++;}
      if(S.el>.8){squeeze+=v.flow; ns++;}
    }
    check(nf && ns && filling/nf>squeeze/ns,"Left coronary flow should favour relaxation");
    for(const dom of ["right","left","co"]){
      choose("dom",dom);
      for(const ramus of [false,true]) for(const sa of [false,true]){
        for(const [id,on] of [["ramus",ramus],["sa",sa]]) if($(id).checked!==on) $(id).click();
        check(m.vessels.length===54+Number(ramus),"Branches");
        check(m.vessels.filter(v=>!v.parent).map(v=>v.id).join()==="lm,rcaProx","Two ostia");
        source("sa",sa?"lcx":"rcaProx");
        source("av",dom==="right"?"pl":dom==="left"?"lcx":"rcaDist");
        source("pl",dom==="right"?"rcaDist":"lcx");
        source("pda",dom==="left"?"lcx":"rcaDist");
        if(ramus) source("ri","lm");
        for(const id of ["om","om2","om3"])source(id,"lcx");
        for(const [i,id] of ["d1","d2","d3"].entries())source(id,["ladProx","ladMid","ladDist"][i]);
        for(let i=1;i<=5;i++)source("ps"+i,"pda");
        for(let i=1;i<=7;i++)check(vessel("s"+i).parent.id.startsWith("lad"),"Anterior septal");
        for(const volume of [55,126]){
          S.Vlv=volume;
          for(let yaw=0;yaw<360;yaw+=45){
            m.cam.yaw=yaw;m.cam.pitch=yaw%90?28:-28;m.step(0);m.draw();
            for(const v of m.vessels){
              check(v.sp.every(Number.isFinite)&&v.radius.every((r,i,a)=>r>0&&(!i||r<=a[i-1])),"Taper "+v.id);
              if(v.parent)for(let k=0;k<3;k++) check(v.hp[k]===v.parent.hp[3*v.index+k],"Detached "+v.id);
              if(/^p?s\d/.test(v.id)){
                const d=i=>Math.hypot(v.hp[i]-.21*(-v.rest[i+1]/1.82)**2,v.hp[i+2]-.12*(-v.rest[i+1]/1.82)**2);
                for(let j=3;j<v.hp.length;j+=3)check(d(j)<d(0),"Perforator outside "+v.id);
              }
            }
          }
        }
        check($("branch").options.length===m.vessels.length+1,"Branch menu");
        for(const v of m.vessels){
          choose("branch",v.id);
          check(m.selected===v.id&&!$("info").textContent.includes("undefined"),"Select "+v.id);
        }
        choose("branch","");
        for(const site of $("stenWhere").options)for(const pct of [0,80,100]){
          $("stenWhere").value=site.value;$("stenIn").value=pct;$("stenIn").dispatchEvent(new Event("input"));
          S.Pa=95;S.el=0;m.step(.01);
          for(const v of m.vessels){
            let hit=false;
            for(let child=v;child;child=child.parent)if(child.id===site.value)hit=true;
            check((v.flow===0)===(pct===100&&hit),"Flow "+site.value+" to "+v.id);
          }
          if(pct===100){
            check((H.effects().sa<1)===(vessel("sa").flow===0),"SA source");
            check((H.effects().pr>0)===(vessel("av").flow===0),"AV source");
          }
        }
      }
    }
  });
}
async function controls(page){
  await page.evaluate(()=>__corLab.hold(false));
  await page.selectOption("#layer","left");
  await page.waitForFunction(()=>__cor3d.vessels.every(v=>v.visible===(v.side==="left")));
  await page.selectOption("#branch","am");
  assert.equal(await page.inputValue("#layer"),"all");
  await page.click("#ecgToggle");
  assert(!await page.locator("#ecg12").isVisible());
  await page.click("#ecgToggle");
  assert(await page.locator("#ecg12").isVisible());
  await page.click("#expand");
  await page.keyboard.press("Escape");
  assert(!await page.locator("#viewer.big").count());
  await page.locator("#corCanvas").press("Home");
  await page.locator("#corCanvas").press("ArrowRight");
  await page.locator("#corCanvas").press("+");
  assert(await page.evaluate(()=>__cor3d.cam.zoom>1 && __cor3d.cam.yaw===3));
  await page.selectOption("#speed",".25");
  await page.selectOption("#activity","exercise");
  await page.selectOption("#rhythm","rbbb");
  const t=await page.evaluate(()=>__heart.S.t);
  await page.click("#animate");
  await page.waitForFunction(t=>__heart.S.t>t+.03,t);
  await page.click("#animate");
  assert(await page.evaluate(()=>__corLab.state.paused && __heart.S.rhythm==="rbbb" &&
    __corLab.state.speed===.25 && __corLab.state.phase==="exercise"));
  const [img]=await Promise.all([page.waitForEvent("download"),page.click("#save")]);
  assert.equal(await img.failure(),null);
  await page.click("#reset");
  await page.waitForFunction(()=>window.__heart?.S.dom==="right"&&!__heart.S.occl);
}

export async function checkHeart(browser,base,dir,timed){
  const faults=[];
  const files=["model.js","page.js","simulation.js"];
  let size=0;
  for(const name of files)size+=(await stat(new URL("../heart/"+name,import.meta.url))).size;
  assert(size<=60000,"Standalone script size "+size);
  for(const width of [1280,390]){
    const openPair=async()=>Promise.all(paths.map(path=>open(browser,base,path,width,faults)));
    if(timed && width===1280){
      const perf=await openPair();
      await benchmark(perf);
      for(const p of perf)await p.close();
    }
    const pages=await openPair(), lab=pages[1];
    const count=await lab.evaluate(()=>__cor3d.faceCount);
    console.log("Width",width,"tapered spans",count);
    assert(count>0&&count<=5000);
    assert.equal(await lab.evaluate(()=>__cor3d.low),width<490);
    for(const [view,sten] of [["front",0],["left",100],["back",0],["right",90]])
      await pair(pages,dir,width,view,sten);
    await signals(pages);
    await pages[0].close();
    for(const view of ["above","below"]){
      await lab.evaluate(view=>{ __cor3d.view(view);__cor3d.draw(); },view);
      await lab.locator("#viewer").screenshot({path:join(dir,width+"-"+view+".png")});
    }
    await anatomy(lab);
    await controls(lab);
    await lab.goto(base+"/heart/organs/heart.html?view=back&dom=left&ramus=1&sa=lcx#coronary");
    await lab.waitForURL(/index\.html/);
    await lab.waitForFunction(()=>window.__cor3d?.vessels.length===55 && __heart.S.dom==="left" && __heart.S.saSource==="lcx");
    await lab.locator("#viewer").screenshot({path:join(dir,width+"-left-dominant.png")});
    await lab.close();
  }
  assert.deepEqual(faults,[]);
}
