#!/usr/bin/env node
/* Headless check of the throat page's controls and models (Playwright + Chromium):
     node tests/throat-check.mjs
   In light and dark mode it checks that:
     - every switch (a few drinks, a stroke, thickened drinks, a PPI, choking, big tonsils, a
       jaw-forward splint) puts exactly one change in the changes bar and switches back;
     - choking blocks the airway and the back blows and thrusts clear it;
     - every choice (the food pipe, the vocal folds, the gas, the sleeping position, the bolus,
       the speaker, the vowel, breathe or say) cycles and returns to healthy, and the views
       (bolus, speaker, vowel, the night window) are not changes;
     - whatever is swallowed moves without a jump and passes the upper sphincter while it is open;
     - achalasia and oesophageal spasm are classified as such (Chicago v4.0);
     - BMI 38 gives sleep apnoea (AHI > 15) and CPAP 12 cmH₂O takes it below 5;
     - an octave up doubles the voice's pitch, and below the phonation threshold there is no voice;
     - the two Listen switches share one state, are views and start the sound engine, and the
       sound model is silent in an apnoea, snores in a hypopnoea, snorts at the arousal after an
       apnoea and gives a healthy sleeper audible breaths with little snoring;
     - the reading levels and parts of the day switch without errors, every part of the anatomy
       figure opens the inspector, every figure part has content at four levels and every
       content part is drawn;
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
  await pg.goto(`${base}organs/throat.html`); await pg.waitForTimeout(1200);
  const bar = async () => pg.evaluate(() => [...document.querySelectorAll('.op-alter .alt-list li')].length);
  const ro = k => pg.evaluate(k => document.querySelector(`[data-ro="${k}"]`).textContent, k);
  /* every toggle */
  for (const id of ['tAlc', 'tStroke', 'tThick', 'tPpi', 'tChoke', 'tTons', 'tMad']){
    await pg.click('#' + id); await pg.waitForTimeout(250);
    const n = await bar(); ok(n === 1, `${scheme}: ${id} registers one change (${n})`);
    await pg.click('#' + id); await pg.waitForTimeout(150);
    ok(await bar() === 0, `${scheme}: ${id} toggles back`);
  }
  /* choking then thrusts */
  await pg.click('#tChoke'); await pg.waitForTimeout(200);
  ok((await ro('aRoute')).includes('blocked'), `${scheme}: choking blocks the airway`);
  await pg.click('#tThrust'); await pg.waitForTimeout(200);
  ok(await bar() === 0 && (await pg.textContent('#swMsg')).length > 10, `${scheme}: thrusts clear it`);
  /* every choice group */
  for (const [host, vals, change] of [['#oesChoice', ['gord', 'achalasia', 'poem', 'spasm', 'weak', 'none'], true], ['#foldChoice', ['laryngitis', 'nodules', 'palsy', 'none'], true], ['#gasChoice', ['heliox', 'air'], true], ['#posChoice', ['back', 'side', 'mixed'], true],
    ['#bolusChoice', ['w20', 'thick', 'solid', 'w5'], false], ['#speakerChoice', ['woman', 'child', 'man'], false], ['#vowelChoice', ['i', 'e', 'o', 'u', 'a'], false], ['#modeChoice', ['breathe', 'say'], false]]){
    for (const v of vals){ await pg.click(`${host} [data-v="${v}"]`); await pg.waitForTimeout(150); }
    ok(await bar() === 0, `${scheme}: ${host} cycles and returns to healthy`);
  }
  /* the bolus on its way down: no jumps, and just below the upper sphincter when it shuts */
  const path = await pg.evaluate(() => {
    const T = window.__throat, bad = [];
    for (const kind of ['w5', 'w20', 'thick', 'solid']) for (const age of [20, 60, 95]) for (const stroke of [false, true]){
      const S = T.swallow({ ...T.P, age, stroke }, kind), at = t => T.swallowFrame(S, t, {}).bolus[0];
      let step = 0; for (let t = -3; t < 3; t += .01) step = Math.max(step, Math.abs(at(t + .01) - at(t)));
      if (!(step < .03) || Math.abs(at(S.tU1) - .92) > .001 || !(S.tInlet < S.tU1)) bad.push(`${kind} ${age}${stroke ? ' stroke' : ''}: step ${step.toFixed(2)}`);
    }
    return bad;
  });
  ok(!path.length, `${scheme}: the bolus passes the open upper sphincter without a jump (${path.join('; ')})`);
  await pg.click('#oesChoice [data-v="achalasia"]'); await pg.waitForTimeout(150);
  ok((await ro('sChi')).includes('achalasia'), `${scheme}: achalasia classified (${await ro('sChi')})`);
  await pg.click('#oesChoice [data-v="spasm"]'); await pg.waitForTimeout(150);
  ok(/spasm/.test(await ro('sChi')), `${scheme}: spasm classified`);
  await pg.click('#oesChoice [data-v="none"]');
  /* sliders */
  const setR = async (id, v) => { await pg.evaluate(([id, v]) => { const n = document.getElementById(id); n.value = v; n.dispatchEvent(new Event('input', { bubbles: true })); }, [id, v]); await pg.waitForTimeout(250); };
  await setR('sBmi', 38); ok(+(await ro('nAhi')).match(/\d+/)[0] > 15, `${scheme}: BMI 38 gives sleep apnoea (${await ro('nAhi')})`);
  await setR('sCpap', 12); ok(+(await ro('nAhi')).match(/\d+/)[0] < 5, `${scheme}: CPAP 12 fixes it (${await ro('nAhi')})`);
  await setR('sCpap', 0); await setR('sBmi', 23);
  await setR('sAge', 80); ok(await bar() === 1, `${scheme}: age registers`); await setR('sAge', 30);
  const f1 = await ro('vF0'); await setR('sPitch', 12); const f2 = await ro('vF0'); ok(parseInt(f2) > 1.8 * parseInt(f1), `${scheme}: an octave up doubles the pitch (${f1} → ${f2})`); await setR('sPitch', 0);
  await setR('sPush', 2); ok((await ro('vF0')).trim() === '–', `${scheme}: below threshold there is no voice`); await setR('sPush', 7);
  await setR('sAt', 2); ok(await bar() === 0, `${scheme}: the night window is a view, not a change`);
  /* sound: the two Listen switches share one state, are views, and start the audio */
  const pressed = async () => [await pg.getAttribute('#tListenA', 'aria-pressed'), await pg.getAttribute('#tListen', 'aria-pressed')].join();
  await pg.click('#tListen'); await pg.waitForTimeout(400);
  ok(await pressed() === 'true,true' && await bar() === 0, `${scheme}: Listen turns on both switches and is a view (${await pressed()})`);
  const snd = await pg.evaluate(() => window.__throat.sound());
  ok(snd && snd.state !== 'closed', `${scheme}: the sound engine runs (${JSON.stringify(snd)})`);
  await pg.click('#tListenA'); await pg.waitForTimeout(150);
  ok(await pressed() === 'false,false', `${scheme}: Listen turns off again`);
  const sm = await pg.evaluate(() => {
    const T = window.__throat, p = { ...T.P, bmi: 38, cpap: 0 }, N = T.night(p);
    const ap = N.ev.find(e => e.type === 'apnoea' && e.dur >= 15), hy = N.ev.find(e => e.type === 'hypopnoea');
    if (!ap || !hy) return null;
    let apMax = 0, hyMax = 0, snort = 0, hAir = 0, hSn = 0;
    for (let s = ap.t; s < ap.t + ap.dur; s += .1){ if (N.flow[Math.floor(s)] > .05) continue; const l = T.soundAt(N, s, p); apMax = Math.max(apMax, l.air, l.snore); }
    for (let s = hy.t; s < hy.t + hy.dur; s += .1) hyMax = Math.max(hyMax, T.soundAt(N, s, p).snore);
    for (let s = ap.t + ap.dur - 1; s < ap.t + ap.dur + 8; s += .5) snort = Math.max(snort, T.soundAt(N, s, p).snort);
    const h = { ...T.P, bmi: 23, age: 30, cpap: 0 }, HN = T.night(h);
    for (let s = 3600; s < 3700; s += .1){ const l = T.soundAt(HN, s, h); hAir = Math.max(hAir, l.air); hSn = Math.max(hSn, l.snore); }
    return { apMax, hyMax, snort, hAir, hSn };
  });
  ok(sm && sm.apMax < .01, `${scheme}: an apnoea is silent once the flow stops (${sm && sm.apMax.toFixed(3)})`);
  ok(sm && sm.hyMax > .2, `${scheme}: a hypopnoea snores (${sm && sm.hyMax.toFixed(2)})`);
  ok(sm && sm.snort === 1, `${scheme}: the arousal after an apnoea snorts`);
  ok(sm && sm.hAir > .3 && sm.hSn < .5, `${scheme}: a healthy sleeper breathes audibly and snores little (air ${sm && sm.hAir.toFixed(2)}, snore ${sm && sm.hSn.toFixed(2)})`);
  await pg.click('#tPlay'); await pg.click('#tSwallow'); await pg.click('#tLabels'); await pg.waitForTimeout(300); await pg.click('#tLabels');
  /* levels and phases */
  for (const lv of ['ms', 'college', 'phd', 'hs']){ await pg.click(`.op-ctrls [data-v="${lv}"]`); await pg.waitForTimeout(250); }
  for (const ph of ['sleep', 'meal', 'exercise', 'rest']){ await pg.click(`.op-ctrls [data-v="${ph}"]`); await pg.waitForTimeout(600); }
  ok((await ro('aRoute')).includes('nose'), `${scheme}: back at rest, breathing through the nose`);
  /* parts */
  const parts = await pg.evaluate(() => [...new Set([...document.querySelectorAll('#anatomy [data-part]')].map(n => n.dataset.part))]);
  for (const p of parts){ await pg.evaluate(p => { const n = document.querySelector(`#anatomy [data-part="${p}"]`); n.dispatchEvent(new MouseEvent('click', { bubbles: true })); }, p); }
  const insp = await pg.textContent('#anatomy [data-inspector]');
  ok(insp.length > 50, `${scheme}: ${parts.length} parts click into the inspector`);
  const content = await pg.evaluate(() => JSON.parse(document.getElementById('organ-content').textContent));
  const used = await pg.evaluate(() => [...new Set([...document.querySelectorAll('[data-part]')].map(n => n.dataset.part))]);
  const missing = used.filter(p => !content.parts[p]); ok(!missing.length, `${scheme}: every figure part has content (${missing.join(',')})`);
  const unused = Object.keys(content.parts).filter(p => !used.includes(p)); ok(!unused.length, `${scheme}: every content part is in a figure (${unused.join(',')})`);
  const lv4 = Object.entries(content.parts).filter(([k, p]) => !['ms', 'hs', 'college', 'phd'].every(l => p[l])).map(([k]) => k); ok(!lv4.length, `${scheme}: parts have four levels (${lv4})`);
  ok(!errs.length, `${scheme}: no console errors ${errs.slice(0, 3).join(' | ')}`);
  await pg.close();
}
await b.close();
server.close();
console.log(fails ? `\n${fails} problem(s)` : "\nEvery control on the throat page works.");
process.exit(fails ? 1 : 0);
