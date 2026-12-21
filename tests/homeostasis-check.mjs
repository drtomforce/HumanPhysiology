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
       glucose held high (15–25 mmol/L) by losses in the urine, with glucagon no longer
       suppressed by it; 10 units of insulin given fasting bring a hypoglycaemia that
       glucagon (up about half again) corrects by five hours, and with the α-cells silent
       the nadir is lower, the time below 3.9 mmol/L longer and glucose still low at 5 h;
       treating that hypoglycaemia: 15 g of sugar is worth about 2 mmol/L within 20 minutes
       but wears off and has to be repeated four times, a starchy snack after it cuts that to
       twice, and 1 mg of injected glucagon is worth 2-3 mmol/L within half an hour;
       an hour's exercise: a healthy person's glucose dips by under a millimole and stays above
       3.9 while insulin falls by more than 40%, glucagon rises and the liver's output nearly
       doubles; with the loop cut it falls much further; at 85% of VO₂max it rises; in type 1
       diabetes on an unchanged pump insulin can't fall and glucose drops below 3.9, which a
       sports drink or a pump halved 90 minutes before prevents;
       the same glucose into a vein releases a third less insulin than the drink and peaks
       higher, the incretin slider at 0% gives exactly the intravenous answer, and turning
       it up above normal lowers the peak;
     - ketones: about 0.1 mmol/L fasting and lower after the drink; no insulin settles in
       ketoacidosis (ketones ≥ 3 mmol/L, bicarbonate < 15); type 2 diabetes keeps them low; a
       pump stopping in type 1 passes 1 mmol/L by 5 h, 3 mmol/L by 12 h and reaches
       ketoacidosis within the day, while the healthy reference doesn't move; over that day
       the osmotic diuresis loses 2–5 L and GFR falls, and plasma potassium is high (above
       5 mmol/L) in a body short of it;
     - treating that ketoacidosis (JBDS: insulin 0.1 U/kg/h, saline, potassium, 10% glucose
       below 14 mmol/L): glucose falls at least 3 mmol/L an hour at first, the ketoacidosis
       resolves in 8–20 h, potassium stays at 3.5 or above and glucose above 3.9; without
       potassium in the drip it falls below 3.5; without insulin it never resolves; without
       the glucose drip glucose goes far lower; without saline the water isn't replaced; a
       healthy person has nothing to treat;
     - potassium in the pH loop: 4.2 mmol/L at rest; a day of diarrhoea leaves it normal at 24 h
       (the acidosis shifts K⁺ out of cells) although the body is already over 200 mmol short,
       then low-normal by day 3; ketoacids shift far less; vomiting falls below 3.5 mmol/L with
       a deficit of hundreds of mmol, and saline halves both; altitude barely moves it;
     - breathing slowed for two days: PaCO₂ rises at once with bicarbonate barely moved (the
       acute rule, about 1 mmol/L per 10 mmHg) and the pH falls below 7.32; over the two days
       the kidneys take bicarbonate towards the chronic 3.5–4 per 10 mmHg and the pH back up at
       an unchanged PaCO₂; when the sedation stops the pH overshoots above the resting one (a
       post-hypercapnic alkalosis); with the loop cut PaCO₂ rises further, and in severe COPD
       further again, with the pH below 7.25 (acute on chronic);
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
       and sodium passes 150; desmopressin after the 8 hours raises a central DI's urine by
       more than 50% (to 400–800, the washed-out medulla's ceiling), a lithium kidney's by
       under 10% with ADH already high, and a healthy one's little; SIADH keeps the litre and sodium falls below 135; a litre of
       salt and water lost raises aldosterone and thirst brings most of it back;
     - the pH loop: a day of acid brings pH below 7.35 with PaCO₂ falling within Winters'
       range (1.5 × HCO₃⁻ + 8 ± 2, allowing for the day's lag) and the kidneys raising acid
       excretion, back near 7.40 by day 3; with the loop cut pH stays low; severe COPD
       settles with a high PaCO₂, bicarbonate up about 0.4 mmol/L per mmHg and pH just
       below 7.40; kidney disease settles with low bicarbonate and recovers more slowly;
       4,000 m gives PaCO₂ about 31–35 mmHg, PaO₂ about 38–48 mmHg and a mild alkalaemia that
       the kidneys correct as bicarbonate falls; a day of vomiting raises bicarbonate above
       30 and pH above 7.45 with PaCO₂ rising towards 0.7 mmHg per mmol/L, and the alkalosis
       is still there on day 3 while the chloride deficit lasts; saline after it brings pH
       back below 7.43 by day 3 with the kidneys excreting bicarbonate;
     - the calcium loop: ionised calcium near 1.20 mmol/L with PTH near 3.4 pmol/L and
       calcitriol near 100 pmol/L; four days of a low-calcium diet keep calcium within
       1.10–1.30 while PTH rises, urine calcium falls and calcitriol and absorption rise,
       but with the loop cut calcium falls below 1.0; an EDTA drip is corrected within a day
       with PTH rising several-fold; no PTH settles calcium near 0.8–0.95 mmol/L; vitamin D
       deficiency and kidney disease raise PTH with calcium only a little low; a raised
       parathyroid set point gives high calcium with PTH not suppressed; a low albumin lowers
       total calcium with ionised calcium and PTH unchanged, and overbreathing lowers ionised
       calcium for its two hours while PTH rises; a tumour making PTHrP raises ionised calcium to
       1.4–1.7 mmol/L (total about 3) by day 3 with PTH suppressed below 1.6 pmol/L, calcitriol
       lower than before and urine calcium above 7.5 mmol/day, and higher still with the loop cut;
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
import { fullView } from "./full-view.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
process.env.LANG = "en_GB.UTF-8";   /* the browser in the site's own setting: an en-US one would show US units (UNITS JS) */
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json" };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  try { const body = await readFile(join(root, path || "index.html")); res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }); res.end(body); }
  catch(e){ res.writeHead(404); res.end("not found"); }
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`;

const browser = fullView(await chromium.launch());   /* the whole page: Full, welcome seen */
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
  for (const ex of ["glucose", "pressure", "temperature", "water", "ph", "calcium", "general"]){
    await page.click(`#loopSeg [data-v="${ex}"]`);
  }
  const afterEx = await page.evaluate(() => ({ items: document.querySelectorAll(".alt-go").length, txt: document.querySelector("#loopFig").textContent }));
  check(afterEx.items === 0, "the example switch is a view, not a change", "the example switch registered a change");

  /* the models, read straight from the page's own functions */
  const m = await page.evaluate(() => {
    const { gluRun, bpRun, tRun, DEFAULTS: D } = window.__homeo;
    const g = p => { const r = gluRun({ ...D, ...p }); return { kfast: r.kfast, kmax: r.kmax, hcmin: r.hcmin, phmin: r.phmin, k5: r.pts.find(o => o.t === 300).B, k12: (r.pts.find(o => o.t === 720) || {}).B, kpost: Math.min(...r.pts.filter(o => o.t > 0).map(o => o.B)), on: r.on, res: r.res, klo: r.klo, khi: r.khi, wmax: r.wmax, gfrmin: r.gfrmin, b0: r.b0, k0: r.k0, wend: r.pts[r.pts.length - 1].W, kend: r.pts[r.pts.length - 1].B, g1: (r.pts.find(o => o.t === 60) || {}).G, fast: r.fast, peak: r.peak, g2: r.g2, ipk: r.ipk, iauc: r.iauc, urine: r.urine, nadir: r.nadir, low: r.low, end: r.end, npk: r.npk, nbase: r.nbase,
      doses: r.sugars.length + r.snacks.length + r.gcgs.length, sugars: r.sugars.length, snacks: r.snacks.length, gcgs: r.gcgs.length, glo: r.glo,
      first: r.sugars[0] ?? r.gcgs[0] ?? null }; };
    /* what one dose is worth: the treated run against the same run untreated, dose by dose */
    const gWorth = (p, win) => { const a = gluRun({ ...D, ...p }), b = gluRun({ ...D, ...p, rescue: "none" }), t0 = a.sugars[0] ?? a.gcgs[0];
      return Math.max(...a.pts.filter(o => o.t >= t0 && o.t <= t0 + win).map(o => o.G - b.pts.find(x => x.t === o.t).G)); };
    const b = p => { const r = bpRun({ ...D, ...p }); return { base: r.base.map, baseHr: r.base.hr, map1: r.map1, hr1: r.hr1, min: r.min }; };
    const t = p => { const r = tRun({ ...D, ...p }); return { end: r.end.T, peak: r.peak, sw: r.end.sw * 3.6 / 2430, sh: r.shMax, vaso: r.end.vaso }; };
    const { wRun, WB } = window.__homeo;
    const { aRun, cRun } = window.__homeo;
    const c = (p, o) => { const r = cRun({ ...D, ...p }, o); const pick = x => ({ Ca: x.Ca, tot: x.tot, pth: x.pth, D: x.D, u: x.urine, fa: x.fa }); return { b: pick(r.base), one: pick(r.one), three: pick(r.three), min: r.caMin, max: r.caMax, pmax: r.pthMax }; };
    const a = (p, o) => { const r = aRun({ ...D, ...p }, o); const pick = x => ({ ph: x.ph, P: x.P, B: x.B, po2: x.po2, R: x.R, Cl: x.Cl, gap: x.gap, clp: x.clp, kp: x.kp, kd: x.kd }); return { b: pick(r.base), hr1: pick(r.hr1), two: pick(r.two), one: pick(r.one), three: pick(r.three), end: pick(r.end), min: r.phMin, max: r.phMax, phMaxLate: r.phMaxLate, gapMax: r.gapMax, kl: r.end.kl, kMin: r.kMin, kMax: r.kMax, kdMax: r.kdMax, d36: pick(r.pts.find(x => x.t === 36)), R: Math.max(...r.pts.map(x => x.R)), Rmin: Math.min(...r.pts.map(x => x.R)) }; };
    const w = p => { const r = wRun({ ...D, ...p }); return { na0: r.base.na, na: r.end.na, naMin: r.naMin, naMax: r.naMax, u2: r.two.uosm, out4: (r.urine4 - 240 * WB.V0) / 1000, ald: Math.max(...r.pts.map(o => o.ald)), pv: r.end.pv, pv0: WB.PV0, drunk: r.end.drunk / 1000, u8: r.end.uosm, ddU: r.ddU, rise: r.ddRise, adh2: r.two.adh }; };
    return {
      gH: g({}), gIR: g({ sens: 40 }), gT2: g({ beta: 60, sens: 40 }), gT1: g({ beta: 0 }),
      gIns: g({ gchal: "insulin" }), gNoA: g({ gchal: "insulin", beta: 0, alpha: 0 }), gNone: g({ gchal: "insulin", dose: 0 }),
      wSug: gWorth({ gchal: "insulin", beta: 0, alpha: 0, rescue: "sugar" }, 20), wGcg: gWorth({ gchal: "insulin", dose: 20, beta: 0, alpha: 0, rescue: "glucagon" }, 30),
      gSug: g({ gchal: "insulin", beta: 0, alpha: 0, rescue: "sugar" }), gSnk: g({ gchal: "insulin", beta: 0, alpha: 0, rescue: "snack" }),
      gGcg: g({ gchal: "insulin", dose: 20, beta: 0, alpha: 0, rescue: "glucagon" }), gNoRes: g({ gchal: "insulin", dose: 20, beta: 0, alpha: 0 }),
      gDrinkRes: g({ rescue: "sugar" }), gDrinkEx: g({ exi: 85, exprep: "lower" }),
      ...(() => { const x = (p, o) => { const r = gluRun({ ...D, gchal: "exercise", ...p }, o); return { fast: r.fast, gEx: r.gEx, gExMax: r.gExMax, nadir: r.nadir, low: r.low, insEx: r.insEx, hgo: r.hgo, mus: r.mus, gcg: r.npk / r.nbase, drinks: r.drinks.length }; };
        return { xH: x({}), xCut: x({}, true), xHard: x({ exi: 85 }), xT1: x({ beta: 0, basal: .8 }), xLow: x({ beta: 0, basal: .8, exprep: "lower" }), xDrk: x({ beta: 0, basal: .8, exprep: "drink" }) }; })(),
      gIv: g({ gchal: "iv" }), gNoInc: g({ inc: 0 }), gHiInc: g({ inc: 150 }),
      gPump: g({ gchal: "pump", beta: 0, basal: .6 }), gPumpH: g({ gchal: "pump" }), gT1b: g({ beta: 0, basal: .6 }),
      gTx: g({ gchal: "treat", beta: 0, basal: .6 }), gTxNoK: g({ gchal: "treat", beta: 0, basal: .6, kfl: 0 }), gTxNoIns: g({ gchal: "treat", beta: 0, basal: .6, ivins: 0 }),
      gTxNoDex: g({ gchal: "treat", beta: 0, basal: .6, dex: 0 }), gTxNoFl: g({ gchal: "treat", beta: 0, basal: .6, fluid: 0 }), gTxH: g({ gchal: "treat" }),
      bH: b({}), bCut: b({ reflex: 0 }), bDry: b({ short: 1000 }), bBleedCut: b({ chal: "bleed", reflex: 0 }),
      tH: t({}), tRest: t({ work: 0 }), tFever: t({ work: 0, set: 39 }), tNoSweat: t({ sweat: 0 }), tDry: t({ short: 1000 }),
      wH: w({}), wDry: w({ wchal: "dry" }), wCdi: w({ wchal: "dry", adh: 0 }), wDdH: w({ wchal: "ddavp" }), wDdC: w({ wchal: "ddavp", adh: 0 }), wDdN: w({ wchal: "ddavp", renal: 10 }), wSiadh: w({ ext: 5 }), wPp: w({ habit: 10, wchal: "ddavp" }), wFlood: w({ habit: 16 }), wLoss: w({ wchal: "loss" }),
      aH: a({}), aCut: a({}, true), aCopd: a({ lung: 35 }), aCkd: a({ akid: 50 }), aAlt: a({ achal: "alt" }), aVom: a({ achal: "vomit" }), aSal: a({ achal: "saline" }), aKeto: a({ achal: "keto" }),
      aSed: a({ achal: "sedate" }), aSedCut: a({ achal: "sedate" }, true), aSedCopd: a({ achal: "sedate", lung: 35 }),
      cH: c({}), cCut: c({}, true), cEdta: c({ cchal: "edta" }), cHypo: c({ pth: 0 }), cVitd: c({ vitd: 10 }), cCkd: c({ ckid: 25 }), cPhpt: c({ cset: 1.45 }), cAlb: c({ alb: 20 }), cAlk: c({ cchal: "alk" }),
      cHhm: c({ cchal: "pthrp" }), cHhmCut: c({ cchal: "pthrp" }, true)
    };
  });
  const { gH, gIR, gT2, gT1, gIns, gNoA, gNone, gSug, gSnk, gGcg, gNoRes, gDrinkRes, gDrinkEx, xH, xCut, xHard, xT1, xLow, xDrk, wSug, wGcg, gIv, gNoInc, gHiInc, gPump, gPumpH, gT1b, gTx, gTxNoK, gTxNoIns, gTxNoDex, gTxNoFl, gTxH, bH, bCut, bDry, bBleedCut, tH, tRest, tFever, tNoSweat, tDry, wH, wDry, wCdi, wDdH, wDdC, wDdN, wSiadh, wPp, wFlood, wLoss, aH, aCut, aCopd, aCkd, aAlt, aVom, aSal, aKeto, aSed, aSedCut, aSedCopd, cH, cCut, cEdta, cHypo, cVitd, cCkd, cPhpt, cAlb, cAlk, cHhm, cHhmCut } = m;
  check(Math.abs(gH.fast - 5) < .3 && gH.peak < 9 && gH.peak > 7 && gH.g2 < 7.8 && gH.ipk > 200 && gH.ipk < 600,
    `healthy glucose test: fasting ${gH.fast.toFixed(1)}, peak ${gH.peak.toFixed(1)}, 2 h ${gH.g2.toFixed(1)} mmol/L, insulin ${Math.round(gH.ipk)} pmol/L`, `healthy glucose test out of range: ${JSON.stringify(gH)}`);
  check(gIR.g2 >= 7.8 && gIR.g2 < 11.1 && gIR.ipk > gH.ipk, `insulin resistance: impaired tolerance (2 h ${gIR.g2.toFixed(1)}) with more insulin`, `insulin resistance: ${JSON.stringify(gIR)}`);
  check(gT2.fast >= 7 || gT2.g2 >= 11.1, `type 2 diabetes in the diabetes range (fasting ${gT2.fast.toFixed(1)}, 2 h ${gT2.g2.toFixed(1)})`, `type 2 not in the diabetes range: ${JSON.stringify(gT2)}`);
  check(gT1.fast > 15 && gT1.fast < 25 && gT1.urine > 20 && gT1.npk > gH.nbase, `no insulin: fasting ${gT1.fast.toFixed(1)} mmol/L, held by ${Math.round(gT1.urine)} g lost in urine, glucagon ${gT1.npk.toFixed(1)} pmol/L and not suppressed`, `no insulin: ${JSON.stringify(gT1)}`);
  check(Math.abs(gH.nbase - 15) < 1 && gNone.nadir > 4.5 && gNone.low === 0, `fasting glucagon ${gH.nbase.toFixed(1)} pmol/L, steady with no challenge`, `basal glucagon: ${JSON.stringify({ nbase: gH.nbase, gNone })}`);
  check(gIns.nadir > 2 && gIns.nadir < 3.5 && gIns.npk > 1.4 * gIns.nbase && gIns.end > 4.5,
    `10 U of insulin fasting: glucose ${gIns.nadir.toFixed(1)} mmol/L at worst, glucagon up to ${gIns.npk.toFixed(1)} pmol/L, back to ${gIns.end.toFixed(1)} by 5 h`, `insulin injection: ${JSON.stringify(gIns)}`);
  check(gNoA.nadir < gIns.nadir - .8 && gNoA.low > gIns.low && gNoA.end < gIns.end - .8 && gNoA.npk < .01,
    `no glucagon: nadir ${gNoA.nadir.toFixed(1)} mmol/L, ${Math.round(gNoA.low)} min below 3.9 (against ${Math.round(gIns.low)}), still ${gNoA.end.toFixed(1)} at 5 h`, `no counter-regulation: ${JSON.stringify(gNoA)}`);
  check(wSug > 1.5 && wSug < 3 && gSug.nadir > gNoA.nadir + 1.5 && gSug.low < .3 * gNoA.low && gSug.sugars >= 3 && gSug.glo < 6.5,
    `15 g of sugar for the hypo: worth ${wSug.toFixed(1)} mmol/L within 20 min, nadir ${gSug.nadir.toFixed(1)} against ${gNoA.nadir.toFixed(1)}, ${Math.round(gSug.low)} min below 3.9 against ${Math.round(gNoA.low)}, and it comes back ${gSug.sugars} times`,
    `sugar for the hypo: ${JSON.stringify({ gSug, gNoA })}`);
  check(gSnk.snacks >= 1 && gSnk.sugars <= gSug.sugars - 2 && gSnk.nadir >= gSug.nadir - .05 && gSnk.low <= gSug.low,
    `sugar then a snack: fast sugar needed ${gSnk.sugars} times against ${gSug.sugars} with sugar alone, ${gSnk.snacks} snacks, nadir ${gSnk.nadir.toFixed(1)} mmol/L`,
    `sugar then a snack: ${JSON.stringify({ gSnk, gSug })}`);
  check(gGcg.gcgs === 1 && wGcg > 2 && wGcg < 5 && gGcg.npk > 300 && gGcg.npk < 700 && gGcg.nadir > gNoRes.nadir + .3 && gNoRes.gcgs === 0,
    `1 mg of glucagon injected: glucagon ${Math.round(gGcg.npk)} pmol/L, glucose worth ${wGcg.toFixed(1)} mmol/L within half an hour, nadir ${gGcg.nadir.toFixed(1)} against ${gNoRes.nadir.toFixed(1)} untreated`,
    `injected glucagon: ${JSON.stringify({ gGcg, gNoRes })}`);
  check(gDrinkRes.doses === 0 && Math.abs(gDrinkRes.peak - gH.peak) < .01,
    "a treatment only reaches the injection: the glucose drink is unchanged", `the treatment leaked into another challenge: ${JSON.stringify(gDrinkRes)}`);
  check(xH.gEx > 3.9 && xH.fast - xH.gEx < .8 && xH.insEx < .6 && xH.gcg > 1.5 && xH.hgo > 1.8 * .82 && xH.mus > 2 * .4,
    `an hour's exercise: glucose dips only to ${xH.gEx.toFixed(1)} mmol/L from ${xH.fast.toFixed(1)}, insulin falls to ${Math.round(100 * xH.insEx)}%, glucagon ×${xH.gcg.toFixed(1)}, liver ${xH.hgo.toFixed(2)} mmol/min for muscle ${xH.mus.toFixed(2)}`,
    `healthy exercise: ${JSON.stringify(xH)}`);
  check(xCut.nadir < xH.gEx - 1, `exercise with the loop cut: glucose falls to ${xCut.nadir.toFixed(1)} mmol/L`, `exercise with the loop cut: ${JSON.stringify(xCut)}`);
  check(xHard.gExMax > xHard.fast + 1, `exercise at 85% of VO₂max: adrenaline lifts glucose to ${xHard.gExMax.toFixed(1)} mmol/L`, `hard exercise: ${JSON.stringify(xHard)}`);
  check(xT1.insEx > .95 && xT1.gEx < 3.9 && xT1.low > 30,
    `type 1 on an unchanged pump: insulin stays at ${Math.round(100 * xT1.insEx)}% and glucose falls to ${xT1.gEx.toFixed(1)} mmol/L, ${Math.round(xT1.low)} min below 3.9`,
    `type 1 exercise: ${JSON.stringify(xT1)}`);
  check(xLow.nadir > 3.9 && xLow.insEx < .7 && xDrk.nadir > 3.9 && xDrk.drinks === 2,
    `the pump halved 90 min before (insulin ${Math.round(100 * xLow.insEx)}%, lowest ${xLow.nadir.toFixed(1)}) or a sports drink (lowest ${xDrk.nadir.toFixed(1)} mmol/L) prevents the hypo`,
    `exercise remedies: ${JSON.stringify({ xLow, xDrk })}`);
  check(Math.abs(gDrinkEx.peak - gH.peak) < .01, "the exercise settings only reach the exercise challenge", `exercise settings leaked into the drink: ${JSON.stringify(gDrinkEx)}`);
  check(gIv.ipk < .75 * gH.ipk && gIv.iauc < gH.iauc && gIv.peak > gH.peak + .8 && gIv.g2 >= 7.8 && gIv.g2 < 11.1 && Math.abs(gIv.fast - gH.fast) < .05,
    `the same glucose in a vein: peak insulin ${Math.round(gIv.ipk)} against ${Math.round(gH.ipk)} pmol/L, glucose ${gIv.peak.toFixed(1)} against ${gH.peak.toFixed(1)}, 2 h ${gIv.g2.toFixed(1)} mmol/L`, `intravenous glucose: ${JSON.stringify(gIv)}`);
  check(Math.abs(gNoInc.ipk - gIv.ipk) < 1 && Math.abs(gNoInc.g2 - gIv.g2) < .02 && gHiInc.ipk > gH.ipk && gHiInc.peak < gH.peak,
    `no incretin effect matches the vein (insulin ${Math.round(gNoInc.ipk)} pmol/L, 2 h ${gNoInc.g2.toFixed(1)}); at 150% the peak falls to ${gHiInc.peak.toFixed(1)} mmol/L`, `the incretin arm: ${JSON.stringify({ gNoInc, gHiInc })}`);
  check(Math.abs(gH.kfast - .1) < .03 && gH.kpost < gH.kfast && gT1.kfast >= 3 && gT1.hcmin < 15 && gT2.kmax < .3 && gT1b.kmax < .3,
    `ketones: ${gH.kfast.toFixed(2)} mmol/L fasting, ${gH.kpost.toFixed(2)} after the drink; no insulin ${gT1.kfast.toFixed(1)} with bicarbonate ${gT1.hcmin.toFixed(0)}; type 2 ${gT2.kmax.toFixed(2)}; type 1 on a pump ${gT1b.kmax.toFixed(2)}`, `ketones: ${JSON.stringify({ gH, gT1, gT2, gT1b })}`);
  check(gPump.k5 > 1 && gPump.k5 < 2 && gPump.k12 > 3 && gPump.kmax >= 3 && gPump.hcmin < 15 && gPump.phmin < 7.3 && gPump.peak > 15 && gPumpH.kmax < .15 && Math.abs(gPumpH.peak - gPumpH.fast) < .05,
    `the pump stops in type 1: ketones ${gPump.k5.toFixed(1)} at 5 h, ${gPump.k12.toFixed(1)} at 12 h, ${gPump.kmax.toFixed(1)} mmol/L with bicarbonate ${gPump.hcmin.toFixed(0)} and pH ${gPump.phmin.toFixed(2)} by 24 h; the healthy reference unmoved`, `pump stop: ${JSON.stringify({ gPump, gPumpH })}`);
  check(gPump.wmax > 2 && gPump.wmax < 5 && gPump.gfrmin < .8 && gPump.khi > 5 && gPumpH.wmax < .01 && gPumpH.khi - gPumpH.klo < .05,
    `a day without insulin: ${gPump.wmax.toFixed(1)} L lost, GFR down to ${Math.round(100 * gPump.gfrmin)}%, potassium up to ${gPump.khi.toFixed(1)} mmol/L; the healthy reference unmoved`, `dehydration and potassium: ${JSON.stringify({ gPump, gPumpH })}`);
  check(gTx.on && gTx.b0 >= 3 && gTx.peak - gTx.g1 >= 3 && gTx.res >= 480 && gTx.res <= 1200 && gTx.klo >= 3.5 && gTx.nadir >= 3.9 && gTx.wend < 1,
    `treated ketoacidosis: glucose ${gTx.peak.toFixed(1)} → ${gTx.g1.toFixed(1)} mmol/L in the first hour, resolved at ${(gTx.res / 60).toFixed(1)} h, potassium ${gTx.k0.toFixed(1)} → lowest ${gTx.klo.toFixed(2)}, glucose never below ${gTx.nadir.toFixed(1)}`, `treatment: ${JSON.stringify(gTx)}`);
  check(gTxNoK.klo < 3.5 && gTxNoK.klo < gTx.klo - .15 && gTxNoIns.res == null && gTxNoIns.kend > gTxNoIns.b0 && gTxNoDex.nadir < gTx.nadir - 3 && gTxNoFl.wend > 2 && !gTxH.on,
    `without potassium K⁺ falls to ${gTxNoK.klo.toFixed(2)}; without insulin ketones reach ${gTxNoIns.kend.toFixed(1)} mmol/L; without the glucose drip glucose reaches ${gTxNoDex.nadir.toFixed(1)}; without saline ${gTxNoFl.wend.toFixed(1)} L still missing; a healthy person isn't treated`,
    `treatment variants: ${JSON.stringify({ gTxNoK, gTxNoIns, gTxNoDex, gTxNoFl, gTxH })}`);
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
  check(wDdH.u8 > 800 && wDdH.rise < .2 && wDdC.u8 < 300 && wDdC.rise > .5 && wDdC.ddU > 400 && wDdC.ddU < 800 && wDdN.rise < .1 && wDdN.adh2 > wDdH.adh2 && wDdH.na === wDry.na && wDdH.u2 === wDry.u2,
    `desmopressin: healthy ${Math.round(wDdH.u8)} → ${Math.round(wDdH.ddU)}, central ${Math.round(wDdC.u8)} → ${Math.round(wDdC.ddU)} (+${Math.round(100 * wDdC.rise)}%), nephrogenic +${Math.round(100 * wDdN.rise)}% with ADH ${wDdN.adh2.toFixed(1)} pg/mL`,
    `desmopressin step: ${JSON.stringify({ wDdH, wDdC, wDdN })}`);
  /* primary polydipsia: low-normal sodium, urine concentrating above plasma but below 800, a small desmopressin rise,
     sodium ending where a healthy person's does; past about 13 L a day sodium falls even with ADH off */
  check(wPp.na0 < 139.5 && wPp.na0 > 137 && wPp.u8 > 400 && wPp.u8 < 800 && wPp.rise < .5 && wPp.ddU < wDdH.ddU && Math.abs(wPp.na - wDdH.na) < 1 && wFlood.na0 < 135 && wFlood.na0 > 125,
    `primary polydipsia: sodium ${wPp.na0.toFixed(1)}, urine ${Math.round(wPp.u8)} → ${Math.round(wPp.ddU)} (+${Math.round(100 * wPp.rise)}%); 16 L a day, sodium ${wFlood.na0.toFixed(1)}`,
    `primary polydipsia: ${JSON.stringify({ wPp, wFlood })}`);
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
  const vComp = (aVom.one.P - aVom.b.P) / (aVom.one.B - aVom.b.B);
  check(aVom.one.B > 30 && aVom.max > 7.45 && vComp > .3 && vComp < .9 && aVom.three.ph > 7.45 && aVom.three.B > 29 && aVom.three.Cl > 300,
    `a day of vomiting: HCO₃⁻ ${aVom.one.B.toFixed(1)}, pH ${aVom.max.toFixed(2)} at most, PaCO₂ +${vComp.toFixed(2)} mmHg per mmol/L; day 3 pH ${aVom.three.ph.toFixed(2)} with ${Math.round(aVom.three.Cl)} mmol of chloride missing`, `vomiting: ${JSON.stringify(aVom)}`);
  check(aSal.three.ph < 7.43 && aSal.three.B < aVom.three.B - 3 && aSal.three.Cl === 0 && aSal.Rmin < 0,
    `vomiting, then saline: day 3 pH ${aSal.three.ph.toFixed(2)}, HCO₃⁻ ${aSal.three.B.toFixed(1)}, bicarbonate excreted (${Math.round(aSal.Rmin)} mmol/day at most)`, `saline: ${JSON.stringify(aSal)}`);
  /* breathing slowed: the acute respiratory acidosis of the first hour, the kidneys' answer
     over two days, and the alkalosis left when the carbon dioxide falls back */
  const sedAcute = (aSed.hr1.B - aSed.b.B) / (aSed.hr1.P - aSed.b.P) * 10, sedChr = (aSed.two.B - aSed.b.B) / (aSed.two.P - aSed.b.P) * 10;
  check(aSed.hr1.P > 45 && sedAcute > .5 && sedAcute < 2 && aSed.hr1.ph < 7.32 && sedChr > 2.5 && sedChr < 4.5
      && aSed.two.ph > aSed.hr1.ph + .03 && Math.abs(aSed.two.P - aSed.hr1.P) < 2 && aSed.phMaxLate > aSed.b.ph + .02 && aSed.end.ph < aSed.b.ph + .01,
    `breathing slowed: PaCO₂ ${aSed.hr1.P.toFixed(0)} mmHg with pH ${aSed.hr1.ph.toFixed(2)} at 1 h (HCO₃⁻ +${sedAcute.toFixed(1)} per 10 mmHg), pH ${aSed.two.ph.toFixed(2)} by 48 h at the same PaCO₂ (+${sedChr.toFixed(1)} per 10 mmHg), then up to ${aSed.phMaxLate.toFixed(2)} when it stops and back to ${aSed.end.ph.toFixed(2)}`,
    `slowed breathing: ${JSON.stringify(aSed)}`);
  check(aSedCut.hr1.P > aSed.hr1.P + 5 && aSedCut.hr1.ph < aSed.hr1.ph - .03 && Math.abs(aSedCut.two.B - aSedCut.b.B) < 3,
    `loop cut: PaCO₂ ${aSedCut.hr1.P.toFixed(0)} mmHg and pH ${aSedCut.hr1.ph.toFixed(2)}, with no renal answer`, `slowed breathing, loop cut: ${JSON.stringify(aSedCut)}`);
  check(aSedCopd.b.B > 26 && aSedCopd.hr1.P > aSed.hr1.P + 20 && aSedCopd.hr1.ph < 7.25 && aSedCopd.hr1.po2 < 60 && aSedCopd.phMaxLate > aSedCopd.b.ph + .04,
    `severe COPD sedated: HCO₃⁻ ${aSedCopd.b.B.toFixed(1)} before, PaCO₂ ${aSedCopd.hr1.P.toFixed(0)} mmHg, pH ${aSedCopd.hr1.ph.toFixed(2)}, PaO₂ ${aSedCopd.hr1.po2.toFixed(0)} mmHg at 1 h`, `sedated COPD: ${JSON.stringify(aSedCopd)}`);

  /* the anion gap: normal with bicarbonate lost (chloride rises), high with ketoacids, which then close it before the bicarbonate returns */
  check(Math.abs(aH.b.gap - 12) < .01 && Math.abs(aH.b.clp - 104) < .01 && aH.gapMax < 15 && aH.one.clp > 110,
    `a day of acid: anion gap ${aH.gapMax.toFixed(1)} at most, chloride ${aH.one.clp.toFixed(0)} mmol/L at 24 h (normal gap, hyperchloraemic)`, `acid gap: ${JSON.stringify(aH)}`);
  const dRatio = (aKeto.one.gap - 12) / (24 - aKeto.one.B);
  check(aKeto.gapMax > 18 && aKeto.one.clp < 108 && Math.abs(aKeto.one.ph - aH.one.ph) < .005 && dRatio > .5 && dRatio < 1 && aKeto.kl > 100
      && aKeto.d36.gap < 15 && aKeto.d36.B < 22 && aKeto.d36.clp > 105 && aKeto.three.ph >= aH.three.ph && aVom.one.clp < 100,
    `ketoacids: gap ${aKeto.gapMax.toFixed(1)}, chloride ${aKeto.one.clp.toFixed(0)} at 24 h, pH as the day of acid's (${aKeto.one.ph.toFixed(2)}), delta ratio ${dRatio.toFixed(2)}; ${Math.round(aKeto.kl)} mmol lost in urine; at 36 h gap ${aKeto.d36.gap.toFixed(1)} with HCO₃⁻ ${aKeto.d36.B.toFixed(1)}; vomiting lowers chloride to ${aVom.one.clp.toFixed(0)}`, `ketoacids: ${JSON.stringify(aKeto)}`);

  /* potassium: the transcellular shift against the body's store */
  check(Math.abs(aH.b.kp - 4.2) < .05 && Math.abs(aKeto.b.kp - 4.2) < .05 && aAlt.kdMax < 1 && Math.abs(aAlt.kMin - 4.2) < .15,
    `potassium at rest ${aH.b.kp.toFixed(2)} mmol/L, barely moved by altitude (${aAlt.kMin.toFixed(2)})`, `resting potassium: ${JSON.stringify({ b: aH.b.kp, alt: aAlt })}`);
  check(aH.one.kp > 4.2 && aH.one.kp < 4.8 && aH.one.kd > 200 && aH.three.kp < 4 && aH.three.kp > 3.4 && aH.three.kd > aH.one.kd / 2,
    `a day of diarrhoea: K⁺ ${aH.one.kp.toFixed(2)} mmol/L at 24 h with the body ${Math.round(aH.one.kd)} mmol short, then ${aH.three.kp.toFixed(2)} by day 3`, `acid potassium: ${JSON.stringify({ one: aH.one, three: aH.three })}`);
  check(Math.abs(aKeto.one.kp - 4.2) < .2 && aKeto.kdMax < aH.kdMax / 2 && aKeto.kdMax > 40,
    `ketoacids shift less: K⁺ ${aKeto.one.kp.toFixed(2)} at 24 h, ${Math.round(aKeto.kdMax)} mmol short against the diarrhoea's ${Math.round(aH.kdMax)}`, `ketoacid potassium: ${JSON.stringify(aKeto)}`);
  check(aVom.kMin < 3.5 && aVom.three.kd > 150 && aSal.kMin > aVom.kMin && aSal.three.kd < aVom.three.kd / 1.5,
    `vomiting: K⁺ down to ${aVom.kMin.toFixed(2)} mmol/L with ${Math.round(aVom.three.kd)} mmol short by day 3; with saline ${aSal.kMin.toFixed(2)} and ${Math.round(aSal.three.kd)} mmol`, `vomiting potassium: ${JSON.stringify({ aVom, aSal })}`);

  check(Math.abs(cH.b.Ca - 1.2) < .01 && Math.abs(cH.b.pth - 3.4) < .2 && Math.abs(cH.b.D - 100) < 3 && Math.abs(cH.b.fa - .35) < .01,
    `calcium at rest: ${cH.b.Ca.toFixed(2)} mmol/L ionised, PTH ${cH.b.pth.toFixed(1)} pmol/L, calcitriol ${Math.round(cH.b.D)} pmol/L, ${Math.round(cH.b.fa * 100)}% absorbed`, `calcium at rest: ${JSON.stringify(cH.b)}`);
  check(cH.min > 1.1 && cH.min < 1.19 && cH.three.pth > 1.4 * cH.b.pth && cH.three.u < cH.b.u - 1 && cH.three.D > 115 && cH.three.fa > cH.b.fa && cCut.min < 1,
    `a low-calcium diet: calcium ${cH.min.toFixed(2)} at lowest, PTH ${cH.three.pth.toFixed(1)}, urine ${cH.three.u.toFixed(1)} mmol/day, calcitriol ${Math.round(cH.three.D)}, ${Math.round(cH.three.fa * 100)}% absorbed; loop cut ${cCut.min.toFixed(2)}`, `low diet: ${JSON.stringify({ cH, cCut })}`);
  check(cEdta.min < 1.1 && cEdta.pmax > 4 * cEdta.b.pth && Math.abs(cEdta.one.Ca - 1.2) < .03, `an EDTA drip: calcium ${cEdta.min.toFixed(2)} at lowest, PTH up to ${cEdta.pmax.toFixed(0)} pmol/L, ${cEdta.one.Ca.toFixed(2)} a day later`, `EDTA: ${JSON.stringify(cEdta)}`);
  check(cHypo.b.Ca > .8 && cHypo.b.Ca < .95 && cHypo.b.pth === 0, `no PTH: calcium settles at ${cHypo.b.Ca.toFixed(2)} mmol/L`, `hypoparathyroidism: ${JSON.stringify(cHypo.b)}`);
  check([cVitd, cCkd].every(x => x.b.pth > 1.4 * cH.b.pth && x.b.Ca > 1.1 && x.b.Ca < 1.2 && x.b.D < 70), `secondary hyperparathyroidism: PTH ${cVitd.b.pth.toFixed(1)} (vitamin D 10 nmol/L) and ${cCkd.b.pth.toFixed(1)} (GFR 25%) with calcium ${cVitd.b.Ca.toFixed(2)} and ${cCkd.b.Ca.toFixed(2)}`, `secondary: ${JSON.stringify({ cVitd: cVitd.b, cCkd: cCkd.b })}`);
  check(Math.abs(cH.b.tot - 2.4) < .02 && Math.abs(cAlb.b.Ca - cH.b.Ca) < .01 && Math.abs(cAlb.b.pth - cH.b.pth) < .1 && cAlb.b.tot < 2.0,
    `low albumin: total calcium ${cAlb.b.tot.toFixed(2)} mmol/L with ionised ${cAlb.b.Ca.toFixed(2)} and PTH ${cAlb.b.pth.toFixed(1)} unchanged`, `low albumin: ${JSON.stringify(cAlb.b)}`);
  check(cAlk.min < 1.13 && cAlk.min > 1.05 && cAlk.pmax > 2 * cH.b.pth && Math.abs(cAlk.one.Ca - 1.2) < .02,
    `overbreathing: ionised calcium ${cAlk.min.toFixed(2)} at lowest at an unchanged total, PTH up to ${cAlk.pmax.toFixed(1)}, ${cAlk.one.Ca.toFixed(2)} a day later`, `overbreathing: ${JSON.stringify(cAlk)}`);
  check(cHhm.three.Ca > 1.4 && cHhm.three.Ca < 1.7 && cHhm.three.tot > 2.8 && cHhm.three.pth < 1.6 && cHhm.three.D < .8 * cHhm.b.D && cHhm.three.u > 7.5 && cHhmCut.three.Ca > cHhm.three.Ca + .1,
    `PTHrP: calcium ${cHhm.three.Ca.toFixed(2)} (total ${cHhm.three.tot.toFixed(2)}) by day 3 with PTH ${cHhm.three.pth.toFixed(1)} pmol/L, calcitriol ${Math.round(cHhm.three.D)}, urine ${cHhm.three.u.toFixed(1)} mmol/day; loop cut ${cHhmCut.three.Ca.toFixed(2)}`, `PTHrP: ${JSON.stringify(cHhm)}`);
  check(cPhpt.b.Ca > 1.32 && cPhpt.b.pth > cH.b.pth && cPhpt.b.D > cH.b.D, `primary hyperparathyroidism: calcium ${cPhpt.b.Ca.toFixed(2)} with PTH ${cPhpt.b.pth.toFixed(1)} pmol/L, not suppressed`, `PHPT: ${JSON.stringify(cPhpt.b)}`);

  /* the gains on the page */
  const gains = await page.evaluate(() => { const S = window.__homeo.Sim; return [S.gGain, S.bGain, S.tGain, S.wGain, S.aGain, S.cGain]; });
  check(gains.every(x => x < -1), `loop gains: glucose ${gains[0].toFixed(1)}, pressure ${gains[1].toFixed(1)}, temperature ${gains[2].toFixed(1)}, water ${gains[3].toFixed(1)}, pH ${gains[4].toFixed(1)}, calcium ${gains[5].toFixed(1)}`, `gains not all below −1: ${gains}`);
  await page.goto(base + "explore/homeostasis.html?reflex=30&sens=40&sweat=50&renal=30&akid=50&pth=30"); await page.waitForTimeout(900);
  const weak = await page.evaluate(() => { const S = window.__homeo.Sim; return [S.gGain, S.bGain, S.tGain, S.wGain, S.aGain, S.cGain]; });
  check(weak.every((x, i) => x > gains[i]), "weakening a part lowers each loop's gain", `gains did not fall: ${weak} vs ${gains}`);

  /* every control registers one change, and reset returns to healthy */
  await page.goto(base + "explore/homeostasis.html"); await page.waitForTimeout(900);
  const ids = ["gMeal", "gDose", "gInc", "gBeta", "gAlpha", "gSens", "gBasal", "gIvins", "gFluid", "gKfl", "gDex", "pReflex", "pShort", "tAmb", "tWork", "tSet", "tSweat", "wAdh", "wRenal", "wThirst", "wHabit", "wAldo", "wExt", "aChemo", "aLung", "aKid", "cPth", "cSet", "cVitd", "cKid"];
  for (const id of ids){
    await page.evaluate(id => { const s = document.getElementById(id); s.value = s.value === s.min ? s.max : s.min; s.dispatchEvent(new Event("input", { bubbles: true })); }, id);
    await page.waitForTimeout(80);
    const n = await page.evaluate(() => document.querySelectorAll(".alt-go").length);
    if (n !== 1) fail(`${id}: ${n} changes registered, not 1`);
    await page.click("[data-alt-reset]"); await page.waitForTimeout(60);
  }
  for (const v of ["iv", "insulin", "exercise", "pump", "treat"]){
    await page.click(`#gSeg [data-v="${v}"]`); await page.waitForTimeout(80);
    const ng = await page.evaluate(() => document.querySelectorAll(".alt-go").length);
    if (ng !== 1) fail(`the glucose challenge "${v}" registered ${ng} changes, not 1`);
    await page.click("[data-alt-reset]"); await page.waitForTimeout(60);
  }
  /* the exercise's own choice shows only with that challenge, and adds one change of its own */
  for (const v of ["drink", "lower"]){
    await page.click(`#gSeg [data-v="exercise"]`); await page.waitForTimeout(80);
    const shown = await page.evaluate(() => !document.getElementById("gExLine").hidden && document.getElementById("gResLine").hidden);
    await page.click(`#gExSeg [data-v="${v}"]`); await page.waitForTimeout(80);
    const nx = await page.evaluate(() => document.querySelectorAll(".alt-go").length);
    if (!shown || nx !== 2) fail(`the exercise choice "${v}": shown ${shown}, ${nx} changes, not 2`);
    await page.click("[data-alt-reset]"); await page.waitForTimeout(60);
  }
  if (!(await page.evaluate(() => document.getElementById("gExLine").hidden))) fail("the exercise choice shows without the exercise");
  await page.evaluate(() => [...document.querySelectorAll("#bpSeg button")].find(b => /blood/.test(b.textContent)).click());
  await page.waitForTimeout(80);
  const chal = await page.evaluate(() => document.querySelectorAll(".alt-go").length);
  if (chal !== 1) fail(`the challenge switch registered ${chal} changes, not 1`);
  await page.click("[data-alt-reset]"); await page.waitForTimeout(60);
  for (const v of ["dry", "ddavp", "loss", "salt"]){
    await page.click(`#wSeg [data-v="${v}"]`); await page.waitForTimeout(80);
    const n = await page.evaluate(() => document.querySelectorAll(".alt-go").length);
    if (n !== 1) fail(`the water challenge "${v}" registered ${n} changes, not 1`);
    await page.click("[data-alt-reset]"); await page.waitForTimeout(60);
  }
  for (const v of ["vomit", "saline", "alt", "sedate"]){
    await page.click(`#aSeg [data-v="${v}"]`); await page.waitForTimeout(80);
    const na = await page.evaluate(() => document.querySelectorAll(".alt-go").length);
    if (na !== 1) fail(`the pH challenge "${v}" registered ${na} changes, not 1`);
    await page.click("[data-alt-reset]"); await page.waitForTimeout(60);
  }
  await page.click(`#cSeg [data-v="edta"]`); await page.waitForTimeout(80);
  const nc = await page.evaluate(() => document.querySelectorAll(".alt-go").length);
  if (nc !== 1) fail(`the calcium challenge "edta" registered ${nc} changes, not 1`);
  await page.click("[data-alt-reset]"); await page.waitForTimeout(60);
  await page.waitForTimeout(40);
  const clean = await page.evaluate(() => ({ items: document.querySelectorAll(".alt-go").length, p: JSON.stringify(window.__homeo.P) === JSON.stringify(window.__homeo.DEFAULTS) }));
  check(clean.items === 0 && clean.p, `all ${ids.length + 5} controls register one change each and reset`, "reset did not return to healthy");

  /* the desmopressin step reads each kind of polyuria: central, nephrogenic and primary polydipsia */
  const ddMsg = {};
  for (const sc of ["cdidd", "ndidd", "ppdd"]){
    await page.goto(base + "explore/homeostasis.html?scenario=" + sc); await page.waitForTimeout(700);
    ddMsg[sc] = await page.evaluate(() => [...document.querySelectorAll("#wMsg .alert, #wMsg > *")].map(n => n.textContent).join(" | "));
  }
  check(/central DI/.test(ddMsg.cdidd) && /nephrogenic DI/.test(ddMsg.ndidd) && /Concentrated, but not fully/.test(ddMsg.ppdd) && /far more than needed/.test(ddMsg.ppdd),
    "the desmopressin step names central DI, nephrogenic DI and primary polydipsia", `desmopressin messages: ${JSON.stringify(ddMsg)}`);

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
  for (const [topic, hash] of [["pancreas", "glucose"], ["heart", "pressure"], ["skin", "temperature"], ["kidneys", "water"], ["glands", "water"], ["lungs", "ph"], ["bones", "calcium"]]){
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
