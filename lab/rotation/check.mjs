// Compare actual canvas pixels at the same angles before and after a turn,
// and the turning frames of every tier with the live figure at rest.
// Share of the figure's pixels that may differ by more than 24 of 255 levels,
// and the mean shift of a colour channel, in tiers 1, 2 and 3.
// The thin tubes of the splenic slits set the limits of the coarser tiers.
const LIMITS=[[2,1.5],[22,3.5],[30,5]];
import {candidate,pages} from "./candidate.mjs";
import {readFile,mkdtemp,writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {createRequire} from "node:module";
import assert from "node:assert/strict";
const {chromium}=createRequire(import.meta.url)("playwright");
const dir=await mkdtemp(join(tmpdir(),"rotation-frames-"));
console.log(dir);
const browser=await chromium.launch();
const mobile=process.argv.includes("--mobile");
const labelsOnly=process.argv.includes("--labels");
const args=process.argv.slice(2).filter(a=>a!=="--mobile" && a!=="--labels");

// Runs in the page: [share of drawn pixels that differ, largest mean shift of a channel].
async function compare(pngs){
  const [a,b]=await Promise.all(pngs.map(async png=>{
    const image=new Image();
    image.src="data:image/png;base64,"+png;
    await image.decode();
    const c=document.createElement("canvas");
    c.width=image.width; c.height=image.height;
    const g=c.getContext("2d");
    g.fillStyle="#fff"; g.fillRect(0,0,c.width,c.height);
    g.drawImage(image,0,0);
    return g.getImageData(0,0,c.width,c.height).data;
  }));
  let drawn=0, off=0;
  const shift=[0,0,0];
  for(let i=0;i<a.length;i+=4){
    if(Math.min(a[i],a[i+1],a[i+2],b[i],b[i+1],b[i+2])>250) continue;
    drawn++;
    let most=0;
    for(let k=0;k<3;k++){ const d=b[i+k]-a[i+k]; shift[k]+=d; most=Math.max(most,Math.abs(d)); }
    if(most>24) off++;
  }
  return [100*off/drawn,Math.max(...shift.map(s=>Math.abs(s/drawn)))];
}

// Evaluate the live layout on the exact same projected meshes. Comparing
// different builds directly would also compare their adaptive geometry.
function instrumentLabels(src,html){
  const start=src.indexOf("  function layout(w,h){",src.indexOf("function modelLabels("));
  const end=src.indexOf("  model.draw=()=>{",start);
  assert.ok(start>=0 && end>start);
  const reference=src.slice(start,end).replace("function layout(","function referenceLayout(");
  const hook="      layout(w,h-(model.foot||0));";
  assert.equal(html.split(hook).length,2);
  // The reference layout must not share the new bounding-box shortcut.
  // Check the actual painter order, including marker ties, before rasterizing.
  const sort="if(cam.detail && cam.fibres) orderFibres(items);";
  assert.equal(html.split(sort).length,2);
  html=html.replace(sort,`if(cam.detail && cam.fibres){
      const expected=items.slice().sort((a,b)=>a.z-b.z);
      orderFibres(items);
      if(items.some((it,i)=>it!==expected[i])) throw Error("Fibre depth order changed");
      if(items.some(it=>it.t ? !it.disc : it.f.length!==4 || it.sp!==it.m.sp))
        throw Error("Unexpected fibre geometry");
      ctx.canvas.checkedOrder++;
    }`)
    .replace("if(faceItems.length>100", "if(!cam.reference && faceItems.length>100")
    .replace("if(fibreBounds && (x<","if(fibreBounds && !cam.reference && (x<");
  return html.replace("  function layout(w,h){",()=>reference+"  function layout(w,h){")
    .replace(hook,hook+`
      if(cam.detail){
        const snapshot=()=>JSON.stringify(labels.filter(l=>l.shown).map(l=>
          [l.id,l.text,l.x,l.y,l.left,l.right,l.cy]));
        const moving=snapshot();
        if(cam.fibres) cam.reference=true;
        referenceLayout(w,h-(model.foot||0));
        if(cam.fibres) cam.reference=false;
        if(snapshot()!==moving) throw Error(node.id+" label mismatch at "+cam.yaw+", "+cam.pitch);
        node.checkedLayouts++;
      }`);
}

try{
  for(const name of args.length?args:pages){
    const src=await readFile(new URL("../../organs/"+name+".html",import.meta.url),"utf8");
    const reference={};
    for(const version of labelsOnly?["candidate"]:["original","candidate"]){
      const page=await browser.newPage({deviceScaleFactor:2,viewport:{width:mobile?390:1280,height:900},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
      const errors=[];
      page.on("pageerror",e=>errors.push(e.message));
      let html=(version==="original"?src:candidate(name,src)).replace(
        "  modelLabels(model,Object.fromEntries", "  node.testView={cam,model,draw,setSpin};\n  modelLabels(model,Object.fromEntries");
      if(version==="candidate"){
        // Hold a tier, whatever the speed of this machine.
        const pace="const detail=active ? tier : 0;";
        assert.equal(html.split(pace).length,2);
        html=html.replace(pace,"const detail=active ? window.tier||1 : 0;");
      }
      if(name==="muscles" && version==="candidate"){
        html=html.replace("return {node,model,cam,setCut,show,draw,refresh,visible",
          "return node.figure={node,model,cam,setCut,show,draw,refresh,visible")
          .replace("    o.animate(dt);","    o.animate(dt); node.steps=(node.steps||0)+1;");
        html=html.replace("raster.putImageData(buffer,0,0);",
          "if(items.some(it=>it.disc)) ctx.canvas.drewDiscs=true; raster.putImageData(buffer,0,0);");
      }
      if(labelsOnly) html=instrumentLabels(src,html);
      await page.route("**/*",route=>route.request().url().endsWith(name+".html")
        ? route.fulfill({contentType:"text/html",body:html}) : route.abort());
      await page.addInitScript(()=>{
        localStorage.setItem("hp.guide",JSON.stringify({seen:true,view:"full"}));
        // Both pages start from the same simulation time.
        window.requestAnimationFrame=()=>1;
        // Give the simulated cells in both pages the same initial positions.
        let seed=2654435769;
        Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      });
      await page.goto("http://127.0.0.1/organs/"+name+".html");
      const ids=await page.evaluate(()=>Array.from(document.querySelectorAll("canvas")).filter(n=>n.testView).map(n=>n.id));
      assert.ok(ids.length,name+" has no figures");
      for(const id of ids){
        await page.evaluate(id=>{
          const node=document.getElementById(id);
          node.scrollIntoView({block:"center",behavior:"instant"});
          node.__fit();
          const {draw,cam,setSpin}=node.testView;
          setSpin(false); draw();
          node.home=cam.yaw;
        },id);
        if(labelsOnly){
          const checked=await page.evaluate(id=>{
            const n=document.getElementById(id), {cam,draw,setSpin,model}=n.testView;
            const ctx=n.getContext("2d");
            setSpin(true);
            n.checkedLayouts=n.checkedOrder=0;
            for(let i=1;i<=24;i++){
              cam.yaw=n.home+15*i;
              cam.pitch=45*Math.sin(i*Math.PI/12);
              if(i===12) model.rebuild?.();
              ctx.lineDashOffset=0;
              draw();
            }
            setSpin(false);
            if(/^(muscle|sarcomere)3d$/.test(id) && n.checkedOrder!==24)
              throw Error(id+" missing depth comparisons");
            return n.checkedLayouts;
          },id);
          assert.equal(checked,24,id+" missing comparisons");
          continue;
        }
        const states=["home",...(version==="original"?["rest"]:["turn1","turn2","turn3","rest"]),"export"];
        if(["slits3d","eye3d","ear3d","muscle3d","sarcomere3d"].includes(id)) states.push("selectedExport","selectedRest");
        for(const state of states){
          let png=await page.evaluate(async ({id,state})=>{
            const n=document.getElementById(id), {cam,draw,setSpin}=n.testView;
            if(state==="rest" && !("detail" in cam)){
              // The live voice box is coarse until it has settled after a turn.
              cam.yaw=n.home+28; n.getContext("2d").lineDashOffset=0; draw();
            }
            if(state.startsWith("turn")){
              window.tier=+state[4];
              setSpin(true);
              for(let i=1;i<=4;i++){
                cam.yaw=n.home+i*7;
                n.getContext("2d").lineDashOffset=0;
                draw();
              }
            }
            if(state.startsWith("turn") && /^(muscle|sarcomere)3d$/.test(id) && "detail" in cam && !n.drewDiscs)
              throw Error(id+" did not draw markers in the moving buffer");
            if(state==="selectedExport"){
              // Exercise selection and a geometry rebuild during motion. The compact
              // projection must not leak into an export, even with Spin still on.
              const part={slits3d:"macrophage",eye3d:"lens",ear3d:"pinna",muscle3d:"fascicle",sarcomere3d:"actin"}[id];
              const {model}=n.testView;
              setSpin(true);
              cam.yaw+=12; draw();
              model.focusPart(part);
              model.rebuild();
              cam.yaw+=7; draw();
              if("detail" in cam && !cam.detail) throw Error(id+" did not enter motion mode");
            }
            if(state==="rest" || state==="selectedRest") setSpin(false);
            if(state==="export" || state==="selectedExport"){ window.__exportDpr=2; n.__fit(); }
            if(!state.startsWith("turn")){
              await new Promise(resolve=>setTimeout(resolve,220));
              n.getContext("2d").lineDashOffset=0;
              draw();
              if(cam.detail) throw Error(id+" did not restore full detail");
            }
            if((id==="eye3d" || id==="sarcomere3d") && "detail" in cam){
              const {model}=n.testView;
              const faces=model.meshes.reduce((sum,m)=>sum+m.faces.length,0);
              // Simulation time is frozen. Swapping geometry must preserve
              // every structure and the position and identity of each head.
              // The compact eye uses the existing mobile count of zonule
              // strands. Check its part names and all sarcomere mesh counts.
              const names=model.meshes.map(m=>m.part);
              const parts=JSON.stringify((id==="eye3d"?[...new Set(names)]:names).sort());
              const heads=JSON.stringify(model.bridges?.map(m=>[m.which,...m.tip]));
              if(state==="home"){
                n.fullFaces=faces;
                n.parts=parts;
                n.heads=heads;
              }
              if(parts!==n.parts) throw Error(id+" changed structures in "+state);
              if(heads!==n.heads) throw Error(id+" changed myosin heads in "+state);
              // Only the slowest tier of the eye takes simpler meshes.
              if(state==="turn3" && id==="eye3d"){
                if(faces>=n.fullFaces) throw Error(id+" did not simplify");
              }else if(faces!==n.fullFaces) throw Error(id+" unexpected geometry in "+state);
            }
            const result=n.toDataURL();
            if(state==="export" || state==="selectedExport"){ delete window.__exportDpr; n.__fit(); }
            return result.split(",")[1];
          },{id,state});
          const key=id+"-"+state;
          await writeFile(join(dir,key+"-"+version+".png"),Buffer.from(png,"base64"));
          // The live larynx retains turn-resolution label positions.
          // Keep the raw frame and compare the unmodified candidate against
          // a fresh full-resolution layout at the same camera angle.
          if(version==="original" && key==="larynx3d-rest"){
            const fresh=await page.evaluate(id=>{
              const n=document.getElementById(id);
              n.testView.model.invalidateLabels();
              n.getContext("2d").lineDashOffset=0;
              n.testView.draw();
              return n.toDataURL().split(",")[1];
            },id);
            if(fresh!==png) console.log(key,"live label refresh changed pixels");
            await writeFile(join(dir,key+"-refreshed.png"),Buffer.from(fresh,"base64"));
            png=fresh;
          }
          if(version==="original") reference[key]=png;
          else if(!state.startsWith("turn")) assert.ok(reference[key]===png,key+" changed");
          else{
            const [share,shift]=await page.evaluate(compare,[reference[id+"-rest"],png]);
            const [most,tint]=LIMITS[state[4]-1];
            console.log(key,share.toFixed(1)+"% differ",shift.toFixed(2),"mean shift");
            assert.ok(share<=most && shift<=tint,key+" does not look like the live figure at rest");
          }
        }
      }
      if(!labelsOnly && name==="muscles" && version==="candidate"){
        for(const id of ids){
          await page.evaluate(id=>{
            const n=document.getElementById(id);
            n.scrollIntoView({block:"center",behavior:"instant"});
            const {model,tick}=n.figure, draw=model.draw;
            let calls=0;
            model.draw=()=>{ calls++; draw(); };
            const send=(type,clientX)=>n.dispatchEvent(new PointerEvent(type,{isPrimary:true,pointerId:17,clientX}));
            send("pointerdown",50);
            calls=n.steps=0;
            send("pointermove",60);
            tick(.016,.016);
            if(calls!==1 || n.steps!==1) throw Error(id+" drag must paint once and advance simulation");
            tick(.016,.016);
            if(calls!==2 || n.steps!==2) throw Error(id+" missed tick during hold");
            send("pointermove",70);
            n.width=n.width;
            tick(.016,.016);
            if(calls!==4 || !n.getContext("2d").lineDashOffset) throw Error(id+" missed canvas reset");
            send("pointerup",70);
            model.draw=draw;
          },id);
          await page.waitForFunction(id=>document.getElementById(id).figure.cam.detail===0,id,{polling:50,timeout:2000});
        }
      }
      assert.deepEqual(errors,[]);
      await page.close();
      console.log(version,ids.join(" "));
    }
  }
}finally{await browser.close()}
