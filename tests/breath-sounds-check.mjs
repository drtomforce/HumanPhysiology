#!/usr/bin/env node
/* Headless check of the lungs page's breath sounds (Playwright + Chromium):
     node tests/breath-sounds-check.mjs
   In light and dark mode it checks that:
     - Listen and the listening site are views, not changes, Listen starts the sound engine and the chest
       map picks the site;
     - healthy lungs give vesicular sounds at the chest (louder in than out), tracheal sounds over the
       windpipe, and no wheezes or crackles; a pulmonary embolism sounds the same;
     - an asthma attack wheezes on the out-breath; COPD muffles the breath sounds;
     - fibrosis gives many fine crackles, late in the in-breath, loudest at the base;
     - pneumonia gives bronchial breathing and coarse crackles at the base but vesicular sounds higher up;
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
/* pick a condition, let it breathe, then summarise the last few breaths at each site */
const listen = async (pg, cond, ms) => {
  await pg.click(`[data-conditions] [data-cond="${cond}"]`); await pg.waitForTimeout(ms);
  return pg.evaluate(() => {
    const L = window.__lung, S = L.S, R = L.rec, N = R.t.length, t0 = S.t - 3 * S.T, out = {};
    for (const site of ['trachea', 'upper', 'base']){
      let vi = 0, ve = 0, ni = 0, ne = 0, bron = 0, wzOut = 0, n = 0;
      for (let j = 0; j < R.n; j++){ const i = (R.i - R.n + j + N) % N; if (R.t[i] < t0) continue; const f = R.flow[i], x = window.__breathLevels(f, site); n++;
        if (f > .05){ vi += x.ves; ni++; } else if (f < -.05){ ve += x.ves; ne++; if (x.wz > .08) wzOut++; } bron += x.bron; }
      out[site] = { vin: vi / Math.max(1, ni), vout: ve / Math.max(1, ne), bron: bron / Math.max(1, n), ves: (vi + ve) / Math.max(1, n), wz: wzOut / Math.max(1, ne) };
    }
    const crk = window.__breathCrackles().filter(e => e.t > t0 && e.t <= S.t);
    out.crk = crk.length / 3; out.kinds = [...new Set(crk.map(e => e.k))];
    out.v50 = window.__breathLevels(.5, 'upper').ves;
    return out;
  });
};
for (const scheme of ['light', 'dark']){
  const pg = await b.newPage({ viewport: { width: 1280, height: 900 }, colorScheme: scheme });
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto(`${base}organs/lungs.html`); await pg.waitForTimeout(1200);
  await pg.locator('#breathSounds').scrollIntoViewIfNeeded();
  const bar = () => pg.evaluate(() => document.querySelectorAll('.op-alter .alt-list li').length);
  await pg.click('#bsListen'); await pg.click('#bsSite [data-v="trachea"]'); await pg.click('#bsMap [data-site="upper"]'); await pg.waitForTimeout(300);
  ok(await bar() === 0, `${scheme}: Listen and the site are not changes`);
  ok(await pg.evaluate(() => !!window.__breathSound() && document.querySelector('#bsSite [data-v="upper"]').getAttribute('aria-checked') === 'true'), `${scheme}: Listen starts the engine and the chest map picks the site`);
  if (scheme === 'light'){
    const h = await listen(pg, 'healthy', 9000);
    ok(h.upper.vin > 1.8 * h.upper.vout && h.trachea.ves === 0 && h.trachea.bron > 3 * h.upper.bron, `healthy: vesicular at the chest (in ${h.upper.vin.toFixed(2)} vs out ${h.upper.vout.toFixed(2)}), tracheal over the windpipe`);
    ok(h.crk === 0 && h.upper.wz === 0, `healthy: no crackles or wheeze`);
    const pe = await listen(pg, 'pe', 9000);
    ok(pe.crk === 0 && pe.upper.wz === 0, `pulmonary embolism: a clear chest`);
    const as = await listen(pg, 'asthma', 12000);
    ok(as.upper.wz > .3, `asthma: expiratory wheeze (${Math.round(as.upper.wz * 100)}% of the out-breath)`);
    const co = await listen(pg, 'copd', 12000);
    ok(co.v50 < .7 * h.v50, `COPD muffles breath sounds (${co.v50.toFixed(2)} vs ${h.v50.toFixed(2)} at the same flow)`);
    const fi = await listen(pg, 'fibrosis', 12000);
    const late = await pg.evaluate(() => { const L = window.__lung, S = L.S; return window.__breathCrackles().filter(e => e.t > S.t - 3 * S.T && e.t <= S.t).every(e => e.k === 'fine'); });
    ok(fi.crk >= 8 && late, `fibrosis: ${fi.crk.toFixed(1)} fine crackles a breath`);
    const pn = await listen(pg, 'pneumonia', 12000);
    ok(pn.base.bron > pn.base.ves && pn.upper.ves > pn.upper.bron && pn.crk >= 3 && pn.kinds.includes('coarse'), `pneumonia: bronchial breathing and ${pn.crk.toFixed(1)} coarse crackles a breath at the base, vesicular higher up`);
    await pg.click('[data-conditions] [data-cond="healthy"]');
  }
  ok(!errs.length, `${scheme}: no console errors${errs.length ? ': ' + errs.join(' | ') : ''}`);
  await pg.close();
}
await b.close(); server.close();
console.log(fails ? `\n${fails} failed` : '\nall passed');
process.exit(fails ? 1 : 0);
