#!/usr/bin/env node
/* data/vitals.json for AI agents (IMPROVEMENTS.md §8): the body's vitals model through the day, as numbers.

     node tools/build-vitals.mjs           write it
     node tools/build-vitals.mjs --check   exit 1 if it is missing or stale (tests/vitals-check.mjs runs this)

   It opens index.html in headless Chromium (Playwright) and takes the Export menu's own table, "Vitals through the
   day" (bodyData() → Exporter.data()), so the numbers are the model's, not a second copy of it. Every other row
   (each 30 min) is kept. The channel keys, labels, units and decimals come from EXPORT_VITALS, and the reference
   ranges from VITAL_RANGES, both read from index.html's source. Each channel names its fact-check ledger key.
   Run it after changing PHYSIO, Physio, EXPORT_VITALS or VITAL_RANGES. */
import { createServer } from "node:http";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const CHECK = process.argv.includes("--check");
const OUT = "data/vitals.json";
const SITE = "https://drtomforce.github.io/HumanPhysiology/";

/* ---------- what the page's source says ---------- */
const html = readFileSync(join(root, "index.html"), "utf8");
function literal(name){
  const at = html.indexOf(`const ${name} = `);
  if (at < 0){ console.error(`index.html has no const ${name}`); process.exit(2); }
  const open = html.indexOf(html[at + `const ${name} = `.length], at), close = { "[": "]", "{": "}" }[html[open]];
  let depth = 0, i = open;
  for (; i < html.length; i++){ if (html[i] === html[open]) depth++; else if (html[i] === close && !--depth) break; }
  return new Function(`return (${html.slice(open, i + 1)});`)();
}
const EXPORT_VITALS = literal("EXPORT_VITALS"), RANGES = literal("VITAL_RANGES");
const ledger = JSON.parse(readFileSync(join(root, "fact-check/ledger.json"), "utf8")).pages.body || {};
const slug = s => s.toLowerCase().replace(/10\^(\d+)/g, "e$1").replace(/°c/g, "c").replace(/%/g, "pct").replace(/µ/g, "u")
  .replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

/* ---------- the model, run by the page ---------- */
const { chromium } = require("playwright");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json" };
const server = createServer((req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  try { const body = readFileSync(join(root, path || "index.html")); res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }); res.end(body); }
  catch(e){ res.writeHead(404); res.end("not found"); }
}).listen(0);
const browser = await chromium.launch();
let table;
try {
  const page = await (await browser.newContext({ viewport: { width: 1400, height: 860 }, reducedMotion: "reduce" })).newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html?level=hs&hour=12`);
  await page.waitForFunction(() => window.Exporter && window.Exporter.data().length);
  table = await page.evaluate(() => window.Exporter.data().find(t => t.name === "Vitals through the day"));
  if (errors.length){ console.error("The page raised errors:\n  " + errors.join("\n  ")); process.exit(1); }
} finally { await browser.close(); server.close(); }
if (!table){ console.error('The Export menu has no "Vitals through the day" table.'); process.exit(1); }

/* ---------- the file ---------- */
const byHead = Object.fromEntries(EXPORT_VITALS.map(([k, label, unit, decimals]) => [`${label} (${unit})`, { k, label, unit, decimals }]));
const cols = table.columns.slice(2).map(h => {
  const v = byHead[h];
  if (!v){ console.error(`The export's column "${h}" isn't in EXPORT_VITALS.`); process.exit(1); }
  return { ...v, key: slug(`${v.label} ${v.unit}`) };
});
const rows = table.rows.filter((r, i) => i % 2 === 0);
const channels = cols.map((c, j) => {
  const vals = rows.map(r => r[j + 2]);
  const lo = Math.min(...vals), hi = Math.max(...vals);
  const ch = {
    key: c.key, channel: c.k, label: c.label, unit: c.unit,
    day: { min: lo, min_at: rows[vals.indexOf(lo)][0], max: hi, max_at: rows[vals.indexOf(hi)][0] },
    ledger: ledger[`const:PHYSIO.${c.k}`] ? `const:PHYSIO.${c.k}` : "mod:Physio"
  };
  const r = RANGES[c.k];
  if (r) ch.reference = { low: r.low, high: r.high, when: r.when, ...(r.note ? { note: r.note } : {}), ledger: `const:VITAL_RANGES.${c.k}` };
  return ch;
});
const unknown = Object.keys(RANGES).filter(k => !cols.some(c => c.k === k));
if (unknown.length){ console.error(`VITAL_RANGES names channels the export doesn't have: ${unknown.join(", ")}`); process.exit(1); }

const doc = {
  _note: "Generated by tools/build-vitals.mjs from the body view's model (index.html, the Export menu's \"Vitals through the day\"): don't edit by hand.",
  subject: "One healthy adult through a typical 24-hour day: asleep 23:00–06:30, meals at 07:15, 12:15 and 19:00, an evening run 17:00–18:15. The female hormones are for cycle day 8.",
  page: SITE,
  step_minutes: 30,
  citations: "Each channel's \"ledger\" key, and its reference range's, is a row under pages.body in " + SITE + "fact-check/ledger.json, with its check status and sources (" + SITE + "fact-check/sources.json). A channel the model derives (cardiac output, ventilation, venous saturation…) cites the model as a whole, mod:Physio.",
  reference_ranges: "Adult reference ranges to compare against, under the conditions in \"when\"; values outside them in sleep or in the run can be normal. The model's channels marked \"relative 0-1\" have no range.",
  channels,
  rows: rows.map(r => ({ time: r[0], phase: r[1], ...Object.fromEntries(cols.map((c, j) => [c.key, r[j + 2]])) }))
};
const text = JSON.stringify(doc, null, 1) + "\n";
const full = join(root, OUT);
const now = existsSync(full) ? readFileSync(full, "utf8") : null;
if (CHECK){
  if (now !== text){ console.log(`${now == null ? "missing" : "stale"}  ${OUT}: run node tools/build-vitals.mjs`); process.exit(1); }
  console.log(`${OUT} is up to date (${channels.length} channels, ${rows.length} times).`);
} else if (now === text) console.log("Nothing to change.");
else { writeFileSync(full, text); console.log(`wrote  ${OUT} (${channels.length} channels, ${rows.length} times)`); }
