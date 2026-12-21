#!/usr/bin/env node
/* Headless check that the body view's address keeps the view (Playwright + Chromium):
     node tests/url-state-check.mjs
   It checks that:
     - with no query, the address soon carries the level, hour, shown systems and live system;
     - a change of topic, level, hour, systems, sex or cycle day reaches the address within about
       a second, the hash is kept, and reopening the address gives back the same view;
     - a ride in the link starts and stays in the address while it runs;
     - while the clock plays, the address is rewritten at most about once a second;
     - the page raises no errors.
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

let failed = 0;
const ok = (cond, msg) => { if (cond) console.log(`  ✓ ${msg}`); else { failed++; console.log(`  ✗ ${msg}`); } };
const browser = fullView(await chromium.launch());   /* the whole page: Full, welcome seen */
const page = await (await browser.newContext({ viewport: { width: 1400, height: 860 } })).newPage();
const errors = [];
page.on("pageerror", e => errors.push(e.message));
const params = () => Object.fromEntries(new URL(page.url()).searchParams);
const hook = () => page.evaluate(() => { window.store = HumanPhysiology.store; });
const view = () => page.evaluate(() => { const s = store.get();
  return { topic: s.topic, level: s.level, hour: Math.round(s.hour * 100) / 100, sex: s.sex, day: Math.floor(s.cycleDay), live: s.live,
           shown: Object.keys(s.shown).filter(k => s.shown[k]).sort().join(",") }; });

/* a plain visit: the address fills in */
await page.goto(base);
await hook();
await page.waitForTimeout(1500);
let p = params();
ok(["level", "hour", "shown", "live"].every(k => k in p), `a plain visit fills in the address (${new URL(page.url()).search})`);

/* changes reach the address, the hash is kept, and the address reopens the same view */
await page.goto(base + "#t");
await hook();
await page.evaluate(() => store.set({ playing: false, topic: "heart", level: "college", hour: 17.5 }));
await page.evaluate(() => store.set({ shown: { ...store.get().shown, nervous: true, endocrine: true } }));
await page.waitForTimeout(1400);
p = params();
ok(p.topic === "heart" && p.level === "college" && p.hour === "17.5", `topic, level and hour reach the address (${new URL(page.url()).search})`);
ok((p.shown || "").split(",").includes("nervous") && (p.shown || "").split(",").includes("endocrine"), "the shown systems reach the address");
ok(new URL(page.url()).hash === "#t", "the hash is kept");
let before = await view();
await page.goto(page.url());
await hook();
await page.waitForTimeout(500);
let after = await view();
ok(JSON.stringify(before) === JSON.stringify(after), `reopening the address gives the same view (${JSON.stringify(after)})`);

/* the reproductive system: sex and cycle day */
await page.evaluate(() => store.set({ topic: null, playing: false, live: "reproductive", shown: { ...store.get().shown, reproductive: true }, sex: "f", cycleDay: 20 }));
await page.waitForTimeout(1400);
p = params();
ok(p.live === "reproductive" && p.sex === "f" && p.day === "20", `the live system, sex and cycle day reach the address (${new URL(page.url()).search})`);
before = await view();
await page.goto(page.url());
await hook();
await page.waitForTimeout(500);
after = await view();
ok(before.live === after.live && before.sex === after.sex && before.day === after.day, "reopening it gives the same system, sex and day");

/* a ride in the link */
await page.goto(base + "?ride=breath:oxygenIn");
await hook();
await page.waitForTimeout(2200);
ok(await page.evaluate(() => store.get().breath === "oxygenIn"), "a ride in the link starts");
ok(params().ride === "breath:oxygenIn", `the ride stays in the address while it runs (${new URL(page.url()).search})`);

/* a playing clock rewrites the address at most about once a second */
await page.goto(base);
await hook();
await page.waitForTimeout(1200);
await page.evaluate(() => { window.__rs = 0; const r = history.replaceState.bind(history); history.replaceState = (...a) => { window.__rs++; return r(...a); }; store.set({ playing: true }); });
await page.waitForTimeout(4000);
const writes = await page.evaluate(() => window.__rs);
ok(writes >= 2 && writes <= 5, `while the clock plays the address is rewritten ${writes} times in 4 s`);

ok(!errors.length, `no page errors${errors.length ? ": " + errors.join("; ") : ""}`);
await browser.close();
server.close();
console.log(failed ? `\n${failed} check(s) failed` : "\nall checks passed");
process.exit(failed ? 1 : 0);
