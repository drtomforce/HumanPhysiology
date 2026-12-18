#!/usr/bin/env node
/* Headless check of the guide and the calm body view in lab/ (IMPROVEMENTS.md §10), Playwright + Chromium:
     node tests/guide-check.mjs
   It checks that:
     - lab/index.html and lab/heart.html are up to date with the live pages (node lab/build.mjs --check);
     - on a desktop (1440 × 900) and a phone (390 × 844): the welcome card shows on the first visit, both
       tours ("Your first day" on the body, "Inside the heart" on the heart page) can be followed to the
       end by doing what each step asks, every step's target is on the page, the first tour carries on
       to the heart page by its link, and no page raises an error;
     - nothing is removed: the calm view ("Simple") with every disclosure open holds the same words as
       "Full", and the More menu offers every header button it hides;
     - Simple shows fewer controls on the first screen than Full;
     - the reading level shows as one button whose menu changes the level, and Full has a way back to Simple;
     - after a tour hands over to the next page, the page brought back by Back doesn't offer to continue it;
     - the red cell step makes Circulatory live first, so its button and text match.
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
ok(fresh, "lab/index.html and lab/heart.html are up to date (node lab/build.mjs --check)");
const PATHS = JSON.parse(await readFile(join(root, "lab/guide-paths.json"), "utf8"));

const browser = await chromium.launch();
const visible = (page, sel) => page.evaluate(s => [...document.querySelectorAll(s)].some(n => { const r = n.getBoundingClientRect(); return r.width > 0 || r.height > 0; }), sel);
const stepOf = page => page.evaluate(() => { const k = document.querySelector(".gx-coach:not([hidden]) .gx-k"); const m = k && k.textContent.match(/step (\d+) of (\d+)/); return m ? +m[1] : 0; });
async function until(page, fn, ms = 6000){ const t = Date.now(); while (Date.now() - t < ms){ if (await fn()) return true; await wait(150); } return false; }

/* what a reader does at each step, by path and step number (1-based) */
const DO = {
  "first-day": {
    1: p => p.click("[data-gx-next]"),
    2: p => p.click("#playBtn"),
    3: p => p.evaluate(() => { const pb = document.querySelector("#playBtn"); if (pb.getAttribute("aria-label") === "Pause") pb.click(); const r = document.querySelector("#hourRange"); r.value = 17.5; r.dispatchEvent(new Event("input", { bubbles: true })); r.dispatchEvent(new Event("change", { bubbles: true })); }),
    4: p => p.click("[data-gx-next]"),
    5: p => p.click(".follow-btn.primary"),
    6: p => p.evaluate(() => [...document.querySelectorAll("#backBtn, .crumb .link")].find(b => b.getBoundingClientRect().width).click()),
    7: p => p.click("#sysSwitch .sw:not(.on) .sw-tog"),
    8: async (p, phone) => { const h = p.locator(".hs", { hasText: "Heart" }).first(); await h.click(); if (phone){ await wait(500); await h.click(); } },
    9: p => Promise.all([p.waitForURL(/lab\/heart\.html/), p.click("a.deep-link")])
  },
  "inside-heart": {
    1: p => p.click("[data-gx-next]"),
    2: p => p.locator("#anatomy svg path").nth(3).click({ force: true }),
    3: p => p.click("[data-gx-next]"),
    4: async p => { await p.click("[data-alt-scen-toggle]"); await wait(300); await p.click("[data-alt-scen]"); },
    5: p => p.click("[data-gx-next]"),
    6: async p => { await p.locator("#predict .q-choices button").first().click(); await wait(200); await p.locator("#predict .q-run").first().click(); },
    7: p => p.click("[data-gx-next]"),
    8: p => p.click("[data-gx-next]")
  }
};

