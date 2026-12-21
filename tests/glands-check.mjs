#!/usr/bin/env node
/* Headless check of the endocrine glands page's controls and models (Playwright + Chromium):
     node tests/glands-check.mjs
   In light and dark mode it checks that:
     - every switch (cabergoline, a cortisol-making adenoma, fludrocortisone, a phaeochromocytoma)
       puts exactly one change in the changes bar and switches back, and "stop the prednisolone"
       does nothing until prednisolone is set;
     - every tumour type cycles and returns to healthy, and the readouts' sex and the thyroid's
       week are views, not changes;
     - the models give the textbook patterns: a prolactinoma's prolactin far above the stalk-effect
       range and cabergoline bringing it back; a macroadenoma with field loss and a low free T4
       without a high TSH (central hypothyroidism); Hashimoto's with a high TSH that levothyroxine
       brings back into range; Graves' disease with a suppressed TSH that stays suppressed six weeks
       into carbimazole although free T4 is back in range; iodine lack enlarging the gland;
       Addison's disease with a high ACTH, low sodium, high potassium and a failed Synacthen test;
       Cushing's disease failing the dexamethasone test; prednisolone stopped after 12 weeks
       failing the Synacthen test;
     - the reading levels and parts of the day switch without errors, every part of the figures
       opens the inspector, every figure part has content at four levels and every content part
       is drawn;
   and that the page raises no console errors. It serves the repository on a local port itself.
   Needs the playwright package. */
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
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
for (const scheme of ['light', 'dark']){
  const pg = await b.newPage({ viewport: { width: 1280, height: 900 }, colorScheme: scheme });
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto(`${base}organs/glands.html`); await pg.waitForTimeout(1200);
  const bar = async () => pg.evaluate(() => [...document.querySelectorAll('.op-alter .alt-list li')].length);
  const num = async k => parseFloat((await pg.evaluate(k => document.querySelector(`[data-ro="${k}"]`).childNodes[0].textContent, k)).replace(/,/g, '').replace('<', ''));
  const setR = async (id, v) => { await pg.evaluate(([id, v]) => { const n = document.getElementById(id); n.value = v; n.dispatchEvent(new Event('input', { bubbles: true })); }, [id, v]); await pg.waitForTimeout(250); };
  const reset = async () => { const r = await pg.$('[data-alt-reset]'); if (r){ await r.click(); await pg.waitForTimeout(250); } };
  /* switches */
  for (const id of ['tCab', 'tAdrAd', 'tFludro', 'tPhaeo']){
    await pg.click('#' + id); await pg.waitForTimeout(250);
    ok(await bar() === 1, `${scheme}: ${id} registers one change`);
    await pg.click('#' + id); await pg.waitForTimeout(150);
    ok(await bar() === 0, `${scheme}: ${id} toggles back`);
  }
  ok(await pg.isDisabled('#tStop'), `${scheme}: "stop the prednisolone" is off without prednisolone`);
  /* tumour types, then views */
  for (const v of ['nf', 'prl', 'gh', 'acth', 'none']){ await pg.click(`#pitType [data-v="${v}"]`); await pg.waitForTimeout(200); }
  ok(await bar() === 0, `${scheme}: the tumour types cycle and return to healthy`);
  await pg.click('#sexChoice [data-v="f"]'); await setR('sWeek', 12);
  ok(await bar() === 0, `${scheme}: the readouts' sex and the week are views`);
  await pg.click('#sexChoice [data-v="m"]'); await setR('sWeek', 6);
  /* the pituitary */
  await pg.click('#pitType [data-v="prl"]'); await setR('sSize', 8);
  const prl = await num('pPrl'); ok(prl > 2000, `${scheme}: an 8 mm prolactinoma raises prolactin above the stalk-effect range (${prl})`);
  await pg.click('#tCab'); await pg.waitForTimeout(250);
  const prlC = await num('pPrl'); ok(prlC < 500, `${scheme}: cabergoline brings it back (${prlC})`);
  await reset();
  await pg.click('#pitType [data-v="nf"]'); await setR('sSize', 28);
  const ft4m = await num('pFt4'), tshm = await num('pTsh'), fld = await num('pField');
  ok(ft4m < 12 && tshm < 4.2 && fld > 20, `${scheme}: a 28 mm macroadenoma gives central hypothyroidism and field loss (FT4 ${ft4m}, TSH ${tshm}, field ${fld}%)`);
  await reset();
  /* the thyroid */
  await setR('sThy', 10); const tshH = await num('tTSH'), ft4H = await num('tFT4');
  ok(tshH > 10 && ft4H < 12, `${scheme}: Hashimoto's raises TSH and lowers free T4 (${tshH}, ${ft4H})`);
  await setR('sLt4', 100); const tshT = await num('tTSH'), ft4T = await num('tFT4');
  ok(tshT < 4.2 && ft4T > 12, `${scheme}: levothyroxine 100 µg brings them back by week 6 (${tshT}, ${ft4T})`);
  await reset();
  await setR('sTrab', 10); const tshG = await num('tTSH'), ft4G = await num('tFT4');
  ok(tshG < .1 && ft4G > 22, `${scheme}: Graves' disease suppresses TSH and raises free T4 (${tshG}, ${ft4G})`);
  await setR('sCbz', 30); await setR('sWeek', 6); const tshC = await num('tTSH'), ft4C = await num('tFT4');
  ok(tshC < .27 && ft4C < 22 && ft4C > 10, `${scheme}: six weeks into carbimazole free T4 is in range and TSH still suppressed (${tshC}, ${ft4C})`);
  await reset();
  await setR('sIod', 30); const vol = await num('tVol');
  ok(vol > 18, `${scheme}: iodine lack enlarges the thyroid (${vol} mL)`);
  await reset();
  /* the adrenals */
  await setR('sAdr', 5); const acth = await num('cActh'), na = await num('cNa'), k = await num('cK'), sst = await num('cSst');
  ok(acth > 60 && na < 135 && k > 5 && sst < 430, `${scheme}: Addison's disease (ACTH ${acth}, Na ${na}, K ${k}, Synacthen ${sst})`);
  await pg.click('#tFludro'); await setR('sHc', 20); const naR = await num('cNa'), kR = await num('cK');
  ok(naR >= 135 && kR <= 5.3, `${scheme}: replacement restores sodium and potassium (${naR}, ${kR})`);
  await reset();
  await pg.click('#pitType [data-v="acth"]'); await setR('sSize', 6);
  const dst = await pg.evaluate(() => window.__glands.Sim.X.dst);
  ok(dst > 50, `${scheme}: Cushing's disease fails the dexamethasone test (${Math.round(dst)} nmol/L)`);
  await reset();
  await setR('sPred', 20); ok(!(await pg.isDisabled('#tStop')), `${scheme}: "stop" is available with prednisolone`);
  await pg.click('#tStop'); await pg.waitForTimeout(250);
  const c9 = await num('cC9'), sstP = await num('cSst');
  ok(await bar() === 1 && c9 < 150 && sstP < 430, `${scheme}: prednisolone stopped after 12 weeks (one change; 9 a.m. cortisol ${c9}, Synacthen ${sstP})`);
  await reset();
  ok(await bar() === 0, `${scheme}: reset clears everything`);
  /* labels and the week time-lapse */
  for (const id of ['labA', 'labP', 'labT', 'labR']){ await pg.click('#' + id); await pg.click('#' + id); }
  await pg.click('#tWeekPlay'); await pg.waitForTimeout(800); await pg.click('#tWeekPlay');
  /* levels and phases */
  for (const lv of ['ms', 'college', 'phd', 'hs']){ await pg.click(`.op-ctrls [data-v="${lv}"]`); await pg.waitForTimeout(250); }
  for (const ph of ['sleep', 'meal', 'exercise', 'rest']){ await pg.click(`.op-ctrls [data-v="${ph}"]`); await pg.waitForTimeout(400); }
  /* parts: the healthy figures, then with a tumour and a phaeochromocytoma so every optional part is drawn */
  const drawn = () => pg.evaluate(() => [...new Set([...document.querySelectorAll('[data-part]')].map(n => n.dataset.part))]);
  const healthy = await drawn();
  await pg.click('#pitType [data-v="nf"]'); await setR('sSize', 20); await pg.click('#tPhaeo'); await pg.waitForTimeout(300);
  const content = await pg.evaluate(() => JSON.parse(document.getElementById('organ-content').textContent));
  const used = [...new Set([...healthy, ...await drawn()])];
  for (const p of used){ await pg.evaluate(p => { const n = document.querySelector(`[data-part="${p}"]`); if (n) n.dispatchEvent(new MouseEvent('click', { bubbles: true })); }, p); }
  const insp = await pg.textContent('#anatomy [data-inspector]');
  ok(insp.length > 50, `${scheme}: ${used.length} parts click into the inspectors`);
  const missing = used.filter(p => !content.parts[p]); ok(!missing.length, `${scheme}: every figure part has content (${missing.join(',')})`);
  const unused = Object.keys(content.parts).filter(p => !used.includes(p)); ok(!unused.length, `${scheme}: every content part is in a figure (${unused.join(',')})`);
  const lv4 = Object.entries(content.parts).filter(([, p]) => !['ms', 'hs', 'college', 'phd'].every(l => p[l])).map(([k]) => k); ok(!lv4.length, `${scheme}: parts have four levels (${lv4})`);
  ok(!errs.length, `${scheme}: no console errors ${errs.slice(0, 3).join(' | ')}`);
  await pg.close();
}
await b.close();
server.close();
console.log(fails ? `\n${fails} problem(s)` : "\nEvery control on the endocrine glands page works.");
process.exit(fails ? 1 : 0);
