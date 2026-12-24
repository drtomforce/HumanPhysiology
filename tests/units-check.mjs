#!/usr/bin/env node
/* Headless check of the US units option (window.Units, the UNITS JS block in organs/_template.html):
     node tests/units-check.mjs                  every page
     node tests/units-check.mjs heart homeostasis    only pages whose file name contains one of these
     node tests/units-check.mjs --report         also list each value left in SI because its kind isn't known
   On each page opened with ?units=us it checks that:
     - the page loads with no errors and Units converts known values (5.5 mmol/L glucose → 99 mg/dL,
       37 °C → 98.6 °F, 88 µmol/L creatinine → 1.00 mg/dL);
     - no °C is left in the page's text (a temperature converts whatever the context);
     - switching to SI in place brings back as many mg/dL, °F and mmHg as the page has in SI, and switching
       back to US gives the same text;
     - after a scenario redraws the readouts, no converted number keeps its SI unit (377 mmol/L for 377 mg/dL);
     - on the body, the glucose and core temperature readouts read in mg/dL and °F.
   Pages in DONE must also have no unresolved values; the others only report how many they have (the work list
   in IMPROVEMENTS.md rule 12). Canvas text isn't in the DOM, so it is only covered where a page draws it
   through Units.text or Units.fmt. It serves the repository on a local port itself. Needs the playwright package. */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