for (const [tag, vp] of [["desktop", { width: 1440, height: 900 }], ["phone", { width: 390, height: 844 }]]){
  const phone = tag === "phone";
  console.log(`${tag}: the tours`);
  const ctx = await browser.newContext({ viewport: vp, isMobile: phone, hasTouch: phone });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto(site + "lab/index.html");
  ok(await until(page, () => visible(page, ".gx-welcome")), "the welcome card shows on the first visit");
  await page.click(".gx-welcome [data-gx-tour]");
  for (const path of PATHS.paths){
    const n = path.steps.length;
    let reached = 0, targets = [];
    for (let i = 1; i <= n; i++){
      if (!await until(page, async () => await stepOf(page) === i)) break;
      reached = i;
      if (!await visible(page, path.steps[i - 1].target)) targets.push(i);
      await DO[path.id][i](page, phone);
      if (path.id === "first-day" && i === n) await page.waitForLoadState("load");
    }
    ok(reached === n, `"${path.title}": all ${n} steps followed by doing what they ask${reached < n ? ` (stuck at step ${reached})` : ""}`);
    ok(!targets.length, `"${path.title}": every step's target is on the page${targets.length ? ` (missing at step ${targets.join(", ")})` : ""}`);
  }
  ok(await until(page, () => visible(page, ".gx-coach.gx-end")), "the last tour ends with a What next card");
  await Promise.all([page.waitForURL(/lab\/index\.html/), page.click(".op-back")]); await wait(1200);
  await page.click(".gx-btn:not(.gx-more):not(.gx-tosimple)"); await wait(300);
  ok(!await visible(page, ".gx-cont"), "back on the body after finishing, the Guide panel offers nothing to continue");
  ok(!errors.length, `no page errors${errors.length ? ": " + errors.slice(0, 3).join(" | ") : ""}`);
  await ctx.close();
}

