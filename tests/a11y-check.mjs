#!/usr/bin/env node
/* Headless accessibility check of every organ and explore page and the body (Playwright + Chromium):
     node tests/a11y-check.mjs [page …]        e.g. node tests/a11y-check.mjs heart shock
   On each page, in Full, it checks that:
     - nothing in a figure looks clickable (a pointer cursor) without being reachable by keyboard;
     - every slider has a name and reads its value with its unit (aria-valuetext);
     - every button, link and field has a name;
     - no image (role="img") holds things to focus, which an image hides from screen readers;
     - every canvas figure is an image with a name;
     - a figure's parts are one tab stop, and the arrow keys move between them;
   and, on one organ page, that the Guide panel's Reduce motion choice holds the page still after a reload.
   It serves the repository on a local port itself. Needs the playwright package. */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
process.env.LANG = "en_GB.UTF-8";   /* the browser in the site's own setting: an en-US one would show US units (UNITS JS) */
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json" };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  try { const body = await readFile(join(root, path || "index.html")); res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }); res.end(body); }
  catch(e){ res.writeHead(404); res.end("not found"); }
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`;

const organs = readdirSync(join(root, "organs")).filter(f => f.endsWith(".html") && f !== "_template.html").map(f => `organs/${f}`);
const explore = readdirSync(join(root, "explore")).filter(f => f.endsWith(".html") && readFileSync(join(root, "explore", f), "utf8").includes("ORGAN ENGINE JS · BEGIN")).map(f => `explore/${f}`);
const want = process.argv.slice(2);
const pages = ["index.html", ...organs, ...explore].filter(p => !want.length || want.some(w => p.includes(w)));

let failed = 0;
const fail = (tag, msg) => { failed++; console.log(`  ✗ ${tag}: ${msg}`); };
const browser = await chromium.launch();
async function open(path, view = "full"){
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(v => { try { if (!localStorage.getItem("hp.guide")) localStorage.setItem("hp.guide", JSON.stringify({ seen: true, view: v })); } catch(e){} }, view);
  const page = await ctx.newPage(), errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto(base + path);
  await page.waitForTimeout(1800);   /* the engine's accessibility pass runs 0.4 s after the figures are built */
  return { ctx, page, errors };
}

for (const path of pages){
  const { ctx, page, errors } = await open(path);
  const r = await page.evaluate(() => {
    const shown = e => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden";
    const focusable = e => e.matches("a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex='-1'])") && !e.disabled;
    const all = [...document.querySelectorAll("body *")].filter(shown);
    const nameOf = e => (e.getAttribute("aria-label") || (e.getAttribute("aria-labelledby") || "").split(" ").map(id => document.getElementById(id)?.textContent || "").join(" ")
      || (e.labels && [...e.labels].map(l => l.textContent).join(" ")) || e.textContent || e.title || e.getAttribute("alt") || "").trim();
    const mouseOnly = all.filter(e => e.closest("svg") && getComputedStyle(e).cursor === "pointer" && getComputedStyle(e).pointerEvents !== "none"
      && !e.closest("a[href], button, label, [tabindex]") && !(e.parentElement && getComputedStyle(e.parentElement).cursor === "pointer"));
    const ranges = all.filter(e => e.matches("input[type=range]"));
    return {
      mouseOnly: mouseOnly.map(e => e.outerHTML.slice(0, 80)),
      rangeNoText: ranges.filter(e => !e.getAttribute("aria-valuetext")).map(e => e.id),
      rangeNoName: ranges.filter(e => !nameOf(e)).map(e => e.id),
      unnamed: all.filter(e => e.matches("button, a[href], input:not([type=hidden]), select, textarea") && !nameOf(e)).map(e => e.outerHTML.slice(0, 80)),
      imgWithFocus: [...document.querySelectorAll("[role=img]")].filter(f => [...f.querySelectorAll("*")].some(focusable)).map(f => f.id),
      canvasNoImg: all.filter(e => e.matches("canvas[data-export-name]") && (e.getAttribute("role") !== "img" || !e.getAttribute("aria-label"))).map(e => e.id),
      partGroups: [...new Set([...document.querySelectorAll("[data-part]")].map(n => n.closest("svg") || n.parentElement))]
        .filter(g => [...g.querySelectorAll("[data-part]")].filter(n => n.getAttribute("tabindex") === "0").length > 1).map(g => g.id)
    };
  });
  const tag = path.replace(/\.html$/, ""), before = failed;
  if (r.mouseOnly.length) fail(tag, `clickable only with a mouse: ${r.mouseOnly.slice(0, 3).join(" · ")}`);
  if (r.rangeNoText.length) fail(tag, `sliders that don't read their value: ${r.rangeNoText.join(", ")}`);
  if (r.rangeNoName.length) fail(tag, `sliders with no name: ${r.rangeNoName.join(", ")}`);
  if (r.unnamed.length) fail(tag, `controls with no name: ${r.unnamed.slice(0, 3).join(" · ")}`);
  if (r.imgWithFocus.length) fail(tag, `images holding focusable parts: ${r.imgWithFocus.join(", ")}`);
  if (r.canvasNoImg.length) fail(tag, `canvas figures that aren't named images: ${r.canvasNoImg.join(", ")}`);
  if (r.partGroups.length) fail(tag, `figures whose parts are more than one tab stop: ${r.partGroups.join(", ")}`);
  /* the arrow keys move between a figure's parts */
  /* a figure with a 2D / 3D toggle hides one view, and nothing in a hidden view can take the focus */
  const first = page.locator("[data-part][tabindex='0']:visible").first();
  if (await first.count()){
    await first.focus();
    const a = await page.evaluate(() => document.activeElement.dataset.part);
    await page.keyboard.press("ArrowRight");
    const b = await page.evaluate(() => document.activeElement.dataset && document.activeElement.dataset.part);
    if (!b || a === b) fail(tag, `the arrow key didn't move from the part "${a}"`);
  }
  if (errors.length) fail(tag, errors.join("; "));
  if (failed === before) console.log(`  ✓ ${tag}`);
  await ctx.close();
}

/* Reduce motion, chosen in the Guide panel, holds the page still after the reload */
if (!want.length || want.some(w => "heart".includes(w))){
  const { ctx, page } = await open("organs/heart.html", "simple");
  await page.click(".gx-btn[aria-label=Guide]");
  await Promise.all([page.waitForEvent("load"), page.click("[data-gx-motion=still]")]);
  await page.waitForTimeout(1200);
  const s = await page.evaluate(() => ({ rm: document.documentElement.classList.contains("rm"), paused: OrganPage.state().paused, reduced: OrganPage.reducedMotion }));
  if (!(s.rm && s.paused && s.reduced)) fail("motion", `Reduce motion didn't hold the page still: ${JSON.stringify(s)}`);
  else console.log("  ✓ Reduce motion holds the page still");
  await ctx.close();
}

await browser.close(); server.close();
console.log(failed ? `\n${failed} problem(s).` : "\nAll pages pass.");
process.exit(failed ? 1 : 0);
