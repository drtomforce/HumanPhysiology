#!/usr/bin/env node
/* Headless check of focus mode on the lab's heart page (IMPROVEMENTS.md §10.3, §7.2), Playwright + Chromium:
     node tests/lab-check.mjs
   On a desktop (1440 × 900, the dock on the right) and a phone (390 × 844, the tray at the bottom) it checks that:
     - lab/ is up to date (node lab/build.mjs --check);
     - every scenario of the heart page puts the Simple view in focus: the dock lists live copies, and every
       canvas copy has something drawn in it; the sections it doesn't reach fold to their title, hidden until
       found (so Ctrl+F still finds them), and include none with a "Because of …" note; each step of the tour
       brings its section into view; Reset leaves focus and gives back every folded node as it was;
     - Leave focus keeps the scenario but unfolds the page, and Full shows no focus at all;
     - every question: Run it goes to its first watched figure, pins the question in the dock, shows a live
       copy of each watched figure in the result, and Back to the question returns to it;
     - no page raises an error.
   It serves the repository on a local port itself. Needs the playwright package. */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".webp": "image/webp", ".png": "image/png" };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  try { const body = await readFile(join(root, path || "index.html")); res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }); res.end(body); }
  catch(e){ res.writeHead(404); res.end("not found"); }
}).listen(0);
const site = `http://127.0.0.1:${server.address().port}/`;

let failed = 0;
const ok = (cond, msg) => { if (cond) console.log(`  ✓ ${msg}`); else { failed++; console.log(`  ✗ ${msg}`); } };
const wait = ms => new Promise(r => setTimeout(r, ms));

console.log("lab copies");
let fresh = true;
try { execFileSync(process.execPath, [join(root, "lab/build.mjs"), "--check"], { stdio: "pipe" }); } catch(e){ fresh = false; }
ok(fresh, "lab/ is up to date (node lab/build.mjs --check)");

const browser = await chromium.launch();
async function open(vp, url, view = "simple"){
  const phone = vp.width < 700;
  const ctx = await browser.newContext({ viewport: vp, isMobile: phone, hasTouch: phone });
  await ctx.addInitScript(v => { localStorage.setItem("hp.guide", JSON.stringify({ seen: true, view: v })); }, view);
  const page = await ctx.newPage(), errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto(site + url); await wait(1800);
  return { ctx, page, errors };
}
/* the dock's live copies, opening the tray first on a narrow screen */
const dockState = page => page.evaluate(async () => {
  const d = document.querySelector(".gx-dock"); if (!d) return null;
  if (!d.classList.contains("open") && getComputedStyle(d.querySelector(".gx-dk-tog svg")).display !== "none") d.querySelector(".gx-dk-tog").click();
  await new Promise(r => setTimeout(r, 400));
  const copies = [...d.querySelectorAll(".gx-dk-list .gx-mc")];
  const drawn = c => { const x = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < x.length; i += 16) if (x[i]) return true; return false; };
  return { n: copies.length, canvases: copies.filter(c => c.querySelector("canvas")).length, blank: copies.filter(c => { const cv = c.querySelector("canvas"); return cv && !drawn(cv); }).map(c => c.textContent.trim()) };
});
const foldState = page => page.evaluate(() => {
  const secs = [...document.querySelectorAll("[data-section]")];
  return {
    folded: secs.filter(s => s.classList.contains("gx-ff")).map(s => s.id),
    findable: secs.filter(s => s.classList.contains("gx-ff")).every(s => s.querySelector('[data-gx-ff][hidden="until-found"]')),
    noted: secs.filter(s => { const b = s.querySelector("[data-because]"); return b && b.children.length; }).map(s => s.id),
    open: secs.filter(s => !s.classList.contains("gx-ff") && s.id !== "systems").map(s => s.id)
  };
});
const snapshot = page => page.evaluate(() => [...document.querySelectorAll("[data-section] *")].filter(n => n.hasAttribute("hidden")).map(n => (n.id || n.className || n.tagName) + "=" + n.getAttribute("hidden")).join("|"));

