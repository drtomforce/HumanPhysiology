// Run with node tests/organ3d-views-check.mjs [pancreas spleen ears eyes gut muscles skin throat]. The 2D and 3D figures of these pages
// share their code and their state: switching between them must never reset the simulation, leave the
// hidden figure in the Tab order or in the export menu, or change what the page shows at first.
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
/* panels: how many each section shows at first, [Simple, Full]. For each figure: the 2D node, a part that is only in
   another section of the model [part, section], the page's switch between views and what they are called, and scenarios that
   must change the model. still: it opens without turning. cuts share one 2D picture, each of own has its own, and flatOnly are in 2D alone. */
const PAGES={
  pancreas:{sections:["anatomy","beta","glucose","juice"],panels:[[3,3,2,3],[5,5,4,6]],state:"__pancreas.P",
    figures:{pancreas:{flat:"pancFig",change:["cf","panc","t1d"]}}},
  spleen:{sections:["anatomy","slits","recirc","gc"],panels:[[3,3,3,3],[3,5,5,5]],state:"__spleen.P",
    figures:{spleen:{flat:"anatFig",cuts:["","section","pulp"],own:["node","tree"],reach:["sinus","pulp"],views:["viewSeg","node","tree"],change:["hypersplenism","splenectomy","sickle"]},slits:{flat:"slitFig",change:["splenectomy"]}}},
  ears:{sections:["anatomy","hearing","test","balance"],panels:[[3,2,3,3],[6,4,3,5]],state:"__ears.P",
    figures:{ear:{flat:"earFig",cuts:["","middle","inner"],change:["glue","otoscl","menieres","bppv","implant"]},wave:{flat:"waveChart",change:["presby"]}}},
  eyes:{sections:["anatomy","focus","light","pathways"],panels:[[3,2,2,3],[6,5,6,5]],state:"__eyes.P",
    figures:{eye:{flat:"eyeFig",own:["whole"],change:["cataract"]},pathway:{flat:"pathFig",flatOnly:["side"],change:["pituitary","stroke"]}}},
  gut:{sections:["anatomy","motility","digest","axis"],panels:[[3,2,3,3],[5,6,8,7]],state:"[__gut.P,__gut.SW.t>0]",
    figures:{tract:{flat:"tractFig",cuts:["","stomach","ducts"],reach:["pancDuct","ducts"],change:["gastroparesis","coeliac","cholera"]},
      wall:{flat:"zoomFig",own:["gland","villus"],views:["zoomTools","gland","villus"],moving:true,change:["opioid"]}}},
  /* its scale and shape are checked in muscle-figures-check.mjs. The diagram shows four steps side by side with the filaments, the model names each layer */
  muscles:{sections:["anatomy","contraction","recruitment","energy","joints"],panels:[[3,4,3,2,3],[3,6,6,5,3]],state:"[__muscles.P,__muscles.V]",
    only2d:/^(\d · .*|T-tubule \+ SR|Z|M|I|H|Actin|Myosin|Titin|DHPR → RyR1|Action potential →|[\d.]+ µm)$/, only3d:/^(Myofibril|SR|T-tubule|Perimysium|I band|Z-line|M-line|Titin|RyR1|Troponin|Tropomyosin|Myosin heads)$/,
    figures:{muscle:{flat:"musFig",change:["bedrest","mh"]},sarcomere:{flat:"ecFig",moving:true,change:["mh"]}}},
  /* the block itself is checked in skin-figure-check.mjs. The drawing also magnifies the epidermis and a sweat gland */
  skin:{sections:["anatomy","heat","touch","sun"],panels:[[3,2,3,3],[3,5,8,9]],state:"[__skin.P,__skin.V]",
    only2d:/^(\d · .*|Sweat pore|Melanocyte|Ruffini ending|Free nerve|Apocrine gland|Sympathetic.*|AV anastomosis|Pacinian|Superficial plexus|Meissner|Merkel.*|Granular layer|Spinous layer|Langerhans|Secretory coil|Arteriole|Capillary|[\d.]+ L\/min)$/,
    only3d:/^(Collagen|Deep plexus)$/,
    figures:{skin:{flat:"skinFig",moving:true,change:["eczema"]}}},
  /* the swallow and the larynx are checked in throat-figure-check.mjs and larynx-figure-check.mjs. The X-ray view names fewer parts */
  throat:{sections:["anatomy","swallow","voice","sleep"],panels:[[3,3,3,3],[3,5,5,3]],state:"[__throat.P,__throat.V]",
    only3d:/^(Pharynx|Thyroid cartilage|Hyoid|Hard palate|Cricoid|Arytenoid|Aryepiglottic folds|Tonsil|Jaw|Trachea|Cricothyroid)$/, only2d:/^(Anterior|Posterior|Patient’s .*|Slow.*|Really .*)$/,
    figures:{throat:{flat:"swallowFig",moving:true,change:["choking","stroke"]},larynx:{flat:"glottisFig",moving:true,still:true,change:["choking"]}}}
};
/* what only one projection says: hints and captions in 2D, and the muscle that lies under the eye cut open and seen from above */
const ONLY2D=/^(→.*|Seen from (above|the left)|Right (ear|eye).*|From the stomach|slits between stave cells|with slits about.*|Sphincter|of Oddi|Eyelids shut|Cochlear implant|reflex)$/;
const ONLY3D=/^(Sphincter of Oddi|Inferior rectus)$/;
const wanted=process.argv.slice(2), pages=Object.keys(PAGES).filter(p=>!wanted.length||wanted.includes(p));
const file=name=>readFile(new URL("../organs/"+name+".html",import.meta.url),"utf8");

