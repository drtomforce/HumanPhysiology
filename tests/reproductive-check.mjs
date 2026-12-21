#!/usr/bin/env node
/* Headless check of the reproductive organs page (Playwright + Chromium):
     node tests/reproductive-check.mjs
   In light and dark mode it checks that:
     - the Female / Male switch swaps the organ view, the magnified view, the readouts and
       the charts, is remembered in the page's address (?sex=) and is a view, not a change;
     - every part drawn in either view opens the inspector, and every part in the content
       is drawn in one of the two views;
     - the anatomy numbers follow the body view's own tables when nothing is changed: the
       female axis at day 8 of the cycle (LH 5 IU/L, FSH 5, oestradiol 250 pmol/L,
       progesterone 1 nmol/L, lining 6 mm, dominant follicle 11 mm), the LH pulse interval
       90 min awake and slower in sleep, and the male's testosterone on the body's rhythm
       (~20 nmol/L at its 07:30 peak, about a fifth lower late in the evening);
     - the axis model gives the textbook patterns: the combined pill suppresses the
       gonadotrophins and no follicle is selected; GnRH deficiency gives low gonadotrophins
       with a low steroid, and a pulsatile pump brings the whole axis back to normal; a GnRH
       agonist flares in the first week and then takes the gonad to near-castrate levels by
       week 12; exogenous testosterone raises serum testosterone while intratesticular
       testosterone and sperm output collapse; a failing gonad raises LH and FSH, FSH
       furthest; faster pulses raise LH against FSH;
     - the week on the chart is a view, every change registers exactly one item in the
       changes bar, and "Reset all" returns the page to the healthy default;
     - the cycle model runs: day 1 is the period, the surge fires around day 14 with a ripe
       follicle, the corpus luteum makes progesterone and warms the body, cycles are 26–30
       days long, and polycystic ovaries, too little energy, the menopause and a pregnancy
       each change it the way they should;
     - the production line runs: ~150 million a day at ~80 million/mL, a warmer scrotum
       shows nothing on the day and a halved output a cycle later, a vasectomy leaves
       production and testosterone untouched while clearing the sample, and Klinefelter
       syndrome gives small testes, no sperm and a high FSH;
     - the reading levels and the parts of the day switch without errors;
   and that the page raises no console errors. It serves the repository on a local port
   itself. Needs the playwright package. */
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
  const pg = await b.newPage({ viewport: { width: 1280, height: 900 }, colorScheme: scheme });
  const errs = []; pg.on("pageerror", e => errs.push(e.message)); pg.on("console", m => { if (m.type() === "error" && !/fonts\.g|ERR_|net::/.test(m.text())) errs.push(m.text()); });
  await pg.goto(`${base}organs/reproductive.html?sex=f&hour=10.5`);
  await pg.waitForTimeout(1000);
  const ro = async k => (await pg.evaluate(k => { const n = document.querySelector(`[data-ro="${k}"]`); return n ? n.childNodes[0].textContent : ""; }, k)).replace(/,/g, "");
  const num = async k => parseFloat(await ro(k));
  const stat = async k => parseFloat((await pg.evaluate(k => { const n = document.querySelector(`[data-stat="${k}"] .v`); return n ? n.childNodes[0].textContent : ""; }, k)).replace(/,/g, ""));
  const drawn = async sel => pg.evaluate(sel => [...new Set([...document.querySelectorAll(sel + " [data-part]")].map(n => n.dataset.part))], sel);
  const bar = async () => pg.evaluate(() => document.querySelectorAll(".op-alter .alt-list li").length);
  const setSex = async s => { await pg.click(`#sexChoice [data-v="${s}"]`); await pg.waitForTimeout(500); };
  const setHour = async h => { await pg.evaluate(h => OrganPage.set({ hour: h }), h); await pg.waitForTimeout(700); };
  const setWeek = async w => { await pg.evaluate(w => { const n = document.getElementById("sWeek"); n.value = w; n.dispatchEvent(new Event("input", { bubbles: true })); }, w); await pg.waitForTimeout(500); };
  const reset = async () => { const r = await pg.$("[data-alt-reset]"); if (r){ await r.click(); await pg.waitForTimeout(500); } };
  const scenario = async id => { await pg.click("[data-alt-scen-toggle]"); await pg.waitForTimeout(150); await pg.click(`[data-alt-scen="${id}"]`); await pg.waitForTimeout(700); };

  /* ---- the anatomy, with nothing changed ---- */
  const fParts = await drawn("#reproFig");
  ok(fParts.includes("uterus") && fParts.includes("ovary") && fParts.includes("dominant") && fParts.includes("tube"),
    `${scheme}: the female view draws the womb, the tubes, the ovary and its dominant follicle`);
  ok(!fParts.includes("testis"), `${scheme}: the female view draws no male organ`);
  ok(near(await stat("lh"), 5, .1) && near(await stat("fsh"), 5, .1) && near(await stat("e2"), 250, 2),
    `${scheme}: day 8 gives LH 5, FSH 5 IU/L and oestradiol 250 pmol/L`);
  ok(near(await num("prog"), 1, .1) && near(await num("lining"), 6, .1) && near(await num("foll"), 11, .1),
    `${scheme}: day 8 gives progesterone 1 nmol/L, a 6 mm lining and an 11 mm follicle`);
  ok(await num("pulse") === 90, `${scheme}: LH pulses every 90 min awake (${await ro("pulse")})`);
  await setHour(3);
  ok(await num("pulse") > 110, `${scheme}: the pulses slow in sleep (${await ro("pulse")} min)`);
  await setHour(10.5);

  /* ---- the male view ---- */
  await setSex("m");
  const mParts = await drawn("#reproFig");
  ok(mParts.includes("testis") && mParts.includes("epididymis") && mParts.includes("prostate") && mParts.includes("sertoli") && mParts.includes("leydig"),
    `${scheme}: the male view draws the testis, the ducts, the glands and the tubule's cells`);
  ok(!mParts.includes("uterus"), `${scheme}: the male view draws no female organ`);
  ok((await pg.evaluate(() => location.search)).includes("sex=m"), `${scheme}: the sex is kept in the page's address`);
  ok(await bar() === 0, `${scheme}: the sex is a view, not a change`);
  ok(await num("xPulse") === 120, `${scheme}: the male's LH pulses come every 120 min`);
  await setHour(7.5);
  const peak = await stat("testo");
  await setHour(20.5);
  const eve = await stat("testo");
  ok(near(peak, 20, .3), `${scheme}: testosterone peaks near 20 nmol/L after waking (${peak})`);
  ok(eve < peak && near(1 - eve / peak, .22, .06), `${scheme}: it is about a fifth lower in the evening (${eve})`);
  ok(near(await num("xItt"), 1200, 20) && near(await num("xSperm"), 150, 5),
    `${scheme}: intratesticular testosterone ~1200 nmol/L and ~150 million sperm a day`);
  await setHour(10.5);
  const base0 = { lh: await num("xLh"), testo: await num("xSteroid"), itt: await num("xItt") };   /* the healthy male, same hour */
  await setSex("f");

  /* ---- the axis model: the four patterns ---- */
  await scenario("pill");
  const pillLh = await num("xLh"), pillFsh = await num("xFsh"), pillE2 = await num("xSteroid");
  ok(pillLh < 2 && pillFsh < 4, `${scheme}: the pill suppresses the gonadotrophins (LH ${pillLh}, FSH ${pillFsh})`);
  ok(pillE2 < 120, `${scheme}: no follicle is selected, so oestradiol stays low (${pillE2} pmol/L)`);
  ok(await bar() === 1, `${scheme}: the pill is one change in the bar`);

  await scenario("kallmann");
  const kLh = await num("xLh"), kFsh = await num("xFsh"), kE2 = await num("xSteroid");
  ok(kLh < 1 && kFsh < 1.5 && kE2 < 60, `${scheme}: GnRH deficiency gives low gonadotrophins and a low steroid (LH ${kLh}, FSH ${kFsh}, E2 ${kE2})`);

  await scenario("pump");
  ok(near(await num("xLh"), 5, .3) && near(await num("xFsh"), 5, .3) && near(await num("xSteroid"), 250, 15),
    `${scheme}: a pulsatile pump brings the axis back to normal`);

  await scenario("agonist");
  const fLh = await num("xLh"), fT = await num("xSteroid"), fItt = await num("xItt");
  ok(fLh > base0.lh * 1.15 && fT > base0.testo * 1.08 && fItt > base0.itt * 1.08,
    `${scheme}: a GnRH agonist flares in the first week (LH ${fLh} against ${base0.lh}, testosterone ${fT} against ${base0.testo}, inside the testis ${fItt} against ${base0.itt})`);
  await setWeek(12);
  const cT = await num("xSteroid"), cItt = await num("xItt"), cRec = await num("xRecep");
  ok(cT < 4 && cItt < 250 && cRec < 10, `${scheme}: by week 12 it has taken the testis to near-castrate levels (testosterone ${cT}, inside the testis ${cItt}, receptors ${cRec}%)`);
  ok(await bar() === 1, `${scheme}: the week on the chart is a view, not a change`);

  await scenario("steroids");
  const sT = await num("xSteroid"), sItt = await num("xItt"), sSp = await num("xSperm"), sLh = await num("xLh");
  ok(sT > 40 && sLh < 2, `${scheme}: testosterone from outside is high in the blood with LH suppressed (${sT} nmol/L, LH ${sLh})`);
  ok(sItt < 400 && sSp < 110, `${scheme}: inside the testis it collapses and sperm output falls (${sItt} nmol/L, ${sSp} million a day)`);

  await scenario("primary");
  const pLh = await num("xLh"), pFsh = await num("xFsh");
  ok(pLh > 10 && pFsh > pLh, `${scheme}: a failing gonad raises LH and FSH, FSH furthest (LH ${pLh}, FSH ${pFsh})`);

  await scenario("fast");
  const r1 = (await num("xLh")) / (await num("xFsh"));
  await reset();
  const r0 = (await num("xLh")) / (await num("xFsh"));
  ok(r1 > r0 * 1.2, `${scheme}: faster pulses raise LH against FSH (ratio ${r1.toFixed(2)} against ${r0.toFixed(2)})`);
  ok(await bar() === 0 && !(await pg.evaluate(() => location.search)).includes("gnrh="),
    `${scheme}: "Reset all" returns the page to the healthy default`);

  /* ---- the cycle, day by day ---- */
  await setSex("f");
  const cyDay = async d => { await pg.evaluate(d => { const n = document.getElementById("sDay"); n.value = d; n.dispatchEvent(new Event("input", { bubbles: true })); }, d); await pg.waitForTimeout(350); };
  const cyPhase = async () => (await ro("cPhase")).trim();
  await cyDay(1);
  ok((await cyPhase()).length > 3 && (await cyPhase()).toLowerCase().includes("period"), `${scheme}: day 1 is the period (${await cyPhase()})`);
  const len = await num("cLen");
  ok(len >= 26 && len <= 30, `${scheme}: the model's cycles are 26–30 days long (${len})`);
  await cyDay(8);
  const d8 = { lining: await num("cLining"), foll: await num("cFoll"), e2: await num("cE2") };
  ok(d8.lining > 3 && d8.lining < 8 && d8.foll > 8, `${scheme}: by day 8 the lining is rebuilding and a follicle is ahead (${d8.lining} mm, ${d8.foll} mm)`);
  await cyDay(14);
  const d14 = { lh: await num("cLh"), e2: await num("cE2"), foll: await num("cFoll") };
  ok(d14.lh > 30 && d14.e2 > 800 && d14.foll > 18, `${scheme}: the surge fires around day 14 with a ripe follicle (LH ${d14.lh}, oestradiol ${d14.e2}, follicle ${d14.foll} mm)`);
  await cyDay(21);
  const d21 = { p4: await num("cP4"), temp: await num("cTemp"), lining: await num("cLining") };
  ok(d21.p4 > 40 && d21.temp > 36.8 && d21.lining > 12,
    `${scheme}: the corpus luteum makes progesterone, warms the body and matures the lining (${d21.p4} nmol/L, ${d21.temp} °C, ${d21.lining} mm)`);
  ok(await bar() === 0, `${scheme}: the day on screen is a view, not a change`);

  await scenario("pcos");
  ok((await ro("cLen")).includes("no periods") && await num("cFoll") < 10 && (await num("cLh")) > (await num("cFsh")),
    `${scheme}: polycystic ovaries arrest the follicles and stop the periods (biggest ${await num("cFoll")} mm, LH ${await num("cLh")} against FSH ${await num("cFsh")})`);
  await scenario("fha");
  ok((await ro("cLen")).includes("no periods") && await num("cLh") < 3 && await num("cE2") < 120,
    `${scheme}: too little energy stops the cycle with a low LH (${await num("cLh")} IU/L, oestradiol ${await num("cE2")})`);
  await scenario("menopause");
  ok((await ro("cLen")).includes("no periods") && await num("cFsh") > 25,
    `${scheme}: the menopause leaves no follicles and a high FSH (${await num("cFsh")} IU/L)`);
  await scenario("pregnancy");
  await cyDay(40);
  ok(await num("cP4") > 25 && (await ro("cLen")).includes("no periods"),
    `${scheme}: hCG rescues the corpus luteum, so progesterone holds and no period comes (${await num("cP4")} nmol/L on day 40)`);
  await reset();

  /* ---- the production line ---- */
  await setSex("m");
  const spDay = async d => { await pg.evaluate(d => { const n = document.getElementById("sSd"); n.value = d; n.dispatchEvent(new Event("input", { bubbles: true })); }, d); await pg.waitForTimeout(350); };
  ok(near(await num("sMade"), 150, 5) && await num("sConc") > 60 && near(await num("sVol"), 20, 1),
    `${scheme}: a healthy testis makes ~150 million a day at ~80 million/mL (${await num("sMade")}, ${await num("sConc")})`);
  ok(await bar() === 0, `${scheme}: the day since the change is a view, not a change`);

  await scenario("varicocele");
  await spDay(0);
  const v0 = await num("sMade");
  await spDay(120);
  const v120 = await num("sMade"), vConc = await num("sConc");
  ok(near(v0, 150, 6) && v120 < .6 * v0, `${scheme}: a warmer scrotum shows nothing on the day and a halved output a cycle later (${v0} then ${v120})`);

  await scenario("vasectomy");
  await spDay(120);
  const vas = { made: await num("sMade"), conc: await num("sConc"), testo: await num("xSteroid") };
  ok(near(vas.made, 150, 6) && vas.conc < 1, `${scheme}: a vasectomy leaves production untouched and clears the sample (${vas.made} million a day, ${vas.conc} M/mL)`);
  ok(near(vas.testo, 20, 4), `${scheme}: and leaves testosterone where it was (${vas.testo} nmol/L)`);

  await scenario("klinefelter");
  ok(await num("sConc") < 1 && await num("sVol") < 8 && await num("xFsh") > 8,
    `${scheme}: Klinefelter syndrome gives small testes, no sperm and a high FSH (${await num("sVol")} mL, ${await num("sConc")} M/mL, FSH ${await num("xFsh")})`);
  await reset();
  ok(await pg.evaluate(() => document.getElementById("sperm").hidden) === true && await pg.evaluate(() => document.getElementById("cycle").hidden) === false,
    `${scheme}: the cycle belongs to the female view and the production line to the male`);

  /* ---- every drawn part opens the inspector, and every part in the content is drawn ---- */
  const seen = new Set(), empty = [];
  for (const sex of ["f", "m"]){
    await setSex(sex);
    for (const [sec, sel] of [["anatomy", "#reproFig"], ["axis", "#axisFig"]]){
      for (const id of await drawn(sel)){
        seen.add(id);
        const len = await pg.evaluate(([sec, id]) => { OrganPage.select(sec, id); const box = document.querySelector("#" + sec + " [data-inspector]"); return box ? box.textContent.trim().length : 0; }, [sec, id]);
        if (len < 120) empty.push(`${sex}:${sec}:${id}`);
      }
    }
  }
  ok(!empty.length, `${scheme}: every drawn part opens the inspector${empty.length ? " — empty: " + empty.join(", ") : ""}`);
  const all = await pg.evaluate(() => Object.keys(OrganPage.CONTENT.parts));
  const undrawn = all.filter(id => !seen.has(id));
  ok(!undrawn.length, `${scheme}: every part in the content is drawn${undrawn.length ? " — missing: " + undrawn.join(", ") : ""}`);

  /* ---- the reading levels and the parts of the day ---- */
  for (const lvl of ["ms", "hs", "college", "phd"]){ await pg.click(`[data-controls] [data-v="${lvl}"]`); await pg.waitForTimeout(120); }
  for (const ph of ["sleep", "rest", "meal", "exercise"]){ await pg.click(`[data-controls] [data-v="${ph}"]`); await pg.waitForTimeout(120); }
  const now = await pg.evaluate(() => document.querySelector("#anatNow").textContent.trim().length);
  ok(now > 80, `${scheme}: the "right now" text is written at every level and phase`);
  ok(!errs.length, `${scheme}: no console errors${errs.length ? " — " + errs.join(" | ") : ""}`);
  await pg.close();
}
await b.close();
server.close();
console.log(fails ? `\n${fails} problem(s)` : "\nThe reproductive organs page works.");
process.exit(fails ? 1 : 0);
