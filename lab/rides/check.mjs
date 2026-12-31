#!/usr/bin/env node
/* Headless check of the 3D rides themselves (Playwright + Chromium):
     node rides/check.mjs                 every ride
     node rides/check.mjs oxygen          only the named rides
     node rides/check.mjs --timing        the frame-time limits too. Run nothing else beside it
   It checks the way (never through a wall or a shut valve), holes, flashes and sudden turns, the controls, that texts
   and numbers are the site's, the size limits, a phone, dark colours and Reduce motion. Screenshots go to the folder
   in SHOTS, or to a new one, which it names.
   It checks the rides it lies beside: a copy in lab/rides/ checks the copy (see 3D_DEVELOPMENT.md).
   tests/rides-check.mjs runs it with the site's other checks, without the timing. */
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { existsSync, mkdirSync, mkdtempSync, readdirSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, extname, join, normalize, relative } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
let root = here; while (!existsSync(join(root, "static/version.css"))) root = dirname(root);
/* a file of the rides, and a page of the site */
const read = path => readFile(join(here, path), "utf8"), site = path => readFile(join(root, path), "utf8");

const RIDES = [
  {name:"ageing",folder:"spleen",file:"ageing.html",doors:0,
    scripts:["../engine/still-model.js","../engine/molecules.js","../engine/scenes.js","../engine/cells.js"],
    stops:["oldCell","slits","held","eaten","haemSplit","carrier","destination"].map(id=>[id])},
  {name:"drug",folder:"kidneys",file:"drug.html",texts:"drug-texts.js",doors:0,
    scripts:["shape.js","../gut/shape.js","../gut/villi.js","../engine/molecules.js","../engine/scenes.js","../engine/cells.js","../engine/capillary.js","../engine/still-model.js","vessels.js","drug.js","drug-page.js"],
    stops:["villi","absorb","portal","first","systemic","target","later","filtered","podocyte"].map(id=>[id])},
  { name: "cholesterol", folder: "liver", file: "cholesterol.html", doors: 0,
    scripts: ["../engine/still-model.js","../engine/molecules.js","../engine/scenes.js","../engine/cells.js"],
    stops: ["synthesis","package","exportFat","lipase","idl","fork","approach","capture","fate"].map(id=>[id]) },
  { name: "calcium", folder: "muscles", file: "calcium.html", doors: 0, scripts: ["../engine/still-model.js"],
    stops: ["fibre","release","bind","bridge","pull","pump","detach","rest"].map(id=>[id]) },
  { name: "plaque", folder: "heart", file: "plaque.html", texts: "plaque-texts.js", doors: 0,
    scripts: ["../engine/cells.js","plaque.js","plaque-page.js"],
    stops: ["lad","ldl","foam","plaque","cap","reserve","demand","outcome"].map(id=>[id]) },
  { name: "insulin", folder: "gut", file: "insulin.html", texts: "insulin-texts.js", doors: 0,
    scripts: ["shape.js","../engine/capillary.js","../engine/cells.js","../engine/molecules.js","../engine/scenes.js","insulin.js","insulin-page.js"],
    stops: ["beta","release","portal","liver","muscle","wall","bind","glut","fuel"].map(id=>[id]) },
  { name: "amino", folder: "gut", file: "amino.html", texts: "amino-texts.js", doors: 0,
    scripts: ["shape.js", "../engine/capillary.js", "../engine/cells.js", "../engine/molecules.js", "../engine/scenes.js", "tract.js", "villi.js", "amino.js", "amino-page.js"],
    stops: ["jejunum","villus","brush","uptake","villusCap","portal","sinusoid","liver","fate"].map(id=>[id]) },
  { name: "lipids", folder: "gut", file: "lipids.html", texts: "lipids-texts.js", doors: 4,
    scripts: ["shape.js", "../engine/capillary.js", "../engine/cells.js", "../engine/molecules.js", "../engine/scenes.js", "tract.js", "villi.js", "lipids.js", "lipids-page.js"],
    stops: ["swallow","les","fundus","stomachFat","antrum","pylorus","ampulla","bileSalts","lipase","jejunum","villus","micelle","chylomicron","lacteal","thoracicDuct","chyloRide","lpl"].map(id=>[id]) },
  ...["sodium", "sodium-loop"].map(name => ({ name, folder: "kidneys", file: name + ".html", texts: "sodium-texts.js",
    scripts: ["shape.js", "../engine/capillary.js", "../engine/cells.js", "../engine/molecules.js", "../engine/scenes.js", "vessels.js", "nephron.js", "sodium.js", "sodium-page.js"], doors: 2,
    stops: ["glomerulus","filtered","podocyte","bowman","pct","tdl","atl","tal",
      ...(name === "sodium" ? ["nkcc","pump","peritubular","renalVein"] : ["blocked","remain","macula","dct","cd","papilla","pelvis","ureter"])].map(id=>[id]) })),
  ...["glucose", "glucose-high"].map(name => ({ name, folder: "kidneys", file: name + ".html", texts: "glucose-texts.js",
    scripts: ["shape.js", "../engine/capillary.js", "../engine/cells.js", "../engine/molecules.js", "../engine/scenes.js", "vessels.js", "nephron.js", "glucose.js", "glucose-page.js"], doors: 2,
    stops: ["renalArtery", "arcuate", "afferent", "glomerulus", "filtered", "podocyte", "bowman",
      ...(name === "glucose" ? ["pct","sglt2","glut2","peritubular","renalVein"] : ["overflow","tdl","atl","tal","macula","dct","cd","papilla","pelvis","ureter"])].map(id=>[id]) })),
  ...["urea-little", "urea"].map(name => ({ name, folder: "kidneys", file: name + ".html", texts: "urea-texts.js",
    scripts: ["shape.js", "../engine/capillary.js", "../engine/cells.js", "../engine/molecules.js", "../engine/scenes.js", "vessels.js", "nephron.js", "urea.js", "urea-page.js"], doors: 2,
    stops: ["ureaCycle", "renalArtery", "arcuate", "afferent", "glomerulus", "filtered", "podocyte", "bowman", "pct", "tdl", "atl", "tal", "macula", "dct",
      ...(name === "urea-little" ? ["collectingUrea", "recycle", "returnLoop", "returnUp", "returnDistal"] : []), "cd", "papilla", "pelvis", "ureter"].map(id => [id]) })),
  { name: "co2", folder: "heart", file: "co2.html", texts: ["co2-texts.js", "right-heart-texts.js"],
    scripts: ["right-heart.js", "right-heart-way.js", "../engine/capillary.js", "../engine/cells.js", "cells-in-heart.js", "../engine/scenes.js", "air-sac.js", "../engine/molecules.js", "oxygen-molecules.js", "co2-muscle.js", "co2-airway.js", "co2.js", "co2-page.js"], doors: 14,
    stops: [["krebs"],["carbonicAnhydrase"],["venousReturn"],["ivc"],["ra"],["tricuspid",0],["rv",1],["pulmonaryValve",null,0],["pulmonaryTrunk",null,1],["toLungs"],["haldane"],["intoAlveolus"],["bronchiOut"],["windpipeOut"],["noseOut"]] },
  { name: "right-heart", folder: "heart", file: "right-heart.html", texts: ["texts.js", "right-heart-texts.js"], scripts: ["right-heart.js", "right-heart-way.js", "right-heart-page.js"], doors: 8, stops: [["svc"],["ra"],["tricuspid",0],["rv",1],["pulmonaryValve",null,0],["pulmonaryTrunk",null,1]] },
  { name: "red-cell", folder: "heart", file: "red-cell.html", texts: ["texts.js", "right-heart-texts.js"], scripts: ["right-heart.js", "right-heart-way.js", "left-heart.js", "../engine/capillary.js", "../engine/cells.js", "cells-in-heart.js", "../engine/scenes.js", "red-cell.js", "red-cell-page.js"], doors: 14,
    stops: [["svc"],["ra"],["tricuspid",0],["rv",1],["pulmonaryValve",null,0],["pulmonaryTrunk",null,1],["lung"],["pulmonaryVeins"],["la"],["mitral",0],["lv",1],["aorticValve",null,0],["aorta",null,1]] },
  { name: "oxygen", folder: "heart", file: "oxygen.html", scripts: ["left-heart.js", "../engine/capillary.js", "../engine/cells.js", "cells-in-heart.js", "../engine/scenes.js", "coronary.js", "air-sac.js", "../engine/molecules.js", "oxygen-molecules.js", "oxygen.js", "oxygen-page.js"], doors: 11,
    stops: [["alveolarAir"],["barrier"],["haemoglobin"],["lung"],["pulmonaryVeins"],["la"],["mitral",0],["lv",1],["aorticValve",null,0],["lm"],["lad",null,0],["septal"],["myocardium"],["unload"],["myoglobin"],["cytochrome"]] },
  { name: "adrenaline", folder: "heart", file: "adrenaline.html", texts: ["current-texts.js","adrenaline-texts.js"], scripts: ["right-heart.js", "left-heart.js", "../engine/scenes.js", "../engine/molecules.js", "fibres.js", "whole-heart.js", "current.js", "current-healthy.js", "current-page.js","adrenaline-state.js","adrenaline.js","adrenaline-page.js"], doors: 0,
    stops: [["blood"],["beta1"],["camp"],["saNode"],["bachmann"],["internodal"],["avNode"],["his"],["lbb"],["purkinje"],["ions"],["wall"],["sWave"],["tWave"]] },
  { name: "current", folder: "heart", file: "current.html", texts: "current-texts.js", scripts: ["right-heart.js", "left-heart.js", "../engine/scenes.js", "../engine/molecules.js", "fibres.js", "whole-heart.js", "current.js", "current-healthy.js", "current-page.js"], doors: 0,
    stops: [["saNode"],["bachmann"],["internodal"],["avNode"],["his"],["lbb"],["purkinje"],["ions"],["wall"],["sWave"],["tWave"]] },
  /* a ride in development, in a healthy gut and after antibiotics. Its words are those of its script */
  ...["microbiome", "microbiome-antibiotics"].map((name, i) => ({ name, folder: "gut", file: name + ".html", texts: ["microbiome-texts.js", ["residents-texts.js", "infection-texts.js"][i]], script: "lab/microbiome-ride-script.md", doors: 4,
    scripts: ["shape.js", "../engine/molecules.js", "../engine/scenes.js", "tract.js", "microbes.js", "crowd.js", "colon.js", "lining.js", "spore.js", ["residents.js", "infection.js"][i], "microbiome.js", "microbiome-page.js"],
    stops: [["spore", "wake", "crowd", "hungry", "neighbours", "wall", "swept"], ["spore", "wake", "thinned", "feast", "toxins", "neutrophils", "treated", "return"]][i].map(id => [id]) })),
  { name: "starch", folder: "gut", file: "starch.html", scripts: ["shape.js", "../engine/capillary.js", "../engine/cells.js", "../engine/molecules.js", "../engine/scenes.js", "tract.js", "villi.js", "absorb.js", "starch.js", "starch-page.js"], doors: 4,
    stops: [["swallow"],["les"],["fundus"],["stomachCarb"],["antrum"],["pylorus"],["duodenumCarb"],["ampulla"],["jejunum"],["villus"],["brushBorder"],["sglt1"],["glut2"],["villusCap"]] },
  ...["water", "water-little"].map(name => ({ name, folder: "kidneys", file: name + ".html", scripts: ["shape.js", "../engine/capillary.js", "../engine/cells.js", "../engine/molecules.js", "../engine/scenes.js", "vessels.js", "nephron.js", "water.js", "water-page.js"], doors: 2,
    stops: ["renalArtery", "arcuate", "afferent", "glomerulus", "filtered", "podocyte", "bowman", "pct", "tdl", "atl", "tal", "macula", "dct", "cd", ...(name === "water" ? ["papilla", "pelvis", "ureter"] : ["principal", "peritubular", "vasa", "renalVein"])].map(id => [id]) })),
  { name: "current-block", folder: "heart", file: "current-block.html", texts: ["current-texts.js", "current-block-texts.js"], scripts: ["right-heart.js", "../engine/scenes.js", "fibres.js", "whole-heart.js", "current.js", "current-block.js", "current-page.js"], doors: 0,
    stops: [["saNode"],["bachmann"],["internodal"],["avNode"],["avb3"],["escape"],["sWave"],["tWave"]] }
];

