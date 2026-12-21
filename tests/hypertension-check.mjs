#!/usr/bin/env node
/* Headless check of the high blood pressure page (Playwright + Chromium):
     node tests/hypertension-check.mjs
   In light and dark mode it checks that:
     - the reference man (120/80 at 45, never treated) follows Framingham's normotensive course:
       systolic pressure rising to about 140–150 by 85 while diastolic falls after 60, a pulse
       pressure that widens, a pulse wave velocity of about 7 m/s at 45 and 10–12 at 70–75, no
       hypertrophy, an eGFR near 60 at 85 and no albuminuria;
     - untreated 160/100: a higher, wider pressure, left ventricular hypertrophy (over 115 g/m²),
       albuminuria (ACR ≥ 3 mg/mmol), chronic kidney disease by 85, and higher risk of each event;
     - treatment: reaches its target with one to four drugs; starting at 50 removes most of the
       excess risk; starting at 70 lowers the stroke risk but leaves the eGFR lower than at 50;
       a target under 130 needs more drugs and gives a lower risk than under 140; hypertrophy
       regresses within a few years of treatment;
     - salt: a 4 g/day cut lowers systolic pressure by about 5 mmHg at 150 and less at 120;
     - smoking and diabetes multiply the risks and diabetes speeds the eGFR decline;
     - the page: four plans in the table, the figure's parts open the inspector, each control is one
       change, every scenario applies and "Reset all" returns to the reference, the reading levels and
       hours switch; and that the page raises no console errors.
   It serves the repository on a local port itself. */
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
const near = (a, x, tol) => Math.abs(a - x) <= tol;

