#!/usr/bin/env node
/* Headless check of focus mode on the organ and explore pages (IMPROVEMENTS.md §10.3, §7.2), Playwright + Chromium:
     node tests/focus-check.mjs                       every organ and explore page
     node tests/focus-check.mjs --page=lungs --page=shock   just those
   Pages run a few at a time (--jobs=<n>, 4 by default); each page's lines are printed when it is done.
   For each page, on a desktop (1440 × 900, the dock on the right) and a phone (390 × 844, the tray at the bottom) it checks that:
     - the page's hints are sound: at most three scenarios with starter: true, alter.groups (if any)
       names every group the scenarios use and no other, at most one section with data-start, and every
       scenario has a watch hint, whose keys the page has and at least one of which is a figure;
     - every scenario of the page puts the Simple view in focus: the dock lists live copies, and every
       canvas copy has something drawn in it, the copies fit the dock's width, at least one copy is a figure, not only
       readouts, and everything the scenario's watch hint names is there; the sections it doesn't reach fold to their title, hidden until
       found (so Ctrl+F still finds them), and include none with a "Because of …" note; each step of the tour
       brings its section into view; Reset leaves focus and gives back every folded node as it was;
     - Leave focus keeps the scenario but unfolds the page, and Full shows no focus at all;
     - every question: Run it goes to its first watched figure, pins the question in the dock, shows a live
       copy of each watched figure in the result, and Back to the question returns to it;
     - no page raises an error.
   It serves the repository on a local port itself. Needs the playwright package. */
import { createServer } from "node:http";
import { readFile, readdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
process.env.LANG = "en_GB.UTF-8";   /* the browser in the site's own setting: an en-US one would show US units (UNITS JS) */
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".webp": "image/webp", ".png": "image/png" };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  try { const body = await readFile(join(root, path || "index.html")); res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }); res.end(body); }
  catch(e){ res.writeHead(404); res.end("not found"); }
}).listen(0);
const site = `http://127.0.0.1:${server.address().port}/`;

let failed = 0;
/* a log for one task: its lines are printed together when it ends, so pages checked side by side don't mix */
const logger = () => { const lines = []; return { lines, out: m => lines.push(m), ok: (cond, msg) => { if (cond) lines.push(`  ✓ ${msg}`); else { failed++; lines.push(`  ✗ ${msg}`); } } }; };
const wait = ms => new Promise(r => setTimeout(r, ms));
/* poll fn(arg) in the page until it is true or ms pass: a smooth scroll ends later on a busy machine */
const until = (page, fn, arg, ms = 4000) => page.waitForFunction(fn, arg, { timeout: ms, polling: 100 }).then(() => true, () => false);


