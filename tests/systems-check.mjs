#!/usr/bin/env node
/* Headless check of the body systems on the starting page (Playwright + Chromium):
     node tests/systems-check.mjs            every system
     node tests/systems-check.mjs immune     only systems whose id contains "immune"
   For each body system it checks that:
     - its switch makes it the live system, and its layer is drawn (not .dim or .off);
     - the side panel shows its card with text, and a legend;
     - its numbered fact pins are drawn, one per pin in the content, and open a tip;
     - the hours of the day (sleep, breakfast, rest, the run, dinner) play for a few
       seconds each without page errors, and the physiology channels it reads are numbers;
     - the follow button in its card (if it has one) starts a journey with its card on the body;
     - ?live=<id> (the link the organ pages' lens cards use) opens it live;
     - switching it off hides its layer.
   For the circulation it plays the platelet journey (?ride=platelet:cut) stop by stop: its
   text at four levels, that the rider reaches the hip's marrow, the spleen and the cut in the
   forearm, the arrival, Replay, that making another system live ends the ride, and the blood
   and spleen panels' chips. It plays the drug and old red cell journeys (?ride=drug:<id>,
   ?ride=redcell:old) the same way, and for the nerves the light and sound journeys.
   For the immune system it also plays every infection journey (?ride=infection:<id>) stop by
   stop to the end, checks each stop's text at all four reading levels, the Vaccinated toggle
   (off for tetanus, met only vaccinated) and "Another germ", and that tapping an armpit node
   starts the splinter journey.
   For the muscles & skeleton it plays the step journey (?ride=step:<id>) stop by stop from
   an hour outside the run (the clock must jump to the run), checks its text at four levels,
   that the foot lands and the bone bends when the ride says (the stride is pinned to it),
   "Other leg" (with the motor cortex text for that side), and that tapping a shin starts a step on that side. Then it plays both calcium
   journeys (?ride=calcium:<id>) stop by stop: the ion from an hour outside lunch (the clock
   must jump to lunch) and vitamin D from the evening (the clock must jump to late morning),
   each making its own system live; it checks their text at four levels, that the rider
   reaches the duodenum, the parathyroids, the glomerulus and the thigh bone (the ion) or a
   sweat pore, the liver, the proximal tubule and the duodenum (vitamin D), the arrival,
   Replay, the panel's switch between the two, that making another system live ends the ride,
   the card's button, and the bones and skin panels' chips.
   For the skin it checks the heat balance: at rest radiation > convection > evaporation, in
   the run evaporation > convection > radiation, heat lost within 10% of heat made at noon and
   at the end of the run, skin cooler and skin blood flow ~4× higher in the run than at noon,
   and that the layer draws it: pores swollen with sweat and the heat arrows out in the run,
   dry pores at noon, and the rim cooler (bluer) in the run. Then it plays the heat journey
   (?ride=heat:<id>) stop by stop from an hour outside the run (the clock must jump to the
   run), checks its text at four levels, that the rider reaches the hypothalamus, a sweat
   pore and the air above it, Replay, the skin panel's chip, and that tapping a pore starts it.
   For the reproductive system it checks the HPG channels (the female's LH pulses slower asleep
   than awake, the male's steady, the morning testosterone peak, the pelvic blood slower in the
   run), that a GnRH pulse fires within one period and its LH and FSH reach the gonads (the
   feedback signs flash as the steroids come back), and that the Female / Male switch in the
   card swaps the drawn gonads and the sex-specific pins and is kept in the link as ?sex=.
   Then the menstrual cycle: the LH surge mid-cycle, progesterone and the core temperature
   (+0.3–0.5 °C) and a lower PaCO₂ in the luteal phase, nothing changed on day 8 or for the male,
   the card's day slider and its text, the corpus luteum after ovulation, the period's drops,
   the "+" signs in the surge, the time-lapse button, and ?day= in the link and back. Then it plays
   "follow a cycle" (?ride=cycle:<id>) stop by stop from day 1 to day 1 of the next cycle with the
   day clock still, checks its text at four levels, the rider at the follicle, the pituitary and
   the womb on the right days, Replay, that the male ends it, the card's button, the reproductive
   organs' chip, and that tapping an ovary starts it.
   It serves the repository on a local port itself. Needs the playwright package. */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { fullView } from "./full-view.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
process.env.LANG = "en_GB.UTF-8";   /* the browser in the site's own setting: an en-US one would show US units (UNITS JS) */
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const only = process.argv[2] || "";
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };

const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  try { const body = await readFile(join(root, path || "index.html")); res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }); res.end(body); }
  catch(e){ res.writeHead(404); res.end("not found"); }
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/index.html`;
const HOURS = [3, 7.75, 12, 17.5, 18.6, 19.6];
/* channels each system's animator reads (beyond the shared ones) */
const CHANNELS = { urinary: ["gfr", "urineFlow", "urineOsm", "renin", "bladder"], immune: ["lymphFlow", "chyle", "nodeTraffic", "spleen", "neutrophils", "lymphocytes", "il6"],
  musculoskeletal: ["muscleVO2", "muscleGlycogen", "lactate", "cadence", "grf", "boneStrain"],
  integumentary: ["skinTemp", "skinFlow", "sweatRate", "tewl", "heatMade", "heatRad", "heatConv", "heatEvap", "heatResp", "goose"],
  reproductive: ["cycleDay", "lhPulseF", "lhPulseM", "lh", "fsh", "oestradiol", "progesterone", "inhibinA", "inhibinB", "lining", "follicle", "testosterone", "testosteroneNmol", "pelvicFlow"] };

const browser = fullView(await chromium.launch());   /* the whole page: Full, welcome seen */
let failed = 0;
const ids = await (async () => {
  const p = await browser.newPage(); await p.goto(base); await p.waitForTimeout(600);
  const out = await p.evaluate(() => [...document.querySelectorAll("#sysSwitch [data-sys]")].map(e => e.dataset.sys)); await p.close(); return out;
})();
for (const id of ids.filter(x => x.includes(only))){
  console.log(id);
  const before = failed;
  const fail = msg => { failed++; console.log(`  ✗ ${msg}`); };
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error" && !/fonts\.g|ERR_|net::/.test(m.text())) errors.push(m.text()); });
  await page.goto(base + "?hour=12");
  await page.waitForTimeout(700);
  /* the page keeps its code in a closure; it exposes the store and the physiology here */
  await page.evaluate(() => { window.store = HumanPhysiology.store; window.Physio = HumanPhysiology.Physio;
    window.CONTENT = JSON.parse(document.getElementById("body-content").textContent); });

  /* the switch: show it, then make it live */
  if (!(await page.evaluate(i => store.get().shown[i], id))) await page.click(`#sysSwitch [data-sys="${id}"] .sw-tog`);
  await page.click(`#sysSwitch [data-sys="${id}"] .sw-name`);
  await page.waitForTimeout(400);
  const st = await page.evaluate(i => {
    const s = store.get(), layers = [...document.querySelectorAll(`#scene .sys-${i}`)];
    const card = document.querySelector(".sys-card h3");
    return { live: s.live, layers: layers.length, hidden: layers.filter(g => g.classList.contains("off") || g.classList.contains("dim")).length,
             card: card && card.textContent, name: CONTENT.systems[i].name, text: (document.querySelector(".sys-card p.text") || {}).textContent || "",
             legend: document.querySelectorAll(".sys-card .sys-legend li").length, pins: document.querySelectorAll("#s-pins .mk").length,
             want: (CONTENT.systems[i].pins || []).filter(p => !p.sex || p.sex === s.sex).length };
  }, id);
  if (st.live !== id) fail(`the switch did not make it live (live = ${st.live})`);
  if (!st.layers) fail("no .sys-" + id + " layer in the scene");
  if (st.hidden) fail(`${st.hidden} of its layers are dimmed or hidden while live`);
  if (st.card !== st.name) fail(`the panel card shows "${st.card}", not "${st.name}"`);
  if (st.text.length < 80) fail("the panel card has no text");
  if (id !== "endocrine" && !st.legend) fail("the card has no legend");
  if (st.pins !== st.want) fail(`${st.pins} fact pins drawn, ${st.want} in the content`);
  if (st.pins){
    await page.focus("#s-pins .mk");
    await page.keyboard.press("Enter");
    await page.waitForTimeout(150);
    const tip = await page.evaluate(() => (document.querySelector("#pinTip") || {}).textContent || "");
    if (tip.length < 20) fail("the first fact pin opens no tip");
  }

  /* the day: each hour plays for a moment */
  for (const h of HOURS){
    await page.evaluate(hh => store.set({ hour: hh }), h);
    await page.waitForTimeout(1500);
    const bad = await page.evaluate(([hh, keys]) => { const p = Physio.at(hh); return keys.filter(k => !Number.isFinite(p[k])); }, [h, CHANNELS[id] || []]);
    if (bad.length) fail(`at ${h} h these channels are not numbers: ${bad.join(", ")}`);
  }

  /* the card's follow button starts the system's journey */
  if (await page.$(".sys-card .follow-btn")){
    await page.click(".sys-card .follow-btn");
    await page.waitForTimeout(700);
    const j = await page.evaluate(() => ({ cards: document.querySelectorAll(".journey.on").length, h2: (document.querySelector("#panel h2") || {}).textContent || "" }));
    if (j.cards !== 1) fail(`the follow button shows ${j.cards} journey cards, not 1`);
    if (!/^Journey of|^Follow/i.test(j.h2) && j.h2.length < 5) fail("the follow button did not open the journey in the panel");
  }

  if (id === "circulatory"){ await platelets(page, fail); await lapses(page, fail, "drug"); await lapses(page, fail, "redcell"); }
  if (id === "nervous"){ await thighTaps(page, fail); await lapses(page, fail, "light"); await lapses(page, fail, "sound"); }
  if (id === "immune") await infections(page, fail);
  if (id === "musculoskeletal"){ await steps(page, fail); await calciums(page, fail); }
  if (id === "integumentary"){ await skin(page, fail); await heats(page, fail); }
  if (id === "reproductive") await repro(page, fail);

  /* the organ pages' lens link */
  await page.goto(base + `?live=${id}&hour=17.5`);
  await page.waitForTimeout(900);
  await page.evaluate(() => { window.store = HumanPhysiology.store; });
  if ((await page.evaluate(() => store.get().live)) !== id) fail(`?live=${id} did not open it live`);

  /* switching it off hides it */
  await page.click(`#sysSwitch [data-sys="${id}"] .sw-tog`);
  await page.waitForTimeout(300);
  const off = await page.evaluate(i => [...document.querySelectorAll(`#scene .sys-${i}`)].every(g => g.classList.contains("off")), id);
  if (!off) fail("switching it off left its layer drawn");

  if (errors.length) fail("page errors: " + [...new Set(errors)].join(" | "));
  if (failed === before) console.log("  ✓ live, card, pins, a day of hours, ?live link, off");
  await ctx.close();
}
await browser.close();
server.close();

