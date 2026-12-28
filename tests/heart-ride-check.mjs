#!/usr/bin/env node
/* Headless check of the heart page's 3D rides, of the electric current, a red blood cell, carbon dioxide and an oxygen molecule (Playwright + Chromium):
     node tests/heart-ride-check.mjs
   On desktop and phone, held upright and on its side, it checks that nothing of the ride is loaded before it is opened; that it opens in a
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
  pg.on("request", r => { if (r.url().includes("/rides/")) asked.push(r.url()); });
  await pg.goto(`${base}organs/heart.html${query}`); await pg.locator("#rideOpen").scrollIntoViewIfNeeded(); await pg.waitForTimeout(300);
  const ride = async (start = "[data-ride='']") => { await pg.click(`#rideOpen ${start}`); await pg.waitForSelector(".ride-dlg iframe.on"); return pg.frames().find(f => f.url().includes("/rides/heart/")); };
  return { pg, errs, asked, ride, shot: n => DIR && pg.screenshot({ path: join(DIR, n + ".png") }) };
}
const card = f => f.locator(".ride-card .ride-text").textContent(), where = f => f.locator(".ride-where").textContent();
const words = (pg, path) => pg.evaluate(p => OrganPage.get(p), path);
/* a page under load may take a moment to settle */
const soon = (pg, f) => pg.waitForFunction(f, null, { timeout: 5000 }).then(() => true, () => false);
const shut = async pg => { await pg.frameLocator(".ride-dlg iframe").locator(".ride-close").click(); await pg.waitForFunction(() => !document.querySelector(".ride-dlg[open]")); };
const open = pg => pg.evaluate(() => !!document.querySelector(".ride-dlg[open]"));

