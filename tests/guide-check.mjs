#!/usr/bin/env node
/* Headless check of the guide and the calm body view (IMPROVEMENTS.md §10), Playwright + Chromium:
     node tests/guide-check.mjs
   It checks that:
     - on a desktop (1440 × 900) and a phone (390 × 844): the welcome card shows on the first visit, the
       tours ("Your first day" on the body, "Inside the heart" on the heart page, "Keeping the balance" on
       the homeostasis page, "When things go wrong" from the pancreas through the kidneys, lungs and
       brain to its treatment on the homeostasis page, "Losing blood" on the shock page, "Going for a run" on the exercise page, "The silent pressure" on the
       high blood pressure page, "Why weight comes back" on the obesity page, "The right dose" on the
       pharmacology page, "Thin air" on the altitude page, "Days without food" on the fasting page, "A whole life" on the lifespan page, then the three that start
       from a goal: "Build muscle" from the muscles to the bones and the testis, "Understand my skin" on the skin page and
       "Think clearly" from the brain to the high blood pressure page) can be followed to the end by doing what each step asks, every step's target
       is on the page, the first tour carries on to the heart page by its link and each later one from the
       What next card of the one before, a step's live readouts are filled in, and no page raises an error;
     - "Keeping the balance" goes on when the slider reaches the value asked for, not on the way there, and
       its text shows the page's own readouts, before and after the loop is broken;
     - "When things go wrong", a tour across four pages, keeps its place over Skip, Back, a reload and
       Continue the tour from another page, and each step finds its scenario on;
     - "Losing blood", "Going for a run", "The silent pressure", "Why weight comes back", "The right dose", "Thin air", "Days without food" and "A whole life" at all four reading levels: each step finds the state its words
       describe (the scenario, the slider moved, the change undone), with the page's readouts in its text;
     - the three goal tours at all four levels: each step's target is on the screen once its scenario is on, their numbers
       are the page's own, and the panel lists them first, under Start from a goal;
     - the Guide panel counts the Predict questions done and offers one to go on with: on this page, then on another;
       an answer's What next offers a question not done yet, and when all are done, the page's tour; a finished tour
       offers a question on its page;
     - each everyday question in the body's side panel opens its explore or organ page at the section that answers it, in view
       and unfolded, with its scenario on and the reading level kept, on a desktop and a phone; every page has one;
     - on the body in Simple, the side panel folds a system's other journeys, Today's plan, Everyday questions and Look closer: each opens by
       its button or by Ctrl+F, stays as it was left, and Full shows them all; Ctrl+F also finds the vitals, systems and
       header links Simple hides and opens a text cut to a few lines; view=full holds beside scenario=;
     - nothing is removed: the calm view ("Simple") with every disclosure open holds the same words as
       "Full", and the More menu offers every header button it hides;
     - Simple shows fewer controls on the first screen than Full;
     - the reading level shows as one button whose menu changes the level, and Full has a way back to Simple;
     - after a tour hands over to the next page, the page brought back by Back doesn't offer to continue it;
     - the red cell step makes Circulatory live first, so its button and text match;
     - the calm page on the heart in detail, and on every other organ and explore page (a few at a
       time): a one-row header with a Sections menu, On this page with Start here on the hinted section,
       Related pages at the end, three starter scenarios and Show all under the hinted groups, the same
       words in Simple with every disclosure open as in Full, at most 120 px of chrome on a phone with
       a scenario on and the header row fitting it, and no page errors;
     - on a phone the guide never hides the page: the ring dims nothing, the sheet takes at most 35% of the
       screen and leaves what each step is about visible and tappable, no control of a phoneAbove
       step is behind the page's stuck bars, it folds to a pill when the reader
       touches the page on a "Your turn" step (and with its chevron), and opens again on the next step;
     - on phones, once the welcome card is closed no intro strip repeats its offer, and the guide
       names the body systems as the phone's switches do (Air, Nerves).
     - "Switch on another system" goes on when the system is on already and is made live, or switched off and on.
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
const ok = (cond, msg) => { if (cond) console.log(`  ✓ ${msg}`); else { failed++; console.log(`  ✗ ${msg}`); } };
const wait = ms => new Promise(r => setTimeout(r, ms));

const PATHS = JSON.parse(await readFile(join(root, "organs/guide-paths.json"), "utf8"));
/* every organ and explore page built on the engine, by id: organs/<id>.html or explore/<id>.html */
const FILE = Object.fromEntries((await Promise.all(["organs", "explore"].map(async d => (await readdir(join(root, d)))
  .filter(f => f.endsWith(".html") && !f.startsWith("_") && f !== "questions.html").map(f => [f.slice(0, -5), `${d}/${f}`])))).flat());
/* a page's own hints (IMPROVEMENTS.md §10.3), as {start, starter, groups: {heading: [ids]}}: data-start on a section, and
   starter, group and alter.groups on its scenarios */
async function hintsOf(id){
  const html = await readFile(join(root, FILE[id]), "utf8");
  const alter = JSON.parse(html.match(/<script type="application\/json" id="organ-content">([\s\S]*?)<\/script>/)[1]).alter || {};
  const sc = alter.scenarios || [], groups = Object.fromEntries((alter.groups || []).map(g => [g, []]));
  for (const x of sc) if (x.group) (groups[x.group] = groups[x.group] || []).push(x.id);
  const start = (html.match(/<section\b[^>]*\bdata-start\b[^>]*>/) || [""])[0].match(/\bid="([^"]+)"/);
  const starter = sc.filter(x => x.starter).map(x => x.id);
  return { start: start && start[1], starter: starter.length ? starter : null, groups };
}

const browser = await chromium.launch();
const visible = (page, sel) => page.evaluate(s => [...document.querySelectorAll(s)].some(n => { const r = n.getBoundingClientRect(); return r.width > 0 || r.height > 0; }), sel);
const stepOf = page => page.evaluate(() => { const k = document.querySelector(".gx-coach:not([hidden]) .gx-k, .gx-coach:not([hidden]) .gx-pill"); const m = k && k.textContent.match(/(\d+) of (\d+)/); return m ? +m[1] : 0; });
/* a tap on a part of the skin page's block, which opens in 3D */
const skinPart = async (page, part) => {
  /* the guide scrolls to it, a long way and with pauses: wait until it is in sight and has stayed there */
  await page.waitForFunction(() => new Promise(done => { const n = document.querySelector("#skin3d"), top = () => n.getBoundingClientRect().top, was = top(); setTimeout(() => done(top() === was && was >= 0 && n.getBoundingClientRect().bottom <= innerHeight), 700); }), null, { polling: 100, timeout: 15000 });
  await page.evaluate(() => document.querySelector("#skin3dFront").click()); await page.waitForTimeout(150);   /* it opens turning: hold it still */
  const at = await page.evaluate(part => {   /* the middle of what is in sight */
    const n = document.querySelector("#skin3d"), m = window.__skin.skin3d.model, r = n.getBoundingClientRect(), seen = [];
    for (let y = 4; y < n.clientHeight; y += 6) for (let x = 4; x < n.clientWidth; x += 6)
      if (m.pick(x, y) === part && document.elementFromPoint(r.left + x, r.top + y) === n) seen.push([r.left + x, r.top + y]);
    if (!seen.length) return null;
    const c = [0, 1].map(k => seen.reduce((t, p) => t + p[k], 0) / seen.length), far = p => Math.hypot(p[0] - c[0], p[1] - c[1]);
    return seen.sort((a, b) => far(a) - far(b))[0];
  }, part);
  if (!at) throw Error(`no ${part} to tap in the block of skin`);
  await page.mouse.click(...at);
};
const settled = page => page.waitForFunction(() => new Promise(r => { const y = scrollY; setTimeout(() => r(scrollY === y), 250); }), null, { polling: 300, timeout: 5000 }).catch(() => {});
/* on a phone, what the guide leaves of the page: the ring's dim, the sheet's height, and whether what the
   step is about (the target if it fits in half the screen, else the control it asks for) is clear of the sheet */
