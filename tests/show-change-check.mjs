#!/usr/bin/env node
/* Headless check of Show the change on every organ and explore page (Playwright + Chromium):
     node tests/show-change-check.mjs              every page
     node tests/show-change-check.mjs bones skin   just those
   - every scenario has a look line that starts with Watch, and focus mode's dock shows it;
   - Show the change starts from the page with nothing changed, moves it in steps (a slider glides, a switch flips), keeps the changes
     bar, the address and focus mode as they are, and ends with every slider, param and readout as the scenario had them;
   - using another control ends it at once, on the scenario;
   - with Reduce motion nothing moves: the button switches between before and after;
   - in Full the row is under the changes bar, and on a phone playing opens the tray, with nothing off screen.
   The page's clock runs 12 times as fast while a scenario plays. Prints how many of the scenarios glide. */
import { createServer } from "node:http";
import { readFile, readdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
process.env.LANG = "en_GB.UTF-8";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json" };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  try { const body = await readFile(join(root, path)); res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }); res.end(body); }
  catch(e){ res.writeHead(404); res.end("not found"); }
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`;
const want = process.argv.slice(2);
const files = (await Promise.all(["organs", "explore"].map(async d => (await readdir(join(root, d))).filter(f => f.endsWith(".html") && !f.startsWith("_") && f !== "questions.html").map(f => `${d}/${f}`)))).flat()
  .filter(f => !want.length || want.some(w => f.includes(w)));

const browser = await chromium.launch(), fails = [];
let glides = 0, total = 0;
async function open(path, { width = 1440, height = 900, phone = false, view = "simple", still = false, fast = 1 } = {}){
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone, reducedMotion: still ? "reduce" : "no-preference" });
  await ctx.addInitScript(([view, fast]) => {
    try { localStorage.setItem("hp.guide", JSON.stringify({ seen: true, view })); } catch(e){}
    if (fast > 1){ const now = performance.now.bind(performance), raf = window.requestAnimationFrame.bind(window); performance.now = () => now() * fast; window.requestAnimationFrame = f => raf(t => f(t * fast)); }
  }, [view, fast]);
  const page = await ctx.newPage(); page.on("pageerror", e => fails.push(`${path}: ${e.message}`));
  await page.goto(base + path, { waitUntil: "load" }); await page.waitForSelector(".op-alter [data-alt-scen]", { state: "attached" });
  return page;
}
async function every(path){
  const page = await open(path + "?level=hs", { fast: 12 });
  const r = await page.evaluate(async () => {
    const O = window.OrganPage, $ = s => document.querySelector(s), wait = ms => new Promise(r => setTimeout(r, ms)), bad = [];
    const until = async f => { for (let i = 0; i < 200; i++){ if (f()) return true; await wait(30); } return false; };
    const ranges = () => [...document.querySelectorAll("input[type=range]")].map(n => n.value).join();
    const tiles = keys => keys.map(k => { const w = O.predict.find(k), t = w && w.node.closest(".ro, .stat"); return t ? (t.querySelector(".v") || t).textContent.replace(/[▲▼][\d.,]+/g, "").trim() : ""; }).join("|");
    const address = () => { const p = new URLSearchParams(location.search); return p.toString(); };
    let glide = 0;
    O.set({ paused: true });
    for (const sc of O.get("alter.scenarios")){
      const reset = $("[data-alt-reset]"); if (reset) reset.click();
      $(`[data-alt-scen="${sc.id}"]`).click();
      if (!/^Watch .+\.$/.test(sc.look || "")) bad.push(`${sc.id}: no look line`);
      if (!await until(() => $(".gx-dock .op-show:not([hidden]) .op-look"))){ bad.push(`${sc.id}: no row in the dock`); continue; }
      if ($(".op-look").textContent !== sc.look) bad.push(`${sc.id}: the dock says "${$(".op-look").textContent}"`);
      await wait(280);
      const was = { r: ranges(), t: tiles(sc.watch || []), a: address(), bar: $("[data-alter]").innerHTML };
      const states = new Set();
      $("[data-show]").click();
      const first = $(".op-said").textContent; if (first !== "Before") bad.push(`${sc.id}: starts at "${first}"`);
      const ok = await until(() => { states.add(ranges() + $(".op-said").textContent); if ($(".op-show.on") && ($("[data-alter]").innerHTML !== was.bar || address() !== was.a || !document.documentElement.classList.contains("gx-focus"))) bad.push(`${sc.id}: the bar, the address or focus mode changed while it played`); return !$(".op-show.on"); });
      if (!ok) bad.push(`${sc.id}: never ended`);
      if (states.size > 3) glide++;
      if (states.size < 2) bad.push(`${sc.id}: nothing moved`);
      await wait(280);
      if (ranges() !== was.r) bad.push(`${sc.id}: the sliders ended elsewhere`);
      if (address() !== was.a) bad.push(`${sc.id}: the address ended as ${address()}, was ${was.a}`);
      const t = tiles(sc.watch || []); if (t !== was.t) bad.push(`${sc.id}: the readouts ended as ${t}, were ${was.t}`);
      if ($(`[data-alt-scen="${sc.id}"]`).getAttribute("aria-pressed") !== "true") bad.push(`${sc.id}: not the scenario at the end`);
    }
    return { bad: [...new Set(bad)], glide, n: O.get("alter.scenarios").length };
  });
  fails.push(...r.bad.map(b => `${path} ${b}`)); glides += r.glide; total += r.n;
  await page.context().close();
}
const first = page => page.evaluate(() => window.OrganPage.get("alter.scenarios")[0].id);
const row = page => page.evaluate(() => { const n = document.querySelector(".op-show"); if (!n || n.hidden) return null; const r = n.getBoundingClientRect(); return { l: r.left, r: r.right, h: r.height, vw: innerWidth, on: n.classList.contains("on"), btn: n.querySelector("[data-show]").textContent, inDock: !!n.closest(".gx-dock"), open: !!document.querySelector(".gx-dock.open"), wide: document.documentElement.scrollWidth }; });
async function ways(path){
  /* another control ends it, on the scenario; then acts */
  let page = await open(path), id = await first(page);
  await page.evaluate(id => document.querySelector(`[data-alt-scen="${id}"]`).click(), id); await page.waitForSelector(".gx-dock .op-show");
  const url = await page.evaluate(() => new Promise(r => setTimeout(() => r(location.search), 400)));
  await page.click("[data-show]"); await page.waitForTimeout(300);
  let r = await row(page); if (!r.on || r.btn !== "Skip") fails.push(`${path}: playing shows ${JSON.stringify(r)}`);
  await page.click("[data-show]"); r = await row(page); if (r.on) fails.push(`${path}: Skip didn't end it`);
  await page.click("[data-show]"); await page.waitForTimeout(200); await page.click(".op-alter [data-alt-scen-toggle]"); r = await row(page);
  if (r.on || await page.evaluate(() => location.search) !== url || !await page.isVisible(".alt-scen")) fails.push(`${path}: another control didn't end it on the scenario and act`);
  await page.keyboard.press("Escape"); await page.click("[data-show]"); await page.waitForTimeout(200); await page.click("[data-alt-reset]"); await page.waitForTimeout(400);
  if (await row(page) || await page.evaluate(() => !document.querySelector(".op-alter.empty"))) fails.push(`${path}: Reset while it plays doesn't leave a healthy page`);
  await page.context().close();
  /* Full, then Reduce motion */
  page = await open(`${path}?scenario=${id}`, { view: "full", still: true }); r = await row(page);
  if (!r || r.inDock || r.btn !== "Show before") fails.push(`${path}: Full with Reduce motion shows ${JSON.stringify(r)}`);
  else {
    await page.click("[data-show]"); await page.waitForTimeout(300); r = await row(page); if (!r.on || r.btn !== "Show after") fails.push(`${path}: before shows ${JSON.stringify(r)}`);
    await page.click("[data-show]"); r = await row(page); if (r.on || r.btn !== "Show before") fails.push(`${path}: after shows ${JSON.stringify(r)}`);
  }
  await page.context().close();
  /* a phone */
  page = await open(`${path}?scenario=${id}`, { width: 360, height: 740, phone: true }); await page.waitForSelector(".gx-dock .op-show"); await page.waitForTimeout(300);
  await page.tap("[data-show]"); await page.waitForTimeout(400); r = await row(page);
  if (!r.on || !r.open || r.l < 0 || r.r > 361 || r.wide > 361) fails.push(`${path} on a phone: ${JSON.stringify(r)}`);
  await page.context().close();
}
const queue = [...files.map(f => () => every(f)), ...files.map(f => () => ways(f))];
await Promise.all([0, 1, 2].map(async () => { while (queue.length){ const job = queue.shift(); try { await job(); } catch(e){ fails.push(`${e.message.split("\n").slice(0, 3).join(" ")} in ${job}`); } } }));
await browser.close(); server.close();
for (const f of fails) console.log("FAIL " + f);
if (!fails.length) console.log(`ok: ${total} scenarios on ${files.length} pages, ${glides} of them glide`);
process.exit(fails.length ? 1 : 0);
