import assert from "node:assert/strict";
import {stat} from "node:fs/promises";
import {join} from "node:path";

// Screen overlap alone can hide a gap between structures. Check the physical
// junctions on the full and reduced meshes, also after gland swelling.
async function checkPancreasAttachments(page){
  const result=await page.evaluate(()=>{
    const mesh=id=>organ.meshes.find(m=>m.part===id);
    const gland=organ.meshes.find(m=>m.kind==="pancreas"),v=gland.hp;
    const anchored=organ.meshes.filter(m=>m.part==="islets").every(({c})=>{
      for(let k=0;k<v.length-3;k+=3){
        if(v[k]!==c[0] || v[k+3]!==c[0]) continue;
        const t=(c[1]-v[k+1])/(v[k+4]-v[k+1]);
        if(t>=0 && t<=1 && Math.abs(lerp(v[k+2],v[k+5],t)-c[2])<.001) return true;
      }
      return false;
    });
    const artery=mesh("splenicArtery"),vein=mesh("splenicVein"),spleen=mesh("spleen");
    const inSpleen=p=>p.reduce((sum,x,i)=>sum+((x-spleen.c[i])/[26,50,23][i])**2,0)<1;
    const aorta=mesh("aorta");
    return {
      islets:organ.meshes.filter(m=>m.part==="islets").length,anchored,
      hilum:inSpleen(artery.pts.at(-1)) && inSpleen(vein.pts[0]),
      root:artery.pts[0][0]===aorta.pts[0][0] && artery.pts[0][2]===aorta.pts[0][2],
      width:2*aorta.r===+$("#pancFig [data-part=aorta]").getAttribute("stroke-width") && aorta.r>10,
      portal:[vein.pts.at(-1),mesh("smv").pts.at(-1),mesh("portalVein").pts[0]]
    };
  });
  assert.equal(result.islets,16);
  for(const key of ["anchored","hilum","root","width"]) assert(result[key],key);
  for(const endpoint of result.portal) assert.deepEqual(endpoint,result.portal[0]);
}

