import assert from "node:assert/strict";
import {readFile,writeFile} from "node:fs/promises";
import {join} from "node:path";

export async function checkSkin(browser,base,dir,timed){
  await checkMyths(browser,base,dir,timed);
  await checkTouch(browser,base);
  await checkIngredients(browser,base,dir,timed);
  await checkSupport(browser,base,dir,timed);
  await checkExpression(browser,base,dir,timed);
  await checkElasticity(browser,base,dir,timed);
  await checkRadiance(browser,base,dir,timed);
  await checkRedness(browser,base,dir,timed);
  await checkPigment(browser,base,dir,timed);
  await checkAcne(browser,base,dir,timed);
  await checkHormones(browser,base,dir,timed);
  await checkCare(browser,base,dir,timed);
  await checkFace(browser,base,dir,timed);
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

async function checkFace(browser,base,dir,timed){
  const bytes=(await readFile(new URL("../skin/face.js",import.meta.url))).length+(await readFile(new URL("../skin/head.js",import.meta.url))).length;
  assert(bytes<60000);
  for(const width of [1250,390]){
    const errors=[];
    const page=await browser.newPage({viewport:{width,height:width===390?844:1050},
      reducedMotion:"reduce",colorScheme:width===390?"dark":"light"});
    page.on("pageerror",error=>errors.push(error.stack));
    page.setDefaultTimeout(6000);
    await page.goto(base+"/skin/face.html");
    await page.waitForFunction(()=>window.faceModel?.mesh.sp[0]);
    assert(await page.locator("#faceSpin").isDisabled());
    const count=await page.evaluate(()=>{
      if(document.documentElement.scrollWidth>innerWidth) throw Error("face overflow");
      for(const key of ["draw","step","focusPart"]) if(typeof faceModel[key]!=="function") throw Error(key);
      return faceModel.mesh.faces.length;
    });
    console.log("face",width,count,"faces",bytes,"bytes");
    // The case hides its settings until the guess.
    for(const [random,cause] of [[.1,0],[.9,1]]) for(const guess of [0,1]){
      await page.evaluate(n=>{Math.random=()=>n},random);
      await page.click("#caseNew");
      assert(await page.locator("#fullness").isHidden()&&await page.locator("#pigment").isHidden()&&await page.locator("[data-depth='1']").isHidden());
      await page.locator("#elevation").fill("5");
      await page.click("[data-case='"+guess+"']");
      assert.match(await page.textContent("#caseText"),new RegExp((guess===cause?"^Yes. ":"^Not this time. ")+(cause?"It is pigment":"It is a hollow")));
      assert(await page.locator("#pigment").isVisible());
    }
    await page.click("#faceReset");
    assert(count<=5000 && count>0);
    await page.screenshot({path:join(dir,"face-"+width+".png")});
    // A still face is drawn again, sharper.
    assert(await page.evaluate(async()=>{
      const {node,draw}=faceModel;draw();const quick=node.toDataURL();
      await new Promise(done=>setTimeout(done,600));
      return node.toDataURL()!==quick;
    }));
    await page.locator("#portrait").press("ArrowRight");
    assert.equal(await page.evaluate(()=>faceModel.cam.yaw),-4);
    const turns=await page.evaluate(()=>{
      const {node,mesh,cam,draw,focusPart}=faceModel;
      const image=document.createElement("canvas");
      image.width=node.width*4;image.height=node.height*4;
      const ctx=image.getContext("2d");
      const control=(name,n)=>{
        const el=document.getElementById(name);
        el.value=n;el.dispatchEvent(new Event("input",{bubbles:true}));draw();
      };
      const same=(test,msg)=>{if(!test) throw Error(msg)};
      // The far ear stays behind the head: moving it inside changes nothing.
      focusPart("skin");cam.yaw=60;draw();
      const seen=node.toDataURL(), kept=mesh.hp.slice(), ear=(mesh.n-120)*3;
      for(let i=ear;i<mesh.hp.length;i+=3) if(mesh.hp[i]>0){mesh.hp[i]=mesh.hp[i+1]=mesh.hp[i+2]=0}
      same(mesh.hp.some((x,i)=>x!==kept[i]),"no far ear");
      draw();same(node.toDataURL()===seen,"far ear shows through");
      mesh.hp.set(kept);
      focusPart("skin");draw();
      const shape=mesh.hp.slice(), original=node.toDataURL();
      const unchanged=()=>shape.every((x,i)=>x===mesh.hp[i]);
      for(const [id,value] of [["pigment",4],["lines",4],["elevation",5],["tone",4]]){
        const before=node.toDataURL();
        control(id,value);
        same(unchanged() && node.toDataURL()!==before,id);
      }
      control("fullness",0);same(!unchanged(),"cheek relief");
      document.querySelector("#faceReset").click();draw();
      same(unchanged() && node.toDataURL()===original,"face reset");
      let previous=mesh.hp.slice();
      for(const [j,id] of ["skin","fat","muscle","bone"].entries()){
        focusPart(id);
        let deeper=0;
        for(let i=2;i<mesh.hp.length;i+=3){
          same(mesh.hp[i]<=previous[i],"layer protrudes");
          if(mesh.hp[i]<previous[i]) deeper++;
          if(mesh.hp[i-2]<0) same(mesh.hp[i]===shape[i],"other side changed");
        }
        if(j) same(deeper>0,id);
        previous=mesh.hp.slice();
        for(let k=0;k<12;k++){
          cam.yaw=-30*k;cam.pitch=[0,-20,20][k%3];draw();
          same(mesh.sp.every(Number.isFinite),"projection");
          if(k%3===0) ctx.drawImage(node,k/3*node.width,j*node.height);
        }
      }
      return image.toDataURL();
    });
    await writeFile(join(dir,"face-turn-"+width+".png"),Buffer.from(turns.split(",")[1],"base64"));
    if(timed && width===1250){
      const session=await page.context().newCDPSession(page);
      for(const rate of [1,4]){
        await session.send("Emulation.setCPUThrottlingRate",{rate});
        const ms=await page.evaluate(()=>{
          const {draw,cam}=faceModel;
          for(let i=0;i<30;i++) draw();
          const start=performance.now();
          for(let i=0;i<120;i++){cam.yaw+=3;draw()}
          return (performance.now()-start)/120;
        });
        console.log("face",rate+"×",ms.toFixed(2),"ms/frame");
        assert(ms<=(rate===1?4:12));
      }
    }
    await page.close();
    assert.deepEqual(errors,[]);
  }
}

async function checkCare(browser,base,dir,timed){
  const read=file=>readFile(new URL(file,import.meta.url),"utf8");
  const source=await read("../../organs/skin.html");
  const script=await read("../skin/care.js");
  assert(Buffer.byteLength(script)<60000);
  assert(source.includes(script.match(/const TEWL = .*;/)[0]));
  for(const width of [1250,390]){
    const errors=[];
    const page=await browser.newPage({viewport:{width,height:width===390?1100:1020},
      reducedMotion:"reduce",colorScheme:width===390?"dark":"light"});
    page.on("pageerror",error=>errors.push(error.stack));
    page.setDefaultTimeout(5000);
    await page.goto(base+"/skin/care.html");
    await page.waitForFunction(()=>window.careModel?.right.visible && careModel.left.block.sp[0]);
    const readState=()=>page.evaluate(()=>careModel.state);
    const shot=async label=>{
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
      await page.screenshot({path:join(dir,"care-"+label+"-"+width+".png")});
    };
    assert(await page.locator("#careSpin").isDisabled());
    assert.equal(await page.textContent("#carePause"),"Play");
    assert.deepEqual(await readState(),{mode:"barrier",minutes:60,a:16,b:10});
    await shot("moisturiser");
    await page.selectOption("#careCondition","healthy");
    await page.locator("#careMinutes").fill("180");
    assert.deepEqual(await readState(),{mode:"barrier",minutes:180,a:48,b:18});
    await page.click("[data-care=binding]");
    assert(await page.locator("#careMinutes").isHidden());
    assert.equal((await readState()).a,null);
    await shot("binding");
    assert(await page.locator("#careDare").isHidden());
    await page.click("[data-care=sun]");
    // The guess: each choice sets patch B, and the answer uses the same model.
    await page.click("[data-dare='15']");
    assert.match(await page.textContent("#careAsk"),/Surprisingly.*21\.6%.*6\.7%/);
    assert.match(await page.textContent("#careValueB"),/6\.7%/);
    await page.click("[data-dare='50']");
    assert.match(await page.textContent("#careValueB"),/21\.6%/);
    await page.click("#careReset");
    assert.match(await page.textContent("#careAsk"),/Guess first/);
    await page.locator("#careMinutes").fill("180");
    for(const spf of [15,30,50]){
      await page.selectOption("#careSPF",String(spf));
      for(const percent of [0,70,100]){
        await page.locator("#careCoverage").fill(String(percent));
        const {a,b}=await readState();
        assert.equal(a,180);
        assert(Math.abs(b-180*(100-percent+percent/spf)/100)<1e-8);
        if(spf===30 && percent===70) await shot("sun");
      }
    }
    await page.locator("#careMinutes").fill("0");
    assert.equal((await readState()).b,0);
    await page.click("#careReset");
    assert.equal((await readState()).b,2);
    await page.locator("#careB").press("ArrowRight");
    assert.equal(await page.evaluate(()=>careModel.cam.yaw),-14);
    await page.evaluate(()=>{
      if(document.documentElement.scrollWidth>innerWidth) throw Error("care overflow");
      const {left,right,cam,draw,step,focusPart}=careModel;
      for(const key of ["sun","binding","barrier"]){
        focusPart(key);
        for(let i=0;i<36;i++){
          cam.yaw=i*10;cam.pitch=i%2?70:-30;
          step(.05,.05);draw();
          for(const {node,block} of [left,right]){
            if(!block.sp.every(Number.isFinite)) throw Error("projection");
            const pixels=node.getContext("2d").getImageData(0,0,node.width,node.height);
            if(!pixels.data.some(v=>v)) throw Error("blank care view");
          }
        }
      }
    });
    if(timed && width===1250){
      const session=await page.context().newCDPSession(page);
      for(const rate of [1,4]){
        await session.send("Emulation.setCPUThrottlingRate",{rate});
        const ms=await page.evaluate(()=>{
          const {draw,cam,step}=careModel;
          const start=performance.now();
          for(let i=0;i<120;i++){cam.yaw+=3;step(.033,.033);draw()}
          return (performance.now()-start)/120;
        });
        console.log("care pair",rate+"×",ms.toFixed(2),"ms/frame");
        assert(ms<=(rate===1?4:12));
      }
    }
    await page.close();
    assert.deepEqual(errors,[]);
  }
}

async function checkHormones(browser,base,dir,timed){
  const code=await readFile(new URL("../skin/hormones.js",import.meta.url));
  assert(code.length<=60000);
  for(const width of [1250,390]){
    const page=await browser.newPage({viewport:{width,height:width===390?1000:1100},
      reducedMotion:"reduce",colorScheme:width===390?"dark":"light"});
    const errors=[];
    page.on("pageerror",error=>errors.push(error.stack));
    page.setDefaultTimeout(5000);
    await page.goto(base+"/skin/hormones.html");
    await page.waitForFunction(()=>window.hormoneModel?.meshes[0].sp[0]);
    assert(await page.locator("#hSpin").isDisabled());
    assert.equal(await page.textContent("#hPlay"),"Play");
    const count=await page.evaluate(()=>{
      if(document.documentElement.scrollWidth>innerWidth) throw Error("overflow");
      return hormoneModel.meshes.reduce((sum,m)=>sum+(m.faces.length||m.n-1),0);
    });
    console.log("menopause",width,count,"faces and segments",code.length,"bytes");
    assert(count>0 && count<=5000);
    const shot=async label=>{
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
      await page.screenshot({path:join(dir,"hormones-"+label+"-"+width+".png")});
    };
    for(const year of [0,5,10,15]){
      await page.locator("#hYear").fill(String(year));
      assert.equal(await page.textContent("#hAdult"),String(100-year));
      assert.equal(await page.textContent("#hMeno"),String(100-2*year));
      await page.evaluate(()=>{
        const {meshes,draw}=hormoneModel;draw();
        const [roof,floor]=meshes;
        const [coil,duct]=meshes.filter(m=>m.part==="gland");
        if(!duct.hp.slice(0,3).every((v,i)=>Math.abs(v-coil.hp.at(i-3))<1e-5)) throw Error("disconnected coil");
        if(Math.abs(duct.hp.at(-2)-roof.hp[1])>1e-5) throw Error("detached pore");
        for(const m of meshes.filter(m=>["collagen","vessel"].includes(m.part))){
          for(let i=0;i<m.hp.length;i+=3){
            if(Math.abs(m.hp[i])>1.42||Math.abs(m.hp[i+2])>.78||m.hp[i+1]<floor.hp[1]||m.hp[i+1]>roof.hp[7])
              throw Error("tissue boundary "+m.part);
          }
        }
      });
      if(year===0||year===15) await shot("year"+year);
    }
    const sheet=await page.evaluate(()=>{
      const {node,meshes,cam,draw}=hormoneModel;
      const c=document.createElement("canvas");c.width=4*node.width;c.height=2*node.height;
      const ctx=c.getContext("2d");
      for(let i=0;i<8;i++){
        cam.yaw=i*45;cam.pitch=i%2?-28:28;draw();
        if(!meshes.every(m=>m.sp.every(Number.isFinite))) throw Error("invalid angle");
        ctx.drawImage(node,(i%4)*node.width,(i>>2)*node.height);
      }
      cam.yaw=-22;cam.pitch=16;draw();
      return c.toDataURL();
    });
    await writeFile(join(dir,"hormones-turn-"+width+".png"),Buffer.from(sheet.split(",")[1],"base64"));
    const snapshot=()=>page.evaluate(()=>{
      const {node,draw,meshes}=hormoneModel;draw();
      return {pixels:node.toDataURL(),shape:Array.from(meshes.find(m=>m.part==="collagen").hp)};
    });
    let before=await snapshot();
    for(const id of ["#hFlush","#hDry"]){
      await page.click(id);
      const after=await snapshot();
      assert.deepEqual(after.shape,before.shape);
      assert(after.pixels!==before.pixels);
      assert.equal(await page.textContent("#hMeno"),"70");
      before=after;
    }
    await shot("flush");
    await page.locator("#hSkin").press("ArrowRight");
    assert.equal(await page.evaluate(()=>hormoneModel.cam.yaw),-14);
    await page.click("#hReset");
    assert.equal(await page.textContent("#hMeno"),"80");
    assert.equal(await page.getAttribute("#hFlush","aria-pressed"),"false");
    if(timed && width===1250){
      await page.click("#hFlush");await page.click("#hPlay");
      const session=await page.context().newCDPSession(page);
      for(const rate of [1,4]){
        await session.send("Emulation.setCPUThrottlingRate",{rate});
        const ms=await page.evaluate(()=>{
          const {step,draw,cam}=hormoneModel;
          for(let i=0;i<30;i++) draw();
          const start=performance.now();
          for(let i=0;i<120;i++){cam.yaw+=3;step(.033,.033);draw()}
          return (performance.now()-start)/120;
        });
        console.log("menopause",rate+"×",ms.toFixed(2),"ms/frame");
        assert(ms<=(rate===1?4:12));
      }
    }
    await page.close();
    assert.deepEqual(errors,[]);
  }
}

async function checkAcne(browser,base,dir,timed){
  assert((await readFile(new URL("../skin/acne.js",import.meta.url))).length<60000);
  for(const width of [1250,390]){
    const errors=[];
    const page=await browser.newPage({viewport:{width,height:width===390?1450:1050},reducedMotion:"reduce",colorScheme:width===390?"dark":"light"});
    page.on("pageerror",e=>errors.push(e.stack));
    page.setDefaultTimeout(5000);
    await page.goto(base+"/skin/acne.html");
    await page.waitForFunction(()=>window.acneModel?.tissue.sp[0]);
    assert(await page.isDisabled("#pSpin"));
    assert.equal(await page.textContent("#pPlay"),"Play");
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.screenshot({path:join(dir,"acne-open-"+width+".png"),fullPage:true});
    await page.locator("#pOil").fill("2");
    assert.equal(await page.evaluate(()=>acneModel.state.kind),"open");
    const sheet=await page.evaluate(()=>{
      const {node,cam,draw,tissue,state}=acneModel;
      const c=document.createElement("canvas"),ctx=c.getContext("2d");
      c.width=node.width*4;c.height=node.height*4;
      for(const [row,key] of ["clear","closed","open","inflamed"].entries()){
        document.querySelector('[data-pore="'+key+'"]').click();
        if(state.oil!==2 || state.kind!==key || !document.querySelector("#pMirrorName").textContent.startsWith(document.querySelector("#pTitle").textContent)) throw Error(key);
        for(const [col,[yaw,pitch]] of [[0,0],[65,35],[180,-20],[-60,55]].entries()){
          cam.yaw=yaw;cam.pitch=pitch;draw();
          if(!tissue.hp.every(Number.isFinite)||!tissue.sp.every(Number.isFinite)) throw Error("projection");
          ctx.drawImage(node,col*node.width,row*node.height);
        }
      }
      cam.yaw=-19;cam.pitch=19;draw();
      return {data:c.toDataURL(),faces:tissue.drawItems.length};
    });
    console.log("follicle",width,sheet.faces,"faces");
    assert(sheet.faces<=5000);
    await writeFile(join(dir,"acne-turn-"+width+".png"),Buffer.from(sheet.data.split(",")[1],"base64"));
    assert.equal(await page.getAttribute("#pRed","opacity"),"1");
    await page.screenshot({path:join(dir,"acne-inflamed-"+width+".png"),fullPage:true});
    await page.locator("#pCut").press("ArrowRight");
    assert.equal(await page.evaluate(()=>acneModel.cam.yaw),-11);
    await page.click("#pReset");
    assert.deepEqual(await page.evaluate(()=>acneModel.state),{kind:"open",oil:1,phase:.15});
    await page.click("#pPlay");
    await page.waitForFunction(()=>acneModel.state.phase!==.15);
    if(timed && width===1250){
      const session=await page.context().newCDPSession(page);
      for(const rate of [1,4]){
        await session.send("Emulation.setCPUThrottlingRate",{rate});
        const ms=await page.evaluate(()=>{
          const {step,draw,cam}=acneModel;
          for(let i=0;i<30;i++) draw();
          const start=performance.now();
          for(let i=0;i<120;i++){cam.yaw+=3;step(.033,.033);draw()}
          return (performance.now()-start)/120;
        });
        console.log("follicle",rate+"×",ms.toFixed(2),"ms/frame");
        assert(ms<=(rate===1?4:12));
      }
    }
    await page.close();
    assert.deepEqual(errors,[]);
  }
}

async function checkPigment(browser,base,dir,timed){
  assert((await readFile(new URL("../skin/pigment.js",import.meta.url))).length<60000);
  for(const width of [1250,390]){
    const errors=[];
    const page=await browser.newPage({viewport:{width,height:width===390?1450:1050},reducedMotion:"reduce",colorScheme:width===390?"dark":"light"});
    page.on("pageerror",e=>errors.push(e.stack));
    page.setDefaultTimeout(5000);
    await page.goto(base+"/skin/pigment.html");
    await page.waitForFunction(()=>window.pigmentModel?.block.sp[0]);
    assert(await page.isDisabled("#mSpin"));
    assert.equal(await page.textContent("#mPlay"),"Play");
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.screenshot({path:join(dir,"pigment-mark-"+width+".png"),fullPage:true});
    await page.locator("#mBase").fill("4");
    assert.equal(await page.evaluate(()=>pigmentModel.state.kind),"mark");
    const sheet=await page.evaluate(()=>{
      const {node,cam,draw,block,state}=pigmentModel;
      const c=document.createElement("canvas"),ctx=c.getContext("2d");
      c.width=node.width*4;c.height=node.height*4;
      for(const [row,key] of ["base","sun","mark","melasma"].entries()){
        document.querySelector('[data-pig="'+key+'"]').click();
        if(state.tone!==4 || state.kind!==key || !document.querySelector("#mName").textContent.startsWith(document.querySelector("#mTitle").textContent)) throw Error(key);
        for(const [col,[yaw,pitch]] of [[0,0],[65,35],[180,-20],[-60,55]].entries()){
          cam.yaw=yaw;cam.pitch=pitch;draw();
          if(!block.hp.every(Number.isFinite)||!block.sp.every(Number.isFinite)) throw Error("projection");
          ctx.drawImage(node,col*node.width,row*node.height);
        }
      }
      cam.yaw=-18;cam.pitch=24;draw();
      return {data:c.toDataURL(),faces:block.drawItems.length};
    });
    console.log("pigmentation",width,sheet.faces,"faces");
    assert(sheet.faces<=5000);
    await writeFile(join(dir,"pigment-turn-"+width+".png"),Buffer.from(sheet.data.split(",")[1],"base64"));
    assert.equal(await page.getAttribute("#mPatches","visibility"),"visible");
    await page.screenshot({path:join(dir,"pigment-melasma-"+width+".png"),fullPage:true});
    await page.locator("#mCut").press("ArrowRight");
    assert.equal(await page.evaluate(()=>pigmentModel.cam.yaw),-10);
    await page.click("#mReset");
    assert.deepEqual(await page.evaluate(()=>pigmentModel.state),{kind:"mark",tone:2,phase:.21});
    await page.click("#mPlay");
    await page.waitForFunction(()=>pigmentModel.state.phase!==.21);
    if(timed && width===1250){
      const session=await page.context().newCDPSession(page);
      for(const rate of [1,4]){
        await session.send("Emulation.setCPUThrottlingRate",{rate});
        const ms=await page.evaluate(()=>{
          const {step,draw,cam}=pigmentModel;
          for(let i=0;i<30;i++) draw();
          const start=performance.now();
          for(let i=0;i<120;i++){cam.yaw+=3;step(.033,.033);draw()}
          return (performance.now()-start)/120;
        });
        console.log("pigmentation",rate+"×",ms.toFixed(2),"ms/frame");
        assert(ms<=(rate===1?4:12));
      }
    }
    await page.close();
    assert.deepEqual(errors,[]);
  }
}

async function checkRedness(browser,base,dir,timed){
  assert((await readFile(new URL("../skin/redness.js",import.meta.url))).length<60000);
  for(const width of [1250,390]){
    const errors=[];
    const page=await browser.newPage({viewport:{width,height:width===390?1450:1050},reducedMotion:"reduce",colorScheme:width===390?"dark":"light"});
    page.on("pageerror",e=>errors.push(e.stack));
    page.setDefaultTimeout(5000);
    await page.goto(base+"/skin/redness.html");
    await page.waitForFunction(()=>window.rednessModel?.block.sp[0]);
    assert(await page.isDisabled("#rSpin"));
    assert.equal(await page.textContent("#rPlay"),"Play");
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.screenshot({path:join(dir,"redness-flush-"+width+".png"),fullPage:true});
    const hot=await page.evaluate(()=>rednessModel.flow());
    await page.locator("#rBase").fill("4");
    assert.equal(await page.evaluate(()=>rednessModel.state.kind),"base");
    assert.equal(await page.evaluate(()=>rednessModel.flow()),hot);
    await page.click("#rHide");
    assert(await page.evaluate(()=>rednessModel.state.hidden));
    await page.click("[data-rpart=barrier]");
    assert(!await page.evaluate(()=>rednessModel.state.hidden));
    const sheet=await page.evaluate(()=>{
      const {node,cam,draw,block,state}=rednessModel;
      const c=document.createElement("canvas"),ctx=c.getContext("2d");
      c.width=node.width*4;c.height=node.height*4;
      for(const [row,key] of ["base","base","irritation","rosacea"].entries()){
        if(row===1) document.querySelector("#rHeat").click();
        if(state.heat!==(row===0)) throw Error("heat toggle");
        document.querySelector('[data-red="'+key+'"]').click();
        if(state.tone!==4 || state.kind!==key || !document.querySelector("#rName").textContent.startsWith(document.querySelector("#rTitle").textContent)) throw Error(key);
        for(const [col,[yaw,pitch]] of [[0,0],[65,35],[180,-20],[-60,55]].entries()){
          cam.yaw=yaw;cam.pitch=pitch;draw();
          for(const {mesh} of rednessModel.paths){
            if(!mesh.sp.every(Number.isFinite)) throw Error("vessel projection");
            for(let j=1;j<mesh.hp.length;j+=3) if(mesh.hp[j]>=.36) throw Error("vessel in epidermis");
          }
          if(!block.hp.every(Number.isFinite)||!block.sp.every(Number.isFinite)) throw Error("projection");
          ctx.drawImage(node,col*node.width,row*node.height);
        }
      }
      cam.yaw=-18;cam.pitch=18;draw();
      return {data:c.toDataURL(),faces:block.drawItems.length+rednessModel.paths.reduce((n,p)=>n+p.mesh.n-1,0)};
    });
    console.log("redness",width,sheet.faces,"faces and segments");
    assert(sheet.faces<=5000);
    await writeFile(join(dir,"redness-turn-"+width+".png"),Buffer.from(sheet.data.split(",")[1],"base64"));
    assert.equal(await page.getAttribute("#rLines","visibility"),"visible");
    assert(await page.evaluate(()=>rednessModel.flow()>0 && !rednessModel.state.heat));
    await page.screenshot({path:join(dir,"redness-rosacea-"+width+".png"),fullPage:true});
    await page.locator("#rCut").press("ArrowRight");
    assert.equal(await page.evaluate(()=>rednessModel.cam.yaw),-10);
    await page.click("#rGuess");
    await page.click("[data-red=rosacea]");
    assert.match(await page.textContent("#rAsk"),/Not this one/);
    await page.click("[data-red=base]");
    assert.match(await page.textContent("#rAsk"),/This one does/);
    await page.click("#rReset");
    assert.deepEqual(await page.evaluate(()=>rednessModel.state),{kind:"base",tone:2,phase:.21,heat:true,hidden:false});
    await page.click("#rPlay");
    await page.waitForFunction(()=>rednessModel.state.phase!==.21);
    if(timed && width===1250){
      const session=await page.context().newCDPSession(page);
      for(const rate of [1,4]){
        await session.send("Emulation.setCPUThrottlingRate",{rate});
        const ms=await page.evaluate(()=>{
          const {step,draw,cam}=rednessModel;
          for(let i=0;i<30;i++) draw();
          const start=performance.now();
          for(let i=0;i<120;i++){cam.yaw+=3;step(.033,.033);draw()}
          return (performance.now()-start)/120;
        });
        console.log("redness",rate+"×",ms.toFixed(2),"ms/frame");
        assert(ms<=(rate===1?4:12));
      }
    }
    await page.close();
    assert.deepEqual(errors,[]);
  }
}

async function checkRadiance(browser,base,dir,timed){
  assert((await readFile(new URL("../skin/radiance.js",import.meta.url))).length<60000);
  for(const width of [1250,390]){
    const errors=[];
    const page=await browser.newPage({viewport:{width,height:1050},reducedMotion:"reduce",colorScheme:width===390?"dark":"light"});
    page.on("pageerror",e=>errors.push(e.stack));
    page.setDefaultTimeout(5000);
    await page.goto(base+"/skin/radiance.html");
    await page.waitForFunction(()=>window.radianceModel?.right.visible&&radianceModel.left.mesh.sp[0]);
    assert(await page.isDisabled("#gSpin"));
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    const shot=async label=>{
      await page.evaluate(()=>radianceModel.draw());
      await page.screenshot({path:join(dir,"radiance-"+label+"-"+width+".png"),fullPage:true});
    };
    const compare=()=>page.evaluate(()=>{
      const {left,right,draw}=radianceModel;draw();
      return [left.mesh.hp.every((v,i)=>v===right.mesh.hp[i]),left.node.toDataURL()===right.node.toDataURL()];
    });
    await shot("oil");
    assert.deepEqual(await compare(),[true,false]);
    await page.click("#gCopy");
    assert.deepEqual(await compare(),[true,true]);
    await page.locator("#gWater").fill("0");
    assert.deepEqual(await compare(),[false,false]);
    await page.locator("#gOil").fill("1");
    assert.deepEqual(await page.evaluate(()=>radianceModel.state.a),{water:2,oil:4});
    await page.click("[data-glow=water]");
    await shot("water");
    const shape=()=>page.evaluate(()=>Array.from(radianceModel.right.mesh.hp));
    const before=await shape();
    await page.locator("#gLight").fill("90");
    await compare();assert.deepEqual(await shape(),before);
    await page.click("[data-glow=both]");
    await shot("both");
    const sheet=await page.evaluate(()=>{
      const {left,right,cam,draw}=radianceModel;
      const c=document.createElement("canvas"),ctx=c.getContext("2d");
      const {width:w,height:h}=left.node;c.width=w*2;c.height=h*4;
      for(const [row,[yaw,pitch]] of [[0,0],[65,35],[180,-20],[-60,75]].entries()){
        cam.yaw=yaw;cam.pitch=pitch;draw();
        for(const [i,p] of [left,right].entries()){
          if(!p.mesh.sp.every(Number.isFinite)) throw Error("projection");
          ctx.drawImage(p.node,i*w,row*h);
        }
      }
      return {data:c.toDataURL(),faces:2*(3*left.mesh.drawItems.length+3)};
    });
    console.log("radiance",width,sheet.faces,"faces at most");
    assert(sheet.faces<=5000);
    await writeFile(join(dir,"radiance-turn-"+width+".png"),Buffer.from(sheet.data.split(",")[1],"base64"));
    await page.locator("#gA").press("ArrowRight");
    assert.equal(await page.evaluate(()=>radianceModel.cam.yaw),-52);
    await page.click("#gReset");
    assert.deepEqual(await page.evaluate(()=>radianceModel.state),{a:{water:2,oil:0},b:{water:2,oil:4},angle:52});
    // A mystery patch: hints, then a match, and Reset gives it up.
    await page.click("#gPlay");
    const aim=await page.evaluate(()=>({...radianceModel.state.a}));
    assert.equal(await page.textContent("#gDescA"),"A mystery");
    await page.click("#gCheck");
    assert.match(await page.textContent("#gAsk"),/^Not yet/);
    await page.locator("#gWater").fill(String(aim.water));
    await page.click("#gCheck");
    assert.match(await page.textContent("#gAsk"),/other slider is right/);
    await page.locator("#gOil").fill(String(aim.oil));
    await page.click("#gCheck");
    assert.match(await page.textContent("#gAsk"),/^Matched in 3 tries/);
    await page.click("#gPlay");
    await page.click("#gReset");
    assert(await page.locator("#gCheck").isHidden());
    assert.notEqual(await page.textContent("#gDescA"),"A mystery");
    if(timed && width===1250){
      const session=await page.context().newCDPSession(page);
      for(const rate of [1,4]){
        await session.send("Emulation.setCPUThrottlingRate",{rate});
        const ms=await page.evaluate(()=>{
          const {step,draw,cam}=radianceModel;
          for(let i=0;i<30;i++) draw();
          const start=performance.now();
          for(let i=0;i<120;i++){cam.yaw+=3;step(.033,.033);draw()}
          return (performance.now()-start)/120;
        });
        console.log("radiance",rate+"×",ms.toFixed(2),"ms/frame");
        assert(ms<=(rate===1?4:12));
      }
    }
    await page.close();
    assert.deepEqual(errors,[]);
  }
}

async function checkElasticity(browser,base,dir,timed){
  assert((await readFile(new URL("../skin/elasticity.js",import.meta.url))).length<60000);
  for(const width of [1250,390]){
    const errors=[];
    const page=await browser.newPage({viewport:{width,height:1050},reducedMotion:"reduce",colorScheme:width===390?"dark":"light"});
    page.on("pageerror",e=>errors.push(e.stack));
    page.setDefaultTimeout(5000);
    await page.goto(base+"/skin/elasticity.html");
    await page.waitForFunction(()=>window.elasticityModel?.right.visible&&elasticityModel.left.mesh.sp[0]);
    assert(await page.isDisabled("#elSpin"));
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    const shot=async label=>{
      await page.evaluate(()=>elasticityModel.draw());
      await page.screenshot({path:join(dir,"elasticity-"+label+"-"+width+".png"),fullPage:true});
    };
    const heights=()=>page.evaluate(()=>{
      const {left,right,draw}=elasticityModel;draw();
      return [left,right].map((p,i)=>{
        const lift=p.mesh.hp[(p.mesh.hp.length-12)/2+1]-.13;
        const cy=document.querySelector(i?"#elDotB":"#elDotA").getAttribute("cy");
        if(Math.abs(67-51*lift-cy)>.001) throw Error("graph mismatch");
        return lift;
      });
    });
    await shot("held");
    const [a,b]=await heights();assert.equal(a,b);
    await page.click("#elPlay");
    await page.waitForFunction(()=>elasticityModel.state.t>0);
    await page.click("#elPlay");
    assert.equal(await page.evaluate(()=>elasticityModel.state.playing),false);
    await page.locator("#elTime").fill("20");
    const [c,d]=await heights();assert(c<d&&d<b);
    await shot("recover");
    await page.locator("#elTime").fill("100");
    assert((await heights()).every(x=>Math.abs(x)<.00001));
    // Unnamed samples: neither title nor text gives them away before the guess.
    for(const [random,older] of [[.1,0],[.9,1]]) for(const guess of [0,1]){
      await page.evaluate(n=>{Math.random=()=>n},random);
      await page.click("#elStart");
      assert.deepEqual(await page.locator(".pair h3").allTextContents(),["Sample 1","Sample 2"]);
      assert.equal(await page.textContent("#elDescA")+await page.textContent("#elDescB"),"");
      await page.click("[data-guess='"+guess+"']");
      assert.match(await page.textContent("#elAsk"),new RegExp((guess===older?"^Yes":"^Look again")+".*Sample "+(older+1)+" is the older"));
      assert.match(await page.locator(".pair h3").nth(older).textContent(),/Older adult/);
    }
    await page.click('[data-elastic="firm"]');
    const [e,f]=await heights();assert(e<f);
    await page.locator("#elTime").fill("25");
    const [g,h]=await heights();assert(Math.abs(g/e-h/f)<.00001);
    await page.click('[data-elastic="uv"]');
    await page.locator("#elLoad").fill("5");
    assert((await heights()).every(x=>x>b));
    await shot("uv");
    const sheet=await page.evaluate(()=>{
      const {left,right,cam,draw}=elasticityModel;
      const c=document.createElement("canvas"),ctx=c.getContext("2d");
      const {width:w,height:h}=left.node;c.width=w*2;c.height=h*5;
      for(const [row,[yaw,pitch]] of [[0,0],[65,35],[180,-20],[-60,75],[90,0]].entries()){
        cam.yaw=yaw;cam.pitch=pitch;draw();
        for(const [i,p] of [left,right].entries()){
          if(!p.mesh.sp.every(Number.isFinite)) throw Error("projection");
          ctx.drawImage(p.node,i*w,row*h);
        }
      }
      return {data:c.toDataURL(),faces:2*left.mesh.drawItems.length};
    });
    console.log("elasticity",width,sheet.faces,"faces");
    assert(sheet.faces<=5000);
    await writeFile(join(dir,"elasticity-turn-"+width+".png"),Buffer.from(sheet.data.split(",")[1],"base64"));
    await page.locator("#elA").press("ArrowRight");
    assert.equal(await page.evaluate(()=>elasticityModel.cam.yaw),98);
    await page.click("#elReset");
    assert.deepEqual(await page.evaluate(()=>elasticityModel.state),{mode:"age",load:4,t:0,playing:false});
    if(timed && width===1250){
      const session=await page.context().newCDPSession(page);
      for(const rate of [1,4]){
        await session.send("Emulation.setCPUThrottlingRate",{rate});
        const ms=await page.evaluate(()=>{
          const {step,draw,cam}=elasticityModel;
          for(let i=0;i<30;i++) draw();
          elasticityModel.state.playing=true;elasticityModel.state.t=0;
          const start=performance.now();
          for(let i=0;i<120;i++){cam.yaw+=3;step(.033,.033);draw()}
          return (performance.now()-start)/120;
        });
        console.log("elasticity",rate+"×",ms.toFixed(2),"ms/frame");
        assert(ms<=(rate===1?4:12));
      }
    }
    await page.close();
    assert.deepEqual(errors,[]);
  }
}

async function checkExpression(browser,base,dir,timed){
  assert((await readFile(new URL("../skin/expression.js",import.meta.url))).length<60000);
  for(const width of [1250,390]){
    const errors=[];
    const page=await browser.newPage({viewport:{width,height:width===390?1450:1050},reducedMotion:"reduce",colorScheme:width===390?"dark":"light"});
    page.on("pageerror",e=>errors.push(e.stack));
    page.setDefaultTimeout(5000);
    await page.goto(base+"/skin/expression.html");
    await page.waitForFunction(()=>window.expressionModel?.mesh.sp[0]);
    assert(await page.isDisabled("#xSpin"));
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    const shot=async label=>{
      await page.evaluate(()=>expressionModel.draw());
      await page.screenshot({path:join(dir,"expression-"+label+"-"+width+".png"),fullPage:true});
    };
    await shot("brow");
    const sheet=await page.evaluate(()=>{
      const {node,mesh,cam,draw,faceCount}=expressionModel;
      const c=document.createElement("canvas"),ctx=c.getContext("2d");
      c.width=node.width*4;c.height=node.height*4;
      const click=id=>document.querySelector(id).click();
      for(const [row,key] of ["brow","eye"].entries()){
        click('[data-expression="'+key+'"]');
        click("#xRest");draw();
        const rest=mesh.hp.slice();
        const same=()=>mesh.hp.every((v,i)=>v===rest[i]);
        for(const [col,action] of ["#xRest","#xPeak","#xMuscle","#xMuscle"].entries()){
          click(action);
          if(col===3) cam.yaw=-65;
          draw();if(same()!==(col===0)) throw Error("contraction");
          ctx.drawImage(node,col*node.width,row*node.height);
        }
        click("#xRest");draw();if(!same()) throw Error("persistent change from replay");
        const lines=document.querySelector("#xLines");
        lines.value=4;lines.dispatchEvent(new Event("input"));
        for(const [col,yaw] of [0,40,180,-25].entries()){
          cam.yaw=yaw;cam.pitch=[0,-20,20,45][col];draw();
          if(same()||!mesh.sp.every(Number.isFinite)) throw Error("resting grooves");
          ctx.drawImage(node,col*node.width,(row+2)*node.height);
        }
        lines.value=0;lines.dispatchEvent(new Event("input"));
      }
      return {data:c.toDataURL(),faces:faceCount};
    });
    console.log("expression",width,sheet.faces,"faces");
    assert(sheet.faces<=5000);
    await writeFile(join(dir,"expression-turn-"+width+".png"),Buffer.from(sheet.data.split(",")[1],"base64"));
    await page.click('[data-expression="eye"]');
    await page.locator("#xStrength").fill("85");
    await shot("eye");
    await page.locator("#xHead").press("ArrowRight");
    assert.equal(await page.evaluate(()=>expressionModel.cam.yaw),-16);
    await page.click("#xPlay");
    await page.waitForFunction(()=>expressionModel.state.strength!==.85);
    await page.click("#xReset");
    assert.deepEqual(await page.evaluate(()=>expressionModel.state),{part:"brow",strength:.9,lines:0,muscle:false,playing:false});
    if(timed && width===1250){
      const session=await page.context().newCDPSession(page);
      for(const rate of [1,4]){
        await session.send("Emulation.setCPUThrottlingRate",{rate});
        const ms=await page.evaluate(()=>{
          const {step,draw,cam}=expressionModel;
          for(let i=0;i<30;i++) draw();
          expressionModel.state.playing=true;
          const start=performance.now();
          for(let i=0;i<120;i++){cam.yaw+=3;step(.033,.033);draw()}
          return (performance.now()-start)/120;
        });
        console.log("expression",rate+"×",ms.toFixed(2),"ms/frame");
        assert(ms<=(rate===1?4:12));
      }
    }
    await page.close();
    assert.deepEqual(errors,[]);
  }
}

async function checkSupport(browser,base,dir,timed){
  const files=["head","support"];
  const sizes=await Promise.all(files.map(async name=>(await readFile(new URL("../skin/"+name+".js",import.meta.url))).length));
  assert(sizes[0]+sizes[1]<60000);
  for(const width of [1250,390]){
    const errors=[];
    const page=await browser.newPage({viewport:{width,height:width===390?1450:1120},reducedMotion:"reduce",colorScheme:width===390?"dark":"light"});
    page.on("pageerror",e=>errors.push(e.stack));
    page.setDefaultTimeout(5000);
    await page.goto(base+"/skin/support.html");
    await page.waitForFunction(()=>window.supportModel?.right.visible&&supportModel.left.mesh.sp[0]);
    assert(await page.isDisabled("#sSpin"));
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    const shot=async label=>{
      await page.evaluate(()=>supportModel.draw());
      await page.screenshot({path:join(dir,"support-"+label+"-"+width+".png"),fullPage:true});
    };
    await shot("combined");
    const sheet=await page.evaluate(()=>{
      const {left,right,cam,draw,focusPart}=supportModel;
      const c=document.createElement("canvas"),ctx=c.getContext("2d");
      const {width:w,height:h}=left.node;c.width=w*4;c.height=h*4;
      for(const [row,key] of ["skin","fat","tissue","bone"].entries()){
        focusPart(key);
        for(const [col,yaw] of [0,-35,-78,180].entries()){
          cam.yaw=yaw;draw();
          if(!right.mesh.sp.every(Number.isFinite)) throw Error("projection");
          ctx.drawImage(right.node,col*w,row*h);
        }
        document.getElementById("sMatch").click();draw();
        if(!left.mesh.hp.every((v,i)=>v===right.mesh.hp[i])||left.node.toDataURL()!==right.node.toDataURL()) throw Error(key+" mismatch");
        document.querySelector("[data-support=all]").click();
      }
      return {data:c.toDataURL(),faces:2*left.mesh.drawItems.length};
    });
    console.log("facial support",width,sheet.faces,"faces");
    assert(sheet.faces<=5000);
    await writeFile(join(dir,"support-turn-"+width+".png"),Buffer.from(sheet.data.split(",")[1],"base64"));
    await page.click("[data-support-layer=fat]");
    await shot("fat");
    await page.click("[data-support=jaw]");
    await shot("jaw");
    assert(await page.evaluate(async()=>{
      const {left:{node},draw}=supportModel;draw();const quick=node.toDataURL();
      await new Promise(done=>setTimeout(done,600));
      // A small phone canvas is already drawn at its full size.
      return node.width<=168||node.toDataURL()!==quick;
    }),"sharp when still");
    await page.locator("#sA").press("ArrowRight");
    assert.equal(await page.evaluate(()=>supportModel.cam.yaw),8);
    await page.click("#sMatch");
    const shape=key=>page.evaluate(k=>Array.from(supportModel[k].mesh.hp),key);
    const ref=await shape("left");
    for(const id of ["Fat","Bone","Tissue"]){
      await page.locator("#s"+id).fill("0");
      assert.deepEqual(await shape("left"),ref);
      assert.notDeepEqual(await shape("right"),ref);
      await page.click("#sMatch");
      assert.deepEqual(await shape("right"),ref);
    }
    await page.click("#sReset");
    assert.deepEqual(await page.evaluate(()=>supportModel.state),{fat:1,bone:1,tissue:1,layer:"skin"});
    if(timed && width===1250){
      const session=await page.context().newCDPSession(page);
      for(const rate of [1,4]){
        await session.send("Emulation.setCPUThrottlingRate",{rate});
        const ms=await page.evaluate(()=>{
          const {step,draw,cam}=supportModel;
          for(let i=0;i<30;i++) draw();

          const start=performance.now();
          for(let i=0;i<120;i++){cam.yaw+=3;step(.033,.033);draw()}
          return (performance.now()-start)/120;
        });
        console.log("support",rate+"×",ms.toFixed(2),"ms/frame");
        assert(ms<=(rate===1?4:12));
      }
    }
    await page.close();
    assert.deepEqual(errors,[]);
  }
}

async function checkIngredients(browser,base,dir,timed){
  assert((await readFile(new URL("../skin/ingredients.js",import.meta.url))).length<60000);
  for(const width of [1250,390]){
    const errors=[];
    const page=await browser.newPage({viewport:{width,height:width===390?1450:1050},reducedMotion:"reduce",colorScheme:width===390?"dark":"light"});
    page.on("pageerror",e=>errors.push(e.stack));
    page.setDefaultTimeout(5000);
    await page.goto(base+"/skin/ingredients.html");
    await page.waitForFunction(()=>window.ingredientModel?.layers[0].mesh.sp[0]);
    assert(await page.isDisabled("#inSpin"));
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.screenshot({path:join(dir,"ingredients-retinoid-"+width+".png"),fullPage:true});
    const sheet=await page.evaluate(()=>{
      const {node,cam,draw,layers,state}=ingredientModel;
      const c=document.createElement("canvas"),ctx=c.getContext("2d");
      c.width=node.width*4;c.height=node.height*5;
      const source=new Set(),risks=new Set(),studies=new Set();
      for(const [row,key] of ["retinoid","ascorbic","b3","ha","aha"].entries()){
        document.querySelector('[data-active="'+key+'"]').click();
        if(state.kind!==key||!state.show) throw Error(key);
        source.add(document.querySelector("#inSource").href);
        risks.add(document.querySelector("#inSafety").textContent);
        studies.add(document.querySelector("#inEvidence").textContent);
        draw();const before=node.toDataURL();
        document.querySelector("#inShow").click();draw();
        if(before===node.toDataURL()) throw Error(key+" marker missing");
        ctx.drawImage(node,0,row*node.height);
        document.querySelector("#inShow").click();
        for(const [col,[yaw,pitch]] of [[-20,19],[70,48],[180,-30]].entries()){
          cam.yaw=yaw;cam.pitch=pitch;draw();
          if(layers.some(l=>!l.mesh.sp.every(Number.isFinite))) throw Error("projection");
          ctx.drawImage(node,(1+col)*node.width,row*node.height);
        }
      }
      if([source,risks,studies].some(s=>s.size!==5)) throw Error("ingredient copy");
      return {data:c.toDataURL(),faces:layers.reduce((n,l)=>n+l.mesh.drawItems.length,0)};
    });
    console.log("ingredients",width,sheet.faces,"faces");
    assert(sheet.faces<=5000);
    await writeFile(join(dir,"ingredients-turn-"+width+".png"),Buffer.from(sheet.data.split(",")[1],"base64"));
    await page.click("[data-active=ha]");
    await page.click("#inSplit");
    assert(await page.evaluate(()=>{
      const [a,b,c]=ingredientModel.layers.map(l=>l.mesh.hp);
      return a[7]===b[1]&&b[7]===c[1];
    }));
    await page.screenshot({path:join(dir,"ingredients-ha-"+width+".png"),fullPage:true});
    await page.locator("#inCut").press("ArrowRight");
    assert.equal(await page.evaluate(()=>ingredientModel.cam.yaw),-12);
    await page.click("#inReset");
    assert.deepEqual(await page.evaluate(()=>ingredientModel.state),{kind:"retinoid",split:true,show:true});
    if(timed && width===1250){
      const session=await page.context().newCDPSession(page);
      for(const rate of [1,4]){
        await session.send("Emulation.setCPUThrottlingRate",{rate});
        const ms=await page.evaluate(()=>{
          const {step,draw,cam}=ingredientModel;
          for(let i=0;i<30;i++) draw();

          const start=performance.now();
          for(let i=0;i<120;i++){cam.yaw+=3;step(.033,.033);draw()}
          return (performance.now()-start)/120;
        });
        console.log("ingredient",rate+"×",ms.toFixed(2),"ms/frame");
        assert(ms<=(rate===1?4:12));
      }
    }
    await page.close();
    assert.deepEqual(errors,[]);
  }
}

// Each card gives its verdict and turns the figure to the evidence.
async function checkMyths(browser,base){
  const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:"reduce"});
  const errors=[];
  page.on("pageerror",e=>errors.push(e.stack));
  page.setDefaultTimeout(5000);
  const state=model=>page.evaluate(m=>window[m].state,model);
  for(const [file,model,part,found,other,truths,shows] of [
    ["acne","acneModel","pdetail","gland","hair",[0,1,1],[s=>s.kind==="open",s=>s.kind==="closed",s=>s.kind==="clear"&&s.oil===2]],
    ["pigment","pigmentModel","cell","source","target",[0,0,1],[s=>s.kind==="base"&&s.tone===4,s=>s.kind==="sun"&&s.tone===2,s=>s.kind==="mark"]],
    ["ingredients","ingredientModel","","","",[1,0,0],[s=>s.kind==="aha",s=>s.kind==="b3",s=>s.kind==="retinoid"]],
    ["hormones","hormoneModel","hpart","gland","vessel",[1,0,0],[s=>s.index===80&&!s.flush,s=>s.flush&&s.index===80,s=>s.dry&&!s.flush&&s.index===80]]
  ]){
    await page.goto(base+"/skin/"+file+".html");
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),file);
    for(let i=0;i<3;i++){
      // The first answer is wrong, the others right.
      await page.click("[data-myth='"+(i?truths[i]:1-truths[i])+"']");
      assert.match(await page.textContent("#myth"),new RegExp("^"+(i?"Yes, it is ":"It is ")+(truths[i]?"true":"a myth")));
      assert(shows[i](await state(model)),file+" "+i);
      if(i===2&&!part) assert.match(await page.textContent("#myth"),/You got 2 of 3/);
      await page.click("#mythNext");
    }
    if(part){
      // The last card asks for a part. A wrong one leaves it open.
      assert.match(await page.textContent("#myth"),/^Find it/);
      await page.click(`[data-${part}=${other}]`);
      assert.match(await page.textContent("#myth"),/^That is the/);
      assert(await page.isHidden("#mythNext"));
      await page.click(`[data-${part}=${found}]`);
      assert.match(await page.textContent("#myth"),/^Yes, the .*You got 2 of 4 first time/);
      await page.click("#mythNext");
    }
    assert.match(await page.textContent("#myth"),/^True or myth/);
  }
  assert.deepEqual(errors,[]);
  await page.close();
}

