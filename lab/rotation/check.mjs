// Compare actual canvas pixels at the same angles before and after a turn.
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
const args=process.argv.slice(2);
try{
  for(const name of args.length?args:pages){
    const src=await readFile(new URL("../../organs/"+name+".html",import.meta.url),"utf8");
    const reference={};
    for(const version of ["original","candidate"]){
      const page=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:"reduce"});
      const errors=[];
      page.on("pageerror",e=>errors.push(e.message));
      const html=(version==="original"?src:candidate(name,src)).replace(
        "  modelLabels(model,Object.fromEntries", "  node.testView={cam,model,draw,setSpin};\n  modelLabels(model,Object.fromEntries");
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
        for(const state of ["home","turn","rest","export"]){
          const png=await page.evaluate(async ({id,state})=>{
            const n=document.getElementById(id), {cam,draw,setSpin}=n.testView;
            if(state==="turn"){
              setSpin(true);
              for(let i=1;i<=4;i++){
                cam.yaw=n.home+i*7;
                n.getContext("2d").lineDashOffset=0;
                draw();
              }
            }
            if(state==="rest") setSpin(false);
            if(state==="export"){ window.__exportDpr=2; n.__fit(); }
            if(state!=="turn"){
              await new Promise(resolve=>setTimeout(resolve,220));
              n.getContext("2d").lineDashOffset=0;
              draw();
              if(cam.detail) throw Error(id+" did not restore full detail");
            }
            const result=n.toDataURL();
            if(state==="export"){ delete window.__exportDpr; n.__fit(); }
            return result.split(",")[1];
          },{id,state});
          const key=id+"-"+state;
          await writeFile(join(dir,key+"-"+version+".png"),Buffer.from(png,"base64"));
          if(version==="original") reference[key]=png;
          else if(state!=="turn") assert.ok(reference[key]===png,key+" changed");
        }
      }
      assert.deepEqual(errors,[]);
      await page.close();
      console.log(version,ids.join(" "));
    }
  }
}finally{await browser.close()}