/* every infection journey, stop by stop, plus the Vaccinated toggle and a tap on a node */
async function infections(page, fail){
  const C = await page.evaluate(() => CONTENT.infection);
  for (const [k, st] of Object.entries(C.stops))
    for (const lv of ["name", "ms", "hs", "college", "phd"]) if (!st[lv] || st[lv].length < (lv === "name" ? 3 : 40)) fail(`infection stop ${k} has no ${lv} text`);
  for (const j of Object.keys(C.journeys)){
    await page.goto(base + `?hour=10&ride=infection:${j}`);
    await page.waitForTimeout(900);
    await page.evaluate(() => { window.store = HumanPhysiology.store; });
    const st = await page.evaluate(() => ({ id: store.get().infection, live: store.get().live, n: document.querySelectorAll(".journey-steps li").length,
      card: document.querySelector("#infectionCard").classList.contains("on") }));
    if (st.id !== j || st.live !== "immune" || !st.card){ fail(`?ride=infection:${j} did not start it (${JSON.stringify(st)})`); continue; }
    const seen = new Set();
    for (let i = 0; i < st.n; i++){
      const r = await page.evaluate(() => ({ seg: store.get().infectionSeg, where: document.querySelector("#infectionCard .j-where").textContent,
        on: (document.querySelector(".journey-steps li.on") || {}).textContent, text: (document.querySelector("#panel .reading .text") || {}).textContent || "" }));
      if (r.where !== r.on) fail(`${j}, stop ${i + 1}: the card says "${r.where}" but the panel marks "${r.on}"`);
      if (r.text.length < 40) fail(`${j}, stop ${i + 1}: no text in the panel`);
      seen.add(r.seg);
      await page.click("#infectionCard [data-j=next]");
      await page.waitForTimeout(120);
    }
    const end = await page.evaluate(() => ({ toast: document.querySelector("#infectionCard .j-toast").textContent, meta: document.querySelector("#infectionCard .j-meta").textContent }));
    if (seen.size !== st.n) fail(`${j}: visited ${seen.size} of ${st.n} stops`);
    if (end.toast !== C.journeys[j].effect) fail(`${j}: arrival says "${end.toast}", not "${C.journeys[j].effect}"`);
    if (!/days/.test(end.meta)) fail(`${j}: the end says "${end.meta}", without the days it took`);
  }
  /* the Vaccinated toggle and "Another germ" keep the other setting */
  await page.click("#infectionCard [data-j=vax]"); await page.waitForTimeout(300);
  const a = await page.evaluate(() => store.get().infection);
  await page.click("#infectionCard [data-j=another]"); await page.waitForTimeout(300);
  const b = await page.evaluate(() => store.get().infection);
  const last = Object.keys(C.journeys).pop();
  if (a !== (last.endsWith("Vax") ? last.slice(0, -3) : last + "Vax")) fail(`Vaccinated turned ${last} into ${a}`);
  if (!b || b === a || b.endsWith("Vax") !== a.endsWith("Vax")) fail(`"Another germ" turned ${a} into ${b}`);
  /* a germ met only vaccinated (tetanus) has no twin: the toggle is off, and "Another germ"
     from it stays among the vaccinated rides */
  await page.goto(base + `?hour=10&ride=infection:tetanusVax`); await page.waitForTimeout(900);
  await page.evaluate(() => { window.store = HumanPhysiology.store; });
  const tw = await page.evaluate(() => ({ off: document.querySelector("#infectionCard [data-j=vax]").disabled }));
  if (!tw.off) fail("the Vaccinated toggle is not disabled for tetanus, which has no first-meeting ride");
  await page.click("#infectionCard [data-j=another]", { force: true }); await page.waitForTimeout(300);
  const nx = await page.evaluate(() => HumanPhysiology.store.get().infection);
  if (!nx || nx === "tetanusVax" || !nx.endsWith("Vax")) fail(`"Another germ" from tetanus went to ${nx}`);
  /* a tap on an armpit node (the third node drawn) starts the splinter; the neck nodes sit
     under the throat's label in the whole-body view, where a tap opens the throat */
  await page.click("#infectionCard [data-j=stop]"); await page.waitForTimeout(600);
  /* wait for the camera to settle back on the whole body */
  await page.waitForFunction(() => { const r = document.querySelectorAll("#scene .im-node")[2].getBoundingClientRect(), k = `${r.x.toFixed(1)},${r.y.toFixed(1)}`;
    const same = window.__nodeAt === k; window.__nodeAt = k; return same; }, null, { polling: 300, timeout: 5000 }).catch(() => {});
  const box = await page.evaluate(() => { const n = document.querySelectorAll("#scene .im-node")[2], r = n.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2,
    h = document.elementFromPoint(x, y);
    /* a lymphocyte homing in may be passing over it: the body finds the node by position, so the tap below still works */
    return { x, y, hit: h === n || !!h && h.matches(".im-dot") }; });
  if (!box.hit) fail("the armpit node is covered, so it can't be tapped");
  await page.mouse.click(box.x, box.y); await page.waitForTimeout(500);
  const tapped = await page.evaluate(() => store.get().infection);
  if (tapped !== "splinter") fail(`tapping an armpit node started ${tapped}, not the splinter`);
  console.log(`  ✓ ${Object.keys(C.journeys).length} infection journeys, Vaccinated, Another germ, tap a node`);
}
/* the skin's heat balance at rest and in the run, and what the layer draws */
async function skin(page, fail){
  const [rest, run] = await page.evaluate(() => [12, 17.9].map(h => { const p = Physio.at(h);
    return { R: p.heatRad, C: p.heatConv, E: p.heatEvap, B: p.heatResp, M: p.heatMade, T: p.skinTemp, F: p.skinFlow, S: p.sweatRate }; }));
  if (!(rest.R > rest.C && rest.C > rest.E)) fail(`at rest radiation ${rest.R.toFixed(0)}, convection ${rest.C.toFixed(0)}, evaporation ${rest.E.toFixed(0)} W are not in that order`);
  if (!(run.E > run.C && run.C > run.R)) fail(`in the run evaporation ${run.E.toFixed(0)}, convection ${run.C.toFixed(0)}, radiation ${run.R.toFixed(0)} W are not in that order`);
  for (const [k, v] of [["noon", rest], ["the run", run]]){
    const lost = v.R + v.C + v.E + v.B;
    if (Math.abs(lost - v.M) > .1 * v.M) fail(`at ${k} ${lost.toFixed(0)} W are lost but ${v.M.toFixed(0)} W made`);
  }
  if (!(run.T < rest.T - 1.5)) fail(`skin is ${run.T.toFixed(1)} °C in the run and ${rest.T.toFixed(1)} °C at noon: it should be cooled by sweat`);
  if (!(run.F > 3 * rest.F)) fail(`skin blood flow is ${run.F.toFixed(2)} L/min in the run, ${rest.F.toFixed(2)} at noon`);
  const look = h => page.evaluate(async hh => { store.set({ hour: hh }); await new Promise(r => setTimeout(r, 1200));
    const q = s => [...document.querySelectorAll("#s-skin " + s)];
    return { pore: Math.max(...q(".sk-pore").map(e => +e.getAttribute("r"))), arrows: q(".sk-rad, .sk-conv").filter(e => +e.getAttribute("opacity") > 0).length,
      rim: q(".sk-rim")[0].getAttribute("stroke"), dots: q("#s-skinDots circle").filter(e => +e.getAttribute("opacity") > 0).length }; }, h);
  const a = await look(12), b = await look(17.9);
  if (a.pore > 1.5) fail(`the pores are swollen (r ${a.pore}) at noon, with no sweat`);
  if (b.pore < 2.5) fail(`the pores are not swollen (r ${b.pore}) in the run`);
  if (b.arrows < 10) fail(`only ${b.arrows} heat arrows are drawn in the run`);
  if (!b.dots) fail("no heat or vapour dots move in the run");
  const blue = c => parseInt(c.slice(5, 7), 16) - parseInt(c.slice(1, 3), 16);
  if (!(blue(b.rim) > blue(a.rim))) fail(`the rim is ${b.rim} in the run and ${a.rim} at noon: it should be cooler (bluer) in the run`);
  console.log(`  ✓ heat balance at rest (${rest.M.toFixed(0)} W) and in the run (${run.M.toFixed(0)} W), skin cooler and flushed, pores, arrows and rim`);
}
/* the heat journey, stop by stop: where the rider goes, Replay, the skin panel's chip and a tap on a pore */
async function heats(page, fail){
  const C = await page.evaluate(() => CONTENT.heat);
  for (const [k, st] of Object.entries(C.stops))
    for (const lv of ["name", "ms", "hs", "college", "phd"]) if (!st[lv] || st[lv].length < (lv === "name" ? 3 : 40)) fail(`heat stop ${k} has no ${lv} text`);
  const rider = () => page.evaluate(() => { const m = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(document.querySelector("#s-heatRide .cas-dot").getAttribute("transform")); return [+m[1], +m[2]]; });
  const pores = await page.evaluate(() => [...document.querySelectorAll("#s-skin .sk-pore")].map(e => [+e.getAttribute("cx"), +e.getAttribute("cy")]));
  for (const j of Object.keys(C.journeys)){
    for (const lv of ["ms", "phd"]){
      await page.goto(base + `?hour=10&level=${lv}&ride=heat:${j}`);
      await page.waitForTimeout(900);
      await page.evaluate(() => { window.store = HumanPhysiology.store; });
      const st = await page.evaluate(() => ({ id: store.get().heat, live: store.get().live, hour: store.get().hour, n: document.querySelectorAll(".journey-steps li").length,
        card: document.querySelector("#heatCard").classList.contains("on") }));
      if (st.id !== j || st.live !== "integumentary" || !st.card){ fail(`?ride=heat:${j} did not start it (${JSON.stringify(st)})`); continue; }
      if (st.hour < 17.1 || st.hour > 18) fail(`started at 10:00, the heat ride left the clock at ${st.hour.toFixed(2)} h, not in the run`);
      const at = {};
      for (let i = 0; i < st.n; i++){
        await page.evaluate(() => store.set({ ridePaused: false })); await page.waitForTimeout(400);
        await page.evaluate(() => store.set({ ridePaused: true })); await page.waitForTimeout(80);
        const r = await page.evaluate(() => ({ seg: store.get().heatSeg, where: document.querySelector("#heatCard .j-where").textContent,
          on: (document.querySelector(".journey-steps li.on") || {}).textContent, text: (document.querySelector("#panel .reading .text") || {}).textContent || "",
          meta: document.querySelector("#heatCard .j-meta").textContent }));
        if (r.where !== r.on) fail(`${j} (${lv}), stop ${i + 1}: the card says "${r.where}" but the panel marks "${r.on}"`);
        if (r.text.length < 40) fail(`${j} (${lv}), stop ${i + 1}: no text in the panel`);
        if (/undefined|NaN/.test(r.meta)) fail(`${j} (${lv}), stop ${i + 1}: the card's meta reads "${r.meta}"`);
        if (r.seg !== i) fail(`${j} (${lv}): stop ${i + 1} shows as stop ${r.seg + 1}`);
        at[r.where] = await rider();
        await page.click("#heatCard [data-j=next]");
        await page.waitForTimeout(120);
      }
      await page.waitForTimeout(300);
      const end = await page.evaluate(() => ({ toast: document.querySelector("#heatCard .j-toast").textContent, meta: document.querySelector("#heatCard .j-meta").textContent, hour: store.get().hour }));
      if (end.toast !== C.journeys[j].effect) fail(`${j}: arrival says "${end.toast}", not "${C.journeys[j].effect}"`);
      if (!/of real time/.test(end.meta)) fail(`${j}: the end says "${end.meta}", without the time it took`);
      /* the rider goes where the text says: the hypothalamus, a sweat pore, then up into the air */
      const near = (p, q, d) => p && Math.hypot(p[0] - q[0], p[1] - q[1]) < d;
      if (!near(at[C.stops.preoptic.name], [600, 152], 4)) fail(`${j}: at the thermostat the rider is at ${at[C.stops.preoptic.name]}, not the hypothalamus`);
      const gland = at[C.stops.sweatGland.name];
      if (!pores.some(q => near(gland, q, 3))) fail(`${j}: at the sweat gland the rider is at ${gland}, not on a sweat pore`);
      const air = at[C.stops.evaporation.name];
      if (!air || !(air[1] < gland[1])) fail(`${j}: the vapour (${air}) doesn't rise above the pore (${gland})`);
      /* Replay starts again from the same hour */
      await page.click("#heatCard [data-j=next]"); await page.waitForTimeout(300);
      const again = await page.evaluate(() => ({ seg: store.get().heatSeg, id: store.get().heat, hour: store.get().hour }));
      if (again.id !== j || again.seg !== 0 || Math.abs(again.hour - st.hour) > .02) fail(`${j}: Replay didn't start again from ${st.hour.toFixed(2)} h (${JSON.stringify(again)})`);
    }
  }
  await page.click("#heatCard [data-j=stop]"); await page.waitForTimeout(500);
  if (await page.evaluate(() => store.get().heat != null || document.querySelector("#heatCard").classList.contains("on"))) fail("Stop didn't end the heat ride");
  /* the skin's organ panel offers it */
  await page.evaluate(() => store.set({ topic: "skin" })); await page.waitForTimeout(500);
  if (!(await page.$("#panel [data-heat]"))) fail("the skin panel has no heat-ride chip");
  else {
    await page.click("#panel [data-heat]"); await page.waitForTimeout(500);
    if ((await page.evaluate(() => store.get().heat)) !== "run") fail("the skin panel's chip didn't start the heat ride");
    await page.click("#heatCard [data-j=stop]"); await page.waitForTimeout(700);
  }
  /* a tap on a sweat pore (one that isn't covered) starts it */
  await page.evaluate(() => store.set({ hour: 12 })); await page.waitForTimeout(800);
  const box = await page.evaluate(() => {
    for (const e of document.querySelectorAll("#s-skin .sk-pore")){
      const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, hit = document.elementFromPoint(x, y);
      if (hit && hit.closest("#scene") && !hit.closest(".mk")) return { x, y };
    }
    return null;
  });
  if (!box) fail("every sweat pore is covered, so none can be tapped");
  else {
    await page.mouse.click(box.x, box.y); await page.waitForTimeout(500);
    const t = await page.evaluate(() => ({ id: store.get().heat, hour: store.get().hour }));
    if (t.id !== "run") fail(`tapping a sweat pore didn't start the heat ride (${JSON.stringify(t)})`);
    else if (t.hour < 17.1 || t.hour > 18) fail(`a tap at noon left the clock at ${t.hour.toFixed(2)} h, not in the run`);
  }
  console.log(`  ✓ ${Object.keys(C.journeys).length} heat journey(s) at two levels, the rider at the hypothalamus, a pore and the air, Replay, the skin chip, tap a pore`);
}
/* the platelet journey, stop by stop: where the rider goes, Replay, and the organ chips */
async function platelets(page, fail){
  const C = await page.evaluate(() => JSON.parse(document.getElementById("body-content").textContent).platelet);
  for (const [k, st] of Object.entries(C.stops))
    for (const lv of ["name", "ms", "hs", "college", "phd"]) if (!st[lv] || st[lv].length < (lv === "name" ? 3 : 40)) fail(`platelet stop ${k} has no ${lv} text`);
  const rider = () => page.evaluate(() => { const m = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(document.querySelector("#s-plateletRide .cas-dot").getAttribute("transform")); return [+m[1], +m[2]]; });
  const near = (p, q, d) => p && Math.hypot(p[0] - q[0], p[1] - q[1]) < d;
  /* where the rider must be at some stops: the hip's marrow, the spleen and the cut */
  const AT = { megakaryocyte: [532, 578], spleen: [705, 436], cut: [460, 530] };
  for (const lv of ["ms", "phd"]){
    await page.goto(base + `?hour=12&level=${lv}&ride=platelet:cut`);
    await page.waitForTimeout(900);
    await page.evaluate(() => { window.store = HumanPhysiology.store; });
    const st = await page.evaluate(() => ({ id: store.get().platelet, live: store.get().live, n: document.querySelectorAll(".journey-steps li").length,
      card: document.querySelector("#plateletCard").classList.contains("on") }));
    if (st.id !== "cut" || st.live !== "circulatory" || !st.card){ fail(`?ride=platelet:cut did not start it (${JSON.stringify(st)})`); continue; }
    const at = {};
    await page.evaluate(() => store.set({ ridePaused: true }));
    for (let i = 0; i < st.n; i++){
      await page.evaluate(() => store.set({ ridePaused: false })); await page.waitForTimeout(300);
      await page.evaluate(() => store.set({ ridePaused: true })); await page.waitForTimeout(80);
      const r = await page.evaluate(() => ({ seg: store.get().plateletSeg, where: document.querySelector("#plateletCard .j-where").textContent,
        on: (document.querySelector(".journey-steps li.on") || {}).textContent, text: (document.querySelector("#panel .reading .text") || {}).textContent || "",
        meta: document.querySelector("#plateletCard .j-meta").textContent }));
      if (r.where !== r.on) fail(`platelet (${lv}), stop ${i + 1}: the card says "${r.where}" but the panel marks "${r.on}"`);
      if (r.text.length < 40) fail(`platelet (${lv}), stop ${i + 1}: no text in the panel`);
      if (/undefined|NaN/.test(r.meta)) fail(`platelet (${lv}), stop ${i + 1}: the card's meta reads "${r.meta}"`);
      if (r.seg !== i) fail(`platelet (${lv}): stop ${i + 1} shows as stop ${r.seg + 1}`);
      at[r.where] = await rider();
      await page.click("#plateletCard [data-j=next]");
      await page.waitForTimeout(120);
    }
    await page.evaluate(() => store.set({ ridePaused: false })); await page.waitForTimeout(300);
    const end = await page.evaluate(() => ({ toast: document.querySelector("#plateletCard .j-toast").textContent, meta: document.querySelector("#plateletCard .j-meta").textContent }));
    if (end.toast !== C.journeys.cut.effect) fail(`platelet: arrival says "${end.toast}", not "${C.journeys.cut.effect}"`);
    if (!/of real time/.test(end.meta)) fail(`platelet: the end says "${end.meta}", without the time it took`);
    for (const [k, q] of Object.entries(AT)) if (!near(at[C.stops[k].name], q, 4)) fail(`platelet: at "${C.stops[k].name}" the rider is at ${at[C.stops[k].name]}, not ${q}`);
    /* Replay starts again from the first stop */
    await page.click("#plateletCard [data-j=next]"); await page.waitForTimeout(300);
    const again = await page.evaluate(() => ({ seg: store.get().plateletSeg, id: store.get().platelet }));
    if (again.id !== "cut" || again.seg !== 0) fail(`platelet: Replay didn't start again (${JSON.stringify(again)})`);
  }
  /* making another system live ends it (during a ride the switches start folded to one pill) */
  if (!(await page.evaluate(() => document.querySelector("#sysSwitch").classList.contains("folded")))) fail("platelet: the body systems didn't start folded during the ride");
  await page.click("#sysSwitch .fold-tab"); await page.waitForTimeout(150);
  await page.click('#sysSwitch [data-sys="nervous"] .sw-name'); await page.waitForTimeout(400);
  if (await page.evaluate(() => store.get().platelet != null || document.querySelector("#plateletCard").classList.contains("on"))) fail("making the nerves live didn't end the platelet ride");
  /* the blood and spleen panels offer it */
  for (const topic of ["blood", "spleen"]){
    await page.evaluate(t => store.set({ topic: t }), topic); await page.waitForTimeout(500);
    const chip = await page.$(`#panel [data-platelet="cut"]`);
    if (!chip) fail(`the ${topic} panel has no platelet chip`);
    else {
      await chip.click(); await page.waitForTimeout(600);
      if ((await page.evaluate(() => store.get().platelet)) !== "cut") fail(`the ${topic} panel's chip didn't start the platelet ride`);
      await page.click("#plateletCard [data-j=stop]"); await page.waitForTimeout(300);
    }
  }
  console.log(`  ✓ the platelet journey at two levels, the rider in the marrow, the spleen and the cut, Replay, the blood and spleen chips`);
}
/* the LAPSE rides (a drug, an old red cell, light, sound), stop by stop: their text at
   four levels, where the rider goes, the arrival, Replay, "Another ride", that making
   another system live ends them, and the organ panels' chips */
