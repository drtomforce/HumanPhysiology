#!/usr/bin/env node
/* Headless check of the spleen & lymph nodes page (Playwright + Chromium):
     node tests/spleen-check.mjs
   In light and dark mode it checks that:
     - the three anatomy views (the spleen, a lymph node, the lymphatic tree) draw, are a
       view and not a change, and that every part drawn opens the inspector, and every part
       in the content is drawn in one of the views, the slits, recirculation or germinal-centre figure;
     - the healthy reference is what the textbooks give: red cells live ~120 days,
       haemoglobin 150 g/L, reticulocytes ~1%, bilirubin ~10 µmol/L, platelets ~250 × 10⁹/L
       with about a third pooled in an 11 cm spleen, ~2.4 million red cells replaced a second;
     - the slit model gives the textbook patterns: spherocytosis shortens survival with a
       raised reticulocyte count and bilirubin and an enlarged spleen, worse as more membrane
       is lost; splenectomy cures its anaemia while a healthy person's survival is unchanged,
       the platelets rise by about half and Howell–Jolly bodies appear; sickle cell disease
       gives a survival of weeks and a haemoglobin of ~60–90 g/L; a 20 cm spleen pools
       platelets below 150 × 10⁹/L; falciparum malaria shortens survival, and
       without a spleen fewer red cells are cleared (while the parasites go unchecked);
     - the recirculation model matches the textbooks: a lymphocyte spends about half an
       hour in the blood and most of a day in a node, makes one or two circuits a day, and
       only a few per cent of the pool is in the blood; fingolimod traps cells in the nodes
       and cuts the blood count to about a quarter; poor HEV entry does the opposite; and
       removing the spleen closes its route;
     - the germinal-centre model matches the textbooks: it forms from day 4, peaks in the
       second week with a few thousand B cells, and mean affinity improves ~10-30-fold by
       day 14 and more by day 21, with memory B cells made early and plasma cells later;
       without T-cell help (CD40L) no germinal centre forms and nothing is switched to IgG;
       without AID it grows larger but affinity barely improves and nothing switches; a high
       antigen dose selects less well and a low dose better (Eisen & Siskind); the day is a
       view, not a change;
     - the day follows the body: lymph flow ~1.2 mL/min at rest, ~3× in the run, a smaller
       spleen in the run, and the most blood lymphocytes at night;
     - every control registers exactly one change, and "Reset all" returns to healthy;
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
  console.log(`— ${scheme} mode`);
  const pg = await b.newPage({ viewport: { width: 1280, height: 900 }, colorScheme: scheme });
  const errs = []; pg.on("pageerror", e => errs.push(e.message)); pg.on("console", m => { if (m.type() === "error" && !/fonts\.g|ERR_|net::/.test(m.text())) errs.push(m.text()); });
  await pg.goto(`${base}organs/spleen.html?hour=10.5`);
  await pg.waitForTimeout(1000);
  const num = async k => parseFloat((await pg.evaluate(k => { const n = document.querySelector(`[data-ro="${k}"]`); return n ? n.childNodes[0].textContent : ""; }, k)).replace(/,/g, ""));
  const items = () => pg.$$eval(".alt-go", n => n.length);

  /* the views and the parts */
  const drawn = new Set();
  for (const v of ["spleen", "node", "tree"]){
    await pg.click(`#viewSeg [data-v="${v}"]`);
    await pg.waitForTimeout(250);
    const parts = await pg.$$eval("#anatFig [data-part]", ns => [...new Set(ns.map(n => n.dataset.part))]);
    parts.forEach(p => drawn.add(p));
    ok(parts.length >= 7, `${v} view draws ${parts.length} parts`);
    ok(await items() === 0, `${v} view is a view, not a change`);
  }
  for (const sel of ["#slitFig", "#recircFig", "#gcFig"]) (await pg.$$eval(`${sel} [data-part]`, ns => ns.map(n => n.dataset.part))).forEach(p => drawn.add(p));
  const content = await pg.evaluate(() => Object.keys(OrganPage.get("parts")));
  const missing = content.filter(p => !drawn.has(p)), unknown = [...drawn].filter(p => !content.includes(p));
  ok(!missing.length, `every part in the content is drawn${missing.length ? ": missing " + missing.join(", ") : ""}`);
  ok(!unknown.length, `every drawn part has text${unknown.length ? ": unknown " + unknown.join(", ") : ""}`);
  await pg.click(`#viewSeg [data-v="spleen"]`); await pg.waitForTimeout(200);
  await pg.click("#spleen3dFlat");   // the page opens in 3D
  await pg.click('#anatFig [data-part="follicle"]', { force: true });
  ok(/follicle/i.test(await pg.$eval("#anatomy [data-inspector]", n => n.textContent)), "tapping a part opens the inspector");

  /* the healthy reference */
  const H = await pg.evaluate(() => { const R = __spleen.filt(__spleen.P); return { life: R.life, hb: R.hb, retic: R.retic, bili: R.bili, plt: R.plt, pool: R.pool, len: R.lenEff, rbc: R.rbcPerSec }; });
  ok(near(H.life, 120, 1.5) && near(H.hb, 150, 1), `healthy red cells live ${H.life.toFixed(0)} days with Hb ${H.hb.toFixed(0)} g/L`);
  ok(near(H.retic, 1, .3) && near(H.bili, 10, 2), `healthy reticulocytes ${H.retic.toFixed(1)}%, bilirubin ${H.bili.toFixed(0)} µmol/L`);
  ok(near(H.plt, 250, 10) && near(H.pool, 33, 3) && near(H.len, 11, .5), `healthy platelets ${H.plt.toFixed(0)} with ${H.pool.toFixed(0)}% pooled in an ${H.len.toFixed(0)} cm spleen`);
  ok(near(H.rbc, 2.4, .3), `${H.rbc.toFixed(1)} million red cells replaced a second`);

  /* the model's patterns */
  const run = p => pg.evaluate(p => { const r = __spleen.filt({ hs: 0, gene: "normal", para: 0, len: 11, splx: false, ...p }); return { life: r.life, hb: r.hb, retic: r.retic, bili: r.bili, plt: r.plt, len: r.lenEff, hj: r.hj }; }, p);
  const hs4 = await run({ hs: 4 }), hs8 = await run({ hs: 8 }), hs8x = await run({ hs: 8, splx: true }), sx = await run({ splx: true });
  ok(hs8.life < 30 && hs8.retic > 4 && hs8.bili > 21 && hs8.len > 13 && hs8.hb < 115 && hs8.hb > 80, `moderate spherocytosis: survival ${hs8.life.toFixed(0)} d, Hb ${hs8.hb.toFixed(0)}, retic ${hs8.retic.toFixed(1)}%, bilirubin ${hs8.bili.toFixed(0)}, spleen ${hs8.len.toFixed(0)} cm`);
  ok(hs4.life > hs8.life && hs4.hb > hs8.hb, "less membrane lost, milder disease");
  ok(hs8x.hb > 140 && hs8x.life > 100, `splenectomy cures the anaemia of spherocytosis (Hb ${hs8x.hb.toFixed(0)})`);
  ok(near(sx.life, H.life, 2) && near(sx.hb, H.hb, 1) && sx.plt > H.plt * 1.4 && sx.hj && !(await run({})).hj, `splenectomy in health: survival ${sx.life.toFixed(0)} d, platelets ${sx.plt.toFixed(0)}, Howell–Jolly bodies seen`);
  const sc = await run({ gene: "sickle", len: 4 });
  ok(sc.life < 35 && sc.hb >= 60 && sc.hb <= 92 && sc.hj, `sickle cell disease (adult): survival ${sc.life.toFixed(0)} d, Hb ${sc.hb.toFixed(0)}, functionally asplenic`);
  const big = await run({ len: 20 });
  ok(big.plt < 150 && big.hb < H.hb && near(big.life, H.life, 3), `a 20 cm spleen: platelets ${big.plt.toFixed(0)}, Hb ${big.hb.toFixed(0)}, normal survival`);
  const mal = await run({ para: 5, len: 14 }), malx = await run({ para: 5, splx: true });
  ok(mal.life < 40 && mal.hb < 120 && mal.bili > 21, `falciparum malaria: survival ${mal.life.toFixed(0)} d, Hb ${mal.hb.toFixed(0)}`);
  ok(malx.life > mal.life, "without a spleen fewer red cells are cleared in malaria (and the parasites go unchecked)");

  /* the day */
  const D = await pg.evaluate(() => ({ rest: __spleen.dayAt(10.5), run: __spleen.dayAt(17.6), night: __spleen.dayAt(1), meal: __spleen.dayAt(14.3) }));
  ok(near(D.rest.lymph, 1.2, .1) && D.run.lymph > 3 * D.rest.lymph * .85 && D.night.lymph < D.rest.lymph && D.meal.lymph > D.rest.lymph, `lymph flow ${D.night.lymph.toFixed(1)} asleep, ${D.rest.lymph.toFixed(1)} at rest, ${D.meal.lymph.toFixed(1)} after lunch, ${D.run.lymph.toFixed(1)} mL/min in the run`);
  ok(D.run.spleen < .8 && D.rest.spleen === 1, `the spleen contracts to ${Math.round(D.run.spleen * 100)}% in the run`);
  ok(D.night.lc > D.rest.lc, `blood lymphocytes ${D.night.lc.toFixed(1)} at night against ${D.rest.lc.toFixed(1)} × 10⁹/L mid-morning`);

  /* recirculation */
  const rec = async p => pg.evaluate(p => {
    const day = __spleen.recircAt({ hev: 100, fing: 0, ...p }, p.spl === undefined ? 1 : p.spl);
    const r = day[Math.round(9.5 / .5)];
    return { B: r.B, N: r.N, S: r.S, node: r.node, blood: r.blood, circ: r.circ };
  }, p);
  const rh = await rec({});
  ok(near(rh.blood, 30, 6) && near(rh.node, 18, 2), `a circuit: ${rh.blood.toFixed(0)} min in the blood, ${rh.node.toFixed(0)} h in a node`);
  ok(near(rh.circ, 1.5, .6) && rh.B < .08 && rh.N > .5, `${rh.circ.toFixed(1)} circuits a day, ${(100 * rh.B).toFixed(0)}% of the pool in the blood and ${(100 * rh.N).toFixed(0)}% in the nodes`);
  const lcAt = async (h, p) => pg.evaluate(([h, p]) => { Object.assign(__spleen.P, { hev: 100, fing: 0 }, p); __spleen.Rec.F = __spleen.recircAt(__spleen.P, __spleen.splenicFn()); return __spleen.lcAt(h).lc; }, [h, p]);
  const lcH = await lcAt(9.5, {}), lcF = await lcAt(9.5, { fing: 100 }), lcE = await lcAt(9.5, { hev: 20 }), lcN = await lcAt(1, {});
  ok(lcF / lcH > .15 && lcF / lcH < .4, `fingolimod cuts the blood count to ${Math.round(100 * lcF / lcH)}% (${lcF.toFixed(1)} × 10⁹/L)`);
  ok(lcE > lcH * 1.5, `poor entry into the nodes raises the count to ${lcE.toFixed(1)} × 10⁹/L`);
  ok(lcN > lcH, `blood lymphocytes ${lcN.toFixed(1)} at night against ${lcH.toFixed(1)} × 10⁹/L mid-morning`);
  await pg.evaluate(() => Object.assign(__spleen.P, { hev: 100, fing: 0 }));
  const recF = await rec({ fing: 100 }), recX = await rec({ spl: 0 });
  ok(recF.N > rh.N && recF.node > rh.node * 3, `fingolimod holds ${(100 * recF.N).toFixed(0)}% of the pool in the nodes`);
  ok(recX.S === 0 && recX.N > rh.N && recX.blood > rh.blood, `without a spleen the splenic route closes and each circuit is slower (${recX.blood.toFixed(0)} min in the blood)`);

  /* the germinal centre */
  const gc = p => pg.evaluate(p => {
    const run = __spleen.gcRun({ tfh: 100, aid: 100, ag: 100, ...p }), at = d => run[Math.round(d / .5)];
    const peak = run.reduce((a, s) => s.N > a.N ? s : a, run[0]);
    const memEarly = run.filter(s => s.t <= 10).reduce((a, s) => a + s.mem, 0), pcEarly = run.filter(s => s.t <= 10).reduce((a, s) => a + s.pc, 0);
    const memLate = run.filter(s => s.t > 14).reduce((a, s) => a + s.mem, 0), pcLate = run.filter(s => s.t > 14).reduce((a, s) => a + s.pc, 0);
    return { n3: at(3).N, n14: at(14).N, peakN: peak.N, peakT: peak.t, g14: __spleen.KD_SEED / at(14).kd, g21: __spleen.KD_SEED / at(21).kd, kd4: at(4.5).kd,
      sw: at(21).sw, mem: at(21).memT, pc: at(21).pcT, memEarly, pcEarly, memLate, pcLate };
  }, p);
  const gh = await gc({});
  ok(gh.n3 === 0 && gh.peakT >= 7 && gh.peakT <= 14 && gh.peakN > 2000 && gh.peakN < 8000, `a germinal centre forms after day 4 and peaks at ${Math.round(gh.peakN)} B cells on day ${gh.peakT}`);
  ok(gh.kd4 > 500 && gh.kd4 < 1500, `founders bind with Kd ~${Math.round(gh.kd4)} nM`);
  ok(gh.g14 > 8 && gh.g14 < 30 && gh.g21 > gh.g14 && gh.g21 < 150, `affinity ${gh.g14.toFixed(0)}-fold better by day 14 and ${gh.g21.toFixed(0)}-fold by day 21`);
  ok(gh.memEarly > gh.pcEarly && gh.pcLate > gh.memLate, "memory B cells leave mostly early, plasma cells mostly late");
  const gT = await gc({ tfh: 0 }), gA = await gc({ aid: 0 }), gBig = await gc({ ag: 400 }), gLow = await gc({ ag: 25 });
  ok(gT.peakN === 0 && gT.mem === 0 && gT.sw === 0 && gT.pc > 0, `no T-cell help: no germinal centre, no memory, no IgG, only ${Math.round(gT.pc)} extrafollicular plasma cells`);
  ok(gA.n14 > gh.n14 * 1.2 && gA.g14 < 4 && gA.sw === 0, `no AID: a larger germinal centre (${Math.round(gA.n14)} cells) but affinity only ${gA.g14.toFixed(1)}-fold better and nothing switched`);
  ok(gBig.g14 < gh.g14 * .7 && gLow.g14 > gh.g14 * 1.2, `antigen dose: ${gLow.g14.toFixed(0)}-fold at a quarter, ${gh.g14.toFixed(0)} at full, ${gBig.g14.toFixed(0)} at four times`);

  /* the controls and the changes bar */
  const setRange = (sel, v) => pg.$eval(sel, (n, v) => { n.value = v; n.dispatchEvent(new Event("input", { bubbles: true })); }, v);
  await setRange("#sHs", 6); await pg.waitForTimeout(150);
  ok(await items() === 1 && await num("sLife") < 60, `membrane lost: one change, lifespan ${await num("sLife")} days`);
  await pg.click('#geneSeg [data-v="sickle"]'); await pg.waitForTimeout(150);
  await setRange("#sPara", 3); await setRange("#sLenC", 16); await pg.click("#splxB"); await pg.waitForTimeout(200);
  await setRange("#rFing", 100); await setRange("#rHev", 50); await pg.waitForTimeout(200);
  await setRange("#gDay", 7); await pg.waitForTimeout(150);
  ok(await items() === 7, `the germinal centre's day is a view, not a change (${await items()})`);
  await setRange("#gTfh", 50); await setRange("#gAid", 30); await setRange("#gAg", 200); await pg.waitForTimeout(200);
  ok(await items() === 10, `ten controls, ten changes (${await items()})`);
  await pg.click("[data-alt-reset]"); await pg.waitForTimeout(300);
  ok(await items() === 0 && await num("sLife") === 120 && await num("sHb") === 150 && near(await num("rLc"), 1.8, .2) && await num("gSw") > 20 && !(await pg.$$eval("#gcRO .ro", n => n.map(x => x.textContent).join(""))).match(/[▲▼]/), "Reset all returns to the healthy page");
  await pg.click("#gPlay"); await pg.waitForTimeout(1200);
  const playDay = await pg.evaluate(() => __spleen.V.gday);
  ok(playDay > 7 && await items() === 0, `playing the three weeks moves the day (${playDay.toFixed(1)}) without a change`);
  await pg.click("#gPlay");

  /* levels and phases */
  for (const l of ["ms", "hs", "college", "phd"]) { await pg.evaluate(l => OrganPage.set({ level: l }), l); await pg.waitForTimeout(80); }
  for (const p of ["sleep", "meal", "exercise", "rest"]) { await pg.click(`[data-controls] [data-v="${p}"]`); await pg.waitForTimeout(120); }
  const txt = await pg.evaluate(() => document.querySelector("main").innerText);
  ok(!/undefined|\[object|\{\w+\}/.test(txt.replace(/\?live=<system>/g, "")), "no unfilled text at any level");
  ok(!errs.length, `no console errors${errs.length ? ": " + errs.join(" | ") : ""}`);
  await pg.close();
}
await b.close(); server.close();
console.log(fails ? `\n${fails} check(s) failed` : "\nAll spleen checks pass.");
process.exit(fails ? 1 : 0);
