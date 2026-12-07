#!/usr/bin/env node
/* Headless check of the homeostasis loops page (Playwright + Chromium):
     node tests/homeostasis-check.mjs
   In light and dark mode it checks that:
     - the loop figure draws every part in the content, each opens the inspector, and the
       example switch relabels the loop without registering a change;
     - the glucose model gives the textbook test: a healthy fasting glucose near 5 mmol/L,
       a peak below 9 and a 2-hour value below 7.8 (WHO 2006) with insulin peaking at a
       few hundred pmol/L; insulin resistance alone gives impaired tolerance with more
       insulin; type 2 diabetes reaches the diabetes range; no insulin gives a fasting
       glucose held high (15–25 mmol/L) by losses in the urine;
     - the baroreflex: a healthy person standing loses under 5 mmHg and gains 8–20 bpm;
       with the reflex cut pressure falls by 15 mmHg or more with no rise in heart rate;
       a litre of fluid lost raises the heart rate further; a litre bled with no reflex
       goes below 65 mmHg;
     - the temperature loop: an hour's run at 22 °C settles at 38–39 °C with sweating near
       1 L/h; a 39 °C set point at rest brings shivering and skin vasoconstriction and a
       core above 38.5 °C; no sweating in the run goes above 40 °C; dehydration adds heat;
     - the water loop: a litre of water is mostly passed within 4 hours with sodium staying
       in range; 8 hours without water concentrates the urine (above 700 mOsm/kg) with
       sodium up by under 4 mmol/L; with no ADH (central DI) the urine stays near 60 mOsm/kg
       and sodium passes 150; SIADH keeps the litre and sodium falls below 135; a litre of
       salt and water lost raises aldosterone and thirst brings most of it back;
     - the pH loop: a day of acid brings pH below 7.35 with PaCO₂ falling within Winters'
       range (1.5 × HCO₃⁻ + 8 ± 2, allowing for the day's lag) and the kidneys raising acid
       excretion, back near 7.40 by day 3; with the loop cut pH stays low; severe COPD
       settles with a high PaCO₂, bicarbonate up about 0.4 mmol/L per mmHg and pH just
       below 7.40; kidney disease settles with low bicarbonate and recovers more slowly;
       4,000 m gives PaCO₂ about 31–35 mmHg, PaO₂ about 38–48 mmHg and a mild alkalaemia that
       the kidneys correct as bicarbonate falls;
     - each loop's gain is negative and smaller when a part is weakened;
     - every control registers exactly one change, and "Reset all" returns to healthy;
     - the reading levels and the parts of the day switch without errors;
   and that the organ cards on the body link to the page and the page raises no console
   errors. It serves the repository on a local port itself. Needs the playwright package. */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json" };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  try { const body = await readFile(join(root, path || "index.html")); res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }); res.end(body); }
  catch(e){ res.writeHead(404); res.end("not found"); }
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`;

const browser = await chromium.launch();
let failed = 0;
const fail = msg => { failed++; console.log(`  ✗ ${msg}`); };
const ok = msg => console.log(`  ✓ ${msg}`);
const check = (cond, good, bad) => cond ? ok(good) : fail(bad);

for (const scheme of ["light", "dark"]){
  console.log(`explore/homeostasis.html (${scheme})`);
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: scheme });
  const page = await ctx.newPage(), errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error" && !/fonts\.g|ERR_|net::/.test(m.text())) errors.push(m.text()); });
  await page.goto(base + "explore/homeostasis.html");
  await page.waitForTimeout(1200);

  /* the loop figure */
  const parts = await page.evaluate(() => {
    const want = Object.keys(OrganPage.get("parts")), drawn = new Set([...document.querySelectorAll("#loopFig [data-part]")].map(n => n.dataset.part));
    return { missing: want.filter(p => !drawn.has(p)), want };
  });
  check(!parts.missing.length, `the loop draws all ${parts.want.length} parts`, `parts not drawn: ${parts.missing.join(", ")}`);
  for (const p of parts.want){
    await page.evaluate(p => document.querySelector(`#loopFig [data-part="${p}"]`).dispatchEvent(new MouseEvent("click", { bubbles: true })), p);
    const t = await page.evaluate(() => document.querySelector("#loop [data-inspector]").textContent);
    const name = await page.evaluate(p => OrganPage.get(`parts.${p}.name`), p);
    if (!t.includes(name)) fail(`clicking ${p} does not open it in the inspector`);
  }
  for (const ex of ["glucose", "pressure", "temperature", "water", "ph", "general"]){
    await page.click(`#loopSeg [data-v="${ex}"]`);
  }
  const afterEx = await page.evaluate(() => ({ items: document.querySelectorAll(".alt-go").length, txt: document.querySelector("#loopFig").textContent }));
  check(afterEx.items === 0, "the example switch is a view, not a change", "the example switch registered a change");

  /* the models, read straight from the page's own functions */
  const m = await page.evaluate(() => {
    const { gluRun, bpRun, tRun, DEFAULTS: D } = window.__homeo;
    const g = p => { const r = gluRun({ ...D, ...p }); return { fast: r.fast, peak: r.peak, g2: r.g2, ipk: r.ipk, urine: r.urine }; };
    const b = p => { const r = bpRun({ ...D, ...p }); return { base: r.base.map, baseHr: r.base.hr, map1: r.map1, hr1: r.hr1, min: r.min }; };
    const t = p => { const r = tRun({ ...D, ...p }); return { end: r.end.T, peak: r.peak, sw: r.end.sw * 3.6 / 2430, sh: r.shMax, vaso: r.end.vaso }; };
    const { wRun, WB } = window.__homeo;
    const { aRun } = window.__homeo;
    const a = (p, o) => { const r = aRun({ ...D, ...p }, o); const pick = x => ({ ph: x.ph, P: x.P, B: x.B, po2: x.po2, R: x.R }); return { b: pick(r.base), one: pick(r.one), three: pick(r.three), min: r.phMin, max: r.phMax, R: Math.max(...r.pts.map(x => x.R)) }; };
    const w = p => { const r = wRun({ ...D, ...p }); return { na0: r.base.na, na: r.end.na, naMin: r.naMin, naMax: r.naMax, u2: r.two.uosm, out4: (r.urine4 - 240 * WB.V0) / 1000, ald: Math.max(...r.pts.map(o => o.ald)), pv: r.end.pv, pv0: WB.PV0, drunk: r.end.drunk / 1000 }; };
    return {
      gH: g({}), gIR: g({ sens: 40 }), gT2: g({ beta: 60, sens: 40 }), gT1: g({ beta: 0 }),
      bH: b({}), bCut: b({ reflex: 0 }), bDry: b({ short: 1000 }), bBleedCut: b({ chal: "bleed", reflex: 0 }),
      tH: t({}), tRest: t({ work: 0 }), tFever: t({ work: 0, set: 39 }), tNoSweat: t({ sweat: 0 }), tDry: t({ short: 1000 }),
      wH: w({}), wDry: w({ wchal: "dry" }), wCdi: w({ wchal: "dry", adh: 0 }), wSiadh: w({ ext: 5 }), wLoss: w({ wchal: "loss" }),
      aH: a({}), aCut: a({}, true), aCopd: a({ lung: 35 }), aCkd: a({ akid: 50 }), aAlt: a({ achal: "alt" })
    };
  });
  const { gH, gIR, gT2, gT1, bH, bCut, bDry, bBleedCut, tH, tRest, tFever, tNoSweat, tDry, wH, wDry, wCdi, wSiadh, wLoss, aH, aCut, aCopd, aCkd, aAlt } = m;
  check(Math.abs(gH.fast - 5) < .3 && gH.peak < 9 && gH.peak > 7 && gH.g2 < 7.8 && gH.ipk > 200 && gH.ipk < 600,
    `healthy glucose test: fasting ${gH.fast.toFixed(1)}, peak ${gH.peak.toFixed(1)}, 2 h ${gH.g2.toFixed(1)} mmol/L, insulin ${Math.round(gH.ipk)} pmol/L`, `healthy glucose test out of range: ${JSON.stringify(gH)}`);
  check(gIR.g2 >= 7.8 && gIR.g2 < 11.1 && gIR.ipk > gH.ipk, `insulin resistance: impaired tolerance (2 h ${gIR.g2.toFixed(1)}) with more insulin`, `insulin resistance: ${JSON.stringify(gIR)}`);
  check(gT2.fast >= 7 || gT2.g2 >= 11.1, `type 2 diabetes in the diabetes range (fasting ${gT2.fast.toFixed(1)}, 2 h ${gT2.g2.toFixed(1)})`, `type 2 not in the diabetes range: ${JSON.stringify(gT2)}`);
  check(gT1.fast > 15 && gT1.fast < 25 && gT1.urine > 20, `no insulin: fasting ${gT1.fast.toFixed(1)} mmol/L, held by ${Math.round(gT1.urine)} g lost in urine`, `no insulin: ${JSON.stringify(gT1)}`);
  check(bH.base - bH.map1 < 5 && bH.hr1 - bH.baseHr >= 8 && bH.hr1 - bH.baseHr <= 20, `healthy standing: pressure −${(bH.base - bH.map1).toFixed(1)} mmHg, heart rate +${Math.round(bH.hr1 - bH.baseHr)} bpm`, `healthy standing: ${JSON.stringify(bH)}`);
  check(bCut.base - bCut.map1 >= 15 && Math.abs(bCut.hr1 - bCut.baseHr) < 1, `reflex cut: pressure −${Math.round(bCut.base - bCut.map1)} mmHg, no rise in heart rate`, `reflex cut: ${JSON.stringify(bCut)}`);
  check(bDry.hr1 > bH.hr1 + 3, `a litre of fluid lost: heart rate ${Math.round(bDry.hr1)} vs ${Math.round(bH.hr1)} bpm on standing`, `fluid lost: ${JSON.stringify(bDry)}`);
  check(bBleedCut.map1 < 65, `a litre bled with no reflex: ${Math.round(bBleedCut.map1)} mmHg`, `bleed without reflex: ${JSON.stringify(bBleedCut)}`);
  check(tH.end > 38 && tH.end < 39 && tH.sw > .7 && tH.sw < 1.3, `an hour's run: core ${tH.end.toFixed(2)} °C, sweating ${tH.sw.toFixed(2)} L/h`, `run: ${JSON.stringify(tH)}`);
  check(Math.abs(tRest.end - 37) < .3 && tRest.sh < 1, `at rest at 22 °C: core ${tRest.end.toFixed(2)} °C, no shivering`, `rest: ${JSON.stringify(tRest)}`);
  check(tFever.sh > 100 && tFever.end > 38.5 && tFever.vaso < tRest.vaso, `fever: shivering ${Math.round(tFever.sh)} W, skin vessels narrowed, core ${tFever.end.toFixed(2)} °C`, `fever: ${JSON.stringify(tFever)}`);
  check(tNoSweat.peak > 40, `no sweating in the run: ${tNoSweat.peak.toFixed(1)} °C`, `no sweating: ${JSON.stringify(tNoSweat)}`);
  check(tDry.end > tH.end + .1 && tDry.end < tH.end + .6, `a litre short in the run: +${(tDry.end - tH.end).toFixed(2)} °C`, `dehydration in the run: ${JSON.stringify(tDry)}`);

  check(Math.abs(wH.na0 - 140) < .5 && wH.out4 > .7 && wH.naMin >= 135 && wH.naMax <= 145, `a litre of water: ${Math.round(wH.out4 * 100)}% passed in 4 h, sodium no lower than ${wH.naMin.toFixed(1)}`, `water load: ${JSON.stringify(wH)}`);
  check(wDry.u2 > 700 && wDry.na - wDry.na0 > 1 && wDry.na - wDry.na0 < 4, `no water: urine ${Math.round(wDry.u2)} mOsm/kg, sodium +${(wDry.na - wDry.na0).toFixed(1)}`, `deprivation: ${JSON.stringify(wDry)}`);
  check(wCdi.u2 < 100 && wCdi.na > 150, `central DI without water: urine ${Math.round(wCdi.u2)} mOsm/kg, sodium ${wCdi.na.toFixed(0)}`, `central DI: ${JSON.stringify(wCdi)}`);
  check(wSiadh.na < 135 && wSiadh.out4 < .2, `SIADH: sodium ${wSiadh.na.toFixed(0)}, ${Math.max(0, Math.round(wSiadh.out4 * 100))}% of the litre passed`, `SIADH: ${JSON.stringify(wSiadh)}`);
  check(wLoss.ald > 1.5 && wLoss.drunk > 1.2 && wLoss.pv > wLoss.pv0 - .25 * .8, `salt and water lost: aldosterone ×${wLoss.ald.toFixed(1)}, ${wLoss.drunk.toFixed(1)} L drunk, plasma ${wLoss.pv.toFixed(2)} L`, `isotonic loss: ${JSON.stringify(wLoss)}`);

  const winter = x => 1.5 * x.B + 8;
  check(Math.abs(aH.b.ph - 7.4) < .01 && aH.min < 7.35 && aH.one.P < winter(aH.one) + 6 && aH.one.P < aH.b.P - 5 && aH.R > 150 && Math.abs(aH.three.ph - 7.4) < .03,
    `a day of acid: pH ${aH.min.toFixed(2)} at worst, PaCO₂ ${aH.one.P.toFixed(0)} mmHg at 24 h (Winters' ${winter(aH.one).toFixed(0)}), acid excretion up to ${Math.round(aH.R)} mmol/day, pH ${aH.three.ph.toFixed(2)} by day 3`, `acid day: ${JSON.stringify(aH)}`);
  check(aCut.three.ph < aH.min - .03, `loop cut: pH stays at ${aCut.three.ph.toFixed(2)}`, `loop cut: ${JSON.stringify(aCut)}`);
  const copdRatio = (aCopd.b.B - 24) / (aCopd.b.P - 40);
  check(aCopd.b.P > 45 && aCopd.b.ph > 7.33 && aCopd.b.ph < 7.4 && copdRatio > .3 && copdRatio < .5,
    `severe COPD: PaCO₂ ${aCopd.b.P.toFixed(0)} mmHg, HCO₃⁻ ${aCopd.b.B.toFixed(1)} (+${copdRatio.toFixed(2)} per mmHg), pH ${aCopd.b.ph.toFixed(2)}`, `COPD: ${JSON.stringify(aCopd)}`);
  check(aCkd.b.B < 22 && aCkd.b.ph < 7.4 && aCkd.three.ph < aH.three.ph - .04, `kidney disease: HCO₃⁻ ${aCkd.b.B.toFixed(1)} before, pH ${aCkd.three.ph.toFixed(2)} on day 3 (healthy ${aH.three.ph.toFixed(2)})`, `CKD: ${JSON.stringify(aCkd)}`);
  check(aAlt.one.P > 30 && aAlt.one.P < 35 && aAlt.one.po2 > 38 && aAlt.one.po2 < 48 && aAlt.max > 7.43 && aAlt.three.B < aAlt.b.B - 2 && aAlt.three.ph < aAlt.max,
    `4,000 m: PaCO₂ ${aAlt.one.P.toFixed(0)}, PaO₂ ${aAlt.one.po2.toFixed(0)} mmHg at 24 h, pH ${aAlt.max.toFixed(2)} at most, HCO₃⁻ ${aAlt.three.B.toFixed(1)} by day 3`, `altitude: ${JSON.stringify(aAlt)}`);

  /* the gains on the page */
  const gains = await page.evaluate(() => { const S = window.__homeo.Sim; return [S.gGain, S.bGain, S.tGain, S.wGain, S.aGain]; });
  check(gains.every(x => x < -1), `loop gains: glucose ${gains[0].toFixed(1)}, pressure ${gains[1].toFixed(1)}, temperature ${gains[2].toFixed(1)}, water ${gains[3].toFixed(1)}, pH ${gains[4].toFixed(1)}`, `gains not all below −1: ${gains}`);
  await page.goto(base + "explore/homeostasis.html?reflex=30&sens=40&sweat=50&renal=30&akid=50"); await page.waitForTimeout(900);
  const weak = await page.evaluate(() => { const S = window.__homeo.Sim; return [S.gGain, S.bGain, S.tGain, S.wGain, S.aGain]; });
  check(weak.every((x, i) => x > gains[i]), "weakening a part lowers each loop's gain", `gains did not fall: ${weak} vs ${gains}`);

  /* every control registers one change, and reset returns to healthy */
  await page.goto(base + "explore/homeostasis.html"); await page.waitForTimeout(900);
  const ids = ["gMeal", "gBeta", "gSens", "pReflex", "pShort", "tAmb", "tWork", "tSet", "tSweat", "wAdh", "wRenal", "wThirst", "wAldo", "wExt", "aChemo", "aLung", "aKid"];
  for (const id of ids){
    await page.evaluate(id => { const s = document.getElementById(id); s.value = s.value === s.min ? s.max : s.min; s.dispatchEvent(new Event("input", { bubbles: true })); }, id);
    await page.waitForTimeout(80);
    const n = await page.evaluate(() => document.querySelectorAll(".alt-go").length);
    if (n !== 1) fail(`${id}: ${n} changes registered, not 1`);
    await page.click("[data-alt-reset]"); await page.waitForTimeout(60);
  }
  await page.evaluate(() => [...document.querySelectorAll("#bpSeg button")].find(b => /blood/.test(b.textContent)).click());
  await page.waitForTimeout(80);
  const chal = await page.evaluate(() => document.querySelectorAll(".alt-go").length);
  if (chal !== 1) fail(`the challenge switch registered ${chal} changes, not 1`);
  await page.click("[data-alt-reset]"); await page.waitForTimeout(60);
  for (const v of ["dry", "loss", "salt"]){
    await page.click(`#wSeg [data-v="${v}"]`); await page.waitForTimeout(80);
    const n = await page.evaluate(() => document.querySelectorAll(".alt-go").length);
    if (n !== 1) fail(`the water challenge "${v}" registered ${n} changes, not 1`);
    await page.click("[data-alt-reset]"); await page.waitForTimeout(60);
  }
  await page.click(`#aSeg [data-v="alt"]`); await page.waitForTimeout(80);
  const na = await page.evaluate(() => document.querySelectorAll(".alt-go").length);
  if (na !== 1) fail(`the pH challenge "alt" registered ${na} changes, not 1`);
  await page.click("[data-alt-reset]"); await page.waitForTimeout(60);
  await page.waitForTimeout(40);
  const clean = await page.evaluate(() => ({ items: document.querySelectorAll(".alt-go").length, p: JSON.stringify(window.__homeo.P) === JSON.stringify(window.__homeo.DEFAULTS) }));
  check(clean.items === 0 && clean.p, `all ${ids.length + 3} controls register one change each and reset`, "reset did not return to healthy");

  /* levels and phases */
  for (const lv of ["ms", "hs", "college", "phd"]) await page.evaluate(lv => OrganPage.set({ level: lv }), lv);
  for (const h of [3, 10.5, 12.75, 17.5]) await page.evaluate(h => OrganPage.set({ hour: h }), h);
  await page.waitForTimeout(300);
  check(!errors.length, "levels and phases switch, no console errors", `errors: ${errors.join(" | ")}`);
  await ctx.close();
}

/* the body links to the page from the organs that take part */
console.log("index.html");
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  for (const [topic, hash] of [["pancreas", "glucose"], ["heart", "pressure"], ["skin", "temperature"], ["kidneys", "water"], ["glands", "water"], ["lungs", "ph"]]){
    await page.goto(base + `index.html?topic=${topic}`); await page.waitForTimeout(900);
    const href = await page.evaluate(() => { const a = [...document.querySelectorAll("a.deep-link")].find(a => /homeostasis\.html/.test(a.getAttribute("href"))); return a ? a.getAttribute("href") : null; });
    check(href && href.endsWith("#" + hash), `the ${topic} card links to the ${hash} loop`, `the ${topic} card has no link to the ${hash} loop (${href})`);
  }
  await ctx.close();
}

await browser.close();
server.close();
console.log(failed ? `\n${failed} problem(s)` : "\nThe homeostasis loops page checks out.");
process.exit(failed ? 1 : 0);