const phoneView = (page, step) => page.evaluate(s => {
  const c = document.querySelector(".gx-coach"), ring = document.querySelector(".gx-ring");
  const first = sel => [...document.querySelectorAll(sel)].find(n => { const r = n.getBoundingClientRect(); return r.width || r.height; });
  const half = innerHeight / 2, t = first(s.target);
  let k = t && t.getBoundingClientRect().height < half ? t : null;
  if (!k && (s.do.type === "click" || s.do.type === "nav")){ const d = first(s.do.sel); if (d && d.getBoundingClientRect().height < half) k = d; }
  const cr = c.getBoundingClientRect();
  let clear = true;
  if (k){
    const r = k.getBoundingClientRect(), vis = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0));
    if (vis > 0){
      const under = Math.max(0, Math.min(r.bottom, cr.bottom) - Math.max(r.top, cr.top));
      const x = r.left + r.width / 2, y = Math.max(r.top, 0) + vis / 2, hit = document.elementFromPoint(x, y);
      clear = under <= r.height / 2 && !!hit && !c.contains(hit);
    }
  }
  return { dim: !ring.hidden && /9999px/.test(getComputedStyle(ring).boxShadow), h: cr.height, mini: c.classList.contains("gx-mini"), clear, key: k ? (k.id || k.className || k.tagName) : null };
}, step);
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
    9: p => Promise.all([p.waitForURL(/organs\/heart\.html/), p.click("a.deep-link")])
  },
  "inside-heart": {
    1: p => p.click("[data-gx-next]"),
    /* a tap lands where the figure is, so wait for the guide's smooth scroll to end first */
    2: async p => { await p.waitForFunction(() => new Promise(r => { const y = scrollY; setTimeout(() => r(scrollY === y), 250); }), null, { polling: 300, timeout: 5000 }).catch(() => {}); await p.locator("#anatomy svg path").nth(3).click({ force: true }); },
    3: p => p.click("[data-gx-next]"),
    4: async p => { await p.click("[data-alt-scen-toggle]"); await wait(300); await p.click("[data-alt-scen]"); },
    5: p => p.click("[data-gx-next]"),
    6: async p => { await p.locator("#predict .q-choices button").first().click(); await wait(200); await p.locator("#predict .q-run").first().click(); },
    7: p => p.click("[data-gx-next]"),
    8: p => p.click("[data-gx-next]")
  },
  "keeping-balance": {
    1: p => p.click("[data-gx-next]"),
    2: async p => { await settled(p); await p.click('#loopFig [data-part="sensor"]'); },
    3: p => p.click("[data-gx-next]"),
    4: p => p.click("[data-gx-next]"),
    5: p => slide(p, "#gBeta", 0),
    6: p => p.click("[data-gx-next]"),
    7: p => p.click('[data-alt-x="beta"]'),
    8: p => p.click("[data-gx-next]"),
    9: async p => { await p.locator("#q-homeo-stand .q-choices button").first().click(); await wait(200); await p.click("#q-homeo-stand .q-run"); },
    10: p => p.click("[data-gx-next]"),
    11: p => p.click("[data-gx-next]")
  },
  "when-things-go-wrong": {
    1: p => p.click("[data-gx-next]"),
    2: async p => { await p.locator("#q-pancreas-t1dka .q-choices button").first().click(); await wait(200); await p.click("#q-pancreas-t1dka .q-run"); },
    3: p => p.click("[data-gx-next]"),
    4: p => Promise.all([p.waitForURL(/organs\/kidneys\.html/), p.click(".op-carry a[href*='kidneys.html']")]),
    5: p => p.click("[data-gx-next]"),
    6: p => p.click("[data-gx-next]"),
    7: p => Promise.all([p.waitForURL(/organs\/lungs\.html/), p.click(".op-carry a[href*='lungs.html']")]),
    8: p => p.click("[data-gx-next]"),
    9: p => Promise.all([p.waitForURL(/organs\/brain\.html/), p.click("[data-gx-next]")]),
    10: p => slide(p, "#apKo", 6),
    11: p => slide(p, "#apKo", 3),
    12: p => Promise.all([p.waitForURL(/explore\/homeostasis\.html/), p.click("[data-gx-next]")]),
    13: p => p.click("[data-gx-next]"),
    14: p => p.click("[data-gx-next]")
  },
  "losing-blood": {
    1: p => p.click("[data-gx-next]"),
    2: async p => { await settled(p); await p.locator('#shockFig [data-part="veins"]').first().click({ force: true }); },
    3: p => p.click("[data-gx-next]"),
    4: p => slide(p, "#sl-reflex", 0),
    5: p => p.click("[data-gx-next]"),
    6: async p => { await p.locator("#q-shock-slow-bleed .q-choices button").first().click(); await wait(200); await p.click("#q-shock-slow-bleed .q-run"); },
    7: p => p.click("[data-gx-next]"),
    8: p => slide(p, "#sl-stop", 60),
    9: p => p.click("[data-gx-next]"),
    10: p => p.click("[data-gx-next]")
  },
  "going-for-a-run": {
    1: p => p.click("[data-gx-next]"),
    2: async p => { await settled(p); await p.locator('#mapFig [data-part="kidneys"]').first().click({ force: true }); },
    3: p => p.click("[data-gx-next]"),
    4: p => slide(p, "#sl-pace", 12),
    5: p => p.click("[data-gx-next]"),
    6: p => p.click('[data-alt-x="pace"]'),
    7: async p => { await p.locator("#q-exercise-heat .q-choices button").first().click(); await wait(200); await p.click("#q-exercise-heat .q-run"); },
    8: p => p.click("[data-gx-next]"),
    9: p => p.click("[data-gx-next]"),
    10: p => p.click("[data-gx-next]")
  },
  "silent-pressure": {
    1: p => p.click("[data-gx-next]"),
    2: async p => { await settled(p); await p.locator('#htnFig [data-part="heart"]').first().click({ force: true }); },
    3: p => slide(p, "#sl-sbp", 160),
    4: p => p.click("[data-gx-next]"),
    5: p => p.click("[data-gx-next]"),
    6: async p => { await p.locator("#q-htn-late .q-choices button").first().click(); await wait(200); await p.click("#q-htn-late .q-run"); },
    7: p => p.click("[data-gx-next]"),
    8: p => slide(p, "#sl-start", 50),
    9: p => p.click("[data-gx-next]"),
    10: p => p.click("[data-gx-next]")
  },
  "weight-comes-back": {
    1: p => p.click("[data-gx-next]"),
    2: async p => { await settled(p); await p.locator('#obFig [data-part="liver"]').first().click({ force: true }); },
    3: p => slide(p, "#sl-bmi", 35),
    4: p => p.click("[data-gx-next]"),
    5: p => p.click("[data-gx-next]"),
    6: async p => { await p.locator("#q-ob-plateau .q-choices button").first().click(); await wait(200); await p.click("#q-ob-plateau .q-run"); },
    7: p => p.click("[data-gx-next]"),
    8: p => p.click('#durSeg [data-v="1"]'),
    9: p => p.click("[data-gx-next]"),
    10: p => p.click('#stopSeg [data-v="2"]'),
    11: p => p.click("[data-gx-next]"),
    12: p => p.click("[data-gx-next]")
  },
  "right-dose": {
    1: p => p.click("[data-gx-next]"),
    2: async p => { await settled(p); await p.locator('#mapFig [data-part="liver"]').first().click({ force: true }); },
    3: p => p.click("[data-gx-next]"),
    4: p => p.click('#routeSeg [data-v="iv"]'),
    5: p => p.click("[data-gx-next]"),
    6: p => p.click('#routeSeg [data-v="oral"]'),
    7: p => p.click('#drugSeg [data-v="digoxin"]'),
    8: p => p.click("[data-gx-next]"),
    9: async p => { await p.locator("#q-pharmacology-digoxin .q-choices button").first().click(); await wait(200); await p.click("#q-pharmacology-digoxin .q-run"); },
    10: p => p.click("[data-gx-next]"),
    11: p => slide(p, "#sl-dose", .5),
    12: p => p.click("[data-gx-next]"),
    13: p => p.click("[data-gx-next]")
  },
  "thin-air": {
    1: p => p.click("[data-gx-next]"),
    2: async p => { await settled(p); await p.locator('#altFig [data-part="alveoli"]').first().click({ force: true }); },
    3: p => slide(p, "#sl-alt", 3400),
    4: p => p.click("[data-gx-next]"),
    5: p => p.click("[data-gx-next]"),
    6: p => p.click("[data-gx-next]"),
    7: p => p.click("[data-gx-next]"),
    8: async p => { await p.locator("#q-altitude-three-weeks .q-choices button").first().click(); await wait(200); await p.click("#q-altitude-three-weeks .q-run"); },
    9: p => p.click("[data-gx-next]"),
    10: p => slide(p, "#sl-up", 1),
    11: p => p.click("[data-gx-next]"),
    12: p => slide(p, "#sl-down", 3),
    13: p => p.click("[data-gx-next]"),
    14: p => p.click("[data-gx-next]")
  },
  "days-without-food": {
    1: p => p.click("[data-gx-next]"),
    2: async p => { await settled(p); await p.locator('#fuelFig [data-part="liver"]').first().click({ force: true }); },
    3: p => slide(p, "#sl-days", 1),
    4: p => p.click("[data-gx-next]"),
    5: p => slide(p, "#sl-days", 3),
    6: p => p.click("[data-gx-next]"),
    7: p => p.click("[data-gx-next]"),
    8: async p => { await p.locator("#q-fasting-week .q-choices button").first().click(); await wait(200); await p.click("#q-fasting-week .q-run"); },
    9: p => p.click("[data-gx-next]"),
    10: p => p.click("[data-gx-next]"),
    11: p => slide(p, "#sl-sugar", 100),
    12: p => p.click("[data-gx-next]"),
    13: p => p.click("[data-gx-next]")
  },
  "whole-life": {
    1: p => p.click("[data-gx-next]"),
    2: async p => { await settled(p); await p.locator('#birthFig [data-part="birthLungs"]').first().click({ force: true }); },
    3: p => slide(p, "#sl-bt", 42),
    4: p => p.click("[data-gx-next]"),
    5: p => slide(p, "#sl-bt", 104),
    6: p => p.click("[data-gx-next]"),
    7: p => p.click("[data-gx-next]"),
    8: async p => { await p.locator("#q-lifespan-puberty .q-choices button").first().click(); await wait(200); await p.click("#q-lifespan-puberty .q-run"); },
    9: p => p.click("[data-gx-next]"),
    10: p => p.click("[data-gx-next]"),
    11: p => slide(p, "#sl-quit", 45),
    12: p => p.click("[data-gx-next]"),
    13: p => slide(p, "#sl-actFrom", 25),
    14: p => p.click("[data-gx-next]")
  },
  "build-muscle": {
    1: p => p.click("[data-gx-next]"),
    2: p => slide(p, "#effS", 100),
    3: p => p.click("[data-gx-next]"),
    4: p => p.click('#trainChoice [data-v="strength"]'),
    5: p => p.click("[data-gx-next]"),
    6: p => p.click("[data-gx-next]"),
    7: p => Promise.all([p.waitForURL(/organs\/bones\.html/), p.click("[data-gx-next]")]),
    8: p => p.click('#loadChoice [data-v="jump"]'),
    9: p => Promise.all([p.waitForURL(/organs\/reproductive\.html/), p.click("[data-gx-next]")]),
    10: async p => { await p.locator("#q-repro-steroids .q-choices button").first().click(); await wait(200); await p.click("#q-repro-steroids .q-run"); },
    11: p => p.click("[data-gx-next]")
  },
  "my-skin": {
    1: p => p.click("[data-gx-next]"),
    2: async p => { await settled(p); await skinPart(p, "corneum"); },
    3: p => p.click("[data-gx-next]"),
    4: p => p.click("[data-gx-next]"),
    5: p => p.click('#spfChoice [data-v="30"]'),
    6: p => p.click("[data-gx-next]"),
    7: p => p.click("[data-gx-next]"),
    8: p => p.click('#barrierChoice [data-v="emollient"]'),
    9: p => p.click("[data-gx-next]"),
    10: p => slide(p, "#wdayS", 120),
    11: p => p.click("[data-gx-next]"),
    12: async p => { await settled(p); await skinPart(p, "sebaceous"); },
    13: p => p.click("[data-gx-next]")
  },
  "clear-head": {
    1: p => p.click("[data-gx-next]"),
    2: p => slide(p, "#dM", 3),
    3: p => p.click("[data-gx-next]"),
    4: p => slide(p, "#hourIn", 22),
    5: p => slide(p, "#hourIn", 1.25),
    6: p => p.click("[data-gx-next]"),
    7: p => p.click("[data-gx-next]"),
    8: p => p.click("[data-gx-next]"),
    9: async p => { await p.locator("#q-brain-panic .q-choices button").first().click(); await wait(200); await p.click("#q-brain-panic .q-run"); },
    10: p => Promise.all([p.waitForURL(/explore\/hypertension\.html/), p.click("[data-gx-next]")]),
    11: p => p.click("[data-gx-next]"),
    12: p => p.click("[data-gx-next]")
  }
};
const slide = (page, sel, v) => page.evaluate(([s, v]) => { const n = document.querySelector(s); n.value = v; n.dispatchEvent(new Event("input", { bubbles: true })); n.dispatchEvent(new Event("change", { bubbles: true })); }, [sel, v]);

