import assert from "node:assert/strict";
import {join} from "node:path";
import {readFile} from "node:fs/promises";

// Exercise the actual inputs, including the trip from organ to close-up.
export async function checkPhysiology(browser,base,dir,name){
  if(!["brain","kidneys","eyes","ears","lungs","pancreas","liver","spleen","gut"].includes(name)) return;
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
  if(name==="gut"){
    // The models are copies: a change on the page must reach the lab.
    const [lab,live]=await Promise.all(["../gut/simulation.js","../../organs/gut.html"].map(f=>readFile(new URL(f,import.meta.url),"utf8")));
    const copy=lab.slice(lab.indexOf("/* copy */")+10,lab.indexOf("/* end of copy */"));
    for(const line of copy.split("\n")) assert(live.includes(line),"Not on the live page: "+line);
    const at=()=>page.evaluate(()=>({t2:atT(Sim.R.left,120),t4:atT(Sim.R.left,240),h2:atT(Sim.H.left,120),h4:atT(Sim.H.left,240),vol:atT(Sim.R.vol,tm),girth:organ.girth}));
    const healthy=await at();
    assert(healthy.t2===healthy.h2 && healthy.t4===healthy.h4 && healthy.t4<10);
    await page.click('[data-time="240"]');
    const late=await at();
    await screenshot("healthy-4h");
    await page.click("#gp");
    const slow=await at();
    assert(slow.t2>60 && slow.t4>10 && slow.h4===healthy.h4 && slow.vol>late.vol && slow.girth>late.girth);
    await page.click('[data-view="open"]');
    await screenshot("gastroparesis-4h");
    await page.click('[data-time="120"]');
    await screenshot("gastroparesis-2h");
    // The parts stay joined, and the meal inside the stomach, from empty to full.
    for(const time of [-30,5,240]){
      await set("time",time);
      const gaps=await page.evaluate(()=>{
        const {frames,gastric,siPath,colPath,meshes}=organ, d=(a,b)=>Math.hypot(...a.map((v,k)=>v-b[k]));
        const mesh=id=>meshes.find(m=>m.part===id), first=gastric(frames[0],0,0), last=gastric(frames.at(-1),0,0), caecum=mesh("caecum");
        const inside=[...tracers.st.list,...tracers.acid.list].every((q,i,all)=>{
          if(!q.o) return true;
          const st=i<tracers.st.list.length, k=st?i:i-tracers.st.list.length, p=organ.place(st?"st":"acid",q,k);
          return frames.some(f=>{
            const c=gastric(f,0,0), a=d(gastric(f,1,0),c), b=d(gastric(f,0,1),c), v=p.map((x,j)=>x-c[j]);
            return ((v[0]*f.e[0]+v[1]*f.e[1])/a)**2+(v[2]/b)**2<=1.001 && Math.abs(v[0]*f.e[1]-v[1]*f.e[0])<.01;
          });
        });
        return {gullet:d(mesh("oesophagus").pts.at(-1),first),outlet:d(last,siPath[0]),ring:Math.min(...mesh("pylorus").pts.map(p=>d(p,last))),
          valve:d(mesh("icv").c,siPath.at(-1)),ileum:d(siPath.at(-1),caecum.c),colon:d(colPath[0],caecum.c),anus:d(mesh("anus").pts[0],colPath.at(-1)),inside};
      });
      assert(gaps.inside,"Contents outside the stomach at "+time);
      for(const [joint,far] of Object.entries({gullet:.01,outlet:13,ring:9,valve:4,ileum:27,colon:24,anus:6})) assert(gaps[joint]<=far,joint+" "+gaps[joint]+" at "+time);
    }
    // The ducts join the gallbladder, liver, pancreas and duodenum on both figures.
    const joints=await page.evaluate(()=>{
      const d=(a,b)=>Math.hypot(...a.map((v,k)=>v-b[k])), {ways:w,papilla,meshes,siPath}=organ, on=(p,list)=>Math.min(...list.map(q=>d(p,q)));
      const outline=(name,p)=>{ const q=tFig.createSVGPoint(); q.x=p[0]; q.y=310-p[1]; return $(`#tractFig [data-part=${name}]`).isPointInFill(q); };
      const neck=meshes.find(m=>m.part==="gallbladder").pts.at(-1);
      return {bile:d(w.rightOut.at(-1),w.juice.at(-1)),wall:on(w.juice.at(-1),siPath),papilla:d(w.juice.at(-1),papilla),
        neck:d(w.empty[0],neck),stored:d(w.leftStore.at(-1),neck),liver:outline("liver",w.rightOut[0])&&outline("liver",w.leftOut[0]),
        gland:w.juice.filter(p=>p[0]>230).every(p=>outline("pancreas",p)),
        flat:Object.entries(ways).every(([k,list])=>list.length===w[k].length && list.every((p,i)=>Math.abs(p[0]-w[k][i][0])<.01 && Math.abs(310-p[1]-w[k][i][1])<.01))};
    });
    assert(joints.bile<1 && joints.wall<10 && joints.papilla<10 && joints.neck<1.5 && joints.stored<1.5 && joints.liver && joints.gland && joints.flat,JSON.stringify(joints));
    // Bile fills the gallbladder between meals. A meal opens the sphincter, water does not, and an opioid tightens it.
    const flow=()=>page.evaluate(()=>{ moveTracers(0); const n=(m,f)=>m.list.filter(q=>q.o && f.test(q.way)).length;
      return {out:n(tracers.bile,/Out|empty/),store:n(tracers.bile,/Store/),juice:n(tracers.juice,/juice/)}; });
    await page.click("#gp");
    await set("time",-20);
    const fasting=await flow();
    await set("time",60);
    const fed=await flow();
    await check("opioid");
    const tight=await flow();
    await page.uncheck("#opioid");
    await page.locator("nav select").first().selectOption("water");
    const water=await flow();
    await page.locator("nav select").first().selectOption("mixed");
    assert(!fasting.out && !fasting.juice && fasting.store && !water.out && !water.juice);
    assert(fed.out>tight.out && tight.out && fed.juice>tight.juice && tight.juice);
    await page.click('[data-view="ducts"]');
    await screenshot("ducts");
    assert(await page.evaluate(()=>["bileDuct","pancDuct","ampulla"].every(id=>organ.meshes.some(m=>m.part===id)) && !organ.meshes.some(m=>m.part==="colon") && tFig.classList.contains("hide-colon") && $("#parts [value=colon]").hidden));
    await page.click('[data-view="ducts"]');
    assert(await page.evaluate(()=>organ.meshes.some(m=>m.part==="colon") && !$("#parts [value=colon]").hidden));
    await page.click("#gp");
    // Both figures show the same signs.
    await page.selectOption("#hp","nsaid");
    assert(await page.evaluate(()=>organ.meshes.some(m=>m.part==="ulcer") && tDyn.ulcerG.childElementCount>0 && !$("#parts [value=ulcer]").hidden));
    await page.selectOption("#hp","none");
    await check("cholera");
    await set("coeliac",100);
    assert(await page.evaluate(()=>!organ.meshes.some(m=>m.part==="ulcer") && tracers.wat.list.every(q=>q.o>0)));
    await screenshot("cholera-coeliac");
    await page.click('[data-view="neighbours"]');
    assert(await page.evaluate(()=>!organ.meshes.some(m=>m.part==="liver") && tFig.classList.contains("hide-neighbours")));
    await page.uncheck("#cholera");
    await set("coeliac",0);
    // Time lapse moves the clock on, and stops at the end.
    await set("time",700);
    await select("lapse","10");
    await page.evaluate(()=>{for(let i=0;i<300;i++) organ.advance(.05)});
    assert(await page.evaluate(()=>tm===T1 && $("#lapse").value==="0" && $("#time").value==="720"));
    await set("time",60);
    // The wall takes the same inputs with it and brings them back.
    await page.click("#link");
    await page.waitForURL("**/closeup.html?*");
    assert(await page.evaluate(()=>P.icc===.35 && tm===60 && experiment.compare && experiment.speed===.25));
    const beat=()=>page.evaluate(()=>{
      let least=1, waves=0, last=SW.ph;
      for(let i=0;i<60*20;i++){ organ.advance(.05); least=Math.min(least,...organ.squeeze); if(SW.ph<last) waves++; last=SW.ph; }
      return {least,waves};
    });
    await set("icc",100);
    const stomach=await beat();
    assert(stomach.least<.95 && stomach.waves>=2 && stomach.waves<=4);
    await page.locator("nav select").selectOption("duodenum");
    const duodenum=await beat();
    assert(duodenum.waves>=10 && duodenum.waves<=13);
    await screenshot("wall-duodenum");
    await check("opioid");
    assert((await beat()).least>duodenum.least);
    await page.uncheck("#opioid");
    await page.click("#link");
    await page.waitForURL("**/index.html?*");
    assert(await page.evaluate(()=>P.icc===1 && tm===60));
    await open();
  }else if(name==="spleen"){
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