async function checkRide(browser, base, dir, timed, spec) {
  const texts = [spec.texts || "texts.js"].flat(), count = spec.stops.length, live = await site(`organs/${spec.folder}.html`) + await site("static/body-text.js") + (spec.script ? (await site(spec.script)).replaceAll("*", "") : "");
  const sources = spec.name === "insulin" ? live + await site("organs/pancreas.html") + await site("organs/liver.html") + await site("organs/muscles.html") : live;
  for (const [, string] of (await Promise.all(texts.map(f => read(spec.folder + "/" + f)))).join("").matchAll(/("(?:[^"\\]|\\.)*")/g)) if(spec.name === "plaque"){
    // These cards pair new teaching text with verbatim source excerpts.
    assert((live + await site("organs/blood.html")).includes(JSON.parse(string)), "Missing source: " + string);
  } else if (spec.name === "cholesterol") {
    assert((live + await site("organs/blood.html") + await site("organs/heart.html")).includes(JSON.parse(string)), "Missing source: "+string);
  } else if (spec.name === "ageing" || spec.name === "drug" || spec.name === "adrenaline" || spec.name === "calcium") {
    assert(live.includes(JSON.parse(string)), "Missing source excerpt: " + string);
  } else if (spec.name === "insulin") {
    assert(sources.includes(JSON.parse(string)), "Missing insulin excerpt: " + string);
  } else if (spec.name === "amino") {
    assert((live + await site("organs/liver.html")).includes(JSON.parse(string)), "Missing amino acid excerpt: " + string);
  } else if (spec.name.startsWith("sodium") || spec.name.startsWith("glucose")) {
    assert(live.includes(JSON.parse(string)), "Missing kidney excerpt: " + string);
  } else if (spec.script) {
    assert(live.includes(JSON.parse(string)), "Neither on the live page nor in the script: " + string);
  } else assert(live.includes(string), "Text not on the live page: " + string);
  // the ride's own files; the view every ride shares is counted apart, as r3d.js is for the organs
  const size = async files => (await Promise.all(files.map(f => read(f)))).join("").length;
  const own = await size(["recording.js", "rooms.js", ...texts, "stage.js", ...spec.scripts].map(f => spec.folder + "/" + f)), view = await size(["engine/ride.js", "engine/ride-controls.js"]);
  const most = /^current/.test(spec.name) || spec.name === "adrenaline" ? 66000 : spec.name === "microbiome" ? 80000 : spec.name === "microbiome-antibiotics" ? 85000 /* both allowed by the owner */ : 60000;
  assert(own <= most && view <= 34300, `Too large: ${own} of ${most}, ${view}`); assert((await size(["engine/ride-full.js"])) <= 10300, "The full view is too large");

  const errors = [], open = async (options, query = "?fixed") => {
    const page = await browser.newPage(options); page.setDefaultTimeout(8000);
    page.on("pageerror", e => errors.push(e.stack)); page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
    await page.goto(`${base}/${spec.folder}/${spec.file}${query}`); return page;
  };
  const page = await open({ viewport: { width: 1000, height: 1200 } });

  // The way: never through a wall, a strand or a shut valve.
  const checkWay = async () => { const page = await open({ viewport: { width: 1000, height: 1200 } }); const way = await page.evaluate(expected => {
    const whole = trip, out = [], n = 400; let doors = 0;
    for (const trip of whole.scenes || [whole]) {
    trip.rest(); const far = (a, b) => Math.hypot(...a.map((v, k) => v - b[k])), at = q => { const P = [0,0,0]; trip.place(q, P, 0); return P; };
    const segment = (p, a, b) => { const d = b.map((v, k) => v - a[k]), l = d.reduce((s, x) => s + x * x, 0), t = Math.min(1, Math.max(0, d.reduce((s, x, k) => s + x * (p[k] - a[k]), 0) / l)); return far(p, a.map((v, k) => v + d[k] * t)); };
    let before = null, last = -1;
    for (let i = 0; i <= n; i++) {
      const t = trip.start + (trip.end - trip.start) * i / n; Recording.show(t); (trip.view || inside).draw(t);
      const s = trip.position(t), now = { eye: Math.max(0, s - (trip.lagAt ? trip.lagAt(t) : trip.lag)), traveller: s };
      if (s < last - 1e-9) out.push(["goes back", t]); last = s;
      for (const who of ["eye", "traveller"]) {
        const p = trip.path.at(now[who]), room = trip.roomAt(now[who]);
        if (before) for (const [door, a, b] of trip.doors) if (before[who] < door && now[who] >= door) {
          doors++; const portal = trip.portals.find(x => x.rooms[0] === a && x.rooms[1] === b);
          if (far(p, portal.ring.c) > portal.r * .5) out.push([who, "misses", portal.id]);
          if (portal.valve && portal.valve.open(t) < .85) out.push([who, "through a shut valve", portal.id, portal.valve.open(t)]);
        }
        // in a doorway the opening itself is the limit
        const doorway = trip.portals.some(x => { const d = p.map((v, k) => v - x.ring.c[k]), along = d.reduce((s, v, k) => s + v * x.dir[k], 0); return Math.abs(along) < .2 && Math.sqrt(Math.max(0, d.reduce((s, v) => s + v * v, 0) - along * along)) < x.r * .7; });
        if (i % 2 === 0 && !doorway && trip.clearance(room, p) < .05) out.push([who, "at the wall of", room, +t.toFixed(3), trip.clearance(room, p)]);
        for (const o of trip.rooms.flatMap(r => r.objects || [])) for (const x of o.strands(t)) if (segment(p, x.a, x.b) < x.w / 2 + .012) out.push([who, "through a strand", room, +t.toFixed(3), x.w]);
        for (const x of trip.portals) if (x.leaf) for (const q of x.leaf.pts) if (far(at(q), p) < .02) out.push([who, "through a leaflet of", x.id, +t.toFixed(3)]);
      }
      before = now;
    }
    }
    if (doors !== expected) out.push(["doors", doors]);
    return out.slice(0, 12);
  }, spec.doors);
  assert.deepEqual(way, []); await page.close(); };

  // The valves are the simulation's, and each stop is where its name says.
  const stops = await page.evaluate(() => trip.stops.map(s => { ride.to(s.t); const beat = trip.beatAt ? trip.beatAt(s.t) : s.t; return [s.id, Recording.avOpen?.(beat), Recording.slOpen?.(beat)]; }));
  assert.deepEqual(stops.map(s => s[0]), spec.stops.map(s => s[0]));
  spec.stops.forEach(([id, av, sl], i) => { if (av != null) assert(Math.abs(stops[i][1] - av) < .06, id + ": inflow valve " + stops[i][1]); if (sl != null) assert(Math.abs(stops[i][2] - sl) < .06, id + ": outflow valve " + stops[i][2]); });
  if(spec.name==="ageing"){
    const results=await page.evaluate(()=>{
      const sample=Recording.slit,ends=[];
      for(let i=0;i<1000;i++){
        const s=sample(i/1000);
        if(s.stiff&&s.y<=.12)throw Error("Stiff cell crossed the slit");
        if(Math.abs(s.y)<.055&&s.sx*.148>.075)throw Error("Cell too wide for slit");
      }
      ride.go(4);
      for(const i of [0,1,0]){
        paths.children[i].click();ride.toggle();ride.go(6);
        const entry=trip.phase(ride.t);ride.to(trip.end);
        ends.push([entry,trip.phase(ride.t),trip.scenes[5].map.at(0)[0],trip.clock(3)]);
      }
      ride.go(0);
      return [sample(.25).sx<.23,sample(.43).y<0,sample(.85).sx,ends];
    });
    assert.deepEqual(results,[true,true,1,[["Iron","Iron",-.42,9165],["Bilirubin","Conjugated",-1.42,9148],["Iron","Iron",-.42,9165]]]);
  }
  if(spec.name==="drug"){
    const pharmacology=await site("explore/pharmacology.html");
    for(const text of ["const QH0 = 87","X0: 203, clr: .05","X0: 2, clr: 4.4"])assert(pharmacology.includes(text));
    const compare=await open({viewport:{width:390,height:844}},"?fixed#digoxin/1.75");
    for(const [p,dig] of [[page,false],[compare,true]]){
      const samples=await p.evaluate(()=>{
        const atStart=ride.t;
        const markers=[1.75,3.1,3.4,trip.end,1.75].map(t=>{ride.to(t);return trip.phase(ride.t);});
        return [trip.extracted,markers,atStart,trip.clock(trip.end)];
      });
      assert.equal(samples[0],dig?2:70);
      assert.deepEqual(samples[1],dig?Array(5).fill("Digoxin"):["Propranolol","Propranolol","Metabolite","Metabolite","Propranolol"]);
      if(dig)assert.equal(samples[2],1.75);
      assert.equal(samples[3],dig?1208+3600+6+30+8+43210+144000+15:1208+2700+6+30+8+11700+28806+22);
    }
    await compare.close();
  }
  if (spec.name === "cholesterol"){
    const seen=await page.evaluate(()=>{
      const sample=trip.stops.map(s=>trip.phase(s.still));
      const visit=()=>{
        ride.go(8);
        const p=trip.scenes[2].map.at(1.5);
        return [trip.isWall(),p[0],onward.hidden,document.querySelector(".ride-where").textContent];
      };
      ride.go(5);wallButton.click();ride.toggle();
      const wall=visit();liverButton.click();ride.toggle();
      const clear=visit();ride.go(0);
      return [sample,wall,clear,trip.fat(1.5)>trip.fat(2)&&trip.fat(2)>trip.fat(2.5),onward.getAttribute("href")];
    });
    assert.deepEqual(seen,[["Cholesterol","VLDL","VLDL","VLDL","IDL","LDL","LDL","LDL","Cholesterol"],
      [true,2.02,false,"9 of 9 · A macrophage takes up lipid"],[false,-1.6,true,"9 of 9 · Cleared from blood"],true,"../heart/plaque.html#intact"]);
  }
  if (spec.name === "calcium"){
    const model=await read("muscles/recording.js");
    assert(live.includes(model.slice(model.indexOf("const CA_REST"),model.indexOf("  const K=ecConsts(DEFAULTS)")).trim()));
    const sample=await page.evaluate(()=>{
      const [rest,release,bind,bridge,pull,pump,detach,end]=trip.stops.map(s=>Recording.at(s.t));
      const crossings=[];
      for(let i=0;i<2700;i++){
        const [x,y]=trip.map.at(i/1000);
        if(Math.abs(y-.48)<.002)crossings.push(x);
      }
      return [Math.abs(rest.ca-end.ca)<.001, release.ca>1, bind.th>.4,
        bridge.heads.includes("A1"),pull.heads.includes("A2"),pull.length<rest.length,
        pump.ca<.1,detach.heads.every(h=>h==="D"),end.length===rest.length,
        crossings.length>1,crossings[0]===-.36,Math.abs(crossings.at(-1)-.42)<.001];
    });
    assert(sample.every(Boolean),"Twitch sequence "+sample);
  }
  if (spec.name === "plaque"){
    const result = await page.evaluate(()=>{
      const sample=t=>{
        ride.to(t);ride.draw();
        const pts=trip.rooms[0].meshes[0].pts.filter(p=>Math.abs(p.fixed[2])<1e-6).map(p=>p.fixed[0]);
        return (Math.max(...pts)-Math.min(...pts))/.96;
      };
      const ages=trip.stops.map(s=>trip.years(s.t));
      const openings=trip.stops.map(s=>sample(s.t));
      const agree=trip.stops.every((s,i)=>Math.abs(openings[i]-(1-trip.growth(s.t)))<.001);
      trip.choose(true);
      const before=sample(3), after=sample(trip.end), rewind=sample(0);
      trip.choose(false);
      return {ages,agree,before,after,rewind,each:trip.stops.every(s=>PLAQUE_CARDS[s.id][2].length>15)};
    });
    assert.deepEqual(result.ages,[0,5,10,15,20,25,30,30]);
    assert(result.agree && result.each && result.before>.35 && result.after<.001 && result.rewind===1);
  }
  if (spec.name === "red-cell") await checkCell(page);
  if (spec.name === "co2") {
    const seen = await page.evaluate(() => {
      const sac = trip.scenes[7], [taken, release] = ["carbonicAnhydrase", "haldane"].map(id => trip.stops.find(s => s.id === id));
      return [[0, taken.still, release.t, release.still, trip.end, taken.still, 0].map(t => { ride.to(t); return trip.gauge(ride.t).text; }),
        [0, sac.end].map(t => sac.roomAt(sac.position(t)))];
    });
    assert.deepEqual(seen, [["CO₂", "HCO₃⁻", "HCO₃⁻", "CO₂", "CO₂", "HCO₃⁻", "CO₂"], ["sac", "duct"]]);
  }
  if (spec.name === "oxygen") await checkOxygen(page);
  if (spec.name === "starch") await checkStarch(page);
  if (spec.name.startsWith("microbiome")) await checkCrowd(page, spec.name === "microbiome-antibiotics");
  if (spec.name === "adrenaline") {
    const verify = async (p, rest) => {
      const facts=await p.evaluate(()=>{
        const receptor=trip.scenes[1], sa=trip.stops[3].t;
        return [atRest,Math.round(trip.interval*1000),Math.abs(trip.clock(sa))<1e-6,
          receptor.path.at(receptor.position(receptor.end))[2]>receptor.sheets[0].z,
          trip.stops.map(s=>trip.clock(s.t)).every((v,i,a)=>!i||v>a[i-1]),
          Math.abs(trip.interval-intervals[Number(!atRest)])<.001];
      });
      assert.deepEqual(facts,[rest,rest?833:557,true,true,true,true]);
    };
    await verify(page,false);
    const rest=await open({viewport:{width:390,height:844}},"?fixed#rest");
    await verify(rest,true);await rest.close();
  }
  if (spec.name === "insulin") {
    const seen=await page.evaluate(()=>{
      const sample=t=>{ride.to(t);ride.draw();return trip.phase(ride.t);};
      const route=trip.stops.map(s=>sample(s.still));
      const [receptor,glucose]=trip.scenes.slice(-2);
      const z=s=>s.path.at(s.position(s.end))[2];
      const fed=trip.density();
      trip.choose(true);
      const fewer=trip.density()>0 && trip.density()<fed;
      trip.choose(false);
      return [route,z(receptor)>receptor.sheets[1].z,z(glucose)<glucose.sheets[0].z,fewer,sample(0)];
    });
    assert.deepEqual(seen,[[...Array(7).fill("Insulin"),"Glucose","Glucose"],true,true,true,"Insulin"]);
  }
  if (spec.name === "amino") {
    const seen = await page.evaluate(() => {
      const sample = t => { ride.to(t); ride.draw(); return trip.phase(t); };
      const path = trip.stops.map(s=>sample(s.still));
      trip.choose(true);
      const other = [sample(trip.end-.43),sample(trip.end),trip.urea,document.querySelector("#lobule a").hidden,sample(0)];
      trip.choose(false);
      return [path,other,sample(trip.end)];
    });
    assert.deepEqual(seen,[["Peptide","Peptide",...Array(6).fill("Amino acid"),"Protein"],["Nitrogen","Urea",true,false,"Peptide"],"Protein"]);
  }
  if (spec.name === "lipids") {
    const seen = await page.evaluate(() => {
      const sample = t => { ride.to(t); ride.draw(); return trip.phase(t); };
      const path = [0,7,8,11,12,13,14,15].map(i=>sample(trip.stops[i].still));
      const end = sample(trip.end);
      trip.choose(true);
      const other = sample(trip.end);
      trip.choose(false);
      return [path, end, other, sample(0), Recording.lag];
    });
    assert.deepEqual(seen, [["Fat drop","Emulsion","Fatty acid","Micelle","Chylomicron","Chylomicron","Chylomicron","Chylomicron"],"Fuel","Stored fat","Fat drop",23.75]);
  }
  if (spec.name.startsWith("sodium")) {
    const loop = spec.name === "sodium-loop";
    const seen = await page.evaluate(() => {
      const [tube,cell,next]=trip.scenes.slice(2);
      const sample=t=>{ride.to(t);ride.draw();return trip.phase(ride.t);};
      const route=[0,trip.stops[8].still,trip.end,0].map(sample);
      const z=cell.path.at(cell.position(cell.end))[2];
      return [Recording.N.talEnd, tube.at(tube.end).seg, z>cell.sheets[0].z,
        trip.loop ? next.at(next.start).seg : next.stops[0].id,
        trip.fluid(trip.stops[7].still), route];
    });
    assert.deepEqual(seen,[loop?285:110,"tal",loop,loop?"tal":"peritubular",.2,
      ["Blood",loop?"Blocked":"NKCC2",loop?"Urine":"Back in blood","Blood"]]);
  }
  if (spec.name.startsWith("glucose")) {
    const high = spec.name === "glucose-high";
    const seen = await page.evaluate(() => {
      const { F, Rg, E, G } = Recording.R, tube = trip.scenes[4];
      const route = [0, trip.stops[7].still, trip.end, 0].map(t => { ride.to(t); return trip.phase(ride.t); });
      return [Math.round(F * 100 / G), Rg > 0, E > 0, Math.abs(F - Rg - E) < 1e-6, tube.at(tube.end).seg, route];
    });
    assert.deepEqual(seen, [high ? 360 : 95, true, high, true, high ? "cd" : "pct", ["Blood","Filtrate",high ? "Urine" : "Back in blood","Blood"]]);
  }
  if (spec.name.startsWith("urea")) {
    const dry = spec.name === "urea-little";
    const seen = await page.evaluate(() => {
      const route = [0, trip.stops[0].still, trip.end, 0].map(t => { ride.to(t); return trip.phase(ride.t); });
      const n = trip.scenes.findIndex(s => s.stops[0].id === "recycle");
      if (n >= 0){
        const [duct, cross, loop] = trip.scenes.slice(n-1,n+2);
        route.push(duct.at(duct.end).seg, loop.at(loop.start).seg, loop.at(loop.end).seg);
        for (const [s,t,u] of [[duct,duct.end,0],[loop,loop.start,cross.end]])
          route.push(Math.hypot(...s.map.at(t).map((x,i) => x-cross.map.at(u)[i])) < .001);
      }
      return [Recording.THIRSTY, route];
    });
    assert.deepEqual(seen, [dry, ["Nitrogen","Urea","Urine","Nitrogen", ...(dry ? ["cd","tdl","cd",true,true] : [])]]);
  }
  if (spec.name.startsWith("water")) await checkWater(page, open, spec.name === "water-little");
  if (["red-cell", "starch", "water", "water-little"].includes(spec.name)) await checkBends(page);
  if (/^current/.test(spec.name)) await checkCurrent(page, spec.name === "current-block");

  // Holes, flashes, sudden turns and roll, frame by frame at the ride's own speed.
  const checkFilm = async (part, parts) => { const page = await open({ viewport: { width: 1000, height: 1200 } });
  // the limits below are for the page's picture, 726 by 560 with nothing over it, so the full view is given that camera here
  await page.addStyleTag({ content: "#inside, #outside { width: 726px !important; height: 560px !important; }" });
  const film = await page.evaluate(([part, parts, most]) => {
    for (const n of [outside.node, inside.node]) { n.dataset.fill = 560; n.hidden = false; n.__fit(); } outside.node.hidden = true; for (const s of ride.scenes) if (s.view.canvas) s.view.canvas.covered = [0, 0]; if (inside.node.clientWidth !== 726 || Math.abs(inside.node.width / inside.node.height - 726 / 560) > .01) throw Error("Not the page's picture");
    const W = 100, H = 78, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d", { willReadFrequently: true }), changes = [], out = { change: 0, flash: 0, turn: 0, roll: 0, holes: 0, where: {} };
    const shot = t => { Recording.show(trip.beatAt ? trip.beatAt(t) : t); inside.draw(t); x.drawImage(inside.node, 0, 0, W, H); return x.getImageData(0, 0, W, H).data; };
    const n = Math.round((trip.end - trip.start) * 30 * 60), angle = (a, b) => Math.acos(Math.min(1, a.reduce((s, v, k) => s + v * b[k], 0))) * 180 / Math.PI * 60;
    let prev = null, f0 = null, u0 = null, sceneBefore = -1;
    for (let i = Math.floor(n * part / parts); i <= n * (part + 1) / parts; i++) {
      const t = trip.start + (trip.end - trip.start) * i / n, d = shot(t), { f, u } = inside.eye;
      const scene = trip.sceneAt ? trip.sceneAt(t) : 0; if (prev && scene === sceneBefore) {
        let s = 0; for (let k = 0; k < d.length; k += 4) s += Math.abs(d[k] - prev[k]) + Math.abs(d[k+1] - prev[k+1]) + Math.abs(d[k+2] - prev[k+2]); s /= W * H * 3; changes.push([s, t]);
        if (s > out.change) { out.change = s; out.where.change = t; }
        const turn = angle(f0, f); if (turn > out.turn) { out.turn = turn; out.where.turn = t; }
        // roll: how far "up" turns about the line of sight
        const side = [f0[1]*u0[2]-f0[2]*u0[1], f0[2]*u0[0]-f0[0]*u0[2], f0[0]*u0[1]-f0[1]*u0[0]], roll = Math.abs(Math.asin(u.reduce((s, v, k) => s + v * side[k], 0))) * 180 / Math.PI * 60;
        if (roll > out.roll) { out.roll = roll; out.where.roll = t; }
      }
      sceneBefore = scene; prev = d.slice(); f0 = f.slice(); u0 = u.slice();
    }
    // a flash: one frame that changes far more than those before and after it
    changes.forEach(([s, t], i) => { const jump = s - Math.max(...[changes[i - 1], changes[i + 1]].filter(Boolean).map(c => c[0])); if (jump > out.flash) { out.flash = jump; out.where.flash = t; } });
    // whatever no wall covers shows up in green, also when the reader looks around
    inside.holes = "#00ff00";
    const moments = Array.from({ length: 121 }, (_, i) => trip.start + (trip.end - trip.start) * i / 120); let from = trip.start;
    // also right in every doorway
    for (const s of trip.scenes || [trip]) { for (const [door] of s.doors) { let a = s.start, b = s.end; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (s.position(m) - (s.lagAt ? s.lagAt(m) : s.lag) < door) a = m; else b = m; } for (const d of [-1e-3, -2e-4, -1e-5, 1e-5, 2e-4, 1e-3]) if (a + d < s.end) moments.push(from + a + d - s.start); } from += s.end - s.start; }
    // two openings away it is dark by design, which shows straight back only
    for (const t of moments.filter((t, i) => i % parts === part)) for (const [yaw, pitch] of [[0,0],[-60,0],[60,0],[110,0],[-110,0],[0,60],[0,-60],[180,0]]) {
      inside.look.yaw = yaw; inside.look.pitch = pitch; const d = shot(t), allowed = yaw === 180 ? .08 : most;
      let g = 0; for (let k = 0; k < d.length; k += 4) if (d[k+1] > 200 && d[k] < 90 && d[k+2] < 90) g++;
      if (g / (W * H) > allowed) (out.list ||= []).push([+t.toFixed(2), yaw, pitch, inside.eye.room, +(g / (W * H)).toFixed(3)]);
      if (g / (W * H) / allowed > out.holes) { out.holes = g / (W * H) / allowed; out.where.holes = [t, yaw, pitch, inside.eye.room]; }
    }
    inside.holes = null; inside.look.yaw = inside.look.pitch = 0;
    // forwards or backwards, the same moment gives the same picture
    const a = shot(.5).slice(); for (const t of [1.1, .9, .7]) shot(t); const b = shot(.5); out.same = a.every((v, k) => v === b[k]);
    return out;
  }, [part, parts, /^r/.test(spec.name) ? .0015 : .004]);
  console.log(spec.name, JSON.stringify(film));
  assert(film.same); assert(film.flash < 6 && film.change < 14, "A flash"); assert(film.turn < 40, "A sudden turn"); assert(film.roll < 12, "Roll"); assert(film.holes < 1, "A hole"); await page.close(); };
  await Promise.all([checkWay(), checkFilm(0, 3), checkFilm(1, 3), checkFilm(2, 3)]);

  // Controls: buttons, scrubber and keyboard.
  const now = () => page.evaluate(() => ({ t: ride.t, stop: ride.stop, playing: ride.playing, yaw: inside.look.yaw, card: document.querySelector(".ride-where").textContent }));
  await page.evaluate(() => ride.go(0)); await page.click("[data-do=next]"); assert.match((await now()).card, new RegExp(`^2 of ${count} · `));
  await page.click("[data-do=previous]"); assert.equal((await now()).stop, 0);
  // moving on hides the words below the title, going back leaves them, and the button does both
  const picture = page, intro = page.locator(".ride-about"), button = page.locator(".ride-extra button:last-child"); assert(await intro.isHidden());
  await button.click(); assert(await intro.isVisible());
  const slider = page.locator(".ride-line input"); await slider.focus(); await slider.press("End"); assert.equal((await now()).stop, count - 1);
  await slider.press("Home"); for (let i = 0; i < 3; i++) await slider.press("ArrowRight"); assert((await now()).t > .003);
  await page.locator("#inside").press("ArrowRight"); assert.equal((await now()).yaw, 15); await page.locator("#inside").press("Home"); assert.equal((await now()).yaw, 0);
  await page.click(".ride-extra button"); /* without Time to read */ const from = (await now()).t; await page.locator("#inside").press(" "); await page.evaluate(() => { for (let i = 0; i < 60; i++) ride.frame(1/60); }); const played = await now(); assert(played.playing && Math.abs(played.t - from - 1/30) < .002, "Plays at 1/30: " + played.t);
  // The recycling route takes more than 200 seconds. Run to the scheduled end at normal speed.
  await page.evaluate(() => {
    const frames = Math.ceil((trip.end - ride.t) * ride.slow / .5) + 1;
    for (let i = 0; i < frames; i++) ride.frame(.5);
  });
  assert(!(await now()).playing); assert.equal((await now()).stop, count - 1);
  for (let i = 0; i < count; i++) { await page.evaluate(i => { ride.go(i); ride.draw(); document.querySelector('.ride-fade').getAnimations().forEach(a => a.finish()); }, i); await picture.screenshot({ path: join(dir, `${spec.name}-${i+1}.png`) }); }
  await page.click(".ride-switch"); await page.evaluate(() => { ride.go(3); ride.draw(20); }); await picture.screenshot({ path: join(dir, spec.name + "-outside.png") });
  assert(await page.evaluate(() => inside.node.hidden && !outside.node.hidden));
  await page.close();

  // Every frame counts here, so the budget holds for the slowest place on the ride.
  if (timed) for (const [rate, limit] of [[1,4],[4,12]]) {
    const fresh = await open({ viewport: { width: 1280, height: 1100 } });
    await (await fresh.context().newCDPSession(fresh)).send("Emulation.setCPUThrottlingRate", { rate });
    const [worst, t, faces, out] = await fresh.evaluate(() => {
      /* as while it plays: a paused picture gets the whole heart, however long that takes */
      for (const x of ride.scenes) if (x.view.canvas) x.view.canvas.still = false;
      const median = a => a.sort((x, y) => x - y)[a.length >> 1], places = 110, pen = inside.node.getContext("2d"), times = Array.from({ length: places + 1 }, () => []); let faces = 0;
      const time = (i, keep) => { ride.t = trip.start + (trip.end - trip.start) * i / places; const s = performance.now(); ride.draw(1/60); const cost = performance.now() - s; if (keep) times[i].push(cost); pen.getImageData(0, 0, 1, 1); /* paint now, so no later frame pays for this one */ faces = Math.max(faces, inside.faces); };
      for (let round = -1; round < 3; round++) for (let i = 0; i <= places; i++) time(i, round >= 0);
      /* three samples find the slowest places, nine new ones measure them, so a hiccup of the machine isn't taken for a slow place */
      const slow = times.map((a, i) => [median(a), i]).sort((a, b) => b[0] - a[0]).slice(0, 10).map(x => x[1]);
      for (const i of slow) times[i] = [];
      for (let round = 0; round < 9; round++) for (const i of slow) time(i, true);
      const m = times.map((a, i) => slow.includes(i) ? median(a) : 0), worst = Math.max(...m);
      ride.mode = "outside"; ride.sync(); const o = []; for (let i = 0; i < 160; i++) { const s = performance.now(); ride.draw(1/60); if (i > 80) o.push(performance.now() - s); }
      return [worst, trip.start + (trip.end - trip.start) * m.indexOf(worst) / places, faces, median(o)];
    });
    console.log(spec.name, rate + "× worst ms/frame", worst.toFixed(2), "at", t.toFixed(2), "s, faces", faces, "outside", out.toFixed(2));
    assert(faces <= 5000);
    if (worst > limit || out > limit) errors.push(spec.name + " " + rate + "× exceeded " + limit + " ms/frame: " + worst.toFixed(2) + ", outside " + out.toFixed(2));
    await fresh.close();
  }

  // Phone, dark, Reduce motion: still stops with a fade.
  const phone = await open({ viewport: { width: 390, height: 844 }, colorScheme: "dark", reducedMotion: "reduce", hasTouch: true, deviceScaleFactor: 2 });
  await phone.locator(".ride-stage").scrollIntoViewIfNeeded();
  const quiet = await phone.evaluate(() => {
    const seen = new Set(); ride.go(0); ride.toggle(); for (let i = 0; i < 1200; i++) { ride.frame(.25); seen.add(ride.t); }
    return { places: seen.size, all: [...seen].every(t => trip.stops.some(s => s.t === t || s.still === t)), playing: ride.playing, fits: document.documentElement.scrollWidth <= innerWidth };
  });
  assert.deepEqual(quiet, { places: count, all: true, playing: false, fits: true });
  // the ECG lies over the foot of the picture, just above the sheet, see-through, and a finger still reaches the ride
  if (/^current/.test(spec.name)) assert.deepEqual(await phone.evaluate(() => { ride.draw(); const g = document.querySelector(".ride-ecg"), e = g.getBoundingClientRect(), s = document.querySelector(".ride-sheet").getBoundingClientRect(); return [Math.abs(e.bottom - s.top) < 1, g.getContext("2d").getImageData(g.width - 5, 5, 1, 1).data[3] < 60, document.elementFromPoint(e.x + 60, e.y + 40).id]; }), [true, true, "inside"]);
  await phone.locator(".ride-line input").focus(); const late = Math.min(2, count - 2); await phone.evaluate(i => ride.go(i), late); await phone.keyboard.press("ArrowRight"); assert.equal(await phone.evaluate(() => ride.stop), late + 1);
  const fading = await phone.evaluate(() => { ride.go(4); return +getComputedStyle(document.querySelector(".ride-fade")).opacity; }); assert(fading > .5, "No fade");
  await phone.waitForTimeout(800); await phone.screenshot({ path: join(dir, spec.name + "-phone-dark.png"), fullPage: true });
  await phone.close();
  await checkFull(open, spec);
  // and once with the page's own clock
  const running = await open({ viewport: { width: 1000, height: 1200 } }, ""); await running.click("[data-do=play]"); await running.waitForTimeout(700); assert(await running.evaluate(() => ride.playing && ride.t > trip.start + .005)); await running.close();
  assert.deepEqual(errors, []);
}

