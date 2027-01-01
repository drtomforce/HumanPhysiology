#!/usr/bin/env node
/* Headless check of the 3D experiments in experiments/, as the skin, brain and throat pages open them (Playwright + Chromium):
     node tests/experiments-check.mjs [skin|brain|throat]
   Each page has one button, and a line under a figure whose topic has an experiment. Nothing of an experiment is loaded before it is pressed, only one experiment is loaded at a time, the page behind
   draws nothing meanwhile, and closing removes the frame and leaves the page as it was. Every experiment in the menu draws, fits a desktop
   and a phone, stays within its size, and leads nowhere into the lab. All pages open them with the same code.
   Screenshots go to the folder in SHOTS, if set. */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";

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
/* dir: their folder. to: a section to go back to. count: experiments in the menu. kb: the most that one page of them may load, with the renderer and the styles */
const ORGANS = { skin: { count: 12, kb: 65, figure: "#skin3d", first: "care", links: { heat: "redness", sun: "care" }, dir: "skin", to: "sun" }, brain: { count: 19, kb: 120, figure: "#synapseFig", first: "hemispheres", links: { signals: "plasticity", sleep: "sleep", blood: "exercise" }, dir: "brain", to: "sleep" },
  throat: { count: 4, kb: 145, figure: "#larynx3d", first: "voice", links: { voice: "pitch" }, dir: "larynx", to: "swallow" } };
const only = process.argv[2]; if (only && !ORGANS[only]){ console.error(`Unknown page ${only}`); process.exit(1); }
const b = await chromium.launch();
const soon = (on, f, a) => on.waitForFunction(f, a, { timeout: 15000 }).then(() => true, () => false);

