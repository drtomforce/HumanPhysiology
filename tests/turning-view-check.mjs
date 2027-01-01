// Run with node tests/turning-view-check.mjs [pancreas spleen ears eyes gut muscles skin throat] [--mobile].
// Most 3D figures turn by themselves, so a reader meets the turning view first. It is painted by a faster
// renderer that coarsens in two steps when frames stay slow. At a pixel ratio of 2, each step must look like the
// figure at rest at the same angle, stopping must bring the full picture back, and an export must never be coarse.
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const all=["throat","skin","muscles","pancreas","spleen","ears","eyes","gut"];
const args=process.argv.slice(2), wanted=args.filter(a=>all.includes(a)), pages=wanted.length?wanted:all;
const widths=args.includes("--mobile")?[390]:[1280,390];
// For each step: the share of drawn pixels that may differ by more than 24 of 255 levels, and the mean shift of a
// colour. The thin tubes of the splenic slits set the limits of steps 2 and 3.
const LIMITS=[[2,1.5],[22,3.5],[30,5]];

// Runs in the page: [share of drawn pixels that differ, largest mean shift of a channel]
async function compare(pngs){
  const [a,b]=await Promise.all(pngs.map(async url=>{
    const image=new Image(); image.src=url; await image.decode();
    const c=document.createElement("canvas"); c.width=image.width; c.height=image.height;
    const g=c.getContext("2d"); g.fillStyle="#fff"; g.fillRect(0,0,c.width,c.height); g.drawImage(image,0,0);
    return g.getImageData(0,0,c.width,c.height).data;
  }));
  let drawn=0, off=0; const shift=[0,0,0];
  for(let i=0;i<a.length;i+=4){
    if(Math.min(a[i],a[i+1],a[i+2],b[i],b[i+1],b[i+2])>250) continue;
    drawn++; let most=0;
    for(let k=0;k<3;k++){ const d=b[i+k]-a[i+k]; shift[k]+=d; most=Math.max(most,Math.abs(d)); }
    if(most>24) off++;
  }
  return [100*off/drawn,Math.max(...shift.map(s=>Math.abs(s/drawn)))];
}

const once=(html,from,to)=>{ assert.equal(html.split(from).length,2,"Review the hook: "+from); return html.replace(from,to); };
const browser=await chromium.launch();
try{
  for(const width of widths) for(const name of pages){
    let html=await readFile(new URL("../organs/"+name+".html",import.meta.url),"utf8");
    html=once(html,"  modelLabels(model,Object.fromEntries","  node.testView={cam,model,draw,setSpin};\n  modelLabels(model,Object.fromEntries");
    html=once(html,"const detail=active ? tier : 0;","const detail=active ? window.tier : 0;");   // whatever the speed of this machine
    const page=await browser.newPage({viewport:{width,height:900},deviceScaleFactor:2,isMobile:width<500,hasTouch:width<500,reducedMotion:"reduce"});
    const errors=[]; page.on("pageerror",e=>errors.push(e.message));
    await page.route("**/*",r=>r.request().url().endsWith(name+".html")?r.fulfill({contentType:"text/html",body:html}):r.abort());
    await page.addInitScript(()=>{
      localStorage.setItem("hp.guide",JSON.stringify({seen:true,view:"full"}));
      window.requestAnimationFrame=()=>1;   // the simulation stands still
    });
    await page.goto("http://127.0.0.1/organs/"+name+".html");
    const ids=await page.evaluate(()=>[...document.querySelectorAll("canvas")].filter(n=>n.testView).map(n=>n.id));
    assert.ok(ids.length,name+" has 3D figures");
    for(const id of ids){
      const shots=await page.evaluate(async id=>{
        const n=document.getElementById(id), {cam,draw,setSpin,model}=n.testView, out={}, faces=()=>model.meshes.reduce((s,m)=>s+m.faces.length,0);
        const paint=()=>{ n.getContext("2d").lineDashOffset=0; draw(); return n.toDataURL(); };   // clears the mark of steady()
        n.scrollIntoView({block:"center",behavior:"instant"}); n.__fit();
        setSpin(false); paint(); const home=cam.yaw;
        cam.yaw=home+28; out.rest=paint(); out.faces=faces();
        setSpin(true);
        for(const tier of [1,2,3]){
          window.tier=tier;
          for(const d of [10,19,28]){ cam.yaw=home+d; out[tier]=paint(); }
          if(cam.detail!==tier) throw Error(id+" did not turn in step "+tier);
        }
        cam.yaw=home+20; paint(); cam.yaw=home+28;
        window.__exportDpr=2; n.__fit(); paint();
        if(cam.detail || faces()!==out.faces) throw Error(id+" would export its coarse view");
        delete window.__exportDpr; n.__fit();
        setSpin(false); model.invalidateLabels(); out.again=paint();
        return out;
      },id);
      assert.ok(shots.again===shots.rest,`${id} at ${width}: the picture at rest comes back unchanged`);
      for(const tier of [1,2,3]){
        const [share,shift]=await page.evaluate(compare,[shots.rest,shots[tier]]), [most,tint]=LIMITS[tier-1];
        assert.ok(share<=most && shift<=tint,`${id} at ${width}, step ${tier}: ${share.toFixed(1)}% of pixels differ, colours shift by ${shift.toFixed(1)}`);
      }
    }
    assert.deepEqual(errors,[]);
    await page.close();
    console.log("ok",name,width,ids.join(" "));
  }
}finally{ await browser.close(); }
