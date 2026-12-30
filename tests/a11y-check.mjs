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
     - a paragraph's glossary words are one tab stop, Left and Right move between them, the one in focus is described
       by its definition, and Escape closes it;
     - every figure is described by its readouts or by a sentence on what it shows now (O.describe), and that
       sentence has no hole in it (NaN, undefined…), follows a change, and reads US units when they are on;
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
const report = (tag, msg) => { failed++; console.log(`  ✗ ${tag}: ${msg}`); };
const fail = report;
const browser = await chromium.launch();
async function open(path, view = "full"){
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(v => { try { if (!localStorage.getItem("hp.guide")) localStorage.setItem("hp.guide", JSON.stringify({ seen: true, view: v })); } catch(e){} }, view);
  const page = await ctx.newPage(), errors = [];
  page.on("pageerror", e => errors.push(e.message));
  /* the body's opening text at High school has one glossary word a paragraph: College has enough to try the arrow keys on */
  await page.goto(base + path + (path === "index.html" ? "?level=college&hour=17.5" : ""));
  await page.waitForTimeout(1800);   /* the engine's accessibility pass runs 0.4 s after the figures are built */
  return { ctx, page, errors };
}

/* three pages at a time */
const three = async (list, f) => { const left = [...list]; await Promise.all([0, 1, 2].map(async () => { while (left.length) await f(left.shift()); })); };
await three(pages, async path => {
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
      undescribed: [...document.querySelectorAll("[data-section] [data-export-name], #scene")].filter(f => !(f.getAttribute("aria-describedby") || "").split(" ").some(id => document.getElementById(id)?.textContent.trim())).filter(shown).map(f => f.id),
      holes: [...document.querySelectorAll("#figNow p, #sceneNow")].filter(p => p.textContent.trim().length < 20 || /NaN|undefined|null|Infinity|\[object|\$\{/.test(p.textContent)).map(p => `${p.id} "${p.textContent}"`),
      termStops: (() => {
        const stops = new Map();
        for (const n of document.querySelectorAll(".term")){ const b = n.closest("p, li, dd, dt, td, th, h2, h3, h4, figcaption, summary, label") || n.parentElement; stops.set(b, (stops.get(b) || 0) + (n.tabIndex === 0 ? 1 : 0)); }
        return [...stops].filter(([, k]) => k !== 1).map(([b, k]) => `${k} in "${b.textContent.trim().slice(0, 40)}…"`);
      })(),
      partGroups: [...new Set([...document.querySelectorAll("[data-part]")].map(n => n.closest("svg") || n.parentElement))]
        .filter(g => [...g.querySelectorAll("[data-part]")].filter(n => n.getAttribute("tabindex") === "0").length > 1).map(g => g.id)
    };
  });
  const tag = path.replace(/\.html$/, ""), bad = [], fail = (t, m) => { bad.push(m); report(t, m); };
  if (r.mouseOnly.length) fail(tag, `clickable only with a mouse: ${r.mouseOnly.slice(0, 3).join(" · ")}`);
  if (r.rangeNoText.length) fail(tag, `sliders that don't read their value: ${r.rangeNoText.join(", ")}`);
  if (r.rangeNoName.length) fail(tag, `sliders with no name: ${r.rangeNoName.join(", ")}`);
  if (r.unnamed.length) fail(tag, `controls with no name: ${r.unnamed.slice(0, 3).join(" · ")}`);
  if (r.imgWithFocus.length) fail(tag, `images holding focusable parts: ${r.imgWithFocus.join(", ")}`);
  if (r.canvasNoImg.length) fail(tag, `canvas figures that aren't named images: ${r.canvasNoImg.join(", ")}`);
  if (r.partGroups.length) fail(tag, `figures whose parts are more than one tab stop: ${r.partGroups.join(", ")}`);
  if (r.termStops.length) fail(tag, `paragraphs whose glossary words aren't one tab stop: ${r.termStops.slice(0, 3).join(" · ")}`);
  if (r.undescribed.length) fail(tag, `figures with no description: ${r.undescribed.join(", ")}`);
  if (r.holes.length) fail(tag, `descriptions with a hole: ${r.holes.slice(0, 3).join(" · ")}`);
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
  /* the arrow keys move between a paragraph's glossary words, and Tab leaves the paragraph */
  const words = await page.evaluateHandle(() => [...document.querySelectorAll("p")].find(p => p.getClientRects().length && p.querySelectorAll(".term").length > 2 && [...p.querySelectorAll(".term")].every(n => n.getClientRects().length)) || null);
  if (!words.asElement()) fail(tag, "no paragraph with three glossary words to try the keys on");
  else {
    const on = () => page.evaluate(p => {
      const n = document.activeElement, list = [...p.querySelectorAll(".term")], d = document.getElementById(n.getAttribute("aria-describedby") || "none");
      return { i: list.indexOf(n), n: list.length, said: d ? d.textContent.length : 0, open: !!d && d.classList.contains("on"), stops: list.filter(x => x.tabIndex === 0).length };
    }, words);
    const press = async k => { await page.keyboard.press(k); return on(); };
    await page.evaluate(p => { p.scrollIntoView({ block: "center", behavior: "instant" }); }, words);
    await page.waitForTimeout(300);
    await page.evaluate(p => p.querySelector(".term").focus({ preventScroll: true }), words);
    const next = await press("ArrowRight"), last = await press("End"), wrap = await press("ArrowRight"), back = await press("ArrowLeft"), shut = await press("Escape");
    if (next.i !== 1 || last.i !== last.n - 1 || wrap.i !== 0 || back.i !== back.n - 1) fail(tag, `the arrow keys don't move between glossary words: ${[next, last, wrap, back].map(x => x.i).join(", ")} of ${last.n}`);
    if (next.said < 20 || !next.open) fail(tag, "a glossary word in focus isn't described by its definition");
    if (shut.open || shut.i !== back.i) fail(tag, "Escape doesn't close the definition and leave the focus on the word");
    if (back.stops !== 1) fail(tag, `${back.stops} tab stops after moving`);
    if ((await press("Tab")).i !== -1) fail(tag, "Tab doesn't leave the paragraph");
    await page.evaluate(p => p.querySelector(".term").focus({ preventScroll: true }), words);
    if ((await press("Shift+Tab")).i !== -1) fail(tag, "Shift+Tab doesn't leave the paragraph");
  }
  if (errors.length) fail(tag, errors.join("; "));
  if (!bad.length) console.log(`  ✓ ${tag}`);
  await ctx.close();
});