console.log("calm body view");
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const set = s => page.addInitScript(v => localStorage.setItem("hp.guide", v), JSON.stringify(s));
  const ALL = { "gx-vitals-open": true, "gx-sys-open": true, "gx-pins": true, "gx-read-open": true };
  /* the words on the page, with numbers left out (the clock and vitals move) and the guide's own controls removed */
  const words = () => page.evaluate(() => {
    for (const n of document.querySelectorAll(".gx-btn, .gx-chip, .gx-rm, .gx-hero, .gx-menu, .gx-coach, .gx-panel")) n.remove();
    return [...new Set(((document.querySelector("header.top").innerText + " " + document.querySelector(".main").innerText).match(/[A-Za-zÀ-ž₂’'-]+/g) || []))].sort();
  });
  const controls = () => page.evaluate(() => [...document.querySelectorAll("button, a, input, [role=button], #s-pins .mk")].filter(e => {
    const r = e.getBoundingClientRect(); if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight) return false;
    const s = getComputedStyle(e); return s.display !== "none" && s.visibility !== "hidden";
  }).length);
  await set({ seen: true, view: "full" });
  await page.goto(site + "lab/index.html?hour=12&live=circulatory&shown=circulatory"); await wait(1500);
  const nFull = await controls(), full = await words();
  const ctx2 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p2 = await ctx2.newPage();
  await p2.addInitScript(v => localStorage.setItem("hp.guide", v), JSON.stringify({ seen: true, view: "simple" }));
  await p2.goto(site + "lab/index.html?hour=12&live=circulatory&shown=circulatory"); await wait(1500);
  const nSimple = await p2.evaluate(() => [...document.querySelectorAll("button, a, input, [role=button], #s-pins .mk")].filter(e => {
    const r = e.getBoundingClientRect(); if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight) return false;
    const s = getComputedStyle(e); return s.display !== "none" && s.visibility !== "hidden";
  }).length);
  ok(nSimple < nFull, `Simple shows fewer controls on the first screen (${nSimple} against ${nFull} in Full)`);
  const menu = await p2.evaluate(() => [...document.querySelectorAll(".gx-menu [data-gx-proxy]")].map(b => b.textContent.trim()));
  ok(["Fact check", "Videos", "Report a problem", "Export"].every(l => menu.includes(l)), `the More menu offers every header button Simple hides (${menu.join(", ")})`);
  const ctx3 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p3 = await ctx3.newPage();
  await p3.addInitScript(v => localStorage.setItem("hp.guide", v), JSON.stringify({ seen: true, view: "simple", open: ALL }));
  await p3.goto(site + "lab/index.html?hour=12&live=circulatory&shown=circulatory"); await wait(1500);
  const simple = await p3.evaluate(() => {
    const levels = [...document.querySelectorAll(".gx-lvmenu button")].map(b => b.textContent).join(" "); /* the other reading levels are in the level menu */
    for (const n of document.querySelectorAll(".gx-btn, .gx-chip, .gx-rm, .gx-hero, .gx-menu, .gx-coach, .gx-panel, .gx-lvbtn")) n.remove();
    return [...new Set(((document.querySelector("header.top").innerText + " " + document.querySelector(".main").innerText + " " + levels).match(/[A-Za-zÀ-ž₂’'-]+/g) || []))].sort();
  });
  /* the tucked header buttons are in the More menu, not on the page */
  const tucked = new Set("Fact check Videos Report a problem Export".split(" "));
  const lost = full.filter(w => !simple.includes(w) && !tucked.has(w));
  ok(!lost.length, `Simple with every disclosure open has every word Full has${lost.length ? ": missing " + lost.slice(0, 12).join(", ") : ""}`);
  await ctx.close(); await ctx2.close(); await ctx3.close();
}

console.log("reading level, the way back, and state");
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.addInitScript(() => { if (!sessionStorage.getItem("x")){ sessionStorage.setItem("x", "1"); localStorage.setItem("hp.guide", JSON.stringify({ seen: true, view: "simple" })); } });
  await page.goto(site + "lab/index.html?hour=12"); await wait(1200);
  ok(await visible(page, ".gx-lvbtn") && !await visible(page, "#levelSeg"), "the body shows one reading-level button, not all four");
  await page.click(".gx-lvbtn"); await page.click('.gx-lvmenu [data-i="2"]'); await wait(400);
  ok((await page.textContent(".gx-lvbtn")).includes("College") && await page.getAttribute('#levelSeg [data-level="college"]', "aria-checked") === "true", "choosing College in its menu sets the level");
  await page.click(".gx-more"); await page.click(".gx-menu [data-gx-full]"); await wait(300);
  ok(await visible(page, ".gx-tosimple"), "Full shows a Simple view button in the header");
  await page.click(".gx-tosimple"); await wait(300);
  ok(await page.evaluate(() => document.documentElement.classList.contains("calm")), "the Simple view button goes back to Simple");
  /* Respiratory live, then the red cell step: Circulatory comes back */
  await page.click("button.gx-smore"); await wait(200);
  await page.locator("#sysSwitch .sw", { hasText: "Respiratory" }).locator(".sw-tog").click(); await wait(400);
  await page.goto(site + "lab/index.html?hour=12&guide=first-day&step=4"); await wait(1500);
  const live = await page.evaluate(() => document.querySelector("#sysSwitch .sw.live .sw-name").textContent);
  const btn = await page.evaluate(() => document.querySelector(".sys-card .follow-btn.primary")?.textContent || "");
  ok(/Circulatory/.test(live) && /red blood cell/.test(btn), `the red cell step makes Circulatory live (live: ${live.replace(/live$/, "").trim()}; button: ${btn})`);
  /* a body page left open mid-hand-over (another tab, or kept by the Back button) saves after the heart tour
     was finished elsewhere: the finish must survive, and no page may offer to continue */
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem("hp.guide")); s.path = "inside-heart"; s.step = 0; s.at = Date.now() - 60000; localStorage.setItem("hp.guide", JSON.stringify(s)); });
  await page.reload(); await wait(1200);                       /* the stale page, holding "Inside the heart, step 1" */
  const other = await ctx.newPage();
  await other.goto(site + "lab/heart.html?level=hs"); await wait(800);
  await other.evaluate(() => { const s = JSON.parse(localStorage.getItem("hp.guide")); s.path = null; s.done["inside-heart"] = Date.now(); localStorage.setItem("hp.guide", JSON.stringify(s)); });
  await page.click("button.gx-vmore"); await wait(300);        /* the stale page saves */
  const fresh = await ctx.newPage();
  await fresh.goto(site + "lab/index.html?hour=12"); await wait(1200);
  await fresh.click(".gx-btn:not(.gx-more):not(.gx-tosimple)"); await wait(300);
  ok(!await visible(fresh, ".gx-cont") && !await visible(fresh, ".gx-coach:not([hidden])"), "a stale page saving later doesn't bring back a finished tour");
  await page.click(".gx-btn:not(.gx-more):not(.gx-tosimple)"); await wait(300);
  ok(!await visible(page, ".gx-cont"), "nor does the stale page itself offer to continue it");
  await ctx.close();
}

await browser.close(); server.close();
console.log(failed ? `\n${failed} failed` : "\nall passed");
process.exit(failed ? 1 : 0);