function lapseRuns(){ return {
  drug: { runs: { propranolol: { firstPass: [550, 474], bound: [614, 372], cleared: [550, 474] },
                  digoxin: { muscleStore: [552, 740], naK: [614, 372], filteredDig: [542, 512] } }, chips: ["liver", "kidneys"] },
  redcell: { runs: { old: { slits: [705, 436], conjugate: [550, 474], gallbladder: [567, 489], urobilinogen: [566, 598] } }, chips: ["spleen", "liver"] },
  light: { runs: { photon: { cornea: [578, 188], chiasm: [600, 160], v1: [606, 104] },
                   pupil: { cornea: [578, 188], ewNucleus: [602, 148], sphincter: [578, 188] } }, chips: ["eyes", "brain"] },
  sound: { runs: { voice: { pinna: [549, 172], cochlearNucleus: [592, 170], a1: [634, 138] } }, chips: ["ears", "brain"] }
}; }
async function lapses(page, fail, kind){
  const R = lapseRuns()[kind];
  const C = await page.evaluate(k => JSON.parse(document.getElementById("body-content").textContent)[k], kind);
  for (const [k, st] of Object.entries(C.stops))
    for (const lv of ["name", "ms", "hs", "college", "phd"]) if (!st[lv] || st[lv].length < (lv === "name" ? 3 : 40)) fail(`${kind} stop ${k} has no ${lv} text`);
  const rider = () => page.evaluate(k => { const m = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(document.querySelector(`#s-${k}Ride .cas-dot`).getAttribute("transform")); return [+m[1], +m[2]]; }, kind);
  const near = (p, q, d) => p && Math.hypot(p[0] - q[0], p[1] - q[1]) < d;
  let sys = null;
  for (const [id, AT] of Object.entries(R.runs)){
    await page.goto(base + `?hour=12&level=${id === Object.keys(R.runs)[0] ? "ms" : "phd"}&ride=${kind}:${id}`);
    await page.waitForTimeout(900);
    await page.evaluate(() => { window.store = HumanPhysiology.store; });
    const st = await page.evaluate(k => ({ id: store.get()[k], live: store.get().live, n: document.querySelectorAll(".journey-steps li").length,
      card: document.querySelector(`#${k}Card`).classList.contains("on") }), kind);
    if (st.id !== id || !st.card){ fail(`?ride=${kind}:${id} did not start it (${JSON.stringify(st)})`); continue; }
    sys = st.live;
    const at = {};
    await page.evaluate(() => store.set({ ridePaused: true }));
    for (let i = 0; i < st.n; i++){
      await page.evaluate(() => store.set({ ridePaused: false })); await page.waitForTimeout(300);
      await page.evaluate(() => store.set({ ridePaused: true })); await page.waitForTimeout(80);
      const r = await page.evaluate(k => ({ seg: store.get()[k + "Seg"], where: document.querySelector(`#${k}Card .j-where`).textContent,
        on: (document.querySelector(".journey-steps li.on") || {}).textContent, text: (document.querySelector("#panel .reading .text") || {}).textContent || "",
        meta: document.querySelector(`#${k}Card .j-meta`).textContent }), kind);
      if (r.where !== r.on) fail(`${kind}:${id}, stop ${i + 1}: the card says "${r.where}" but the panel marks "${r.on}"`);
      if (r.text.length < 40) fail(`${kind}:${id}, stop ${i + 1}: no text in the panel`);
      if (/undefined|NaN/.test(r.meta)) fail(`${kind}:${id}, stop ${i + 1}: the card's meta reads "${r.meta}"`);
      if (r.seg !== i) fail(`${kind}:${id}: stop ${i + 1} shows as stop ${r.seg + 1}`);
      at[r.where] = await rider();
      await page.click(`#${kind}Card [data-j=next]`);
      await page.waitForTimeout(120);
    }
    await page.evaluate(() => store.set({ ridePaused: false })); await page.waitForTimeout(300);
    const end = await page.evaluate(k => ({ toast: document.querySelector(`#${k}Card .j-toast`).textContent, meta: document.querySelector(`#${k}Card .j-meta`).textContent }), kind);
    if (end.toast !== C.journeys[id].effect) fail(`${kind}:${id}: arrival says "${end.toast}", not "${C.journeys[id].effect}"`);
    if (!/of real time/.test(end.meta)) fail(`${kind}:${id}: the end says "${end.meta}", without the time it took`);
    for (const [k, q] of Object.entries(AT)) if (!near(at[C.stops[k].name], q, 4)) fail(`${kind}:${id}: at "${C.stops[k].name}" the rider is at ${at[C.stops[k].name]}, not ${q}`);
    /* Replay starts again from the first stop */
    await page.click(`#${kind}Card [data-j=next]`); await page.waitForTimeout(300);
    const again = await page.evaluate(k => ({ seg: store.get()[k + "Seg"], id: store.get()[k] }), kind);
    if (again.id !== id || again.seg !== 0) fail(`${kind}:${id}: Replay didn't start again (${JSON.stringify(again)})`);
    /* "Another ride" goes to the kind's next ride */
    if (Object.keys(C.journeys).length > 1){
      await page.click(`#${kind}Card [data-j=another]`); await page.waitForTimeout(300);
      const other = await page.evaluate(k => store.get()[k], kind);
      if (!other || other === id) fail(`${kind}:${id}: "Another ride" went to ${other}`);
    }
  }
  /* making another system live ends it */
  const other = sys === "nervous" ? "circulatory" : "nervous";
  if (!(await page.evaluate(() => document.querySelector("#sysSwitch").classList.contains("folded")))) fail(`${kind}: the body systems didn't start folded during the ride`);
  await page.click("#sysSwitch .fold-tab"); await page.waitForTimeout(150);
  await page.click(`#sysSwitch [data-sys="${other}"] .sw-name`); await page.waitForTimeout(400);
  if (await page.evaluate(k => store.get()[k] != null || document.querySelector(`#${k}Card`).classList.contains("on"), kind)) fail(`making ${other} live didn't end the ${kind} ride`);
  /* the organ panels offer it */
  for (const topic of R.chips){
    await page.evaluate(t => store.set({ topic: t }), topic); await page.waitForTimeout(500);
    const chip = await page.$(`#panel [data-lapse^="${kind}:"]`);
    if (!chip) fail(`the ${topic} panel has no ${kind} chip`);
    else {
      await chip.click(); await page.waitForTimeout(600);
      if (!(await page.evaluate(k => store.get()[k], kind))) fail(`the ${topic} panel's chip didn't start the ${kind} ride`);
      await page.click(`#${kind}Card [data-j=stop]`); await page.waitForTimeout(300);
    }
  }
  console.log(`  ✓ the ${kind} journeys (${Object.keys(R.runs).join(", ")}) stop by stop, the rider's stops, Replay, the ${R.chips.join(" and ")} chips`);
}
/* the calcium journeys, stop by stop: where the rider goes, Replay, the switch between them, the card's button and the organ chips */
async function calciums(page, fail){
  const C = await page.evaluate(() => JSON.parse(document.getElementById("body-content").textContent).calcium);
  for (const [k, st] of Object.entries(C.stops))
    for (const lv of ["name", "ms", "hs", "college", "phd"]) if (!st[lv] || st[lv].length < (lv === "name" ? 3 : 40)) fail(`calcium stop ${k} has no ${lv} text`);
  const rider = () => page.evaluate(() => { const m = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(document.querySelector("#s-calciumRide .cas-dot").getAttribute("transform")); return [+m[1], +m[2]]; });
  const near = (p, q, d) => p && Math.hypot(p[0] - q[0], p[1] - q[1]) < d;
  /* where each journey starts, which system it makes live, and where the rider must be at some stops */
  const RUNS = {
    ion: { from: 10, sys: "musculoskeletal", hours: [12.25, 13.5], at: { absorbed: [580, 552], casr: [607, 258], filtered: [542, 512], osteoblast: [556, 730] } },
    vitd: { from: 20, sys: "integumentary", hours: [10.9, 11.6], at: { liver25: [550, 474], kidney1a: [538, 514], vdr: [580, 552] } }
  };
  for (const j of Object.keys(C.journeys)){
    const R = RUNS[j];
    if (!R){ fail(`calcium journey ${j} has no check`); continue; }
    for (const lv of ["ms", "phd"]){
      await page.goto(base + `?hour=${R.from}&level=${lv}&ride=calcium:${j}`);
      await page.waitForTimeout(900);
      await page.evaluate(() => { window.store = HumanPhysiology.store; });
      const st = await page.evaluate(() => ({ id: store.get().calcium, live: store.get().live, hour: store.get().hour, n: document.querySelectorAll(".journey-steps li").length,
        card: document.querySelector("#calciumCard").classList.contains("on") }));
      if (st.id !== j || st.live !== R.sys || !st.card){ fail(`?ride=calcium:${j} did not start it (${JSON.stringify(st)})`); continue; }
      if (st.hour < R.hours[0] || st.hour > R.hours[1]) fail(`started at ${R.from}:00, the ${j} ride left the clock at ${st.hour.toFixed(2)} h, not in ${R.hours.join("–")} h`);
      const at = {};
      await page.evaluate(() => store.set({ ridePaused: true }));
      for (let i = 0; i < st.n; i++){
        await page.evaluate(() => store.set({ ridePaused: false })); await page.waitForTimeout(300);
        await page.evaluate(() => store.set({ ridePaused: true })); await page.waitForTimeout(80);
        const r = await page.evaluate(() => ({ seg: store.get().calciumSeg, where: document.querySelector("#calciumCard .j-where").textContent,
          on: (document.querySelector(".journey-steps li.on") || {}).textContent, text: (document.querySelector("#panel .reading .text") || {}).textContent || "",
          meta: document.querySelector("#calciumCard .j-meta").textContent }));
        if (r.where !== r.on) fail(`${j} (${lv}), stop ${i + 1}: the card says "${r.where}" but the panel marks "${r.on}"`);
        if (r.text.length < 40) fail(`${j} (${lv}), stop ${i + 1}: no text in the panel`);
        if (/undefined|NaN/.test(r.meta)) fail(`${j} (${lv}), stop ${i + 1}: the card's meta reads "${r.meta}"`);
        if (r.seg !== i) fail(`${j} (${lv}): stop ${i + 1} shows as stop ${r.seg + 1}`);
        at[r.where] = await rider();
        await page.click("#calciumCard [data-j=next]");
        await page.waitForTimeout(120);
      }
      await page.evaluate(() => store.set({ ridePaused: false })); await page.waitForTimeout(300);
      const end = await page.evaluate(() => ({ toast: document.querySelector("#calciumCard .j-toast").textContent, meta: document.querySelector("#calciumCard .j-meta").textContent }));
      if (end.toast !== C.journeys[j].effect) fail(`${j}: arrival says "${end.toast}", not "${C.journeys[j].effect}"`);
      if (!/of real time/.test(end.meta)) fail(`${j}: the end says "${end.meta}", without the time it took`);
      for (const [k, q] of Object.entries(R.at)) if (!near(at[C.stops[k].name], q, 4)) fail(`${j}: at "${C.stops[k].name}" the rider is at ${at[C.stops[k].name]}, not ${q}`);
      if (j === "vitd"){
        const pores = await page.evaluate(() => [...document.querySelectorAll("#s-skin .sk-pore")].map(e => [+e.getAttribute("cx"), +e.getAttribute("cy")]));
        if (!pores.some(q => near(at[C.stops.uvb.name], q, 3))) fail(`vitd: in the sun the rider is at ${at[C.stops.uvb.name]}, not on the skin's pore`);
      }
      /* Replay starts again from the first stop, at the same time of day */
      await page.click("#calciumCard [data-j=next]"); await page.waitForTimeout(300);
      const again = await page.evaluate(() => ({ seg: store.get().calciumSeg, id: store.get().calcium, hour: store.get().hour }));
      if (again.id !== j || again.seg !== 0 || again.hour < R.hours[0] || again.hour > R.hours[1]) fail(`${j}: Replay didn't start again (${JSON.stringify(again)})`);
    }
  }
  /* the panel switches to the other journey, and its system goes live */
  await page.click("#panel [data-ct=ion]"); await page.waitForTimeout(400);
  const sw = await page.evaluate(() => ({ id: store.get().calcium, live: store.get().live }));
  if (sw.id !== "ion" || sw.live !== "musculoskeletal") fail(`the panel's switch didn't start the ion with the bones live (${JSON.stringify(sw)})`);
  /* making another system live ends it (during a ride the switches start folded to one pill) */
  if (!(await page.evaluate(() => document.querySelector("#sysSwitch").classList.contains("folded")))) fail("calcium: the body systems didn't start folded during the ride");
  await page.click("#sysSwitch .fold-tab"); await page.waitForTimeout(150);
  await page.click('#sysSwitch [data-sys="nervous"] .sw-name'); await page.waitForTimeout(400);
  if (await page.evaluate(() => store.get().calcium != null || document.querySelector("#calciumCard").classList.contains("on"))) fail("making the nerves live didn't end the calcium ride");
  /* the muscles & skeleton card's button */
  await page.click('#sysSwitch [data-sys="musculoskeletal"] .sw-name'); await page.waitForTimeout(400);
  const btn = await page.$('.sys-card [data-calcium="ion"]');
  if (!btn) fail("the muscles & skeleton card has no calcium button");
  else {
    await btn.click(); await page.waitForTimeout(400);
    if ((await page.evaluate(() => store.get().calcium)) !== "ion") fail("the muscles & skeleton card's button didn't start the calcium ion");
    await page.click("#calciumCard [data-j=stop]"); await page.waitForTimeout(400);
    if (await page.evaluate(() => store.get().calcium != null)) fail("Stop didn't end the calcium ride");
  }
  /* the bones and skin panels offer them */
  for (const [topic, want] of [["bones", "ion"], ["skin", "vitd"]]){
    await page.evaluate(t => store.set({ topic: t }), topic); await page.waitForTimeout(500);
    if (!(await page.$("#panel [data-calcium]"))){ fail(`the ${topic} panel has no calcium chip`); continue; }
    await page.click("#panel [data-calcium]"); await page.waitForTimeout(500);
    if ((await page.evaluate(() => store.get().calcium)) !== want) fail(`the ${topic} panel's chip didn't start ${want}`);
    await page.click("#calciumCard [data-j=stop]"); await page.waitForTimeout(400);
  }
  console.log(`  ✓ ${Object.keys(C.journeys).length} calcium journeys at two levels, the rider at each organ, Replay, the switch, another system ends it, the card's button, the bones and skin chips`);
}
/* the reproductive (HPG) axis: its channels, a pulse reaching the gonads and feedback coming back, and the sex switch */
async function repro(page, fail){
  const P = await page.evaluate(() => [3, 7.5, 12, 17.9, 20].map(h => Physio.at(h)));
  const [night, morning, noon, run, evening] = P;
  if (!(night.lhPulseF > noon.lhPulseF * 1.25)) fail(`the female's LH pulses come every ${night.lhPulseF.toFixed(0)} min asleep and ${noon.lhPulseF.toFixed(0)} awake: they should slow in sleep`);
  if (night.lhPulseM !== noon.lhPulseM) fail("the male's LH pulses should keep the same pace day and night");
  if (!(morning.testosteroneNmol > evening.testosteroneNmol * 1.15)) fail(`testosterone is ${morning.testosteroneNmol.toFixed(1)} nmol/L at 07:30 and ${evening.testosteroneNmol.toFixed(1)} at 20:00: no morning peak`);
  if (!(run.pelvicFlow < .7 * noon.pelvicFlow)) fail(`pelvic blood flow is ${run.pelvicFlow.toFixed(2)} in the run and ${noon.pelvicFlow.toFixed(2)} at noon: it should fall`);
  for (const sx of ["f", "m"]){
    await page.evaluate(x => store.set({ hour: 12, sex: x }), sx);
    await page.waitForTimeout(300);
    /* watch for one female period (6 s here) plus the ride down and the steroids back */
    const seen = await page.evaluate(async () => {
      const out = { lh: 0, fsh: 0, fb: 0, gnrh: 0 }, dots = () => [...document.querySelectorAll("#s-reproDots circle")].filter(c => +c.getAttribute("opacity") > 0);
      for (let i = 0; i < 60; i++){
        await new Promise(r => setTimeout(r, 200));
        for (const c of dots()){ const f = c.getAttribute("fill"); if (f === "#e08a3a") out.lh++; if (f === "#3f8fd0") out.fsh++; if (f === "#c46aa8") out.gnrh++; }
        out.fb = Math.max(out.fb, ...[...document.querySelectorAll("#s-repro .rp-fb")].map(e => +e.getAttribute("opacity")));
      }
      return out;
    });
    if (!seen.gnrh) fail(`(${sx}) no GnRH pulse fired in 12 s`);
    if (!seen.lh || !seen.fsh) fail(`(${sx}) LH (${seen.lh}) or FSH (${seen.fsh}) never rode down to the gonads`);
    if (!(seen.fb > .6)) fail(`(${sx}) the feedback signs never flashed (max opacity ${seen.fb})`);
  }
  /* the switch in the card swaps the gonads and the pins, and the link keeps it */
  for (const sx of ["m", "f"]){
    await page.click(`.sys-card [data-sex="${sx}"]`);
    await page.waitForTimeout(400);
    const v = await page.evaluate(() => ({ sex: store.get().sex, shown: [...document.querySelectorAll("#s-repro .rp-sex")].filter(g => g.style.display !== "none").map(g => g.dataset.sx),
      pins: [...document.querySelectorAll("#s-pins .mk")].map(e => e.getAttribute("aria-label")),
      url: (b => { b.dispatchEvent(new Event("focus")); return decodeURIComponent(b.href); })(document.querySelector("#factCheckBtn")) }));
    if (v.sex !== sx) fail(`the card's switch set sex ${v.sex}, not ${sx}`);
    if (v.shown.join() !== sx) fail(`with ${sx} chosen the body draws the gonads of ${v.shown.join() || "neither"}`);
    const want = sx === "f" ? /ovaries/i : /testes/i, not = sx === "f" ? /testes/i : /ovaries/i;
    if (!v.pins.some(l => want.test(l)) || v.pins.some(l => not.test(l))) fail(`with ${sx} chosen the pins are: ${v.pins.join("; ")}`);
    if (!new RegExp(`sex=${sx}`).test(v.url)) fail(`the view's link (${v.url}) does not keep sex=${sx}`);
  }
  /* and the link opens it again */
  await page.goto(base + "?live=reproductive&sex=m&hour=12");
  await page.waitForTimeout(800);
  const back = await page.evaluate(() => ({ sex: HumanPhysiology.store.get().sex, shown: [...document.querySelectorAll("#s-repro .rp-sex")].filter(g => g.style.display !== "none").map(g => g.dataset.sx).join() }));
  if (back.sex !== "m" || back.shown !== "m") fail(`?sex=m opened sex ${back.sex}, drawing ${back.shown}`);
  console.log(`  ✓ HPG channels, a pulse to the gonads and feedback back (female and male), the switch, its pins and ?sex=`);
  await cycle(page, fail);
  await cycleRide(page, fail);
}
/* the menstrual cycle: the channels by day, the card's slider and time-lapse, the drawing and ?day= */
async function cycle(page, fail){
  await page.evaluate(() => { window.store = HumanPhysiology.store; window.Physio = HumanPhysiology.Physio; });
  const at = (d, sx = "f") => page.evaluate(([d, sx]) => { store.set({ cycleDay: d, sex: sx }); const p = Physio.at(12);
    return { lh: p.lh, fsh: p.fsh, e2: p.oestradiol, p4: p.progesterone, t: p.coreTemp, pc: p.paco2, ve: p.ve, pulse: p.lhPulseF, phase: p.cyclePhase, ov: p.ovulated }; }, [d, sx]);
  const d8 = await at(8), d13 = await at(13), d21 = await at(21), d3 = await at(3), m21 = await at(21, "m"), m8 = await at(8, "m");
  if (!(d13.lh > 4 * d8.lh)) fail(`LH is ${d13.lh} IU/L on day 13 and ${d8.lh} on day 8: no mid-cycle surge`);
  if (!(d21.p4 > 30 && d8.p4 < 3)) fail(`progesterone is ${d21.p4} nmol/L on day 21 and ${d8.p4} on day 8 (want > 30 and < 3)`);
  const dt = d21.t - d8.t;
  if (!(dt >= .3 && dt <= .5)) fail(`the core is ${dt.toFixed(2)} °C warmer on day 21 than on day 8 (want 0.3–0.5)`);
  if (!(d21.pc < d8.pc - 1.5 && d21.ve > d8.ve)) fail(`PaCO₂ ${d21.pc.toFixed(1)} vs ${d8.pc.toFixed(1)} mmHg and ventilation ${d21.ve.toFixed(2)} vs ${d8.ve.toFixed(2)} L/min on days 21 and 8: progesterone should drive breathing`);
  if (Math.abs(m21.t - m8.t) > 1e-9 || Math.abs(m21.pc - m8.pc) > 1e-9) fail("with the male shown the cycle day changes the core temperature or PaCO₂");
  if (!(d21.pulse > 1.4 * d8.pulse)) fail(`LH pulses every ${d21.pulse} min on day 21 and ${d8.pulse} on day 8: they should slow in the luteal phase`);
  if (d3.phase !== "period" || d13.phase !== "surge" || d21.phase !== "luteal" || d8.ov || !d21.ov) fail(`phases ${d3.phase}, ${d13.phase}, ${d21.phase}; ovulated on day 8 ${d8.ov}, day 21 ${d21.ov}`);
  /* the card: the slider sets the day, its text follows, and the drawing with it */
  await page.evaluate(() => store.set({ cycleDay: 8, sex: "f", hour: 12 }));
  await page.waitForTimeout(300);
  if (!(await page.$(".sys-card [data-cycle]"))){ fail("the reproductive card has no cycle box with the female shown"); return; }
  const slide = async d => { await page.$eval(".sys-card [data-cy-range]", (r, v) => { r.value = v; r.dispatchEvent(new Event("input", { bubbles: true })); }, d); await page.waitForTimeout(500);
    return page.evaluate(() => ({ day: store.get().cycleDay, label: document.querySelector("[data-cy-day]").textContent, read: document.querySelector("[data-cy-read]").textContent,
      text: document.querySelector("[data-cy-text]").textContent, cl: document.querySelector("#s-repro .rp-dom").classList.contains("rp-cl"),
      plus: [...document.querySelectorAll("#s-repro .rp-plus")].some(e => e.style.display !== "none"),
      blood: Math.max(...[...document.querySelectorAll("#s-repro .rp-blood")].map(e => +e.getAttribute("opacity"))) })); };
  const c21 = await slide(21), c13 = await slide(13), c2 = await slide(2), c8 = await slide(8);
  if (c21.day !== 21 || !/Day 21/.test(c21.label) || !/progesterone 45/.test(c21.read)) fail(`the slider at 21: day ${c21.day}, "${c21.label}", "${c21.read}"`);
  if (c21.text.length < 80 || c21.text === c8.text) fail("the cycle box's text doesn't change with the phase");
  if (!c21.cl || c8.cl) fail(`the corpus luteum is drawn on day 21: ${c21.cl}, on day 8: ${c8.cl}`);
  if (!c13.plus || c8.plus) fail(`the "+" signs show on day 13: ${c13.plus}, on day 8: ${c8.plus}`);
  if (!(c2.blood > 0) || c8.blood > 0) fail(`drops of blood on day 2: ${c2.blood}, on day 8: ${c8.blood}`);
  /* the time-lapse moves the days on, and the link keeps the day */
  await page.click(".sys-card [data-cy-play]");
  await page.waitForTimeout(3200);
  const run = await page.evaluate(() => ({ day: store.get().cycleDay, on: store.get().cyclePlaying }));
  if (!run.on || !(run.day > 9.5)) fail(`the time-lapse left the day at ${run.day.toFixed(2)} (playing ${run.on})`);
  await page.click(".sys-card [data-cy-play]");
  await page.evaluate(() => store.set({ cycleDay: 21 }));
  const url = await page.evaluate(() => (b => { b.dispatchEvent(new Event("focus")); return decodeURIComponent(b.href); })(document.querySelector("#factCheckBtn")));
  if (!/[?&]day=21\b/.test(url)) fail(`the view's link (${url}) does not keep day=21`);
  await page.goto(base + "?live=reproductive&sex=f&hour=12&day=21");
  await page.waitForTimeout(800);
  const back = await page.evaluate(() => ({ day: HumanPhysiology.store.get().cycleDay, t: HumanPhysiology.Physio.at(12).coreTemp }));
  if (back.day !== 21 || !(back.t > d8.t + .3)) fail(`?day=21 opened day ${back.day} with the core at ${back.t.toFixed(2)} °C`);
  await page.evaluate(() => HumanPhysiology.store.set({ cycleDay: 8 }));
  console.log(`  ✓ the cycle: the surge, luteal progesterone, +${dt.toFixed(2)} °C and PaCO₂ −${(d8.pc - d21.pc).toFixed(1)} mmHg, the slider, the corpus luteum, "+" in the surge, the period, the time-lapse and ?day=`);
}
/* "follow a cycle": stop by stop at two levels, the cycle day moving with the ride while the day clock stays,
   the rider at the ovary, the pituitary and the womb, the egg's stop on day 14, Replay, the male switching it off,
   the reproductive panel's chip and a tap on an ovary */