/* one block of code, a copy on each page */
const blocks=await Promise.all(Object.keys(PAGES).map(async name=>{
  const html=await file(name), a=html.indexOf("/* ===== 3D FIGURE JS · BEGIN"), end="/* ===== 3D FIGURE JS · END ===== */", b=html.indexOf(end);
  assert.ok(a>0 && b>a,name+" has the shared 3D figure code");
  return html.slice(a,b+end.length);
}));
blocks.forEach((b,i)=>assert.ok(b===blocks[0],Object.keys(PAGES)[i]+": the shared 3D figure code differs from the pancreas page's"));

const browser=await chromium.launch();
const server=createServer(async(req,res)=>{
  const name=/^\/organs\/(\w+)\.html/.exec(req.url)?.[1];
  if(!PAGES[name]) return res.writeHead(404).end();
  res.writeHead(200,{"content-type":"text/html; charset=utf-8"});
  res.end(await file(name));
}).listen(0,"127.0.0.1");
await new Promise(r=>server.once("listening",r));

async function check(name,view,width){
  const spec=PAGES[name], page=await browser.newPage({viewport:{width,height:900},isMobile:width<500,hasTouch:width<500});
  const reduced=view==="full" && width===390, at=`${name} ${view} ${width}: `;
  await page.emulateMedia({reducedMotion:reduced?"reduce":"no-preference"});
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.addInitScript(view=>localStorage.setItem("hp.guide",JSON.stringify({seen:true,view})),view);
  await page.goto("http://127.0.0.1:"+server.address().port+"/organs/"+name+".html");
  const click=sel=>page.locator(sel).evaluate(el=>el.click());
  const scenario=async id=>{ await click("[data-alt-scen-toggle]"); await click(`[data-alt-scen="${id}"]`); await page.waitForTimeout(450); };
  const reset=async()=>{ await click("[data-alt-reset]"); await page.waitForFunction(()=>!document.documentElement.classList.contains("gx-focus")); };
  const panels=()=>page.evaluate(ids=>ids.map(id=>[...document.querySelectorAll("#"+id+" .panel")].filter(n=>!n.closest("[hidden]") && n.offsetWidth).length),spec.sections);
  const opening=await panels();
  assert.equal(await page.evaluate(()=>HPGuide.view()),view);
  assert.deepEqual(opening,spec.panels[view==="simple"?0:1],at+"the panels shown at first");
  for(const [id,f] of Object.entries(spec.figures)){
    const canvas=id+"3d", figure=page.locator("#"+canvas), sec=await page.evaluate(id=>document.getElementById(id).closest("[data-section]").id,canvas);
    const projection=async(active,hidden)=>{
      assert.notEqual(await page.locator("#"+active).evaluate(n=>getComputedStyle(n).display),"none",at+active);
      assert.ok(await page.locator("#"+hidden).isHidden(),at+hidden+" is hidden");
      assert.deepEqual(await page.evaluate(ids=>Exporter.figures().map(f=>f.id).filter(k=>ids.includes(k)),[active,hidden]),[active]);
    };
    await projection(canvas,f.flat);
    assert.equal(await page.locator("#"+canvas+"Spin").getAttribute("aria-pressed"),String(!reduced && !f.still),at+"spin follows the motion setting");
    assert.equal(await page.locator(`#${f.flat} [data-part][tabindex="0"]`).count(),0,at+"the hidden figure has no Tab stop");
    /* signs of disease reach the model, and leave with the disease */
    await page.evaluate(()=>OrganPage.set({paused:true}));
    await click("#"+canvas+"Front");
    const pixels=async()=>{   // a figure off screen is not redrawn
      await figure.evaluate(n=>n.scrollIntoView({block:"center",behavior:"instant"}));
      await page.waitForTimeout(350);
      return figure.evaluate(n=>n.toDataURL());
    };
    if(!f.moving && await figure.isVisible()) for(const s of f.change){   // a moving figure shows it over time: see ducts()
      const healthy=await pixels();
      await scenario(s);
      await projection(canvas,f.flat);
      assert.ok(healthy!==await pixels(),at+s+" shows on "+canvas);
      await reset();
      await page.evaluate(()=>OrganPage.set({paused:true}));
      await click("#"+canvas+"Front");
    }
    assert.deepEqual(await panels(),opening,at+"the panels after a reset");
    /* the view: keys, buttons, a tap */
    if(await figure.isVisible()){
      const before=await pixels();
      await figure.press("ArrowRight");
      assert.ok(before!==await pixels(),at+canvas+" turns by keyboard");
    }
    const selected=()=>page.evaluate(sec=>OrganPage.state().sel[sec],sec), select=part=>page.evaluate(([sec,part])=>OrganPage.select(sec,part),[sec,part]);
    const cut=()=>page.evaluate(id=>Exporter.settings().state.views[id],id);
    if(f.reach){
      await select(f.reach[0]);
      assert.equal((await cut()).cut,f.reach[1],at+f.reach[0]+" opens the section that has it");
    }
    if(f.views){
      /* every view is on both figures: changing the view never changes the projection */
      const [tools,...others]=f.views, button=i=>page.locator("#"+tools+" button").nth(i).evaluate(n=>n.click());
      for(const [to,shown,hidden] of [["Flat",f.flat,canvas],["Depth",canvas,f.flat]]){
        await click("#"+canvas+to);
        for(const [i,v] of others.entries()){
          await button(i+1);
          await projection(shown,hidden);
          assert.equal((await cut()).cut,v,at+canvas+" "+to);
        }
        await button(0);
        await projection(shown,hidden);
      }
    }
    /* both projections, one state */
    await scenario(f.change[0]);
    await page.evaluate(()=>OrganPage.set({paused:true}));
    const state=()=>page.evaluate(p=>JSON.stringify([eval(p),OrganPage.state().paused,OrganPage.state().speed]),spec.state), saved=await state();
    await click("#"+canvas+"Flat");
    await projection(f.flat,canvas);
    const part=page.locator(`#${f.flat} [data-part]`).first();
    if(await part.count()){
      await part.evaluate(n=>n.dispatchEvent(new MouseEvent("click",{bubbles:true})));
      const chosen=await selected();
      await click("#"+canvas+"Depth");
      assert.equal(await selected(),chosen,at+"the selection stays");
    }else await click("#"+canvas+"Depth");
    await projection(canvas,f.flat);
    assert.equal(await state(),saved,at+"the simulation stays");
    await reset();
  }
  assert.deepEqual(errors,[],at+"page errors");
  await page.close();
  console.log(name,view,width,"passed");
}
/* The gut: every tube and duct joins the next one at any filling, the contents stay inside the stomach on both
   figures, and bile and pancreatic juice reach the duodenum only after a meal. */