for (const [tag, vp] of [["desktop", { width: 1440, height: 900 }], ["phone", { width: 390, height: 844 }]]){
  const phone = tag === "phone";
  console.log(`${tag}: the tours`);
  const ctx = await browser.newContext({ viewport: vp, isMobile: phone, hasTouch: phone });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto(site + "index.html");
  ok(await until(page, () => visible(page, ".gx-welcome")), "the welcome card shows on the first visit");
  await page.click(".gx-welcome [data-gx-tour]");
  for (const path of PATHS.paths){
    const n = path.steps.length;
    let reached = 0, hidden = [], targets = [], dim = [], tall = [], covered = [], blank = [];
    for (let i = 1; i <= n; i++){
      if (!await until(page, async () => await stepOf(page) === i)) break;
      reached = i;
      if (!await visible(page, path.steps[i - 1].target)) targets.push(i);
      if (await page.evaluate(() => /…|[{}]/.test((document.querySelector(".gx-coach .gx-t") || {}).textContent || ""))) blank.push(i);
      await settled(page); await wait(400); await settled(page);   /* a click while the page still scrolls can miss, and the scroll can start late */
      if (phone){
        const v = await phoneView(page, path.steps[i - 1]);
        if (v.dim) dim.push(i);
        if (!v.mini && v.h > 844 * .35) tall.push(`${i} (${Math.round(v.h)} px)`);
        if (!v.clear) covered.push(`${i} (${v.key})`);
        /* phoneAbove promises the control in view: not behind the page's stuck bars either */
        const st = path.steps[i - 1];
        if (st.phoneAbove && ["click", "value"].includes(st.do.type) && await page.evaluate(s => {
          const seen = [...document.querySelectorAll(s)].map(n => ({ n, r: n.getBoundingClientRect() })).filter(x => x.r.width);
          return seen.length > 0 && !seen.some(({ n, r }) => { const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return h && (n.contains(h) || h.contains(n)) && h !== document.body && h !== document.documentElement; });
        }, st.do.sel)) hidden.push(i);
      }
      await DO[path.id][i](page, phone);
      if (path.id === "first-day" && i === n) await page.waitForLoadState("load");
    }
    /* a tour that ends on its page offers the next one there */
    if (reached === n && path.next && path.steps[n - 1].do.type !== "nav"){
      const go = `.gx-end [data-gx-go="${path.next}"]`;
      const offered = await until(page, () => visible(page, go));
      ok(offered, `"${path.title}": its What next card offers the next tour`);
      if (offered){ await page.click(go); await page.waitForURL(u => u.href.includes(FILE[PATHS.paths.find(p => p.id === path.next).page])); await page.waitForLoadState("load"); }
    }
    ok(reached === n, `"${path.title}": all ${n} steps followed by doing what they ask${reached < n ? ` (stuck at step ${reached})` : ""}`);
    ok(!targets.length, `"${path.title}": every step's target is on the page${targets.length ? ` (missing at step ${targets.join(", ")})` : ""}`);
    ok(!blank.length, `"${path.title}": every live value in its text is filled in${blank.length ? ` (step ${blank.join(", ")})` : ""}`);
    if (phone){
      ok(!dim.length, `"${path.title}": the ring dims nothing on a phone${dim.length ? ` (step ${dim.join(", ")})` : ""}`);
      ok(!tall.length, `"${path.title}": the guide's sheet takes at most 35% of the screen${tall.length ? ` (step ${tall.join(", ")})` : ""}`);
      ok(!hidden.length, `"${path.title}": the controls it scrolls to are clear of the page's header${hidden.length ? ` (step ${hidden.join(", ")})` : ""}`);
      ok(!covered.length, `"${path.title}": the sheet leaves what each step is about visible and tappable${covered.length ? ` (step ${covered.join(", ")})` : ""}`);
    }
  }
  ok(await until(page, () => visible(page, ".gx-coach.gx-end")), "the last tour ends with a What next card");
  await Promise.all([page.waitForURL(/\/index\.html/), page.click(".op-back")]); await wait(1200);
  await page.click(".gx-btn:not(.gx-more):not(.gx-tosimple)"); await wait(300);
  ok(!await visible(page, ".gx-cont"), "back on the body after finishing, the Guide panel offers nothing to continue");
  ok(!errors.length, `no page errors${errors.length ? ": " + errors.slice(0, 3).join(" | ") : ""}`);
  await ctx.close();
}

console.log("Keeping the balance: the slider and the live readouts");
for (const units of ["si", "us"]){
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(() => localStorage.setItem("hp.guide", JSON.stringify({ seen: true, view: "simple" })));
  const page = await ctx.newPage(), unit = units === "us" ? "mg/dL" : "mmol/L";
  const text = () => page.evaluate(() => document.querySelector(".gx-coach .gx-t").textContent);
  const ro = k => page.evaluate(k => { const n = document.querySelector(`[data-ro="${k}"]`); return n.firstChild.textContent.trim() + " " + n.querySelector("small").textContent.trim(); }, k);
  await page.goto(site + `explore/homeostasis.html?level=hs&units=${units}&guide=keeping-balance&step=3`); await until(page, async () => await stepOf(page) === 4); await wait(500);
  const peak = await ro("gPeak"), t = await text();
  ok(peak.endsWith(unit) && t.includes(peak), `${units}: the glucose step shows the page's own peak (${peak})`);
  await page.click("[data-gx-next]"); await until(page, async () => await stepOf(page) === 5);
  await slide(page, "#gBeta", 50); await wait(1500);
  ok(await stepOf(page) === 5, `${units}: halfway down the slider the step waits`);
  await slide(page, "#gBeta", 0);
  ok(await until(page, async () => await stepOf(page) === 6), `${units}: at None it goes on`);
  await wait(1000);
  const fast = await ro("gFast"), t6 = await text();
  ok(fast.endsWith(unit) && t6.includes(fast) && !/[▲▼]/.test(t6), `${units}: the next step shows fasting glucose with the loop broken (${fast})`);
  await ctx.close();
}