async function cycleRide(page, fail){
  const C = await page.evaluate(() => JSON.parse(document.getElementById("body-content").textContent).cycleRide);
  for (const [k, st] of Object.entries(C.stops))
    for (const lv of ["name", "ms", "hs", "college", "phd"]) if (!st[lv] || st[lv].length < (lv === "name" ? 3 : 40)) fail(`cycle stop ${k} has no ${lv} text`);
  const rider = () => page.evaluate(() => { const m = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(document.querySelector("#s-cycleRide .cas-dot").getAttribute("transform")); return [+m[1], +m[2]]; });
  const near = (p, q, d) => p && Math.hypot(p[0] - q[0], p[1] - q[1]) < d;
  for (const j of Object.keys(C.journeys)){
    for (const lv of ["ms", "phd"]){
      await page.goto(base + `?hour=10&level=${lv}&sex=m&ride=cycle:${j}`);
      await page.waitForTimeout(900);
      await page.evaluate(() => { window.store = HumanPhysiology.store; });
      const st = await page.evaluate(() => ({ id: store.get().cycle, live: store.get().live, sex: store.get().sex, day: store.get().cycleDay, n: document.querySelectorAll(".journey-steps li").length,
        card: document.querySelector("#cycleCard").classList.contains("on") }));
      if (st.id !== j || st.live !== "reproductive" || st.sex !== "f" || !st.card){ fail(`?ride=cycle:${j} did not start it with the female shown (${JSON.stringify(st)})`); continue; }
      if (st.day > 1.1) fail(`the cycle ride started on day ${st.day.toFixed(2)}, not day 1`);
      const at = {}, days = {};
      for (let i = 0; i < st.n; i++){
        await page.evaluate(() => store.set({ ridePaused: false })); await page.waitForTimeout(400);
        await page.evaluate(() => store.set({ ridePaused: true })); await page.waitForTimeout(80);
        const r = await page.evaluate(() => ({ seg: store.get().cycleSeg, day: store.get().cycleDay, hour: store.get().hour, where: document.querySelector("#cycleCard .j-where").textContent,
          on: (document.querySelector(".journey-steps li.on") || {}).textContent, text: (document.querySelector("#panel .reading .text") || {}).textContent || "",
          meta: document.querySelector("#cycleCard .j-meta").textContent, crumb: (document.querySelector("[data-cy-ride-day]") || {}).textContent || "" }));
        if (r.where !== r.on) fail(`${j} (${lv}), stop ${i + 1}: the card says "${r.where}" but the panel marks "${r.on}"`);
        if (r.text.length < 40) fail(`${j} (${lv}), stop ${i + 1}: no text in the panel`);
        if (/undefined|NaN/.test(r.meta)) fail(`${j} (${lv}), stop ${i + 1}: the card's meta reads "${r.meta}"`);
        if (r.seg !== i) fail(`${j} (${lv}): stop ${i + 1} shows as stop ${r.seg + 1}`);
        if (!new RegExp(`^Day ${Math.floor(r.day)} ·`).test(r.crumb)) fail(`${j} (${lv}), stop ${i + 1}: the panel says "${r.crumb}" on day ${r.day.toFixed(2)}`);
        if (r.hour !== 10) fail(`${j} (${lv}), stop ${i + 1}: the day clock moved to ${r.hour.toFixed(2)} h`);
        at[r.where] = await rider(); days[r.where] = r.day;
        await page.click("#cycleCard [data-j=next]");
        await page.waitForTimeout(120);
      }
      await page.waitForTimeout(300);
      const end = await page.evaluate(() => ({ toast: document.querySelector("#cycleCard .j-toast").textContent, meta: document.querySelector("#cycleCard .j-meta").textContent, day: store.get().cycleDay,
        blood: Math.max(...[...document.querySelectorAll("#s-repro .rp-blood")].map(e => +e.getAttribute("opacity"))) }));
      if (end.toast !== C.journeys[j].effect) fail(`${j}: arrival says "${end.toast}", not "${C.journeys[j].effect}"`);
      if (!/28\.0 days of real time/.test(end.meta)) fail(`${j}: the end says "${end.meta}", not 28 days`);
      if (!(end.day < 1.1)) fail(`${j}: the ride ended on day ${end.day.toFixed(2)}, not day 1 of the next cycle`);
      /* the rider goes where the text says, on the right days */
      const S = C.stops;
      if (!near(at[S.selection.name], [637, 574], 3)) fail(`${j}: at selection the rider is at ${at[S.selection.name]}, not the dominant follicle`);
      if (!near(at[S.surge.name], [600, 166], 3)) fail(`${j}: at the surge the rider is at ${at[S.surge.name]}, not the pituitary`);
      if (!near(at[S.period.name], [600, 578], 3)) fail(`${j}: at the period the rider is at ${at[S.period.name]}, not the womb`);
      const dd = k => days[S[k].name];
      if (!(dd("selection") >= 5 && dd("selection") < 11.5)) fail(`${j}: selection on day ${dd("selection")}`);
      if (!(dd("ovulation") >= 13 && dd("ovulation") < 14)) fail(`${j}: ovulation on day ${dd("ovulation")}`);
      if (!(dd("eggTube") >= 14 && dd("eggTube") < 15)) fail(`${j}: the egg in the tube on day ${dd("eggTube")}`);
      if (!(dd("corpusLuteum") >= 15 && dd("corpusLuteum") < 21)) fail(`${j}: the corpus luteum on day ${dd("corpusLuteum")}`);
      if (!(dd("luteolysis") >= 21 && dd("luteolysis") < 28)) fail(`${j}: luteolysis on day ${dd("luteolysis")}`);
      /* Replay starts again from day 1 */
      await page.click("#cycleCard [data-j=next]"); await page.waitForTimeout(300);
      const again = await page.evaluate(() => ({ seg: store.get().cycleSeg, id: store.get().cycle, day: store.get().cycleDay }));
      if (again.id !== j || again.seg !== 0 || again.day > 1.1) fail(`${j}: Replay didn't start again from day 1 (${JSON.stringify(again)})`);
    }
  }
  /* the male ends it (the cycle is the female's) */
  await page.evaluate(() => store.set({ sex: "m" })); await page.waitForTimeout(400);
  if (await page.evaluate(() => store.get().cycle != null || document.querySelector("#cycleCard").classList.contains("on"))) fail("switching to the male didn't end the cycle ride");
  /* the card's button, the reproductive panel's chip and a tap on an ovary start it */
  await page.goto(base + "?live=reproductive&sex=f&hour=12&day=8");
  await page.waitForTimeout(900);
  await page.evaluate(() => { window.store = HumanPhysiology.store; });
  await page.click(".sys-card [data-cycleride]"); await page.waitForTimeout(400);
  if ((await page.evaluate(() => store.get().cycle)) !== "typical") fail("the reproductive card's button didn't start the cycle ride");
  await page.click("#cycleCard [data-j=stop]"); await page.waitForTimeout(500);
  if (await page.evaluate(() => store.get().cycle != null || document.querySelector("#cycleCard").classList.contains("on"))) fail("Stop didn't end the cycle ride");
  await page.evaluate(() => store.set({ topic: "reproductive" })); await page.waitForTimeout(500);
  if (!(await page.$("#panel [data-cycleride]"))) fail("the reproductive organs' panel has no cycle-ride chip");
  else {
    await page.click("#panel [data-cycleride]"); await page.waitForTimeout(500);
    if ((await page.evaluate(() => store.get().cycle)) !== "typical") fail("the reproductive organs' chip didn't start the cycle ride");
    await page.click("#cycleCard [data-j=stop]"); await page.waitForTimeout(700);
  }
  /* back on the whole body (the camera eases home), tap an ovary that isn't covered */
  await page.evaluate(() => store.set({ topic: null })); await page.waitForTimeout(1500);
  const box = await page.evaluate(() => {
    for (const e of document.querySelectorAll("#s-repro .rp-ovary")){
      const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, hit = document.elementFromPoint(x, y);
      if (hit && hit.closest("#scene") && !hit.closest(".mk")) return { x, y };
    }
    return null;
  });
  if (!box) fail("both ovaries are covered, so neither can be tapped");
  else {
    await page.mouse.click(box.x, box.y); await page.waitForTimeout(500);
    if ((await page.evaluate(() => store.get().cycle)) !== "typical") fail(`tapping an ovary didn't start the cycle ride (${JSON.stringify(await page.evaluate(() => ({ topic: store.get().topic, live: store.get().live, sex: store.get().sex })))})`);
    else { await page.click("#cycleCard [data-j=stop]"); await page.waitForTimeout(500); }
  }
  await page.evaluate(() => store.set({ cycleDay: 8 }));
  console.log(`  ✓ ${Object.keys(C.journeys).length} cycle journey(s) at two levels, day 1 to day 1 with the clock still, the rider at the follicle, the pituitary and the womb, Replay, the male ends it, the card's button, the organ chip, tap an ovary`);
}
/* the step journey, stop by stop, with the stride pinned to it, "Other leg" and a tap on a thigh */
/* at the motor cortex (High school) the panel's text is the one for the side ridden:
   the stop's own for the body's right leg, its leftLeg text for the mirrored ride */
