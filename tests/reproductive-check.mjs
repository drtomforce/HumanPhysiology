#!/usr/bin/env node
/* Headless check of the reproductive organs page (Playwright + Chromium):
     node tests/reproductive-check.mjs
   In light and dark mode it checks that:
     - the Female / Male switch swaps the organ view, the magnified view, the readouts and
       the chart, is remembered in the page's address (?sex=) and is a view, not a change
       (there is no changes bar on this page until slice 2 of IMPROVEMENTS.md item 15);
     - every part drawn in either view opens the inspector, and every part in the content
       is drawn in one of the two views;
     - the numbers follow the body view's own tables: the female axis is held at day 8 of
       the cycle (LH 5 IU/L, FSH 5, oestradiol 250 pmol/L, progesterone 1 nmol/L, lining
       6 mm, dominant follicle 11 mm), the LH pulse interval is 90 min awake and slows in
       sleep, and the male's testosterone follows the body's rhythm (~20 nmol/L at its
       07:30 peak, about a fifth lower late in the evening) with LH pulses every 120 min;
     - the reading levels and the parts of the day switch without errors;
   and that the page raises no console errors. It serves the repository on a local port
   itself. Needs the playwright package. */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  try { const body = await readFile(join(root, path || "index.html")); res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }); res.end(body); }
  catch(e){ res.writeHead(404); res.end("not found"); }
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`;
const b = await chromium.launch();
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const near = (a, x, tol) => Math.abs(a - x) <= tol;

for (const scheme of ["light", "dark"]){
  const pg = await b.newPage({ viewport: { width: 1280, height: 900 }, colorScheme: scheme });
  const errs = []; pg.on("pageerror", e => errs.push(e.message)); pg.on("console", m => { if (m.type() === "error" && !/fonts\.g|ERR_|net::/.test(m.text())) errs.push(m.text()); });
  await pg.goto(`${base}organs/reproductive.html?sex=f&hour=10.5`);
  await pg.waitForTimeout(1000);
  const ro = async k => (await pg.evaluate(k => { const n = document.querySelector(`[data-ro="${k}"]`); return n ? n.childNodes[0].textContent : ""; }, k)).replace(/,/g, "");
  const stat = async k => (await pg.evaluate(k => { const n = document.querySelector(`[data-stat="${k}"] .v`); return n ? n.childNodes[0].textContent : ""; }, k)).replace(/,/g, "");
  const drawn = async () => pg.evaluate(() => [...new Set([...document.querySelectorAll("#reproFig [data-part]")].map(n => n.dataset.part))]);
  const setSex = async s => { await pg.click(`#sexChoice [data-v="${s}"]`); await pg.waitForTimeout(400); };
  const setHour = async h => { await pg.evaluate(h => OrganPage.set({ hour: h }), h); await pg.waitForTimeout(700); };

  /* the female view: the body's cycle table, day 8 */
  const fParts = await drawn();
  ok(fParts.includes("uterus") && fParts.includes("ovary") && fParts.includes("dominant") && fParts.includes("tube"),
    `${scheme}: the female view draws the womb, the tubes, the ovary and its dominant follicle`);
  ok(!fParts.includes("testis"), `${scheme}: the female view draws no male organ`);
  ok(near(+await stat("lh"), 5, .1) && near(+await stat("fsh"), 5, .1) && near(+await stat("e2"), 250, 1),
    `${scheme}: day 8 gives LH 5, FSH 5 IU/L and oestradiol 250 pmol/L`);
  ok(near(+await ro("prog"), 1, .1) && near(+await ro("lining"), 6, .1) && near(+await ro("foll"), 11, .1),
    `${scheme}: day 8 gives progesterone 1 nmol/L, a 6 mm lining and an 11 mm follicle`);
  ok(+await ro("pulse") === 90, `${scheme}: LH pulses every 90 min awake (${await ro("pulse")})`);
  await setHour(3);
  ok(+await ro("pulse") > 110, `${scheme}: the pulses slow in sleep (${await ro("pulse")} min)`);
  await setHour(10.5);

  /* the male view */
  await setSex("m");
  const mParts = await drawn();
  ok(mParts.includes("testis") && mParts.includes("epididymis") && mParts.includes("prostate") && mParts.includes("sertoli") && mParts.includes("leydig"),
    `${scheme}: the male view draws the testis, the ducts, the glands and the tubule's cells`);
  ok(!mParts.includes("uterus"), `${scheme}: the male view draws no female organ`);
  ok((await pg.evaluate(() => location.search)).includes("sex=m"), `${scheme}: the sex is kept in the page's address`);
  ok(!(await pg.$(".op-alter")), `${scheme}: the sex is a view, not a change (no changes bar yet)`);
  ok(+await ro("pulse") === 120, `${scheme}: the male's LH pulses come every 120 min`);
  await setHour(7.5);
  const peak = +await stat("testo");
  await setHour(20.5);
  const eve = +await stat("testo");
  ok(near(peak, 20, .3), `${scheme}: testosterone peaks near 20 nmol/L after waking (${peak})`);
  ok(eve < peak && near(1 - eve / peak, .22, .06), `${scheme}: it is about a fifth lower in the evening (${eve})`);

  /* every drawn part opens the inspector, and every part in the content is drawn somewhere */
  const seen = new Set(), empty = [];
  for (const sex of ["f", "m"]){
    await setSex(sex);
    for (const id of await drawn()){
      seen.add(id);
      const len = await pg.evaluate(id => { OrganPage.select("anatomy", id); const box = document.querySelector("[data-inspector]"); return box ? box.textContent.trim().length : 0; }, id);
      if (len < 120) empty.push(`${sex}:${id}`);
    }
  }
  ok(!empty.length, `${scheme}: every drawn part opens the inspector${empty.length ? " — empty: " + empty.join(", ") : ""}`);
  const all = await pg.evaluate(() => Object.keys(OrganPage.CONTENT.parts));
  const undrawn = all.filter(id => !seen.has(id));
  ok(!undrawn.length, `${scheme}: every part in the content is drawn${undrawn.length ? " — missing: " + undrawn.join(", ") : ""}`);

  /* the reading levels and the parts of the day */
  for (const lvl of ["ms", "hs", "college", "phd"]){ await pg.click(`[data-controls] [data-v="${lvl}"]`); await pg.waitForTimeout(120); }
  for (const ph of ["sleep", "rest", "meal", "exercise"]){ await pg.click(`[data-controls] [data-v="${ph}"]`); await pg.waitForTimeout(120); }
  const now = await pg.evaluate(() => document.querySelector("#anatNow").textContent.trim().length);
  ok(now > 80, `${scheme}: the "right now" text is written at every level and phase`);
  ok(!errs.length, `${scheme}: no console errors${errs.length ? " — " + errs.join(" | ") : ""}`);
  await pg.close();
}
await b.close();
server.close();
console.log(fails ? `\n${fails} problem(s)` : "\nThe reproductive organs page works.");
process.exit(fails ? 1 : 0);
