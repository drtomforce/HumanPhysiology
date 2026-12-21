#!/usr/bin/env node
/* Headless check of "changes across pages" (Playwright + Chromium):
     node tests/carry-check.mjs            every scenario that carries to another page (organ pages
                                           and the explore pages built on the engine)
     node tests/carry-check.mjs liver      only scenarios on pages whose name contains "liver"
   A scenario's content may list carry:[{page, scenario | params, …levels}]. For each one it checks:
     - the target page exists, and a named target scenario exists there;
     - with the scenario on, the strip under the changes bar links to every target;
     - following a link raises no page errors, sets at least one change on the target page
       (its named scenario is the active one, or every carried parameter is in its address bar),
       and shows where the condition came from, with a link back to the source scenario;
     - closing that strip drops from= and ftitle= from the address bar and keeps the changes.
   It serves the repository on a local port itself. Needs the playwright package. */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { fullView } from "./full-view.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
process.env.LANG = "en_GB.UTF-8";   /* the browser in the site's own setting: an en-US one would show US units (UNITS JS) */
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const only = process.argv[2] || "";
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };

const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  try { const body = await readFile(join(root, path || "index.html")); res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }); res.end(body); }
  catch(e){ res.writeHead(404); res.end("not found"); }
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`;

const EXPLORE = ["shock", "homeostasis", "altitude", "fasting", "exercise", "pharmacology", "lifespan", "hypertension", "obesity"];   // engine pages in explore/, as in the engine's pageFile()
const dir = id => EXPLORE.includes(id) ? "explore" : "organs";
const rel = (from, to) => (dir(from) === dir(to) ? "" : `../${dir(to)}/`) + encodeURIComponent(to) + ".html";
const content = id => {
  const h = readFileSync(join(root, dir(id), id + ".html"), "utf8");
  const m = h.match(/<script type="application\/json" id="organ-content">([\s\S]*?)<\/script>/);
  return JSON.parse(m[1]);
};
const pages = [...readdirSync(join(root, "organs")).filter(f => f.endsWith(".html") && f !== "_template.html").map(f => f.slice(0, -5)), ...EXPLORE];
const carries = [];
for (const id of pages){
  if (!id.includes(only)) continue;
  for (const sc of (content(id).alter || {}).scenarios || []) for (const c of sc.carry || []) carries.push({ from: id, sc, c });
}

let failed = 0;
const fail = msg => { failed++; console.log(`  ✗ ${msg}`); };
const browser = fullView(await chromium.launch());   /* the whole page: Full, welcome seen */
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
console.log(`${carries.length} carries`);

for (const { from, sc, c } of carries){
  const label = `${from}.${sc.id} → ${c.page}${c.scenario ? "." + c.scenario : " " + JSON.stringify(c.params)}`;
  console.log(label);
  if (!existsSync(join(root, dir(c.page), c.page + ".html"))){ fail(`no page ${dir(c.page)}/${c.page}.html`); continue; }
  if (c.scenario && !((content(c.page).alter || {}).scenarios || []).some(x => x.id === c.scenario)){ fail(`${c.page} has no scenario ${c.scenario}`); continue; }
  if (!c.scenario && !(c.params && Object.keys(c.params).length)){ fail("neither a scenario nor params"); continue; }
  if (!c.ms && !c.college) fail("no text saying what it does there");

  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error" && !/fonts\.g|ERR_|net::/.test(m.text())) errors.push(m.text()); });
  await page.goto(`${base}${dir(from)}/${from}.html?level=college&scenario=${sc.id}`);
  await page.waitForTimeout(700);
  const links = await page.$$eval(".op-carry .carry-to a", as => as.map(a => a.getAttribute("href")));
  const href = links.find(h => h.startsWith(rel(from, c.page) + "?") && (!c.scenario || new URLSearchParams(h.split("?")[1]).get("scenario") === c.scenario));
  if (!href){ fail(`no link to ${c.page} in the strip (found ${links.join(", ") || "none"})`); await page.close(); continue; }
  if (links.length !== sc.carry.length) fail(`${links.length} links for ${sc.carry.length} carries`);

  await page.click(`.op-carry .carry-to a[href="${href.replace(/"/g, '\\"')}"]`);
  await page.waitForURL(u => u.pathname.endsWith(`/${dir(c.page)}/${c.page}.html`));
  await page.waitForTimeout(800);
  const got = await page.evaluate(() => ({
    items: document.querySelectorAll(".alt-go").length,
    active: (document.querySelector("[data-alt-scen][aria-pressed=true]") || {}).dataset?.altScen || null,
    url: Object.fromEntries(new URLSearchParams(location.search)),
    back: document.querySelector(".op-carry .carry-from a")?.getAttribute("href") || "",
    title: document.querySelector(".op-carry .carry-from b")?.textContent || ""
  }));
  if (!got.items) fail("no change on the target page");
  if (c.scenario && got.active !== c.scenario) fail(`target scenario ${c.scenario} isn't the active one (${got.active})`);
  for (const [k, v] of Object.entries(c.params || {})) if (String(got.url[k]) !== String(v)) fail(`address bar has ${k}=${got.url[k]}, not ${v}`);
  if (got.url.from !== `${from}.${sc.id}`) fail(`address bar has from=${got.url.from}`);
  if (got.title !== sc.name) fail(`the strip names "${got.title}", not "${sc.name}"`);
  const back = new URLSearchParams(got.back.split("?")[1] || "");
  if (!got.back.startsWith(rel(c.page, from) + "?") || back.get("scenario") !== sc.id) fail(`the way back is "${got.back}"`);

  await page.click(".op-carry .carry-x");
  await page.waitForTimeout(300);
  const after = await page.evaluate(() => ({ strip: !!document.querySelector(".op-carry .carry-from"), url: Object.fromEntries(new URLSearchParams(location.search)), items: document.querySelectorAll(".alt-go").length }));
  if (after.strip) fail("closing didn't remove the strip");
  if ("from" in after.url || "ftitle" in after.url) fail("closing left from= or ftitle= in the address bar");
  if (after.items !== got.items) fail("closing the strip changed the changes");
  if (errors.length) fail("page errors: " + errors.slice(0, 3).join(" | "));
  await page.close();
}

await browser.close();
server.close();
console.log(failed ? `\n${failed} problem(s)` : "\nAll carries work.");
process.exit(failed ? 1 : 0);
