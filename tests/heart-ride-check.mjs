#!/usr/bin/env node
/* Headless check of the heart page's 3D rides, of the electric current and of a red blood cell (Playwright + Chromium):
     node tests/heart-ride-check.mjs
   On desktop and phone it checks that nothing of the ride is loaded before it is opened; that it opens in a
   dialog, plays and fits; that its cards use the page's words at the reading level; that Escape and Close
   return to the page as it was; that "Show in the figure" selects the part and "Start at" begins there; that
   complete AV block opens its own version; that changes are pointed out; and that Reduce motion gives still
   stops. No console errors. It serves the repository on a local port itself. Needs the playwright package.
   Screenshots go to the folder in SHOTS, if set. */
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
const b = fullView(await chromium.launch());   /* the whole page: Full, welcome seen */
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const DIR = process.env.SHOTS;
async function page(options, query = ""){
  const pg = await b.newPage(options), errs = [], asked = [];
  pg.on("pageerror", e => errs.push(e.message)); pg.on("console", m => { if (m.type() === "error" && !/ERR_|Failed to load/.test(m.text())) errs.push(m.text()); });
  pg.on("request", r => { if (r.url().includes("/lab/")) asked.push(r.url()); });
  await pg.goto(`${base}organs/heart.html${query}`); await pg.locator("#rideOpen").scrollIntoViewIfNeeded(); await pg.waitForTimeout(300);
  const ride = async (start = "[data-ride='']") => { await pg.click(`#rideOpen ${start}`); await pg.waitForSelector(".ride-dlg iframe.on"); return pg.frames().find(f => f.url().includes("/lab/rides/")); };
  return { pg, errs, asked, ride, shot: n => DIR && pg.screenshot({ path: join(DIR, n + ".png") }) };
}
const card = f => f.locator(".ride-card .ride-text").textContent(), where = f => f.locator(".ride-where").textContent();
const words = (pg, path) => pg.evaluate(p => OrganPage.get(p), path);
const open = pg => pg.evaluate(() => !!document.querySelector(".ride-dlg[open]"));

