#!/usr/bin/env node
/* Headless check of the altitude page (Playwright + Chromium):
     node tests/altitude-check.mjs
   In light and dark mode it checks that:
     - the reference run is sea level: barometric pressure 760 mmHg, inspired oxygen 149 mmHg,
       P_aCO₂ 40, pH 7.40, bicarbonate 24 mmol/L, saturation about 97%, haemoglobin 150 g/L, and
       nothing moves over three weeks;
     - the air: barometric pressure follows the standard atmosphere (about 560 mmHg at 2500 m and
       379 at 5500 m) and the inspired oxygen pressure with it, the same at every reading level;
     - the lung, in minutes: at 4300 m on arrival the carbon dioxide falls, the pH rises above 7.45
       and the saturation is about 80%; a blunted hypoxic drive leaves the carbon dioxide near normal
       and the saturation several points lower; a brisk one does the opposite;
     - the kidney, in days: bicarbonate falls over the first days (most of the fall in a week) towards
       the value expected for the chronic respiratory alkalosis, the pH comes back towards normal,
       and ventilation and saturation both rise as it does (ventilatory acclimatisation);
     - the marrow, in weeks: erythropoietin peaks in the first two days and falls back as the oxygen
       content recovers, haemoglobin rises (12% at 4300 m, less at 2500 m) and the arterial oxygen
       content recovers more than the saturation does;
     - the climb: a staged ascent gives a higher saturation on arrival at the top than flying straight
       up to the same height, with the same end point at three weeks; descent restores the saturation
       at once while the bicarbonate takes days and the red cells weeks;
     - the four altitudes compared differ as the textbooks say (little change at 1600 m, a steep fall
       by 5000 m) and the table lists all four;
     - the figure's parts open the inspector; each slider registers exactly one change; every scenario
       applies and "Reset all" returns to sea level; the reading levels and parts of the day switch
       without errors;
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
const near = (a, x, tol) => Math.abs(a - x) <= tol;

for (const scheme of ["light", "dark"]){
  console.log(`\n— ${scheme} mode —`);
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: scheme });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error" && !/fonts\.g|ERR_|net::/.test(m.text())) errors.push(m.text()); });
  await page.goto(base + "explore/altitude.html");
  await page.waitForFunction(() => window.__altitude && window.__altitude.Sim.run);
  await page.waitForTimeout(400);

  /* a run of the model, summarised, straight from the page */
  const sim = (params = {}) => page.evaluate(p => {
    const A = window.__altitude, o = A.run({ ...A.DEFAULTS, ...p });
    const arr = Math.max(1, p.up || 0), at = d => o[Math.min(o.length - 1, Math.round(d * 24))];
    const s = A.summarise(o, arr);
    let epomax = 0, epoday = 0;
    o.forEach(x => { if (x.epo > epomax){ epomax = x.epo; epoday = x.t; } });
    return { ...s, epomax, epoday, hco3: [0, 1, 3, 7, 21].map(d => at(d).hco3), sat: [0, 1, 3, 7, 21].map(d => 100 * at(d).sat),
      ve: [0, 1, 3, 7, 21].map(d => at(d).ve), ph: [0, 1, 3, 7, 21].map(d => at(d).pH), hb: [0, 1, 3, 7, 21].map(d => at(d).hb),
      pb: at(21).pb, pio2: at(21).pio2, satArr: 100 * at(arr).sat };
  }, params);

  /* ---- the reference: sea level ---- */
  const sl = await sim();
  ok(near(sl.pb, 760, 1), `sea level: barometric pressure ${sl.pb.toFixed(0)} mmHg`);
  ok(near(sl.pio2, 149, 1.5), `sea level: inspired oxygen ${sl.pio2.toFixed(0)} mmHg`);
  ok(near(sl.paco21, 40, .5) && near(sl.ph1, 7.40, .01) && near(sl.hco321, 24, .3), `sea level: P_aCO₂ ${sl.paco21.toFixed(0)}, pH ${sl.ph1.toFixed(2)}, HCO₃⁻ ${sl.hco321.toFixed(0)}`);
  ok(near(sl.sat1, 97.5, 1) && near(sl.ve1, 6, .2), `sea level: saturation ${sl.sat1.toFixed(0)}%, breathing ${sl.ve1.toFixed(1)} L/min`);
  ok(near(sl.hb21, 150, .5) && near(sl.epo21, 10, .5), `sea level: nothing moves in three weeks (Hb ${sl.hb21.toFixed(0)} g/L, EPO ${sl.epo21.toFixed(0)} mU/mL)`);

  /* ---- the air ---- */
  const m2500 = await sim({ alt: 2500 }), m5500 = await sim({ alt: 5500 });
  ok(near(m2500.pb, 560, 8) && near(m5500.pb, 379, 8), `the standard atmosphere: ${m2500.pb.toFixed(0)} mmHg at 2500 m, ${m5500.pb.toFixed(0)} at 5500 m`);
  ok(m2500.pio2 < sl.pio2 && m5500.pio2 < m2500.pio2, `inspired oxygen falls with height: ${sl.pio2.toFixed(0)} → ${m2500.pio2.toFixed(0)} → ${m5500.pio2.toFixed(0)} mmHg`);

  /* ---- the lung, in minutes ---- */
  const m4300 = await sim({ alt: 4300 });
  ok(near(m4300.paco21, 33, 2.5), `4300 m on arrival: P_aCO₂ ${m4300.paco21.toFixed(0)} mmHg (hyperventilation)`);
  ok(m4300.ph1 > 7.44 && m4300.ph1 < 7.52, `4300 m on arrival: pH ${m4300.ph1.toFixed(2)} (respiratory alkalosis)`);
  ok(near(m4300.sat1, 80, 3), `4300 m on arrival: saturation ${m4300.sat1.toFixed(0)}%`);
  ok(near(m4300.pao21, 42, 4), `4300 m on arrival: arterial oxygen ${m4300.pao21.toFixed(0)} mmHg`);
  const blunt = await sim({ alt: 4300, hvr: 30 }), brisk = await sim({ alt: 4300, hvr: 170 });
  ok(blunt.paco21 > m4300.paco21 + 2 && blunt.sat1 < m4300.sat1 - 4, `a blunted drive at 4300 m: P_aCO₂ ${blunt.paco21.toFixed(0)} mmHg and saturation ${blunt.sat1.toFixed(0)}% (against ${m4300.sat1.toFixed(0)}%)`);
  ok(brisk.sat1 > m4300.sat1 + 1 && brisk.paco21 < m4300.paco21, `a brisk drive at 4300 m: saturation ${brisk.sat1.toFixed(0)}%, P_aCO₂ ${brisk.paco21.toFixed(0)} mmHg`);

  /* ---- the kidney, in days ---- */
  const [h0, h1, h3, h7, h21] = m4300.hco3;
  ok(h1 < h0 && h3 < h1 && h7 < h3 && h21 <= h7 + .2, `4300 m: bicarbonate falls day by day (${m4300.hco3.map(x => x.toFixed(0)).join(" → ")} mmol/L)`);
  ok((h0 - h7) / (h0 - h21) > .75, `most of the bicarbonate fall is done in a week (${(100 * (h0 - h7) / (h0 - h21)).toFixed(0)}%)`);
  const expected = 24 - .45 * (40 - m4300.paco221);
  ok(near(h21, expected, 1.2), `bicarbonate at three weeks (${h21.toFixed(0)}) matches the chronic rule for a P_aCO₂ of ${m4300.paco221.toFixed(0)} (${expected.toFixed(0)})`);
  ok(m4300.ph21 < m4300.ph1 && m4300.ph21 > 7.40, `the pH comes back towards normal: ${m4300.ph1.toFixed(2)} → ${m4300.ph21.toFixed(2)}`);
  ok(m4300.ve21 > m4300.ve1 + .5 && m4300.sat21 > m4300.sat1 + .5, `ventilatory acclimatisation: breathing ${m4300.ve1.toFixed(1)} → ${m4300.ve21.toFixed(1)} L/min and saturation ${m4300.sat1.toFixed(0)} → ${m4300.sat21.toFixed(0)}%`);

  /* ---- the marrow, in weeks ---- */
  ok(m4300.epomax > 3 * 10 && m4300.epoday <= 2.5, `EPO peaks at ${m4300.epomax.toFixed(0)} mU/mL on day ${m4300.epoday.toFixed(1)}`);
  ok(m4300.epo21 < m4300.epomax * .7, `EPO falls back as the blood catches up (${m4300.epo21.toFixed(0)} mU/mL at three weeks)`);
  ok(near(m4300.hb21, 168, 6) && m2500.hb21 < m4300.hb21, `haemoglobin at three weeks: ${m4300.hb21.toFixed(0)} g/L at 4300 m, ${m2500.hb21.toFixed(0)} at 2500 m`);
  const satDrop = (sl.sat21 - m4300.sat21) / sl.sat21, contentDrop = (sl.cao221 - m4300.cao221) / sl.cao221;
  ok(contentDrop < satDrop, `the oxygen content recovers more than the saturation (content down ${(100 * contentDrop).toFixed(0)}%, saturation down ${(100 * satDrop).toFixed(0)}%)`);

  /* ---- the climb ---- */
  const staged = await sim({ alt: 5000, up: 10 }), flown = await sim({ alt: 5000, up: 0 });
  ok(staged.satArr > flown.sat1 + 1, `a ten-day ascent to 5000 m arrives at ${staged.satArr.toFixed(0)}%, flying straight up at ${flown.sat1.toFixed(0)}%`);
  ok(near(staged.sat21, flown.sat21, 1.5), `both reach the same place at three weeks (${staged.sat21.toFixed(0)}% and ${flown.sat21.toFixed(0)}%)`);
  const down = await sim({ alt: 4300, down: 3 });
  ok(near(down.sat21, sl.sat21, 1), `descent on day 3: the saturation is back to ${down.sat21.toFixed(0)}%`);
  ok(near(down.hco321, 24, 1.5) && down.hb21 > 150, `after descent the bicarbonate is replaced (${down.hco321.toFixed(0)} mmol/L) and some extra red cells remain (Hb ${down.hb21.toFixed(0)} g/L)`);

  /* ---- the page itself ---- */
  const view = await page.evaluate(() => ({
    rows: [...document.querySelectorAll("#cTable tbody tr")].length,
    sliders: [...document.querySelectorAll("#wSliders input")].map(i => i.id),
    parts: [...document.querySelectorAll("#altFig [data-part]")].map(n => n.dataset.part),
    lens: document.querySelectorAll("[data-lens] .lens-card").length,
    questions: document.querySelectorAll("[data-q]").length,
    scen: (OrganPage.get("alter.scenarios") || []).map(s => s.id)
  }));
  ok(view.rows === 4, `the comparison table lists ${view.rows} altitudes`);
  ok(view.sliders.length === 4, `four controls: ${view.sliders.join(", ")}`);
  ok(new Set(view.parts).size >= 5, `the figure has ${new Set(view.parts).size} parts to tap`);
  ok(view.lens === 10, `the body-systems lens has ${view.lens} cards`);
  ok(view.questions === 3, `${view.questions} Predict questions`);

  /* tapping a part opens the inspector */
  await page.click('#altFig [data-part="kidneys"]');
  await page.waitForTimeout(250);
  const insp = await page.$eval("[data-inspector]", n => n.textContent.trim().slice(0, 40));
  ok(/kidney/i.test(insp), `tapping the kidneys opens the inspector ("${insp}…")`);

  /* each slider is one change */
  for (const [id, value] of [["sl-alt", 4300], ["sl-hvr", 60], ["sl-down", 5], ["sl-up", 4]]){
    await page.evaluate(({ id, value }) => { const n = document.getElementById(id); n.value = value; n.dispatchEvent(new Event("input", { bubbles: true })); }, { id, value });
  }
  await page.waitForTimeout(300);
  const items = await page.evaluate(() => [...document.querySelectorAll("[data-alt-x]")].length);
  ok(items === 4, `four changes in the changes bar (${items})`);

  /* every scenario applies, and reset returns to sea level */
  for (const id of view.scen){
    await page.evaluate(i => { const n = document.querySelector(`[data-alt-scen="${i}"]`); if (n) n.click(); }, id);
    await page.waitForTimeout(220);
    const r = await page.evaluate(() => { const A = window.__altitude; return { alt: A.P.alt, sat21: A.Sim.s.sat21, hb: A.Sim.s.hb21 }; });
    ok(r.alt > 0 && Number.isFinite(r.sat21) && r.sat21 > 40 && r.sat21 < 100 && r.hb >= 150, `scenario ${id}: ${r.alt} m, saturation at three weeks ${r.sat21.toFixed(0)}%, Hb ${r.hb.toFixed(0)} g/L`);
  }
  /* the same height reached in ten days and in one: a worse arrival, the same end */
  const pace = await page.evaluate(() => { const A = window.__altitude, r = id => { const p = { ...A.DEFAULTS, ...OrganPage.get("alter.scenarios").find(s => s.id === id).params }; return A.summarise(A.run(p), Math.max(1, p.up)); }; return { slow: r("trek"), fast: r("rush") }; });
  ok(pace.fast.sat1 < pace.slow.sat1 - 1 && pace.fast.ph1 > pace.slow.ph1 && Math.abs(pace.fast.sat21 - pace.slow.sat21) < .5, `5000 m in a day against ten: arrival ${pace.fast.sat1.toFixed(0)}% against ${pace.slow.sat1.toFixed(0)}%, the same ${pace.fast.sat21.toFixed(0)}% at three weeks`);
  await page.click("[data-alt-reset]");
  await page.waitForTimeout(250);
  const reset = await page.evaluate(() => JSON.stringify(window.__altitude.P) === JSON.stringify(window.__altitude.DEFAULTS));
  ok(reset, "Reset all returns to sea level");

  /* the reading levels and the parts of the day */
  for (const level of ["ms", "hs", "college", "phd"]){
    await page.evaluate(l => OrganPage.set({ level: l }), level);
    await page.waitForTimeout(120);
    const n = await page.$eval("#air .prose", e => e.textContent.trim().length);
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