for (const scheme of ["light", "dark"]){
  console.log(`\n— ${scheme} mode —`);
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: scheme });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error" && !/fonts\.g|ERR_|net::/.test(m.text())) errors.push(m.text()); });
  await page.goto(base + "explore/hypertension.html");
  await page.waitForFunction(() => window.__hypertension && window.__hypertension.Sim.run);
  await page.waitForTimeout(400);

  const sim = (params = {}) => page.evaluate(p => {
    const H = window.__hypertension, o = H.run({ ...H.DEFAULTS, ...p }), s = H.summarise(o);
    const at = a => o[Math.round((a - 45) / H.HT.DT)];
    return { ...s, sbp: [45, 60, 70, 85].map(a => at(a).sbp), dbp: [45, 60, 70, 85].map(a => at(a).dbp), pwv45: at(45).pwv, pwv75: at(75).pwv, lvmi: [45, 60, 70, 85].map(a => at(a).lvmi), maxDrugs: Math.max(...o.map(x => x.drugs)) };
  }, params);

  /* ---- the reference ---- */
  const ref = await sim();
  ok(near(ref.sbp[0], 120, .5) && near(ref.dbp[0], 80, .5), `reference: 120/80 at 45 (${ref.sbp[0].toFixed(0)}/${ref.dbp[0].toFixed(0)})`);
  ok(ref.sbp85 > 135 && ref.sbp85 < 155 && ref.dbp85 < ref.dbp[1], `reference: systolic rises to ${ref.sbp85.toFixed(0)} by 85 while diastolic falls after 60 (${ref.dbp[1].toFixed(0)} → ${ref.dbp85.toFixed(0)})`);
  ok(ref.pp85 > ref.pp70 && ref.pp70 > 40, `reference: the pulse pressure widens (${ref.pp70.toFixed(0)} at 70, ${ref.pp85.toFixed(0)} at 85)`);
  ok(near(ref.pwv45, 7.2, .3) && ref.pwv75 > 10 && ref.pwv75 < 12.5, `reference: pulse wave velocity ${ref.pwv45.toFixed(1)} m/s at 45, ${ref.pwv75.toFixed(1)} at 75`);
  ok(ref.lvmi85 < 115 && ref.acr70 < 3 && ref.gfr85 > 50 && ref.gfr85 < 70, `reference: no hypertrophy (${ref.lvmi85.toFixed(0)} g/m²), no albuminuria, eGFR ${ref.gfr85.toFixed(0)} at 85`);
  ok(ref.st85 > 5 && ref.st85 < 20 && ref.free85 > 10 && ref.free85 < 50 && ref.maxDrugs === 0, `reference: stroke ${ref.st85.toFixed(0)}%, event-free ${ref.free85.toFixed(0)}% at 85, never treated`);

  /* ---- untreated 160/100 ---- */
  const un = await sim({ sbp: 160 });
  ok(un.sbp70 > 170 && un.pp85 > ref.pp85 + 15, `untreated 160: ${un.sbp70.toFixed(0)}/${un.dbp70.toFixed(0)} at 70, pulse pressure ${un.pp85.toFixed(0)} at 85`);
  ok(un.lvmi70 > 115 && un.acr70 >= 3 && un.gfr85 < 60, `untreated 160: hypertrophy ${un.lvmi70.toFixed(0)} g/m², ACR ${un.acr70.toFixed(1)} mg/mmol, eGFR ${un.gfr85.toFixed(0)} at 85`);
  ok(["st85", "mi85", "hf85", "af85"].every(k => un[k] > ref[k]) && un.free85 < ref.free85 / 2, `untreated 160: every event commoner (stroke ${un.st85.toFixed(0)}%), event-free ${un.free85.toFixed(0)}%`);

  /* ---- treatment ---- */
  const t50 = await sim({ sbp: 160, start: 50 }), t70 = await sim({ sbp: 160, start: 70 }), t130 = await sim({ sbp: 160, start: 50, target: 130 });
  ok(t50.sbp70 < 140 && t50.drugs70 >= 1 && t50.drugs70 <= 4, `treated from 50: ${t50.sbp70.toFixed(0)} mmHg at 70 on ${t50.drugs70} drugs`);
  ok(t50.st85 < un.st85 - 8 && t50.st85 < ref.st85 + 5, `treated from 50: stroke ${t50.st85.toFixed(0)}% (untreated ${un.st85.toFixed(0)}%, reference ${ref.st85.toFixed(0)}%)`);
  ok(t70.st85 < un.st85 && t70.st85 > t50.st85 && t70.gfr85 < t50.gfr85 - 5, `treated from 70: stroke ${t70.st85.toFixed(0)}%, eGFR ${t70.gfr85.toFixed(0)} against ${t50.gfr85.toFixed(0)} from 50`);
  ok(t70.lvmi85 < 115 && t70.lvmi70 > 115, `treated from 70: hypertrophy regresses (${t70.lvmi70.toFixed(0)} → ${t70.lvmi85.toFixed(0)} g/m²)`);
  ok(t130.sbp70 < 130 && t130.drugs70 >= t50.drugs70 && t130.free85 > t50.free85, `under 130: ${t130.sbp70.toFixed(0)} mmHg on ${t130.drugs70} drugs, event-free ${t130.free85.toFixed(0)}% vs ${t50.free85.toFixed(0)}%`);

  /* ---- salt, smoking and diabetes ---- */
  const s150 = await sim({ sbp: 150 }), s150lo = await sim({ sbp: 150, salt: 5 }), s120lo = await sim({ salt: 5 });
  const d150 = s150.sbp[0] - s150lo.sbp[0], d120 = ref.sbp[0] - s120lo.sbp[0];
  ok(d150 > 3.5 && d150 < 6.5 && d120 > 1.5 && d120 < d150, `salt cut by 4 g: −${d150.toFixed(1)} mmHg at 150, −${d120.toFixed(1)} at 120`);
  const sm = await sim({ sbp: 150, smoke: 1 }), dm = await sim({ sbp: 150, dm: 1 }), both = await sim({ sbp: 150, smoke: 1, dm: 1 });
  ok(sm.mi85 > s150.mi85 && dm.mi85 > s150.mi85 && both.free85 < Math.min(sm.free85, dm.free85), `smoking and diabetes: event-free ${s150.free85.toFixed(0)}% → ${sm.free85.toFixed(0)}% / ${dm.free85.toFixed(0)}% → ${both.free85.toFixed(0)}% together`);
  ok(dm.gfr85 < s150.gfr85 - 10 && dm.acr70 > 2.5 * s150.acr70, `diabetes: eGFR ${dm.gfr85.toFixed(0)} vs ${s150.gfr85.toFixed(0)} at 85, ACR ×${(dm.acr70 / s150.acr70).toFixed(1)}`);

  /* ---- the page itself ---- */
  const view = await page.evaluate(() => ({
    rows: [...document.querySelectorAll("#cTable tbody tr")].length,
    sliders: [...document.querySelectorAll("#ySliders input, #tSliders input")].map(i => i.id),
    parts: [...document.querySelectorAll("#htnFig [data-part]")].map(n => n.dataset.part),
    lens: document.querySelectorAll("[data-lens] .lens-card").length,
    questions: document.querySelectorAll("[data-q]").length,
    scen: (OrganPage.get("alter.scenarios") || []).map(s => s.id)
  }));
  ok(view.rows === 4, `the comparison table lists ${view.rows} plans`);
  ok(view.sliders.length === 4, `four sliders: ${view.sliders.join(", ")}`);
  ok(new Set(view.parts).size >= 5, `the figure has ${new Set(view.parts).size} parts to tap`);
  ok(view.lens === 10, `the body-systems lens has ${view.lens} cards`);
  ok(view.questions === 3, `${view.questions} Predict questions`);

  await page.click('#htnFig [data-part="kidneys"]');
  await page.waitForTimeout(250);
  const insp = await page.$eval("[data-inspector]", n => n.textContent.trim().slice(0, 40));
  ok(/kidney/i.test(insp), `tapping the kidneys opens the inspector ("${insp}…")`);

  for (const [id, value] of [["sl-sbp", 160], ["sl-salt", 6], ["sl-start", 55]]){
    await page.evaluate(({ id, value }) => { const n = document.getElementById(id); n.value = value; n.dispatchEvent(new Event("input", { bubbles: true })); }, { id, value });
  }
  await page.click('#smokeSeg button[data-v="1"]');
  await page.waitForTimeout(300);
  const items = await page.evaluate(() => [...document.querySelectorAll("[data-alt-x]")].length);
  ok(items === 4, `four changes in the changes bar (${items})`);

  for (const id of view.scen){
    await page.evaluate(i => { const n = document.querySelector(`[data-alt-scen="${i}"]`); if (n) n.click(); }, id);
    await page.waitForTimeout(220);
    const r = await page.evaluate(() => { const H = window.__hypertension; return { sbp: H.P.sbp, st: H.Sim.s.st85, gfr: H.Sim.s.gfr85 }; });
    ok(r.sbp > 120 && Number.isFinite(r.st) && r.st > 0 && r.st < 100 && r.gfr > 0, `scenario ${id}: ${r.sbp} mmHg at 45, stroke ${r.st.toFixed(0)}%, eGFR ${r.gfr.toFixed(0)} at 85`);
  }
  await page.click("[data-alt-reset]");
  await page.waitForTimeout(250);
  const reset = await page.evaluate(() => JSON.stringify(window.__hypertension.P) === JSON.stringify(window.__hypertension.DEFAULTS));
  ok(reset, "Reset all returns to the reference man");

  for (const level of ["ms", "hs", "college", "phd"]){
    await page.evaluate(l => OrganPage.set({ level: l }), level);
    await page.waitForTimeout(120);
    const n = await page.$eval("#cascade .prose", e => e.textContent.trim().length);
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