// The full view: the picture fills the window, the sheet over it never moves the buttons or hides the traveller, touch works, and every stop can be read.
async function checkFull(open, spec) {
  await Promise.all([[390, 844], [360, 640], [844, 390], [1280, 800], [1000, 1200]].map(async ([width, height]) => {
    const wide = width >= 900, page = await open({ viewport: { width, height }, hasTouch: true, isMobile: !wide, deviceScaleFactor: 2 }), at = `${width} × ${height}: `; await page.waitForTimeout(400);
    const look = () => page.evaluate(() => { const box = q => { const r = document.querySelector(q).getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round); }; return { t: ride.t, playing: ride.playing, mode: ride.mode, sheet: document.documentElement.dataset.sheet, yaw: inside.look.yaw, picture: box("#inside"), box: box(".ride-sheet"), next: box("[data-do=next]"), text: !!document.querySelector(".ride-text").offsetHeight }; });
    const stops = await page.evaluate(() => trip.stops.map((s, i) => { ride.go(i); const text = document.querySelector(".ride-text"), card = text.parentElement, sheet = document.querySelector(".ride-sheet").getBoundingClientRect(), scene = ride.scenes[trip.sceneAt?.(ride.t) || 0], v = scene.view; if (!v.canvas) return { id: s.id }; const d = (scene.aim ? scene.aim((trip.local || (t => t))(ride.t)) : v.traveller.p) /* what the eye follows */.map((x, k) => x - v.eye.p[k]), dot = a => d.reduce((s, x, k) => s + x * a[k], 0), [right, bottom] = v.canvas.covered, F = Math.max(innerWidth - right, innerHeight - bottom) * .6;
      return { id: s.id, next: document.querySelector("[data-do=next]").getBoundingClientRect().top, whole: innerWidth >= 900 ? document.querySelector(".ride-time").getBoundingClientRect().bottom <= innerHeight : card.scrollHeight <= card.clientHeight + 1 && text.getBoundingClientRect().bottom <= document.querySelector(".ride-line").getBoundingClientRect().top + 1, x: (innerWidth - right) / 2 + dot(v.eye.r) / dot(v.eye.f) * F, y: (innerHeight - bottom) / 2 - dot(v.eye.u) / dot(v.eye.f) * F, free: innerWidth > innerHeight || innerWidth >= 900 ? [sheet.left, document.querySelector(".ride-bar").getBoundingClientRect().bottom] : [innerWidth, sheet.top] }; }));
    for (const s of stops.filter(s => s.free)) { assert(Math.abs(s.next - stops[0].next) < 1, at + "the buttons move at " + s.id); assert(s.whole, at + "text cut off at " + s.id); assert(s.x > 0 && s.x < s.free[0] && s.y > 50 && s.y < s.free[1], at + "the traveller is hidden at " + s.id); }
    let now = await look(); assert.deepEqual(now.picture, [0, 0, width, height]); assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    for (const q of ["[data-do=previous]", "[data-do=play]", "[data-do=next]", ...(wide ? [] : [".ride-more"]), ".ride-close", ".ride-switch"]) assert(await page.evaluate(q => { const r = document.querySelector(q).getBoundingClientRect(); return Math.min(r.width, r.height) >= 44 && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2).closest(q); }, q), at + q);
    // a tap plays and pauses, a drag looks around, a swipe folds and opens the sheet
    const X = width > height ? 150 : 120, Y = 200 + 100 * wide; await page.touchscreen.tap(X, Y); assert((await look()).playing, at + "a tap plays"); await page.touchscreen.tap(X, Y); assert(!(await look()).playing, at + "a tap pauses");
    const pull = async (x, y, X, Y) => { await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move((x + X) / 2, (y + Y) / 2); await page.mouse.move(X, Y); await page.mouse.up(); await page.waitForTimeout(80); return look(); };
    now = await pull(X, Y, X + 80, Y); assert(now.yaw < -10 && !now.playing, at + "a drag looks around");
    if (wide) { // everything is in the column, which a button hides and brings back
      assert(await page.evaluate(() => [".ride-time", ".ride-stops", "[data-speeds]", ".ride-extra"].every(q => document.querySelector(q).offsetHeight)), at + "the column has it all");
      await page.click(".ride-grip"); const hid = await look(); assert(!hid.text && hid.sheet === "folded" && Math.abs(hid.next[1] - now.next[1]) < 2, at + "hides"); await page.click(".ride-grip"); assert((await look()).text, at + "shows"); await page.locator(".ride-stops button").nth(1).click(); assert.equal(await page.evaluate(() => ride.stop), 1);
      // the list of stops hides and stays hidden on the next ride, without moving the settings; the current stop is always in view
      const list = () => page.evaluate(() => { const r = q => document.querySelector(q).getBoundingClientRect(), box = r(".ride-stops"), on = r(".ride-stops [aria-current=step]"); return { shown: box.height > 0, said: document.querySelector(".ride-route").getAttribute("aria-expanded"), speeds: Math.round(r("[data-speeds]").top), seen: on.top >= box.top - 1 && on.bottom <= box.bottom + 1 }; }), before = await list(),
        settled = async good => { let now = await list(); for (let i = 0; i < 40 && !good(now); i++) { await page.waitForTimeout(50); now = await list(); } return now; }; /* a busy machine takes a moment */
      for (let i = 0, n = await page.evaluate(() => trip.stops.length); i < n; i++) { await page.evaluate(i => ride.go(i), i); assert((await list()).seen, at + "stop " + (i + 1) + " is in view in the list"); }
      await page.click(".ride-route"); let after = await list(); assert(!after.shown && after.said === "false" && after.speeds === before.speeds, at + "the stops hide"); await page.reload(); await page.waitForTimeout(400); assert(!(await list()).shown, at + "the stops stay hidden");
      await page.evaluate(() => ride.go(trip.stops.length - 1)); await page.click(".ride-route"); after = await settled(l => l.shown && l.seen); assert(after.shown && after.seen && after.said === "true" && after.speeds === before.speeds, at + "the stops show again");
      await page.evaluate(() => { ride.go(0); ride.intro(true); }); await page.waitForTimeout(100); await page.evaluate(() => ride.go(trip.stops.length - 3)); assert((await settled(l => l.seen)).seen, at + "a late stop chosen from the introduction is in view"); await page.evaluate(() => ride.go(1));
    } else {
    const { box } = now, gx = box[0] + box[2] / 2, folded = await pull(gx, box[1] + 12, gx, box[1] + 80); assert(folded.sheet === "folded" && !folded.text && folded.box[3] < box[3], at + "folds"); assert(Math.abs(folded.next[1] - now.next[1]) < 2, at + "the buttons stay when it folds");
    now = await pull(gx, folded.box[1] + 12, gx, folded.box[1] - 60); assert.equal(now.sheet, "normal"); await page.tap(".ride-more"); assert.equal((await look()).sheet, "open"); await page.locator(".ride-stops button").nth(1).tap(); now = await look(); assert(now.sheet === "normal" && await page.evaluate(() => ride.stop) === 1, at + "a stop from the list");
    }
    await page.tap(".ride-switch"); assert.equal((await look()).mode, "outside"); await page.tap(".ride-switch"); assert.equal((await look()).mode, "ride");
    // Reading time: every stop lasts as long as its text needs, and the clock's slowdown is the real one
    const pace = await page.evaluate(() => { const out = trip.stops.map(() => 0), said = [], F = 1 / 60, paint = inside.draw; inside.draw = () => {}; /* the clock only */ ride.go(0); ride.toggle(); for (let i = 0; i < 20000 && ride.playing; i++) { const clock = trip.clock || (t => t), at = trip.sceneAt || (() => 0), t = ride.t, k = ride.stop, words = document.querySelector(".ride-time").textContent, faster = words.match(/([\d.]+) times faster/), slowed = words.match(/slowed (?:about )?([\d.,]+)/), calendar = words.match(/([\d.]+) s per year/), n = calendar ? 10 * Number(calendar[1]) : words.includes("Final comparison") && trip.years ? ride.slow / ride.rate() : faster ? 1 / faster[1] : slowed ? +slowed[1].replaceAll(",", "") : 1; ride.frame(F); out[k] += F; if (out[k] > 2 && ride.stop === k && ride.playing && at(t) === at(ride.t)) said.push([F / (clock(ride.t) - clock(t)) / n, k]); } inside.draw = paint; return { out, need: trip.stops.map(s => STOPS[s.id][1].split(/\s+/).length / 3.3), worst: said.reduce((a, b) => Math.abs(b[0] - 1) > Math.abs(a[0] - 1) ? b : a) }; });
    pace.out.forEach((s, i) => assert(s >= pace.need[i], `${at}stop ${i + 1} lasts ${s} s, its text needs ${pace.need[i]}`)); assert(Math.abs(pace.worst[0] - 1) < ({ oxygen: .36, current: .12, "current-block": .12, starch: .07 }[spec.name] || .03) /* these round it */, at + "the slowdown on the clock " + pace.worst);
    // fewer dots when frames take long and that helps, and all of them again as soon as the picture stands still
    const dots = await page.evaluate(() => { const w = inside.node.width, frame = () => ride.frame(.01 + .03 * (inside.node.width / w) ** 2); ride.go(0); ride.toggle(); const stop = ride.stop; for (let i = 0; i < 175 && ride.stop === stop; i++) frame(); const low = inside.node.width; ride.toggle(); frame(); return [w, low, inside.node.width]; }); assert(dots[0] === width * 2 && dots[1] < width * 1.6 && dots[1] >= width && dots[2] === dots[0], at + "dots " + dots);
    await page.tap(".ride-close"); await page.waitForURL(new RegExp("organs/" + spec.folder)); await page.close();
  }));
  // a window that changes shape and back is the same again
  const page = await open({ viewport: { width: 1280, height: 800 } }), shape = () => page.evaluate(() => [document.documentElement.dataset.shape, ...["#inside", ".ride-bar", ".ride-sheet", ".ride-stops"].map(q => { const r = document.querySelector(q).getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round); })]); await page.waitForTimeout(300); const wide = await shape(); assert.equal(wide[0], "wide");
  for (const [width, height, is] of [[390, 844, "upright"], [844, 390, "side"], [768, 1024, "upright"], [1280, 800, "wide"]]) { await page.setViewportSize({ width, height }); await page.waitForTimeout(300); assert.equal((await shape())[0], is); } assert.deepEqual(await shape(), wide); await page.close();
}
// The red cell: its saturation and colour are the body page's, its pressures the simulated heart's, its waits real.
async function checkCell(page) {
  const body = await site("index.html"), num = re => +body.match(re)[1];
  const arterial = num(/spo2:\s+\[.*?\[6\.6,([\d.]+)\],\[16\.8/), arms = num(/out\.extract = \{.*?arms: ([\d.]+)/);
  const colour = body.match(/const satCol = (sat => \{[\s\S]*?\});/)[1], RED = body.match(/RED = "(#\w+)"/)?.[1] || "#d63340", BLUE = body.match(/BLUE = "(#\w+)"/)?.[1] || "#5a68bd"; assert(body.includes(RED) && body.includes(BLUE));
  const seen = await page.evaluate(() => ({
    way: Array.from({ length: 200 }, (_, i) => { const t = trip.end * i / 199; return [t, trip.sceneAt(t), trip.sat(t), trip.clock(t)]; }),
    colours: [68.25, 75, 82, 90, 97.5].map(s => [s, trip.satCol(s)]),
    left: ["pulmonaryVeins", "la", "mitral", "lv", "aorticValve", "aorta"].map(id => { const s = trip.stops.find(x => x.id === id); ride.to(s.t); ride.draw(); return [document.querySelector(".ride-state")?.textContent || document.querySelector("#ride").textContent, Heart.S.Pla, Heart.S.Plv, Heart.S.Pa].map((v, i) => i ? Math.round(v) : v); }),
    transit: trip.parts[1].to - trip.parts[1].from, beat: Recording.beats[1] - Recording.beats[0], starts: trip.parts.map(p => p.real)
  }));
  for (const [t, scene, sat] of seen.way) { if (scene === 0) assert(Math.abs(sat - arterial * (1 - arms)) < 1e-9); if (scene === 2) assert(Math.abs(sat - arterial) < 1e-9); }
  seen.way.reduce((a, b) => { assert(b[2] >= a[2] - 1e-9, "Saturation falls"); assert(b[3] > a[3], "The clock goes back"); return b; });
  const satCol = new Function("clamp", "lerp", "rgb2hex", "RED", "BLUE", "return " + colour)(x => Math.min(1, Math.max(0, x)), (a, b, t) => a + (b - a) * t, c => c, hex(RED), hex(BLUE));
  for (const [s, c] of seen.colours) satCol(s).forEach((v, i) => assert(Math.abs(v - c[i]) < 1.01, "Colour at " + s));
  for (const [text, la, lv, ao] of seen.left) assert(text.includes(`left atrium ${la}, left ventricle ${lv}, aorta ${ao} mmHg`), text);
  assert(Math.abs(seen.transit - .75) < 1e-9); assert(Math.abs(seen.starts[2] / seen.beat % 1) < 1e-6 || Math.abs(seen.starts[2] / seen.beat % 1 - 1) < 1e-6, "The same point of the beat");
}
// Oxygen: what the heart muscle takes, when the coronary artery fills, and how the blood moves in it are the heart page's.
async function checkOxygen(page) {
  // oxygen has no colour, and lets a little of what is behind it through
  const [r, g, b, alpha] = await page.evaluate(() => [...Molecules.balls.get(Molecules.CLEAR).getContext("2d").getImageData(32, 34, 1, 1).data]);
  assert(Math.max(r, g, b) - Math.min(r, g, b) < 20 && alpha > 150 && alpha < 240, "Oxygen: " + [r, g, b, alpha]);
  const heart = await site("organs/heart.html"), taken = +heart.match(/myocardium extracts ~(\d+)% of delivered/)[1] / 100;
  const seen = await page.evaluate(() => {
    const at = i => trip.parts[i], cor = trip.coronary, left = trip.scenes[3], door = left.doors.at(-1)[0]; let enter = left.start; while (left.position(enter) < door) enter += .001;
    const gaps = []; let systole = 0, all = 0;
    for (let t = cor.start + .01; t < cor.end - .01; t += .01) { Recording.show(t); const v = (cor.position(t + .004) - cor.position(t - .004)) / .008; gaps.push([v, Math.max(0, Heart.S.Pa - .9 * Heart.S.el * Heart.S.Plv) / 95]); }
    for (let t = 0; t < Recording.beats[1]; t += .002) { all += cor.flow(t); if (Recording.value(t, "el") > .08) systole += cor.flow(t); }
    return { bloodIn: trip.sat(at(5).from), bloodOut: trip.sat(at(5).to - 1e-9), lungOut: trip.sat(at(2).to - 1e-9), enter: Recording.value(enter, "el"), full: cor.flow(enter), most: Math.max(...gaps.map(g => g[1])), gaps, diastole: 1 - systole / all,
      joined: [at(3).trip.end, at(4).trip.start], clock: Array.from({ length: 300 }, (_, i) => trip.clock(trip.end * i / 299)), cards: trip.stops.map(s => { ride.to(s.t); return document.querySelector(".ride-time").textContent; }), last: Recording.SECONDS - cor.end };
  });
  assert(Math.abs(1 - seen.bloodOut / seen.bloodIn - taken) < .005, "Extraction " + (1 - seen.bloodOut / seen.bloodIn)); assert(Math.abs(seen.lungOut - seen.bloodIn) < .01);
  assert(seen.enter < .15 && seen.full > .9 * seen.most, `Enters while the ventricle relaxes: ${seen.enter}, ${seen.full}`); assert(seen.diastole > .5, "Mostly in diastole: " + seen.diastole);
  const k = seen.gaps.reduce((s, g) => s + g[0], 0) / seen.gaps.reduce((s, g) => s + g[1], 0); for (const [v, f] of seen.gaps) assert(Math.abs(v / k - f) < .05, `The blood's speed follows the flow: ${v / k}, ${f}`);
  assert.equal(seen.joined[0], seen.joined[1]); assert(seen.last > 0);
  seen.clock.reduce((a, b) => { assert(b > a, "The clock goes back"); return b; }); for (const c of seen.cards) assert.match(c, /enlarged about/);
}
// The electric current: the front is where the conduction model has it at the same moment of the same beat, and every stop comes on time.
async function checkCurrent(page, block) {
  const seen = await page.evaluate(() => {
    const out = [], A = Anatomy, kinds = trip.parts.map(p => p.kind), pulse = Recording.pulses.find(p => p.t === trip.P.t);
    for (let i = 0; i <= 420; i++) {
      const t = trip.end * i / 420, scene = trip.scenes[trip.sceneAt(t)], real = trip.clock(t); if (!scene.front) continue;
      Recording.show(trip.beatAt(t)); outside.step(0, 0); const [w, x] = scene.front(real); let last = -1; w.lit.forEach((v, k) => { if (v > 0) last = k; });
      out.push({ real, part: w.part, mine: x * (w.n - 1), model: last });
    }
    const way = Array.from({ length: 400 }, (_, i) => { const t = trip.end * i / 399; return [trip.clock(t), trip.slowAt(t, 1), kinds[trip.sceneAt(t)]]; });
    ride.to(trip.end); ride.draw(); const zero = Heart.S.t - trip.clock(trip.end), next = Heart.S.V.find(v => v.t > zero + .02);
    ride.to(0); const card = document.querySelector(".ride-time").textContent, m = trip.model;
    return { out, way, card, pulse, times: Object.fromEntries(trip.stops.map(s => [s.id, trip.clock(s.t)])), next: { at: next.t - zero, junc: next.junc },
      wall: m && [.0, .25, .5, .75, 1].map(d => { const a = A.endo(m.u, m.phi), b = A.outer(m.u, m.phi); return [trip.V + A.ventricularTimes(A.wallPoint(m.u, a + (b - a) * d, m.phi)).n, d]; }),
      depth: m && Array.from({ length: 200 }, (_, i) => { const s = m.muscle, t = s.end * i / 199; return [m.IN + t / 10, s.path.at(s.position(t))[2]]; }), volts: m && [0, .1, .2, .3, .4, .6].map(u => { const p = trip.parts[3]; Recording.show(trip.beatAt(p.from + Math.min(u, p.to - p.from - 1e-6))); return trip.voltage(u); }) };
  });
  // The card says the same whether the reader rides to a stop or jumps there from any other.
  const jumps = await page.evaluate(() => { const card = i => { ride.to(trip.stops[i].t); return document.querySelector(".ride-time").textContent; }, all = trip.stops.map((_, i) => i), once = all.map(card); return all.every(i => all.every(k => { card(k); ride.draw(); return card(i) === once[i]; })); }); assert(jumps, "A jump changes the card");
  const near = (a, b, d, what) => assert(Math.abs(a - b) <= d, `${what}: ${a}, ${b}`);
  assert(seen.out.length > (block ? 30 : 150)); for (const o of seen.out) if (o.mine > 0 && o.model >= 0) near(o.mine, o.model, 1.01, `Front in ${o.part} at ${o.real}`);
  assert(seen.out.filter(o => o.model >= 0).length > seen.out.length * .4); assert.match(seen.card, /not a particle/); assert.match(seen.card, /no single charge/);
  seen.way.reduce((a, b) => { assert(b[0] > a[0], "The clock goes back"); return b; }); for (const [, slow, kind] of seen.way) if (!["cell", "wait", "recover"].includes(kind)) assert.equal(slow, "300");
  near(seen.times.saNode, 0, 1e-9, "SA node"); near(seen.times.avNode, .045, 1e-9, "AV node");
  // The ride goes on until all of the ventricles is lit, and its last stop has the whole S wave.
  // The ECG has the proportions of ECG paper: 1 s (25 mm) is as wide as 2.5 mV (25 mm) is high. The ride's beat fits on a small phone.
  const paper = await page.evaluate(() => ({ ...strip.scale, wide: trip.clock(trip.end) * strip.scale.second })); assert(paper.second === 2.5 * paper.mV && paper.wide < 280, "ECG paper " + JSON.stringify(paper));
  const last = await page.evaluate(() => { const at = trip.clock(trip.stops.find(s => s.id === "sWave").t) - trip.V, zero = Recording.T0 + trip.P.t + trip.V, low = Array.from({ length: 101 }, (_, i) => [Heart.ecg("II", zero + i / 1000, 0), i / 1000]).reduce((a, b) => b[0] < a[0] ? b : a); let latest = 0; for (let u = .01; u < 1; u += .02) for (let p = 0; p < 360; p += 15) latest = Math.max(latest, Anatomy.ventricularTimes(Anatomy.wallPoint(u, Anatomy.outer(u, p), p)).n); return { at, low, latest, end: trip.clock(trip.stops.at(-1).t) - trip.V, after: Heart.ecg("II", zero + .1, 0) }; });
  assert(last.low[0] < -.05 && last.at < last.low[1] && last.low[1] < last.end && last.latest < last.end && Math.abs(last.after) < .02, "S wave " + JSON.stringify(last));
  // Then the T wave, whole. The outer layer recovers before the inner one, and by the end all of it has.
  const t = await page.evaluate(() => { const zero = Recording.T0 + trip.P.t + trip.V, at = trip.clock(trip.stops.at(-1).t) - trip.V, end = trip.clock(trip.end) - trip.V; let top = [0, 0]; for (let s = .12; s < end; s += .002){ const v = Heart.ecg("II", zero + s, 0); if (v > top[0]) top = [v, s]; }
    const mean = (s, deep) => { Recording.show(trip.P.t + trip.V + s); outside.step(0, 0); const l = [...outside.meshes, ...outside.sheet()].filter(m => m.times && m.wave === "ventricles").flatMap(m => [...m.on].filter((v, k) => deep ? m.times[k].depth > .8 : m.times[k].depth < .1)); return l.reduce((a, b) => a + b) / l.length; };
    return { at, top, end, outer: mean(trip.QT - .09, true), inner: mean(trip.QT - .09, false), full: mean(.12, true), left: Math.max(mean(end, true), mean(end, false)) }; });
  assert(t.at < t.top[1] - .05 && t.top[1] < t.end - .05 && t.top[0] > .2 && t.full > .99 && t.outer < t.inner - .3 && t.left < .01, "T wave " + JSON.stringify(t));
  if (block) { assert(!seen.pulse.cond && seen.next.junc && seen.next.at > .25); near(seen.times.escape, seen.next.at, 1e-6, "Escape beat"); return; }
  const pr = seen.pulse.pr; assert(seen.pulse.cond && !seen.next.junc); near(seen.next.at, pr, .001, "PR interval");
  for (const [id, t] of [["his", pr - .045], ["lbb", pr - .03], ["purkinje", pr], ["wall", seen.wall[0][0]]]) near(seen.times[id], t, .001, id);
  const z = seen.depth.map(d => d[1]), first = seen.wall[0][0]; for (const [t, d] of seen.wall) { const at = seen.depth.reduce((a, b) => Math.abs(b[0] - t) < Math.abs(a[0] - t) ? b : a)[1]; near((z[0] - at) / (z[0] - Math.min(...z)), d, .03, "Depth in the wall at " + (t - first)); }
  assert(seen.volts[0] < -85 && Math.max(...seen.volts) > 15 && seen.volts[5] > 0, "Voltage " + seen.volts);
}
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

// The bite: its valves, squeeze, emptying and bile are the gut page's own model's, and its times the body page's bite journey's.
/* The community is the gut page's own, and the crowd is thick or thin. */
async function checkCrowd(page, thin) {
  const live = await site("organs/gut.html"), text = await read("gut/microbes.js"), copy = text.slice(text.indexOf("/* copy */") + 11, text.indexOf("\n/* end of copy */"));
  assert(copy.length > 1000 && live.includes(copy.slice(copy.indexOf("function microbes"))) && live.includes(copy.slice(0, copy.indexOf("function microbes"))), "microbes.js is not the live page's");
  const s = await page.evaluate(() => { const at = t => { ride.to(t); ride.draw(); return document.querySelector(".ride-gauge b").textContent; }, gauge = at(trip.stops[2].still), wake = trip.parts.find(p => p.trip === trip.waking); return { rich: trip.now.rich, count: trip.crowd.count, near: trip.crowd.near, gauge, shut: trip.caecum.open(0), acid: Recording.at("ph", 88), sleep: [wake.from, (wake.from + wake.to) / 2, wake.to - 1e-6].map(at) }; });
  assert.equal(s.rich, thin ? 105 : 190); assert.equal(s.gauge, "about " + s.rich); assert(thin ? s.count < 300 && s.near < 25 : /* near counts the specks of food too */ s.count > 1500 && s.near > 30, JSON.stringify(s)); assert(s.shut < .05, "The valve is shut at first");
  assert(s.acid < 3, "Too little acid to kill the active cells"); assert.deepEqual(s.sleep, ["asleep", "waking", "awake"]);
  if (thin) { // one becomes eight, the wall fails, the drug leaves only spores, and the healthy crowd is back
    const x = await page.evaluate(() => { const { eat, cell, gaps, drug, full } = trip.later, read = (s, k) => { const p = trip.parts.find(p => p.trip === s); ride.to(k < 1 ? p.from + k * (p.to - p.from) : p.to - 1e-6); return document.querySelector(".ride-gauge b").textContent; };
      return [[0, 1].map(k => read(eat, k)), read(cell, 0), read(gaps, 1), [0, 1].map(k => read(drug, k)), [read(full, 1), full.count, trip.now.rich]]; });
    assert.deepEqual(x, [["1", "8"], "whole", "leaking", ["10 · spores 4", "0 · spores 5"], ["about 190", 1750, 105]]); return;
  }
  // it stops growing, never touches the inner mucus, which is 1 high, and leaves alone
  const h = await page.evaluate(() => { const { hungry, wall } = trip.later; let low = 9; for (let i = 0; i <= 200; i++) low = Math.min(low, wall.path.at(wall.position(wall.end * i / 200))[1] / wall.Z); ride.to(trip.end); return { low, growth: [0, hungry.end].map(hungry.growth), left: document.querySelector(".ride-gauge b").textContent, hours: trip.clock(trip.end) / 3600 }; });
  assert(h.low > 1.15 && h.low < 1.6, "The mucus: " + h.low); assert.deepEqual(h.growth, [1, 0]); assert.equal(h.left, "0"); assert(h.hours > 34 && h.hours < 37);
}

async function checkStarch(page) {
  const legs = (await site("index.html")).match(/id: "carb"[\s\S]*?legs: \[([\s\S]*?)\n  \] \}/)[1], leg = id => +legs.match(new RegExp(`stop: "${id}"[^}]*? t: ([\\d.]+)`))[1], start = { stomach: leg("swallow") }; start.duodenum = start.stomach + leg("stomachCarb"); start.small = start.duodenum + leg("duodenumCarb"); start.cell = start.small + leg("brushBorder");
  const s = await page.evaluate(() => {
    const p = trip.parts, [swallow, mixing, emptying, duodenum, jejunum] = p.map(x => x.trip), many = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n)), real = (i, t) => p[i].real + (t - p[i].from) * p[i].rate;
    const passes = (trip, door, lag) => { let a = 0, b = trip.end; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (trip.position(m) - lag < door) a = m; else b = m; } return trip.minute * 60 + trip.sec(a); };
    const wave = many(300, u => { const sec = u * 40, at = emptying.sec(emptying.end * u); return [emptying.opens(at), emptying.wave.force(at - Tract.TRAVEL)]; });
    return { les: passes(swallow, swallow.doors[0][0], 0), lesAfter: passes(swallow, swallow.doors[0][0], swallow.lag), lesOpen: many(100, u => [swallow.minute * 60 + swallow.sec(swallow.end * u), swallow.les(swallow.end * u)]), out: passes(emptying, emptying.doors[0][0], 0), wave,
      stomachWaves: emptying.wave.starts.slice(1).map((x, i) => x - emptying.wave.starts[i]), smallWaves: duodenum.muscle.starts.slice(1).map((x, i) => x - duodenum.muscle.starts[i]), lag: Recording.lag, early: Recording.emptying(.5), late: Recording.emptying(35), before: Recording.oddi(-10), after: Recording.oddi(36),
      times: trip.stops.map(x => [x.id, trip.clock(x.t)]), clock: many(400, u => trip.clock(trip.end * u)), share: many(400, u => trip.share(trip.end * u)), beads: [trip.beads(0), trip.beads(p[4].from)], ends: p.map(x => x.real + (x.to - x.from) * x.rate), starts: p.map(x => x.real),
      left: trip.stops.map(x => { ride.to(x.t); return document.querySelector(".ride-time").textContent; }), page: [Gut.atT(Recording.at ? Gut.meal("toast").left : [], 34.6)] };
  });
  const near = (a, b, d, what) => assert(Math.abs(a - b) <= d, `${what}: ${a}, ${b}`), time = Object.fromEntries(s.times);
  near(s.les, start.stomach, 1, "Reaches the stomach"); near(s.out, start.duodenum, 30, "Leaves the stomach");
  assert(time.jejunum > start.small && time.jejunum < start.cell && time.sglt1 > start.small && time.sglt1 < start.cell, "The small intestine: " + time.jejunum + ", " + time.sglt1);
  // the lower sphincter relaxes as the swallow begins and shuts once the bite has passed
  for (const [t, o] of s.lesOpen) if (t > .9 && t < s.lesAfter) assert(o > .85, "Lower sphincter at " + t); assert(s.lesOpen.at(-1)[1] < .1);
  // the pylorus is open between the waves and shut as each arrives. Nothing leaves before the food is ground
  assert(s.wave.some(w => w[0] > .95) && s.wave.some(w => w[1] > .5)); for (const [open, force] of s.wave) if (force > .3) assert(open < .05, "Pylorus open under a wave"); assert(s.early === 0 && s.late > 2 && s.late < 4 && s.lag > 10, "Emptying"); assert(s.before === 0 && s.after > .5, "Sphincter of Oddi");
  for (const x of s.stomachWaves) near(x, 20, .3, "3 waves a minute"); for (const x of s.smallWaves) near(x, 60 / 11.5, .3, "11 to 12 waves a minute");
  s.clock.reduce((a, b) => { assert(b > a, "The clock goes back"); return b; }); s.share.reduce((a, b) => { assert(b <= a + 1e-9, "Starch comes back"); return b; }); assert(s.share[0] === 100 && s.share.at(-1) === 0 && s.beads[0] > s.beads[1]); s.starts.slice(1).forEach((x, i) => assert(x >= s.ends[i] - 1e-6, "Scenes overlap: " + i));
  assert(s.left[4].includes(Math.round(s.page[0]) + "% of the meal still in the stomach"), s.left[4]);
}

