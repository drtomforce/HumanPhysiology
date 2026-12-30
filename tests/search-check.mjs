#!/usr/bin/env node
/* Search and the list of all pages (static/search.js, static/search-index.js):
     node tests/search-check.mjs
   - every page has the button, once, inside the window on phones and desktops, and the page doesn't scroll sideways
   - nothing is loaded before search is opened; "/" opens it, Escape closes it; with nothing typed it lists every page
   - what people type finds the right thing near the top (QUERIES)
   - one link of every type goes where it says, at the reader's level, and every link in the index names something real
   - for AI agents: ?q= opens any page with the results as links, HPSearch.find() returns them, and search/<letter>.txt is
     small enough to fetch whole, is listed in llms.txt, and leads from a word to links the index has
   - it works from a folder (file://), and a list that fails to load can be tried again */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { homedir } from "node:os";
import { join, extname, normalize } from "node:path";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
const require = createRequire(import.meta.url);
const { chromium } = require(require.resolve("playwright", { paths: [homedir() + "/GitHubRepos", ...require.resolve.paths("playwright"), join(execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim(), "..")] }));
const ROOT = fileURLToPath(new URL("../", import.meta.url));
const TYPE = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json" };
const server = createServer(async (q, r) => {
  try { const p = normalize(decodeURIComponent(new URL(q.url, "http://x").pathname));
    const b = await readFile(join(ROOT, p)); r.writeHead(200, { "content-type": TYPE[extname(p)] || "application/octet-stream" }); r.end(b); }
  catch { r.writeHead(404); r.end(); }
});
await new Promise(ok => server.listen(0, "127.0.0.1", ok));
const base = `http://127.0.0.1:${server.address().port}/`, browser = await chromium.launch(), fails = [];
const ok = (c, m) => { if (!c) fails.push(m); };
const PAGES = ["index.html", "fact-check.html", ...["organs", "explore"].flatMap(d => readdirSync(join(ROOT, d)).filter(f => f.endsWith(".html") && !f.startsWith("_")).map(f => `${d}/${f}`))];
async function context(w, h, view = "simple"){
  const phone = w < 640, c = await browser.newContext({ viewport: { width: w, height: h }, isMobile: phone, hasTouch: phone, locale: "en-GB", reducedMotion: "reduce" });
  await c.addInitScript(v => { try { localStorage.setItem("hp.guide", JSON.stringify({ seen: true, view: v })); } catch(e){} }, view);
  return c;
}
const watch = (page, name) => page.on("pageerror", e => fails.push(`${name}: ${e.message}`));

/* what someone types, and a title that must be in the first five */
const QUERIES = [["jaundice", "Old red cells, yellow skin"], ["why do I shiver", "Why do you shiver when a fever starts?"], ["heart attack", "Inferior heart attack"], ["kidney", "The kidneys"], ["kidneys", "The kidneys"],
  ["anemia", "Severe anaemia"], ["esophagus", "Oesophagus"], ["diabeetes", "Type 2 diabetes"], ["poo", "Colon"], ["acne", "Pores and acne"], ["memory", "Memory"], ["snoring", "A floppy tube at night: snoring and sleep apnoea"], ["ozempic", "BMI 35, semaglutide from 45"],
  ["Tylenol overdose", "A paracetamol overdose, no treatment"], ["LIVER", "The liver"], ["sepsis", "Sepsis treated with fluid and noradrenaline"], ["understand my skin", "Understand my skin"]];

