import assert from "node:assert/strict";
import {readFile,writeFile} from "node:fs/promises";
import {join} from "node:path";

export async function checkSkin(browser,base,dir,timed){
  const read=file=>readFile(new URL(file,import.meta.url),"utf8");
  const source=await read("../../organs/skin.html");
  const reference=await read("../skin/reference.js");
  for(const [a,b] of [["const DAY =","const dayState"],["function buildSkin()","clockT += dt;"]]){
    assert(source.includes(reference.slice(reference.indexOf(a),reference.indexOf(b)+b.length)));
  }
  let bytes=0, full;
  for(const file of ["model","page","reference","appearance"]) bytes+=Buffer.byteLength(await read("../skin/"+file+".js"));
  assert(bytes<60000);
  const errors=[];
  for(const width of [1250,390]){
    const page=await browser.newPage({viewport:{width,height:width===390?1750:1200},reducedMotion:"reduce",colorScheme:width===390?"dark":"light"});
    page.on("pageerror",e=>errors.push(e.stack));
    page.setDefaultTimeout(5000);
    await page.goto(base+"/skin/index.html");
    await page.waitForFunction(()=>window.skinComparison && skinComparison.left.mesh.sp[0]);
    const profile=()=>page.evaluate(()=>Array.from(skinComparison.right.mesh.hp));
    const pixels=()=>page.evaluate(()=>document.querySelector("#rightSkin").toDataURL());
    const initial=await profile(), before=await pixels();
    await page.screenshot({path:join(dir,"exposure-"+width+".png")});
    await page.selectOption("#hydration","0");
    assert.deepEqual(await profile(),initial);
    assert((await pixels())!==before,"dry texture");
    const dry=await pixels();
    await page.locator("#light").fill("85");
    assert.deepEqual(await profile(),initial);
    assert((await pixels())!==dry,"lighting");
    await page.click("#age");
    assert.notDeepEqual(await profile(),initial);
    await page.click("#section");
    const front=await pixels();
    await page.selectOption("#hydration","2");
    assert((await pixels())===front,"hydration changed the dermis");
    await page.click("#oblique");
    await page.locator("#leftSkin").press("ArrowRight");
    assert.equal(await page.evaluate(()=>skinComparison.cam.yaw),-10);
    await page.screenshot({path:join(dir,"age-"+width+".png")});
    await page.click("#restore");
    assert.deepEqual(await profile(),initial);
    if(timed && width===1250){
      const session=await page.context().newCDPSession(page);
      for(const rate of [1,4]){
        await session.send("Emulation.setCPUThrottlingRate",{rate});
        const ms=await page.evaluate(()=>{
          const {left,right,cam}=skinComparison;
          const start=performance.now();
          for(let i=0;i<120;i++){
            cam.yaw+=3; left.draw();right.draw();
          }
          return (performance.now()-start)/120;
        });
        console.log("skin pair",rate+"×",ms.toFixed(2),"ms/frame");
        assert(ms<=(rate===1?4:12));
      }
      await session.send("Emulation.setCPUThrottlingRate",{rate:1});
    }
    await page.locator("#anatomy").evaluate(el=>el.scrollIntoView());
    await page.waitForFunction(()=>window.organ?.labels.some(l=>l.shown));
    const faces=await page.evaluate(()=>{
      if(document.documentElement.scrollWidth>innerWidth) throw Error("overflow");
      for(const key of ["draw","step","focusPart","pick"]) if(typeof organ[key]!=="function") throw Error(key);
      if(!organ.node.__fit || !$("#skinFig").childElementCount) throw Error("figures");
      return organ.meshes.reduce((s,m)=>s+m.faces.length,0);
    });
    console.log("skin",width,faces,"faces",bytes,"bytes");
    assert(faces>0 && faces<=5000);
    if(width===1250) full=faces;
    else assert(faces<full);
    assert(await page.locator("[data-layer=spin]").isDisabled());
    assert.equal(await page.textContent("#play"),"Play");
    for(const [state,loss,n] of [["healthy",6,5],["eczema",16,14],["emollient",10,8]]){
      await page.selectOption("#barrier",state);
      await page.click("#rest");
      assert.equal(await page.textContent("#loss"),loss+" g/m²/h");
      assert.equal(await page.textContent("#sweat"),"0.00 L/h");
      await page.waitForFunction(()=>{
        const c=organ.node;
        return !dirty && c.getContext("2d").getImageData(c.width/2,c.height/2,1,1).data[3]>0;
      });
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
      await page.screenshot({path:join(dir,"skin-"+width+"-"+state+".png")});
      await page.click("#run");
      assert.equal(await page.textContent("#sweat"),"0.48 L/h");
      assert.equal(await page.textContent("#flow"),"1.01 L/min");
      const image=await page.evaluate(n=>{
        const {meshes,node,cam}=organ;
        const sheet=document.createElement("canvas");
        sheet.width=node.width*4;sheet.height=node.height*4;
        const ctx=sheet.getContext("2d");
        const duct=meshes.find(m=>m.part==="eccrine" && m.pts);
        const bead=meshes.find(m=>m.part==="eccrine" && m.band===4);
        if(duct.pts.at(-1).some((v,j)=>v!==bead.c[j])) throw Error("pore detached");
        for(let i=0;i<16;i++){
          cam.pitch=[0,32,-32,75][i>>2];cam.yaw=(i%4)*90+(i>=4?30:0);
          organ.step(.1,.1);organ.draw();
          if(A.water.length!==n || meshes.filter(m=>m.part==="corneum" && m.band===4 && !m.hidden).length!==n)
            throw Error("water markers");
          if(bead.hidden || !A.bead.getAttribute("d")) throw Error("sweat");
          for(const m of meshes){
            if(!m.hp.every(Number.isFinite)) throw Error(m.part);
            if(m.band===0) for(let j=0;j<m.hp.length;j+=3)
              if(Math.abs(m.hp[j])>1.46 || Math.abs(m.hp[j+2])>.78 || m.hp[j+1]<-1.13 || m.hp[j+1]>1.02)
                throw Error("outside "+m.part);
          }
          if(i===2 && organ.pick(node.clientWidth/2,node.clientHeight/2)!=="reticular") throw Error("back wall");
          ctx.drawImage(node,(i%4)*node.width,(i>>2)*node.height);
        }
        cam.yaw=-21;cam.pitch=17;organ.draw();
        return sheet.toDataURL();
      },n);
      await writeFile(join(dir,"skin-turn-"+width+"-"+state+".png"),Buffer.from(image.split(",")[1],"base64"));
    }
    await page.click("#parts [data-part=collagen]");
    assert.match(await page.textContent("#caption"),/UVA/);
    await page.locator("#skin").press("ArrowRight");
    assert.equal(await page.evaluate(()=>organ.cam.yaw),-13);
    if(timed && width===1250){
      const session=await page.context().newCDPSession(page);
      for(const rate of [1,4]){
        await session.send("Emulation.setCPUThrottlingRate",{rate});
        const ms=await page.evaluate(()=>{
          function go(n){
            const start=performance.now();
            for(let i=0;i<n;i++){
              if(i%10===0) organ.cam.yaw+=2;
              organ.step(1/60,1/60);organ.draw();
            }
            return (performance.now()-start)/n;
          }
          go(40);return go(160);
        });
        console.log("skin",rate+"×",ms.toFixed(2),"ms/frame");
        assert(ms<=(rate===1?4:12));
      }
    }
    await page.close();
  }
  assert.deepEqual(errors,[]);
}
