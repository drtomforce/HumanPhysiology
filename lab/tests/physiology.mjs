import assert from "node:assert/strict";
import {join} from "node:path";

// Exercise the actual inputs, including the trip from organ to close-up.
export async function checkPhysiology(browser,base,dir,name){
  if(!["brain","kidneys","eyes","ears","lungs","pancreas","liver","spleen"].includes(name)) return;
  const page=await browser.newPage({viewport:{width:1250,height:1000},reducedMotion:"reduce"});
  const errors=[];
  page.on("pageerror",e=>errors.push(e.stack));
  page.setDefaultTimeout(5000);
  const open=()=>page.goto(base+"/"+name+"/index.html");
  await open();
  const screenshot=async suffix=>{
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
    await page.waitForFunction(()=>{const c=document.querySelector("canvas");return c.getContext("2d").getImageData(0,0,c.width,c.height).data.some(x=>x)});
    await page.screenshot({path:join(dir,name+"-physiology-"+suffix+".png"),fullPage:true});
  };
  const set=(id,v)=>page.locator("#"+id).fill(String(v));
  const select=(id,v)=>page.selectOption("#"+id,v);
  const check=id=>page.check("#"+id);
  await check("compare");
  await check("slow");
  assert(await page.evaluate(()=>experiment.speed===.25 && document.querySelector(".metrics").innerText.includes("Healthy")));
  if(name==="spleen"){
    assert(await page.evaluate(()=>Math.round(Sim.F.life)===120 && Sim.F.plt===250));
    await set("len",20);
    assert(await page.evaluate(()=>Sim.F.pool>70 && Sim.F.plt<125 && V.scale>1));
    await screenshot("enlarged");
    await set("hs",8);
    assert(await page.evaluate(()=>Sim.F.life<100));
    await page.click('[data-view="section"]');
    await page.click("#link");
    await page.waitForURL("**/closeup.html?*");
    assert(await page.evaluate(()=>P.len===20 && P.hs===8 && experiment.compare && experiment.speed===.25 &&
      sDyn.cells.some(c=>c.kind==="sph") && sDyn.cells.some(c=>{const y=c.y;organ.advance(.05);return y!==c.y})));
    await screenshot("slits");
    await page.click("#link");
    await page.waitForURL("**/index.html?*");
    assert(await page.evaluate(()=>V.mode==="section" && P.hs===8));
    await check("splx");
    assert(await page.evaluate(()=>Sim.F.passes===0 && Sim.F.pool===0 && !aDyn.riders.length &&
      !organ.meshes.some(m=>m.part==="capsule")));
    await screenshot("removed");
    await page.click("#link");
    await page.waitForURL("**/closeup.html?*");
    assert(await page.evaluate(()=>sDyn.removed && !sDyn.cells.length));
    await open();
  }else if(name==="liver"){
    const state=()=>page.evaluate(()=>[P.fib,P.fat,P.hep,P.stone,Sim.port.total,Sim.B.total,experiment.speed,experiment.compare]);
    assert(await page.evaluate(()=>Sim.port.hvpg===3 && Sim.port.shunt===0 && Sim.B.toGut===1));
    await page.selectOption("nav select","meal");
    assert(await page.evaluate(()=>Sim.port.Ql>1.1));
    await page.selectOption("nav select","rest");
    await set("fib",4);
    await check("seg");
    assert(await page.evaluate(()=>Sim.port.hvpg>=12 && lDyn.col.rate>0 &&
      Math.abs(Sim.port.Qp*(1-Sim.port.shunt)+Sim.port.Qa-Sim.port.total)<1e-8 &&
      organ.meshes.some(m=>m.part==="ascites") && lFig.querySelectorAll(".l-num").length===8));
    await screenshot("shunt");
    const bili=await page.evaluate(()=>Sim.B.cb);
    await check("stone");
    assert(await page.evaluate(v=>Sim.B.cb>v && Sim.B.toGut<.06 && lDyn.bd.every(f=>f.stop===.78),bili));
    await screenshot("obstruction");
    const before=await state();
    await page.click("#link");
    await page.waitForURL(u=>u.pathname.endsWith("/closeup.html"));
    assert.deepEqual(await state(),before);
    assert(await page.evaluate(()=>{
      const r=([x,y])=>Math.hypot(x-LX,y-LY);
      return bDyn.blood.every(f=>r(f.pts[0])>r(f.pts[1])) &&
        bDyn.bile.every(f=>r(f.pts[0])<r(f.pts[1])) &&
        organ.faceCount<=5000 && organ.meshes.every(m=>m.hp.every(Number.isFinite));
    }));
    await screenshot("lobule");
    await page.click("#link");
    await page.waitForURL(u=>u.pathname.endsWith("/index.html"));
    assert.deepEqual(await state(),before);
    assert(await page.isChecked("#seg"));
  }else if(name==="pancreas"){
    await set("tt",60);
    const start=await page.evaluate(()=>Sim.G.G[V.tt]);
    await set("beta",0);
    assert(await page.evaluate(v=>Sim.G.G[V.tt]>v && Sim.G.S[V.tt]===0,start));
    await set("bolus",5);
    assert(await page.evaluate(()=>Sim.G.G[V.tt]<glucose({...P,bolus:0}).G[V.tt]));
    await set("beta",100);
    await set("cftr",0);
    assert(await page.evaluate(()=>Sim.J.F[mi(V.tm)]<Sim.HJ.F[mi(V.tm)] &&
      organ.meshes.every(m=>m.hp.every(Number.isFinite)) &&
      organ.meshes.some(m=>m.part==="mucusPlug") && $("#pancFig [data-part=mucusPlug]")));
    const fat=await page.evaluate(()=>Sim.J.fatPct);
    await check("pert");
    assert(await page.evaluate(v=>Sim.J.fatPct>v,fat));
    await screenshot("ducts");
    await set("cftr",100);
    await check("panc");
    assert(await page.evaluate(()=>Sim.E.beta===70 && Sim.J.lipase>Sim.HJ.lipase));
    await screenshot("inflamed");
    await select("clock","test");
    const time=await page.evaluate(()=>[V.tt,V.tm]);
    await page.click("#play");
    await page.waitForFunction(t=>V.tt>=t+1,time[0]);
    await page.click("#play");
    assert(await page.evaluate(t=>V.tm===t && +tt.value===Math.round(V.tt),time[1]));
  }else if(name==="lungs"){
    const normal=await page.evaluate(()=>[S.PaO2,S.VE,S.PaCO2,S.zones[1].Q]);
    await select("phase","exercise");
    assert(await page.evaluate(v=>S.VE>v && S.f>20,normal[1]));
    await select("phase","rest");
    await set("altitude",3000);
    assert(await page.evaluate(v=>S.PaO2<v,normal[0]));
    await set("altitude",0);
    await check("carbon");
    assert(await page.evaluate(v=>S.PaCO2>v,normal[2]));
    await page.uncheck("#carbon");
    await select("condition","pe");
    assert(await page.evaluate(q=>S.zones[1].Q<q,normal[3]));
    await select("condition","pneumonia");
    assert(await page.evaluate(()=>S.zones[2].vq<S.zones[1].vq));
    await select("condition","fibrosis");
    assert(await page.evaluate(()=>Lung.forced().fvc<healthy.forced().fvc));
    await select("condition","copd");
    await set("resistance",1.5);
    assert(await page.evaluate(()=>S.airwayScale<.6 && Lung.forced().fev1<healthy.forced().fev1));
    await page.click("#spiroBtn");
    await page.evaluate(()=>{
      play(false);
      for(let i=0;i<36;i++) Lung.mechanics(.1);
      refresh();
    });
    assert(await page.evaluate(()=>S.man.stage===2 && S.flow<0 && $("#cursor").style.display!=="none"));
    await screenshot("spirometry");
    await page.click("#out");
    assert(await page.evaluate(()=>!S.man && S.flow===0));
  }else if(name==="brain"){
    await select("stroke","mcaL");
    assert(await page.evaluate(()=>vessels.checked && activity("motor",0)<activity("motor",0,false)*.1 &&
      STROKES[stroke.value].flow.m1L===0 && document.querySelector("output").textContent.includes("560")));
    await screenshot("stroke");
    await select("stroke","icaL");
    await page.click('[data-view="below"]');
    assert(await page.evaluate(()=>STROKES[stroke.value].flow.acom>0 && STROKES[stroke.value].flow.a1L<0));
    await set("map",45);
    assert(await page.evaluate(()=>flow<50));
    await set("map",90);
    await set("co2",55);
    assert(await page.evaluate(()=>flow>50));
    await page.selectOption("nav select","rem");
    await page.waitForFunction(()=>lastStage==="rem" && EEG.buf.n===EEG_N);
    await screenshot("collateral");
  }else if(name==="kidneys"){
    await select("adh","central");
    const start=await page.evaluate(()=>Kid.K.D.V);
    await check("ddavp");
    const treated=await page.evaluate(()=>Kid.K.D.V);
    assert(treated<start);
    await select("adh","nephro");
    assert(await page.evaluate(v=>Kid.K.D.V>v,treated));
    await page.click('[data-view="section"]');
    await set("aff",1.3);
    await check("loop");
    await screenshot("section");
    const state=()=>page.evaluate(()=>[Kid.stat().G,Kid.K.D.V,Kid.K.D.uosm,P().aff,P().loop]);
    const current=await state();
    await page.click('a[href^="closeup"]');
    await page.waitForURL(url=>url.pathname.endsWith("/closeup.html"),{waitUntil:"load"});
    assert.deepEqual(await state(),current);
    await page.click('a[href^="index"]');
    await page.waitForURL(url=>url.pathname.endsWith("/index.html"),{waitUntil:"load"});
    assert.deepEqual(await state(),current);
  }else if(name==="eyes"){
    await select("distance","25");
    assert(await page.evaluate(()=>section.checked && Sim.S.optics.used===4 && Sim.S.optics.def===0));
    await set("age",65);
    assert(await page.evaluate(()=>Sim.S.optics.img>Sim.S.optics.len));
    await set("outflow",.1);
    const pressure=await page.evaluate(()=>Sim.S.pressure.iop);
    await select("drops","both");
    assert(await page.evaluate(v=>Sim.S.pressure.iop<v,pressure));
    await screenshot("focus");
    await set("lens",3.75);
    assert(await page.evaluate(()=>Sim.S.optics.def<.2));
    await page.selectOption("nav select","chiasm");
    assert(await page.evaluate(()=>Sim.S.field.pL===50 && Sim.S.field.pR===50 && segCut("xl") && !segCut("ltract")));
    await screenshot("pathway");
  }else{
    await select("pitch","500");
    const low=await page.evaluate(()=>Sim.S.W.peakAt);
    await select("pitch","4000");
    assert(await page.evaluate(v=>Sim.S.W.peakAt<v,low));
    const rate=await page.evaluate(()=>Sim.S.W.rate);
    await select("middle","effusion");
    await set("inner",60);
    assert(await page.evaluate(v=>Sim.S.W.rate<v && Sim.S.C.M.tymp==="B",rate));
    await select("balance","impR");
    const gain=await page.evaluate(()=>Sim.S.T.gain);
    await set("vest",20);
    assert(await page.evaluate(v=>Sim.S.T.gain<v,gain));
    await page.click('[data-view="inner"]');
    await screenshot("pitch");
    await check("debris");
    await select("balance","hallpike");
    assert(await page.evaluate(()=>Sim.S.T.peakVert>0));
    const peak=await page.evaluate(()=>Sim.S.W.peak);
    await page.click('a[href^="closeup"]');
    await page.waitForURL(url=>url.pathname.endsWith("/closeup.html"),{waitUntil:"load"});
    assert(await page.evaluate(v=>Sim.S.W.peak===v && V.freq===4000,peak));
    await open();
  }
  await page.click(".experiment header button");
  assert(await page.evaluate(()=>!experiment.compare && experiment.speed===1));
  await page.setViewportSize({width:390,height:844});
  await open();
  await page.click(".experiment summary");
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await screenshot("mobile");
  assert.deepEqual(errors,[]);
  await page.close();
}