const SCENS = await (async () => { const { ctx, page } = await open({ width: 1440, height: 900 }, "lab/heart.html?level=hs"); const s = await page.evaluate(() => OrganPage.get("alter.scenarios").map(x => x.id)); await ctx.close(); return s; })();
const QS = await (async () => { const { ctx, page } = await open({ width: 1440, height: 900 }, "lab/heart.html?level=hs"); const q = await page.evaluate(() => OrganPage.predict.questions().map(x => x.id)); await ctx.close(); return q; })();

for (const [tag, vp] of [["desktop", { width: 1440, height: 900 }], ["phone", { width: 390, height: 844 }]]){
  console.log(`${tag}: every scenario`);
  const errors = [];
  const bad = { focus: [], dock: [], blank: [], findable: [], noted: [], tour: [], reset: [] };
  /* the folds as they are with nothing on, to compare after Reset */
  const base = await open(vp, "lab/heart.html?level=hs");
  const before = await snapshot(base.page);
  await base.ctx.close();
  for (const id of SCENS){
    const { ctx, page, errors: e } = await open(vp, `lab/heart.html?level=hs&scenario=${id}`);
    if (!await page.evaluate(() => document.documentElement.classList.contains("gx-focus"))){ bad.focus.push(id); errors.push(...e); await ctx.close(); continue; }
    const d = await dockState(page);
    if (!d || !d.n) bad.dock.push(id);
    if (d && d.blank.length) bad.blank.push(`${id} (${d.blank.join(", ")})`);
    const f = await foldState(page);
    if (!f.findable) bad.findable.push(id);
    if (f.noted.some(s => f.folded.includes(s))) bad.noted.push(id);
    /* the tour: one step per open section, and each brings its section into view */
    const n = await page.evaluate(() => { const b = document.querySelector(".gx-tour .gx-tgo b"); const m = b && b.textContent.match(/of (\d+)/); return m ? +m[1] : 0; });
    let seen = 0;
    if (n === f.open.length){
      for (let i = 0; i < n; i++){
        if (i) await page.click('.gx-tour [data-gx-step="next"]'); else await page.click(".gx-tour .gx-tgo");
        await wait(900);
        if (await page.evaluate(sid => { const r = document.getElementById(sid).getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }, f.open[i])) seen++;
      }
    }
    if (!n || n !== f.open.length || seen !== n) bad.tour.push(`${id} (${seen}/${n} steps, ${f.open.length} open)`);
    await page.evaluate(() => document.querySelector("[data-alt-reset]").click()); await wait(600);
    const gone = await page.evaluate(() => !document.documentElement.classList.contains("gx-focus") && !document.querySelector(".gx-dock, .gx-tour, [data-gx-ff], .gx-ff"));
    if (!gone || await snapshot(page) !== before) bad.reset.push(id);
    errors.push(...e);
    await ctx.close();
  }
  const N = SCENS.length;
  ok(!bad.focus.length, `all ${N} scenarios put the page in focus${bad.focus.length ? " (not: " + bad.focus.join(", ") + ")" : ""}`);
  ok(!bad.dock.length, `the dock lists live copies for each${bad.dock.length ? " (none: " + bad.dock.join(", ") + ")" : ""}`);
  ok(!bad.blank.length, `every canvas copy has something drawn${bad.blank.length ? " (blank: " + bad.blank.join("; ") + ")" : ""}`);
  ok(!bad.findable.length, `unreached sections fold hidden until found${bad.findable.length ? " (not: " + bad.findable.join(", ") + ")" : ""}`);
  ok(!bad.noted.length, `no section with a "Because of …" note is folded${bad.noted.length ? " (" + bad.noted.join(", ") + ")" : ""}`);
  ok(!bad.tour.length, `the tour has a step per open section and each brings it into view${bad.tour.length ? ": " + bad.tour.join("; ") : ""}`);
  ok(!bad.reset.length, `Reset leaves focus and gives every folded node back as it was${bad.reset.length ? " (not: " + bad.reset.join(", ") + ")" : ""}`);
  ok(!errors.length, `no page errors${errors.length ? ": " + errors.slice(0, 3).join(" | ") : ""}`);

  console.log(`${tag}: Leave focus, and Full`);
  {
    const { ctx, page, errors: e } = await open(vp, "lab/heart.html?level=hs&scenario=inferiorMI");
    await page.click(".gx-dk-leave"); await wait(1500);
    ok(await page.evaluate(() => !document.documentElement.classList.contains("gx-focus") && !document.querySelector(".gx-dock, [data-gx-ff]") && !!document.querySelector('.op-alter [data-alt-scen="inferiorMI"][aria-pressed="true"]')),
      "Leave focus unfolds the page and keeps the scenario, and focus stays off");
    await ctx.close();
    const full = await open(vp, "lab/heart.html?level=hs&scenario=inferiorMI", "full");
    ok(await full.page.evaluate(() => !document.documentElement.classList.contains("gx-focus") && !document.querySelector(".gx-dock, .gx-tour, [data-gx-ff]")), "Full shows no focus mode");
    ok(!e.length && !full.errors.length, "no page errors");
    await full.ctx.close();
  }

  console.log(`${tag}: every question`);
  for (const qid of QS){
    const { ctx, page, errors: e } = await open(vp, "lab/heart.html?level=hs");
    const card = `#q-${qid}`;
    await page.evaluate(c => document.querySelector(c).scrollIntoView(), card);
    await page.locator(`${card} .q-choices button`).first().click(); await wait(200);
    await page.locator(`${card} .q-run`).click(); await wait(2500);
    const r = await page.evaluate(async id => {
      const q = OrganPage.predict.questions().find(x => x.id === id);
      const figs = q.watch.map(k => OrganPage.predict.find(k)).filter(w => w && !w.v);
      const first = figs[0] || OrganPage.predict.find(q.watch[0]);
      const box = first.box.getBoundingClientRect();
      const d = document.querySelector(".gx-dock"); if (d && !d.classList.contains("open") && getComputedStyle(d.querySelector(".gx-dk-tog svg")).display !== "none") d.querySelector(".gx-dk-tog").click();
      await new Promise(r => setTimeout(r, 400));
      const pin = document.querySelector(".gx-dk-pin");
      const copies = [...document.querySelectorAll(`#q-${id} .gx-q-figs .gx-mc`)];
      const drawn = c => { if (!c) return true; const x = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < x.length; i += 16) if (x[i]) return true; return false; };
      return { inView: box.top < innerHeight && box.bottom > 0, pinned: !!(pin && !pin.hidden && pin.textContent.includes(document.querySelector(`#q-${id} .q-title`).textContent.slice(0, 20))),
        figs: figs.length, copies: copies.length, drawn: copies.every(c => drawn(c.querySelector("canvas"))) };
    }, qid);
    ok(r.inView, `${qid}: Run it goes to the first watched figure`);
    ok(r.pinned, `${qid}: the question is pinned in the dock`);
    ok(r.copies === r.figs && r.drawn, `${qid}: the result shows a live copy of each of its ${r.figs} watched figures (${r.copies}), drawn`);
    await page.click(".gx-dk-pin [data-gx-back]"); await wait(1200);
    ok(await page.evaluate(c => { const r = document.querySelector(c).getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 && document.querySelector(".gx-dk-pin").hidden; }, card), `${qid}: Back to the question returns to it and unpins it`);
    ok(!e.length, `${qid}: no page errors${e.length ? ": " + e.slice(0, 3).join(" | ") : ""}`);
    await ctx.close();
  }
}

await browser.close(); server.close();
console.log(failed ? `\n${failed} failed` : "\nall passed");
process.exit(failed ? 1 : 0);
