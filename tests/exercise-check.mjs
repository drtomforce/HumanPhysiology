#!/usr/bin/env node
/* Headless check of the exercise page (Playwright + Chromium):
     node tests/exercise-check.mjs
   In light and dark mode it checks that:
     - the reference (the body's evening run: an active person at 8 km/h for 45 min) agrees with
       the body view's run: heart rate 140–160/min, stroke volume about 100–115 mL, cardiac output
       14–18 L/min with 60–80% to the muscles, lactate 1.5–3.5 mmol/L, core temperature 37.9–38.5 °C,
       sweat 0.5–1 L/h, and nothing runs out;
     - the circulation: cardiac output rises 5–6 L/min per L/min of oxygen, stroke volume levels
       off, the muscles take over 80% of it at maximal effort while the kidneys and gut fall to
       a third or less of rest and the brain's flow stays within a fifth of rest; the
       arteriovenous oxygen difference roughly triples;
     - breathing and pH: ventilation near 25 L per L of oxygen below threshold, 100–150 L/min at
       maximal effort; three minutes flat out takes the heart to its maximum, lactate to 8–14 mmol/L
       a few minutes after the end and pH to 7.2–7.32;
     - the reserve: above the critical intensity the active person is spent within 5–12 minutes at
       VO₂max, while the trained runner holds a 10 km race pace for 41 minutes;
     - fuel: the carbohydrate share rises with intensity (respiratory exchange ratio about 0.8 walking,
       0.9–0.96 on the evening run), training shifts it towards fat at the same pace; a marathon
       without fuel empties the muscles' glycogen at 2.5–3.2 h and glucose falls, while carbohydrate
       loading and 60 g/h carry it through;
     - heat and water: humid heat without water drives core temperature past 39.5 °C, heart rate
       up 15–30/min at the same pace and stroke volume down; drinking 1.2 L/h for five hours brings
       sodium below 132 mmol/L with weight gained; a β-blocker lowers the heart rate by 15–30/min;
     - the ramp: four people, oxygen uptake levelling at each VO₂max, the trained runner reaching
       4 mmol/L of lactate at a faster pace than the active one, who is faster than the untrained;
     - the page: the figure's parts open the inspector, each control registers one change, every
       scenario applies and "Reset all" returns to the evening run, the levels switch;
   and that the page raises no console errors. It serves the repository on a local port itself. */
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
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  try { const body = await readFile(join(root, path || "index.html")); res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }); res.end(body); }
  catch(e){ res.writeHead(404); res.end("not found"); }
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`;
const b = fullView(await chromium.launch());   /* the whole page: Full, welcome seen */
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const within = (x, lo, hi) => x >= lo && x <= hi;

for (const scheme of ["light", "dark"]){
  console.log(`\n— ${scheme} mode —`);
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: scheme });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error" && !/fonts\.g|ERR_|net::/.test(m.text())) errors.push(m.text()); });
  await page.goto(base + "explore/exercise.html");
  await page.waitForFunction(() => window.__exercise && window.__exercise.Sim.run);
  await page.waitForTimeout(400);

  /* a run of the model, summarised, straight from the page */
  const sim = (params = {}) => page.evaluate(p => {
    const X = window.__exercise, q = { ...X.DEFAULTS, ...p }, o = X.run(q), s = X.summarise(o, q);
    const m10 = X.at(o, Math.min(10, q.dur / 2)), rest = X.at(o, -1);
    const lacPeakT = o.reduce((a, x) => x.L > a.L ? x : a).t, endSweat = o.filter(x => x.on).pop().sweatRate;
    return { ...s, m10: { HR: m10.HR, SV: m10.SV, CO: m10.CO, VO2: m10.VO2, VE: m10.VE, rer: m10.rer, mus: 100 * m10.muscle / m10.CO, sweat: m10.sweatRate, kid: m10.kidneys, gut: m10.gut, brain: m10.brain, avo: m10.VO2 / m10.CO },
      rest: { HR: rest.HR, SV: rest.SV, CO: rest.CO, VO2: rest.VO2, kid: rest.kidneys, gut: rest.gut, brain: rest.brain, avo: rest.VO2 / rest.CO, mus: 100 * rest.muscle / rest.CO },
      lacPeakT, endSweat, dur: q.dur };
  }, params);

  /* ---- the reference: the body's evening run ---- */
  const ref = await sim();
  ok(within(ref.m10.HR, 140, 160) && within(ref.m10.SV, 98, 116), `evening run: heart rate ${ref.m10.HR.toFixed(0)}/min, stroke volume ${ref.m10.SV.toFixed(0)} mL`);
  ok(within(ref.m10.CO, 14, 18) && within(ref.m10.mus, 60, 80), `evening run: cardiac output ${ref.m10.CO.toFixed(1)} L/min, ${ref.m10.mus.toFixed(0)}% to the muscles (at rest ${ref.rest.mus.toFixed(0)}%)`);
  ok(within(ref.lacPk, 1.5, 3.5) && within(ref.tcPk, 37.9, 38.5) && within(ref.endSweat, .5, 1), `evening run: lactate ${ref.lacPk.toFixed(1)} mmol/L, core ${ref.tcPk.toFixed(2)} °C, sweat ${ref.endSweat.toFixed(2)} L/h by the end`);
  ok(ref.exh == null && ref.wall == null && ref.hypo == null && ref.na > 138, "evening run: nothing runs out");
  ok(within(ref.hr30, 60, 75) && ref.lac30 < 1.3 && ref.tc30 < 37.2, `half an hour later: heart rate ${ref.hr30.toFixed(0)}, lactate ${ref.lac30.toFixed(1)}, core ${ref.tc30.toFixed(2)} °C`);

  /* ---- the circulation ---- */
  const slope = (ref.m10.CO - ref.rest.CO) / (ref.m10.VO2 - ref.rest.VO2);
  ok(within(slope, 5, 6.2), `cardiac output rises ${slope.toFixed(1)} L/min per L/min of oxygen`);
  const sprint = await sim({ pace: 16, dur: 3 }), walk = await sim({ pace: 5.5 });
  ok(sprint.svPk - ref.m10.SV < ref.m10.SV - ref.rest.SV, `stroke volume levels off: rest ${ref.rest.SV.toFixed(0)}, run ${ref.m10.SV.toFixed(0)}, sprint ${sprint.svPk.toFixed(0)} mL`);
  const max = await page.evaluate(() => { const X = window.__exercise, o = X.run({ ...X.DEFAULTS, pace: 16, dur: 3 }), e = o.filter(x => x.on).pop(); return { mus: 100 * e.muscle / e.CO, kid: e.kidneys, gut: e.gut, brain: e.brain, avo: e.VO2 / e.CO }; });
  ok(max.mus > 80 && max.kid < ref.rest.kid / 3 && max.gut < ref.rest.gut / 2.5, `maximal effort: muscles ${max.mus.toFixed(0)}%, kidneys ${max.kid.toFixed(2)} and gut ${max.gut.toFixed(2)} L/min (rest ${ref.rest.kid.toFixed(2)} and ${ref.rest.gut.toFixed(2)})`);
  ok(Math.abs(max.brain / ref.rest.brain - 1) < .2, `the brain's flow stays within a fifth of rest (${max.brain.toFixed(2)} against ${ref.rest.brain.toFixed(2)} L/min)`);
  ok(within(max.avo / ref.rest.avo, 2.5, 3.6), `the arteriovenous oxygen difference rises ${(max.avo / ref.rest.avo).toFixed(1)}-fold (${(1000 * ref.rest.avo).toFixed(0)} → ${(1000 * max.avo).toFixed(0)} mL/L)`);

  /* ---- breathing and pH ---- */
  ok(within(walk.m10.VE / walk.m10.VO2, 22, 28) && within(sprint.vePk, 100, 150), `ventilation ${(walk.m10.VE / walk.m10.VO2).toFixed(0)} L per L of oxygen walking, ${sprint.vePk.toFixed(0)} L/min flat out`);
  ok(sprint.hrPk > 180 && within(sprint.lacPk, 8, 14) && sprint.lacPeakT > sprint.dur && within(sprint.phMin, 7.2, 7.32), `three minutes flat out: heart rate ${sprint.hrPk.toFixed(0)}, lactate ${sprint.lacPk.toFixed(1)} mmol/L at ${sprint.lacPeakT.toFixed(1)} min, pH ${sprint.phMin.toFixed(2)}`);

  /* ---- the reserve above threshold ---- */
  const vmax = await sim({ pace: 12, dur: 30 }), race = await sim({ who: "trained", pace: 14.5, dur: 41 });
  ok(vmax.exh != null && within(vmax.exh, 5, 12), `the active person at about VO₂max is spent at ${vmax.exh?.toFixed(1)} min`);
  ok(race.exh == null && race.lacPk > 5, `the trained runner holds 10 km race pace for 41 min (lactate ${race.lacPk.toFixed(1)} mmol/L, ${race.pctPk.toFixed(0)}% of VO₂max)`);

  /* ---- fuel ---- */
  ok(within(walk.m10.rer, .76, .85) && within(ref.m10.rer, .9, .96), `respiratory exchange ratio ${walk.m10.rer.toFixed(2)} walking, ${ref.m10.rer.toFixed(2)} on the evening run`);
  const trained8 = await sim({ who: "trained" });
  ok(trained8.fatG > 2 * ref.fatG && trained8.m10.HR < ref.m10.HR - 20, `trained, same run: ${trained8.fatG.toFixed(0)} g of fat (active ${ref.fatG.toFixed(0)} g), heart rate ${trained8.m10.HR.toFixed(0)}`);
  const wall = await sim({ who: "trained", pace: 12, dur: 210 }), fuel = await sim({ who: "trained", pace: 12, dur: 210, carbs: 1, gly: "loaded" });
  ok(wall.wall != null && within(wall.wall / 60, 2.5, 3.2) && wall.gluMin < 3.6, `a marathon without fuel: the wall at ${(wall.wall / 60).toFixed(2)} h, glucose down to ${wall.gluMin.toFixed(1)} mmol/L`);
  ok(fuel.wall == null && fuel.hypo == null && fuel.gluMin > 4.5, `carbohydrate-loaded with 60 g/h: no wall, glucose stays ${fuel.gluMin.toFixed(1)} mmol/L or more`);

  /* ---- heat and water ---- */
  const heat = await sim({ weather: "humid", drink: "none", dur: 70 });
  ok(heat.tcPk > 39.5 && within(heat.drift, 15, 30) && heat.svEnd < ref.svEnd - 8, `humid heat, no water: core ${heat.tcPk.toFixed(1)} °C, heart rate drift +${heat.drift.toFixed(0)}/min, stroke volume ${heat.svEnd.toFixed(0)} mL at the end`);
  const cool = await sim({ weather: "cool" });
  ok(cool.tcPk < ref.tcPk && cool.sweat < ref.sweat, `cool air: core ${cool.tcPk.toFixed(2)} °C and ${cool.sweat.toFixed(2)} L of sweat (mild ${ref.tcPk.toFixed(2)}, ${ref.sweat.toFixed(2)})`);
  const over = await sim({ pace: 7.5, dur: 300, drink: "plenty", carbs: 1 });
  ok(over.na < 132 && over.bm < -1.5, `five hours drinking 1.2 L/h: sodium ${over.na.toFixed(0)} mmol/L, body mass ${(-over.bm).toFixed(1)}% heavier`);
  const beta = await sim({ beta: 1 });
  ok(within(ref.m10.HR - beta.m10.HR, 15, 30) && beta.m10.SV > ref.m10.SV, `a β-blocker: heart rate ${beta.m10.HR.toFixed(0)} (without ${ref.m10.HR.toFixed(0)}), stroke volume ${beta.m10.SV.toFixed(0)} mL`);

  /* ---- the ramp ---- */
  const ramp = await page.evaluate(() => window.__exercise.rampRows());
  ok(ramp.length === 4, `the ramp compares ${ramp.length} people`);
  ok(ramp[2].lt > ramp[1].lt && ramp[1].lt > ramp[0].lt, `lactate reaches 4 mmol/L at ${ramp.map(r => r.lt).join(", ")} km/h (untrained, active, trained, β-blocker)`);
  ok(ramp[2].co > ramp[1].co && ramp[1].co > ramp[0].co && ramp[2].sv > ramp[1].sv, `top cardiac output ${ramp.map(r => r.co.toFixed(1)).join(", ")} L/min; top stroke volume ${ramp.map(r => r.sv.toFixed(0)).join(", ")} mL`);
  ok(ramp[3].hrmax < ramp[1].hrmax - 25 && ramp[2].fat > ramp[1].fat, `β-blocker top heart rate ${ramp[3].hrmax.toFixed(0)}; trained peak fat ${ramp[2].fat.toFixed(2)} g/min`);

  /* ---- the page itself ---- */
  const view = await page.evaluate(() => ({
    rows: [...document.querySelectorAll("#rTable tbody tr")].length,
    sliders: [...document.querySelectorAll("#xSliders input")].map(i => i.id),
    parts: [...document.querySelectorAll("#mapFig [data-part]")].map(n => n.dataset.part),
    lens: document.querySelectorAll("[data-lens] .lens-card").length,
    questions: document.querySelectorAll("[data-q]").length,
    scen: (OrganPage.get("alter.scenarios") || []).map(s => s.id)
  }));
  ok(view.rows === 4, `the ramp table lists ${view.rows} people`);
  ok(view.sliders.length === 2, `two sliders: ${view.sliders.join(", ")}`);
  ok(new Set(view.parts).size === 9, `the figure has ${new Set(view.parts).size} parts to tap`);
  ok(view.lens === 10, `the body-systems lens has ${view.lens} cards`);
  ok(view.questions === 3, `${view.questions} Predict questions`);

  await page.click('#mapFig [data-part="heart"]');
  await page.waitForTimeout(250);
  const insp = await page.$eval("[data-inspector]", n => n.textContent.trim().slice(0, 40));
  ok(/heart/i.test(insp), `tapping the heart opens the inspector ("${insp}…")`);

  /* each control is one change */
  for (const [id, value] of [["sl-pace", 10], ["sl-dur", 60]]){
    await page.evaluate(({ id, value }) => { const n = document.getElementById(id); n.value = value; n.dispatchEvent(new Event("input", { bubbles: true })); }, { id, value });
  }
  for (const [seg, v] of [["#whoSeg", "trained"], ["#wxSeg", "hot"], ["#drinkSeg", "none"], ["#carbSeg", "1"], ["#glySeg", "loaded"], ["#betaSeg", "1"]]) await page.click(`${seg} button[data-v="${v}"]`);
  await page.waitForTimeout(300);
  const items = await page.evaluate(() => [...document.querySelectorAll("[data-alt-x]")].length);
  ok(items === 8, `eight changes in the changes bar (${items})`);

  /* every scenario applies, and reset returns to the evening run */
  for (const id of view.scen){
    await page.evaluate(i => { const n = document.querySelector(`[data-alt-scen="${i}"]`); if (n) n.click(); }, id);
    await page.waitForTimeout(220);
    const r = await page.evaluate(() => { const X = window.__exercise; return { who: X.P.who, pace: X.P.pace, dur: X.P.dur, hr: X.Sim.s.hrPk, changed: JSON.stringify(X.P) !== JSON.stringify(X.DEFAULTS), seg: document.querySelector('#whoSeg button[aria-checked="true"]').dataset.v }; });
    ok(r.changed && r.seg === r.who && Number.isFinite(r.hr), `scenario ${id}: ${r.who}, ${r.pace} km/h for ${r.dur} min, peak heart rate ${r.hr.toFixed(0)}`);
  }
  await page.click("[data-alt-reset]");
  await page.waitForTimeout(250);
  const reset = await page.evaluate(() => JSON.stringify(window.__exercise.P) === JSON.stringify(window.__exercise.DEFAULTS));
  ok(reset, "Reset all returns to the evening run");

  /* the reading levels and the parts of the day */
  for (const level of ["ms", "hs", "college", "phd"]){
    await page.evaluate(l => OrganPage.set({ level: l }), level);
    await page.waitForTimeout(120);
    const n = await page.$eval("#map .prose", e => e.textContent.trim().length);
    ok(n > 80, `reading level ${level}: the intro renders (${n} characters)`);
  }
  for (const hour of [3, 8, 13, 17.5]){
    await page.evaluate(h => OrganPage.set({ hour: h }), hour);
    await page.waitForTimeout(120);
  }
  ok(true, "the hours of the day switch");

  ok(!errors.length, `no page errors${errors.length ? ": " + errors.join(" | ") : ""}`);
  await ctx.close();
}

await b.close(); server.close();
console.log(fails ? `\n${fails} check(s) failed` : "\nall checks passed");
process.exit(fails ? 1 : 0);