async function ducts(page){
  const r=await page.evaluate(()=>{
    document.getElementById("tract3dCuthome").click();
    const G=__gut, out=[], bladder={}, d=(a,b)=>Math.hypot(...a.map((v,k)=>v-b[k])), near=(p,list)=>Math.min(...list.map(q=>d(p,q)));
    OrganPage.set({paused:true});
     
    for(const t of [-30,5,60,240]){
      G.at(t);
      const M=G.tract, {frames,gastric,siPath,colPath}=M, mesh=id=>M.meshes.find(m=>m.part===id), w=M.ways, caecum=mesh("caecum"), last=gastric(frames.at(-1),0,0);
      const gaps={gullet:[d(mesh("oesophagus").pts.at(-1),gastric(frames[0],0,0)),.01],outlet:[d(last,siPath[0]),13],ring:[near(last,mesh("pylorus").pts),9],
        ileum:[d(siPath.at(-1),caecum.c),27],colon:[d(colPath[0],caecum.c),24],anus:[d(mesh("anus").pts[0],colPath.at(-1)),6],
        bile:[d(w.rightOut.at(-1),w.juice.at(-1)),1],wall:[near(w.juice.at(-1),siPath),10],papilla:[d(w.juice.at(-1),M.papilla),10],
        neck:[d(w.empty[0],mesh("gallbladder").pts.at(-1)),1.5],stored:[d(w.leftStore.at(-1),mesh("gallbladder").pts.at(-1)),1.5],
        minor:[near(w.juiceAcc.at(-1),siPath),10],fork:[near(w.juiceAcc[Math.floor(w.juiceAcc.length*.75)],w.juice),12]};
      /* the accessory duct opens above the ampulla; the gallbladder empties after a meal, on both figures */
      if(!(w.juiceAcc.at(-1)[1]>M.papilla[1]+10)) out.push("the accessory duct opens above the ampulla");
      bladder[t]=[d(mesh("gallbladder").pts[0],mesh("gallbladder").pts.at(-1)),document.querySelector("#tractFig [data-part=gallbladder]").getBoundingClientRect().height];
      for(const [joint,[gap,most]] of Object.entries(gaps)) if(!(gap<=most)) out.push(joint+" "+gap+" at "+t);
      G.moveTracers(0);
      const {st,acid,bile,juice}=G.tracers;
      for(const [name,m] of [["st",st],["acid",acid]]) m.list.forEach((q,i)=>{
        if(!q.o) return;
        const p=M.place(name,q,i);
        if(!frames.some(f=>{
          const c=gastric(f,0,0), a=d(gastric(f,1,0),c), b=d(gastric(f,0,1),c), v=p.map((x,j)=>x-c[j]);
          return ((v[0]*f.e[0]+v[1]*f.e[1])/a)**2+(v[2]/b)**2<=1.001 && Math.abs(v[0]*f.e[1]-v[1]*f.e[0])<.01;
        })) out.push(name+" outside the stomach at "+t);
      });
      const n=(m,re)=>m.list.filter(q=>q.o && re.test(q.way)).length, outflow=n(bile,/Out|empty/)+n(juice,/juice/);
      if(t===60 ? !outflow : t<10 && outflow) out.push("bile and juice at "+t+": "+outflow);
      if(!n(bile,/Store/) && t<10) out.push("no bile to the gallbladder at "+t);
    }
    if(!(bladder[60][0]<.9*bladder[-30][0])) out.push("the gallbladder shrinks as it empties: "+JSON.stringify(bladder));
    return out;
  });
  assert.deepEqual(r,[],"gut: joints and contents");
  /* the wall squeezes with the slow waves, and less on an opioid */
  const squeeze=()=>page.evaluate(()=>{
    OrganPage.set({paused:false,speed:1});
    OrganPage.hold(true);
    __gut.at(60);   // a full stomach works hardest
    let least=1;
    for(let i=0;i<450;i++){ OrganPage.step(.1); if(i>150) least=Math.min(least,...__gut.wall.squeeze); }
    OrganPage.hold(false);
    return least;
  });
  await page.evaluate(()=>{ document.getElementById("wall3dDepth").click(); document.querySelector("#zoomTools [data-v=wall]").click(); });
  const healthy=await squeeze();
  await page.locator("#opioidB").evaluate(n=>n.click());
  const opioid=await squeeze();
  await page.locator("#opioidB").evaluate(n=>n.click());
  await page.evaluate(()=>OrganPage.set({paused:true}));
  assert.ok(healthy<.95 && opioid>healthy+.01,"gut: the wall squeezes less on an opioid: "+[healthy,opioid]);
  /* the diagram: acid falls into the stomach, not outside it */
  await page.evaluate(()=>{ __gut.at(60); document.getElementById("tract3dFlat").click(); document.getElementById("tractFig").scrollIntoView({block:"center",behavior:"instant"}); });
  await page.waitForTimeout(400);
  const stray=await page.evaluate(()=>{
    const path=document.querySelector("#stClip path"), p=document.getElementById("tractFig").createSVGPoint(), {list,nodes}=__gut.tracers.acid, dots=nodes.filter((n,i)=>list[i].o>.05);
    return [dots.length,dots.filter(q=>{ p.x=+q.getAttribute("cx"); p.y=+q.getAttribute("cy"); return !path.isPointInFill(p); }).length];
  });
  assert.ok(stray[0]>3 && !stray[1],"gut: acid outside the stomach on the diagram: "+stray);
}
/* the same names on both figures, from every side, and no sign of disease in a healthy organ */
async function names(name){
  const page=await browser.newPage({viewport:{width:1240,height:900},reducedMotion:"reduce"});
  await page.addInitScript(()=>{
    localStorage.setItem("hp.guide",JSON.stringify({seen:true,view:"full"}));
    window.drawn={};
    const fill=CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText=function(t,...a){ (drawn[this.canvas.id]??=new Set()).add(String(t)); return fill.call(this,t,...a); };
  });
  await page.goto("http://127.0.0.1:"+server.address().port+"/organs/"+name+".html?level=college&hour=10.5");
  /* a class's opacity in the style sheet beats the attribute that switches a sign on and off */
  assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll("svg [opacity]")].filter(n=>Math.abs(n.getAttribute("opacity")-getComputedStyle(n).opacity)>.02 && !n.getAnimations().length).map(n=>n.getAttribute("class"))),[],name+": the style sheet overrides an opacity");
  for(const [id,f] of Object.entries(PAGES[name].figures)){
    if(id==="wave") continue;   // a chart: its axes differ
    const allNames=new Set();
    for(const cuts of [f.cuts||[""],...(f.own||[]).map(c=>[c])]){
    const r=await page.evaluate(async([id,flat,cuts])=>{
      const s=Exporter.settings(), view=s.state.views[id], canvas=document.getElementById(id+"3d"), texts=[];
      for(const cut of cuts){
        Object.assign(view,{dim:"2d",cut});
        await Exporter.applySettings(s);
        texts.push(...[...document.querySelectorAll("#"+flat+" text")].map(t=>t.textContent).filter(Boolean));
      }
      const names=new Set();
      for(const cut of cuts) for(const pitch of [0,40]) for(const yaw of [0,60,120,180,240,300]){
        Object.assign(view,{dim:"3d",cut,yaw,pitch,spin:false});
        await Exporter.applySettings(s);
        canvas.scrollIntoView({block:"center",behavior:"instant"});
        await new Promise(r=>setTimeout(r,60));
        drawn[canvas.id]?.clear();   // settings are applied control by control, and the views on the way are drawn too
        canvas.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowRight",bubbles:true,cancelable:true}));
        await new Promise(r=>setTimeout(r,30));
        for(const t of drawn[canvas.id]||[]) names.add(t);
      }
      return [texts,[...names]];
    },[id,f.flat,cuts]);
    const [flat,model]=r, which=id+" "+cuts;
    model.forEach(t=>allNames.add(t));
    assert.ok(flat.length>4 && model.length>4,which+": labels are drawn");
    assert.deepEqual(flat.filter(t=>!model.includes(t) && !ONLY2D.test(t) && !PAGES[name].only2d?.test(t)),[],which+": names only on the 2D figure");
    assert.deepEqual(model.filter(t=>!flat.includes(t) && !ONLY3D.test(t) && !PAGES[name].only3d?.test(t)),[],which+": names only on the 3D figure");
    }
    for(const cut of f.flatOnly||[]){
      const [texts,marks]=await page.evaluate(async([id,flat,cut])=>{
        const s=Exporter.settings();
        Object.assign(s.state.views[id],{dim:"2d",cut});
        await Exporter.applySettings(s);
        const svg=document.getElementById(flat);
        return [[...svg.querySelectorAll("text")].map(t=>t.textContent),svg.querySelectorAll("[data-lesion]").length];
      },[id,f.flat,cut]);
      assert.deepEqual(texts.filter(t=>!allNames.has(t) && !ONLY2D.test(t)),[],id+" "+cut+": names only on the 2D figure");
      assert.ok(marks>5,"every lesion can be placed from the side");
    }
  }
  /* the cup of the optic disc widens and deepens with glaucoma, and is named on both figures */
  if(name==="eyes"){
    const cup=await page.evaluate(async()=>{
      const slider=document.getElementById("sGlauc"), canvas=document.getElementById("eye3d"), out=[];
      const s=Exporter.settings();
      Object.assign(s.state.views.eye,{dim:"3d",cut:"",yaw:0,pitch:85,spin:false});
      await Exporter.applySettings(s);
      canvas.scrollIntoView({block:"center",behavior:"instant"});
      for(const v of [0,40,90]){
        slider.value=v;
        slider.dispatchEvent(new Event("input",{bubbles:true}));
        drawn.eye3d.clear();
        await new Promise(r=>setTimeout(r,250));
        const at=document.querySelector("#eyeFig .cup").getAttribute("d").match(/-?[\d.]+/g).map(Number), size=k=>{ const list=at.filter((_,i)=>i%2===k); return Math.max(...list)-Math.min(...list); };
        const width=size(0), height=size(1), text="Optic disc (cupped)";
        out.push({width,height,flat:[...document.querySelectorAll("#eyeFig text")].some(t=>t.textContent===text),model:drawn.eye3d.has(text),picture:canvas.toDataURL()});
      }
      return out;
    });
    for(const i of [1,2]){
      assert.ok(cup[i].width>cup[i-1].width && cup[i].height>cup[i-1].height,"2D: the cup grows with glaucoma");
      assert.notEqual(cup[i].picture,cup[i-1].picture,"3D: the cup grows with glaucoma");
    }
    assert.deepEqual(cup.map(c=>[c.flat,c.model]),[[false,false],[true,true],[true,true]],"a cupped disc is named so on both figures");
  }
  if(name==="gut") await ducts(page);
  await page.close();
  console.log(name,"names passed");
}
try{
  await Promise.all(pages.map(names));
  for(const name of pages) await Promise.all([["simple",1240],["simple",390],["full",1240],["full",390]].map(([v,w])=>check(name,v,w)));
}finally{server.close();await browser.close()}