// A working close-up alone cannot satisfy the organ contract.
export async function checkWhole(browser,base,dir,name,timed,view="index"){
  const gut=name==="gut", tissue=gut&&view==="closeup", spleen=name==="spleen",slit=spleen&&view==="closeup";
  const lobule=name==="liver" && view==="closeup", liver=name==="liver", pancreas=name==="pancreas", kidney=name==="kidneys", ear=name==="ears";
  const page=await browser.newPage({viewport:{width:1250,height:940}});
  const errors=[];
  page.on("pageerror",e=>errors.push(e.stack));
  await page.goto(base+"/"+name+"/"+view+".html?fixed");
  assert.deepEqual(errors,[]);
  const ready=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  await page.waitForFunction(()=>window.organ && organ.node.width>300);
  await ready();
  assert.equal(await page.locator(tissue?"#zoomFig":gut?"#tractFig":slit?"#slitFig":spleen?"#anatFig":lobule?"#lobuleFig":liver?"#liverFig":pancreas?"#pancFig":ear?"#earFig":kidney?"#kidneyFig":"#brainFig").count(),1);
  if(!pancreas && !lobule && !slit && !tissue) assert.equal(await page.locator('a[href^="closeup.html"]').count(),1);
  const bytes=(await Promise.all([name+"/model.js",name+"/anatomy.js","whole.js","shared/panel.js"]
    .map(async path=>(await stat(new URL("../"+path,import.meta.url))).size))).reduce((a,b)=>a+b);
  assert(bytes<60000);
  const full=await page.evaluate(()=>{
    if(organ.low || !organ.cam || !["step","draw","focusPart","pick"].every(k=>typeof organ[k]==="function"))
      throw Error("Whole-organ API");
    return organ.faceCount;
  });
  assert(full>0 && full<=5000);
  console.log(name,tissue?"wall":slit?"slits":lobule?"lobule":"whole organ",full,"faces,",bytes,"bytes including reference and controls");
  const capture=async suffix=>{
    await ready();
    if(ear) assert(await measure()>5000,"Blank ear in "+suffix);
    await page.screenshot({path:join(dir,name+(tissue?"-wall-":slit?"-slits-":lobule?"-lobule-":"-whole-")+suffix+".png"),fullPage:true});
  };
  const measure=()=>page.evaluate(()=>{
    const c=organ.node, ctx=c.getContext("2d");
    const pixels=ctx.getImageData(0,0,c.width,c.height).data;
    let count=0;
    for(let i=3;i<pixels.length;i+=4) if(pixels[i]) count++;
    return count;
  });
  const area=await measure();
  assert(area>15000);
  await capture("default");
  const tag=await page.evaluate(()=>{
    const l=organ.labels.find(l=>l.shown);
    return {id:l.id,x:(l.left+l.right)/2,y:l.cy};
  });
  const canvas=page.locator("canvas");
  await canvas.click({position:{x:tag.x,y:tag.y}});
  assert.equal(await page.locator("#parts [aria-pressed=true]").getAttribute("value"),tag.id);
  await canvas.press("Escape");
  assert.equal(await page.locator("#parts [aria-pressed=true]").count(),0);
  await page.click('[data-layer="labels"]');
  await ready();
  assert(await measure()<area);
  await page.click('[data-layer="signals"]');
  assert(await page.evaluate(()=>!organ.cam.signals));
  await page.click('[data-layer="signals"]');
  // Exercise raw mesh picking independently of the callouts.
  const hits=()=>page.evaluate(()=>{
    const found=new Set();
    for(let x=10;x<organ.node.clientWidth;x+=12)
      for(let y=10;y<organ.node.clientHeight;y+=12) found.add(organ.pick(x,y));
    return [...found];
  });
  const initial=await hits();
  const required={
    spleen:["capsule","splArtery","splVein"],slit:["macrophage","sinus","cords"],
    lobule:["centralVein","portalTriad","zone1","zone2","zone3"],
    liver:["rightLobe","leftLobe","gallbladder","portalVein","ivc"],
    pancreas:["head","neck","body","tail","duodenum","spleen"],
    gut:["oesophagus","fundus","gastricBody","antrum","duodenum","jejunum","ileum","caecum","colon","sigmoid","rectum","liver","bileDuct"],
    wall:["serosa","longitudinal","circular","submucosa","mucosa","myenteric","meissner"],
    ears:["pinna","canal","drum","cochlea","canals","nerve","eustachian"],
    kidneys:["cortex","adrenal","ureter","renalVein","renalArtery"],
    brain:["frontal","parietal","occipital","temporal","brainstem","cerebellum"]
  };
  for(const id of required[tissue?"wall":slit?"slit":lobule?"lobule":name])
    assert(initial.includes(id),"Missing "+id+" in "+initial);
  await page.click('[data-layer="labels"]');
  await page.click('[data-layer="spin"]');
  await page.waitForFunction(()=>organ.cam.spin && organ.cam.yaw!==-9 && organ.cam.yaw!==-14);
  await page.click("#home");
  assert(await page.evaluate(()=>!organ.cam.spin));
  await page.selectOption("select",tissue?"duodenum":gut?"fryup":pancreas?"iv":ear?"street":kidney?"reduced":"exercise");
  await capture("active");
  if(ear){
    await page.click('[data-view="middle"]');
    await capture("middle");
    const chain=await hits();
    for(const id of ["drum","malleus","incus","stapes","vestibule"])
      assert(chain.includes(id),"Missing "+id+" in "+chain);
    const amounts=[];
    for(const key of ["quiet","talk","street"]){
      await page.selectOption("select",key);
      amounts.push(await page.evaluate(()=>{
        organ.step(0,0,0);
        const start=organ.motion;
        organ.step(1/12,1/12,1/12);
        return Math.abs(organ.motion-start);
      }));
    }
    assert(amounts[0]>0 && amounts[0]<amounts[1] && amounts[1]<amounts[2]);
    await page.click('[data-view="inner"]');
    await capture("inner");
    const labyrinth=await hits();
    assert(labyrinth.includes("cochlea") && labyrinth.includes("canals"));
  } else if(tissue){
    assert(await page.evaluate(()=>site==="duodenum" && SW.buf.length>100));
    await page.getByRole("button",{name:"Right",exact:true}).click();
    await capture("section");
  } else if(gut){
    assert(await page.evaluate(()=>P.meal==="fryup"));
    await page.getByRole("button",{name:"Back",exact:true}).click();
    await capture("back");
    assert((await hits()).includes("pancreas"));
    await page.click("#home");
    await page.click('[data-view="open"]');
    await capture("open");
    assert(await page.evaluate(()=>organ.open && organ.meshes.some(m=>m.inside)));
    await page.click('[data-view="whole"]');
    assert(await page.evaluate(()=>!organ.open));
  } else if(slit){
    assert(await page.evaluate(()=>sDyn.cells.length>0));
  } else if(spleen){
    await page.click('[data-view="section"]');
    await capture("section");
    assert((await hits()).includes("cords"));
    await page.click('[data-view="pulp"]');
    await capture("pulp");
    assert((await hits()).includes("follicle"));
    await page.click('[data-view="whole"]');
  } else if(lobule){
    await page.uncheck("#zones");
    assert(await page.evaluate(()=>!V.zones && Sim.cells.length>100));
    await page.check("#zones");
  } else if(liver){
    assert(await page.evaluate(()=>Sim.port.Ql===.55));
    assert(await page.evaluate(()=>!V.open && $("#vesselTree").getAttribute("clip-path")==="url(#outsideLiver)"));
    await capture("surface");
    await page.getByRole("button",{name:"Back",exact:true}).click();
    await capture("back");
    assert((await hits()).includes("caudate"));
    await page.click("#home");
    const shape=()=>page.evaluate(()=>{
      const m=organ.meshes.find(m=>m.kind==="liver");
      const z=m.hp.filter((_,i)=>i%3===2);
      return [Math.min(...z),Math.max(...z)];
    });
    const state=()=>page.evaluate(()=>[organ.cam.yaw,organ.cam.pitch,beatT,lDyn.pv[0].u,Sim.port.total]);
    const [back,front]=await shape(),before=await state();
    assert(front>70 && back< -70);
    await page.locator('[data-view="section"]').press("Enter");
    await capture("section");
    assert(await page.evaluate(()=>V.open && $("#vesselTree").getAttribute("clip-path")==="none"));
    const [rear,cut]=await shape();
    assert(rear===back && cut<5);
    assert.deepEqual(await state(),before);
    await page.click('[data-view="whole"]');
    assert.deepEqual(await shape(),[back,front]);
    assert.deepEqual(await state(),before);
  } else if(pancreas){
    assert(await page.evaluate(()=>P.test==="iv" && Sim.G.test==="iv"));
    await page.click('[data-layer="signals"]');
    assert(await page.evaluate(()=>$("#particles").style.display==="none"));
    await page.click('[data-layer="signals"]');
    await page.locator("#pancFig [data-part=tail]").evaluate(n=>n.dispatchEvent(new MouseEvent("click",{bubbles:true})));
    assert.equal(await page.locator("#parts [aria-pressed=true]").getAttribute("value"),"tail");
    await canvas.press("Escape");
    await page.getByRole("button",{name:"Back",exact:true}).click();
    await capture("back");
    assert((await hits()).includes("splenicVein"));
    await checkPancreasAttachments(page);
    await page.getByRole("button",{name:"Above",exact:true}).click();
    await capture("above");
    await page.check("#panc");
    await checkPancreasAttachments(page);
    await page.getByRole("button",{name:"Right",exact:true}).click();
    await capture("side-inflamed");
    await page.uncheck("#panc");
    await page.click("#home");
  } else if(kidney){
    assert(await measure()<area*.9);
    await page.click('[data-view="section"]');
    await capture("section");
    const cut=await hits();
    assert(cut.includes("pyramid") && cut.includes("pelvis"));
    assert(await page.evaluate(()=>organ.faceCount<=5000 && Kid.stat().G<70));
  } else {
    assert(await page.evaluate(()=>activity("motor",0)>.5 && MET[state].cbf>1));
    await page.click('[data-view="above"]');
    await capture("above");
    assert(await page.evaluate(()=>organ.cam.pitch===85));
    await page.selectOption("select","n3");
    await page.click('[data-view="back"]');
    await capture("back");
    assert(await page.evaluate(()=>activity("motor",0)<.1 && MET[state].cbf<1));
  }
  await page.locator("#parts button").first().press("Enter");
  assert.equal(await page.locator("#parts button").first().getAttribute("aria-pressed"),"true");
  await page.locator("#parts button").first().press("Enter");
  await page.click("#home");
  const yaw=await page.evaluate(()=>organ.cam.yaw);
  await page.locator("canvas").press("ArrowRight");
  assert.equal(await page.evaluate(()=>organ.cam.yaw),yaw+12);
  await page.emulateMedia({colorScheme:"dark"});
  await capture("dark");
  assert(await page.evaluate(()=>{
    const c=organ.node,w=c.width,h=c.height;
    window.__exportDpr=2;
    c.__fit();organ.draw();
    const ok=c.width===Math.round(c.getBoundingClientRect().width*2) && c.height===2*h;
    delete window.__exportDpr;
    c.__fit();organ.draw();
    return ok;
  }));
  await page.selectOption("select",{index:0});
  await page.click("#home");
  await ready();
  if(timed){
    const session=await page.context().newCDPSession(page);
    for(const rate of [1,4]){
      await session.send("Emulation.setCPUThrottlingRate",{rate});
      const ms=await page.evaluate(()=>{
        function run(n){
          const start=performance.now();
          for(let i=0;i<n;i++){
            if(i%10===0) organ.cam.yaw+=2;
            organ.step(1/60,1/60);
            organ.draw();
          }
          return (performance.now()-start)/n;
        }
        run(20);
        return run(80);
      });
      console.log(name,tissue?"wall":slit?"slits":lobule?"lobule":"whole organ",rate+"x",ms.toFixed(2),"ms/frame");
      assert(ms<=(rate===1?4:12));
    }
    await session.send("Emulation.setCPUThrottlingRate",{rate:1});
  }
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto(base+"/"+name+"/"+view+".html");
  await page.waitForFunction(()=>organ.labels.some(l=>l.shown));
  assert(await page.locator('[data-layer="spin"]').isDisabled());
  await capture("phone");
  if(liver && !lobule){
    assert.equal(await page.locator('[data-view="whole"]').getAttribute("aria-pressed"),"true");
    for(const mode of ["section","whole"]){
      await page.click('[data-view="'+mode+'"]');
      assert.equal(await page.evaluate(()=>V.open),mode==="section");
    }
  }
  if(pancreas) await checkPancreasAttachments(page);
  assert(await page.evaluate(n=>organ.low && organ.faceCount<n &&
    document.documentElement.scrollWidth<=innerWidth && $("#play").textContent==="Play",full));
  await page.evaluate(()=>{
    const draw=organ.draw;
    window.framesDrawn=0;
    organ.draw=()=>{framesDrawn++;draw()};
    $("#play").click();
  });
  await page.waitForFunction(()=>framesDrawn>=3);
  await page.evaluate(()=>organ.node.style.transform="translateY(200vh)");
  await page.waitForTimeout(200);
  const before=await page.evaluate(()=>framesDrawn);
  await page.waitForTimeout(160);
  assert.equal(await page.evaluate(()=>framesDrawn),before);
  await page.evaluate(()=>organ.node.style.transform="");
  await page.waitForFunction(n=>framesDrawn>n,before);
  assert.deepEqual(errors,[]);
  await page.close();
}
