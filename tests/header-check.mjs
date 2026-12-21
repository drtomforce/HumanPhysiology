#!/usr/bin/env node
/* Headless check that the body's header fits the screen (Playwright + Chromium):
     node tests/header-check.mjs
   On desktop widths from 861 px (fitHeader() at the end of index.html drops labels step by step), in Full and in
   Simple and at the PhD / MD level, it checks that the page doesn't scroll sideways, the header stays on one row,
   and every header button is inside the window. Phones wrap the header and are covered by mobile-check.
   It serves the repository on a local port itself. Needs the playwright package. */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
process.env.LANG = "en_GB.UTF-8";   /* the browser in the site's own setting: an en-US one would show US units (UNITS JS) */
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  try { const body = await readFile(join(root, path || "index.html")); res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }); res.end(body); }
  catch(e){ res.writeHead(404); res.end("not found"); }
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/index.html`;

let failed = 0;
const browser = await chromium.launch();
for (const view of ["full", "simple"]) for (const level of ["hs", "phd"]) for (const w of [1920, 1440, 1280, 1100, 1024, 900, 861]){
  const ctx = await browser.newContext({ viewport: { width: w, height: 860 } });
  await ctx.addInitScript(v => { try { localStorage.setItem("hp.guide", JSON.stringify({ seen: true, view: v })); } catch(e){} }, view);
  const page = await ctx.newPage(), errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto(`${base}?level=${level}&hour=10`);
  await page.waitForSelector(".levels .gx-btn");
  await page.waitForTimeout(300);
  const r = await page.evaluate(() => {
    const h = document.querySelector("header.top"), vw = document.documentElement.clientWidth;
    const shown = [...h.querySelectorAll(".brand, .levels > *")].filter(x => x.getClientRects().length && getComputedStyle(x).visibility !== "hidden");
    const tops = new Set(shown.filter(x => x.closest(".levels")).map(x => Math.round(x.getBoundingClientRect().top + x.getBoundingClientRect().height / 2)));
    const out = shown.filter(x => x.getBoundingClientRect().right > vw + 1).map(x => x.id || x.className);
    return { sw: document.documentElement.scrollWidth, vw, rows: tops.size, out, steps: [...h.classList].filter(c => /^hf\d$/.test(c)).length };
  });
  const tag = `${view} ${level} ${w}px (${r.steps} step${r.steps === 1 ? "" : "s"})`;
  const bad = [r.sw > r.vw && `the page scrolls sideways (${r.sw} > ${r.vw})`, r.rows > 1 && `${r.rows} rows`, r.out.length && `off screen: ${r.out.join(", ")}`, errors.length && errors.join("; ")].filter(Boolean);
  if (bad.length){ failed++; console.log(`  ✗ ${tag}: ${bad.join("; ")}`); } else console.log(`  ✓ ${tag}`);
  await ctx.close();
}
await browser.close(); server.close();
console.log(failed ? `\n${failed} failed.` : "\nThe header fits.");
process.exit(failed ? 1 : 0);