async function desktop(){
  const { pg, errs, asked, ride, shot } = await page({ viewport: { width: 1280, height: 900 } });
  await shot("button"); ok(!asked.length, "nothing of the ride is loaded with the page");
  let f = await ride(); await shot("desktop");
  ok(/^1 of 11 · Sinoatrial/.test(await where(f)) && await card(f) === await words(pg, "parts.saNode.hs"), "it opens at the SA node in the page's words");
  ok(await f.evaluate(() => { const r = q => document.querySelector(q).getBoundingClientRect(); const p = r("#inside"); return p.width === innerWidth && p.height === innerHeight && r(".ride-card").bottom <= innerHeight && document.documentElement.scrollWidth <= innerWidth && !document.querySelector("h1").offsetHeight; }) && await pg.evaluate(() => { const r = document.querySelector(".ride-dlg iframe").getBoundingClientRect(); return r.width === innerWidth && r.height === innerHeight && !document.querySelector(".ride-dlg > button").offsetHeight; }), "the picture fills the window, with the card over it");
  const intro = f => f.locator(".ride-about"); ok(await intro(f).isVisible() && /Ride of the electric current/.test(await intro(f).textContent()) && /about 300 times slower/.test(await intro(f).textContent()), "the introduction shows before the ride starts");
  await f.click("[data-do=play]"); const moves = await f.waitForFunction(() => __ride.t > .02, null, { timeout: 15000 }).then(() => true, () => false);
  ok(moves && await pg.evaluate(() => OrganPage.state().paused), "it plays while the page behind rests");
  ok(await intro(f).isHidden(), "starting hides the introduction"); await f.click("text=About this ride"); ok(await intro(f).isVisible(), "About this ride brings it back");
  for (let i = 0; i < 3; i++) await f.click("[data-do=next]");
  ok(/AV\) node/.test(await where(f)), "Next goes to the AV node"); await pg.waitForTimeout(700); await shot("node"); await f.click(".ride-show");
  ok(await soon(pg, () => !document.querySelector(".ride-dlg[open]") && OrganPage.state().sel.conduction === "avNode" && !OrganPage.state().paused && !document.querySelector("iframe")), "Show in the figure selects the part, and the page runs on");
  f = await ride("[data-ride=avNode]"); ok(/^4 of 11/.test(await where(f)), "Start at begins at the chosen part"); ok(await intro(f).isVisible(), "a ride opened again shows its introduction");
  await f.locator("#inside").focus(); await pg.keyboard.press("Escape"); await pg.waitForTimeout(100); ok(!await open(pg), "Escape inside the ride closes it");
  ok(await pg.evaluate(() => document.activeElement.closest("#rideOpen") !== null), "focus returns to the button");
  await pg.evaluate(() => OrganPage.set({ level: "ms" })); f = await ride(); ok(await card(f) === await words(pg, "parts.saNode.ms"), "the cards follow the reading level");
  await f.evaluate(() => __ride.go(9)); ok(await card(f) === await words(pg, "sections.conduction.sWave.ms"), "the S wave has its stop"); await f.evaluate(() => __ride.go(10)); ok(await card(f) === await words(pg, "sections.conduction.tWave.ms"), "it ends with the T wave");
  await f.evaluate(() => __ride.go(7)); ok(await f.locator(".ride-show").isHidden(), "no link to the figure from the cell"); await shut(pg);
  await pg.click('#rhythmChips [data-r="avb1"]'); f = await ride(); ok(/without your changes/.test(await f.locator(".ride-about").textContent()), "changes on the page are pointed out"); await shut(pg);
  ok(!errs.length, "no errors " + errs.slice(0, 2).join(" | ")); await pg.close();
}
async function cell(){
  const { pg, errs, asked, shot } = await page({ viewport: { width: 1280, height: 900 } }); const frame = () => pg.frames().find(f => f.url().includes("/rides/heart/red-cell.html"));
  const ride = async (start = "[data-ride='']") => { await pg.click(`#rideCell ${start}`); await pg.waitForSelector(".ride-dlg iframe.on"); return frame(); };
  await pg.locator("#rideCell").scrollIntoViewIfNeeded(); await shot("cell-button"); ok(!asked.length, "nothing of the red cell's ride is loaded with the page");
  let f = await ride(); ok(/^1 of 13 · Superior vena cava/.test(await where(f)) && /red blood cell/.test(await f.locator(".ride-about").textContent()), "the red cell's ride opens at the superior vena cava");
  for (const level of ["ms", "hs", "college", "phd"]){
    await shut(pg); await pg.evaluate(l => OrganPage.set({ level: l }), level); f = await ride();
    const ids = await f.evaluate(() => trip.stops.map(s => s.id)), bad = []; await f.evaluate(() => __ride.go(1)); /* past the introduction */
    for (let i = 0; i < ids.length; i++){ await f.evaluate(i => __ride.go(i), i); if (await card(f) !== await words(pg, (ids[i] === "lung" ? "sections.anatomy.lung." : `parts.${ids[i]}.`) + level) || await f.locator(".ride-show").isHidden() !== (ids[i] === "lung")) bad.push(ids[i]); }
    ok(ids.length === 13 && !bad.length, `its cards are the page's words at ${level} ${bad}`);
    if (level === "hs") ok(await f.evaluate(() => { const out = []; trip.stops.forEach((s, i) => { __ride.go(i); if (document.querySelector(".ride-text").getBoundingClientRect().bottom > innerHeight) out.push(s.id); }); return !out.length && !/^[\s·]*·/.test(document.body.innerText) && document.documentElement.scrollWidth <= innerWidth; }), "picture, controls and text fit without scrolling");
  }
  await f.evaluate(() => __ride.go(9)); await f.click(".ride-show"); ok(await soon(pg, () => !document.querySelector(".ride-dlg[open]") && OrganPage.state().sel.anatomy === "mitral"), "Show in the figure selects the valve in the anatomy figure");
  f = await ride("[data-ride=mitral]"); ok(/^10 of 13/.test(await where(f)), "Start at begins at the chosen valve"); await f.evaluate(() => __ride.go(6)); await pg.waitForTimeout(700); await shot("cell-lung"); await shut(pg);
  await pg.click("#rideCell a"); await pg.waitForFunction(() => /ride=follow/.test(location.search) && document.title, null, { timeout: 15000 }); ok(/\/index\.html/.test(pg.url()), "the link leads to the red cell's way round the body"); ok(!errs.length, "no errors " + errs.slice(0, 2).join(" | ")); await pg.close();
}
async function carbon(){
  const { pg, errs, asked, shot } = await page({ viewport: { width: 1280, height: 900 } }); const frame = () => pg.frames().find(f => f.url().includes("/rides/heart/co2.html"));
  const ride = async (start = "[data-ride='']") => { await pg.click(`#rideCarbon ${start}`); await pg.waitForSelector(".ride-dlg iframe.on"); return frame(); };
  await pg.locator("#rideCarbon").scrollIntoViewIfNeeded(); await shot("carbon-button"); ok(!asked.length, "nothing of the carbon dioxide ride is loaded with the page");
  let f = await ride(); ok(/^1 of 15 · Made in a mitochondrion/.test(await where(f)) && /Ride of carbon dioxide/.test(await f.locator(".ride-about").textContent()), "the carbon dioxide ride opens at a mitochondrion");
  const SHOWN = ["ivc", "ra", "tricuspid", "rv", "pulmonaryValve", "pulmonaryTrunk"];
  for (const level of ["ms", "hs", "college", "phd"]){
    await shut(pg); await pg.evaluate(l => OrganPage.set({ level: l }), level); f = await ride();
    const ids = await f.evaluate(() => trip.stops.map(s => s.id)), bad = [];
    for (let i = 0; i < ids.length; i++){ await f.evaluate(i => __ride.go(i), i); if (await card(f) !== await words(pg, (SHOWN.includes(ids[i]) ? "parts." : "sections.anatomy.") + ids[i] + "." + level) || await f.locator(".ride-show").isHidden() === SHOWN.includes(ids[i])) bad.push(ids[i]); }
    ok(ids.length === 15 && !bad.length, `its cards are the page's words at ${level} ${bad}`);
  }
  await f.evaluate(() => __ride.go(0)); await f.click("[data-do=play]"); ok(await f.waitForFunction(() => __ride.t > .02, null, { timeout: 15000 }).then(() => true, () => false), "it plays"); await f.click("[data-do=play]");
  await f.evaluate(() => __ride.go(5)); await pg.waitForTimeout(700); await shot("carbon-valve"); await f.click(".ride-show"); ok(await soon(pg, () => !document.querySelector(".ride-dlg[open]") && OrganPage.state().sel.anatomy === "tricuspid"), "Show in the figure selects the valve in the anatomy figure");
  f = await ride("[data-ride=tricuspid]"); ok(/^6 of 15/.test(await where(f)), "Start at begins at the chosen valve"); await shut(pg);
  await pg.click("#rideCarbon a"); await pg.waitForFunction(() => /ride=breath/.test(location.search) && window.HumanPhysiology?.store.get().breath === "co2Out", null, { timeout: 15000 }).then(() => ok(true, "the link leads to the carbon dioxide journey on the body"), () => ok(false, "the link leads to the carbon dioxide journey on the body " + pg.url())); ok(!errs.length, "no errors " + errs.slice(0, 2).join(" | ")); await pg.close();
}
async function oxygen(){
  const { pg, errs, asked, shot } = await page({ viewport: { width: 1280, height: 900 } }); const frame = () => pg.frames().find(f => f.url().includes("/rides/heart/oxygen.html"));
  const ride = async (start = "[data-ride='']") => { await pg.click(`#rideOxygen ${start}`); await pg.waitForSelector(".ride-dlg iframe.on"); return frame(); };
  await pg.locator("#rideOxygen").scrollIntoViewIfNeeded(); await shot("oxygen-button"); ok(!asked.length, "nothing of the oxygen ride is loaded with the page");
  let f = await ride(); ok(/^1 of 16 · In an alveolus/.test(await where(f)) && /oxygen molecule/.test(await f.locator(".ride-about").textContent()), "the oxygen ride opens in an alveolus");
  const OWN = ["alveolarAir", "barrier", "haemoglobin", "unload", "myoglobin", "cytochrome"], SHOWN = ["pulmonaryVeins", "la", "lm", "lad", "myocardium"];
  const path = id => id === "lung" ? "sections.anatomy.lung." : id === "septal" ? "sections.coronary.flowNote." : (OWN.includes(id) ? "sections.coronary." : "parts.") + id + ".";
  for (const level of ["ms", "hs", "college", "phd"]){
    await shut(pg); await pg.evaluate(l => OrganPage.set({ level: l }), level); f = await ride();
    const ids = await f.evaluate(() => trip.stops.map(s => s.id)), bad = [], tall = [];
    for (let i = 0; i < ids.length; i++){ await f.evaluate(i => __ride.go(i), i); if (await card(f) !== await words(pg, path(ids[i]) + level) || await f.locator(".ride-show").isHidden() === SHOWN.includes(ids[i])) bad.push(ids[i]);
      if (await f.evaluate(() => document.querySelector(".ride-text").getBoundingClientRect().bottom > innerHeight)) tall.push(ids[i]); }
    ok(ids.length === 16 && !bad.length, `its cards are the page's words at ${level} ${bad}`); ok(!tall.length, `picture, controls and text fit without scrolling at ${level} ${tall}`);
  }
  ok(await f.evaluate(() => !/^[\s·]*·/.test(document.body.innerText) && document.documentElement.scrollWidth <= innerWidth), "only the ride shows in the window");
  await f.evaluate(() => __ride.go(0)); await f.click("[data-do=play]"); ok(await f.waitForFunction(() => __ride.t > .02, null, { timeout: 15000 }).then(() => true, () => false), "it plays"); await f.click("[data-do=play]");
  await f.evaluate(() => __ride.go(14)); ok(/about 10 mmHg/.test(await f.locator(".ride-gauge b").textContent()), "a heart muscle cell holds about 10 mmHg");
  for (const [i, n] of [[0, "sac"], [10, "lad"], [14, "myoglobin"]]){ await f.evaluate(i => __ride.go(i), i); await pg.waitForTimeout(700); await shot("oxygen-" + n); }
  await f.evaluate(() => __ride.go(10)); await f.click(".ride-show"); ok(await soon(pg, () => !document.querySelector(".ride-dlg[open]") && OrganPage.state().sel.coronary === "lad"), "Show in the figure selects the artery in the coronary figure");
  f = await ride("[data-ride=lad]"); ok(/^11 of 16/.test(await where(f)), "Start at begins at the chosen artery"); await shut(pg);
  await pg.evaluate(() => OrganPage.set({ sel: { ...OrganPage.state().sel, coronary: "pulmonaryVeins" } })); f = await ride("[data-ride=pulmonaryVeins]"); ok(/^5 of 16/.test(await where(f)), "and at the first one it shares with the figure"); await shut(pg);
  await pg.click("#rideOxygen a"); await pg.waitForFunction(() => /ride=breath/.test(location.search) && window.HumanPhysiology?.store.get().breath === "oxygenIn", null, { timeout: 15000 }).then(() => ok(true, "the link leads to the oxygen journey on the body"), () => ok(false, "the link leads to the oxygen journey on the body " + pg.url())); ok(!errs.length, "no errors " + errs.slice(0, 2).join(" | ")); await pg.close();
}
async function oxygenPhone(){
  const { pg, errs, shot } = await page({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, colorScheme: "dark" });
  await pg.locator("#rideOxygen").scrollIntoViewIfNeeded(); await shot("oxygen-phone-button"); await pg.click("#rideOxygen [data-ride='']"); await pg.waitForSelector(".ride-dlg iframe.on"); const f = pg.frames().find(f => f.url().includes("oxygen.html"));
  await f.evaluate(() => __ride.go(9)); await pg.waitForTimeout(700); await shot("oxygen-phone");
  ok(await f.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector(".ride-where").getBoundingClientRect().bottom < innerHeight), "the oxygen ride fits a phone's width"); ok(!errs.length, "no errors " + errs.slice(0, 2).join(" | ")); await pg.close();
}
async function block(){
  const { pg, errs, ride, shot } = await page({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, colorScheme: "dark" }, "?rhythm=avb3&level=phd");
  await shot("phone-button"); let f = await ride();
  ok(/of 8/.test(await where(f)) && /complete AV block/.test(await f.locator(".ride-about").textContent()), "complete AV block has its own ride");
  ok(await pg.evaluate(() => { const r = document.querySelector(".ride-dlg").getBoundingClientRect(); return r.width === innerWidth && r.height === innerHeight; }) && await f.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector(".ride-where").getBoundingClientRect().bottom < innerHeight), "it fills a phone");
  const top = () => f.locator("[data-do=next]").evaluate(e => e.getBoundingClientRect().top - innerHeight), before = await top(); await f.click("[data-do=next]"); await pg.waitForTimeout(300);
  ok(await f.locator(".ride-about").isHidden() && Math.abs(await top() - before) < 2, "Next hides the introduction and stays under the finger");
  await f.evaluate(() => __ride.go(4)); await pg.waitForTimeout(700); await shot("phone-block"); ok(await card(f) === await words(pg, "rhythms.avb3.phd"), "the block's card is the rhythm's text");
  await shut(pg); await pg.click('#rhythmChips [data-r="sinus"]'); f = await ride(); ok(/of 11/.test(await where(f)), "sinus rhythm brings the healthy ride back");
  await f.evaluate(() => __ride.go(5)); await pg.waitForTimeout(700); await shot("phone"); await f.evaluate(() => { __ride.to(trip.stops.at(-1).t + .2); }); await pg.waitForTimeout(700); await shot("phone-t"); ok(!errs.length, "no errors " + errs.slice(0, 2).join(" | ")); await pg.close();
}
async function still(){
  const { pg, errs, ride } = await page({ viewport: { width: 1280, height: 700 }, reducedMotion: "no-preference" }); await pg.evaluate(() => localStorage.setItem("humanphysiology.motion", "reduce")); await pg.reload();
  const f = await ride(); ok(await f.locator("[data-speeds]").isHidden(), "Reduce motion in the Guide gives still stops"); await shut(pg);
  ok(await pg.evaluate(() => OrganPage.state().paused), "a paused page stays paused"); ok(!errs.length, "no errors " + errs.slice(0, 2).join(" | ")); await pg.close();
}
/* every text at every level is whole, and the buttons stay in view, on a computer and on a phone in both directions */
async function levels(width, height){
  const { pg, errs } = await page({ viewport: { width, height }, hasTouch: width < 900 });
  for (const host of ["rideCell", "rideCarbon", "rideOxygen", "rideOpen"]) for (const level of ["ms", "hs", "college", "phd"]){
    await pg.evaluate(l => OrganPage.set({ level: l }), level); await pg.click(`#${host} [data-ride='']`); await pg.waitForSelector(".ride-dlg iframe.on"); await pg.waitForTimeout(150); const f = pg.frames().find(f => f.url().includes("/rides/heart/"));
    const cut = await f.evaluate(() => { const box = q => document.querySelector(q).getBoundingClientRect(), wide = innerWidth >= 900, whole = q => { const c = document.querySelector(".ride-card"); return c.scrollHeight <= c.clientHeight + 1 && box(q).bottom <= (wide ? innerHeight : box(".ride-line").top + 1) && box("[data-do=play]").bottom <= innerHeight && box(".ride-sheet").top >= 0; };
      const out = whole(".ride-about") ? [] : ["introduction"]; __ride.go(1); trip.stops.forEach((s, i) => { __ride.go(i); if (!whole(".ride-text")) out.push(s.id); }); return out; });
    ok(!cut.length, `${width} × ${height}, ${host}, ${level}: every text is whole ${cut}`); await shut(pg);
  }
  ok(!errs.length, "no errors " + errs.slice(0, 2).join(" | ")); await pg.close();
}
for (const r of await Promise.allSettled([levels(1280, 800), levels(390, 844), levels(844, 390), desktop(), cell(), carbon(), oxygen(), oxygenPhone(), block(), still()])) if (r.status === "rejected") ok(false, String(r.reason).slice(0, 400));
await b.close(); server.close(); process.exit(fails ? 1 : 0);
