// Alternate two staged builds over the same camera angles. This isolates
// rendering cost from animation timing and the existing 30 Hz redraw limit.
import {readFile} from "node:fs/promises";
import {join} from "node:path";
import {createRequire} from "node:module";
import assert from "node:assert/strict";
const {chromium}=createRequire(import.meta.url)("playwright");
const mobile=process.argv.includes("--mobile");
const sites=process.argv.slice(2).filter(arg=>arg!=="--mobile");
assert.equal(sites.length,2,"Pass two staged site directories, previous then current");
const browser=await chromium.launch();
async function prepare(site,name,id){
  const source=await readFile(join(site,"organs",name+".html"),"utf8");
  const anchor="  modelLabels(model,Object.fromEntries";
  assert.equal(source.split(anchor).length,2,"Review the figure hook in "+name);
  const html=source.replace(anchor,"  node.testView={cam,model,draw,setSpin};\n"+anchor);
  const timed=html.replace("      layout(w,h-(model.foot||0));",`      const start=performance.now();
      layout(w,h-(model.foot||0));
      node.layoutMs+=performance.now()-start;
      node.layouts++;`);
  assert.notEqual(timed,html,"Review the layout hook in "+name);
  const page=await browser.newPage({viewport:{width:mobile?390:1280,height:900},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
  await page.route("**/*",route=>route.request().url().endsWith(name+".html")
    ? route.fulfill({contentType:"text/html",body:timed}) : route.abort());
  await page.addInitScript(()=>{
    localStorage.setItem("hp.guide",JSON.stringify({seen:true,view:"full"}));
    window.requestAnimationFrame=()=>1;
  });
  await page.goto("http://127.0.0.1/organs/"+name+".html");
  await page.evaluate(id=>{
    const n=document.getElementById(id+"3d");
    n.scrollIntoView({block:"center",behavior:"instant"});
    n.__fit();
    const {cam,model,draw,setSpin}=n.testView;
    setSpin(false);
    draw();
    const home=cam.yaw, g=n.getContext("2d");
    const faces=()=>model.meshes.reduce((sum,m)=>sum+m.faces.length,0);
    const full=faces();
    setSpin(true);
    window.bench=()=>{
      let elapsed=0;
      n.layoutMs=n.layouts=0;
      for(let i=1;i<=40;i++){
        cam.yaw=home+i;
        g.lineDashOffset=0; // clear steady()'s marker to force every redraw
        const start=performance.now();
        draw();
        elapsed+=performance.now()-start;
      }
      return [full,faces(),(elapsed/40).toFixed(2),cam.detail,(n.layoutMs/40).toFixed(3),n.layouts];
    };
  },id);
  const cdp=await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate",{rate:4});
  await page.evaluate(()=>window.bench());
  return page;
}
try{
  console.log("Figure  version  full_faces  moving_faces  ms/redraw  final_detail  layout_ms/redraw  layouts");
  for(const [name,id] of [["eyes","eye"],["muscles","sarcomere"]]){
    const pages=[];
    for(const site of sites) pages.push(await prepare(site,name,id));
    for(let i=0;i<4;i++){
      for(const index of i%2?[1,0]:[0,1]){
        const sample=await pages[index].evaluate(()=>window.bench());
        assert.equal(sample[5],40,"Expected a fresh layout on every turn");
        assert.ok(sample[3],"Motion mode was inactive");
        console.log(id,index?"current":"previous",...sample);
      }
    }
    for(const page of pages) await page.close();
  }
}finally{await browser.close()}