// The drop of water: what is left of the filtrate and how concentrated it is are the kidney page's own at every place of the nephron, and its times the body page's journey's.
// What lies past a bend is hidden: a cell or molecule whose line of sight leaves the tube by more than its own size is not painted.
async function checkBends(page){
  const seen = await page.evaluate(() => {
    const out = { hidden: 0, painted: 0, shown: 0 }, at = ride.t, maybe = []; let now = [], skip = -1;
    const scenes = trip.scenes || [trip], own = scenes.map(s => s.sprites);
    scenes.forEach((s, i) => { if (own[i]) s.sprites = t => now = own[i].call(s, t).map((x, k) => ({ ...x, paint(ctx, q){ if (k === skip) return; if (ctx.canvas === inside.node) this.done = true; x.paint(ctx, q); } })); });
    for (let i = 0; i <= 150; i++){
      const t = trip.start + (trip.end - trip.start) * Math.min(.9999, i / 150), scene = scenes[trip.sceneAt ? trip.sceneAt(t) : 0], room = scene.rooms[0]; /* tubes only: the stomach's holds is no distance, and what stands in a room covers things in order of depth */ if (scene.rooms.length > 1 || !scene.sprites || room.id === "stomach" || room.meshes.some(m => m.occludes)) continue;
      now = []; Recording.show(trip.beatAt ? trip.beatAt(t) : t); inside.draw(t); const { p: eye } = inside.eye;
      for (const s of now){ let out1 = 0; for (let k = 1; k < 40; k++) out1 = Math.max(out1, -room.holds(eye.map((v, j) => v + (s.p[j] - v) * k / 40))); if (out1 > s.size * 1.5 + .03){ out.hidden++; if (s.done && !s.through) maybe.push([t, now.indexOf(s)]); } else if (s.done) out.shown++; }
    }
    /* one may be painted with all of it clipped away: then the picture is the same without it */
    const pen = inside.node.getContext("2d"), look = () => pen.getImageData(0, 0, inside.node.width, inside.node.height).data;
    for (const [t, k] of maybe){
      Recording.show(trip.beatAt ? trip.beatAt(t) : t); skip = -1; inside.draw(t); const a = look(); skip = k; inside.draw(t); const b = look(); skip = -1;
      let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 30) n++; if (n > 2) out.painted++;
    }
    scenes.forEach((s, i) => { if (own[i]) s.sprites = own[i]; }); ride.t = at; ride.draw(); return out;
  });
  assert(seen.hidden > 20 && seen.shown > 100, "No bends to check " + JSON.stringify(seen)); assert(seen.painted === 0, "Seen through the wall of a bend: " + JSON.stringify(seen));
}
async function checkWater(page, open, little) {
  const kidney = await open({ viewport: { width: 1000, height: 800 } }, "/../../../../organs/kidneys.html"), places = [["pct", .25], ["pct", .9], ["tdl", .4], ["atl", .1], ["atl", .9], ["tal", .2], ["tal", 1], ["dct", .5], ["cd", .1], ["cd", .5], ["cd", 1]];
  // the page keeps its nephron to itself, so that part is taken from its text
  const text = await site("organs/kidneys.html"), code = text.slice(text.indexOf("const NY = {"), text.indexOf("let neph = null;")) + text.slice(text.indexOf("const SEG_END"), text.indexOf("function animateNephron"));
  const live = await kidney.evaluate(([little, places, code]) => {
    const { Kid } = window.__kidney, { nephronState, fracOsm, NSEG } = new Function("Kid", "P", "LEVELS_N", "clamp", "lerp", code + "; return { nephronState, fracOsm, NSEG }")(Kid, () => Kid.K.p, 6, (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), (a, b, t) => a + (b - a) * t);
    Kid.K.p.map = 90; Kid.settle(48); if (little) { Kid.K.p.drink = "none"; Kid.advance(720); } else { Kid.K.W.gut += 1000; Kid.advance(60); }
    const N = nephronState(), D = Kid.K.D; return { V: D.V, uosm: D.uosm, adh: D.adh, tip: D.tip, places: places.map(([id, t]) => { const sg = NSEG.find(s => s.id === id), path = document.createElementNS("http://www.w3.org/2000/svg", "path"); path.setAttribute("d", sg.d); const y = path.getPointAtLength(path.getTotalLength() * t).y, q = fracOsm(sg, t, y, N); return [q.f, q.o, N.Iy(y)]; }) };
  }, [little, places, code]); await kidney.close();
  const s = await page.evaluate(places => { const S = KidneyShape.seg, many = (a, b) => Array.from({ length: 41 }, (_, i) => Math.round(1e6 * Recording.water(a + (b - a) * i / 40)) / 1e6), n = trip.parts[4], left = many(S.tdl.to, S.tal.to), salt = [S.atl.from, S.tal.to].map(i => Recording.salt(i));
    return { V: Recording.D.V, uosm: Recording.D.uosm, adh: Recording.D.adh, tip: Recording.D.tip, places: places.map(([id, t]) => { const q = Recording.at(S[id].from + (S[id].to - S[id].from) * t); return [q.f, q.o, q.around]; }), left, salt, times: Object.fromEntries(trip.stops.map(x => [x.id, trip.clock(x.t)])), clock: Array.from({ length: 500 }, (_, i) => trip.clock(trip.end * i / 500)), end: trip.clock(trip.end), part: n.real, ends: n.trip.ends.map(e => e[1]), shares: trip.stops.map(x => { ride.to(x.t); return document.querySelector(".ride-gauge b").textContent; }) }; }, places);
  const near = (a, b, d, what) => assert(Math.abs(a - b) <= d, `${what}: ${a}, ${b}`);
  for (const k of ["V", "uosm", "adh", "tip"]) near(s[k], live[k], 1e-6 * live[k] + 1e-9, k); places.forEach((p, i) => { near(s.places[i][0], live.places[i][0], .006, "Share left at " + p); for (const k of [1, 2]) near(s.places[i][k], live.places[i][k], 8, "Osmolality at " + p); });
  // the ascending limb lets salt out and no water
  assert(new Set(s.left).size === 1 && s.salt[1] < s.salt[0] * .7, "Ascending limb " + s.salt); assert(little ? s.uosm > 900 && s.adh > 3 : s.uosm < 120 && s.adh < .1, "ADH");
  s.clock.reduce((a, b) => { assert(b > a, "The clock goes back"); return b; });
  const legs = (await site("index.html")).split("const kidneyLegs")[1], leg = id => +legs.match(new RegExp(`stop: ${id}[^}]*? t: ([\\d.]+)`))[1], t = s.times;
  near(s.part + s.ends[1] - t.filtered, leg('"filtered"'), .01, "Filtered"); near(t.filtered - t.afferent, leg('"afferent"'), .01, "Afferent");
  ["pt", "loop", '"distal"', ...(little ? [] : ["cd"])].forEach((id, i) => near(s.ends[i + 2] - s.ends[i + 1], leg(id), .01, id)); near(t.tdl - s.part, s.ends[2], .3, "Descending limb");
  if (!little) near(s.end - t.papilla, leg('"ureter"'), .01, "Ureter");
}

