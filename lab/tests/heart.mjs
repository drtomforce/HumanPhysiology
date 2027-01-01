import assert from "node:assert/strict";
import { stat } from "node:fs/promises";
import { join } from "node:path";

const median = values => [...values].sort((a,b) => a-b)[Math.floor(values.length/2)];
async function open(browser, base, path, width, faults) {
  const page = await browser.newPage({ viewport:{width, height:950}, reducedMotion:"reduce" });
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
    return { state:[S.t,S.Vlv,S.occl,S.sten,m.cam.yaw,m.cam.pitch], image:c.toDataURL(), width:c.width, height:c.height };
  },{lesion,view}));
  assert.deepEqual(frames[0].state, frames[1].state);
  const sheet = await pages[0].context().browser().newPage();
  const w = frames[0].width;
  await sheet.setViewportSize({width:2*w+1,height:Math.max(...frames.map(f=>f.height))+32});
  await sheet.setContent('<style>body{margin:0;display:flex;gap:1px;background:#ccd4da;font:600 14px/32px system-ui;color:#203548;text-align:center}div{background:white}img{display:block}</style>' +
    frames.map((f,i)=>`<div>${i?"Lab":"Live"}<img src="${f.image}"></div>`).join(""));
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

    for (const p of pages) await p.close();
  }
  assert.deepEqual(faults, []);
}