/* the index itself: every link names something on its page */
const window = {}; new Function("window", readFileSync(join(ROOT, "static/search-index.js"), "utf8"))(window);
const IX = window.HPSearchIndex, text = {};
for (const [path] of IX.pages) text[path] = readFileSync(join(ROOT, path), "utf8");
ok(PAGES.every(p => p in text), `not listed under All pages: ${PAGES.filter(p => !(p in text))}`);
for (const [type, i, title, , link] of IX.items){
  const path = (IX.pages[i] || [])[0]; if (!path){ fails.push(`${type} "${title}": no page`); continue; }
  const [, q = "", h = ""] = link.match(/^(?:\?([^#]*))?(?:#(.*))?$/) || [], u = new URLSearchParams(q);
  if (h && !h.startsWith("q-")) ok(text[path].includes(`id="${h}"`), `${type} "${title}": ${path} has no #${h}`);
  for (const k of ["scenario", "part"]) if (u.get(k)) ok(text[path].includes(u.get(k)), `${type} "${title}": ${path} has no ${k} ${u.get(k)}`);
  if (u.get("hands")) ok(existsSync(join(ROOT, "experiments", u.get("hands").split("#")[0])), `"${title}": no experiment ${u.get("hands")}`);
}

const llms = readFileSync(join(ROOT, "llms.txt"), "utf8"), links0 = new Set([...IX.pages.map(p => p[0]), ...IX.items.map(it => IX.pages[it[1]][0] + it[4])]);
for (const l of "abcdefghijklmnopqrstuvwxyz"){
  const t = readFileSync(join(ROOT, `search/${l}.txt`), "utf8");
  ok(t.length < 95000, `search/${l}.txt is ${t.length} characters: too long for many fetchers`); ok(llms.includes(`/search/${l}.txt`), `llms.txt doesn't list search/${l}.txt`);
  for (const m of t.matchAll(/^- .*?\]: (\S+)/gm)) if (!links0.has(m[1])) fails.push(`search/${l}.txt: ${m[1]} isn't in the index`);
}
for (const [w, link] of [["jaundice", "organs/liver.html#bile"], ["stroke", "organs/brain.html"], ["sugar", "S"], ["acne", "?hands=skin/acne.html"]]){
  const part = readFileSync(join(ROOT, `search/${w[0]}.txt`), "utf8").split(/^## /m).find(x => x.startsWith(w + "\n")) || "";
  ok(part.includes(link), `search/${w[0]}.txt: ${w} doesn't lead to ${link}`);
}
async function agents(){
  const c = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: "en-GB" });   /* a first visit: nothing in the way */
  for (const path of ["index.html", "organs/heart.html", "explore/questions.html"]){
    const page = await c.newPage(); watch(page, path + "?q="); await page.goto(`${base}${path}?q=heart+attack`);
    await page.waitForSelector(".hs-body li a", { timeout: 6000 }).catch(() => {});
    const r = await page.evaluate(() => ({ n: document.querySelectorAll(".hs-body li a").length, box: (document.querySelector(".hs-dlg input") || {}).value, card: !!document.querySelector(".gx-welcome") }));
    ok(r.n > 3 && r.box === "heart attack" && !r.card, `${path}?q=heart+attack: ${JSON.stringify(r)}`);
    const f = await page.evaluate(() => HPSearch.find("anemia", 3));
    ok(f.length === 3 && f.every(x => x.title && x.type && x.page && /^http/.test(x.url)), `${path}: HPSearch.find gave ${JSON.stringify(f)}`);
    await page.close();
  }
  await c.close();
}
async function headers(path){
  for (const [view, ...sizes] of [["simple", [360, 780], [390, 844]], ["full", [390, 844]], ["simple", [700, 900], [820, 1100], [1024, 760]], ["full", [1280, 800]]]){
    const c = await context(...sizes[0], view), page = await c.newPage(); watch(page, path);
    let early = false; page.on("request", r => { if (r.url().includes("search-index")) early = true; });
    await page.goto(base + path); await page.waitForTimeout(450);
    for (const [w, h] of sizes){
    const at = `${path} at ${w} px, ${view}`;
    if (w !== sizes[0][0]){ await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(150); }
    const r = await page.evaluate(() => {
      const b = document.querySelectorAll(".hs-btn"), k = b[0] && b[0].getBoundingClientRect(), hit = k && document.elementFromPoint(k.left + k.width / 2, k.top + k.height / 2);
      const top = document.querySelector("header").getBoundingClientRect().bottom + 60;
      const row = [...document.querySelectorAll("header button, header a")].map(n => [n, n.getBoundingClientRect()]).filter(([, r]) => r.width > 1 && r.height > 1 && r.top < top);
      const over = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
      return { n: b.length, seen: !!hit && b[0].contains(hit), side: document.scrollingElement.scrollWidth - innerWidth, hits: row.filter(([n, r]) => n !== b[0] && over(r, k)).map(([n]) => n.textContent.trim().slice(0, 20)),
        out: row.filter(([n, r]) => (r.right > innerWidth + 1 || r.left < -1) && !n.closest(".op-nav")).map(([n]) => (n.getAttribute("aria-label") || n.textContent).trim().slice(0, 24)) };
    });
    ok(r.n === 1 && r.seen, `${at}: the Search button isn't there or is covered (${JSON.stringify(r)})`);
    ok(r.side <= 1, `${at}: scrolls sideways by ${r.side} px`); ok(!r.out.length, `${at}: outside the window: ${r.out}`); ok(!r.hits.length, `${at}: Search overlaps ${r.hits}`);
    }
    ok(!early, `${path}: the index loaded before search was opened`);
    await c.close();
  }
}
async function typing(){
  const c = await context(1280, 800), page = await c.newPage(); watch(page, "typing");
  await page.goto(base + "organs/heart.html?level=college"); await page.waitForTimeout(700);
  await page.keyboard.press("/"); await page.waitForSelector(".hs-pages");
  ok(await page.locator(".hs-pages li").count() === PAGES.length, `All pages lists ${await page.locator(".hs-pages li").count()} of ${PAGES.length}`);
  const ask = async q => { await page.fill(".hs-dlg input", q); await page.waitForTimeout(140); return page.locator(".hs-body li b").allTextContents(); };
  for (const [q, want] of QUERIES){ const got = (await ask(q)).slice(0, 5); ok(got.includes(want), `"${q}": expected "${want}" in ${JSON.stringify(got)}`); }
  ok(!(await ask("xyzzy")).length && /Nothing found/.test(await page.textContent(".hs-say")), "a word that isn't there should say so");
  ok(!(await page.evaluate(() => document.querySelector(".hs-body img"))), "clean"); await ask("<img src=x onerror=alert(1)>"); ok(!await page.locator(".hs-body img").count(), "typed HTML must be shown as text");
  await ask("liver"); await page.keyboard.press("ArrowDown"); ok(await page.evaluate(() => document.activeElement.matches(".hs-body li a")), "the arrow key should go to the first result");
  await page.keyboard.press("ArrowUp"); ok(await page.evaluate(() => document.activeElement.matches(".hs-dlg input")), "and back to the box");
  await page.keyboard.press("Escape"); if (await page.locator(".hs-dlg[open]").count()) await page.keyboard.press("Escape");   /* the browser empties a search box first */
  ok(!await page.locator(".hs-dlg[open]").count(), "Escape should close it");
  /* a section of this page: no reload */
  await page.evaluate(() => { window.__here = 1; }); await page.keyboard.press("/"); await ask("coronary arteries feeding the pump"); await page.keyboard.press("Enter"); await page.waitForTimeout(700);
  const s = await page.evaluate(() => ({ here: window.__here, hash: location.hash, top: document.querySelector("#coronary, #coronaries, " + (location.hash || "body")).getBoundingClientRect().top, open: !!document.querySelector(".hs-dlg[open]") }));
  ok(s.here && s.hash.length > 1 && !s.open && s.top > -50 && s.top < 500, `a section of the same page: ${JSON.stringify(s)}`);
  await c.close();
}
/* one link of each type, followed from the search window */
async function follow(q, type, test, arg){
  const c = await context(1280, 800), page = await c.newPage(); watch(page, `link to ${q}`);
  await page.goto(base + "explore/questions.html?level=college"); await page.waitForTimeout(300);
  await page.click(".hs-btn"); await page.fill(".hs-dlg input", q); await page.waitForTimeout(250);
  const at = await page.evaluate(([q, type]) => [...document.querySelectorAll(".hs-body li a")].findIndex(a => a.querySelector("b").textContent === q && a.querySelector(".hs-where").textContent.startsWith(type)), [q, type]);
  const a = page.locator(".hs-body li a").nth(at);
  if (at < 0){ fails.push(`${type} "${q}": not found`); await c.close(); return; }
  await a.click(); await page.waitForLoadState("load"); await page.waitForTimeout(1600);
  ok(new URL(page.url()).searchParams.get("level") === "college", `${type}: the reading level is lost (${page.url()})`);
  ok(await page.evaluate(test, arg), `${type} "${q}" didn't open: ${page.url()}`);
  await c.close();
}
const inView = `(n => { if (!n) return false; const r = n.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; })`;
const links = [
  () => follow("Old red cells, yellow skin", "Section", `${inView}(document.querySelector("#bile"))`),
  () => follow("Severe anaemia", "Scenario", `!!document.querySelector('.op-alter [data-alt-scen="anaemia"][aria-pressed="true"]')`),
  () => follow("Gallbladder", "Part", `(() => { const s = document.querySelector('.is-sel[data-part="gallbladder"]'), i = s && s.closest("[data-section]").querySelector("[data-inspector]"); return !!i && /Gallbladder/.test(i.textContent) && ${inView}(i); })()`),
  () => follow("Pores and acne", "Hands-on", `/skin\\/acne\\.html$/.test((document.querySelector("dialog.exp-dlg iframe") || {}).src || "")`),
  () => follow("Habits", "Hands-on", `/cognition\\.html#habits$/.test((document.querySelector("dialog.exp-dlg iframe") || {}).src || "")`),
  () => follow("Lift the legs before the drip", "Predict", `(() => { const q = document.querySelector("#q-shock-legs-pump"); return q.querySelector("[data-q-toggle]").getAttribute("aria-expanded") === "true" && ${inView}(q); })()`),
  () => follow("Insulin after breakfast", "Journey", `/ride=/.test(location.search) && document.body.classList.contains("riding")`),
  () => follow("Digestive system", "Body system", `/live=digestive/.test(location.search)`),
  () => follow("Think clearly", "Tour", `!!document.querySelector(".gx-coach:not([hidden])")`),
];
async function folder(){
  const c = await context(390, 844), page = await c.newPage(); watch(page, "file://");
  await page.goto(pathToFileURL(join(ROOT, "organs/liver.html")).href); await page.waitForTimeout(800);
  await page.tap(".hs-btn"); await page.fill(".hs-dlg input", "kidneys"); await page.waitForTimeout(600);
  ok(/^file:.*\/organs\/kidneys\.html/.test(await page.locator(".hs-body li a").first().getAttribute("href") || ""), "from a folder, the first link for kidneys is wrong");
  await c.close();
}
async function retry(){
  const c = await context(1280, 800), page = await c.newPage(); let down = true;
  await page.route("**/search-index.js", r => down ? r.abort() : r.continue());
  await page.goto(base + "fact-check.html"); await page.click(".hs-btn"); await page.waitForSelector(".hs-again");
  down = false; await page.click(".hs-again"); await page.waitForSelector(".hs-pages", { timeout: 5000 }).catch(() => fails.push("Try again didn't load the list"));
  await c.close();
}
const queue = [typing, agents, folder, retry, ...links, ...PAGES.map(p => () => headers(p))];
await Promise.all([0, 1, 2].map(async () => { while (queue.length){ const f = queue.shift(); try { await f(); } catch(e){ fails.push(String(e.message).split("\n")[0] + " in " + f); } } }));
await browser.close(); server.close();
console.log(fails.length ? fails.map(f => "FAIL " + f).join("\n") : `ok: search on ${PAGES.length} pages, ${QUERIES.length} searches, ${links.length} kinds of link, ${IX.items.length} entries`);
process.exit(fails.length ? 1 : 0);
