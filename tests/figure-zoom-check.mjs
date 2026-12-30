#!/usr/bin/env node
/* Enlarge, the button under a figure whose labels are too small to read on a phone (ORGAN ENGINE, figzOpen):
     node tests/figure-zoom-check.mjs                    every organ and explore page
     node tests/figure-zoom-check.mjs liver              one page
     node tests/figure-zoom-check.mjs --shots <dir>      also save a screenshot of each enlarged figure
   On a phone, every figure with labels under 8 px has the button; enlarged, its smallest label is readable, the page itself
   doesn't scroll sideways, the figure is the same live node with its viewBox untouched, and both ends can be reached; Whole
   figure puts everything back. On a desktop there is no button. */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { readdirSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join, extname, normalize } from "node:path";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
const { chromium } = require(require.resolve("playwright", { paths: [homedir() + "/GitHubRepos", ...require.resolve.paths("playwright"), join(execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim(), "..")] }));
const ROOT = fileURLToPath(new URL("../", import.meta.url));
const args = process.argv.slice(2), at = args.indexOf("--shots"), shots = at >= 0 ? args[at + 1] : null;
const only = args.filter((a, i) => !a.startsWith("-") && !(at >= 0 && i === at + 1));
if (shots) mkdirSync(shots, { recursive: true });
const TYPE = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json" };
const server = createServer(async (q, r) => {
  try { const p = normalize(decodeURIComponent(new URL(q.url, "http://x").pathname));
    const b = await readFile(join(ROOT, p)); r.writeHead(200, { "content-type": TYPE[extname(p)] || "application/octet-stream" }); r.end(b); }
  catch { r.writeHead(404); r.end(); }
});
await new Promise(ok => server.listen(0, "127.0.0.1", ok));
const base = `http://127.0.0.1:${server.address().port}/`;
const pages = ["organs", "explore"].flatMap(d => readdirSync(join(ROOT, d)).filter(f => f.endsWith(".html") && !f.startsWith("_") && f !== "questions.html").map(f => `${d}/${f}`))
  .filter(p => !only.length || only.some(o => p.includes(o)));
const browser = await chromium.launch(), fails = [];
let figures = 0;

/* in the page: the smallest visible label of a figure, in px on screen */
const MIN = `window.__min = s => Math.min(99, ...[...s.querySelectorAll("text")].filter(t => t.textContent.trim() && getComputedStyle(t).visibility !== "hidden" && t.getScreenCTM())
  .map(t => { const m = t.getScreenCTM(); return parseFloat(getComputedStyle(t).fontSize) * Math.hypot(m.a, m.b); }).filter(p => p > 0));`;

async function phone(path){
  const ctx = await browser.newContext({ locale: "en-GB", reducedMotion: "reduce", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage(), bad = m => fails.push(`${path}: ${m}`);
  page.on("pageerror", e => bad(e.message));
  await page.addInitScript(MIN);
  await page.goto(`${base}${path}?view=full`); await page.waitForTimeout(1500);
  const ids = await page.evaluate(() => [...document.querySelectorAll(".panel svg[data-export-name]")].filter(s => s.getBoundingClientRect().width > 1 && __min(s) < 8).map(s => s.id));
  for (const id of ids){
    figures++;
    const svg = page.locator("#" + id), btn = page.locator(`:is(#${id}, .figz:has(> #${id})) + .figz-bar button`);
    if (!await btn.count() || !await btn.isVisible()){ bad(`${id}: small labels and no Enlarge button`); continue; }
    const before = await svg.evaluate(s => { s.__same = true; return { vb: s.getAttribute("viewBox"), w: s.getBoundingClientRect().width, min: __min(s), h: s.closest(".panel").getBoundingClientRect().height }; });
    await btn.tap(); await page.waitForTimeout(150);
    const on = await svg.evaluate(s => {
      const b = s.parentElement, bar = b.nextElementSibling, max = b.scrollWidth - b.clientWidth, start = b.scrollLeft, B = b.getBoundingClientRect();
      b.scrollLeft = 0; const l = s.getBoundingClientRect().left >= B.left - 1; b.scrollLeft = max + 9; const r = s.getBoundingClientRect().right <= B.right + 1; b.scrollLeft = start;
      const k = bar.querySelector("button").getBoundingClientRect();
      return { box: b.className, same: s.__same, vb: s.getAttribute("viewBox"), min: __min(s), l, r, side: document.scrollingElement.scrollWidth - innerWidth, btn: k.top >= 0 && k.bottom <= innerHeight, h: k.height, text: bar.querySelector("button").textContent };
    });
    if (on.box !== "figz" || !on.same) bad(`${id}: not enlarged in place`);
    if (on.vb !== before.vb) bad(`${id}: its viewBox changed`);
    if (on.min < 11) bad(`${id}: its smallest label is still ${on.min.toFixed(1)} px (was ${before.min.toFixed(1)})`);
    if (!on.l || !on.r) bad(`${id}: an end can't be scrolled to`);
    if (on.side > 1) bad(`${id}: the page scrolls sideways by ${on.side} px`);
    if (!on.btn || on.text !== "Whole figure" || on.h < 44) bad(`${id}: no Whole figure button in view`);
    if (shots) await page.screenshot({ path: join(shots, `${path.replace(/\W+/g, "-")}-${id}.png`) });
    await btn.tap(); await page.waitForTimeout(100);
    const off = await svg.evaluate(s => ({ w: s.getBoundingClientRect().width, h: s.closest(".panel").getBoundingClientRect().height, box: !!s.closest(".figz"), top: s.getBoundingClientRect().top }));
    if (off.box || Math.abs(off.w - before.w) > 1 || Math.abs(off.h - before.h) > 40) bad(`${id}: not put back as it was (${JSON.stringify({ before, off })})`);
    if (off.top < -1 || off.top > 844) bad(`${id}: out of view after Whole figure`);
  }
  await ctx.close();
}
async function desktop(path){
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
  await page.goto(`${base}${path}?view=full`); await page.waitForTimeout(1200);
  const n = await page.locator(".figz-bar:visible").count(); if (n) fails.push(`${path}: ${n} Enlarge buttons on a desktop`);
  await page.close();
}
const queue = pages.flatMap(p => [() => phone(p), () => desktop(p)]);
await Promise.all([0, 1, 2].map(async () => { while (queue.length) await queue.shift()(); }));
await browser.close(); server.close();
if (!figures) fails.push("no figure with small labels was found");
console.log(fails.length ? fails.map(f => "FAIL " + f).join("\n") : `ok: ${figures} figures on ${pages.length} pages can be enlarged on a phone`);
process.exit(fails.length ? 1 : 0);
