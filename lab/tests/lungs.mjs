import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export async function checkLungs(browser, base, dir, timed = true) {
  const page=await browser.newPage({viewport:{width:1280,height:1100}});
  const errors=[];
  page.on("pageerror", e=>errors.push(e.stack));
  page.on("console", m=>{ if(m.type()==="error") errors.push(m.text()); });
  await page.goto(base+"/lungs/index.html?fixed");
  assert.deepEqual(errors,[]);
  const full=await page.evaluate(()=>{
    const m=window.__lung3d;
    if(!m.cam || m.low || !(m.node instanceof HTMLCanvasElement) ||
      !["step","draw","focusPart"].every(k=>typeof m[k]==="function")) throw Error("Lung API");
    return m.faceCount;
  });
  assert(full>0 && full<=5000);
  assert((await readFile(new URL("../lungs/model.js",import.meta.url))).length<=60000);
  // Check geometry independently of the clickable callouts.
  await page.click('[data-layer="labels"]');
  const hits=await page.evaluate(()=>{
    const ids=new Set();
    for(let x=0;x<node.clientWidth;x+=5) for(let y=0;y<node.clientHeight;y+=5) {
      ids.add(model.pick(x,y));
    }
    return Object.keys(parts).filter(id=>!ids.has(id));
  });
  assert.deepEqual(hits,[],"Every anatomy structure must be pickable");
  await page.click('[data-layer="labels"]');
  const label=await page.evaluate(()=>{
    const l=model.labels.find(l=>l.id==="rml" && l.shown);
    return {x:(l.left+l.right)/2,y:l.cy};
  });
  const canvas=page.locator("#lungCanvas");
  await canvas.hover({position:label});
  assert.match(await page.locator("#tip:visible").innerText(),/Right middle lobe/);
  await canvas.click({position:label});
  await page.mouse.move(1,1);
  assert(await page.locator("#tip").isHidden(), "Tooltip must close when leaving the canvas");
  assert.match(await page.locator("#info").innerText(),/Right middle lobe/);
  await canvas.press("Escape");
  await page.click('[data-layer="glass"]');
  await page.click('[data-angle="90"]');
  assert(await page.evaluate(()=>!cam.glass && cam.yaw===90));
  await page.mouse.move(1,1);
  await canvas.screenshot({path:join(dir,"lungs-right-surface.png")});
  await page.click('[data-angle="0"][data-pitch]');
  assert(await page.evaluate(()=>cam.pitch!==0));
  await page.click('[data-angle="0"]:not([data-pitch])');
  await page.click('[data-layer="glass"]');
  for(const layer of ["air","vessels","ribs"]) {
    const button=page.locator('[data-layer="'+layer+'"]');
    await button.click();
    assert(await page.evaluate(layer=>!cam[layer],layer));
    await button.click();
  }
  const minima=[];
  for(const condition of ["healthy","asthma"]) {
    await page.selectOption("#condition",condition);
    for(const angle of [0,-90,180]) {
      await page.click('[data-angle="'+angle+'"]:not([data-pitch])');
      const states=[];
      for(const phase of ["in","out"]) {
        await page.click("#"+phase);
        states.push(await page.evaluate(()=>{
          const m=window.__lung3d, c=m.node;
          const pixels=c.getContext("2d").getImageData(0,0,c.width,c.height).data;
          if(new Set(new Uint32Array(pixels.buffer)).size<20) throw Error("Blank lungs");
          return {v:S.V,angle:m.cam.yaw,diagram:anat.lungs.getAttribute("transform"),
            area:new Uint32Array(pixels.buffer).reduce((a,p)=>a+Number(p!==0),0)};
        }));
        await page.locator("main").screenshot({path:join(dir,"lungs-"+[condition,angle,phase].join("-")+".png")});
      }
      const [a,b]=states;
      assert.equal(a.angle,angle);
      assert(a.v>b.v && a.area>b.area && a.diagram!==b.diagram);
      if(!angle) minima.push(b.v);
    }
  }
  assert(minima[1]>minima[0],"Obstructed expiration leaves more volume above FRC");
  assert(await page.evaluate(()=>{
    // Signed flow must agree with the displacement of the air particles.
    let inward=false, outward=false;
    for(let i=1;i<steps;i++) {
      sample(i*duration/steps);
      if(S.flow>0) inward=true;
      if(S.flow<0) outward=true;
      if(S.flow*(S.V-volumes[i-1])<0) return false;
    }
    const c=model.node, old=c.width;
    window.__exportDpr=2;
    c.__fit();
    model.draw();
    const scaled=c.width===Math.round(c.getBoundingClientRect().width*2);
    delete window.__exportDpr;
    c.__fit();
    return scaled && c.width===old && inward && outward;
  }));
  if (timed) {
    const session=await page.context().newCDPSession(page);
    for(const [rate,limit] of [[1,4],[4,12]]) {
      await session.send("Emulation.setCPUThrottlingRate",{rate});
      const ms=await page.evaluate(()=>{
        const times=[];
        for(let r=-1;r<7;r++) {
          const start=performance.now();
          for(let i=0;i<50;i++) {
            sample(i/10);
            model.step(.1,.1);
            model.draw();
          }
          if(r>=0) times.push((performance.now()-start)/50);
        }
        return times.sort((a,b)=>a-b)[3];
      });
      console.log("Lungs",full,"faces",rate+"×",ms.toFixed(2),"ms/frame");
      if(ms<=0 || ms>limit) errors.push(rate+"× lung frame time "+ms);
    }
    await session.send("Emulation.setCPUThrottlingRate",{rate:1});
  }
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({colorScheme:"dark",reducedMotion:"reduce"});
  await page.goto(base+"/lungs/index.html");
  await page.locator("#lungCanvas").scrollIntoViewIfNeeded();
  await page.click('#parts [data-id="rml"]');
  await page.locator("#lungCanvas").press("ArrowRight");
  assert(await page.evaluate(full=>{
    const c=model.node;
    return !playing && document.querySelector('[data-layer="spin"]').disabled && model.low && model.faceCount<full && model.cam.yaw===20 &&
      document.documentElement.scrollWidth<=innerWidth &&
      c.getContext("2d").getImageData(0,0,c.width,c.height).data.some(x=>x);
  },full));
  await page.locator("#lab").screenshot({path:join(dir,"lungs-phone-dark.png")});
  await page.setViewportSize({width:390,height:600});
  await page.evaluate(()=>{
    node.blur();
    window.scrollTo(0,document.documentElement.scrollHeight);
    if(visible(node)) throw Error("Expected lung canvas above phone viewport");
    const draw=model.draw;
    model.draw=()=>{ throw Error("Drew offscreen"); };
    try { refresh(); } finally { model.draw=draw; }
  });
  assert.deepEqual(errors,[]);
  await page.close();
}
