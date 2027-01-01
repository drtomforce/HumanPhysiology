import assert from "node:assert/strict";
import { stat } from "node:fs/promises";
import { join } from "node:path";

const median = values => [...values].sort((a,b) => a-b)[Math.floor(values.length/2)];
async function open(browser, base, path, width, faults) {
  const page = await browser.newPage({ viewport:{width, height:950}, reducedMotion:"reduce", colorScheme:"light" });
  page.on("pageerror", e => faults.push(e.stack));
  await page.addInitScript(() => localStorage.setItem("hp.guide", JSON.stringify({seen:true,view:"full"})));
  await page.route("https://**/*", route => route.abort());
  await page.goto(base + path + "?hour=10#coronary");
  await page.waitForURL(/organs\/heart\.html/);
  assert.deepEqual(faults, []);
  await page.evaluate(() => {
    OrganPage.hold(true);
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

async function pair(pages, dir, width, lesion, view) {
  const frames = [];
  for (const page of pages) frames.push(await page.evaluate(({lesion,view}) => {
    const m = __cor3d, c = m.node, S = __heart.S;
    const input = document.querySelector("#stenIn");
    input.value = lesion;
    input.dispatchEvent(new Event("input"));
    Array.from(document.querySelectorAll("#corViews button")).find(b => b.textContent === view).click();
    __heart.advance(.2);
    m.step(.2,20);
    m.draw();
    const pixels = c.getContext("2d").getImageData(0,0,c.width,c.height).data;
    if (new Set(new Uint32Array(pixels.buffer)).size < 20) throw Error("Blank heart");
    if (document.documentElement.scrollWidth > innerWidth) throw Error("Horizontal overflow");
    return { bg:OrganPage.color("--surface"), ink:OrganPage.color("--ink"), state:[S.t,S.Vlv,S.occl,S.sten,m.cam.yaw,m.cam.pitch], image:c.toDataURL(), width:c.width, height:c.height };
  },{lesion,view}));
  assert.deepEqual(frames[0].state, frames[1].state);
  assert.equal(frames[0].bg, frames[1].bg);
  const sheet = await pages[0].context().browser().newPage();
  const w = frames[0].width;
  await sheet.setViewportSize({width:2*w+1,height:Math.max(...frames.map(f=>f.height))+32});
  await sheet.setContent('<style>body{margin:0;display:flex;gap:1px;background:#ccd4da;font:600 14px/32px system-ui;color:#203548;text-align:center}div{background:white}img{display:block}</style>' +
    frames.map((f,i)=>`<div style="background:${f.bg};color:${f.ink}">${i?"Lab":"Live"}<img src="${f.image}"></div>`).join(""));
  await sheet.screenshot({path:join(dir,`${width}-${view}-${lesion}.png`)});
  await sheet.close();
  assert.equal(frames[0].width, frames[1].width);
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
          m.step(1/60,1/60);
          m.draw();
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

export async function checkHeart(browser, base, dir, timed) {
  const faults = [];
  assert((await stat(new URL("../heart/model.js",import.meta.url))).size <= 60000);
  const paths = ["/organs/heart.html","/heart/index.html"];
  // Benchmark before readback. Repeated getImageData forces the browser into software rendering.
  if (timed) {
    const pages = [];
    for (const path of paths) pages.push(await open(browser,base,path,1280,faults));
    await benchmark(pages);
    for (const p of pages) await p.close();
  }
  let full;
  for (const width of [1280,390]) {
    const pages = [];
    for (const path of paths) pages.push(await open(browser,base,path,width,faults));
    const lab = pages[1];
    const count = await lab.evaluate(()=>__cor3d.faceCount);
    assert(count>0 && count<=5000);
    console.log("Width",width,"initial faces",count);
    if (width===1280) full=count;
    else assert(count<full && await lab.evaluate(()=>__cor3d.low));
    for (const [lesion,view] of [[0,"Front"],[100,"Left"],[0,"Back"]]) await pair(pages,dir,width,lesion,view);
    for(const page of pages) {
      const light = await page.evaluate(()=>OrganPage.color("--surface"));
      await page.emulateMedia({colorScheme:"dark",reducedMotion:"reduce"});
      await page.waitForFunction(bg=>OrganPage.color("--surface")!==bg,light);
    }
    await pair(pages,dir,width,90,"Right");
    await checkBeat(lab);

    for (const p of pages) await p.close();
  }
  assert.deepEqual(faults, []);
}
async function checkBeat(page){
  await page.evaluate(() => {
    const m=__cor3d, heart=__heart, S=heart.S, O=OrganPage, node=m.node;
    const require=(ok,why)=>{ if(!ok) throw Error(why); };
    const sten=document.querySelector("#stenIn"), where=document.querySelector("#stenWhere");
    const lesion=(site,percent)=>{
      where.value=site;
      where.dispatchEvent(new Event("change"));
      sten.value=percent;
      sten.dispatchEvent(new Event("input"));
    };
    // Exercise the real page controls and the independently expected downstream paths.
    const tree = {lm:["ladProx","lcx"],ladProx:["d1","ladMid"],ladMid:["ladDist"],rcaProx:["rcaDist"]};
    const territory = id => [id,...(tree[id]||[]).flatMap(territory)];
    const advance = (dt=.04) => { heart.advance(dt); m.step(dt,dt); };
    for(const dom of ["right","left","co"]){
      S.dom=dom; m.syncOccl();
      tree.lcx=["om"]; tree.rcaDist=[];
      const pda=dom==="left"?"lcx":"rcaDist", pl=dom==="right"?"rcaDist":"lcx";
      tree[pda].push("pda"); tree[pl].push("pl");
      const arteries=m.vessels.filter(v=>v.kind==="a");
      const branch=id=>arteries.find(v=>v.seg===id);
      require(branch("pl").joint.parent.seg===pl && branch("pda").joint.parent.seg===pda, dom+" dominance");
      require(arteries.filter(v=>!v.joint).map(v=>v.seg).join()==="lm,rcaProx","Unexpected root");
      for(const option of where.options){
        const id=option.value, affected=territory(id);
        for(const percent of [0,80,100]){
          lesion(id,percent);
          require(S.occl===(percent?id:null) && (!percent || S.sten===percent),"Lesion controls");
          const before=arteries.map(v=>v.par.slice());
          advance();
          for(const [i,v] of arteries.entries()){
            const blocked=percent===100 && affected.includes(v.seg);
            require(Number.isFinite(v.flow) && v.flow>=0, "Invalid flow");
            if(blocked) require(v.flow===0 && v.par.every((p,j)=>p===before[i][j]),id+" leaks into "+v.seg);
            else if(!S.el || S.Pa>S.Plv)
              require(v.flow>0 && v.par.some((p,j)=>p!==before[i][j]),"Unexpected stall "+v.seg);
          }
        }
      }
      lesion("ladProx",100);
      // One full turn during a beat, including oblique angles. Compare moving
      // coordinates, not rounded screen positions, even at invisible forks.
      for(let k=0;k<24;k++){
        m.cam.yaw=m.cam.ty=k*15; m.cam.pitch=m.cam.tp=55*Math.sin(k*Math.PI/12);
        advance(.05); m.draw();
        for(const v of arteries) if(v.joint){
          const {parent,index}=v.joint;
          for(let j=0;j<3;j++) require(v.hp[j]===parent.hp[3*index+j],"Detached "+v.seg);
        }
      }
    }

    // Record the samples actually sent to both canvases, including the
    // endpoints. Normalise each trace by its own paper scale and baseline.
    const ecg=document.querySelector("#ecg12");
    const capture=canvas=>{
      const ctx=canvas.getContext("2d"), paths=[], labels=[];
      const {beginPath,lineTo,stroke,fillText}=ctx;
      let path=[];
      ctx.beginPath=function(){ path=[]; beginPath.call(this); };
      ctx.lineTo=function(x,y){ path.push([x,y]); lineTo.call(this,x,y); };
      ctx.stroke=function(...args){ if(path.length>370)paths.push(path); stroke.apply(this,args); };
      ctx.fillText=function(s,...args){if(/^(I{1,3}|aV[LRF]|V[1-6])( |$)/.test(s))labels.push(s);fillText.call(this,s,...args);};
      return {paths,labels,release(){Object.assign(ctx,{beginPath,lineTo,stroke,fillText});}};
    };
    const compare=(dt=0)=>{
      const time=S.t, a=capture(ecg), b=capture(node);
      O.step(dt);
      a.release(); b.release();
      require(Math.abs(S.t-time-dt)<1e-8,"Clock changed unexpectedly");
      require(a.paths.length===12 && b.paths.length===12,"Twelve traces expected");
      require(a.labels.length===12 && a.labels.join()===b.labels.join(),"Lead or ST label mismatch");
      const rowH=ecg.getBoundingClientRect().height/3;
      for(let i=0;i<12;i++){
        const ref=a.paths[i], lab=b.paths[i], row=Math.floor(i/4);
        require(ref.length===lab.length,"Different ECG time grid");
        for(let j=0;j<ref.length;j++){
          const v1=((row+.62)*rowH-ref[j][1])*2.3/rowH;
          const v2=((row+.65)*54-lab[j][1])*3.5/54;
          require(Math.abs(v1-v2)<1e-5,"ECG mismatch at "+a.labels[i]+" sample "+j);
        }
      }
    };
    compare();
    for(const rhythm of ["afib","avb3","lbbb","sinus"]){
      document.querySelector('[data-r="'+rhythm+'"]').click();
      require(S.rhythm===rhythm,"Rhythm control");
      for(let i=0;i<40;i++) advance();
      compare();
    }
    lesion("ladProx",90);
    for(let i=0;i<50;i++) advance();
    compare();
    const button=[...document.querySelectorAll("#corViews button")].find(b=>b.textContent==="12-lead ECG");
    const h=node.height;
    O.select("coronary","lad");
    O.set({speed:.25,paused:true});
    const t=S.t, yaw=m.cam.ty;
    button.click(); require(node.height<h,"Overlay still visible");
    button.click();
    require(node.height===h && m.cam.ty===yaw && S.t===t && O.state().sel.coronary==="lad" &&
      O.state().speed===.25 && O.state().paused,"Layer changed state");
    compare();
    window.__exportDpr=2; node.__fit();
    require(node.height===2*h,"Export scale");
    compare(O.state().speed/30);
    delete window.__exportDpr; node.__fit();
    document.querySelector("[data-alt-reset]").click();
    require(!S.occl && S.dom==="right","Reset did not clear lesion");
    compare();
    let filling=0, squeeze=0, nf=0, ns=0;
    for(let i=0;i<150;i++){
      advance(.02);
      const v=m.vessels.find(v=>v.seg==="ladMid");
      if(S.el<.1){ filling+=v.flow; nf++; }
      if(S.el>.8){ squeeze+=v.flow; ns++; }
    }
    require(nf && ns && filling/nf>squeeze/ns,"Left coronary flow should favour relaxation");
    const initial=m.cam.ty;
    node.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowRight"}));
    require(!m.cam.spin && m.cam.ty===initial+20,"Keyboard rotation");
  });
}
