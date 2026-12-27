#!/usr/bin/env node
/* Headless check that every 3D view turns the same way under a finger (Playwright + Chromium), see touch-view.mjs:
     node tests/touch-view-check.mjs [heart ears rides/heart/current …]
   It opens every organ page with 3D figures, in 3D, and every ride at a phone's size. */
import { createServer } from "node:http";
import { readFile, readdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { touchViews } from "./touch-view.mjs";

const { chromium } = createRequire(import.meta.url)("playwright");
const root = join(dirname(fileURLToPath(import.meta.url)), ".."), TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
  try { const body = await readFile(join(root, path)); res.writeHead(200, { "content-type": (TYPES[extname(path)] || "application/octet-stream") + "; charset=utf-8" }); res.end(body); }
  catch(e){ res.writeHead(404); res.end(); }
}).listen(0, "127.0.0.1");
await new Promise(r => server.once("listening", r));
const base = `http://127.0.0.1:${server.address().port}/`, want = process.argv.slice(2), pages = [];
for (const f of (await readdir(join(root, "organs"))).filter(f => f.endsWith(".html")))
  if ((await readFile(join(root, "organs", f), "utf8")).includes("const R3D = ")) pages.push("organs/" + f);
for (const d of await readdir(join(root, "rides"), { withFileTypes: true })) if (d.isDirectory())
  for (const f of await readdir(join(root, "rides", d.name))) if (f.endsWith(".html")) pages.push(`rides/${d.name}/${f}`);
const queue = pages.filter(p => !want.length || want.some(w => p.includes(w)));
const browser = await chromium.launch(); let failed = 0;
const in3d = page => page.evaluate(async () => {
  if (!window.Exporter && typeof Exporter === "undefined") return;
  const s = Exporter.settings(); for (const v of Object.values(s.state.views)){ v.dim = "3d"; v.spin = false; } await Exporter.applySettings(s);
});
async function worker(){
  for (let p; (p = queue.shift());){
    const faults = [];
    let n = 0; try { n = await touchViews(browser, base + p, { prepare: p.startsWith("organs/") ? in3d : undefined, bad: m => faults.push(m) }); } catch(e){ faults.push(e.message.slice(0, 300)); }
    if (!n) faults.push("no 3D view found");
    console.log(`${faults.length ? "✗" : "✓"} ${p}: ${n} 3D view(s)${faults.map(f => "\n    " + f).join("")}`); failed += faults.length;
  }
}
await Promise.all([worker(), worker(), worker()]);
await browser.close(); server.close();
console.log(failed ? `\n${failed} problem(s)` : "\nEvery 3D view turns alike under a finger.");
process.exit(failed ? 1 : 0);
