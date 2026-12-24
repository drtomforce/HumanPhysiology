/* Headless check of how the body view loads its text (Playwright + Chromium):
     node tests/body-text-check.mjs
   index.html draws the body with the text of its first view; the rest (static/body-text.js) follows. With that file
   held back, failing or opened from a folder: the first view is there without it, the links for AI agents come first
   in the page, an organ or a ride opened early waits for its text (the last one asked for wins), a link to an organ or
   a ride asks for the text at once and keeps its address, a failed load says so and a second try works. */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, extname, normalize } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { fullView } from "./full-view.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
process.env.LANG = "en_GB.UTF-8";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  try { const body = await readFile(join(root, path || "index.html")); res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }); res.end(body); }
  catch(e){ res.writeHead(404); res.end("not found"); }
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/index.html`;
const browser = fullView(await chromium.launch());
let failed = 0;
const ok = (good, msg) => { if (!good) failed++; console.log(`  ${good ? "✓" : "✗"} ${msg}`); };

/* a page whose text file waits for release(); while `broken` it fails instead */
async function open(query){
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } }), page = await ctx.newPage();
  const t = { errors: [], asked: 0, broken: false, page, ctx };
  const gate = new Promise(r => t.release = r);
  page.on("pageerror", e => t.errors.push(e.message));
  await page.route(/fonts\.g/, r => r.fulfill({ contentType: "text/css", body: "" }));
  await page.route(/body-text\.js/, async r => { t.asked++; if (t.broken) return r.abort(); await gate; return r.continue(); });
  await page.goto(base + query, { waitUntil: "commit" });
  await page.waitForSelector("#panelInner .topic-list", { timeout: 15000 });
  t.state = () => page.evaluate(() => { const s = HumanPhysiology.store.get(); return { topic: s.topic, bite: s.bite, breath: s.breath, hour: s.hour, note: document.getElementById("textWait").textContent,
    terms: document.querySelectorAll("#panel .term").length, text: document.querySelector("#panel p.text")?.textContent || "", url: location.search }; });
  t.until = f => page.waitForFunction(f, null, { timeout: 8000 }).then(() => true, () => false);
  t.done = async what => { ok(!t.errors.length, `${what}: no page errors${t.errors.length ? ": " + t.errors[0] : ""}`); await ctx.close(); };
  return t;
}

async function source(){
  const html = readFileSync(join(root, "index.html"), "utf8"), at = s => html.indexOf(s);
  const first = Math.min(at("<style"), at("<script>"), at("fonts.googleapis"));
  ok(["llms-full.txt", "data/body.json", "llms.txt", "skills/physiology-site-tutor.txt"].every(h => at(`href="${h}"`) > 0 && at(`href="${h}"`) < first) && at("application/ld+json") < first,
    "the links and data for AI agents come before the page's styles, fonts and code");
  ok(at('class="ai-note"') < at('id="body-content"'), "the note for AI assistants comes before the page's data");
}
async function firstView(){
  const t = await open("?hour=12&live=circulatory&shown=circulatory");
  await t.page.waitForTimeout(700);
  let s = await t.state();
  ok(s.text.length > 80 && !s.terms && await t.page.$$eval(".topic-list li", l => l.length) === 17 && await t.page.$$eval(".rbc", l => l.length) > 20, "first view: the body, the organ list and the system's text are there before the rest");
  ok(t.asked === 1 && !s.note, "first view: the text is asked for once, without a notice");
  await t.page.evaluate(() => { document.querySelector('.topic-list [data-topic="heart"]').click(); });
  await t.page.waitForTimeout(500); s = await t.state();
  ok(!s.topic && /Loading/.test(s.note), "an organ opened early waits, and says so");
  await t.page.evaluate(() => { document.querySelector('.topic-list [data-topic="liver"]').click(); });
  t.release();
  ok(await t.until(() => HumanPhysiology.store.get().topic === "liver" && document.querySelectorAll("#panel .term").length > 0), "the last organ asked for opens, with its text and glossary links");
  s = await t.state(); ok(!s.note && t.asked === 1, "the notice goes, and the text was loaded once");
  await t.done("first view");
}
async function ride(){
  const t = await open("?hour=12&live=digestive&shown=digestive");
  await t.page.click("#panel [data-bite]"); await t.page.waitForTimeout(400);
  ok((await t.state()).bite == null, "a ride started early waits");
  t.release();
  ok(await t.until(() => HumanPhysiology.store.get().bite != null && document.querySelector("#panel p.text").textContent.length > 60), "the ride starts once its text is here");
  await t.done("ride");
}
async function links(){
  const a = await open("?topic=kidneys&hour=17.5"); await a.page.waitForTimeout(1600);
  let s = await a.state();
  ok(!s.topic && /topic=kidneys/.test(s.url), "a link to an organ keeps its address while the text loads");
  a.release(); ok(await a.until(() => HumanPhysiology.store.get().topic === "kidneys"), "a link to an organ opens it");
  await a.done("organ link");
  const b = await open("?ride=breath:oxygenIn&hour=12"); b.release();
  ok(await b.until(() => HumanPhysiology.store.get().breath === "oxygenIn"), "a link to a ride starts it");
  await b.done("ride link");
}
async function failure(){
  const t = await open("?hour=12"); t.release(); await t.ctx.close();
  const f = await browser.newContext(), page = await f.newPage(); let broken = true; const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.route(/fonts\.g/, r => r.fulfill({ contentType: "text/css", body: "" }));
  await page.route(/body-text\.js/, r => broken ? r.abort() : r.continue());
  await page.goto(base + "?hour=12"); await page.waitForTimeout(500);
  await page.evaluate(() => document.querySelector('.topic-list [data-topic="heart"]').click()); await page.waitForTimeout(500);
  ok(/didn't load/.test(await page.textContent("#textWait")), "a failed load says so");
  broken = false;
  await page.evaluate(() => document.querySelector('.topic-list [data-topic="heart"]').click());
  ok(await page.waitForFunction(() => HumanPhysiology.store.get().topic === "heart" && !document.getElementById("textWait").textContent, null, { timeout: 8000 }).then(() => true, () => false), "a second try opens the organ");
  ok(!errors.length, `failure: no page errors${errors.length ? ": " + errors[0] : ""}`);
  await f.close();
}
async function folder(){
  const ctx = await browser.newContext(), page = await ctx.newPage(); await page.route(/fonts\.g/, r => r.abort());
  await page.goto(pathToFileURL(join(root, "index.html")).href + "?topic=brain&hour=12", { waitUntil: "domcontentloaded" });
  ok(await page.waitForFunction(() => HumanPhysiology.store.get().topic === "brain" && document.querySelectorAll("#panel .term").length > 0, null, { timeout: 8000 }).then(() => true, () => false), "opened from a folder, without a server, it all loads");
  await ctx.close();
}
await source();
for (const f of [firstView, ride, links, failure, folder]) await f().catch(e => ok(false, `${f.name}: ${e.message}`));
await browser.close(); server.close();
console.log(failed ? `\n${failed} failed.` : "\nThe body's text loads as it should.");
process.exit(failed ? 1 : 0);