console.log("Questions in the guide, and what next");
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.addInitScript(() => { if (!localStorage.getItem("hp.guide")) localStorage.setItem("hp.guide", JSON.stringify({ seen: true, view: "simple" })); });
  const page = await ctx.newPage(), panelText = () => page.evaluate(() => document.querySelector(".gx-qs").textContent.replace(/\s+/g, " "));
  const openPanel = async () => { await page.click(".gx-btn:not(.gx-tosimple)"); await until(page, () => visible(page, ".gx-qs")); };
  const inView = id => until(page, () => page.evaluate(id => { const n = document.querySelector(`#q-${id} .q-choices`); if (!n) return false; const r = n.getBoundingClientRect(); return r.height > 0 && r.top < innerHeight && r.bottom > 0; }, id));
  const answer = async id => { await page.locator(`#q-${id} .q-choices button`).first().click(); await wait(150); await page.click(`#q-${id} .q-run`); await until(page, () => visible(page, `#q-${id} .q-res`)); };
  const ids = JSON.parse((await readFile(join(root, "explore/altitude.html"), "utf8")).match(/id="organ-content">([\s\S]*?)<\/script>/)[1]).questions.map(q => q.id);
  const total = JSON.parse((await readFile(join(root, "explore/questions.html"), "utf8")).match(/id="questions">([\s\S]*?)<\/script>/)[1]).reduce((n, p) => n + p.questions.length, 0);
  await page.goto(site + "explore/altitude.html?level=hs&scenario=" + PATHS.paths.find(p => p.id === "thin-air").steps.find(s => s.scenario).scenario); await wait(1200);
  await openPanel();
  let t = await panelText();
  ok(t.includes(`0 of ${total} done`) && t.includes(`0 of ${ids.length} on this page`), `the panel counts the questions (${t.slice(0, 60)}…)`);
  await page.click(".gx-qs [data-gx-q]");
  ok(!await visible(page, ".gx-panel") && await inView(ids[0]), "its question closes the panel and opens on the page, with a scenario on");
  /* the last question first: its What next goes back to the ones not done */
  await page.evaluate(id => { location.hash = "q-" + id; }, ids[ids.length - 1]); await inView(ids[ids.length - 1]);
  await answer(ids[ids.length - 1]);
  const next = id => page.evaluate(id => [...document.querySelectorAll(`#q-${id} .q-next a`)].map(a => a.getAttribute("href")), id);
  ok((await next(ids[ids.length - 1]))[0] === "#q-" + ids[0], "after the last question, What next goes back to one not done yet");
  for (const id of ids.slice(0, -1)){ await page.evaluate(id => { location.hash = "q-" + id; }, id); await inView(id); await answer(id); }
  ok(/guide=thin-air/.test((await next(ids[0]))[0]), "with every question here done, What next offers the page's tour");
  await openPanel(); t = await panelText();
  ok(t.includes(`${ids.length} of ${total} done`) && /Next: /.test(t), `the panel then offers a question on another page (${t.match(/Next: [^›]*/)})`);
  await Promise.all([page.waitForURL(/#q-/), page.click(".gx-qs [data-gx-q]")]); await page.waitForLoadState("load");
  ok(!page.url().includes("altitude") && await inView(page.url().split("#q-")[1]), "and its link opens that question there");
  await page.goto(site + "explore/altitude.html?level=hs"); await wait(1000);
  await page.click(`#q-${ids[0]} .q-head`); await wait(200);
  await page.click(`#q-${ids[0]} [data-q-tour]`);
  ok(await until(page, async () => page.url().includes("altitude") && await stepOf(page) === 1, 10000), "the tour's chip starts it");
  await page.goto(site + "explore/fasting.html?level=hs&guide=days-without-food&step=12"); await until(page, async () => await stepOf(page) === 13, 10000);
  await page.click("[data-gx-next]"); await until(page, () => visible(page, ".gx-end"));
  await page.click(".gx-end [data-gx-q]");
  ok(!await visible(page, ".gx-end") && await inView("fasting-week"), "a finished tour offers a question on its page");
  await ctx.close();
}

console.log("When things go wrong: a tour across pages");
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(() => { if (!localStorage.getItem("hp.guide")) localStorage.setItem("hp.guide", JSON.stringify({ seen: true, view: "simple" })); });
  const page = await ctx.newPage();
  const at = async (file, n, scen) => await until(page, () => (async () => page.url().includes(file) && await stepOf(page) === n
    && (!scen || await page.evaluate(s => !!document.querySelector(`[data-alt-scen="${s}"][aria-pressed="true"]`), scen)))().catch(() => false), 10000);
  await page.goto(site + "organs/pancreas.html?level=hs&guide=when-things-go-wrong&step=2");
  ok(await at("pancreas.html", 3, "t1dka"), "opened at a step about a scenario, the page sets it");
  await page.click("[data-gx-next]"); await at("pancreas.html", 4);
  await page.click("[data-gx-skip]");
  ok(await at("kidneys.html", 5, "diabetes"), "skipping a link step opens the next page, with its scenario");
  await page.click("[data-alt-reset]"); await page.click("[data-gx-next]");
  ok(await at("kidneys.html", 6, "diabetes"), "a step sets its scenario again after Reset all");
  await page.reload();
  ok(await at("kidneys.html", 6, "diabetes"), "a reload keeps the step");
  await page.click("[data-gx-back]"); await at("kidneys.html", 5); await page.click("[data-gx-back]");
  ok(await at("pancreas.html", 4, "t1dka"), "Back returns to the page before, with its scenario");
  await page.goto(site + "organs/skin.html"); await wait(1200);
  ok(!await visible(page, ".gx-coach"), "a page that isn't on the tour doesn't show it");
  await page.click(".gx-btn:not(.gx-tosimple)"); await page.click(".gx-cont [data-gx-start]");
  ok(await at("pancreas.html", 4, "t1dka"), "Continue the tour opens the page the step is on");
  await ctx.close();
}

console.log("From a goal: Build muscle, Understand my skin and Think clearly");
await Promise.all(["ms", "hs", "college", "phd"].map(async (level, li) => {
  const phone = li % 2 === 1, ctx = await browser.newContext(phone ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(() => { if (!localStorage.getItem("hp.guide")) localStorage.setItem("hp.guide", JSON.stringify({ seen: true, view: "simple" })); });
  const page = await ctx.newPage(), off = [];
  /* a readout as the page shows it; null where this page hasn't got it */
  const ro = k => page.evaluate(k => { let n = document.querySelector(`[data-ro="${k}"]`); if (!n) return null; n = n.querySelector(".v") || n; const t = n.firstChild.textContent.trim(), v = parseFloat(t.replace("−", "-")); return Number.isNaN(v) ? t : v; }, k);
  const walk = async (id, keys) => {
    const p = PATHS.paths.find(x => x.id === id), seen = {};
    await page.goto(site + `${FILE[p.page]}?level=${level}&guide=${id}&step=0`);
    for (let i = 1; i <= p.steps.length; i++){
      if (!await until(page, async () => await stepOf(page).catch(() => 0) === i, 10000)) return seen;
      await settled(page); await wait(1100); await settled(page);   /* the page's scroll, then the scenario's notes open, then the target is brought back */
      const s = p.steps[i - 1];
      if (i > 1 && !await page.evaluate(q => [...document.querySelectorAll(q)].some(n => { const r = n.getBoundingClientRect(); return r.width && r.top < innerHeight - 40 && r.bottom > 40; }), s.target)) off.push(`${id} ${i}`);
      seen[i] = Object.fromEntries(await Promise.all(keys.map(async k => [k, await ro(k)])));
      await DO[id][i](page, phone);
    }
    seen.end = await until(page, () => visible(page, ".gx-coach.gx-end"));
    return seen;
  };
  const m = await walk("build-muscle", ["mMax", "aSize", "mRec", "mF", "rBmd", "xLh", "xItt"]);
  ok(m.end && m[3].mRec === 120 && m[3].mF > 95, `${level}: at full effort all 120 motor units pull (${m[3] && m[3].mRec}, force ${m[3] && m[3].mF}%)`);
  ok(m.end && m[5].mMax > m[5].aSize && m[5].aSize > 100 && m[7].mMax < m[7].aSize && m[7].aSize < 100, `${level}: training adds more strength than size (${m[5] && m[5].mMax}, ${m[5] && m[5].aSize}%), bed rest takes more (${m[7] && m[7].mMax}, ${m[7] && m[7].aSize}%)`);
  ok(m.end && m[9].rBmd > m[8].rBmd && m[11].xLh < 2, `${level}: jumping adds bone (${m[8] && m[8].rBmd} to ${m[9] && m[9].rBmd}%), and injected testosterone switches LH off`);
  const k = await walk("my-skin", ["uMed", "uTewl", "wStr"]);
  ok(k.end && k[4].uMed > 3 && k[6].uMed < 1 && k[9].uTewl < k[8].uTewl && k[10].wStr < 15 && k[11].wStr > 70 && k[11].wStr <= 80, `${level}: sunscreen, the emollient and four months of healing do what the text says`);
  const c = await walk("clear-head", ["vM", "vC", "press", "stage", "cbf", "st85"]);
  ok(c.end && c[3].vM < c[2].vM && c[3].vM > 5 * c[3].vC, `${level}: the thin fibre is slower, and still well ahead of the bare one`);
  ok(c.end && c[5].press > 2 * c[4].press && c[6].stage === "N3" && c[6].press < c[5].press && c[8].press > c[5].press, `${level}: sleep pressure builds, falls in deep sleep, and climbs in the all-nighter`);
  ok(c.end && c[10].cbf < 500 && c[12].st85 < c[11].st85 / 1.5, `${level}: over-breathing cuts the brain's flow, and early treatment the risk of a stroke`);
  ok(!off.length, `${level}: every step's target is on the screen${off.length ? ` (not at ${off.join(", ")})` : ""}`);
  if (level === "hs"){
    await page.goto(site + "index.html?level=hs"); await wait(800);
    await page.click(".gx-btn:not(.gx-more):not(.gx-tosimple)"); await wait(300);
    const first = await page.evaluate(() => { const h = [...document.querySelectorAll(".gx-panel .gx-h")].map(n => n.textContent), l = [...document.querySelectorAll(".gx-panel .gx-paths")].map(n => n.children.length); return h[0] + "|" + h[1] + "|" + l.join("|"); });
    ok(first === `Start from a goal|Guided tours|3|${PATHS.paths.length - 3}`, `the panel lists the goals first (${first})`);
  }
  await ctx.close();
}));

console.log("Losing blood, Going for a run, The silent pressure, Why weight comes back, The right dose, Thin air, Days without food and A whole life: the words match the model");
await Promise.all(["ms", "hs", "college", "phd"].map(async level => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(() => localStorage.setItem("hp.guide", JSON.stringify({ seen: true, view: "simple" })));
  const page = await ctx.newPage();
  const num = k => page.evaluate(k => parseFloat([...document.querySelector(`[data-ro="${k}"]`).childNodes].find(c => c.nodeType === 3).textContent.trim().replace("−", "-")), k);
  const read = async (...ks) => Object.fromEntries(await Promise.all(ks.map(async k => [k, await num(k)])));
  /* walks a tour with DO, keeping what the page read at each step and the card's text */
  const walk = async (id, keys) => {
    const p = PATHS.paths.find(x => x.id === id), seen = {};
    await page.goto(site + `${FILE[p.page]}?level=${level}&guide=${id}&step=0`);
    for (let i = 1; i <= p.steps.length; i++){
      if (!await until(page, async () => await stepOf(page) === i, 10000)) return seen;
      await wait(900);
      seen[i] = await read(...keys); seen[i].text = await page.evaluate(() => document.querySelector(".gx-coach .gx-t").textContent);
      seen[i].msg = await page.evaluate(() => (document.querySelector("#wMsg .alert b b, #wMsg .alert b[style]") || {}).textContent || "");
      await DO[id][i](page, false);
    }
    seen.end = await until(page, () => visible(page, ".gx-coach.gx-end"));
    return seen;
  };
  /* the ketoacidosis tour's last two steps, on the homeostasis page: down to 14 mmol/L in under 3 hours (the glucose drip then holds it at 14 to 16), and 3.3 mmol/L of potassium without replacement, are written out */
  await page.goto(site + `explore/homeostasis.html?level=${level}&guide=when-things-go-wrong&step=12`);
  await until(page, async () => await stepOf(page) === 13, 10000); await wait(900);
  const tx = await read("gRes", "gKhi", "gKlo"), txt = () => page.evaluate(() => document.querySelector(".gx-coach .gx-t").textContent), t13 = await txt();
  await page.click("[data-gx-next]"); await until(page, async () => await stepOf(page) === 14); await wait(400);
  const t14 = await txt();
  const dk = await page.evaluate(() => { const H = window.__homeo, p = { ...H.DEFAULTS, gchal: "treat", beta: 0, basal: .6 }, below = H.gluRun(p).pts.find(o => o.t > 0 && o.G < 14.3).t / 60; return { below, klo: H.gluRun({ ...p, kfl: 0 }).klo }; });
  ok(tx.gRes > 10 && t13.includes(`${tx.gRes} h`) && dk.below > 1.5 && dk.below < 3, `${level}: in treated ketoacidosis glucose is down to 14 at ${dk.below.toFixed(1)} h, long before the ketones clear (${tx.gRes} h)`);
  ok(tx.gKlo < tx.gKhi - 1 && t14.includes(String(tx.gKlo)) && dk.klo.toFixed(1) === "3.3", `${level}: potassium falls from ${tx.gKhi} to ${tx.gKlo}, and to ${dk.klo.toFixed(1)} without replacement`);
  const b = await walk("losing-blood", ["map30", "hr30", "lac6", "lost6"]);
  ok(b.end && b[5].map30 < b[3].map30 - 10 && b[5].hr30 < 75 && b[3].hr30 > 100, `${level}: without the reflex the same bleed drops the pressure further, at a normal pulse`);
  ok(b.end && b[7].lac6 > 3 && b[9].lac6 < 2 && b[9].lost6 < b[7].lost6, `${level}: stopping the bleeding within the hour keeps lactate low`);
  ok(b.end && b[9].text.includes(String(b[9].lost6)), `${level}: the text shows the page's own blood loss (${b[9] && b[9].lost6} L)`);
  const r = await walk("going-for-a-run", ["hrPk", "lacPk", "pctPk", "tcPk", "glyM", "coPk"]);
  ok(r.end && r[3].lacPk < 3 && r[5].lacPk > 8 && r[5].pctPk >= 99, `${level}: 12 km/h takes the runner to the maximum, with lactate climbing`);
  ok(r.end && r[7].lacPk === r[3].lacPk && r[8].tcPk > 39 && r[9].glyM < 10, `${level}: the run is back to normal before the heat, then heat and an empty fuel store`);
  const h = await walk("silent-pressure", ["sbp70", "lvmi70", "st85", "mi85", "hf85", "gfr85", "lvmi85", "drugs70"]);
  /* the healthy man's figures are written out in the text: 11, 12 and 17%, and an eGFR of 59 */
  ok(h.end && h[1].st85 === 11 && h[1].hf85 === 12 && h[1].mi85 === 17 && h[1].gfr85 === 59, `${level}: the healthy man's figures quoted in the text are the page's own`);
  ok(h.end && h[4].sbp70 > 170 && h[4].lvmi70 > 115 && h[5].st85 > 2 * h[1].st85, `${level}: untreated, the heart's wall thickens and the stroke risk more than doubles`);
  ok(h.end && h[7].st85 < h[5].st85 && h[7].lvmi85 < 115 && h[7].gfr85 < h[1].gfr85 - 10, `${level}: treated from 70, the stroke risk falls but the kidneys don't recover`);
  ok(h.end && h[9].st85 <= h[1].st85 + 2 && h[9].hf85 <= h[1].hf85 + 2 && h[9].gfr85 > h[7].gfr85 && h[9].text.includes(h[9].st85 + " %"), `${level}: treated from 50, the risks come close to the healthy man's, and the text shows them`);
  const w = await walk("weight-comes-back", ["bmi60", "lep60", "adi60", "homa60", "dm80", "oa80", "cv80", "lost1", "arith1", "lost4", "app4", "ee4"]);
  /* written out in the text: the lean woman's leptin 17, adiponectin 13, HOMA-IR 1.2, and 14, 31 and 16%; and the untreated BMI of 38.7 */
  ok(w.end && w[1].lep60 === 17 && w[1].adi60 === 13 && w[1].homa60 === 1.2 && w[1].dm80 === 14 && w[1].oa80 === 31 && w[1].cv80 === 16 && w[4].bmi60 === 38.7, `${level}: the lean woman's figures and the untreated BMI quoted in the text are the page's own`);
  ok(w.end && w[4].lep60 > 2 * w[1].lep60 && w[5].dm80 > 3 * w[1].dm80, `${level}: untreated, leptin more than doubles and diabetes is several times as likely`);
  ok(w.end && w[7].lost1 < w[7].arith1 / 4 && Math.abs(w[7].lost4 - w[7].lost1) < 1 && w[7].app4 > 3 * Math.abs(w[7].ee4), `${level}: the diet levels off far short of the arithmetic, mostly through appetite`);
  ok(w.end && w[9].lost1 > 5 && w[9].lost4 < 1 && w[9].text.includes(w[9].lost4 + " kg"), `${level}: eased off, the weight comes back, and the text shows it`);
  ok(w.end && w[10].bmi60 < w[4].bmi60 - 4 && w[11].bmi60 === w[4].bmi60 && w[11].dm80 === w[5].dm80, `${level}: semaglutide holds the BMI down only while it is taken`);
  const x = await walk("right-dose", ["F", "fp", "cmax1", "tHalf1", "cl", "cavg", "accum", "win", "above"]);
  /* written out in the text: paracetamol's oral peak of 10.7 mg/L and digoxin's usual clearance of 6.4 L/h */
  ok(x.end && x[3].cmax1 === 10.7 && x[8].cl === 6.4, `${level}: the oral peak and the usual clearance quoted in the text are the page's own`);
  ok(x.end && x[3].fp + x[3].F === 100 && x[5].F === 100 && x[5].cmax1 > 2 * x[3].cmax1 && x[5].tHalf1 === x[3].tHalf1, `${level}: into a vein the whole dose arrives and the peak doubles, with the half-life unchanged`);
  ok(x.end && x[8].tHalf1 > 45 && x[8].tHalf1 < 60 && x[8].accum > 2 && x[8].text.includes(String(x[8].tHalf1)), `${level}: digoxin builds up over days, and the text shows its half-life`);
  ok(x.end && x[10].cavg > 2 && x[10].above === 100 && x[10].tHalf1 > 1.7 * x[8].tHalf1 && x[10].cl < .55 * x[8].cl, `${level}: with failing kidneys clearance halves and the level passes 2 µg/L`);
  ok(x.end && Math.abs(x[12].cavg - x[8].cavg) < .06 && x[12].win === 100 && x[12].tHalf1 === x[10].tHalf1 && x[12].text.includes(x[12].cavg + " µg/L"), `${level}: a quarter of the dose brings the level back to the usual, in the window, with the kidneys as they were`);
  const y = await walk("thin-air", ["ve1", "sat1", "paco21", "ph1", "ve21", "sat21", "ph21", "hco321", "hb21", "cao221"]);
  /* written out in the text: at sea level 6 L/min, 97%, 40 mmHg, 24 mmol/L, 150 g/L and 196 mL/L; 75% on arrival after ten days */
  ok(y.end && y[1].ve1 === 6 && y[1].sat1 === 97 && y[1].paco21 === 40 && y[1].hco321 === 24 && y[1].hb21 === 150 && y[1].cao221 === 196 && y[9].sat1 === 75, `${level}: the sea-level values and the slow climb's arrival quoted in the text are the page's own`);
  ok(y.end && y[4].sat1 < 90 && y[4].ve1 > 6 && y[4].paco21 < 40 && y[4].ph1 > 7.4 && y[4].text.includes(y[4].sat1 + " %"), `${level}: at 3400 m the breathing rises and the blood turns alkaline, and the text shows the saturation`);
  ok(y.end && y[6].ve21 > y[6].ve1 && y[6].ph21 < y[6].ph1 && y[6].hco321 < 24, `${level}: over three weeks bicarbonate falls, the pH comes back and breathing climbs`);
  ok(y.end && 1 - y[9].cao221 / 196 < .7 * (1 - y[9].sat21 / 97) && y[9].text.includes(String(y[9].sat21)), `${level}: at 5000 m the content recovers more than the saturation`);
  ok(y.end && y[11].sat1 < y[9].sat1 && y[11].sat21 === y[9].sat21 && y[11].msg.includes("high") && y[9].msg.includes("moderate"), `${level}: rushed, she arrives lower and ends the same, at a high risk instead of a moderate one`);
  const dip = await page.evaluate(() => Math.min(...__altitude.Sim.run.map(o => o.pH)));
  ok(y.end && y[13].sat21 === 97 && y[13].hco321 === 24 && Math.abs(dip - 7.36) < .015, `${level}: down on day 3 the saturation comes back and the pH dips to ${dip.toFixed(2)}`);
  const z = await walk("days-without-food", ["gly1", "glc1", "ket1", "gng1", "ket3", "bk3", "n3", "ins3", "ket7", "fs7", "n7"]);
  /* written out in the text: 96 g of liver glycogen when eating, below a tenth of full at about 29 hours, and 13.5 g of nitrogen on day three on water */
  const gone = await page.evaluate(() => { const F = __fasting, q = { ...F.DEFAULTS, days: 3 }; return F.summarise(F.run(q), q).gone; });
  ok(z.end && z[1].gly1 === 96 && z[6].n3 === 13.5 && Math.round(gone) === 29, `${level}: the full liver, the hour it empties and the nitrogen on water quoted in the text are the page's own`);
  ok(z.end && z[4].gly1 < 30 && z[4].glc1 > 4.5 && z[4].ket1 < .3 && z[4].gng1 > 50 && z[4].text.includes(z[4].gly1 + " g"), `${level}: a day without food runs the liver's store down with the glucose steady, and the text shows it`);
  ok(z.end && z[7].ket3 > 2 && z[7].bk3 > 25 && z[7].text.includes(z[7].bk3 + " %"), `${level}: by day three ketones feed the brain more than the quarter measured, as the note says`);
  ok(z.end && z[9].fs7 > 75 && z[9].ket7 > z[9].ket3 && z[10].n7 < z[10].n3 - 2 && z[10].text.includes(String(z[10].n7)), `${level}: over the week fat takes over and the protein loss falls`);
  ok(z.end && z[12].n3 < z[7].n3 / 2 && z[12].ket3 < .3 && z[12].ins3 > z[7].ins3 && z[12].text.includes(String(z[12].n3)), `${level}: 100 g of glucose a day more than halves the protein loss and holds the ketones down`);
  const l = await walk("whole-life", ["qp", "ppa", "pao", "h8", "adultH", "fev1", "fevRate", "vo2", "mus"]);
  /* written out in the text: a sixth of the output to the lungs and 47 mmHg before birth, 128 cm at 8 and 163 cm as an adult, 3.1 L in a never-smoker, 24 and 76% from 60, 21 and 70% without */
  const L = await page.evaluate(() => { const X = window.__life, F = X.nb.at(X.nb.run({}), 0).F, at = (o, a) => X.at(X.run(X.ofP(o)), a), old = o => { const n = at({ sex: "m", ...o }, 80); return [Math.round(n.vo2), Math.round(n.mus)].join(); };
    return { share: F.lung / (F.lv + F.rv), h8: at({ sex: "f" }, 8).h, adult: X.run(X.ofP({ sex: "f" })).G.adult, fev: at({ sex: "m" }, 65).fev, late: old({ act: "active", actFrom: 60 }), none: old({}) }; });
  ok(l.end && Math.round(100 * L.share) === 16 && l[3].ppa === 47 && Math.round(L.h8) === 128 && Math.round(L.adult) === 163 && L.fev.toFixed(1) === "3.1" && L.late === "24,76" && L.none === "21,70", `${level}: the numbers written out in A whole life are the page's own`);
  ok(l.end && l[4].qp > 5 * l[3].qp && l[4].pao > l[4].ppa && /shut/.test(l[4].text) && l[4].text.includes(`${l[4].qp} mL/kg/min`), `${level}: ten minutes after birth the lungs take over five times the blood and the foramen is shut`);
  ok(l.end && l[6].ppa < 25 && /closed/.test(l[6].text), `${level}: a week on, the duct is closed`);
  ok(l.end && l[9].h8 > 132 && l[9].adultH < 153 && l[9].text.includes(l[9].adultH + " cm"), `${level}: an early puberty makes her tall at 8 and short as an adult`);
  ok(l.end && l[10].fev1 === 1.1 && l[10].fevRate === 80 && l[12].fev1 > 2 && l[12].fevRate === 30 && l[12].text.includes(l[12].fev1.toFixed(2) + " L"), `${level}: stopping at 45 brings the fall in FEV₁ back to a never-smoker's`);
  ok(l.end && l[14].vo2 > 24 && l[14].mus > 76 && l[14].text.includes(String(l[14].mus)), `${level}: active from 25 leaves more at 80 than active from 60`);
  await ctx.close();
}));

console.log("phone: folding the guide away");
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.addInitScript(() => localStorage.setItem("hp.guide", JSON.stringify({ seen: true, view: "simple" })));
  const page = await ctx.newPage();
  await page.goto(site + "index.html?hour=12&guide=first-day&step=1"); await until(page, async () => await stepOf(page) === 2); await settled(page);
  const state = () => page.evaluate(() => { const c = document.querySelector(".gx-coach"); return { mini: c.classList.contains("gx-mini"), h: c.getBoundingClientRect().height }; });
  ok(!(await state()).mini, "a step opens with the sheet unfolded");
  await page.touchscreen.tap(200, 300); await wait(400);
  let s = await state();
  ok(s.mini && s.h <= 50, `touching the page on a "Your turn" step folds the sheet to a pill (${Math.round(s.h)} px)`);
  await page.click(".gx-pill"); await wait(300);
  ok(!(await state()).mini, "tapping the pill unfolds it");
  await page.click("[data-gx-mini]"); await wait(300);
  ok((await state()).mini, "the chevron folds it");
  await page.click(".gx-pill"); await wait(200);
  await page.click("#playBtn"); await until(page, async () => await stepOf(page) === 3);
  ok(!(await state()).mini, "the next step opens unfolded again");
  await ctx.close();
}