// The heart, the gut and the kidney the rides run on are copies of the pages': a change there must reach the rides.
async function checkCopies(organ) {
  const live = await site(`organs/${organ}.html`), text = await read(organ + "/simulation.js"), copy = text.slice(text.indexOf("/* copy */") + 10, text.indexOf("/* end of copy */"));
  assert(copy.length > 5000); for (const line of copy.split("\n")) assert(live.includes(line), "simulation.js, not on the live page: " + line);
}

// The engine works without any organ: no file of it names one's code, and the test ride through a tube runs on the engine alone.
async function checkEngine(browser, base) {
  for (const f of readdirSync(join(here, "engine")).filter(f => f.endsWith(".js"))) assert.doesNotMatch(await read("engine/" + f), /\b(Recording|Heart|Anatomy|conductionModel)\b/, "engine/" + f + " needs the heart");
  const page = await browser.newPage({ viewport: { width: 1000, height: 800 } }), errors = [], asked = []; page.on("pageerror", e => errors.push(e.stack)); page.on("request", r => asked.push(r.url()));
  await page.goto(`${base}/tube/tube.html?fixed`);
  const seen = await page.evaluate(() => { ride.go(0); ride.toggle(); for (let i = 0; i < 2000 && ride.playing; i++) ride.frame(1 / 30); ride.draw(); const faces = inside.faces; ride.mode = "outside"; ride.sync(); ride.draw(); const { width, height } = outside.node, d = outside.node.getContext("2d").getImageData(0, 0, width, height).data; let ink = 0; for (let i = 3; i < d.length; i += 4) ink += d[i] > 0; return { ended: ride.t === trip.end, faces, ink: ink / (width * height) }; });
  assert(seen.ended && seen.faces > 50 && seen.ink > .05, JSON.stringify(seen)); assert.deepEqual(errors, []); for (const url of asked) assert.match(url, /\/(engine|tube)\/|favicon|version.css/, "The tube asks for " + url); await page.close();
}

