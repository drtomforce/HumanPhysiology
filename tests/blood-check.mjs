#!/usr/bin/env node
/* Headless check of the blood & vessels page's controls and models (Playwright + Chromium):
     node tests/blood-check.mjs
   In light and dark mode it checks that:
     - every slider and switch puts exactly one change in the changes bar and switches back,
       and the time on the standing-up clock and the transfusion pair are views, not changes;
     - the models give the textbook patterns: a litre lost gives a fast pulse with the pressure
       held; 1.5 L (class III) gives a bigger rise and a falling pressure on standing; anaemia raises
       the cardiac output while the oxygen delivered falls; no baroreflex drops the pressure on
       standing; a 70% stenosis leaves the calf short of blood on walking but not at rest;
       failed valves, a raised venous pressure and blocked lymph swell the ankle;
       the blood-group table is right (O- gives to everyone, AB+ takes from everyone);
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
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
for (const scheme of ['light', 'dark']){
  const pg = await b.newPage({ viewport: { width: 1280, height: 900 }, colorScheme: scheme });
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto(`${base}organs/blood.html`); await pg.waitForTimeout(1200);
  const bar = async () => pg.evaluate(() => [...document.querySelectorAll('.op-alter .alt-list li')].length);
  const num = async k => parseFloat((await pg.evaluate(k => document.querySelector(`[data-ro="${k}"]`).childNodes[0].textContent, k)).replace(/,/g, '').split('/')[0]);
  const setR = async (id, v) => { await pg.evaluate(([id, v]) => { const n = document.getElementById(id); n.value = v; n.dispatchEvent(new Event('input', { bubbles: true })); }, [id, v]); await pg.waitForTimeout(300); };
  const reset = async () => { const r = await pg.$('[data-alt-reset]'); if (r){ await r.click(); await pg.waitForTimeout(300); } };
  /* every slider: one change, and back */
  for (const [id, to, back] of [['sLoss', 700, 0], ['sTx', 2, 0], ['sHb', 100, 150], ['sBaro', 50, 100], ['sTone', 120, 100], ['sAge', 60, 35], ['sRad', 80, 100], ['sSten', 40, 0], ['sAlb', 25, 40], ['sLeak', 30, 0], ['sLym', 50, 100], ['sRap', 10, 3]]){
    await setR(id, to); ok(await bar() === 1, `${scheme}: ${id} registers one change`);
    await setR(id, back); ok(await bar() === 0, `${scheme}: ${id} switches back`);
  }
  await pg.click('#tValves'); await pg.waitForTimeout(250); ok(await bar() === 1, `${scheme}: failed valves register one change`);
  await pg.click('#tValves'); await pg.waitForTimeout(250); ok(await bar() === 0, `${scheme}: valves switch back`);
  for (const v of ['stand', 'walk', 'lie']){ await pg.click(`#poseSeg [data-v="${v}"]`); await pg.waitForTimeout(250); }
  ok(await bar() === 0, `${scheme}: posture cycles and returns to healthy`);
  await setR('sTime', 60); await pg.selectOption('#aboRec', 'A+'); await pg.selectOption('#aboDon', 'B-');
  ok(await bar() === 0, `${scheme}: the clock and the blood groups are views`);
  /* blood groups */
  const fitsAll = await pg.evaluate(() => [...document.querySelectorAll('#aboTbl tr')].slice(1).map(r => [...r.querySelectorAll('td')].map(t => t.textContent)));
  ok(fitsAll.every(r => r[0] === '✓') && fitsAll[7].every(c => c === '✓'), `${scheme}: O- fits everyone and AB+ takes everyone`);
  ok(fitsAll[1][0] === '✓' && fitsAll[0][1] === '✗', `${scheme}: O+ can take O- but O- cannot take O+`);
  await pg.selectOption('#aboRec', 'O+'); await pg.selectOption('#aboDon', 'O-');
  /* the circulation */
  await setR('sTime', 180);
  const hr0 = await num('cHrL'), sbp0 = await num('cSbpS'), co0 = await num('cCo'), do0 = await num('cDo2');
  await setR('sLoss', 1000); const hr1 = await num('cHrL'), sb1 = await num('cSbpL');
  ok(hr1 > hr0 + 15 && sb1 > 90, `${scheme}: a litre lost gives a fast pulse with the pressure held (${hr1}, ${sb1})`);
  await setR('sLoss', 1500); const hr2 = await num('cHrL'), hrS = await num('cHrS');
  ok(hr2 > hr1 && hrS > 125, `${scheme}: 1.5 L lost: a faster pulse lying and over 125 standing (${hr2}, ${hrS})`);
  await setR('sLoss', 2200); const sbS = await num('cSbpS'); ok(sbS < 80, `${scheme}: 2.2 L lost collapses the pressure on standing (${sbS})`);
  await setR('sTx', 4); await setR('sLoss', 1500); const sbT = await num('cSbpS'); ok(sbT > 95, `${scheme}: four units of red cells restore it (${sbT})`);
  await reset();
  await setR('sHb', 70); const co1 = await num('cCo'), do1 = await num('cDo2');
  ok(co1 > co0 + 1 && do1 < do0 - 150, `${scheme}: anaemia raises the cardiac output (${co1}) and lowers the oxygen delivered (${do1})`);
  await reset();
  await setR('sBaro', 0); const sbN = await num('cSbpS'); ok(sbN < sbp0 - 25, `${scheme}: no baroreflex: the pressure falls on standing (${sbN} against ${sbp0})`);
  ok(await pg.evaluate(() => [...document.querySelectorAll('#cMsg .alert b')].some(b => /pressure falls/i.test(b.textContent))), `${scheme}: it is flagged as orthostatic hypotension`);
  await reset();
  /* the calf */
  await pg.click('#poseSeg [data-v="walk"]'); await setR('sSten', 70);
  const sup = await num('bSupply'); ok(sup < .9, `${scheme}: a 70% stenosis leaves the calf short on walking (${sup})`);
  await pg.click('#poseSeg [data-v="lie"]'); const supL = await num('bSupply'); ok(supL > .6, `${scheme}: the same stenosis is tolerated lying down (${supL})`);
  await setR('sSten', 88); const supC = await num('bSupply'); ok(supC < .5, `${scheme}: an 88% stenosis starves the foot at rest (${supC})`);
  await reset();
  await pg.click('#poseSeg [data-v="walk"]'); await pg.click('#tValves'); const swV = await num('bSwell'); ok(swV > 12, `${scheme}: failed valves swell the ankle on walking (${swV}%)`);
  await reset();
  await pg.click('#poseSeg [data-v="stand"]'); await setR('sRap', 15); const swH = await num('bSwell'); ok(swH > 30, `${scheme}: a high venous pressure swells the standing ankle (${swH}%)`);
  await reset();
  await pg.click('#poseSeg [data-v="stand"]'); await setR('sLym', 10); const swL = await num('bSwell'); ok(swL > 50, `${scheme}: blocked lymph swells it most (${swL}%)`);
  await reset();
  ok(await bar() === 0, `${scheme}: reset clears everything`);
  /* labels and the clock */
  for (const id of ['labA', 'labV', 'labC']){ await pg.click('#' + id); await pg.click('#' + id); }
  await pg.click('#tPlay'); await pg.waitForTimeout(800); await pg.click('#tPlay');
  for (const lv of ['ms', 'college', 'phd', 'hs']){ await pg.click(`.op-ctrls [data-v="${lv}"]`); await pg.waitForTimeout(250); }
  for (const ph of ['sleep', 'meal', 'exercise', 'rest']){ await pg.click(`.op-ctrls [data-v="${ph}"]`); await pg.waitForTimeout(400); }
  /* parts, with a stenosis so the plaque is drawn */
  const drawn = () => pg.evaluate(() => [...new Set([...document.querySelectorAll('[data-part]')].map(n => n.dataset.part))]);
  const healthy = await drawn();
  await setR('sSten', 50); await pg.waitForTimeout(300);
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
console.log(fails ? `\n${fails} problem(s)` : "\nEvery control on the blood & vessels page works.");
process.exit(fails ? 1 : 0);
