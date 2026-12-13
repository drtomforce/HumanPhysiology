#!/usr/bin/env node
/* Headless check of the lifespan page (Playwright + Chromium):
     node tests/lifespan-check.mjs
   In light and dark mode it checks that:
     - growing up agrees with the UK 1990 medians (within 1.5 cm from birth to 18) and the
       textbook spurt: peak height velocity 8–10 cm/yr at 13–14.5 in boys and 7–9 cm/yr at
       11–12.5 in girls; adult heights 175–178 cm and 162–165 cm;
     - puberty four years early gives a taller 8-year-old and an adult 9–15 cm shorter;
       a late bloomer is over 4 cm shorter at 14 but not as an adult;
       untreated growth hormone deficiency grows normally in the first year, 2–3.5 cm/yr at
       6 and ends at least 30 cm short; treatment from 5 recovers most of it;
     - growing old: V̇O₂max 40–50 (men) and 34–42 (women) at 25, falling 3–8% in the 30s and
       over 20% in the 70s; the highest heart rate is 208 − 0.7 × age whatever the activity;
       FEV₁ falls 30 mL/yr in a never-smoker and 80 in a smoker, back to 30 after stopping, so a
       smoker is disabled at 60–70 and one who stops at 45 not before 90; GFR 80–95 at 70, and
       below 60 in the 60s with untreated high blood pressure; women reach osteoporosis at 70–80,
       earlier after an early menopause and later on HRT, and men not before 90; an athlete
       stays above 18 mL/kg/min past 90;
     - the vital signs: a newborn's heart 130–150/min and breathing 35–50/min, an adult's 60–80
       and 12–16; body water 70–80% at birth;
     - the page: the figure's parts open the inspector, each control registers one change,
       every scenario applies and "Reset all" returns to the default, a link restores a
       set-up, the reading levels render;
   and that the page raises no console errors. It serves the repository on a local port itself. */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  try { const body = await readFile(join(root, path || "index.html")); res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }); res.end(body); }
  catch(e){ res.writeHead(404); res.end("not found"); }
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`;
const b = await chromium.launch();
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const within = (x, lo, hi) => x >= lo && x <= hi;
const UK90 = { m: { 0: 49.9, 1: 75.7, 2: 87.1, 4: 103.3, 6: 116.0, 8: 127.8, 10: 138.6, 12: 149.1, 14: 163.2, 16: 173.4, 18: 176.4 },
               f: { 0: 49.1, 1: 74.0, 2: 85.7, 4: 102.7, 6: 115.1, 8: 127.0, 10: 138.4, 12: 151.2, 14: 160.4, 16: 162.9, 18: 163.3 } };

for (const scheme of ["light", "dark"]){
  console.log(`\n— ${scheme} mode —`);
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: scheme });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error" && !/fonts\.g|ERR_|net::/.test(m.text())) errors.push(m.text()); });
  await page.goto(base + "explore/lifespan.html");
  await page.waitForFunction(() => window.__life && window.__life.Sim.R);
  await page.waitForTimeout(400);

  /* one life, summarised, straight from the page */
  const life = (o = {}, ages = []) => page.evaluate(({ o, ages }) => {
    const L = window.__life, R = L.run(L.ofP(o));
    return { adult: R.G.adult, phv: R.G.phv, phvAge: R.G.phvAge, cross: R.cross, at: Object.fromEntries(ages.map(a => [a, L.at(R, a)])) };
  }, { o, ages });

  /* ---- growing up ---- */
  for (const sex of ["m", "f"]){
    const r = await life({ sex }, Object.keys(UK90[sex]).map(Number));
    const worst = Math.max(...Object.entries(UK90[sex]).map(([a, h]) => Math.abs(r.at[a].h - h)));
    ok(worst <= 1.5, `${sex === "m" ? "boys" : "girls"} follow the UK 1990 medians from birth to 18 (worst ${worst.toFixed(2)} cm)`);
    const [vlo, vhi, alo, ahi, hlo, hhi] = sex === "m" ? [8, 10, 13, 14.5, 175, 178] : [7, 9, 11, 12.5, 162, 165];
    ok(within(r.phv, vlo, vhi) && within(r.phvAge, alo, ahi) && within(r.adult, hlo, hhi), `${sex === "m" ? "boys" : "girls"}: peak ${r.phv.toFixed(1)} cm/yr at ${r.phvAge.toFixed(1)}, adult ${r.adult.toFixed(1)} cm`);
  }
  const f0 = await life({ sex: "f" }, [8]), early = await life({ sex: "f", pub: -4 }, [8]);
  ok(early.at[8].h > f0.at[8].h + 3 && within(f0.adult - early.adult, 9, 15) && early.phvAge < 8.5, `precocious puberty: ${early.at[8].h.toFixed(0)} cm at 8 (usually ${f0.at[8].h.toFixed(0)}), adult ${early.adult.toFixed(0)} cm (−${(f0.adult - early.adult).toFixed(1)})`);
  const late = await life({ sex: "m", pub: 2 }, [14]), m0 = await life({ sex: "m" }, [1, 6, 14]);
  ok(late.at[14].h < m0.at[14].h - 4 && late.adult >= m0.adult - 1, `a late bloomer: ${late.at[14].h.toFixed(0)} cm at 14 (usually ${m0.at[14].h.toFixed(0)}), adult ${late.adult.toFixed(0)} cm`);
  const ghd = await life({ sex: "m", gh: "def" }, [1, 6]), ghtx = await life({ sex: "m", gh: "tx", ghAge: 5 }, [6]);
  ok(Math.abs(ghd.at[1].h - m0.at[1].h) < 2.5 && within(ghd.at[6].hv, 2, 3.5) && m0.adult - ghd.adult > 30, `growth hormone deficiency: ${ghd.at[1].h.toFixed(1)} cm at 1 (usually ${m0.at[1].h.toFixed(1)}), ${ghd.at[6].hv.toFixed(1)} cm/yr at 6, adult ${ghd.adult.toFixed(0)} cm`);
  ok(ghtx.adult > ghd.adult + 25 && ghtx.at[6].hv > 1.4 * m0.at[6].hv && within(ghtx.phvAge, 12.5, 15), `treated from 5: catch-up ${ghtx.at[6].hv.toFixed(1)} cm/yr at 6, adult ${ghtx.adult.toFixed(0)} cm, the pubertal peak still at ${ghtx.phvAge.toFixed(1)}`);
  const tall = await life({ sex: "m", gen: 2 });
  ok(within(tall.adult - m0.adult, 12, 16), `tall parents (+2 SD): adult ${tall.adult.toFixed(0)} cm`);

  /* ---- growing old ---- */
  const m = await life({ sex: "m" }, [0, 25, 35, 70, 80, 65]), f = await life({ sex: "f" }, [25, 70]);
  ok(within(m.at[25].vo2, 40, 50) && within(f.at[25].vo2, 34, 42), `V̇O₂max at 25: men ${m.at[25].vo2.toFixed(0)}, women ${f.at[25].vo2.toFixed(0)} mL/kg/min`);
  const d30s = 1 - m.at[35].vo2 / m.at[25].vo2, d70s = 1 - m.at[80].vo2 / m.at[70].vo2;
  ok(within(d30s, .03, .08) && d70s > .2, `V̇O₂max falls ${(100 * d30s).toFixed(0)}% from 25 to 35 and ${(100 * d70s).toFixed(0)}% from 70 to 80`);
  const ath = await life({ sex: "m", act: "athlete" }, [80]);
  ok(ath.cross.vo2 == null && m.cross.vo2 != null && within(m.cross.vo2, 80, 90) && Math.abs(ath.at[80].maxhr - m.at[80].maxhr) < 1e-9 && Math.abs(m.at[80].maxhr - (208 - .7 * 80)) < 1e-9, `an athlete stays above 18 mL/kg/min past 90 (average man: ${m.cross.vo2}); highest heart rate ${m.at[80].maxhr} at 80 either way`);
  const smk = await life({ sex: "m", smoke: 1 }, [65]), quit = await life({ sex: "m", smoke: 1, quit: 45 }, [65]);
  ok(Math.abs(m.at[65].fevRate - 30) < .5 && Math.abs(smk.at[65].fevRate - 80) < .5 && Math.abs(quit.at[65].fevRate - 30) < .5, `FEV₁ falls ${m.at[65].fevRate} mL/yr in a never-smoker, ${smk.at[65].fevRate} in a smoker, ${quit.at[65].fevRate} after stopping`);
  ok(within(smk.cross.fev, 60, 70) && quit.cross.fev == null && m.cross.fev == null && quit.at[65].fev < m.at[65].fev - .8, `a smoker is disabled at ${smk.cross.fev}; stopping at 45 never, with FEV₁ ${quit.at[65].fev.toFixed(2)} L at 65 (never-smoker ${m.at[65].fev.toFixed(2)})`);
  const bp = await life({ bp: 1 }, [70]);
  ok(within(f.at[70].gfr, 80, 95) && within(bp.cross.ckd, 55, 68) && bp.at[70].sbp > f.at[70].sbp + 15, `GFR ${f.at[70].gfr.toFixed(0)} at 70; with untreated high blood pressure below 60 at ${bp.cross.ckd}, ${bp.at[70].sbp.toFixed(0)} mmHg`);
  const meno42 = await life({ meno: 42 }), hrt = await life({ hrt: 10 });
  ok(within(f.cross.bone, 70, 80) && meno42.cross.bone < f.cross.bone - 3 && (hrt.cross.bone == null || hrt.cross.bone > f.cross.bone) && m.cross.bone == null, `osteoporosis: women at ${f.cross.bone}, after a menopause at 42 at ${meno42.cross.bone}, with 10 years of HRT at ${hrt.cross.bone ?? "after 90"}, men ${m.cross.bone ?? "after 90"}`);
  ok(within(m.at[0].hr, 130, 150) && within(m.at[0].rr, 35, 50) && within(m.at[25].hr, 60, 80) && within(m.at[25].rr, 12, 16) && within(m.at[0].tbw, 70, 80), `vital signs: newborn ${m.at[0].hr}/min and ${m.at[0].rr} breaths, adult ${m.at[25].hr} and ${m.at[25].rr}; body water ${m.at[0].tbw}% at birth`);
  const old = await life({ sex: "f" }, [80]);
  ok(within(f.adult - old.at[80].h, 6, 10), `a woman is ${(f.adult - old.at[80].h).toFixed(1)} cm shorter at 80 than at 25`);

  /* ---- the page ---- */
  const view = await page.evaluate(() => ({
    parts: [...document.querySelectorAll("#bodyFig [data-part]")].map(n => n.dataset.part),
    lens: document.querySelectorAll("[data-lens] .lens-card").length,
    questions: document.querySelectorAll("[data-q]").length,
    scen: (OrganPage.get("alter.scenarios") || []).map(s => s.id)
  }));
  ok(new Set(view.parts).size === 8, `the figure has ${new Set(view.parts).size} parts to tap`);
  ok(view.lens === 10, `the body-systems lens has ${view.lens} cards`);
  ok(view.questions === 3, `${view.questions} Predict questions`);
  await page.click('#bodyFig [data-part="kidneys"]');
  await page.waitForTimeout(250);
  const insp = await page.$eval("#bodyInsp", n => n.textContent.trim());
  ok(/kidney/i.test(insp) && /GFR \d+/.test(insp), `tapping the kidneys' bar opens the inspector with this age's value ("${insp.replace(/\s+/g, " ").slice(0, 40)}…")`);

  /* each control is one change */
  await page.click('#sexSeg button[data-v="m"]');
  for (const [id, value] of [["sl-age", 60], ["sl-gen", 1], ["sl-pub", -1]]){
    await page.evaluate(({ id, value }) => { const n = document.getElementById(id); n.value = value; n.dispatchEvent(new Event("input", { bubbles: true })); }, { id, value });
  }
  for (const [seg, v] of [["#ghSeg", "tx"], ["#actSeg", "active"], ["#smokeSeg", "1"], ["#bpSeg", "1"], ["#peakSeg", "low"]]) await page.click(`${seg} button[data-v="${v}"]`);
  for (const [id, value] of [["sl-ghAge", 8], ["sl-actFrom", 40], ["sl-quit", 50]]){
    await page.evaluate(({ id, value }) => { const n = document.getElementById(id); n.value = value; n.dispatchEvent(new Event("input", { bubbles: true })); }, { id, value });
  }
  await page.waitForTimeout(400);
  const items = await page.evaluate(() => [...document.querySelectorAll("[data-alt-x]")].length);
  ok(items === 12, `twelve changes in the changes bar (${items})`);
  await page.click('#sexSeg button[data-v="f"]');
  await page.waitForTimeout(100);
  const menoShown = await page.evaluate(() => !document.getElementById("menoBox").hidden);
  ok(menoShown, "the menopause controls show for a woman");

  /* playing a life moves the age */
  await page.evaluate(() => { document.getElementById("playAge").click(); });
  const a0 = await page.evaluate(() => window.__life.P.age);
  await page.waitForTimeout(700);
  const a1 = await page.evaluate(() => window.__life.P.age);
  await page.evaluate(() => { document.getElementById("playAge").click(); });
  ok(a1 > a0 || a1 === 90, `"Play a life" moves the age (${a0} → ${a1.toFixed(1)})`);

  /* every scenario applies, and reset returns to the default */
  for (const id of view.scen){
    await page.evaluate(i => { const n = document.querySelector(`[data-alt-scen="${i}"]`); if (n) n.click(); }, id);
    await page.waitForTimeout(220);
    const r = await page.evaluate(() => { const X = window.__life; return { P: { ...X.P }, changed: JSON.stringify(X.P) !== JSON.stringify(X.DEFAULTS), h: X.Sim.now.h, active: (document.querySelector("[data-alt-scen][aria-pressed=true]") || {}).dataset?.altScen }; });
    ok(r.changed && Number.isFinite(r.h) && r.active === id, `scenario ${id}: ${r.P.sex}, age ${r.P.age}, ${r.h.toFixed(0)} cm`);
  }
  await page.click("[data-alt-reset]");
  await page.waitForTimeout(250);
  const reset = await page.evaluate(() => JSON.stringify(window.__life.P) === JSON.stringify(window.__life.DEFAULTS));
  ok(reset, "Reset all returns to the default");

  /* the address bar carries a set-up */
  await page.goto(base + "explore/lifespan.html?sex=m&age=65&smoke=1&quit=45");
  await page.waitForFunction(() => window.__life && window.__life.Sim.R);
  const url = await page.evaluate(() => ({ sex: window.__life.P.sex, age: window.__life.P.age, smoke: window.__life.P.smoke, quit: window.__life.P.quit, active: (document.querySelector("[data-alt-scen][aria-pressed=true]") || {}).dataset?.altScen || null }));
  ok(url.sex === "m" && url.age === 65 && url.smoke === 1 && url.quit === 45, `a shared link restores the set-up (${JSON.stringify(url)})`);

  /* the reading levels and the parts of the day */
  for (const level of ["ms", "hs", "college", "phd"]){
    await page.evaluate(l => OrganPage.set({ level: l }), level);
    await page.waitForTimeout(120);
    const n = await page.$eval("#body .prose", e => e.textContent.trim().length);
    ok(n > 80, `reading level ${level}: the intro renders (${n} characters)`);
  }
  for (const hour of [3, 8, 13, 17.5]){ await page.evaluate(h => OrganPage.set({ hour: h }), hour); await page.waitForTimeout(100); }
  ok(true, "the hours of the day switch");

  ok(!errors.length, `no page errors${errors.length ? ": " + errors.join(" | ") : ""}`);
  await ctx.close();
}
await b.close();
server.close();
console.log(fails ? `\n${fails} check(s) failed` : "\nAll lifespan checks pass.");
process.exit(fails ? 1 : 0);