async function desktop(){
  const { pg, errs, asked, ride, shot } = await page({ viewport: { width: 1280, height: 900 } });
  await shot("button"); ok(!asked.length, "nothing of the ride is loaded with the page");
  let f = await ride(); await shot("desktop");
  ok(/^1 of 11 · Sinoatrial/.test(await where(f)) && await card(f) === await words(pg, "parts.saNode.hs"), "it opens at the SA node in the page's words");
  ok(await f.evaluate(() => { const r = q => document.querySelector(q).getBoundingClientRect(); return r(".ride-card").bottom <= innerHeight && document.documentElement.scrollWidth <= innerWidth && !document.querySelector("h1").offsetHeight; }), "picture, controls and card fit without scrolling");
  await f.click("[data-do=play]"); const moves = await f.waitForFunction(() => __ride.t > .02, null, { timeout: 15000 }).then(() => true, () => false);
  ok(moves && await pg.evaluate(() => OrganPage.state().paused), "it plays while the page behind rests");
  for (let i = 0; i < 3; i++) await f.click("[data-do=next]");
  ok(/AV\) node/.test(await where(f)), "Next goes to the AV node"); await pg.waitForTimeout(700); await shot("node"); await f.click(".ride-show"); await pg.waitForTimeout(150);
  ok(!await open(pg) && await pg.evaluate(() => OrganPage.state().sel.conduction === "avNode" && !OrganPage.state().paused && !document.querySelector("iframe")), "Show in the figure selects the part, and the page runs on");
  f = await ride("[data-ride=avNode]"); ok(/^4 of 11/.test(await where(f)), "Start at begins at the chosen part");
  await f.locator("#inside").focus(); await pg.keyboard.press("Escape"); await pg.waitForTimeout(100); ok(!await open(pg), "Escape inside the ride closes it");
  ok(await pg.evaluate(() => document.activeElement.closest("#rideOpen") !== null), "focus returns to the button");
  await pg.evaluate(() => OrganPage.set({ level: "ms" })); f = await ride(); ok(await card(f) === await words(pg, "parts.saNode.ms"), "the cards follow the reading level");
  await f.evaluate(() => __ride.go(9)); ok(await card(f) === await words(pg, "sections.conduction.sWave.ms"), "the S wave has its stop"); await f.evaluate(() => __ride.go(10)); ok(await card(f) === await words(pg, "sections.conduction.tWave.ms"), "it ends with the T wave");
  await f.evaluate(() => __ride.go(7)); ok(await f.locator(".ride-show").isHidden(), "no link to the figure from the cell"); await pg.click(".ride-dlg header button");
  await pg.click('#rhythmChips [data-r="avb1"]'); f = await ride(); ok(/without your changes/.test(await pg.locator(".ride-dlg header p").textContent()), "changes on the page are pointed out"); await pg.click(".ride-dlg header button");
  ok(!errs.length, "no errors " + errs.slice(0, 2).join(" | ")); await pg.close();
}
async function cell(){
  const { pg, errs, asked, shot } = await page({ viewport: { width: 1280, height: 900 } }); const frame = () => pg.frames().find(f => f.url().includes("/lab/rides/red-cell.html"));
  const ride = async (start = "[data-ride='']") => { await pg.click(`#rideCell ${start}`); await pg.waitForSelector(".ride-dlg iframe.on"); return frame(); };
  await pg.locator("#rideCell").scrollIntoViewIfNeeded(); await shot("cell-button"); ok(!asked.length, "nothing of the red cell's ride is loaded with the page");
  let f = await ride(); ok(/^1 of 13 · Superior vena cava/.test(await where(f)) && /red blood cell/.test(await pg.locator(".ride-dlg h2").textContent()), "the red cell's ride opens at the superior vena cava");
  for (const level of ["ms", "hs", "college", "phd"]){
    await pg.click(".ride-dlg header button"); await pg.evaluate(l => OrganPage.set({ level: l }), level); f = await ride();
    const ids = await f.evaluate(() => trip.stops.map(s => s.id)), bad = [];
    for (let i = 0; i < ids.length; i++){ await f.evaluate(i => __ride.go(i), i); if (await card(f) !== await words(pg, (ids[i] === "lung" ? "sections.anatomy.lung." : `parts.${ids[i]}.`) + level) || await f.locator(".ride-show").isHidden() !== (ids[i] === "lung")) bad.push(ids[i]); }
    ok(ids.length === 13 && !bad.length, `its cards are the page's words at ${level} ${bad}`);
    if (level === "hs") ok(await f.evaluate(() => { const out = []; trip.stops.forEach((s, i) => { __ride.go(i); if (document.querySelector(".ride-text").getBoundingClientRect().bottom > innerHeight) out.push(s.id); }); return !out.length && !/^[\s·]*·/.test(document.body.innerText) && document.documentElement.scrollWidth <= innerWidth; }), "picture, controls and text fit without scrolling");
  }
  await f.evaluate(() => __ride.go(9)); await f.click(".ride-show"); await pg.waitForTimeout(150); ok(!await open(pg) && await pg.evaluate(() => OrganPage.state().sel.anatomy === "mitral"), "Show in the figure selects the valve in the anatomy figure");
  f = await ride("[data-ride=mitral]"); ok(/^10 of 13/.test(await where(f)), "Start at begins at the chosen valve"); await f.evaluate(() => __ride.go(6)); await pg.waitForTimeout(700); await shot("cell-lung"); await pg.click(".ride-dlg header button");
  await pg.click("#rideCell a"); await pg.waitForFunction(() => /ride=follow/.test(location.search) && document.title, null, { timeout: 15000 }); ok(/\/index\.html/.test(pg.url()), "the link leads to the red cell's way round the body"); ok(!errs.length, "no errors " + errs.slice(0, 2).join(" | ")); await pg.close();
}
async function block(){
  const { pg, errs, ride, shot } = await page({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, colorScheme: "dark" }, "?rhythm=avb3&level=phd");
  await shot("phone-button"); let f = await ride();
  ok(/of 8/.test(await where(f)) && /complete AV block/.test(await pg.locator(".ride-dlg h2").textContent()), "complete AV block has its own ride");
  ok(await pg.evaluate(() => { const r = document.querySelector(".ride-dlg").getBoundingClientRect(); return r.width === innerWidth && r.height === innerHeight; }) && await f.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector(".ride-where").getBoundingClientRect().bottom < innerHeight), "it fills a phone");
  await f.evaluate(() => __ride.go(4)); await pg.waitForTimeout(700); await shot("phone-block"); ok(await card(f) === await words(pg, "rhythms.avb3.phd"), "the block's card is the rhythm's text");
  await pg.click(".ride-dlg header button"); await pg.click('#rhythmChips [data-r="sinus"]'); f = await ride(); ok(/of 11/.test(await where(f)), "sinus rhythm brings the healthy ride back");
  await f.evaluate(() => __ride.go(5)); await pg.waitForTimeout(700); await shot("phone"); await f.evaluate(() => { __ride.to(trip.stops.at(-1).t + .2); }); await pg.waitForTimeout(700); await shot("phone-t"); ok(!errs.length, "no errors " + errs.slice(0, 2).join(" | ")); await pg.close();
}
async function still(){
  const { pg, errs, ride } = await page({ viewport: { width: 1280, height: 700 }, reducedMotion: "no-preference" }); await pg.evaluate(() => localStorage.setItem("humanphysiology.motion", "reduce")); await pg.reload();
  const f = await ride(); ok(await f.locator("[data-speeds]").isHidden(), "Reduce motion in the Guide gives still stops"); await pg.click(".ride-dlg header button");
  ok(await pg.evaluate(() => OrganPage.state().paused), "a paused page stays paused"); ok(!errs.length, "no errors " + errs.slice(0, 2).join(" | ")); await pg.close();
}
for (const r of await Promise.allSettled([desktop(), cell(), block(), still()])) if (r.status === "rejected") ok(false, String(r.reason).slice(0, 400));
await b.close(); server.close(); process.exit(fails ? 1 : 0);
