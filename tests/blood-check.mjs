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
     - the clotting models give the textbook patterns: haemophilia lengthens the aPTT and leaves the
       bleeding time normal, warfarin gives an INR near 3 and a cut that still stops (as does mild
       haemophilia or a blood thinner at 60%), few platelets lengthen the bleeding time
       with a normal INR and aPTT, aspirin lengthens it a little, a blood thinner lengthens the aPTT,
       low fibrinogen weakens the clot, and slow flow, a hurt wall and a clotting tendency multiply
       the risk of a leg vein clot (a blood thinner lowers it); the anaemia model tells iron deficiency
       (small cells, empty stores), B12 lack (large cells), haemolysis (many retics, bilirubin), kidney
       disease, inflammation, thalassaemia trait and sickle cell disease apart, and the right treatment
       from month 12 works while the wrong one is flagged;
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
  await pg.goto(`${base}organs/blood.html`); await pg.waitForTimeout(1200);
  const bar = async () => pg.evaluate(() => [...document.querySelectorAll('.op-alter .alt-list li')].length);
  const num = async k => parseFloat((await pg.evaluate(k => document.querySelector(`[data-ro="${k}"]`).childNodes[0].textContent, k)).replace(/,/g, '').split('/')[0]);
  const setR = async (id, v) => { await pg.evaluate(([id, v]) => { const n = document.getElementById(id); n.value = v; n.dispatchEvent(new Event('input', { bubbles: true })); }, [id, v]); await pg.waitForTimeout(300); };
  const reset = async () => { const r = await pg.$('[data-alt-reset]'); if (r){ await r.click(); await pg.waitForTimeout(300); } };
  /* every slider: one change, and back */
  for (const [id, to, back] of [['sLoss', 700, 0], ['sTx', 2, 0], ['sHb', 100, 150], ['sBaro', 50, 100], ['sTone', 120, 100], ['sAge', 60, 35], ['sRad', 80, 100], ['sSten', 40, 0], ['sAlb', 25, 40], ['sLeak', 30, 0], ['sLym', 50, 100], ['sRap', 10, 3],
    ['sPlt', 100, 250], ['sPfun', 60, 100], ['sF8', 30, 100], ['sVk', 50, 100], ['sFib', 1.5, 3], ['sDoac', 40, 0], ['sStasis', 50, 0], ['sHyper', 40, 0], ['sWall', 40, 0],
    ['sDiet', 50, 100], ['sBleedD', 10, 0], ['sB12', 40, 100], ['sLife', 60, 120], ['sKidney', 30, 100], ['sInflam', 50, 0]]){
    await setR(id, to); ok(await bar() === 1, `${scheme}: ${id} registers one change`);
    await setR(id, back); ok(await bar() === 0, `${scheme}: ${id} switches back`);
  }
  await pg.click('#tTxa'); await pg.waitForTimeout(250); ok(await bar() === 1, `${scheme}: tranexamic acid registers one change`);
  await pg.click('#tTxa'); await pg.waitForTimeout(250); ok(await bar() === 0, `${scheme}: tranexamic acid switches back`);
  for (const [seg, v] of [['geneSeg', 'sickle'], ['treatSeg', 'iron']]){
    await pg.click(`#${seg} [data-v="${v}"]`); await pg.waitForTimeout(250); ok(await bar() === 1, `${scheme}: ${seg} registers one change`);
    await pg.click(`#${seg} [data-v="${seg === 'geneSeg' ? 'normal' : 'none'}"]`); await pg.waitForTimeout(250); ok(await bar() === 0, `${scheme}: ${seg} switches back`);
  }
  await pg.click('#tValves'); await pg.waitForTimeout(250); ok(await bar() === 1, `${scheme}: failed valves register one change`);
  await pg.click('#tValves'); await pg.waitForTimeout(250); ok(await bar() === 0, `${scheme}: valves switch back`);
  for (const v of ['stand', 'walk', 'lie']){ await pg.click(`#poseSeg [data-v="${v}"]`); await pg.waitForTimeout(250); }
  ok(await bar() === 0, `${scheme}: posture cycles and returns to healthy`);
  await setR('sTime', 60); await setR('sKTime', 20); await setR('sRTime', 6); await pg.selectOption('#aboRec', 'A+'); await pg.selectOption('#aboDon', 'B-');
  ok(await bar() === 0, `${scheme}: the clocks and the blood groups are views`);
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
  /* clotting: a standard cut, the tests, and a clot in a vein */
  const txt0 = k => pg.evaluate(k => document.querySelector(`[data-ro="${k}"]`).textContent, k);
  const bt0 = await num('kBt'), inr0 = await num('kInr'), ap0 = await num('kAptt'), loss0 = await num('kLoss'), st0 = await num('kStop');
  ok(bt0 >= 3 && bt0 <= 5 && inr0 === 1 && ap0 >= 28 && ap0 <= 32 && loss0 < 100 && st0 < 10, `${scheme}: a healthy cut stops by itself (bleeding time ${bt0} min, INR ${inr0}, aPTT ${ap0} s, ${loss0} mL, stops at ${st0} min)`);
  await setR('sF8', 2); const apH = await num('kAptt'), btH = await num('kBt'), lossH = await num('kLoss'), pkH = await num('kPeak');
  ok(apH > 60 && btH < 5 && lossH > 100 && pkH < 40 && /not in/.test(await txt0('kStop')), `${scheme}: haemophilia: a long aPTT (${apH}), a normal bleeding time (${btH}), a low thrombin peak (${pkH}%) and a cut that keeps oozing (${lossH} mL)`);
  ok(await pg.evaluate(() => /keeps oozing|still oozing/.test(document.getElementById('clotMsg').textContent)), `${scheme}: the cut that does not stop is flagged`);
  await reset();
  await setR('sVk', 30); const inrW = await num('kInr'), apW = await num('kAptt'), stW = await num('kStop'); ok(inrW > 2.4 && inrW < 3.6 && apW < 45, `${scheme}: warfarin: an INR of 2.5–3.5 (${inrW}) with a modest aPTT (${apW})`);
  ok(stW > st0 && stW < 25, `${scheme}: on warfarin at the usual target the cut still stops, later (${stW} min against ${st0})`);
  await reset();
  await setR('sF8', 30); const stM = await num('kStop'), msgM = await pg.evaluate(() => document.getElementById('clotMsg').textContent);
  ok(stM > st0 && stM < 20 && !/haemophilia range|factor VIII/i.test(msgM), `${scheme}: mild haemophilia (30%): the cut stops later (${stM} min), with no severe-haemophilia alert`);
  await reset();
  await setR('sDoac', 60); const stD = await num('kStop'); ok(stD > st0 && stD < 20, `${scheme}: a blood thinner at 60%: the cut still stops (${stD} min)`);
  await reset();
  await setR('sPlt', 15); const btP = await num('kBt'), inrP = await num('kInr'), apP = await num('kAptt'), lossP = await num('kLoss');
  ok(btP > 8 && inrP === 1 && apP < 33 && lossP > loss0 * 2, `${scheme}: few platelets: a long bleeding time (${btP}) with a normal INR and aPTT, and more blood lost (${lossP} mL)`);
  await reset();
  await setR('sPfun', 50); const btA = await num('kBt'); ok(btA > bt0 && btA < 8, `${scheme}: aspirin lengthens the bleeding time a little (${btA})`);
  await reset();
  await setR('sDoac', 60); const apD = await num('kAptt'), pkD = await num('kPeak'); ok(apD > 50 && pkD < 60, `${scheme}: a blood thinner lengthens the aPTT (${apD}) and lowers the thrombin peak (${pkD}%)`);
  await reset();
  await setR('sFib', 1); const strF = await num('kStr'); ok(strF < 85, `${scheme}: low fibrinogen weakens the clot (${strF}%)`);
  await reset();
  const rr0 = await num('tRR'); ok(rr0 === 1, `${scheme}: healthy risk of a leg vein clot is 1× (${rr0})`);
  await setR('sStasis', 60); const rrS = await num('tRR'); await setR('sWall', 60); await setR('sHyper', 30); const rrAll = await num('tRR');
  ok(rrS > 1.8 && rrS < 2.6 && rrAll > rrS * 3 && rrAll > 8, `${scheme}: the three causes multiply (${rrS}× alone, ${rrAll}× together)`);
  ok(await pg.evaluate(() => /clot in the leg is likely|high venous/i.test(document.getElementById('virchMsg').textContent)), `${scheme}: a high risk is flagged`);
  await setR('sDoac', 100); const rrT = await num('tRR'); ok(rrT < rrAll / 5, `${scheme}: a blood thinner lowers it (${rrT}×)`);
  await reset();
  /* anaemia: the patterns that tell the causes apart, after two years */
  const an = async () => ({ hb: await num('rHb'), mcv: await num('rMcv'), ret: await num('rRet'), fer: await num('rFer'), epo: await num('rEpo'), bili: await num('rBili') });
  await setR('sRTime', 24); const a0 = await an();
  ok(a0.hb === 150 && a0.mcv === 90 && a0.ret < 1.5 && a0.fer > 50 && a0.bili < 15, `${scheme}: healthy red cells stay steady (Hb ${a0.hb}, MCV ${a0.mcv}, retics ${a0.ret}%, ferritin ${a0.fer})`);
  await setR('sBleedD', 12); const aI = await an();
  ok(aI.hb < 130 && aI.mcv < 80 && aI.fer < 15 && aI.ret < 2.5, `${scheme}: a slow bleed gives iron deficiency: small cells (${aI.mcv} fL), empty stores (${aI.fer}), few retics (${aI.ret}%), Hb ${aI.hb}`);
  ok(await pg.evaluate(() => /iron store is empty|stores depleted/i.test(document.getElementById('anMsg').textContent)), `${scheme}: the empty iron store is flagged`);
  const cDo2 = await num('rDo2'), cCo = await num('rCo'); ok(cCo > 5 && cDo2 < 940, `${scheme}: anaemia raises the cardiac output (${cCo}) while the oxygen delivered falls (${cDo2})`);
  ok(await num('aHb') < 150, `${scheme}: the anaemia reaches the anatomy section's haemoglobin`);
  await pg.click('#treatSeg [data-v="iron"]'); await pg.waitForTimeout(300); const aT = await an();
  ok(aT.hb > aI.hb + 10 && aT.mcv > 85, `${scheme}: iron from month 12 lifts the Hb (${aI.hb} → ${aT.hb}) and the cell size (${aT.mcv})`);
  await reset(); await setR('sRTime', 24);
  await setR('sB12', 10); const aB = await an();
  ok(aB.mcv > 100 && aB.ret < 2.5 && aB.hb < 120 && aB.bili > 15, `${scheme}: a lack of B12 gives large cells (${aB.mcv} fL), few retics (${aB.ret}%) and a raised bilirubin (${aB.bili})`);
  await pg.click('#treatSeg [data-v="iron"]'); await pg.waitForTimeout(300);
  ok(await pg.evaluate(() => /does not (fix|match)/i.test(document.getElementById('anMsg').textContent)), `${scheme}: iron for a lack of B12 is flagged as the wrong treatment`);
  await pg.click('#treatSeg [data-v="b12"]'); await pg.waitForTimeout(300); const aBt = await an(); ok(aBt.hb > 140, `${scheme}: B12 injections cure it (${aBt.hb})`);
  await reset(); await setR('sRTime', 24);
  await setR('sLife', 30); const aH = await an(); ok(aH.ret > 3 && aH.bili > 21 && aH.mcv >= 85, `${scheme}: haemolysis: many retics (${aH.ret}%) and a raised bilirubin (${aH.bili})`);
  await reset(); await setR('sRTime', 24);
  await setR('sKidney', 15); const aK = await an(); ok(aK.hb < 120 && aK.mcv >= 85 && aK.mcv <= 95 && aK.ret < 2 && aK.epo < 30, `${scheme}: kidney disease: normocytic (${aK.mcv}), few retics (${aK.ret}%), EPO not raised (${aK.epo})`);
  await reset(); await setR('sRTime', 24);
  await setR('sInflam', 90); const aF = await an(); ok(aF.hb < 120 && aF.fer > 100 && aF.mcv > 80, `${scheme}: inflammation: Hb ${aF.hb} with a high ferritin (${aF.fer})`);
  await reset(); await setR('sRTime', 24);
  await pg.click('#geneSeg [data-v="thal"]'); await pg.waitForTimeout(300); const aTh = await an(); ok(aTh.mcv < 72 && aTh.fer > 50 && aTh.hb > 125, `${scheme}: thalassaemia trait: small cells (${aTh.mcv}) with full stores (${aTh.fer})`);
  await pg.click('#geneSeg [data-v="sickle"]'); await pg.waitForTimeout(300); const aS = await an(); ok(aS.hb < 90 && aS.ret > 5, `${scheme}: sickle cell disease: Hb ${aS.hb}, retics ${aS.ret}%`);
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
  for (const id of ['labA', 'labV', 'labC', 'labK', 'labT', 'labR']){ await pg.click('#' + id); await pg.click('#' + id); }
  await pg.click('#tPlay'); await pg.waitForTimeout(800); await pg.click('#tPlay');
  await pg.click('#kPlay'); await pg.waitForTimeout(800); await pg.click('#kPlay');
  await pg.click('#rPlay'); await pg.waitForTimeout(800); await pg.click('#rPlay');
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
