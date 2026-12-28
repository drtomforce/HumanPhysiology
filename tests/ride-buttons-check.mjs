#!/usr/bin/env node
/* Headless check of the buttons for the 3D rides that bring their own title and words (Playwright + Chromium):
     node tests/ride-buttons-check.mjs [heart|gut|kidneys|liver|muscles|spleen|pancreas]
   Each button opens its ride in a dialog, with the ride's own title and first card, and nothing of it is loaded before. The ride plays while the
   page rests, Close and Escape bring the page back as it was, with the focus on the button. A ride's link to its sister ride keeps the frame
   and shows the sister's own title. Changes on the page are pointed out. It fits a phone. Every page opens them with the same code.
   Screenshots go to the folder in SHOTS, if set. */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { fullView } from "./full-view.mjs";

const { chromium } = createRequire(import.meta.url)("playwright");
process.env.LANG = "en_GB.UTF-8";
const root = join(dirname(fileURLToPath(import.meta.url)), ".."), TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  try { const body = await readFile(join(root, path || "index.html")); res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }); res.end(body); }
  catch(e){ res.writeHead(404); res.end("not found"); }
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`, DIR = process.env.SHOTS;
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
/* page: { change: a setting that changes the page, rides: { host: [[ride, title, a link inside to click, the sister's page and title]] } } */
const ORGANS = {
  heart: { change: "rhythm=avb1", rides: { ridePlaque: [["heart/plaque.html", /Coronary plaque/]], rideAdrenaline: [["heart/adrenaline.html", /Adrenaline and the heartbeat/, "#interval a", "heart/adrenaline.html#rest", /Adrenaline and the heartbeat/]] } },
  gut: { change: "scenario=gastroparesis", rides: { rideMore: [["gut/lipids.html", /Lipids/], ["gut/amino.html", /Amino acids/]] } },
  kidneys: { change: "scenario=cdi", rides: { rideDrug: [["kidneys/drug.html", /An oral drug/, "#compareDrug", "kidneys/drug.html#digoxin", /An oral drug/]],
    rideGlucose: [["kidneys/glucose.html", /Glucose · Back to blood/, ".ride-hearts a:not([aria-current])", "kidneys/glucose-high.html", /Glucose · Into urine/]],
    rideSalt: [["kidneys/sodium.html", /Sodium · Back to blood/, ".ride-hearts a:not([aria-current])", "kidneys/sodium-loop.html", /Sodium · Loop diuretic/], ["kidneys/urea-little.html", /Urea · The recycling loop/, ".ride-hearts a:not([aria-current])", "kidneys/urea.html", /Urea · From liver to urine/]] } },
  liver: { rides: { rideOpen: [["liver/cholesterol.html", /Cholesterol and the artery wall/]] } },
  muscles: { rides: { rideOpen: [["muscles/calcium.html", /Calcium in a twitch/]] } },
  spleen: { rides: { rideOpen: [["spleen/ageing.html", /An ageing red cell/]] } },
  pancreas: { rides: { rideOpen: [["gut/insulin.html", /Insulin after breakfast/]] } }
};
const only = process.argv[2]; if (only && !ORGANS[only]){ console.error(`Unknown page ${only}`); process.exit(1); }
const b = fullView(await chromium.launch());
const soon = (on, f, a) => on.waitForFunction(f, a, { timeout: 15000 }).then(() => true, () => false);

async function organ(id, o, phone){
  const pg = await b.newPage(phone ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, colorScheme: "dark" } : { viewport: { width: 1280, height: 900 } }), errs = [], asked = [], tag = `${id}${phone ? ", phone" : ""}`;
  pg.on("pageerror", e => errs.push(e.message)); pg.on("console", m => { if (m.type() === "error" && !/ERR_|Failed to load/.test(m.text())) errs.push(m.text()); });
  pg.on("request", r => { if (r.url().includes("/rides/")) asked.push(r.url()); });
  await pg.goto(`${base}organs/${id}.html${phone && o.change ? "?" + o.change : ""}`); await pg.waitForTimeout(300);
  ok(!asked.length, `${tag}: nothing of a ride is loaded with the page`);
  for (const [host, list] of Object.entries(o.rides)){
    await pg.locator("#" + host).scrollIntoViewIfNeeded(); if (DIR) await pg.screenshot({ path: join(DIR, `${id}-${host}${phone ? "-phone" : ""}.png`) });
    for (const [i, [path, title, link, sister, other]] of list.entries()){
      const button = pg.locator(`#${host} [data-ride="${i}"]`), was = await pg.evaluate(() => !!OrganPage.state().paused); await button.click(); await pg.waitForSelector(".ride-dlg iframe.on");
      const f = pg.frames().find(f => f.parentFrame() === pg.mainFrame() && f.url().includes("/rides/")), about = f.locator(".ride-about");
      ok(f.url().includes(`/rides/${path}`) && title.test(await about.textContent()) && await about.isVisible(), `${tag}: ${path} opens with its own introduction`);
      ok(/does not show your changes/.test(await about.textContent()) === !!(phone && o.change), `${tag}: ${path} points out changes only when there are some`);
      ok(await f.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector("[data-do=play]").getBoundingClientRect().bottom <= innerHeight && document.querySelector(".ride-close").getBoundingClientRect().width >= 44 && innerWidth === parent.innerWidth), `${tag}: ${path} fills the window`);
      if (phone){ await pg.evaluate(() => 0); await f.locator(".ride-close").click(); ok(await soon(pg, () => !document.querySelector(".ride-dlg")), `${tag}: ${path} closes`); continue; }
      await f.click("[data-do=play]"); ok(await soon(f, () => __ride.t > trip.start) && await pg.evaluate(() => OrganPage.state().paused), `${tag}: ${path} plays while the page rests`); await f.click("[data-do=play]");
      if (DIR) await pg.screenshot({ path: join(DIR, `${path.replace(/\W/g, "-")}.png`) });
      if (link){
        await f.evaluate(link => document.querySelector(link).click(), link); const there = await soon(f, url => location.href.includes(url) && !!window.__ride && !!document.querySelector(".ride-about"), sister);
        ok(there && other.test(await f.locator(".ride-about").textContent()) && await f.evaluate(() => document.documentElement.classList.contains("ride-hosted")), `${tag}: ${path} leads to ${sister} in the same frame`);
      }
      if (i){ await f.locator("#inside").focus(); await pg.keyboard.press("Escape"); } else await f.locator(".ride-close").click();
      ok(await soon(pg, w => !document.querySelector(".ride-dlg") && !!OrganPage.state().paused === w, was) && await button.evaluate(e => e === document.activeElement), `${tag}: ${path} closes, and the page goes on with the focus on the button`);
    }
  }
  ok(!errs.length, `${tag}: no errors ${errs.slice(0, 2).join(" | ")}`); await pg.close();
}
async function copies(){
  const code = await Promise.all(Object.keys(ORGANS).map(async id => { const s = await readFile(join(root, `organs/${id}.html`), "utf8"); return s.slice(s.indexOf("/* ----- RIDE BUTTONS JS"), s.indexOf("/* ----- end of RIDE BUTTONS JS")); }));
  ok(code[0].length > 1000 && code.every(c => c === code[0]), "every page opens them with the same code");
}
const jobs = [copies]; for (const id in ORGANS) if (!only || only === id) jobs.push(() => organ(id, ORGANS[id]), () => organ(id, ORGANS[id], true));
await Promise.all([0, 1, 2].map(async () => { for (let j; j = jobs.shift();) await j().catch(e => ok(false, String(e.stack || e).slice(0, 500))); }));
await b.close(); server.close(); console.log(fails ? `${fails} failed` : "all passed"); process.exit(fails ? 1 : 0);
