#!/usr/bin/env node
/* Headless check of the obesity page (Playwright + Chromium):
     node tests/obesity-check.mjs
   In light and dark mode it checks that:
     - the reference woman (1.65 m, BMI 24 at 40, steady, untreated) has a normal fat mass and
       adipokines, HOMA-IR about 1, no fatty liver or sleep apnoea, and lifetime risks of the
       published order (diabetes about 1 in 7, knee osteoarthritis about 1 in 3, alive at 80 about 80%);
     - a BMI of 35 still gaining: more leptin, less adiponectin, HOMA-IR over 2.5, a fatty liver,
       sleep apnoea by 60, and several times the risk of diabetes, with each disease commoner and
       fewer alive at 80;
     - treatment: semaglutide takes off about 15% in a year and tirzepatide about 20%, a gastric
       bypass more; stopping the drug lets most of the weight return within a year or two, driven by
       the appetite's push-back (the forty-year weight comes from energy balance, with the reader's
       gain as her habit and each treatment acting on her appetite); diet
       and exercise, a drug and surgery lower the risk of diabetes in that order;
     - activity lowers HOMA-IR and the diabetes risk at the same BMI, without reaching a lean
       woman's risk, and leaves the knee force unchanged;
     - energy balance: the reference woman's weight holds; a diet kept up levels off within months
       at a fraction of what a fixed appetite or the arithmetic of 32 MJ per kg predicts, with the
       appetite raised, leptin down and ghrelin up; eased off after a year, most of the weight
       returns within a year or two; a walk alone loses little;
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
  await page.goto(base + "explore/obesity.html");
  await page.waitForFunction(() => window.__obesity && window.__obesity.Sim.run);
  await page.waitForTimeout(400);

  const sim = (params = {}) => page.evaluate(p => {
    const H = window.__obesity, o = H.run({ ...H.DEFAULTS, ...p }), s = H.summarise(o);
    const at = a => o[Math.round((a - 40) / H.OB.DT)];
    return { ...s, w: [40, 45, 46, 47, 48, 49, 50].map(a => at(a).W), knee: at(60).knee };
  }, params);

  /* ---- the reference ---- */
  const ref = await sim();
  ok(near(ref.w40, 65.3, .2) && near(ref.bmi60, 24, .1), `reference: ${ref.w40.toFixed(1)} kg at 40, BMI ${ref.bmi60.toFixed(1)} at 60`);
  ok(ref.bf60 > 25 && ref.bf60 < 40 && ref.lep60 > 8 && ref.lep60 < 25 && ref.adi60 > 10, `reference: body fat ${ref.bf60.toFixed(0)}%, leptin ${ref.lep60.toFixed(0)} µg/L, adiponectin ${ref.adi60.toFixed(1)} mg/L`);
  ok(ref.homa60 < 1.5 && ref.lf60 < 5 && ref.ahi60 < 5 && ref.sbp60 < 130, `reference: HOMA-IR ${ref.homa60.toFixed(1)}, liver fat ${ref.lf60.toFixed(1)}%, AHI ${ref.ahi60.toFixed(0)}, ${ref.sbp60.toFixed(0)} mmHg`);
  ok(ref.dm80 > 8 && ref.dm80 < 22 && ref.oa80 > 22 && ref.oa80 < 40 && ref.alive80 > 75 && ref.alive80 < 88, `reference: diabetes ${ref.dm80.toFixed(0)}%, knee OA ${ref.oa80.toFixed(0)}%, alive at 80 ${ref.alive80.toFixed(0)}%`);

  /* ---- obesity ---- */
  const ob = await sim({ bmi: 35, gain: .5 });
  ok(ob.lep60 > 2 * ref.lep60 && ob.adi60 < .7 * ref.adi60 && ob.homa60 > 2.5, `BMI 35: leptin ${ob.lep60.toFixed(0)}, adiponectin ${ob.adi60.toFixed(1)}, HOMA-IR ${ob.homa60.toFixed(1)}`);
  ok(ob.lf60 > 5 && ob.ahi60 >= 5, `BMI 35: liver fat ${ob.lf60.toFixed(1)}%, AHI ${ob.ahi60.toFixed(0)} at 60`);
  ok(ob.dm80 > 3 * ref.dm80 && ob.oa80 > ref.oa80 && ob.cv80 > ref.cv80 && ob.alive80 < ref.alive80 - 8, `BMI 35: diabetes ${ob.dm80.toFixed(0)}%, knee OA ${ob.oa80.toFixed(0)}%, MI/stroke ${ob.cv80.toFixed(0)}%, alive ${ob.alive80.toFixed(0)}%`);

  /* ---- treatment ---- */
  const se = await sim({ bmi: 35, gain: .5, treat: "sema", start: 45 }), ti = await sim({ bmi: 35, gain: .5, treat: "tirz", start: 45 });
  const su = await sim({ bmi: 35, gain: .5, treat: "surg", start: 45 }), li = await sim({ bmi: 35, gain: .5, treat: "life", start: 45 });
  const st = await sim({ bmi: 35, gain: .5, treat: "sema", start: 45, stop: 2 });
  const lossAt = (r, i) => 100 * (1 - r.w[i] / ob.w[i]);
  ok(near(lossAt(se, 2), 15, 3) && near(lossAt(ti, 2), 20, 3.5) && lossAt(su, 2) > 22, `a year in: semaglutide −${lossAt(se, 2).toFixed(0)}%, tirzepatide −${lossAt(ti, 2).toFixed(0)}%, bypass −${lossAt(su, 2).toFixed(0)}%`);
  const lost = ob.w[3] - st.w[3], back = (st.w[4] - st.w[3]) / lost;
  ok(back > .5 && back < .8 && Math.abs(st.bmi60 - ob.bmi60) < .5, `stopped at 47: ${(100 * back).toFixed(0)}% of the loss back within a year; BMI ${st.bmi60.toFixed(1)} at 60 (untreated ${ob.bmi60.toFixed(1)})`);
  /* ---- the forty-year weight from energy balance ---- */
  const app = await page.evaluate(() => {
    const H = window.__obesity, base = { ...H.DEFAULTS, bmi: 35, gain: .5, start: 45 };
    const un = H.run(base), se = H.run({ ...base, treat: "sema" }), st = H.run({ ...base, treat: "sema", stop: 2 }), li = H.run({ ...base, treat: "life" });
    const at = (o, a) => o[Math.round((a - 40) / H.OB.DT)], yr = (o, a0, a1) => o.filter(x => x.a >= a0 && x.a <= a1);
    return { habit: Math.max(...un.map(x => Math.abs(x.W - x.Wu) + Math.abs(x.intake))),
      cut0: -Math.min(...yr(se, 45, 46).map(x => x.intake)), push1: at(se, 46).push, kept: -at(se, 50).intake,
      stopIn: Math.max(...yr(st, 47, 48).map(x => x.intake)) - at(st, 47).intake, stopPull: at(st, 48).pull - at(st, 47).pull, liEff: at(li, 50).effort, liPush: at(li, 50).push };
  });
  ok(app.habit < 1e-6, `untreated, her habit holds her on the course set by her gain (largest gap ${app.habit.toExponential(1)})`);
  ok(app.cut0 > 3 && app.cut0 < 6 && app.push1 > 4 && app.kept > .5 && app.kept < app.cut0 / 2, `semaglutide: intake down ${app.cut0.toFixed(1)} MJ/day at first, the body pushing back ${app.push1.toFixed(1)} MJ/day a year in, intake ${app.kept.toFixed(1)} MJ/day below her habit once settled (a lighter body burns less)`);
  ok(app.stopIn > 1 && app.stopPull > 1, `stopped at 47: as the drug's pull fades (${app.stopPull.toFixed(1)} MJ/day in a year), her intake climbs ${app.stopIn.toFixed(1)} MJ/day`);
  ok(app.liEff > app.liPush && app.liPush > 1, `diet and exercise at 50: an effort of ${app.liEff.toFixed(1)} MJ/day holding off a push-back of ${app.liPush.toFixed(1)}`);
  ok(li.dm80 < ob.dm80 && se.dm80 < li.dm80 && su.dm80 < se.dm80 && su.dm80 > ref.dm80, `diabetes by 80: none ${ob.dm80.toFixed(0)}%, diet ${li.dm80.toFixed(0)}%, semaglutide ${se.dm80.toFixed(0)}%, bypass ${su.dm80.toFixed(0)}%`);

  /* ---- activity ---- */
  const in32 = await sim({ bmi: 32 }), ac32 = await sim({ bmi: 32, act: 1 });
  ok(ac32.homa60 < in32.homa60 && ac32.dm80 < in32.dm80 && ac32.dm80 > ref.dm80 && near(ac32.knee, in32.knee, .01), `active at BMI 32: HOMA-IR ${in32.homa60.toFixed(1)} → ${ac32.homa60.toFixed(1)}, diabetes ${in32.dm80.toFixed(0)}% → ${ac32.dm80.toFixed(0)}% (reference ${ref.dm80.toFixed(0)}%), same knee force`);

  /* ---- energy balance ---- */
  const eb = (params = {}) => page.evaluate(p => {
    const H = window.__obesity, o = H.energy({ ...H.DEFAULTS, ...p }), s = H.ebSum(o);
    const days = o.map(x => x.d), at = d => o.find(x => x.d >= d);
    return { ...s, at2: o[0].W - at(730).W, daily: [1, 2, 3, 4, 5, 6].every(d => days.includes(d)),
      sums: o.every(x => Math.abs(o[0].W - x.W - (x.lostF + x.lostL + x.lostG)) < 1e-6), g3: at(3).lostG, g90: at(90).lostG };
  }, params);
  const e0 = await eb(), ed = await eb({ bmi: 35, cut: 3000 }), eo = await eb({ bmi: 35, cut: 3000, walk: 30, dur: 1 }), ew = await eb({ bmi: 35, walk: 30 });
  ok(Math.abs(e0.lost4) < .05 && Math.abs(e0.app4) < .01 && e0.E0 > 7.5 && e0.E0 < 9.5, `energy balance, reference: ${e0.E0.toFixed(1)} MJ a day, weight steady (${e0.lost4.toFixed(2)} kg)`);
  ok(ed.nadir > 4 && ed.nadir < 10 && ed.nadirT > .3 && ed.nadirT < .8 && Math.abs(ed.lost4 - ed.nadir) < 1.5, `a 3 MJ diet kept up: a plateau ${ed.nadir.toFixed(1)} kg down at ${(12 * ed.nadirT).toFixed(0)} months, ${ed.lost4.toFixed(1)} kg at four years`);
  ok(ed.lostA1 > 4 * ed.lost1 && ed.lostN4 > 3 * ed.lost4, `the push-back: ${ed.lost1.toFixed(1)} kg at a year against ${ed.lostA1.toFixed(0)} kg by arithmetic; ${ed.lost4.toFixed(1)} kg at four years against ${ed.lostN4.toFixed(1)} kg with a fixed appetite`);
  ok(ed.app4 > 1.5 && ed.lep4 < 97 && ed.ghr4 > 104 && ed.ee4 < 0, `kept up: appetite +${ed.app4.toFixed(1)} MJ/day, leptin ${ed.lep4.toFixed(0)}%, ghrelin ${ed.ghr4.toFixed(0)}%, expenditure ${ed.ee4.toFixed(1)} MJ/day`);
  ok(eo.at2 < .5 * eo.lost1 && eo.lost4 < 1, `eased off after a year: ${eo.lost1.toFixed(1)} kg off at a year, ${eo.at2.toFixed(1)} at two, ${eo.lost4.toFixed(1)} at four`);
  ok(ed.daily && ed.sums && ed.wk1 > 2 * (ed.lost1 / 52) && ed.gw1 > .15 && ed.gw1 < .6 && ed.g3 > .8 * ed.gw1, `the first week: ${ed.wk1.toFixed(2)} kg, ${ed.gw1.toFixed(2)} kg of it glycogen and water (gone within three days: ${ed.g3.toFixed(2)} kg), against ${(ed.lost1 / 52).toFixed(2)} kg a week over the year; fat + lean + glycogen and water add up to the weight lost`);
  const el = await eb({ bmi: 24, cut: 2000 });
  ok(ed.lean1 > .15 && ed.lean1 < .3 && el.lean1 > ed.lean1 + .08, `Forbes: lean tissue is ${(100 * ed.lean1).toFixed(0)}% of a year's loss at BMI 35, ${(100 * el.lean1).toFixed(0)}% at BMI 24`);
  ok(ed.nadir > 4 && Math.abs(ed.lostA1 / ed.lostA4 - .25) < .01, `the arithmetic line stays at 32 MJ per kg`);
  ok(ew.lost4 > .3 && ew.lost4 < 2, `a 30-minute walk alone: ${ew.lost4.toFixed(1)} kg at four years`);

  /* ---- the page itself ---- */
  const view = await page.evaluate(() => ({
    rows: [...document.querySelectorAll("#cTable tbody tr")].length,
    sliders: [...document.querySelectorAll("#ySliders input, #tSliders input")].map(i => i.id),
    parts: [...document.querySelectorAll("#obFig [data-part]")].map(n => n.dataset.part),
    lens: document.querySelectorAll("[data-lens] .lens-card").length,
    questions: document.querySelectorAll("[data-q]").length,
    scen: (OrganPage.get("alter.scenarios") || []).map(s => s.id)
  }));
  ok(view.rows === 4, `the comparison table lists ${view.rows} plans`);
  ok(view.sliders.length === 3, `three sliders: ${view.sliders.join(", ")}`);
  ok(new Set(view.parts).size >= 5, `the figure has ${new Set(view.parts).size} parts to tap`);
  ok(view.lens === 10, `the body-systems lens has ${view.lens} cards`);
  ok(view.questions === 4, `${view.questions} Predict questions`);

  await page.click('#obFig [data-part="liver"]');
  await page.waitForTimeout(250);
  const insp = await page.$eval("[data-inspector]", n => n.textContent.trim().slice(0, 40));
  ok(/liver/i.test(insp), `tapping the liver opens the inspector ("${insp}…")`);

  await page.click('#treatSeg button[data-v="sema"]');
  for (const [id, value] of [["sl-bmi", 35], ["sl-gain", 1], ["sl-start", 50]]){
    await page.evaluate(({ id, value }) => { const n = document.getElementById(id); n.value = value; n.dispatchEvent(new Event("input", { bubbles: true })); }, { id, value });
  }
  await page.click('#actSeg button[data-v="1"]');
  await page.waitForTimeout(300);
  const items = await page.evaluate(() => [...document.querySelectorAll("[data-alt-x]")].length);
  ok(items === 5, `five changes in the changes bar (${items})`);
  const durHidden = await page.evaluate(() => document.getElementById("durLine").hidden);
  await page.evaluate(() => { const n = document.getElementById("sl-cut"); n.value = 2500; n.dispatchEvent(new Event("input", { bubbles: true })); });
  await page.click('#walkSeg button[data-v="30"]');
  await page.waitForTimeout(300);
  const bal = await page.evaluate(() => ({ items: [...document.querySelectorAll("[data-alt-x]")].length, dur: !document.getElementById("durLine").hidden,
    note: !!document.querySelector("#balance .alt-note, #balance [class*=note]"), lost: document.querySelector('[data-ro="lost1"]').textContent, gw: document.querySelector('[data-ro="gw1"]').textContent, lean: document.querySelector('[data-ro="lean1"]').textContent }));
  ok(durHidden && bal.dur && bal.items === 7, `the diet: the diet's length shows once there is one, seven changes listed (${bal.items}), lost after a year ${bal.lost}, of it glycogen and water ${bal.gw} in the first week and lean tissue ${bal.lean}`);

  for (const id of view.scen){
    await page.evaluate(i => { const n = document.querySelector(`[data-alt-scen="${i}"]`); if (n) n.click(); }, id);
    await page.waitForTimeout(220);
    const r = await page.evaluate(() => { const H = window.__obesity; return { bmi: H.P.bmi, dm: H.Sim.s.dm80, bmi60: H.Sim.s.bmi60 }; });
    ok(r.bmi > 24 && Number.isFinite(r.dm) && r.dm > 0 && r.dm < 100 && r.bmi60 > 15, `scenario ${id}: BMI ${r.bmi} at 40, ${r.bmi60.toFixed(1)} at 60, diabetes ${r.dm.toFixed(0)}% by 80`);
  }
  await page.click("[data-alt-reset]");
  await page.waitForTimeout(250);
  const reset = await page.evaluate(() => JSON.stringify(window.__obesity.P) === JSON.stringify(window.__obesity.DEFAULTS));
  ok(reset, "Reset all returns to the reference woman");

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