/* the descriptions in every scenario: none has a hole, and they say something else than on the healthy page */
const texts = page => page.evaluate(() => Object.fromEntries([...document.querySelectorAll("#figNow p")].map(p => [p.id, p.textContent])));
await three(pages.filter(p => p !== "index.html"), async path => {
  const { ctx, page, errors } = await open(path), healthy = await texts(page), tag = path.replace(/\.html$/, "");
  if (Object.keys(healthy).length){
    const ids = await page.evaluate(() => [...document.querySelectorAll("[data-alt-scen]")].map(b => b.dataset.altScen)); let moved = 0;
    for (const id of ids){
      await page.evaluate(id => document.querySelector(`[data-alt-scen="${id}"]`).click(), id);
      await page.waitForTimeout(500);
      /* they are rewritten every 2 s, and when the figure takes the focus */
      await page.evaluate(() => document.querySelectorAll('[aria-describedby*="-now"]').forEach(f => f.dispatchEvent(new FocusEvent("focusin", { bubbles: true }))));
      const now = await texts(page), bad = Object.entries(now).filter(([, t]) => /NaN|undefined|null|Infinity|\[object/.test(t));
      if (bad.length) fail(tag, `scenario ${id}: ${bad.map(b => b.join(" ")).join(" · ")}`);
      if (Object.keys(now).some(k => now[k] !== healthy[k])) moved++;
    }
    /* homeostasis has only the loop's own drawing without readouts, which no scenario changes */
    if (!moved && !path.includes("homeostasis")) fail(tag, "no scenario changes a description");
    if (errors.length) fail(tag, errors.join("; "));
    console.log(`  ✓ ${tag}: ${Object.keys(healthy).length} descriptions through ${ids.length} scenarios`);
  }
  await ctx.close();
});

/* a description is kept up while its figure is off screen: the exercise map's clock and its heart agree */
if (!want.length || want.some(w => "exercise".includes(w))){
  const { ctx, page } = await open("explore/exercise.html"), at = async v => {
    await page.evaluate(v => { scrollTo(0, 1e6); __exercise.setPlay(v); document.getElementById("mapFig").dispatchEvent(new FocusEvent("focusin", { bubbles: true })); }, v);
    return page.textContent("#mapFig-now");
  };
  const rest = await at(.01), run = await at(.5);
  if (!/^Resting/.test(rest) || !/^Minute/.test(run) || +/beats (\d+)/.exec(run)[1] < +/beats (\d+)/.exec(rest)[1] + 40) fail("exercise", `the map's description stands still off screen: ${rest} → ${run}`);
  else console.log("  ✓ a description follows the session while its figure is off screen");
  await ctx.close();
}

/* the body's description: every system, both sexes, asleep and in the run; then US units */
if (!want.length || want.includes("index")){
  const { ctx, page, errors } = await open("index.html?hour=12&live=circulatory&shown=circulatory,integumentary");
  const r = await page.evaluate(() => {
    const store = window.store = HumanPhysiology.store, out = [], s = store.get();
    for (const id of Object.keys(s.shown)) for (const hour of [3, 12.75, 17.5]) for (const sex of ["f", "m"])
      out.push([`${id} ${hour} ${sex}`, HumanPhysiology.bodyNow({ ...s, hour, sex, live: id, shown: { ...s.shown, [id]: true } })]);
    return out;
  });
  const bad = r.filter(([, t]) => /NaN|undefined|null|Infinity|\[object/.test(t));
  if (bad.length) fail("body", `descriptions with a hole: ${bad.slice(0, 3).map(b => b.join(": ")).join(" · ")}`);
  if (new Set(r.map(x => x[1])).size < 33)   /* 10 systems at 3 hours, and the reproductive system's other sex */
    fail("body", "the description doesn't follow the hour, the live system and the sex");
  const say = () => page.textContent("#sceneNow"), was = await say();
  await page.evaluate(() => store.set({ hour: 3 })); await page.waitForTimeout(2300);
  if (!/^12:00, rest\./.test(was) || !/^03:00, sleep: /.test(await say())) fail("body", `the description doesn't follow the hour: ${was} → ${await say()}`);
  await page.evaluate(() => Units.set("us")); await page.waitForTimeout(2300);
  if (!/core temperature 9\d\.\d °F/.test(await say())) fail("body", `no °F with US units on: ${await say()}`);
  await page.evaluate(() => store.set({ topic: "heart" })); await page.waitForTimeout(2300);
  if (!/Zoomed in on: heart/.test(await say())) fail("body", `an open organ isn't named: ${await say()}`);
  if (errors.length) fail("body", errors.join("; "));
  console.log("  ✓ the body's description follows the hour, the live system, the sex, the units and an open organ");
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
