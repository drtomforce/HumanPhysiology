#!/usr/bin/env node
/* Headless check of the heart page's heart sounds and valve disease (Playwright + Chromium):
     node tests/heart-sounds-check.mjs
   In light and dark mode it checks that:
     - each valve lesion puts exactly one change in the changes bar, named with its grade, and undoes;
     - the severe lesions meet the guideline cut-offs in the model: aortic stenosis (mean gradient ≥ 40 mmHg,
       jet ≥ 4 m/s, a soft A2 and an S4), mitral stenosis (mean gradient ≥ 10 mmHg, high LA pressure, an
       opening snap), mitral regurgitation (regurgitant volume ≥ 60 mL, an S3) and aortic regurgitation
       (regurgitant volume ≥ 55 mL, a wide pulse pressure);
     - a long PR interval softens S1;
     - a healthy S2 split widens and narrows with the breath, right bundle branch block keeps it wide, and left
       bundle branch block reverses it (P2 before A2) on some beats;
     - a link with valve=mr&vsev=0.9 opens with the lesion;
     - Listen, the listening site and the chest piece are views, not changes, and Listen starts the sound engine;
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
const b = fullView(await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] }));   /* the whole page: Full, welcome seen */
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
/* run the model for ms of page time with a lesion and rhythm, then read the beat and the sounds of the last 8 s */
const run = (pg, valve, vsev, rhythm, ms) => pg.evaluate(async ([valve, vsev, rhythm, ms]) => {
  const H = window.__heart; H.S.valve = valve; H.S.vsev = vsev; H.S.rhythm = rhythm; H.reset();
  await new Promise(r => setTimeout(r, ms));
  const S = H.S, b = H.beat, ev = S.snd.filter(e => e.t <= S.t && e.t > S.t - 8);
  const splits = ev.filter(e => e.k === 'A2').map(a => { const p = ev.find(p => p.k === 'P2' && Math.abs(p.t - a.t) < .15); return p ? p.t - a.t : null; }).filter(x => x !== null);
  const R = H.rec; let la = 0; for (let j = 0; j < 1000; j++) la += R.pla[(R.i - 1 - j + R.t.length) % R.t.length];
  const amp = k => Math.max(0, ...ev.filter(e => e.k === k).map(e => e.a));
  return { mg: b.mg, pg: b.pg, rvol: b.rvol, pp: b.sbp - b.dbp, la: la / 1000, splits, S1: amp('S1'), A2: amp('A2'), S3: amp('S3'), S4: amp('S4'), OS: amp('OS') };
}, [valve, vsev, rhythm, ms]);
for (const scheme of ['light', 'dark']){
  const pg = await b.newPage({ viewport: { width: 1280, height: 900 }, colorScheme: scheme });
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto(`${base}organs/heart.html`); await pg.waitForTimeout(1200);
  await pg.locator('#sounds').scrollIntoViewIfNeeded();
  const bar = () => pg.evaluate(() => [...document.querySelectorAll('.op-alter .alt-list li .alt-go')].map(n => n.textContent));
  /* the views */
  await pg.click('#hsListen'); await pg.click('#hsSite [data-v="mitral"]'); await pg.click('#hsMode [data-v="bell"]'); await pg.click('#chestMap [data-site="pulmonic"]');
  await pg.waitForTimeout(400);
  ok((await bar()).length === 0, `${scheme}: Listen, the site and the chest piece are not changes`);
  ok(await pg.evaluate(() => !!window.__heartSound() && document.querySelector('#hsListen').getAttribute('aria-pressed') === 'true'), `${scheme}: Listen starts the sound engine`);
  ok(await pg.evaluate(() => document.querySelector('#hsSite [data-v="pulmonic"]').getAttribute('aria-checked') === 'true'), `${scheme}: tapping the chest map picks the site`);
  await pg.click('#hsListen');
  /* each lesion: one change, named with its grade, and undo */
  for (const v of ['as', 'ar', 'ms', 'mr']){
    await pg.click(`[data-valve="${v}"]`); await pg.waitForTimeout(300);
    const items = await bar();
    ok(items.length === 1 && /\((mild|moderate|severe)\)/.test(items[0]), `${scheme}: ${v} registers one graded change (${items.join(', ')})`);
    await pg.click('.op-alter .alt-x'); await pg.waitForTimeout(200);
    ok((await bar()).length === 0 && await pg.evaluate(() => window.__heart.S.valve === 'none'), `${scheme}: ${v} undoes`);
  }
  if (scheme === 'light'){
    const h = await run(pg, 'none', .8, 'sinus', 12000);
    ok(Math.min(...h.splits) >= 0 && Math.max(...h.splits) - Math.min(...h.splits) > .015 && Math.max(...h.splits) > .035, `healthy S2 split moves with the breath (${h.splits.map(x => Math.round(x * 1000)).join(', ')} ms)`);
    const as = await run(pg, 'as', .9, 'sinus', 12000);
    ok(as.mg >= 40 && Math.sqrt(as.pg / 4) >= 4 && as.A2 < .5 && as.S4 > .2, `severe AS: mean ${Math.round(as.mg)} mmHg, jet ${Math.sqrt(as.pg / 4).toFixed(1)} m/s, A2 ${as.A2.toFixed(2)}, S4 ${as.S4.toFixed(2)}`);
    const ms = await run(pg, 'ms', .9, 'sinus', 15000);
    ok(ms.mg >= 10 && ms.la >= 15 && ms.OS > .5, `severe MS: mean ${Math.round(ms.mg)} mmHg, LA ${Math.round(ms.la)} mmHg, opening snap ${ms.OS.toFixed(2)}`);
    const mr = await run(pg, 'mr', .9, 'sinus', 12000);
    ok(mr.rvol >= 60 && mr.S3 > .03, `severe MR: ${Math.round(mr.rvol)} mL a beat, S3 ${mr.S3.toFixed(2)}`);
    const ar = await run(pg, 'ar', .9, 'sinus', 12000);
    ok(ar.rvol >= 55 && ar.pp > 70, `severe AR: ${Math.round(ar.rvol)} mL a beat, pulse pressure ${Math.round(ar.pp)} mmHg`);
    const rb = await run(pg, 'none', .8, 'rbbb', 10000);
    ok(Math.min(...rb.splits) > .05, `RBBB keeps S2 widely split (min ${Math.round(Math.min(...rb.splits) * 1000)} ms)`);
    const pr = await run(pg, 'none', .8, 'avb1', 9000);   /* longer than the 8 s read, so no beat from before the switch is in it */
    ok(pr.S1 < .75 * h.S1, `a long PR softens S1 (${pr.S1.toFixed(2)} vs ${h.S1.toFixed(2)})`);
    const lb = await run(pg, 'none', .8, 'lbbb', 10000);
    ok(Math.min(...lb.splits) < 0, `LBBB reverses S2 (min ${Math.round(Math.min(...lb.splits) * 1000)} ms)`);
    await run(pg, 'none', .8, 'sinus', 10);
  }
  ok(!errs.length, `${scheme}: no console errors${errs.length ? ': ' + errs.join(' | ') : ''}`);
  await pg.close();
}
/* a shared link */
{
  const pg = await b.newPage({ viewport: { width: 1280, height: 900 } });
  await pg.goto(`${base}organs/heart.html?valve=mr&vsev=0.9`); await pg.waitForTimeout(1200);
  const items = await pg.evaluate(() => [...document.querySelectorAll('.op-alter .alt-list li .alt-go')].map(n => n.textContent));
  ok(items.length === 1 && /Mitral regurgitation \(severe\)/.test(items[0]), `a link opens with the lesion (${items.join(', ')})`);
  await pg.close();
}
await b.close(); server.close();
console.log(fails ? `\n${fails} failed` : '\nall passed');
process.exit(fails ? 1 : 0);