const args = process.argv.slice(2), timed = args.includes("--timing"), names = args.filter(a => !a.startsWith("-"));
for (const n of names) if (!RIDES.some(r => r.name === n)) { console.error(`No ride is called ${n}. There are: ${RIDES.map(r => r.name).join(", ")}`); process.exit(2); }
const { chromium } = createRequire(import.meta.url)("playwright"), dir = process.env.SHOTS || mkdtempSync(join(tmpdir(), "rides-")); mkdirSync(dir, { recursive: true }); console.log("Screenshots:", dir);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8" };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)); if (path === "/favicon.ico") return res.writeHead(204).end();
  try { const body = await readFile(join(root, path)); res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }).end(body); } catch { res.writeHead(404).end(); }
});
await new Promise(done => server.listen(0, "127.0.0.1", done));
const base = `http://127.0.0.1:${server.address().port}/${relative(root, here).replaceAll("\\", "/")}`, browser = await chromium.launch(); let fails = 0;
const run = async (name, check) => { try { await check(); console.log("ok   ", name); } catch (error) { fails++; console.error("FAIL ", name, error); } };
await run("the simulated heart is the page's", () => checkCopies("heart"));
for (const [folder, name] of [["gut", "gut"], ["kidneys", "kidney"]]) if (existsSync(join(here, folder))) await run(`the simulated ${name} is the page's`, () => checkCopies(folder));
await run("sharpness drops only when that helps", async () => {
  const text = await read("engine/ride-controls.js"), make = new Function(text.slice(text.indexOf("function rideSharpness")) + "; return rideSharpness;")();
  const play = (cost, most = 2) => { const s = make(() => most), seen = [2]; for (let t = 0; t < 40;){ const d = cost(Math.min(s.dots, most), t); t += d; s.frame(d, Math.floor(t / 8)); if (s.dots !== seen.at(-1)) seen.push(s.dots); } return seen; };
  assert.deepEqual(play(() => .0167), [2], "Fast enough"); assert.deepEqual(play(() => .04, 1), [2], "No dots to spare");
  assert.deepEqual(play(() => .0333), [2, 1.5, 1.125, 1, 2], "A screen of 30 pictures a second gets its dots back, once");
  assert.deepEqual(play((d, t) => t > 3 && t < 6 ? .01 + .01 * d * d : .0167), [2, 1.5, 2], "Back after a slow spell");
  assert(play(d => .01 + .008 * d * d).filter(d => d === 2).length === 3, "Two more tries on a slow phone");
});
await run("the engine works without an organ", () => checkEngine(browser, base));
// one after the other when timed: that needs the machine to itself. Otherwise two at a time
const queue = RIDES.filter(r => !names.length || names.includes(r.name));
await Promise.all(Array.from({ length: timed ? 1 : 2 }, async () => { for (let ride; ride = queue.shift();) await run(ride.name + (timed ? "" : " (timing skipped)"), () => checkRide(browser, base, dir, timed, ride)); }));
await browser.close(); server.close(); process.exit(fails ? 1 : 0);