process.env.LANG = "en_GB.UTF-8";   /* the browser in the site's own setting: an en-US one would show US units (UNITS JS) */
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json" };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  try { const body = await readFile(join(root, path || "index.html")); res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }); res.end(body); }
  catch(e){ res.writeHead(404); res.end("not found"); }
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`;

/* pages whose every value in SI units resolves to a kind (add a page when it passes) */
const DONE = [];

const args = process.argv.slice(2), report = args.includes("--report"), only = args.filter(a => !a.startsWith("-"));
const pages = ["index.html",
  ...readdirSync(join(root, "organs")).filter(f => f.endsWith(".html") && !f.startsWith("_")).map(f => "organs/" + f),
  ...readdirSync(join(root, "explore")).filter(f => f.endsWith(".html") && f !== "questions.html").map(f => "explore/" + f)]
  .filter(p => !only.length || only.some(o => p.includes(o)));

/* the page's text, as the reader gets it: text nodes and the converted attributes, outside the SI-only parts */
const snapshot = () => {
  const SKIP = "script,style,textarea,code,pre,noscript,[data-units-si]", out = [];
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
    { acceptNode: n => n.nodeType === 1 && n.matches(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  for (let n = tw.nextNode(); n; n = tw.nextNode()){
    if (n.nodeType === 3) out.push(n.data);
    else for (const a of ["aria-label", "aria-valuetext", "title"]) if (n.hasAttribute(a)) out.push(n.getAttribute(a));
  }
  return out.join("\n");
};
const count = (s, re) => (s.match(re) || []).length;
const US_RE = /mg\/dL|°F|mmHg/g, LEFT_RE = /\d\s?°C(?![\w/])/g;

let failed = 0, total = 0;
const browser = await chromium.launch();
for (const p of pages){
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(() => { try { localStorage.setItem("hp.guide", JSON.stringify({ seen: true, view: "full" })); } catch(e){} });
  const page = await ctx.newPage(), errors = [];
  page.on("pageerror", e => errors.push(e.message));
  const bad = [];
  /* SI first, for the count of US-style units the page has of its own (mmHg, mostly) */
  await page.goto(`${base}${p}?units=si&level=phd&hour=10`, { waitUntil: "load" });
  await page.waitForTimeout(600);
  await page.evaluate(() => window.Units && window.Units.set("si"));
  const si = await page.evaluate(snapshot);
  await page.goto(`${base}${p}?units=us&level=phd&hour=10`, { waitUntil: "load" });
  await page.waitForTimeout(800);
  const r = await page.evaluate(() => {
    const U = window.Units;
    if (!U) return { none: true };
    return { system: U.system, known: [U.text("glucose 5.5 mmol/L"), U.text("core temperature 37 °C"), U.text("creatinine 88 µmol/L")],
      glu: document.getElementById("vGlu") && document.getElementById("vGlu").parentElement.textContent,
      temp: document.getElementById("vTemp") && document.getElementById("vTemp").parentElement.textContent };
  });
  if (r.none){ bad.push("no window.Units"); }
  else {
    const want = ["glucose 99 mg/dL", "core temperature 98.6 °F", "creatinine 1.00 mg/dL"];
    r.known.forEach((k, i) => { if (k !== want[i]) bad.push(`Units.text gave "${k}", not "${want[i]}"`); });
    if (r.system !== "us") bad.push(`?units=us gave ${r.system}`);
    if (r.glu != null && !/^\d{2,3}mg\/dL$/.test(r.glu)) bad.push(`glucose readout "${r.glu}"`);
    if (r.temp != null && !/^\d{2,3}(\.\d)?°F$/.test(r.temp)) bad.push(`temperature readout "${r.temp}"`);
    const us = await page.evaluate(snapshot);
    const left = us.match(LEFT_RE);
    if (left) bad.push(`${left.length} °C left, e.g. …${us.slice(Math.max(0, us.search(LEFT_RE) - 60), us.search(LEFT_RE) + 8).replace(/\s+/g, " ")}`);
    /* in place: to SI and back */
    const back = await page.evaluate(() => { window.Units.set("si"); return null; }).then(() => page.evaluate(snapshot));
    if (count(back, US_RE) !== count(si, US_RE)) bad.push(`switched to SI: ${count(back, US_RE)} mg/dL, °F or mmHg, not ${count(si, US_RE)}`);
    if (count(back, LEFT_RE) !== count(si, LEFT_RE)) bad.push(`switched to SI: ${count(back, LEFT_RE)} °C, not ${count(si, LEFT_RE)}`);
    const again = await page.evaluate(() => { window.Units.set("us"); return null; }).then(() => page.evaluate(snapshot));
    if (count(again, US_RE) !== count(us, US_RE)) bad.push(`switched back to US: ${count(again, US_RE)} US units, not ${count(us, US_RE)}`);
    const un = await page.evaluate(() => [...window.Units.unresolved]);
    /* each scenario group's first scenario, so readouts all down the page are drawn again */
    const mixed = await page.evaluate(async () => {
      const O = window.OrganPage, list = (O && O.get("alter.scenarios")) || [], seen = new Set(), out = new Set();
      for (const s of list.filter(s => !seen.has(s.group) && seen.add(s.group))){
        const b = document.querySelector(`[data-alt-scen="${s.id}"]`); if (!b) continue;
        b.click(); await new Promise(r => setTimeout(r, 250));
        for (const n of document.querySelectorAll("[data-units-num]")){
          const K = window.Units.KINDS[n.dataset.unitsNum], u = n.querySelector("small, .u");
          if (K && !K.keep && !K.same && u && u.textContent.trim() === K.si) out.add(`${s.id}: ${n.textContent.trim()}`);
        }
      }
      return [...out];
    });
    if (mixed.length) bad.push(`${mixed.length} converted numbers with an SI unit after a scenario, e.g. ${mixed.slice(0, 3).join("; ")}`);
    total += un.length;
    if (DONE.includes(p) && un.length) bad.push(`${un.length} values of unknown kind`);
    if (report && un.length) console.log(un.map(u => "      " + u.replace(/\s+/g, " ")).join("\n"));
    console.log(`  ${bad.length || errors.length ? "✗" : "✓"} ${p}${un.length ? ` (${un.length} left in SI, kind unknown)` : ""}`);
  }
  if (errors.length) bad.push(errors.join("; "));
  if (bad.length){ failed++; bad.forEach(b => console.log(`      ${b}`)); }
  await ctx.close();
}
await browser.close(); server.close();
console.log(`\n${total} values left in SI because their kind isn't known${report ? "" : " (--report lists them)"}.`);
console.log(failed ? `${failed} pages failed.` : "US units work on every page.");
process.exit(failed ? 1 : 0);