// Tapping a part names it and presses its button. Pulling a fold lifts both.
async function checkTouch(browser,base){
  const page=await browser.newPage({viewport:{width:1160,height:900}});
  const errors=[];
  page.on("pageerror",e=>errors.push(e.stack));
  page.setDefaultTimeout(5000);
  // Hover over the figure in a grid until the tag names the wanted part, then tap.
  const tap=async(canvas,name)=>{
    await page.locator(canvas).scrollIntoViewIfNeeded();
    const at=await page.evaluate(([canvas,name])=>{
      const node=document.querySelector(canvas),r=node.getBoundingClientRect(),tag=node.parentNode.querySelector(".touchTag");
      for(let y=r.top+8;y<r.bottom;y+=8) for(let x=r.left+8;x<r.right;x+=8){
        node.dispatchEvent(new PointerEvent("pointermove",{clientX:x,clientY:y,pointerId:9,isPrimary:true}));
        if(!tag.hidden&&tag.textContent===name) return [x,y];
      }
    },[canvas,name]);
    assert(at,name+" can be found");
    await page.mouse.click(...at);
    assert.equal(await page.locator(canvas+"~.touchTag").textContent(),name);
  };
  const pressed=selector=>page.getAttribute(selector,"aria-pressed");
  // On a touchscreen the name stays after the finger has lifted.
  const phone=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  const hand=await phone.newPage();
  await hand.goto(base+"/skin/acne.html");
  await hand.locator("#pCut").scrollIntoViewIfNeeded();
  await hand.waitForFunction(()=>acneModel.tissue.sp[0]);
  const cut=await hand.locator("#pCut").boundingBox();
  await hand.touchscreen.tap(cut.x+cut.width*.65,cut.y+cut.height*.52);
  await hand.waitForTimeout(200);
  assert.equal(await hand.locator("#pCut~.touchTag:not([hidden])").textContent(),"Oil gland");
  await phone.close();
  await page.goto(base+"/skin/acne.html");
  await tap("#pCut","Hair");
  assert.equal(await pressed("[data-pdetail=hair]"),"true");
  await tap("#pCut","Oil gland");
  assert.equal(await pressed("[data-pdetail=gland]"),"true");
  await page.click("[data-pore=inflamed]");
  await page.waitForFunction(()=>acneModel.tissue.hp[1]===Math.fround(1+33/200));
  await tap("#pCut","Immune cells");
  await page.goto(base+"/skin/pigment.html");
  const pixels=()=>page.evaluate(()=>{pigmentModel.draw();return pigmentModel.node.toDataURL()});
  await page.click("#mPlay");
  const calm=await pixels();
  await tap("#mCut","Shine UV");
  await page.waitForTimeout(700);
  assert(await pixels()!==calm,"UV shows");
  await page.waitForTimeout(2300);
  assert(await pixels()===calm,"UV ends");
  await tap("#mCut","Keratinocyte");
  assert.equal(await pressed("[data-cell=target]"),"true");
  await page.goto(base+"/skin/redness.html");
  await tap("#rCut","Cool the skin");
  assert.equal(await page.evaluate(()=>rednessModel.state.heat),false);
  await tap("#rCut","Capillary loop");
  await tap("#rCut","Epidermis");
  assert.equal(await pressed("[data-rpart=barrier]"),"true");
  await page.goto(base+"/skin/hormones.html");
  for(const [name,key] of [["Sweat gland","gland"],["Blood vessel","vessel"],["Collagen","collagen"],["Outer layer","surface"]]){
    await tap("#hSkin",name);
    assert.equal(await pressed("[data-hpart="+key+"]"),"true");
  }
  await page.goto(base+"/skin/elasticity.html");
  await page.waitForFunction(()=>elasticityModel.right.mesh.sp[0]);
  for(const [side,mode] of [["left","age"],["right","age"],["left","firm"]]){
    await page.click(`[data-elastic=${mode}]`);
    await page.locator("#elLoad").fill("2");
    const crest=()=>page.evaluate(side=>{
      elasticityModel.draw();
      const {node,mesh}=elasticityModel[side],r=node.getBoundingClientRect(),i=mesh.n-4,s=mesh.sp;
      return [r.left+(s[i]+s[i+2])/2,r.top+(s[i+1]+s[i+3])/2];
    },side);
    const from=await crest(),yaw=await page.evaluate(()=>elasticityModel.cam.yaw);
    await page.mouse.move(...from);await page.mouse.down();
    await page.mouse.move(from[0]+4,from[1]-30,{steps:4});
    const to=await crest();
    assert(Math.abs(from[1]-30-to[1])<3,"the fold follows the finger "+side+" "+mode+" "+(from[1]-to[1]));
    await page.mouse.up();
    assert(await page.evaluate(()=>elasticityModel.state.playing));
    assert.equal(await page.evaluate(()=>elasticityModel.cam.yaw),yaw);
  }
  // Every block has something to show from every side: no side or underside is one flat colour.
  await page.setViewportSize({width:1250,height:900});
  for(const file of ["index","care","radiance","elasticity","pigment","redness","hormones","ingredients","acne"]){
    await page.goto(base+"/skin/"+file+".html");
    await page.waitForTimeout(300);
    const flat=await page.evaluate(()=>{
      const m=window[Object.getOwnPropertyNames(window).find(k=>/(Model|skinComparison)$/.test(k)&&window[k]?.cam)],c=m.node||document.querySelector("#leftSkin,.pair canvas,canvas[id$=Left],canvas[id$=A]");
      const paint=()=>m.draw?m.draw():m.left.draw(),bad=[];
      for(const [yaw,pitch] of [[0,18],[90,18],[180,18],[270,18],[-25,80],[-25,-75]]){
        m.cam.yaw=yaw;m.cam.pitch=pitch;paint();
        const d=c.getContext("2d").getImageData(0,0,c.width,c.height).data,seen=new Map;let n=0;
        for(let i=0;i<d.length;i+=16) if(d[i+3]>250){const k=d[i]<<16|d[i+1]<<8|d[i+2];seen.set(k,(seen.get(k)||0)+1);n++}
        const most=Math.max(...seen.values())/n;
        if(!n||most>.3) bad.push([yaw,pitch,n,+most.toFixed(2)]);
      }
      return bad;
    });
    assert.deepEqual(flat,[],file+" has a blank side");
  }
  // From below, a pigment cell can be tapped, and the button says the same.
  await page.goto(base+"/skin/pigment.html");
  await page.locator('[data-mview="bottom"]').click();
  assert.match(await page.locator("#mKey").textContent(),/epidermal melanin unit/);
  await page.locator('[data-mview="0"]').click();
  assert.match(await page.locator("#mKey").textContent(),/^The brown/);
  // On a phone these two start below the screen. They are painted before they are seen.
  await page.setViewportSize({width:390,height:500});
  for(const [file,canvas] of [["pigment","#mCut"],["redness","#rCut"]]){
    await page.goto(base+"/skin/"+file+".html");
    assert(await page.evaluate(q=>document.querySelector(q).getBoundingClientRect().top>innerHeight,canvas));
    await page.waitForFunction(q=>{
      const c=document.querySelector(q);
      return c.getContext("2d").getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v);
    },canvas);
  }
  assert.deepEqual(errors,[]);
  await page.close();
}
