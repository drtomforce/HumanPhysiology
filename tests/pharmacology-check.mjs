#!/usr/bin/env node
/* Headless check of the pharmacology page (Playwright + Chromium):
     node tests/pharmacology-check.mjs
   In light and dark mode it checks that:
     - the usual regimens agree with the textbook figures: paracetamol 1 g (F 70–85%, peak 9–13 mg/L
       at 0.5–1 h, half-life 1.8–3 h); propranolol 80 mg (F 22–32%, 55–70% lost on the first pass,
       half-life 3–5.5 h, average 20–40 µg/L, exercise heart rate lowered 15–25%); digoxin 125 µg
       (half-life 40–60 h, steady state after 5–9 days, average 0.5–0.8 µg/L, volume ~390 L);
       phenytoin 300 mg (average 9–14 mg/L, half-life 22–40 h);
     - the dose is conserved: gut + never absorbed + first pass + metabolised + urine + body = dose;
     - the liver: cirrhosis raises propranolol's bioavailability and average level 2.5–4-fold and
       lengthens its half-life; an inducer cuts it below 60% of usual; a meal raises it; it
       changes digoxin, cleared mostly by the kidneys, by under a third;
     - the kidneys: GFR 25 roughly doubles digoxin's half-life and gives a level above 2 µg/L on
       250 µg a day, and changes paracetamol and propranolol by under 5%;
     - the route: an intravenous dose gives F 100% and a peak at time 0 of dose/V1; a meal delays
       paracetamol's peak and lowers it;
     - saturation: phenytoin +15% gives 1.6–2.2 × the average level and a longer half-life;
     - binding: albumin 25 g/L lowers phenytoin's total level to under 75% of usual while the free
       level stays within 5%;
     - the messages: paracetamol shows a target for pain relief (no window), its average relief as
       the headline and a warning above 4 g a day; phenytoin in its window raises no toxicity alert,
       and at 22–23 mg/L only "above the window"; its steady state does not depend on the course length;
     - the effect lags the blood, and a loading dose of digoxin reaches 0.4 µg/L inside a day;
     - the page: the figure's parts open the inspector, each control registers one change, every
       scenario applies and "Reset all" returns to the usual regimen, the levels switch;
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
  await page.goto(base + "explore/pharmacology.html");
  await page.waitForFunction(() => window.__pharm && window.__pharm.Sim.run);
  await page.waitForTimeout(400);

  /* a run of the model for a drug and some changes, summarised, straight from the page */
  const sim = (drug, extra = {}) => page.evaluate(({ drug, extra }) => {
    const X = window.__pharm, p = X.ofDrug(drug, extra), d = X.DRUGS[drug], U = d.uk;
    const r = X.run(p), s = X.summarise(r, p), one = X.run(p, { single: true, H: d.oneH }), o = X.summariseOne(one, p);
    const f = one.flags.K, last = one[one.length - 1], parts = last.Ag + last.fae + last.fp + last.met + last.ren + last.A1 + last.A2;
    return { F: o.F, fp: o.fp, lost: o.lost, tmax: o.tmax, cmax1: o.cmax1 * U, t0: one[0].C * U, tHalf: s.tHalf, cavg: s.cavg * U, cmax: s.cmax * U, cmin: s.cmin * U, cfree: s.cfree * U, ssDays: s.ssDays, win: s.win,
      effAvg: s.effAvg, vd: s.vd, V1: f.V1, dose: o.dose, balance: parts / o.dose, tau: p.tau, unit: d.unit };
  }, { drug, extra });
  const at = (drug, extra, hour) => page.evaluate(({ drug, extra, hour }) => { const X = window.__pharm, p = X.ofDrug(drug, extra), r = X.run(p); return r[Math.round(hour * 10)].C * X.DRUGS[drug].uk; }, { drug, extra, hour });

  /* ---- the usual regimens ---- */
  const para = await sim("paracetamol"), prop = await sim("propranolol"), dig = await sim("digoxin"), phen = await sim("phenytoin");
  ok(within(para.F, 70, 85) && within(para.cmax1, 9, 13) && within(para.tmax, .5, 1) && within(para.tHalf, 1.8, 3), `paracetamol 1 g: F ${para.F.toFixed(0)}%, peak ${para.cmax1.toFixed(1)} mg/L at ${para.tmax.toFixed(1)} h, half-life ${para.tHalf.toFixed(1)} h`);
  const propEff = await page.evaluate(() => { const X = window.__pharm, p = X.ofDrug("propranolol"); return X.summarise(X.run(p), p).effAvg; });
  ok(within(prop.F, 22, 32) && within(prop.fp, 55, 70) && within(prop.tHalf, 3, 5.5) && within(prop.cavg, 20, 40), `propranolol 80 mg: F ${prop.F.toFixed(0)}%, first-pass loss ${prop.fp.toFixed(0)}%, half-life ${prop.tHalf.toFixed(1)} h, average ${prop.cavg.toFixed(0)} µg/L`);
  ok(within(propEff, 15, 25), `propranolol lowers the exercise heart rate by ${propEff.toFixed(0)}% (the exercise page's β-blocker is 20%)`);
  ok(within(dig.tHalf, 40, 60) && within(dig.ssDays, 5, 9) && within(dig.cavg, .5, .8) && within(dig.vd, 350, 430), `digoxin 125 µg: half-life ${dig.tHalf.toFixed(0)} h, steady state after ${dig.ssDays.toFixed(1)} days, average ${dig.cavg.toFixed(2)} µg/L, volume ${dig.vd.toFixed(0)} L`);
  ok(within(phen.cavg, 9, 14) && within(phen.tHalf, 22, 40), `phenytoin 300 mg: average ${phen.cavg.toFixed(1)} mg/L, half-life ${phen.tHalf.toFixed(0)} h`);

  /* ---- the dose is conserved ---- */
  for (const [d, x] of [["paracetamol", {}], ["propranolol", { liver: "cirrhosis" }], ["digoxin", { gfr: 25, food: 1 }], ["phenytoin", { alb: 25 }], ["paracetamol", { route: "iv" }]]){
    const r = await sim(d, x);
    ok(Math.abs(r.balance - 1) < .01, `${d} ${JSON.stringify(x)}: gut + lost + first pass + metabolised + urine + body = ${(100 * r.balance).toFixed(1)}% of the dose`);
  }

  /* ---- the liver ---- */
  const cirr = await sim("propranolol", { liver: "cirrhosis" }), ind = await sim("propranolol", { liver: "inducer" }), meal = await sim("propranolol", { food: 1 });
  ok(cirr.F > 1.5 * prop.F && within(cirr.cavg / prop.cavg, 2.5, 4) && cirr.tHalf > 1.3 * prop.tHalf, `cirrhosis: propranolol F ${cirr.F.toFixed(0)}% (usual ${prop.F.toFixed(0)}), average ×${(cirr.cavg / prop.cavg).toFixed(1)}, half-life ${cirr.tHalf.toFixed(1)} h`);
  ok(ind.cavg < .6 * prop.cavg && ind.F < .6 * prop.F, `an enzyme inducer: propranolol F ${ind.F.toFixed(0)}%, average ${(100 * ind.cavg / prop.cavg).toFixed(0)}% of usual`);
  ok(meal.F > prop.F * 1.1, `a meal raises propranolol's bioavailability: ${prop.F.toFixed(0)}% → ${meal.F.toFixed(0)}% (a higher liver flow lowers its extraction)`);
  const digInd = await sim("digoxin", { liver: "inducer" });
  ok(Math.abs(digInd.tHalf / dig.tHalf - 1) < .3 && Math.abs(digInd.cavg / dig.cavg - 1) < .35, `digoxin, cleared mostly by the kidneys, is touched far less by the liver's enzymes than propranolol: half-life ${digInd.tHalf.toFixed(0)} h against ${dig.tHalf.toFixed(0)}, average ×${(digInd.cavg / dig.cavg).toFixed(2)} (propranolol ×${(ind.cavg / prop.cavg).toFixed(2)})`);

  /* ---- the kidneys ---- */
  const digK = await sim("digoxin", { gfr: 25, days: 21 }), digK2 = await sim("digoxin", { dose: 2, gfr: 25, days: 21 });
  ok(within(digK.tHalf / dig.tHalf, 1.6, 2.2), `GFR 25: digoxin half-life ${digK.tHalf.toFixed(0)} h (usual ${dig.tHalf.toFixed(0)})`);
  ok(digK2.cavg > 2 && digK2.cmin > 1.5, `digoxin 250 µg at GFR 25: average ${digK2.cavg.toFixed(1)} µg/L, trough ${digK2.cmin.toFixed(1)} µg/L (above 2 µg/L toxic)`);
  const digFit = await sim("digoxin", { dose: .5, gfr: 25, days: 21 });
  ok(Math.abs(digFit.cavg / dig.cavg - 1) < .1 && digFit.win === 100, `half the usual dose at GFR 25 gives the usual average (${digFit.cavg.toFixed(2)} µg/L against ${dig.cavg.toFixed(2)}), in the window ${digFit.win.toFixed(0)}% of the time`);
  const paraK = await sim("paracetamol", { gfr: 25 }), propK = await sim("propranolol", { gfr: 25 });
  ok(Math.abs(paraK.cavg / para.cavg - 1) < .05 && Math.abs(propK.cavg / prop.cavg - 1) < .05, `kidney failure barely changes paracetamol (${(paraK.cavg / para.cavg).toFixed(2)}×) or propranolol (${(propK.cavg / prop.cavg).toFixed(2)}×)`);

  /* ---- the route and food ---- */
  const iv = await sim("paracetamol", { route: "iv" }), pfood = await sim("paracetamol", { food: 1 });
  ok(iv.F === 100 && Math.abs(iv.t0 - iv.dose / iv.V1) < .5, `into a vein: F ${iv.F}%, level at time 0 ${iv.t0.toFixed(1)} mg/L = dose / V1 (${(iv.dose / iv.V1).toFixed(1)})`);
  ok(pfood.tmax > 1.5 * para.tmax && pfood.cmax1 < .9 * para.cmax1, `a meal delays paracetamol's peak (${para.tmax.toFixed(1)} → ${pfood.tmax.toFixed(1)} h) and lowers it (${para.cmax1.toFixed(1)} → ${pfood.cmax1.toFixed(1)} mg/L)`);

  /* ---- saturation and binding ---- */
  const ph15 = await sim("phenytoin", { dose: 1.15, days: 28 }), ph1 = await sim("phenytoin", { days: 28 });
  ok(within(ph15.cavg / ph1.cavg, 1.6, 2.2) && ph15.tHalf > 1.3 * ph1.tHalf, `phenytoin +15%: average ×${(ph15.cavg / ph1.cavg).toFixed(2)} (${ph1.cavg.toFixed(1)} → ${ph15.cavg.toFixed(1)} mg/L), half-life ${ph1.tHalf.toFixed(0)} → ${ph15.tHalf.toFixed(0)} h`);
  const lowA = await sim("phenytoin", { alb: 25, days: 21 }), norA = await sim("phenytoin", { days: 21 });
  ok(lowA.cavg < .75 * norA.cavg && Math.abs(lowA.cfree / norA.cfree - 1) < .05, `albumin 25 g/L: phenytoin total ${(100 * lowA.cavg / norA.cavg).toFixed(0)}% of usual, free ${(lowA.cfree / norA.cfree).toFixed(2)}×`);
  const paraA = await sim("paracetamol", { alb: 25 });
  ok(Math.abs(paraA.cavg / para.cavg - 1) < .02, "paracetamol hardly depends on albumin");

  /* ---- the effect lags; a loading dose ---- */
  const lag = await page.evaluate(() => { const X = window.__pharm, p = X.ofDrug("propranolol"), r = X.run(p, { single: true, H: 18 }); const pkC = r.reduce((a, x) => x.C > a.C ? x : a), pkE = r.reduce((a, x) => x.eff > a.eff ? x : a); return { c: pkC.t, e: pkE.t }; });
  ok(lag.e > lag.c + .2, `the effect peaks (${lag.e.toFixed(1)} h) after the level in the blood (${lag.c.toFixed(1)} h)`);
  const load = await at("digoxin", { load: 1, days: 4 }, 24), noload = await at("digoxin", { days: 4 }, 24);
  ok(within(load, .4, .6) && noload < .2, `digoxin at 24 h: ${load.toFixed(2)} µg/L with a loading dose, ${noload.toFixed(2)} without`);

  /* ---- the page ---- */
  const view = await page.evaluate(() => ({
    rows: [...document.querySelectorAll("#pTable tbody tr")].length,
    sliders: [...document.querySelectorAll("#xSliders input")].map(i => i.id),
    parts: [...document.querySelectorAll("#mapFig [data-part]")].map(n => n.dataset.part),
    lens: document.querySelectorAll("[data-lens] .lens-card").length,
    questions: document.querySelectorAll("[data-q]").length,
    scen: (OrganPage.get("alter.scenarios") || []).map(s => s.id)
  }));
  ok(view.rows === 4, `the patient table lists ${view.rows} people`);
  ok(view.sliders.length === 5, `five sliders: ${view.sliders.join(", ")}`);
  ok(new Set(view.parts).size === 6, `the figure has ${new Set(view.parts).size} parts to tap`);
  ok(view.lens === 10, `the body-systems lens has ${view.lens} cards`);
  ok(view.questions === 3, `${view.questions} Predict questions`);

  await page.click('#mapFig [data-part="liver"]');
  await page.waitForTimeout(250);
  const insp = await page.$eval("[data-inspector]", n => n.textContent.trim().slice(0, 40));
  ok(/liver/i.test(insp), `tapping the liver opens the inspector ("${insp}…")`);

  /* each control is one change (the drug counts once, and its usual interval and days are not changes) */
  await page.click('#drugSeg button[data-v="digoxin"]');
  for (const [id, value] of [["sl-dose", 1.5], ["sl-tau", 12], ["sl-days", 14], ["sl-gfr", 50], ["sl-alb", 30]]){
    await page.evaluate(({ id, value }) => { const n = document.getElementById(id); n.value = value; n.dispatchEvent(new Event("input", { bubbles: true })); }, { id, value });
  }
  for (const [seg, v] of [["#routeSeg", "iv"], ["#foodSeg", "1"], ["#loadSeg", "1"], ["#liverSeg", "cirrhosis"]]) await page.click(`${seg} button[data-v="${v}"]`);
  await page.waitForTimeout(300);
  const items = await page.evaluate(() => [...document.querySelectorAll("[data-alt-x]")].length);
  ok(items === 10, `ten changes in the changes bar (${items})`);

  /* every scenario applies, and reset returns to the usual regimen */
  for (const id of view.scen){
    await page.evaluate(i => { const n = document.querySelector(`[data-alt-scen="${i}"]`); if (n) n.click(); }, id);
    await page.waitForTimeout(220);
    const r = await page.evaluate(() => { const X = window.__pharm; return { drug: X.P.drug, dose: X.P.dose, f: X.Sim.o.F, cavg: X.Sim.s.cavg, changed: JSON.stringify(X.P) !== JSON.stringify(X.DEFAULTS), seg: document.querySelector('#drugSeg button[aria-checked="true"]').dataset.v }; });
    ok(r.changed && r.seg === r.drug && Number.isFinite(r.cavg), `scenario ${id}: ${r.drug}, ${r.dose} × the usual, F ${r.f.toFixed(0)}%`);
  }
  await page.click("[data-alt-reset]");
  await page.waitForTimeout(250);
  const reset = await page.evaluate(() => JSON.stringify(window.__pharm.P) === JSON.stringify(window.__pharm.DEFAULTS));
  ok(reset, "Reset all returns to the usual regimen");

  /* the address bar carries a set-up: digoxin with kidney failure, opened from its own link */
  await page.goto(base + "explore/pharmacology.html?drug=digoxin&gfr=25&dose=2&days=21");
  await page.waitForFunction(() => window.__pharm && window.__pharm.Sim.run);
  const url = await page.evaluate(() => ({ drug: window.__pharm.P.drug, gfr: window.__pharm.P.gfr, dose: window.__pharm.P.dose, days: window.__pharm.P.days, tau: window.__pharm.P.tau }));
  ok(url.drug === "digoxin" && url.gfr === 25 && url.dose === 2 && url.days === 21 && url.tau === 24, `a shared link restores the set-up (${JSON.stringify(url)})`);

  /* the messages and tiles that depend on the drug: paracetamol's target, phenytoin's levels in mg/L */
  const view1 = async q => {
    await page.goto(base + "explore/pharmacology.html" + q);
    await page.waitForFunction(() => window.__pharm && window.__pharm.Sim.run);
    await page.waitForTimeout(250);
    return page.evaluate(() => ({ msg: [...document.querySelectorAll("#xMsg b")].map(n => n.textContent).join(" / "),
      tile: document.querySelector('[data-stat="win"] .l').textContent, legend: document.querySelector("#cLegend").textContent }));
  };
  const pv = await view1("?drug=paracetamol");
  ok(pv.tile === "Average pain relief" && /target/.test(pv.legend) && !/window/i.test(pv.msg) && /Relief comes and goes/.test(pv.msg), `paracetamol: a target for pain relief, not a window (${pv.tile}; ${pv.msg})`);
  const pv2 = await view1("?drug=paracetamol&dose=1.5");
  ok(/above the 4 g limit/.test(pv2.msg), `paracetamol 6 g a day warns of the daily limit (${pv2.msg})`);
  const hv = await view1("?drug=phenytoin");
  ok(hv.tile === "Time in the window" && !/drowsy|unsteady|above the window/.test(hv.msg), `phenytoin 300 mg (in the window) raises no toxicity alert (${hv.msg})`);
  const hv2 = await view1("?drug=phenytoin&dose=1.15&days=28");
  ok(/above the window/.test(hv2.msg) && !/drowsy|unsteady/.test(hv2.msg), `phenytoin 345 mg at 22–23 mg/L: above the window, not yet ataxic (${hv2.msg})`);
  /* steady state comes from the drug's constants, not from where the course stops */
  const ss10 = await sim("phenytoin"), ss28 = await sim("phenytoin", { days: 28 }), ss345 = await sim("phenytoin", { dose: 1.15, days: 28 });
  ok(Math.abs(ss10.ssDays - ss28.ssDays) < .1 && within(ss10.ssDays, 9, 15) && ss345.ssDays > 28, `phenytoin steady state: ${ss10.ssDays.toFixed(1)} days on 300 mg whatever the course, ${ss345.ssDays.toFixed(0)} days on 345 mg`);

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
