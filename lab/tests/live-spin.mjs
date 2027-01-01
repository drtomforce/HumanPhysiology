// Run alone with node lab/tests/live-spin.mjs [--drag] [--mobile] [skin throat ...].
// Compare the existing small-screen geometry at desktop width with
// node lab/tests/live-spin.mjs --compact skin throat
// Times synchronous figure work, including labels, excluding deferred browser paint.
// Spin samples include rate-limited ticks. Drag samples cover the pointer handler's
// rotation and draw. Totals include intervening animation draws. Report
// the first pointer move separately, before the six warm-up moves are discarded.
// The model column excludes the shared label overlay.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {readFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const figures={
  pancreas:["pancreas"], spleen:["spleen","slits"], ears:["ear","wave"],
  eyes:["eye","pathway"], gut:["tract","wall"], muscles:["muscle","sarcomere"],
  skin:["skin"], throat:["throat","larynx"]
};
const drag=process.argv.includes("--drag"), mobile=process.argv.includes("--mobile");
const compact=process.argv.includes("--compact");
const names=process.argv.slice(2).filter(n=>!["--drag","--mobile","--compact"].includes(n));
if(compact) assert.ok(!mobile && names.length && names.every(n=>["skin","throat"].includes(n)),
  "Use --compact with skin or throat at desktop width");
const browser=await chromium.launch();
try {
  console.log(browser.version(),mobile?"390px touch":"1280px desktop",drag?"pointer moves":"Spin",compact?"compact geometry":"default geometry");
  console.log("Figure  CPU  ticks  draws  ms/tick  model/tick  p95  ticks/s  degrees"+(drag?"  total draws  total model ms/move  first move ms":""));
  for(const name of names.length?names:Object.keys(figures)){
    assert.ok(Object.hasOwn(figures,name),"Unknown page "+name);
    const file=new URL("../../organs/"+name+".html",import.meta.url);
    const url=new URL("/organs/"+name+".html","http://127.0.0.1");
    let source=await readFile(file,"utf8");
    if(compact){
      // Override only the two mesh selectors. Keep the viewport, CSS and labels unchanged.
      const selector=/const (low|small)=matchMedia\("\(max-width:700px\)"\)\.matches/g;
      assert.equal(source.match(selector)?.length,2,"Check detail selectors in "+name);
      source=source.replace(selector,"const $1=true");
    }
    // Hook the common tick in the test response only. Keep real visibility and camera checks.
    const hook=drag?"    cam.yaw+=dx;\n    cam.pitch=clamp(cam.pitch+dy,-85,85);\n    draw();":"    if(cam.spin && !hovering && dt>0) cam.yaw+=16*real;\n    draw();";
    assert.equal(source.split(hook).length,2,"Check the figure tick in "+name);
    const draw="  model.draw=()=>{\n    draw();\n    if(!cam.labels) return;";
    assert.equal(source.split(draw).length,2,"Check the model wrapper in "+name);
    const html=source.replace(draw,`
  model.draw=()=>{
    const before=performance.now();
    draw();
    node.modelMs=performance.now()-before;
    if(window.sample?.id===node.id){
      window.sample.calls++;
      window.sample.total+=node.modelMs;
    }
    if(!cam.labels) return;`).replace(hook,`
    node.modelMs=null;
    const start=performance.now();
${hook}
    if(window.sample?.id===node.id) window.sample.frames.push([start,performance.now()-start,cam.yaw,node.modelMs]);`);
    for(const id of figures[name]) for(const rate of [1,4]){
      const page=await browser.newPage({viewport:{width:mobile?390:1280,height:900},isMobile:mobile,hasTouch:mobile});
      const errors=[];
      page.on("pageerror",e=>errors.push(e.message));
      await page.route("**/*",route=>route.request().url()===url.href
        ? route.fulfill({contentType:"text/html",body:html}) : route.abort());
      await page.addInitScript(()=>localStorage.setItem("hp.guide",JSON.stringify({seen:true,view:"full"})));
      await page.goto(url.href);
      const canvas=id+"3d";
      await page.locator("#"+canvas).evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
      await page.locator("#"+canvas+"Spin").evaluate((el,on)=>{
        if(el.getAttribute("aria-pressed")!==String(on)) el.click();
      },!drag);
      const cdp=await page.context().newCDPSession(page);
      await cdp.send("Emulation.setCPUThrottlingRate",{rate});
      await page.waitForTimeout(1000);
      await page.evaluate(async ({id,drag,mobile})=>{
        window.sample={id,frames:[],calls:0,total:0};
        if(!drag) return;
        // Exercise the page's actual pointer handlers once per animation frame.
        const node=document.getElementById(id);
        const send=(type,x)=>node.dispatchEvent(new PointerEvent(type,{
          isPrimary:true,pointerType:mobile?"touch":"mouse",pointerId:17,clientX:x,clientY:100
        }));
        send("pointerdown",50);
        for(let i=1;i<=36;i++){
          await new Promise(requestAnimationFrame);
          send("pointermove",50+6*i);
          if(i===1) window.sample.first=window.sample.frames[0][1];
          if(i===6) window.sample.frames.length=window.sample.calls=window.sample.total=0;
        }
        window.sample.id=null;
        send("pointerup",266);
      },{id:canvas,drag,mobile});
      if(!drag) await page.waitForTimeout(2500);
      const {frames,calls,total,first}=await page.evaluate(()=>window.sample);
      assert.ok(frames.length>2,canvas+" did not draw");
      if(drag) assert.equal(frames.length,30,canvas+" missed a pointer move");
      const draws=frames.filter(f=>f[3]!==null);
      assert.ok(draws.length,canvas+" did not redraw");
      const model=draws.reduce((sum,f)=>sum+f[3],0)/frames.length;
      const ms=frames.map(f=>f[1]).sort((a,b)=>a-b);
      const turn=frames.at(-1)[2]-frames[0][2];
      assert.ok(turn!==0,canvas+" did not turn");
      const hz=1000*(ms.length-1)/(frames.at(-1)[0]-frames[0][0]);
      console.log(id,rate,ms.length,draws.length,(ms.reduce((a,b)=>a+b)/ms.length).toFixed(2),model.toFixed(2),
        ms[Math.floor(ms.length*.95)].toFixed(1),hz.toFixed(1),turn.toFixed(1),
        ...(drag?[calls,(total/frames.length).toFixed(2),first.toFixed(2)]:[]));
      assert.deepEqual(errors,[]);
      await page.close();
    }
  }
} finally { await browser.close() }
