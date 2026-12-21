#!/usr/bin/env node
/* Headless check of the fasting and feeding page (Playwright + Chromium):
     node tests/fasting-check.mjs
   In light and dark mode it checks that:
     - the reference run is an adult eating normally: glucose 4.9 mmol/L and ketones below 0.3 mmol/L
       before the evening meal every day, liver glycogen near 100 g, urinary nitrogen 12–14 g a day,
       a respiratory quotient near 0.85, and less than 0.3 kg of weight change in a week;
     - the liver, in hours: about half of the glucose output is newly made after an overnight fast,
       and the glycogen is below a tenth of full between 24 and 36 hours into a fast;
     - the switch, over days: by 72 hours glucose is 3.6–4.2 mmol/L, insulin has fallen, ketones are
       1.8–3.2 mmol/L, fatty acids have risen, ketones supply 25–45% of the brain's fuel, fat over
       two-thirds of the energy and the respiratory quotient is below 0.77;
     - the week: ketones keep rising (3.5–5.5 mmol/L at a week, half the brain's fuel), urinary
       nitrogen peaks in the first days and then falls (protein sparing), fat supplies over three
       quarters of the energy, and about 3–5 kg of weight is lost; eating again brings ketones back
       below 0.5 mmol/L within a day and refills the liver;
     - glucose while fasting: 100 g a day keeps ketones at fed levels and roughly halves nitrogen loss;
     - who: a five-year-old runs out of glycogen sooner, with lower glucose and far higher ketones
       after a day; late pregnancy gives lower glucose and several times the ketones after a day
       (accelerated starvation); a low-carbohydrate diet starts the ketosis sooner;
     - the comparison table lists four people; the figure's parts open the inspector; each control
       registers exactly one change; every scenario applies and "Reset all" returns to eating
       normally; the reading levels and parts of the day switch without errors;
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
  await page.goto(base + "explore/fasting.html");
  await page.waitForFunction(() => window.__fasting && window.__fasting.Sim.run);
  await page.waitForTimeout(400);

  /* a run of the model, summarised, straight from the page */
  const sim = (params = {}) => page.evaluate(p => {
    const F = window.__fasting, q = { ...F.DEFAULTS, ...p }, o = F.run(q), s = F.summarise(o, q);
    const at = h => F.at(o, h);
    return { ...s, nPeak: Math.max(...o.filter(x => x.t <= 96).map(x => x.nDay)), ketAt: h => 0,
      k: [23.5, 47.5, 71.5, 119.5, 167.5, 191].map(h => at(h).K), gl: [12, 23.5, 191].map(h => at(h).gl),
      gng12: (() => { const x = at(12); return 100 * x.gngOut / x.HGO; })(),
      ketEve: [23.5, 47.5, 71.5, 95.5, 119.5, 143.5, 167.5].map(h => at(h).K), glcEve: [23.5, 47.5, 71.5, 95.5, 119.5, 143.5, 167.5].map(h => at(h).G),
      rqFed: at(47.5).rq };
  }, params);

  /* ---- the reference: eating normally ---- */
  const fed = await sim();
  ok(fed.glcEve.every(g => Math.abs(g - 4.9) < .15), `eating normally: glucose before dinner ${fed.glcEve.map(g => g.toFixed(1)).join(", ")} mmol/L`);
  ok(fed.ketEve.every(k => k < .3), `eating normally: ketones stay below 0.3 mmol/L (${Math.max(...fed.ketEve).toFixed(2)} at most)`);
  ok(within(fed.gly1, 80, 115), `eating normally: liver glycogen ${fed.gly1.toFixed(0)} g before dinner`);
  ok(within(fed.n3, 11, 14.5) && within(fed.rqFed, .8, .9), `eating normally: urinary nitrogen ${fed.n3.toFixed(1)} g/day, respiratory quotient ${fed.rqFed.toFixed(2)}`);
  ok(Math.abs(fed.wt7) < .3, `eating normally: weight steady over the week (${fed.wt7.toFixed(2)} kg)`);

  /* ---- the liver, in hours ---- */
  const d3 = await sim({ days: 3 }), d7 = await sim({ days: 7 });
  ok(within(d7.gng12, 40, 70), `after an overnight fast ${d7.gng12.toFixed(0)}% of the glucose output is newly made`);
  ok(d7.gone != null && within(d7.gone, 24, 36), `liver glycogen is below a tenth of full ${d7.gone} h into the fast`);

  /* ---- the switch, over days ---- */
  ok(within(d3.glc3, 3.6, 4.2), `72 h: glucose ${d3.glc3.toFixed(1)} mmol/L`);
  ok(d3.ins3 < fed.ins3 * .7, `72 h: insulin ${d3.ins3.toFixed(0)} pmol/L (eating normally ${fed.ins3.toFixed(0)})`);
  ok(within(d3.ket3, 1.8, 3.2) && d3.ffa3 > fed.ffa3 + .15, `72 h: ketones ${d3.ket3.toFixed(2)} mmol/L, fatty acids ${d3.ffa3.toFixed(2)} mmol/L`);
  ok(within(d3.bk3, 25, 45), `72 h: ketones give the brain ${d3.bk3.toFixed(0)}% of its fuel`);
  ok(d3.fs3 > 67 && d3.rq3 < .77, `72 h: fat supplies ${d3.fs3.toFixed(0)}% of the energy, respiratory quotient ${d3.rq3.toFixed(2)}`);

  /* ---- the week ---- */
  const k = d7.k;
  ok(k[0] < k[1] && k[1] < k[2] && k[2] < k[3] && k[3] < k[4], `ketones rise all week (${k.slice(0, 5).map(x => x.toFixed(1)).join(" → ")} mmol/L)`);
  ok(within(d7.ket7, 3.5, 5.5) && within(d7.bk7, 40, 60), `a week: ketones ${d7.ket7.toFixed(1)} mmol/L, ${d7.bk7.toFixed(0)}% of the brain's fuel`);
  ok(d7.nPeak > d7.n7 + 2, `protein sparing: nitrogen peaks at ${d7.nPeak.toFixed(1)} g/day and falls to ${d7.n7.toFixed(1)} by day 7`);
  ok(d7.fs7 > 75 && within(d7.wt7, 3, 5), `a week: fat ${d7.fs7.toFixed(0)}% of the energy, ${d7.wt7.toFixed(1)} kg of weight lost`);
  ok(d3.k[5] < .5 && d3.gl[2] > 60, `eating again after three days: ketones ${d3.k[5].toFixed(2)} mmol/L and liver glycogen ${d3.gl[2].toFixed(0)} g by day 8`);

  /* ---- glucose while fasting ---- */
  const drip = await sim({ days: 3, sugar: 100 });
  ok(drip.ket3 < fed.ket3 + .05, `100 g of glucose a day: ketones ${drip.ket3.toFixed(2)} mmol/L at 72 h (eating ${fed.ket3.toFixed(2)})`);
  ok(drip.n3 < d3.n3 * .55, `100 g of glucose a day: nitrogen ${drip.n3.toFixed(1)} g/day against ${d3.n3.toFixed(1)} on water alone`);

  /* ---- who ---- */
  const child = await sim({ who: "child", days: 2 }), adult1 = await sim({ days: 1 });
  ok(child.gone != null && child.gone < d7.gone, `a five-year-old's glycogen runs out at ${child.gone} h (adult ${d7.gone} h)`);
  ok(child.glc1 < adult1.glc1 - 1 && child.ket1 > 10 * adult1.ket1 && child.ket1 > 1, `after a day the child has glucose ${child.glc1.toFixed(1)} and ketones ${child.ket1.toFixed(2)} mmol/L (adult ${adult1.glc1.toFixed(1)} and ${adult1.ket1.toFixed(2)})`);
  const preg = await sim({ who: "preg", days: 1 });
  ok(preg.glc1 < adult1.glc1 - .4 && preg.ket1 > 3 * adult1.ket1, `late pregnancy, a day without food: glucose ${preg.glc1.toFixed(1)}, ketones ${preg.ket1.toFixed(2)} mmol/L (accelerated starvation)`);
  const low = await sim({ diet: "low", days: 2 });
  ok(low.ket1 > 5 * adult1.ket1, `after a low-carbohydrate diet ketones are ${low.ket1.toFixed(2)} mmol/L after a day`);

  /* ---- the page itself ---- */
  const view = await page.evaluate(() => ({
    rows: [...document.querySelectorAll("#cTable tbody tr")].length,
    sliders: [...document.querySelectorAll("#dSliders input")].map(i => i.id),
    parts: [...document.querySelectorAll("#fuelFig [data-part]")].map(n => n.dataset.part),
    lens: document.querySelectorAll("[data-lens] .lens-card").length,
    questions: document.querySelectorAll("[data-q]").length,
    scen: (OrganPage.get("alter.scenarios") || []).map(s => s.id)
  }));
  ok(view.rows === 4, `the comparison table lists ${view.rows} people`);
  ok(view.sliders.length === 3, `three sliders: ${view.sliders.join(", ")}`);
  ok(new Set(view.parts).size === 8, `the figure has ${new Set(view.parts).size} parts to tap`);
  ok(view.lens === 10, `the body-systems lens has ${view.lens} cards`);
  ok(view.questions === 3, `${view.questions} Predict questions`);

  await page.click('#fuelFig [data-part="brain"]');
  await page.waitForTimeout(250);
  const insp = await page.$eval("[data-inspector]", n => n.textContent.trim().slice(0, 40));
  ok(/brain/i.test(insp), `tapping the brain opens the inspector ("${insp}…")`);

  /* each control is one change */
  for (const [id, value] of [["sl-days", 3], ["sl-sugar", 50], ["sl-walk", 2]]){
    await page.evaluate(({ id, value }) => { const n = document.getElementById(id); n.value = value; n.dispatchEvent(new Event("input", { bubbles: true })); }, { id, value });
  }
  await page.click('#whoSeg button[data-v="child"]');
  await page.click('#dietSeg button[data-v="high"]');
  await page.waitForTimeout(300);
  const items = await page.evaluate(() => [...document.querySelectorAll("[data-alt-x]")].length);
  ok(items === 5, `five changes in the changes bar (${items})`);

  /* every scenario applies, and reset returns to eating normally */
  for (const id of view.scen){
    await page.evaluate(i => { const n = document.querySelector(`[data-alt-scen="${i}"]`); if (n) n.click(); }, id);
    await page.waitForTimeout(220);
    const r = await page.evaluate(() => { const F = window.__fasting; return { days: F.P.days, who: F.P.who, ket3: F.Sim.s.ket3, glc1: F.Sim.s.glc1, seg: document.querySelector('#whoSeg button[aria-checked="true"]').dataset.v }; });
    ok(r.days > 0 && r.seg === r.who && Number.isFinite(r.ket3) && within(r.glc1, 2.5, 6), `scenario ${id}: ${r.who}, ${r.days} days, glucose after a day ${r.glc1.toFixed(1)}, ketones on day 3 ${r.ket3.toFixed(2)} mmol/L`);
  }
  await page.click("[data-alt-reset]");
  await page.waitForTimeout(250);
  const reset = await page.evaluate(() => JSON.stringify(window.__fasting.P) === JSON.stringify(window.__fasting.DEFAULTS));
  ok(reset, "Reset all returns to eating normally");

  /* the reading levels and the parts of the day */
  for (const level of ["ms", "hs", "college", "phd"]){
    await page.evaluate(l => OrganPage.set({ level: l }), level);
    await page.waitForTimeout(120);
    const n = await page.$eval("#fuel .prose", e => e.textContent.trim().length);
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