console.log("phone: the intro's Start the tour");
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.addInitScript(() => { if (!sessionStorage.getItem("x")){ sessionStorage.setItem("x", 1); localStorage.removeItem("hp.guide"); } });
  const page = await ctx.newPage();
  for (const q of ["cond=infarct", "hour=17.5", "topic=heart"]){
    await page.goto(site + "index.html?" + q); await wait(1200);
    ok(!await visible(page, ".gx-welcome") && await visible(page, ".gx-btn"), `no welcome card over a view opened by a link from elsewhere (?${q})`);
  }
  await page.goto(site + "index.html?hour=12", { referer: site + "organs/heart.html" }); await wait(1200);
  ok(await visible(page, ".gx-welcome"), "but there is one on coming to the body from another page of the site");
  await page.goto(site + "index.html"); await wait(1200);
  ok(await visible(page, ".gx-welcome [data-gx-tour]"), "on the first visit the welcome card offers the tour");
  await page.click(".gx-welcome [data-gx-own]"); await wait(500);
  ok(!await visible(page, ".gx-hero"), "once the welcome is closed, no intro strip repeats the offer");
  await page.reload(); await wait(1200);
  ok(!await visible(page, ".gx-hero") && await visible(page, ".gx-btn"), "nor on the next visit (the Guide button still starts a tour)");
  await page.goto(site + "index.html?hour=12&level=hs&guide=first-day&step=6"); await until(page, async () => await stepOf(page) === 7);
  const t = await page.evaluate(() => document.querySelector(".gx-coach .gx-t").textContent);
  ok(/\bAir\b/.test(t) && /\bNerves\b/.test(t) && !/Respiratory|Nervous/.test(t), `the guide names the body systems as the phone's switches do ("${t.trim()}")`);
  await ctx.close();
}

