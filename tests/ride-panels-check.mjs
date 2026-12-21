#!/usr/bin/env node
/* Headless check of the panels while a journey is followed (Playwright + Chromium):
     node tests/ride-panels-check.mjs
   For a few rides, on a computer screen and on phones (portrait and landscape), it checks that:
     - the panels over the body are see-through (body.riding) and only the journey card and
       its steps start open: on a computer the vital signs and the body systems start folded
       to a pill (each pill unfolds and folds its panel); on a phone both are hidden all ride;
     - the card folds to one line from its kicker;
     - on a computer the side panel of steps folds away and back ("Hide the steps");
     - on a phone the steps are a sheet over the body: the current stop (and, on a phone at
       least 700 px tall, its text) shows without scrolling, and a tap on the handle folds it to a peek;
     - the rider stays in view, clear of the card and the sheet;
     - on a phone the ride holds the screen: scrolling moves neither the card nor the sheet,
       and the sheet sits flush with the bottom of the screen;
     - stopping the ride brings every panel back as it was.
   It serves the repository on a local port itself. Needs the playwright package. */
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
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  try { const body = await readFile(join(root, path || "index.html")); res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }); res.end(body); }
  catch(e){ res.writeHead(404); res.end("not found"); }
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/index.html`;

const RIDES = ["follow", "breath:oxygenIn", "bite:carb", "impulse:motorLeg", "light:photon"];
const SCREENS = [
  { tag: "desktop 1400×860", viewport: { width: 1400, height: 860 } },
  { tag: "phone 390×844", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  { tag: "phone 360×640", viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true },
  { tag: "phone 844×390", viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true }
];

const browser = fullView(await chromium.launch());   /* the whole page: Full, welcome seen */
let failed = 0;
for (const scr of SCREENS) for (const ride of RIDES){
  const tag = `${scr.tag} ${ride}`, before = failed;
  const fail = msg => { failed++; console.log(`  ✗ ${tag}: ${msg}`); };
  const ctx = await browser.newContext({ ...scr, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto(`${base}?ride=${ride}`);
  await page.waitForTimeout(1600);
  if (scr.isMobile) await page.evaluate(() => document.querySelector("#sceneWrap").scrollIntoView());
  await page.waitForTimeout(900);
  const state = () => page.evaluate(() => {
    const R = e => { if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, b: r.bottom, r: r.right }; };
    const vis = e => !!e && getComputedStyle(e).display !== "none" && e.getBoundingClientRect().height > 0;
    const card = document.querySelector(".journey.on"), panel = document.querySelector("#panel");
    /* the rider: the followed red cell, or the ride's dot */
    const dot = [...document.querySelectorAll("#s-blood .rbc.follow, [id^=s-] .cas-dot, [id^=s-] .imp-dot")]
      .find(e => { const r = e.getBoundingClientRect(); return r.width > 0 && getComputedStyle(e).visibility !== "hidden" && !e.closest("[display=none], .off"); });
    return {
      phone: document.documentElement.classList.contains("phone"),
      riding: document.body.classList.contains("riding"),
      card: R(card), cardFolded: card?.classList.contains("folded"), cardBody: vis(card?.querySelector(".j-btns")),
      cardBg: card ? getComputedStyle(card).backgroundColor : "",
      vitalsFolded: document.querySelector("#vitals").classList.contains("folded"),
      vtShown: vis(document.querySelector("#vitals .vt")), vitalsShown: vis(document.querySelector("#vitals")),
      sysFolded: document.querySelector("#sysSwitch").classList.contains("folded"),
      swShown: vis(document.querySelector("#sysSwitch .sw")), sysShown: vis(document.querySelector("#sysSwitch")),
      panelShown: vis(panel), sheet: panel.classList.contains("sheet"), peek: panel.classList.contains("peek"), panelR: R(panel),
      step: R(document.querySelector("#panel .journey-steps li.on")), text: R(document.querySelector("#panel .reading .text")),
      dot: R(dot), scene: R(document.querySelector("#scene")), vh: innerHeight, vw: innerWidth
    };
  });
  let s = await state();
  if (!s.riding) fail("body.riding is not set during the ride");
  if (!s.card) fail("no journey card on the body");
  else {
    if (s.cardFolded || !s.cardBody) fail("the journey card doesn't start open");
    /* rgba(r, g, b, a) or color(srgb r g b / a): an alpha below 1 */
    const a = s.cardBg.match(/(?:,|\/)\s*([\d.]+)\s*\)$/);
    if (!(a && +a[1] < 1)) fail(`the journey card isn't see-through (${s.cardBg})`);
  }
  if (s.phone){
    if (s.vitalsShown) fail("the vital signs show on a phone during the ride");
    if (s.sysShown) fail("the body systems show on a phone during the ride");
  } else {
    if (!s.vitalsFolded || s.vtShown) fail("the vital signs don't start folded");
    if (!s.sysFolded || s.swShown) fail("the body systems don't start folded");
  }
  const landscape = s.vw > s.vh;
  if (s.phone){
    if (!s.sheet) fail("the steps aren't a sheet over the body");
    if (!s.step || s.step.y < 0 || s.step.b > s.vh) fail("the current stop isn't on screen");
    /* on a short phone the sheet opens lower, to leave room for the body: the stop's name shows, its text is a drag away */
    if (!landscape && s.vh >= 700 && (!s.text || s.text.y > s.vh - 20)) fail("the current stop's text isn't on screen");
  } else if (!s.panelShown) fail("the side panel of steps isn't open");
  /* the rider is in view, clear of the card and the sheet */
  if (s.dot && s.card){
    const cx = s.dot.x + s.dot.w / 2, cy = s.dot.y + s.dot.h / 2;
    if (cx < s.scene.x || cx > s.scene.r || cy < s.scene.y || cy > s.scene.b) fail(`the rider is out of the scene (${cx.toFixed(0)}, ${cy.toFixed(0)})`);
    if (cx > s.card.x && cx < s.card.r && cy > s.card.y && cy < s.card.b) fail("the rider is under the journey card");
    if (s.sheet && cx > s.panelR.x && cy > s.panelR.y) fail("the rider is under the sheet");
  } else if (!s.dot) fail("no rider found on the body");

  /* on a phone the ride holds the screen: scrolling moves neither the card nor the sheet,
     and the sheet sits flush with the bottom */
  if (s.phone){
    const at = { card: s.card, sheet: s.panelR };
    await page.mouse.move(s.vw / 2, s.vh / 2); await page.mouse.wheel(0, 300); await page.waitForTimeout(400);
    await page.evaluate(() => window.scrollBy(0, 300)); await page.waitForTimeout(200);
    s = await state();
    if (Math.abs(s.card.y - at.card.y) > 2 || Math.abs(s.panelR.y - at.sheet.y) > 2) fail(`scrolling moves the card or the sheet (card ${at.card.y.toFixed(0)} → ${s.card.y.toFixed(0)}, sheet ${at.sheet.y.toFixed(0)} → ${s.panelR.y.toFixed(0)})`);
    const gap = Math.round(Math.abs(s.vh - s.panelR.b));
    if (gap > 2) fail(`the sheet isn't flush with the bottom of the screen (${gap} px off)`);
  }

  /* the folds (on a computer; on a phone the vitals and systems are hidden) */
  if (!s.phone){
    await page.click("#vitals .fold-tab"); await page.waitForTimeout(150);
    s = await state(); if (s.vitalsFolded || !s.vtShown) fail("the vital signs pill doesn't unfold them");
    await page.click("#vitals .fold-tab"); await page.waitForTimeout(150);
    s = await state(); if (!s.vitalsFolded) fail("the vital signs pill doesn't fold them again");
    await page.click("#sysSwitch .fold-tab"); await page.waitForTimeout(150);
    s = await state(); if (s.sysFolded || !s.swShown) fail("the body systems pill doesn't unfold them");
    await page.click("#sysSwitch .fold-tab"); await page.waitForTimeout(150);
    s = await state(); if (!s.sysFolded) fail("the body systems pill doesn't fold them again");
  }
  await page.click(".journey.on .j-kicker"); await page.waitForTimeout(150);
  s = await state(); if (!s.cardFolded || s.cardBody) fail("the kicker doesn't fold the card");
  await page.click(".journey.on .j-kicker"); await page.waitForTimeout(150);
  s = await state(); if (s.cardFolded || !s.cardBody) fail("the kicker doesn't unfold the card");
  if (s.phone){
    await page.click("#sheetHandle"); await page.waitForTimeout(400);
    s = await state(); if (!s.peek || !s.sheet || !s.riding) fail("a tap on the handle doesn't fold the sheet to a peek (or it ended the ride)");
    await page.click("#sheetHandle"); await page.waitForTimeout(400);
    s = await state(); if (s.peek) fail("a second tap on the handle doesn't open the sheet again");
  } else {
    await page.click(".story-tab"); await page.waitForTimeout(300);
    s = await state(); if (s.panelShown) fail("\"Hide the steps\" doesn't hide the side panel");
    await page.click(".story-tab"); await page.waitForTimeout(300);
    s = await state(); if (!s.panelShown) fail("\"Show the steps\" doesn't bring the side panel back");
  }

  /* stopping the ride brings every panel back */
  await page.click(".journey.on [data-j=stop]"); await page.waitForTimeout(500);
  s = await state();
  if (s.riding) fail("body.riding stays on after the ride stops");
  if (s.vitalsFolded || s.sysFolded || !s.vitalsShown || !s.sysShown) fail("the vital signs or body systems don't come back after the ride stops");
  if (s.sheet) fail("the sheet stays open after the ride stops");
  if (errors.length) fail(`page errors: ${errors.join(" | ")}`);
  if (failed === before) console.log(`✓ ${tag}`);
  await ctx.close();
}
await browser.close();
server.close();
console.log(failed ? `\n${failed} problem(s)` : "\nAll ride panel checks passed");
process.exit(failed ? 1 : 0);
