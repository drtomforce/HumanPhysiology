/* Every page shows the version number from static/version.css exactly once, inside the page's width,
   at desktop and phone sizes: "dev" from the plain file, vYYYY.MM.DD.HHMM once Jekyll has filled it in.
     node tests/version-check.mjs
   It serves the repository on a local port itself and fills in the version the way GitHub Pages does. */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { readdirSync } from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png" };
const BUILT = "v2026.12.23.0840";
let built = true;
const server = createServer(async (req, res) => {
  try {
    const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
    let body = await readFile(join(root, path));
    if (built && path === "/static/version.css")
      body = body.toString().replace("---\n---\n", "").replace(/\{\{ site\.time [^}]*\}\}/, BUILT.slice(1)).replace(/\{\{[^}]*\}\}/, "abc123");
    res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }); res.end(body);
  } catch { res.writeHead(404); res.end(); }
}).listen(0);
await new Promise(r => server.once("listening", r));
const base = `http://localhost:${server.address().port}/`;

const pages = readdirSync(root, { recursive: true }).map(f => f.replaceAll("\\", "/"))
  .filter(f => f.endsWith(".html") && !/(^|\/)(node_modules|\.git)\//.test(f) && !f.startsWith("google")).sort();
let fails = 0;
const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };

const browser = await chromium.launch();
async function look(file, width, want){
  const page = await browser.newPage({ viewport: { width, height: 800 } });
  await page.route(u => u.hostname !== "localhost", r => r.abort());
  try {
    await page.goto(base + file, { waitUntil: "load" });
    const r = await page.evaluate(() => {
      const hosts = [...document.querySelectorAll("footer, .ai-note, body")].filter(e => getComputedStyle(e, "::after").content !== "none");
      const e = hosts[0], box = e?.getBoundingClientRect();
      return { n: hosts.length, text: e && getComputedStyle(e, "::after").content.replaceAll('"', ""),
        inside: !!box && box.width > 0 && box.height > 0 && box.left >= 0 && box.right <= innerWidth + 1 && e.scrollWidth <= e.clientWidth + 1 };
    });
    ok(r.n === 1 && r.text === want && r.inside, `${file} at ${width} px: ${JSON.stringify(r)}`);
  } catch (err) { ok(false, `${file} at ${width} px: ${err.message}`); }
  await page.close();
}
const jobs = pages.flatMap(f => [1280, 390].map(w => [f, w, BUILT]));
await Promise.all(Array.from({ length: 3 }, async () => { for (let j; (j = jobs.shift());) await look(...j); }));
built = false;
for (const f of ["index.html", "organs/heart.html", "lab/index.html"]) await look(f, 1280, "dev");

await browser.close(); server.close();
console.log(fails ? `\n${fails} check(s) failed` : "\nall checks passed");
process.exit(fails ? 1 : 0);