console.log("switching on another system when it is on already");
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(() => localStorage.setItem("hp.guide", JSON.stringify({ seen: true, view: "simple" })));
  const page = await ctx.newPage();
  const at7 = async () => { await page.goto(site + "index.html?hour=12&live=circulatory&shown=circulatory,respiratory,nervous&guide=first-day&step=6"); return until(page, async () => await stepOf(page) === 7); };
  ok(await at7(), "with Air and Nerves on already, the step opens");
  await page.click('#sysSwitch [data-sys="respiratory"] .sw-name');
  ok(await until(page, async () => await stepOf(page) === 8), "making one of them live counts as switching on another");
  await at7();
  await page.click('#sysSwitch [data-sys="respiratory"] .sw-tog'); await wait(500);
  await page.click('#sysSwitch [data-sys="respiratory"] .sw-tog');
  ok(await until(page, async () => await stepOf(page) === 8), "so does switching one off and on again");
  await ctx.close();
}

console.log("calm body view");
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const set = s => page.addInitScript(v => localStorage.setItem("hp.guide", v), JSON.stringify(s));
  const ALL = { "gx-vitals-open": true, "gx-sys-open": true, "gx-pins": true, "gx-read-open": true, "gx-jour-open": true, "gx-plan-open": true, "gx-ask-open": true, "gx-look-open": true };
  /* the words on the page, with numbers left out (the clock and vitals move) and the guide's own controls removed */
  const words = () => page.evaluate(() => {
    for (const n of document.querySelectorAll(".gx-btn, .gx-chip, .gx-rm, .gx-hero, .gx-menu, .gx-coach, .gx-panel")) n.remove();
    return [...new Set(((document.querySelector("header.top").innerText + " " + document.querySelector(".main").innerText).match(/[A-Za-zÀ-ž₂’'-]+/g) || []))].sort();
  });
  const controls = () => page.evaluate(() => [...document.querySelectorAll("button, a, input, [role=button], #s-pins .mk")].filter(e => {
    const r = e.getBoundingClientRect(); if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight) return false;
    const s = getComputedStyle(e); return s.display !== "none" && s.visibility !== "hidden" && e.checkVisibility();   /* not in a fold */
  }).length);
  await set({ seen: true, view: "full" });
  await page.goto(site + "index.html?hour=12&live=circulatory&shown=circulatory"); await wait(1500);
  const nFull = await controls(), full = await words();
  const ctx2 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p2 = await ctx2.newPage();
  await p2.addInitScript(v => localStorage.setItem("hp.guide", v), JSON.stringify({ seen: true, view: "simple" }));
  await p2.goto(site + "index.html?hour=12&live=circulatory&shown=circulatory"); await wait(1500);
  const nSimple = await p2.evaluate(() => [...document.querySelectorAll("button, a, input, [role=button], #s-pins .mk")].filter(e => {
    const r = e.getBoundingClientRect(); if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight) return false;
    const s = getComputedStyle(e); return s.display !== "none" && s.visibility !== "hidden" && e.checkVisibility();   /* not in a fold */
  }).length);
  ok(nSimple < nFull, `Simple shows fewer controls on the first screen (${nSimple} against ${nFull} in Full)`);
  const menu = await p2.evaluate(() => [...document.querySelectorAll(".gx-menu [data-gx-proxy]")].map(b => b.textContent.trim()));
  ok(["Fact check", "Videos", "Instagram", "TikTok", "Report a problem", "Export"].every(l => menu.includes(l)), `the More menu offers every header button Simple hides (${menu.join(", ")})`);
  const ctx3 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p3 = await ctx3.newPage();
  await p3.addInitScript(v => localStorage.setItem("hp.guide", v), JSON.stringify({ seen: true, view: "simple", open: ALL }));
  await p3.goto(site + "index.html?hour=12&live=circulatory&shown=circulatory"); await wait(1500);
  const simple = await p3.evaluate(() => {
    const levels = [...document.querySelectorAll(".gx-lvmenu button")].map(b => b.textContent).join(" "); /* the other reading levels are in the level menu */
    for (const n of document.querySelectorAll(".gx-btn, .gx-chip, .gx-rm, .gx-hero, .gx-menu, .gx-coach, .gx-panel, .gx-lvbtn")) n.remove();
    return [...new Set(((document.querySelector("header.top").innerText + " " + document.querySelector(".main").innerText + " " + levels).match(/[A-Za-zÀ-ž₂’'-]+/g) || []))].sort();
  });
  /* the tucked header buttons are in the More menu, not on the page */
  const tucked = new Set("Fact check Videos Instagram TikTok Report a problem Export".split(" "));
  const lost = full.filter(w => !simple.includes(w) && !tucked.has(w));
  ok(!lost.length, `Simple with every disclosure open has every word Full has${lost.length ? ": missing " + lost.slice(0, 12).join(", ") : ""}`);
  /* the side panel's folds: a system's other journeys, Today's plan, Everyday questions and Look closer */
  const folds = () => p2.evaluate(() => [...document.querySelectorAll("#panelInner .gx-fold")].map(b => ({ name: b.firstChild.textContent, open: b.getAttribute("aria-expanded") === "true", h: Math.round(b.nextElementSibling.getBoundingClientRect().height), hidden: b.nextElementSibling.getAttribute("hidden") })));
  let f = await folds();
  ok(f.length === 4 && f.every(x => !x.open && x.hidden === "until-found" && x.h < 3), `in Simple the side panel folds ${f.map(x => x.name).join(", ")}, and Ctrl+F can still find them`);
  await p2.click("#panelInner .gx-fold >> nth=3"); await wait(200);
  await p2.evaluate(() => document.querySelector("#panelInner .gx-jour").dispatchEvent(new Event("beforematch", { bubbles: true }))); await wait(200);
  f = await folds();
  ok(f[3].open && f[3].h > 100 && f[0].open && f[0].h > 20 && !f[1].open && !f[2].open, "a click opens Look closer, and a match found by Ctrl+F opens the journeys");
  await p2.evaluate(() => { const r = document.querySelector("#hourRange"); r.value = 17.5; r.dispatchEvent(new Event("input", { bubbles: true })); }); await wait(600);
  f = await folds();
  ok(f.length === 4 && f[3].open && f[0].open && !f[1].open && !f[2].open, "they stay as the reader left them when the panel is drawn again");
  /* what Simple hides outside the panel. A text fragment followed by a click runs the browser's own search, as Ctrl+F does */
  const hid = () => p2.evaluate(() => { const h = s => [...document.querySelectorAll(s)], u = n => n.getAttribute("hidden") === "until-found" && n.getBoundingClientRect().height < 3;
    return { vitals: h("#vitals .gx-extra").every(u), systems: h("#sysSwitch .sw:not(.on)").every(u), on: h("#sysSwitch .sw.on").every(n => !n.hasAttribute("hidden")), menu: h(".gx-menu:not(.gx-lvmenu)").every(u), text: !document.documentElement.classList.contains("gx-read-open") }; });
  const find = async text => {
    await p2.evaluate(t => { const a = document.getElementById("find-link") || document.body.appendChild(Object.assign(document.createElement("a"), { id: "find-link", textContent: "." }));
      a.style.cssText = "position:fixed;top:0;left:0;z-index:999"; a.href = "#:~:text=" + encodeURIComponent(t); }, text);
    await p2.click("#find-link"); await wait(500);
  };
  let was = await hid();
  ok(Object.values(was).every(Boolean), `in Simple the extra vitals, the systems that are off and the More menu are hidden but searchable ${JSON.stringify(was)}`);
  const cut = await p2.evaluate(() => { const p = [...document.querySelectorAll("#panelInner .lede, #panelInner .reading .text")].find(n => n.scrollHeight > n.clientHeight + 30); return p && p.textContent.trim().split(/\s+/).slice(-5).join(" "); });
  for (const [text, key, what] of [["Cardiac output", "vitals", "More vitals"], ["Reproductive", "systems", "All 10 systems"], ["Instagram", "menu", "the More menu"], [cut, "text", "the text cut to a few lines"]]){
    await find(text); was = await hid();
    ok(!was[key], `finding "${text}" opens ${what}`);
  }
  await p2.evaluate(() => { document.getElementById("find-link").remove(); document.body.click(); for (const k of ["gx-vitals-open", "gx-sys-open", "gx-read-open"]) HPGuide.setOpen(k, false); }); await wait(200);
  was = await hid();
  ok(Object.values(was).every(Boolean), `closed again, they are hidden and searchable as before ${JSON.stringify(was)}`);
  await p2.click("#panelInner .gx-jour button"); await wait(900);
  ok(await p2.evaluate(() => document.body.classList.contains("riding")), "a journey from the fold starts");
  await p2.goto(site + "index.html?view=full&hour=12&live=circulatory&shown=circulatory"); await wait(1200);
  f = await folds();
  ok(!await visible(p2, "#panelInner .gx-fold") && f.every(x => x.hidden === null && x.h > 10), "Full shows all four with no fold buttons");
  ok(await p2.evaluate(() => [...document.querySelectorAll("#vitals .gx-extra, #sysSwitch .sw")].every(n => !n.hasAttribute("hidden") && n.checkVisibility())), "and every vital and system");
  for (const v of ["full", "simple"]){
    await p2.goto(site + `organs/heart.html?view=${v}&scenario=inferiorMI`); await wait(1200);
    ok(await p2.evaluate(v => HPGuide.view() === v && document.documentElement.classList.contains("calm") === (v === "simple") && document.querySelector('[data-alt-scen="inferiorMI"]').getAttribute("aria-pressed") === "true", v), `view=${v} holds in a link that also carries a scenario`);
  }
  await ctx.close(); await ctx2.close(); await ctx3.close();
}

console.log("everyday questions");
for (const [name, viewport] of [["desktop", { width: 1440, height: 900 }], ["phone", { width: 390, height: 844 }]]){
  const ctx = await browser.newContext({ viewport });
  await ctx.addInitScript(() => { if (!localStorage.getItem("hp.guide")) localStorage.setItem("hp.guide", JSON.stringify({ seen: true, view: "simple" })); });
  const errs = [], open = async () => { const p = await ctx.newPage(); p.on("pageerror", e => errs.push(String(e))); await p.goto(home); await p.waitForSelector(fold); return p; };
  const home = site + "index.html?hour=12&level=college", fold = "#panelInner .gx-fold:has(+ .ask-list)";
  const page = await open();
  const n = await page.locator(".ask-list a").count();
  const pages = await page.evaluate(() => new Set([...document.querySelectorAll(".ask-list a")].map(a => new URL(a.href).pathname)).size);
  const all = [...await readdir(join(root, "explore")), ...await readdir(join(root, "organs"))].filter(f => f.endsWith(".html") && f !== "questions.html" && f !== "_template.html").length;
  ok(n === all && pages === all, `${name}: every explore and organ page has its question (${pages} of ${all})`);
  await page.click(fold); await page.close();   /* open from now on: the reader's choice is kept */
  const one = async i => {
    const page = await open();
    const a = page.locator(".ask-list a").nth(i), q = await a.locator("b").innerText(), u = new URL(await a.evaluate(x => x.href));
    await a.click(); await page.waitForURL(x => x.pathname === u.pathname);
    const at = () => page.evaluate(([id, sc]) => {
      const s = document.getElementById(id); if (!s) return { missing: true };
      const fig = [...s.querySelectorAll("canvas, svg[data-export-name]")].some(c => c.checkVisibility() && c.getBoundingClientRect().height > 80);
      const b = sc && document.querySelector(`[data-alt-scen="${sc}"]`);
      return { top: Math.round(s.getBoundingClientRect().top), fig, sc: !sc || !!b && b.getAttribute("aria-pressed") === "true", level: window.OrganPage && OrganPage.state().level };
    }, [u.hash.slice(1), u.searchParams.get("scenario")]);
    const good = r => !r.missing && r.top > -40 && r.top < viewport.height * .5 && r.fig && r.sc && r.level === "college";
    await until(page, async () => good(await at()), 10000);
    await wait(700);   /* and it stays there once the page has settled */
    const r = await at(); await page.close();
    ok(good(r), `${name}: "${q}" opens ${u.pathname.split("/").pop()}${u.hash}${good(r) ? "" : " " + JSON.stringify(r)}`);
  };
  for (let i = 0; i < n; i += 3) await Promise.all([i, i + 1, i + 2].filter(k => k < n).map(one));   /* three pages at a time */
  ok(!errs.length, `${name}: no page errors${errs.length ? ": " + errs[0] : ""}`);
  await ctx.close();
}

console.log("reading level, the way back, and state");
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.addInitScript(() => { if (!sessionStorage.getItem("x")){ sessionStorage.setItem("x", "1"); localStorage.setItem("hp.guide", JSON.stringify({ seen: true, view: "simple" })); } });
  await page.goto(site + "index.html?hour=12"); await wait(1200);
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
  await page.goto(site + "index.html?hour=12&guide=first-day&step=4"); await wait(1500);
  const live = await page.evaluate(() => document.querySelector("#sysSwitch .sw.live .sw-name").textContent);
  const btn = await page.evaluate(() => document.querySelector(".sys-card .follow-btn.primary")?.textContent || "");
  ok(/Circulatory/.test(live) && /red blood cell/.test(btn), `the red cell step makes Circulatory live (live: ${live.replace(/live$/, "").trim()}; button: ${btn})`);
  /* a body page left open mid-hand-over (another tab, or kept by the Back button) saves after the heart tour
     was finished elsewhere: the finish must survive, and no page may offer to continue */
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem("hp.guide")); s.path = "inside-heart"; s.step = 0; s.at = Date.now() - 60000; localStorage.setItem("hp.guide", JSON.stringify(s)); });
  await page.reload(); await wait(1200);                       /* the stale page, holding "Inside the heart, step 1" */
  const other = await ctx.newPage();
  await other.goto(site + "organs/heart.html?level=hs"); await wait(800);
  await other.evaluate(() => { const s = JSON.parse(localStorage.getItem("hp.guide")); s.path = null; s.done["inside-heart"] = Date.now(); localStorage.setItem("hp.guide", JSON.stringify(s)); });
  await page.click("button.gx-vmore"); await wait(300);        /* the stale page saves */
  const fresh = await ctx.newPage();
  await fresh.goto(site + "index.html?hour=12"); await wait(1200);
  await fresh.click(".gx-btn:not(.gx-more):not(.gx-tosimple)"); await wait(300);
  ok(!await visible(fresh, ".gx-cont") && !await visible(fresh, ".gx-coach:not([hidden])"), "a stale page saving later doesn't bring back a finished tour");
  await page.click(".gx-btn:not(.gx-more):not(.gx-tosimple)"); await wait(300);
  ok(!await visible(page, ".gx-cont"), "nor does the stale page itself offer to continue it");
  await ctx.close();
}

console.log("calm organ page (organs/heart.html)");
{
  const HINTS = await hintsOf("heart");
  /* still: reduced motion, so the engine starts paused and live text can't change between two snapshots */
  const fresh = async (vp, state, url, phone = false, still = false) => {
    const ctx = await browser.newContext({ viewport: vp, isMobile: phone, hasTouch: phone, ...(still ? { reducedMotion: "reduce" } : {}) });
    await ctx.addInitScript(v => { if (!sessionStorage.getItem("x")){ sessionStorage.setItem("x", "1"); localStorage.setItem("hp.guide", v); } }, JSON.stringify(state));
    const page = await ctx.newPage(), errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.goto(site + url); await wait(1500);
    return { ctx, page, errors };
  };
  const D = { width: 1440, height: 900 }, P = { width: 390, height: 844 };
  const { ctx, page, errors } = await fresh(D, { seen: true, view: "simple" }, "organs/heart.html?level=hs");
  ok(await page.evaluate(() => document.querySelector(".op-top").offsetHeight <= 64), `the header is one row (${await page.evaluate(() => document.querySelector(".op-top").offsetHeight)} px, was 141)`);
  ok(!await visible(page, ".op-nav") && await visible(page, ".gx-secbtn"), "the section row folds into a Sections menu");
  const nSec = await page.evaluate(() => document.querySelectorAll("[data-section]").length);
  ok(await page.evaluate(n => document.querySelectorAll(".gx-otp .gx-card").length === n && document.querySelectorAll(".gx-card.start").length === 1, nSec), `On this page has a card for each of the ${nSec} sections, one marked Start here`);
  ok(await page.evaluate(() => { const r = document.querySelector(".gx-related"), last = [...document.querySelectorAll("[data-section]")].pop();
    return !!(r && !r.hidden && r.querySelector("[data-see] a") && last.compareDocumentPosition(r) & Node.DOCUMENT_POSITION_FOLLOWING); }), "the related-page chips are in Related pages, after the last section");
  ok(await page.evaluate(() => document.getElementById("gx-more-physiology")?.getAttribute("hidden") === "until-found"), "a section's further figures fold behind More about this (hidden until found, so Ctrl+F still finds them)");
  /* scenarios: three to start with, then all of them under their groups */
  await page.click("[data-alt-scen-toggle]"); await wait(300);
  const shown = () => page.evaluate(() => [...document.querySelectorAll(".alt-scen-list > [data-alt-scen]")].filter(b => b.getBoundingClientRect().width).length);
  const total = await page.evaluate(() => document.querySelectorAll(".alt-scen-list > [data-alt-scen]").length);
  ok(await shown() === 3 && (await page.textContent(".gx-sall")).includes(`Show all ${total}`), `Scenarios shows three to start with and Show all ${total}`);
  await page.click(".gx-sall"); await wait(300);
  const heads = await page.evaluate(() => [...document.querySelectorAll(".gx-sg")].filter(n => n.getBoundingClientRect().width).map(n => n.textContent));
  ok(await shown() === total && heads.join() === Object.keys(HINTS.groups).join(), `Show all lists all ${total} under their groups (${heads.join(", ")})`);
  await page.click(".gx-sall"); await page.click("[data-alt-scen-toggle]"); await wait(200);
  /* View: the engine's own part-of-day and speed controls still work from the popover */
  await page.click(".gx-viewbtn"); await wait(200);
  await page.click('.gx-viewpop [data-v="exercise"]'); await wait(300);
  const paused0 = await page.evaluate(() => OrganPage.state().paused);
  await page.click(".gx-viewpop .op-play"); await wait(200);
  ok(await page.evaluate(p => OrganPage.state().phase === "exercise" && OrganPage.state().paused !== p, paused0) && (await page.textContent(".gx-viewbtn")).includes("Exercise"),
    "the View popover changes the part of the day and pauses, and its button says so");
  await page.keyboard.press("Escape");
  /* a link the page follows into a fold opens it: every watch link of the first question */
  await page.locator("#predict [data-q-toggle]").first().click(); await wait(200);   /* each question starts folded to its title */
  await page.locator("#predict .q-choices button").first().click(); await wait(200);
  await page.locator("#predict .q-run").first().click(); await wait(4000);
  const gos = await page.evaluate(() => [...document.querySelectorAll("#predict .q [data-q-go]")].map(b => b.dataset.qGo));
  let landed = 0;
  for (const g of gos){
    await page.locator(`#predict .q [data-q-go="${g}"]`).first().click(); await wait(700);
    if (await page.evaluate(k => { const w = OrganPage.predict.find(k); if (!w) return false; const r = w.box.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !w.box.closest(".gx-more-body[hidden]"); }, g)) landed++;
  }
  ok(gos.length && landed === gos.length, `each of the first question's ${gos.length} watch links lands on a figure that shows (${landed})`);
  await ctx.close();
  ok(!errors.length, `no page errors${errors.length ? ": " + errors.slice(0, 3).join(" | ") : ""}`);

  /* a link into a fold, PhD / MD, and Full */
  const h = await fresh(D, { seen: true, view: "simple" }, "organs/heart.html?level=hs#sounds");
  ok(await h.page.evaluate(() => !document.getElementById("gx-more-physiology").hasAttribute("hidden") && document.getElementById("phono").getBoundingClientRect().width > 0), "#sounds in the address opens its fold, and the canvas inside it is drawn at full width");
  await h.ctx.close();
  const phd = await fresh(D, { seen: true, view: "simple" }, "organs/heart.html?level=phd");
  ok(await phd.page.evaluate(() => [...document.querySelectorAll(".gx-more-body")].every(b => !b.hasAttribute("hidden"))), "at PhD / MD every fold starts open");
  await phd.ctx.close();

  /* nothing removed: Simple with every disclosure open has every word Full has */
  const words = async (page, simple) => page.evaluate(simple => {
    /* what Simple keeps in its menus: the sections, the reading levels, the part of the day and the speed */
    const extra = simple ? [...document.querySelectorAll(".gx-secmenu button, .gx-lvmenu, .gx-viewpop .op-ctl")].map(n => { const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT), t = []; while (w.nextNode()) t.push(w.currentNode.data); return t.join(" "); }).join(" ") : "";
    for (const n of document.querySelectorAll(".gx-btn, .gx-hb, .gx-chip, .gx-rm, .gx-menu, .gx-coach, .gx-panel, .gx-lvbtn, .gx-otp, .gx-more-btn, .gx-related > h2, .gx-sall, .gx-sg")) n.remove();
    return [...new Set(((document.querySelector("header.op-top").innerText + " " + document.querySelector("main").innerText + " " + extra).match(/[A-Za-zÀ-ž₂’'-]+/g) || []))].sort();
  }, simple);
  const OPEN = Object.fromEntries(["physiology", "coronary", "conduction"].map(s => [`gx-more:heart:${s}`, true]).concat([["gx-intro-open", true], ["gx-lens-open", true]]));
  const full = await fresh(D, { seen: true, view: "full" }, "organs/heart.html?level=hs&hour=12");
  ok(await visible(full.page, ".gx-tosimple") && await visible(full.page, ".op-nav"), "Full is the page as it was, with a Simple view button");
  const nFull = await full.page.evaluate(() => [...document.querySelectorAll("button, a, input, [role=button], [role=radio]")].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.height && r.bottom > 0 && r.top < innerHeight; }).length);
  const fullWords = await words(full.page, false);
  await full.ctx.close();
  const s2 = await fresh(D, { seen: true, view: "simple", open: OPEN }, "organs/heart.html?level=hs&hour=12");
  const simpleWords = await words(s2.page, true);
  await s2.ctx.close();
  const missing = fullWords.filter(w => !simpleWords.includes(w));
  ok(!missing.length, `Simple with every disclosure open has every word Full has${missing.length ? ": missing " + missing.slice(0, 12).join(", ") : ""}`);
  const s3 = await fresh(D, { seen: true, view: "simple" }, "organs/heart.html?level=hs&hour=12");
  const nSimple = await s3.page.evaluate(() => [...document.querySelectorAll("button, a, input, [role=button], [role=radio]")].filter(e => { const r = e.getBoundingClientRect(); if (!r.width || !r.height || r.bottom <= 0 || r.top >= innerHeight) return false; return getComputedStyle(e).visibility !== "hidden"; }).length);
  ok(nSimple < nFull, `Simple shows fewer controls on the first screen (${nSimple} against ${nFull} in Full)`);
  await s3.ctx.close();

  /* phones: with a scenario on and the page scrolled down, the chrome stays small */
  const ph = await fresh(P, { seen: true, view: "simple" }, "organs/heart.html?level=hs&scenario=inferiorMI", true);
  await ph.page.evaluate(() => scrollTo(0, 1500)); await wait(200); await ph.page.evaluate(() => scrollTo(0, 2600)); await wait(700);
  const chrome = await ph.page.evaluate(() => Math.max(0, ...[...document.querySelectorAll(".op-top, .op-alter, .op-case")].map(n => n.getBoundingClientRect()).filter(r => r.bottom > 0 && r.top < 300).map(r => Math.round(r.bottom))));
  ok(chrome <= 120, `on a phone, scrolled down with a scenario on, the chrome takes ${chrome} px (at most 120)`);
  const fits = await ph.page.evaluate(() => { scrollTo(0, 0); return [...document.querySelectorAll(".op-bar > *, .op-ctrls > *")].filter(n => n.getBoundingClientRect().width).every(n => n.getBoundingClientRect().right <= innerWidth + 0.5); });
  ok(fits, "on a phone the header row fits the screen");
  ok(!ph.errors.length, `no page errors on the phone${ph.errors.length ? ": " + ph.errors.slice(0, 3).join(" | ") : ""}`);
  await ph.ctx.close();

  /* every other organ and explore page: the same calm page, checked a few at a time */
  const OTHERS = Object.keys(FILE).filter(id => id !== "heart").sort();
  console.log(`calm page on the other ${OTHERS.length} organ and explore pages`);
  const one = async id => {
    const lines = [], k = (c, m) => { if (c) lines.push(`  ✓ ${id}: ${m}`); else { failed++; lines.push(`  ✗ ${id}: ${m}`); } };
    const H = await hintsOf(id), errs = [];
    const a = await fresh(D, { seen: true, view: "simple" }, `${FILE[id]}?level=hs`);
    const r = await a.page.evaluate(h => {
      const secs = [...document.querySelectorAll("[data-section]")], start = h.start || secs[0].id;
      const see = document.querySelector("[data-see]"), rel = document.querySelector(".gx-related"), last = secs[secs.length - 1];
      return {
        top: document.querySelector(".op-top").offsetHeight,
        nav: !!document.querySelector(".gx-secbtn") && getComputedStyle(document.querySelector(".op-nav") || document.body).display === "none",
        cards: document.querySelectorAll(".gx-otp .gx-card").length === secs.length && document.querySelector(".gx-card.start")?.getAttribute("href") === "#" + start,
        related: !see || see.hidden || !!(rel && !rel.hidden && rel.contains(see) && last.compareDocumentPosition(rel) & Node.DOCUMENT_POSITION_FOLLOWING),
        total: document.querySelectorAll(".alt-scen-list > [data-alt-scen]").length,
        open: [...document.querySelectorAll(".gx-more-body")].map(b => b.id.replace(/^gx-more-/, ""))
      };
    }, H);
    k(r.top <= 64, `the header is one row (${r.top} px)`);
    k(r.nav, "the section row folds into a Sections menu");
    k(r.cards, `On this page has a card per section, Start here on ${H.start || "the first"}`);
    k(r.related, "the related-page chips are in Related pages, after the last section");
    await a.page.click("[data-alt-scen-toggle]"); await wait(300);
    /* in the order they show (organ.js orders them with CSS) */
    const shown = () => a.page.evaluate(() => [...document.querySelectorAll(".alt-scen-list > [data-alt-scen]")].map(b => [b, b.getBoundingClientRect()]).filter(([, r]) => r.width)
      .sort(([, p], [, q]) => Math.abs(p.top - q.top) > 4 ? p.top - q.top : p.left - q.left).map(([b]) => b.dataset.altScen));
    const s0 = await shown();
    k(s0.join() === (H.starter || s0.slice(0, 3)).join() && s0.length === Math.min(3, r.total), `Scenarios shows its starters first (${s0.join(", ")})`);
    if (r.total > 3){
      await a.page.click(".gx-sall"); await wait(300);
      const heads = await a.page.evaluate(() => [...document.querySelectorAll(".gx-sg")].filter(n => n.getBoundingClientRect().width).map(n => n.textContent));
      k((await shown()).length === r.total && heads.join() === Object.keys(H.groups || {}).join(), `Show all lists all ${r.total} under their groups (${heads.join(", ")})`);
    }
    errs.push(...a.errors); await a.ctx.close();
    /* nothing removed */
    const OPEN = Object.fromEntries(r.open.map(x => [`gx-more:${id}:${x}`, true]).concat([["gx-intro-open", true], ["gx-lens-open", true]]));
    const full = await fresh(D, { seen: true, view: "full" }, `${FILE[id]}?level=hs&hour=12`, false, true);
    const fw = await words(full.page, false); errs.push(...full.errors); await full.ctx.close();
    const sw2 = await fresh(D, { seen: true, view: "simple", open: OPEN }, `${FILE[id]}?level=hs&hour=12`, false, true);
    const sw = await words(sw2.page, true); errs.push(...sw2.errors); await sw2.ctx.close();
    const miss = fw.filter(w => !sw.includes(w));
    k(!miss.length, `Simple with every disclosure open has every word Full has${miss.length ? ": missing " + miss.slice(0, 12).join(", ") : ""}`);
    /* a phone, with a scenario on, scrolled down */
    const sc = (H.starter || [])[0] || "";
    const ph = await fresh(P, { seen: true, view: "simple" }, `${FILE[id]}?level=hs${sc ? "&scenario=" + sc : ""}`, true);
    await ph.page.evaluate(() => scrollTo(0, 1500)); await wait(200); await ph.page.evaluate(() => scrollTo(0, 2600)); await wait(700);
    const chrome = await ph.page.evaluate(() => Math.max(0, ...[...document.querySelectorAll(".op-top, .op-alter, .op-case")].map(n => n.getBoundingClientRect()).filter(r => r.bottom > 0 && r.top < 300).map(r => Math.round(r.bottom))));
    k(chrome <= 120, `on a phone, scrolled down with a scenario on, the chrome takes ${chrome} px (at most 120)`);
    k(await ph.page.evaluate(() => { scrollTo(0, 0); return [...document.querySelectorAll(".op-bar > *, .op-ctrls > *")].filter(n => n.getBoundingClientRect().width).every(n => n.getBoundingClientRect().right <= innerWidth + 0.5); }), "on a phone the header row fits the screen");
    errs.push(...ph.errors); await ph.ctx.close();
    k(!errs.length, `no page errors${errs.length ? ": " + errs.slice(0, 3).join(" | ") : ""}`);
    console.log(lines.join("\n"));
  };
  const queue = [...OTHERS];
  await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length){ const id = queue.shift(); try { await one(id); } catch(e){ failed++; console.log(`  ✗ ${id}: ${e.message.split("\n")[0]}`); } } }));
}

await browser.close(); server.close();
console.log(failed ? `\n${failed} failed` : "\nall passed");
process.exit(failed ? 1 : 0);