async function motorSide(page, fail, what, left){
  const r = await page.evaluate(async () => {
    HumanPhysiology.store.set({ ridePaused: true, level: "hs" });
    const m1 = JSON.parse(document.getElementById("body-content").textContent).impulse.stops.m1;
    const scrub = document.querySelector(".journey.on .j-scrub input"); scrub.value = 0; scrub.dispatchEvent(new Event("input", { bubbles: true }));
    await new Promise(f => setTimeout(f, 300));
    return { text: document.querySelector("#panel .reading .text").textContent, right: m1.hs, left: m1.leftLeg.hs };
  });
  if (r.text !== (left ? r.left : r.right)) fail(`${what}, ${left ? "left" : "right"} leg: the motor cortex stop reads "${r.text}"`);
}
/* nerves live, during the run: a tap on either thigh's nerve follows the command to that leg.
   Which pulse is nearest varies (motor or sensory), so it taps until the motor one is caught */
async function thighTaps(page, fail){
  for (const [x, left] of [[572, false], [628, true]]){
    let hit = false;
    for (let i = 0; i < 25 && !hit; i++){
      await page.goto(base + "?hour=17.5&level=hs&live=nervous"); await page.waitForTimeout(600 + i * 70);
      const at = await page.evaluate(wx => { const p = new DOMPoint(wx, 650).matrixTransform(document.querySelector("#s-blood").getScreenCTM()); return { x: p.x, y: p.y }; }, x);
      await page.mouse.click(at.x, at.y); await page.waitForTimeout(150);
      hit = await page.evaluate(() => HumanPhysiology.store.get().impulse === "motorLeg");
    }
    if (!hit) fail(`tapping the ${left ? "left" : "right"} thigh's nerve never followed the motor command`);
    else await motorSide(page, fail, "a tap on the thigh's nerve", left);
  }
  console.log("  ✓ the motor command's text names the side tapped");
}
async function steps(page, fail){
  const C = await page.evaluate(() => CONTENT.step);
  for (const [k, st] of Object.entries(C.stops))
    for (const lv of ["name", "ms", "hs", "college", "phd"]) if (!st[lv] || st[lv].length < (lv === "name" ? 3 : 40)) fail(`step stop ${k} has no ${lv} text`);
  for (const j of Object.keys(C.journeys)){
    for (const lv of ["ms", "phd"]){
      await page.goto(base + `?hour=10&level=${lv}&ride=step:${j}`);
      await page.waitForTimeout(900);
      await page.evaluate(() => { window.store = HumanPhysiology.store; });
      const st = await page.evaluate(() => ({ id: store.get().step, live: store.get().live, hour: store.get().hour, n: document.querySelectorAll(".journey-steps li").length,
        card: document.querySelector("#stepCard").classList.contains("on") }));
      if (st.id !== j || st.live !== "musculoskeletal" || !st.card){ fail(`?ride=step:${j} did not start it (${JSON.stringify(st)})`); continue; }
      if (st.hour < 17.1 || st.hour > 17.95) fail(`started at 10:00, the step ride left the clock at ${st.hour.toFixed(2)} h, not in the run`);
      const seen = new Set(), arrow = {};
      /* each stop plays for a moment, then the ride is paused to read it (the stride stays pinned) */
      const pause = on => page.evaluate(v => HumanPhysiology.store.set({ ridePaused: v }), on);
      /* back to the start with the card's scrubber */
      await page.evaluate(() => { const r = document.querySelector("#stepCard .j-scrub input"); r.value = 0; r.dispatchEvent(new Event("input", { bubbles: true })); });
      for (let i = 0; i < st.n; i++){
        await pause(false); await page.waitForTimeout(450); await pause(true); await page.waitForTimeout(80);
        const r = await page.evaluate(() => ({ seg: store.get().stepSeg, where: document.querySelector("#stepCard .j-where").textContent,
          on: (document.querySelector(".journey-steps li.on") || {}).textContent, text: (document.querySelector("#panel .reading .text") || {}).textContent || "",
          meta: document.querySelector("#stepCard .j-meta").textContent }));
        if (r.where !== r.on) fail(`${j} (${lv}), stop ${i + 1}: the card says "${r.where}" but the panel marks "${r.on}"`);
        if (r.text.length < 40) fail(`${j} (${lv}), stop ${i + 1}: no text in the panel`);
        if (/undefined|NaN/.test(r.meta)) fail(`${j} (${lv}), stop ${i + 1}: the card's meta reads "${r.meta}"`);
        seen.add(r.seg);
        /* the foot's arrow and the tibia's glow on this stop */
        arrow[r.seg] = await page.evaluate(() => ({ grf: +getComputedStyle(document.querySelectorAll("#scene .ms-grf")[0]).opacity,
          bone: Math.max(...[...document.querySelectorAll('#scene .ms-strain[data-side="1"]')].map(e => +getComputedStyle(e).opacity)) }));
        await page.click("#stepCard [data-j=next]");
        await page.waitForTimeout(120);
      }
      const end = await page.evaluate(() => ({ toast: document.querySelector("#stepCard .j-toast").textContent, meta: document.querySelector("#stepCard .j-meta").textContent }));
      if (seen.size !== st.n) fail(`${j} (${lv}): visited ${seen.size} of ${st.n} stops`);
      if (end.toast !== C.journeys[j].effect) fail(`${j}: arrival says "${end.toast}", not "${C.journeys[j].effect}"`);
      if (!/s of real time/.test(end.meta)) fail(`${j}: the end says "${end.meta}", without the time it took`);
      /* before the landing the foot is in the air; from it on the ground pushes back, and at mid-stance the bone bends */
      const idx = await page.evaluate(() => [...document.querySelectorAll(".journey-steps li")].map(e => e.textContent));
      const at = name => idx.indexOf(C.stops[name].name);
      if (arrow[at("crossBridges")] && arrow[at("crossBridges")].grf > .05) fail(`${j}: the ground pushes back before the foot lands`);
      if (!arrow[at("footStrike")] || arrow[at("footStrike")].grf < .05) fail(`${j}: no ground-reaction arrow as the foot lands (${JSON.stringify(arrow[at("footStrike")])})`);
      const mid = arrow[at("boneBend")];
      if (!mid || mid.grf < .6 || mid.bone < .4) fail(`${j}: at mid-stance the arrow or the tibia's glow is faint (${JSON.stringify(mid)})`);
    }
  }
  /* "Other leg" runs it on the other side: by the cross-bridges stop the rider is in the viewer's right thigh */
  const inThigh = async () => {
    await page.evaluate(() => HumanPhysiology.store.set({ ridePaused: true }));
    const k = await page.evaluate(n => [...document.querySelectorAll(".journey-steps li")].findIndex(e => e.textContent === n), C.stops.crossBridges.name);
    for (let i = 0; i < k; i++){ await page.click("#stepCard [data-j=next]"); await page.waitForTimeout(60); }
    return page.evaluate(() => ({ id: HumanPhysiology.store.get().step, x: +document.querySelector("#s-stepRide .imp-dot").getAttribute("cx") }));
  };
  /* a fresh start, paused at the motor cortex: its text names the side, so it must change with the leg */
  await page.goto(base + "?hour=17.5&level=hs&ride=step:run"); await page.waitForTimeout(700);
  await motorSide(page, fail, "the step ride", false);
  await page.click("#stepCard [data-j=other]"); await page.waitForTimeout(300);
  await motorSide(page, fail, "Other leg", true);
  const other = await inThigh();
  if (!other.id || other.x < 600) fail(`"Other leg" didn't move the ride to the other leg (${JSON.stringify(other)})`);
  await page.click("#stepCard [data-j=stop]"); await page.waitForTimeout(600);
  /* a tap on the viewer's right shin bone starts a step on that side (the thigh sits under the Muscles label) */
  await page.waitForFunction(() => { const r = document.querySelector('#scene .ms-strain[data-side="-1"][data-bone="1"]').getBoundingClientRect(), k = `${r.x.toFixed(1)},${r.y.toFixed(1)}`;
    const same = window.__shinAt === k; window.__shinAt = k; return same; }, null, { polling: 300, timeout: 5000 }).catch(() => {});
  const box = await page.evaluate(() => { const r = document.querySelector('#scene .ms-strain[data-side="-1"][data-bone="1"]').getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
    return { x, y, hit: !!document.elementFromPoint(x, y).closest("#scene") }; });
  if (!box.hit) fail("the right shin is covered, so it can't be tapped");
  await page.mouse.click(box.x, box.y); await page.waitForTimeout(500);
  const tapped = await inThigh();
  if (!tapped.id || tapped.x < 600) fail(`tapping the right shin didn't start a step on that side (${JSON.stringify(tapped)})`);
  console.log(`  ✓ ${Object.keys(C.journeys).length} step journey(s) at two levels, the stride pinned to the ride, Other leg, tap a shin`);
}
console.log(failed ? `\n${failed} problem(s)` : "\nAll body systems work.");
process.exit(failed ? 1 : 0);