async function organ(id, o, phone){
  const pg = await b.newPage(phone ? { viewport: { width: 390, height: 844 }, hasTouch: true, colorScheme: "dark" } : { viewport: { width: 1280, height: 900 } }), errs = [], asked = [], tag = `${id}${phone ? ", phone" : ""}`;
  pg.on("pageerror", e => errs.push(e.message)); pg.on("console", m => { if (m.type() === "error" && !/ERR_|Failed to load/.test(m.text())) errs.push(m.text()); });
  pg.on("request", r => { if (/\/(experiments|lab)\//.test(r.url())) asked.push(r.url()); });
  await pg.goto(`${base}organs/${id}.html`); await pg.waitForTimeout(300);
  ok(!asked.length, `${tag}: nothing of an experiment is loaded with the page`);
  const button = pg.locator("#expOpen button"); ok(await button.count() === 1 && await button.isVisible(), `${tag}: one button, in sight in the page's own view`);
  await button.scrollIntoViewIfNeeded(); if (DIR) await pg.screenshot({ path: join(DIR, `${id}${phone ? "-phone" : ""}.png`) });
  /* the page is still finding its height for a moment after it has loaded: measure once that has held for half a second */
  await pg.evaluate(() => new Promise(done => { let h = 0, t0 = performance.now(), last = t0; const look = () => { const now = performance.now(), v = document.documentElement.scrollHeight; if (v !== h){ h = v; last = now; } if (now - last > 500 || now - t0 > 10000) done(); else setTimeout(look, 50); }; look(); }));
  await button.scrollIntoViewIfNeeded();
  const before = await pg.evaluate(() => ({ y: scrollY, h: document.documentElement.scrollHeight, paused: !!OrganPage.state().paused }));
  await pg.waitForTimeout(300);   /* until the page has noticed what is in sight */
  const drew = await pg.evaluate(s => OrganPage.visible(document.querySelector(s)), o.figure); ok(phone || drew, `${tag}: the page draws its figure while it is in sight`);
  await button.click(); await pg.waitForSelector(".exp-dlg iframe.on");
  const inside = () => pg.frames().find(f => f.parentFrame() === pg.mainFrame() && f.url().includes("/experiments/"));
  ok(inside().url().includes(`/experiments/${o.dir}/`) && await pg.evaluate(() => OrganPage.state().paused), `${tag}: the button opens the experiments and the page rests`);
  /* what the page still changes in its own figures: nothing, on any frame of half a second */
  ok(await soon(pg, s => !OrganPage.visible(document.querySelector(s)), o.figure) && await pg.evaluate(() => new Promise(done => {
    let n = 0; const m = new MutationObserver(l => n += l.length); for (const s of document.querySelectorAll("main section svg")) m.observe(s, { subtree: true, childList: true, attributes: true }); setTimeout(() => { m.disconnect(); done(n === 0); }, 500);
  })), `${tag}: the page draws nothing behind them`);
  ok(asked.every(u => new RegExp(`/experiments/(${o.dir}|shared)/|/experiments/(host\\.|whole)`).test(u)) && asked.filter(u => u.endsWith(".html")).length === 1, `${tag}: only the first experiment is loaded`);

  const ids = await inside().$$eval("#experimentMenu option", l => l.map(x => x.value)); ok(ids.length === o.count && ids[0] === o.first, `${tag}: ${ids.length} experiments in the menu`);
  for (const [i, x] of ids.entries()){
    if (i){ await inside().click("#next"); if (id === "skin") await until(() => inside()?.url().endsWith(`/${x}.html`)); }
    const f = inside(); await f.waitForLoadState("load");
    const here = await soon(f, x => document.querySelector("#experimentMenu").value === x && !!document.querySelector("#position").textContent, x);
    const drawn = await soon(f, () => { const c = [...document.querySelectorAll("canvas[data-export-name]")].find(c => c.width > 20); return !!c && c.getContext("2d").getImageData(0, 0, c.width, c.height).data.some((v, i) => i % 4 === 3 && v > 0); });
    const fits = await f.evaluate(() => { const close = document.querySelector(".exp-close").getBoundingClientRect(), menu = document.querySelector("#experimentMenu").getBoundingClientRect(); return document.documentElement.scrollWidth <= innerWidth && close.right <= innerWidth && close.width >= 44 && close.height >= 44 && menu.width >= 90 && menu.height >= 44; });
    ok(here && drawn && fits && pg.frames().length === 2, `${tag}: ${x} draws and fits${here ? "" : " (not opened)"}${drawn ? "" : " (nothing drawn)"}${fits ? "" : " (does not fit)"}`);
    if (id === "skin"){   /* one menu in place of the view buttons, and it turns the figure */
      const picture = () => f.evaluate(() => new Promise(done => setTimeout(() => done([...document.querySelectorAll("canvas[data-export-name]")].find(c => c.width > 20).toDataURL()), 250)));
      const spin = await f.locator("button:visible", { hasText: /^Spin$/ }).count(); await f.locator("canvas[data-export-name]").first().scrollIntoViewIfNeeded();
      const was = await picture(); await f.locator(".exp-view").selectOption("2"); ok(!spin && await picture() !== was, `${tag}: ${x} has one menu of views`);
    }
    if (DIR) await f.page().screenshot({ path: join(DIR, `${id}-${x}${phone ? "-phone" : ""}.png`) });
  }
  /* closing */
  if (phone) await inside().click(".exp-close"); else { await inside().focus("#experimentMenu"); await pg.keyboard.press("Escape"); }
  ok(await soon(pg, () => !document.querySelector(".exp-dlg")) && pg.frames().length === 1, `${tag}: closing removes the frame`);
  const after = await pg.evaluate(() => ({ y: scrollY, h: document.documentElement.scrollHeight, paused: !!OrganPage.state().paused, focus: document.activeElement.matches("#expOpen button"), style: document.querySelector("main").getAttribute("style") || "" }));
  ok(Math.abs(after.y - before.y) < 2 && Math.abs(after.h - before.h) < 2 && after.paused === before.paused && after.focus && !after.style, `${tag}: the page is as it was, with the focus on the button`);
  ok(!drew || await soon(pg, s => OrganPage.visible(document.querySelector(s)), o.figure), `${tag}: the page draws again`);
  if (!phone){   /* a link inside to a section of the page behind */
    await button.click(); await pg.waitForSelector(".exp-dlg iframe.on"); const f = inside(), section = o.to;
    await f.evaluate(([id, s]) => { const a = document.createElement("a"); a.href = `../../organs/${id}.html#${s}`; a.id = "tryLink"; a.textContent = "x"; document.body.prepend(a); a.click(); }, [id, section]);
    ok(await soon(pg, s => { const r = document.getElementById(s).getBoundingClientRect(); return !document.querySelector(".exp-dlg") && r.top < innerHeight / 2 && r.bottom > 0; }, section), `${tag}: a link to a section of the page closes the experiments and goes there`);
    await pg.evaluate(() => document.documentElement.classList.add("rm")); await button.click(); await pg.waitForSelector(".exp-dlg iframe.on");
    ok(await inside().evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches), `${tag}: the page's Reduce motion holds in the experiments`);
  }
  /* the lines under figures, each to the experiment on its topic. The page may fold a figure away: then its line shows with it */
  if (!phone){ await pg.reload(); await pg.waitForTimeout(300); }
  ok(await pg.locator(".exp-link").count() === Object.keys(o.links).length, `${tag}: a line for each topic that has an experiment, and no more`);
  for (const [s, x] of Object.entries(o.links)){
    const link = pg.locator(`#${s} .exp-link`); if (!await link.isVisible()) await pg.locator(`#${s} .gx-more-btn`).first().click();
    const tall = (await link.boundingBox()).height; await link.click(); await pg.waitForSelector(".exp-dlg iframe.on"); const f = inside();
    const right = await f.evaluate(() => document.querySelector("#experimentMenu").value) === x && (x !== "care" || await soon(f, () => document.querySelector('[data-care="sun"]').getAttribute("aria-pressed") === "true"));
    await f.click(".exp-close"); await soon(pg, () => !document.querySelector(".exp-dlg"));
    ok(right && tall >= (phone ? 44 : 24) && await link.evaluate(e => e === document.activeElement), `${tag}: the line in ${s} opens ${x} and gets the focus back`);
  }
  /* what the reader has changed on the page is where the experiment starts. Nothing changed: its usual start, and no note */
  if (!phone){
    const open = async (sel, more) => { const link = pg.locator(`${sel} .exp-link`); if (!await link.isVisible()) await pg.locator(`${sel} .gx-more-btn`).first().click(); await link.click(); await pg.waitForSelector(".exp-dlg iframe.on"); return inside(); };
    const shut = async f => { await f.click(".exp-close"); await soon(pg, () => !document.querySelector(".exp-dlg")); };
    let f; if (id === "throat"){ await button.click(); await pg.waitForSelector(".exp-dlg iframe.on"); f = inside(); } else f = await open(`#${o.to}`); ok(!await f.locator(".exp-set").count(), `${tag}: with nothing changed, the usual start`); await shut(f);
    if (id === "skin"){
      await pg.evaluate(() => [...document.querySelectorAll("#spfChoice button")].find(b => /50/.test(b.textContent)).click());
      f = await open("#sun"); ok(await soon(f, () => document.querySelector("#careSPF").value === "50" && /SPF 50/.test(document.body.innerText) && !!document.querySelector(".exp-set")), `${tag}: SPF 50 on the page is SPF 50 in the experiment`); await shut(f);
    } else if (id === "throat"){
      await pg.evaluate(() => { document.querySelector("#foldChoice [data-v=palsy]").click(); document.querySelector("#vowelChoice [data-v=i]").click(); });
      await button.click(); await pg.waitForSelector(".exp-dlg iframe.on"); f = inside();
      ok(await soon(f, () => document.querySelector("#preset").value === "Left fold hypomobility" && document.querySelector("[data-vowel=Ee]").getAttribute("aria-pressed") === "true" && !!document.querySelector(".exp-set")), `${tag}: a paralysed fold and the vowel on the page are where the simulator starts`);
      await f.click("#reset"); ok(await soon(f, () => document.querySelector("#preset").selectedIndex === 0 && !document.querySelector(".exp-set")), `${tag}: Reset goes back to the usual start`); await shut(f);
    } else {
      await pg.evaluate(() => { Units.set("us"); OrganPage.set({ hour: 3 }); document.querySelector("#nightBtn").click(); });
      f = await open("#sleep"); await f.selectOption("#experimentMenu", "fatigue");
      ok(await soon(f, () => document.querySelector("#stayUp")?.getAttribute("aria-pressed") === "true" && document.querySelector("#nightHour").value === "27" && !!document.querySelector(".exp-set")), `${tag}: up all night on the page is up all night in the experiment`);
      await f.click("#reset"); ok(await f.locator("#bedtime").getAttribute("aria-pressed") === "true", `${tag}: Reset goes back to the usual start`);
      await f.selectOption("#experimentMenu", "nutrition"); ok(await soon(f, () => /86 mg\/dL/.test(document.querySelector("#bloodSugar")?.textContent) && !document.querySelector(".exp-set")), `${tag}: the page's units hold in the experiments`); await shut(f);
    }
  }
  /* Go deeper: closed for a reader at High school, open at College, also after Reset, and it stays the way the reader leaves it */
  if (!phone){
    for (const level of ["hs", "college"]){
      await pg.evaluate(l => OrganPage.set({ level: l }), level); await button.click(); await pg.waitForSelector(".exp-dlg iframe.on");
      const wrong = [], notes = new Set();   /* every experiment has a note of its own, and an open one fits */
      for (const x of ids){
        await inside().selectOption("#experimentMenu", x); if (id === "skin") await until(() => inside()?.url().endsWith(`/${x}.html`)); if (id === "throat") await until(() => inside()?.url().includes(x === "voice" ? "/voice.html" : `/studio.html#${x}`));
        const f = inside(); await f.waitForLoadState("load"); const good = await soon(f, ([x, open]) => { const d = document.querySelectorAll(".deeper"); return document.querySelector("#experimentMenu").value === x && d.length === 1 && d[0].open === open && (!open || d[0].textContent.length > 300 && d[0].querySelector("a[href^=http]") && !/undefined|null/.test(d[0].textContent) && document.documentElement.scrollWidth <= innerWidth); }, [x, level === "college"]);
        if (!good) wrong.push(x); notes.add(await f.locator(".deeper").textContent());
      }
      ok(!wrong.length && (level === "hs" || notes.size === o.count), `${tag}: Go deeper is ${level === "hs" ? "closed" : "open, with its own note,"} in every experiment at ${level} ${wrong.join(", ")}`);
      for (const [x, reset] of id === "skin" ? [["ingredients", "#inReset"], ["face", "#faceReset"]] : [[id === "brain" ? "fatigue" : "voice", "#reset"]]){
        await inside().selectOption("#experimentMenu", x); if (id === "skin") await until(() => inside()?.url().endsWith(`/${x}.html`)); if (id === "throat") await until(() => inside()?.url().includes(x === "voice" ? "/voice.html" : `/studio.html#${x}`));
        const f = inside(); await f.waitForLoadState("load"); await f.waitForSelector(".deeper", { state: "attached" }); const want = level === "college", is = v => soon(f, v => [...document.querySelectorAll(".deeper")].every(d => d.open === v && (!v || d.textContent.length > 200)), v);
        await f.waitForTimeout(100); const first = await is(want); await f.click(reset); await f.waitForTimeout(100); const again = await is(want);
        await f.click(".deeper summary"); await f.waitForTimeout(100); await f.click(reset); await f.waitForTimeout(100); const kept = await is(!want);
        ok(first && again && kept, `${tag}: ${x}: Go deeper is ${want ? "open" : "closed"} at ${level}, and stays as the reader leaves it`);
        if (id === "brain") await f.click(".deeper summary");
      }
      await inside().click(".exp-close"); await soon(pg, () => !document.querySelector(".exp-dlg"));
    }
  }
  /* a result of the site's Search opens its experiment */
  if (!phone){
    const last = readFileSync(join(root, "static/search-index.js"), "utf8").match(new RegExp(`\\?hands=${o.dir}/[^"]+`, "g")).pop(), want = decodeURIComponent(last.split("/")[1]);
    await pg.goto(`${base}organs/${id}.html${last}`); await until(() => inside()?.url().endsWith(`/${want}`)); ok(!!inside()?.url().endsWith(`/${want}`), `${tag}: a search result opens ${want}`);
  }
  ok(!errs.length, `${tag}: no errors ${errs.slice(0, 2).join(" | ")}`); await pg.close();
}
async function until(f){ for (let i = 0; i < 150 && !f(); i++) await new Promise(r => setTimeout(r, 100)); }

/* the files themselves: every link and script is there, nothing leads into the lab, and each page is light */
async function files(){
  for (const [id, o] of Object.entries(ORGANS)){
    const dir = join(root, "experiments", o.dir), bad = []; let most = 0;
    for (const f of readdirSync(dir).filter(f => /\.(html|js)$/.test(f))){
      const text = readFileSync(join(dir, f), "utf8"); let bytes = Buffer.byteLength(text);
      if (/\/lab\/|Skin lab|Brain lab|brain lab/.test(text)) bad.push(`${f} speaks of the lab`);
      for (const [, , to] of text.matchAll(/(href=|src=|,)"((?:\.\.\/)*[\w/-]+\.(?:html|js|css))(?=["?#])/g)){
        const at = join(dir, to); if (!existsSync(at)) bad.push(`${f} → ${to}`); else if (f.endsWith(".html") && /\.(js|css)$/.test(to)) bytes += readFileSync(at).length;
      }
      if (f.endsWith(".html")){ most = Math.max(most, bytes); if (!/<meta name="robots" content="noindex">/.test(text)) bad.push(`${f} is not noindex`); }
    }
    ok(!bad.length, `${id}: every link of the experiments leads somewhere on the site ${bad.join(", ")}`);
    if (id === "brain") ok(readFileSync(join(dir, "deeper.js")).length <= 20 * 1024 && !readFileSync(join(dir, "cognition.html"), "utf8").includes("deeper.js"), "brain: the notes are at most 20 KB, and not loaded with the page");
    ok(most <= o.kb * 1024, `${id}: the largest experiment is ${Math.round(most / 1024)} KB, at most ${o.kb}`);
  }
  const code = Object.keys(ORGANS).map(id => { const s = readFileSync(join(root, `organs/${id}.html`), "utf8"); return s.slice(s.indexOf("/* ----- EXPERIMENTS JS"), s.indexOf("/* ----- end of EXPERIMENTS JS")); });
  ok(code[0].length > 1000 && code.every(c => c === code[0]), "all pages open them with the same code");
}
const jobs = [files]; for (const id in ORGANS) if (!only || only === id) jobs.push(() => organ(id, ORGANS[id]), () => organ(id, ORGANS[id], true));
await Promise.all([0, 1, 2].map(async () => { for (let j; j = jobs.shift();) await j().catch(e => ok(false, String(e.stack || e).slice(0, 500))); }));
await b.close(); server.close(); console.log(fails ? `${fails} failed` : "all passed"); process.exit(fails ? 1 : 0);