const browser = await chromium.launch();
async function open(vp, url, view = "simple"){
  const phone = vp.width < 700;
  const ctx = await browser.newContext({ viewport: vp, isMobile: phone, hasTouch: phone });
  await ctx.addInitScript(v => { localStorage.setItem("hp.guide", JSON.stringify({ seen: true, view: v })); }, view);
  const page = await ctx.newPage(), errors = [];
  page.on("pageerror", e => errors.push(e.message + ((e.stack || "").split("\n")[1] || "").replace(/\s+at /, " at ").replace(site, "")));
  /* ready: the page's scripts and the calm page (CALM JS) have run, and a scenario in the address has put Simple in focus;
     then a few frames so the figures and live copies are drawn */
  await page.goto(site + url);
  await page.waitForFunction(() => document.readyState === "complete" && document.querySelector(".gx-otp"), null, { timeout: 20000 });
  if (view === "simple" && /[?&]scenario=/.test(url)) await until(page, () => document.documentElement.classList.contains("gx-focus"), null, 3000);
  await wait(600);
  return { ctx, page, errors };
}
/* the dock's live copies, opening the tray first on a narrow screen */
const dockState = page => page.evaluate(async () => {
  const d = document.querySelector(".gx-dock"); if (!d) return null;
  if (!d.classList.contains("open") && getComputedStyle(d.querySelector(".gx-dk-tog svg")).display !== "none") d.querySelector(".gx-dk-tog").click();
  await new Promise(r => setTimeout(r, 400));
  const copies = [...d.querySelectorAll(".gx-dk-list .gx-mc")];
  const drawn = c => { const x = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < x.length; i += 16) if (x[i]) return true; return false; };
  const l = d.querySelector(".gx-dk-list");
  return { wide: l.scrollWidth > l.clientWidth + 1, n: copies.length, figs: copies.filter(c => !c.classList.contains("gx-mc-tile")).length, canvases: copies.filter(c => c.querySelector("canvas")).length, blank: copies.filter(c => { const cv = c.querySelector("canvas"); return cv && !drawn(cv); }).map(c => c.textContent.trim()) };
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

const arg = k => process.argv.filter(a => a.startsWith(`--${k}=`)).map(a => a.slice(k.length + 3));
/* every organ and explore page built on the engine, by id: organs/<id>.html or explore/<id>.html */
const FILE = Object.fromEntries((await Promise.all(["organs", "explore"].map(async d => (await readdir(join(root, d)))
  .filter(f => f.endsWith(".html") && !f.startsWith("_") && f !== "questions.html").map(f => [f.slice(0, -5), `${d}/${f}`])))).flat());
const PAGES = arg("page").length ? arg("page") : Object.keys(FILE).sort();
const JOBS = +(arg("jobs")[0] || 4);

/* the page's scenarios, questions, sections and watch keys, and whether every hint names one of them */
async function facts(id){
  const { ctx, page } = await open({ width: 1440, height: 900 }, `${FILE[id]}?level=hs`);
  const f = await page.evaluate(() => {
    const all = OrganPage.get("alter.scenarios"), scens = all.map(x => x.id), order = OrganPage.get("alter.groups");
    const bad = [], used = [...new Set(all.map(x => x.group).filter(Boolean))];
    const starters = all.filter(x => x.starter).map(x => x.id);
    if (starters.length > 3) bad.push("more than three starters: " + starters.join(", "));
    if (order && (order.length !== used.length || used.some(g => !order.includes(g)))) bad.push(`alter.groups ${order.join(", ")} against ${used.join(", ")}`);
    if (document.querySelectorAll("[data-section][data-start]").length > 1) bad.push("more than one data-start");
    for (const x of all){
      const w = (x.watch || []).map(k => [k, OrganPage.predict.find(k)]);
      for (const [k, f] of w) if (!f) bad.push(`watch ${x.id}: ${k}`);
      if (!w.some(([, f]) => f && !f.v)) bad.push(`${x.id} has no watch hint that names a figure`);
    }
    return { scens, watch: Object.fromEntries(all.map(x => [x.id, new Set(x.watch || []).size])), starter: starters, qs: OrganPage.predict.questions().map(x => x.id), bad };
  });
  await ctx.close();
  return f;
}

async function check(id, tag, vp, F, { ok, out }){
  const URL0 = `${FILE[id]}?level=hs`, SCENS = F.scens, QS = F.qs;
  const one = F.starter[0] || SCENS[0];
  out(`${id}, ${tag}: every scenario`);
  const errors = [];
  const bad = { focus: [], dock: [], wide: [], figs: [], hint: [], blank: [], findable: [], noted: [], tour: [], reset: [] };
  /* the folds as they are with nothing on, to compare after Reset */
  const base = await open(vp, URL0);
  const before = await snapshot(base.page);
  await base.ctx.close();
  for (const sid of SCENS){
    const { ctx, page, errors: e } = await open(vp, `${URL0}&scenario=${sid}`);
    if (!await page.evaluate(() => document.documentElement.classList.contains("gx-focus"))){ bad.focus.push(sid); errors.push(...e); await ctx.close(); continue; }
    const d = await dockState(page);
    if (!d || !d.n) bad.dock.push(sid);
    else if (!d.figs) bad.figs.push(sid);
    if (d && d.n < F.watch[sid]) bad.hint.push(`${sid} (${d.n} of ${F.watch[sid]})`);
    if (d && d.wide) bad.wide.push(sid);
    if (d && d.blank.length) bad.blank.push(`${sid} (${d.blank.join(", ")})`);
    const f = await foldState(page);
    if (!f.findable) bad.findable.push(sid);
    if (f.noted.some(s => f.folded.includes(s))) bad.noted.push(sid);
    /* the tour: one step per open section, and each brings its section into view. A scenario that plays out
       over time can reach more sections as it goes, so the tour is followed as it is at each step. */
    const tour = () => page.evaluate(() => { const b = document.querySelector(".gx-tour .gx-tgo"), m = b && b.querySelector("b").textContent.match(/(\d+) of (\d+)/), nx = document.querySelector('.gx-tour [data-gx-step="next"]');
      return b ? { sec: b.dataset.gxSec, i: +m[1], n: +m[2], last: !nx || nx.disabled } : null; });
    let seen = 0, steps = 0, t = await tour();
    for (let i = 0; t && i < 12; i++){
      if (i) await page.click('.gx-tour [data-gx-step="next"]'); else await page.click(".gx-tour .gx-tgo");
      t = await tour(); if (!t) break;
      steps++;
      if (await until(page, s => { const r = document.getElementById(s).getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }, t.sec)) seen++;
      await wait(300);
      t = await tour(); if (!t || t.last) break;
    }
    const f2 = await foldState(page);
    if (!t || !steps || seen !== steps || t.n !== f2.open.length) bad.tour.push(`${sid} (${seen}/${steps} steps in view, ${t ? t.n : 0} steps for ${f2.open.length} open)`);
    await page.evaluate(() => document.querySelector("[data-alt-reset]").click()); await wait(600);
    const gone = await page.evaluate(() => !document.documentElement.classList.contains("gx-focus") && !document.querySelector(".gx-dock, .gx-tour, [data-gx-ff], .gx-ff"));
    if (!gone || await snapshot(page) !== before) bad.reset.push(sid);
    errors.push(...e);
    await ctx.close();
  }
  const N = SCENS.length;
  ok(!bad.focus.length, `all ${N} scenarios put the page in focus${bad.focus.length ? " (not: " + bad.focus.join(", ") + ")" : ""}`);
  ok(!bad.dock.length, `the dock lists live copies for each${bad.dock.length ? " (none: " + bad.dock.join(", ") + ")" : ""}`);
  ok(!bad.wide.length, `the dock's copies fit its width${bad.wide.length ? " (too wide: " + bad.wide.join(", ") + ")" : ""}`);
  ok(!bad.figs.length, `each dock shows a figure, not only readouts${bad.figs.length ? " (only readouts: " + bad.figs.join(", ") + ")" : ""}`);
  ok(!bad.hint.length, `each dock shows everything its scenario's watch hint names${bad.hint.length ? " (missing: " + bad.hint.join(", ") + ")" : ""}`);
  ok(!bad.blank.length, `every canvas copy has something drawn${bad.blank.length ? " (blank: " + bad.blank.join("; ") + ")" : ""}`);
  ok(!bad.findable.length, `unreached sections fold hidden until found${bad.findable.length ? " (not: " + bad.findable.join(", ") + ")" : ""}`);
  ok(!bad.noted.length, `no section with a "Because of …" note is folded${bad.noted.length ? " (" + bad.noted.join(", ") + ")" : ""}`);
  ok(!bad.tour.length, `the tour has a step per open section and each brings it into view${bad.tour.length ? ": " + bad.tour.join("; ") : ""}`);
  ok(!bad.reset.length, `Reset leaves focus and gives every folded node back as it was${bad.reset.length ? " (not: " + bad.reset.join(", ") + ")" : ""}`);
  ok(!errors.length, `no page errors${errors.length ? ": " + errors.slice(0, 3).join(" | ") : ""}`);

  out(`${id}, ${tag}: Leave focus, and Full`);
  {
    const { ctx, page, errors: e } = await open(vp, `${URL0}&scenario=${one}`);
    await page.click(".gx-dk-leave"); await wait(1500);
    ok(await page.evaluate(s => !document.documentElement.classList.contains("gx-focus") && !document.querySelector(".gx-dock, [data-gx-ff]") && !!document.querySelector(`.op-alter [data-alt-scen="${s}"][aria-pressed="true"]`), one),
      "Leave focus unfolds the page and keeps the scenario, and focus stays off");
    await ctx.close();
    const full = await open(vp, `${URL0}&scenario=${one}`, "full");
    ok(await full.page.evaluate(() => !document.documentElement.classList.contains("gx-focus") && !document.querySelector(".gx-dock, .gx-tour, [data-gx-ff]")), "Full shows no focus mode");
    ok(!e.length && !full.errors.length, "no page errors");
    await full.ctx.close();
  }

  out(`${id}, ${tag}: every question`);
  for (const qid of QS){
    const { ctx, page, errors: e } = await open(vp, URL0);
    const card = `#q-${qid}`;
    await page.evaluate(c => document.querySelector(c).scrollIntoView(), card);
    /* a card shows only its title until opened (Fold long blocks): open it by its title first */
    const head = page.locator(`${card} .q-head`);
    if (await head.getAttribute("aria-expanded") === "false"){ await head.click(); await wait(200); }
    await page.locator(`${card} .q-choices button`).first().click(); await wait(200);
    await page.locator(`${card} .q-run`).click(); await wait(2500);
    const r = await page.evaluate(async id => {
      const q = OrganPage.predict.questions().find(x => x.id === id);
      const figs = q.watch.map(k => OrganPage.predict.find(k)).filter(w => w && !w.v);
      const box = document.querySelector(`#q-${id} .q-verdict`).getBoundingClientRect();
      const d = document.querySelector(".gx-dock"); if (d && !d.classList.contains("open") && getComputedStyle(d.querySelector(".gx-dk-tog svg")).display !== "none") d.querySelector(".gx-dk-tog").click();
      await new Promise(r => setTimeout(r, 400));
      const pin = document.querySelector(".gx-dk-pin");
      const copies = [...document.querySelectorAll(`#q-${id} .gx-q-figs .gx-mc`)];
      const drawn = c => { if (!c) return true; const x = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < x.length; i += 16) if (x[i]) return true; return false; };
      return { inView: box.top < innerHeight && box.bottom > 0, pinned: !!(pin && !pin.hidden && pin.textContent.includes(document.querySelector(`#q-${id} .q-title`).textContent.slice(0, 20))),
        figs: figs.length, copies: copies.length, drawn: copies.every(c => drawn(c.querySelector("canvas"))) };
    }, qid);
    ok(r.inView, `${qid}: Run it goes to its answer, just below the question`);
    ok(r.pinned, `${qid}: the question is pinned in the dock`);
    ok(r.copies === r.figs && r.drawn, `${qid}: the result shows a live copy of each of its ${r.figs} watched figures (${r.copies}), drawn`);
    await page.click(".gx-dk-pin [data-gx-back]");
    ok(await until(page, c => { const r = document.querySelector(c).getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 && document.querySelector(".gx-dk-pin").hidden; }, card), `${qid}: Back to the question returns to it and unpins it`);
    ok(!e.length, `${qid}: no page errors${e.length ? ": " + e.slice(0, 3).join(" | ") : ""}`);
    await ctx.close();
  }
}

/* one task per page and screen size, JOBS at a time */
const VPS = [["desktop", { width: 1440, height: 900 }], ["phone", { width: 390, height: 844 }]];
const FACTS = {};
const tasks = PAGES.flatMap(id => VPS.map(([tag, vp]) => async () => {
  const L = logger();
  FACTS[id] ||= facts(id);
  const F = await FACTS[id];
  if (tag === "desktop"){ L.out(`${id}: hints`); L.ok(!F.bad.length, `every hint names something on the page${F.bad.length ? " (not: " + F.bad.join("; ") + ")" : ""}`); }
  try { await check(id, tag, vp, F, L); } catch(e){ L.ok(false, `${id}, ${tag}: ${e.message.split("\n")[0]}`); }
  console.log(L.lines.join("\n"));
}));
await Promise.all(Array.from({ length: Math.min(JOBS, tasks.length) }, async () => { while (tasks.length) await tasks.shift()(); }));

await browser.close(); server.close();
console.log(failed ? `\n${failed} failed` : "\nall passed");
process.exit(failed ? 1 : 0);
