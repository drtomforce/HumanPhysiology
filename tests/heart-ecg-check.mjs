#!/usr/bin/env node
/* Headless check of the heart page's scrolling ECGs (Playwright + Chromium):
     node tests/heart-ecg-check.mjs
   Each peak keeps its height while the curve scrolls: the 12-lead ECG, the strip beside the action potentials,
   the Wiggers diagram and the finger pulse's ECG, on a desktop and a phone. Sampled at fixed pixels instead of
   fixed moments, the narrow R wave jumped by a third of its height on a phone. Needs the playwright package. */
import { createRequire } from "node:module";
import { fullView } from "./full-view.mjs";

const { chromium } = createRequire(import.meta.url)("playwright");
const b = fullView(await chromium.launch());   /* the whole page: Full, welcome seen */
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
async function check(name, options){
  const pg = await b.newPage(options), errs = []; pg.on("pageerror", e => errs.push(e.message));
  /* note the height of every long line a canvas strokes, in the order they are drawn */
  await pg.addInitScript(() => {
    const P = CanvasRenderingContext2D.prototype, { beginPath, moveTo, lineTo, stroke } = P; window.__lines = null;
    P.beginPath = function(){ this.__ys = []; return beginPath.call(this); };
    P.moveTo = function(x, y){ (this.__ys ||= []).push(y); return moveTo.call(this, x, y); };
    P.lineTo = function(x, y){ (this.__ys ||= []).push(y); return lineTo.call(this, x, y); };
    P.stroke = function(...a){ const L = window.__lines; if (L && this.canvas.id === L.id && this.__ys?.length > 60){ const i = L.i++; (L.top[i] ||= []).push(Math.min(...this.__ys)); (L.low[i] ||= []).push(Math.max(...this.__ys)); } return stroke.apply(this, a); };
  });
  await pg.goto(new URL("../organs/heart.html?level=hs", import.meta.url).href); await pg.waitForTimeout(5000);   /* a few beats, so every strip is full */
  for (const [id, least] of [["ecg12", 12], ["apStrip", 3], ["wiggers", 5], ["pleth", 1]]){
    const r = await pg.evaluate(async id => {
      const next = () => new Promise(r => requestAnimationFrame(r)); document.getElementById(id).scrollIntoView({ block: "center" }); await new Promise(r => setTimeout(r, 500));
      window.__lines = { id, i: 0, top: [], low: [] }; const L = window.__lines; for (let n = 0; n < 90; n++){ L.i = 0; await next(); } window.__lines = null;
      return L.top.map((t, i) => { const lo = Math.min(...t); return [(Math.max(...t) - lo) / Math.max(1, Math.max(...L.low[i]) - lo), t.length]; });
    }, id);
    const worst = Math.max(...r.map(x => x[0]));
    ok(r.length >= least && r.every(x => x[1] > 20) && worst < .03, `${name}: the peaks of ${id} keep their height (${r.length} curves, worst change ${(worst * 100).toFixed(1)}%)`);
  }
  ok(!errs.length, `${name}: no errors ${errs.slice(0, 2).join(" | ")}`); await pg.close();
}
await check("desktop", { viewport: { width: 1280, height: 900 } });
await check("phone", { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
await b.close(); process.exit(fails ? 1 : 0);
