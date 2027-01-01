#!/usr/bin/env node
/* Headless check of the 3D rides as the gut and kidney pages open them (Playwright + Chromium):
     node tests/organ-rides-check.mjs [gut|kidneys]
   Nothing of a ride is loaded before it is opened. It opens in a dialog at its first stop, plays, and closes with Escape and Close, and
   the page goes on as it was. The cards are the page's words at every reading level, whole on a computer and on a phone in both directions.
   "Show in the figure" selects each part in a figure that has it, "Start at" begins there, and changes on the page are pointed out.
   The ride among the colon's microbes opens from their figure: after antibiotics, the ride after antibiotics comes first.
   The texts copied from the body page match it, and both pages open their rides with the same code. (The heart's: heart-ride-check.)
   Serves the repository on a local port itself. Screenshots go to the folder in SHOTS, if set. */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { fullView } from "./full-view.mjs";

const { chromium } = createRequire(import.meta.url)("playwright");
process.env.LANG = "en_GB.UTF-8";   /* the site's own setting: an en-US browser would show US units */
const root = join(dirname(fileURLToPath(import.meta.url)), ".."), file = f => readFile(join(root, f), "utf8");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  try { const body = await readFile(join(root, path || "index.html")); res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }); res.end(body); }
  catch(e){ res.writeHead(404); res.end("not found"); }
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`, LEVELS = ["ms", "hs", "college", "phd"], DIR = process.env.SHOTS;
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };

/* own: stops with a text of their own on the page (sections.anatomy.<id>), and the stop of the body page's journey each is copied from.
   hidden: stops without a figure. start: [part, its ride, its stop] */
const ORGANS = {
  gut: { rides: { starch: 14 }, first: /^1 of 14 · Swallowed/, own: { swallow: "swallow", stomachCarb: "stomachCarb", duodenumCarb: "duodenumCarb", brushBorder: "brushBorder", sglt1: "sglt1" }, hidden: ["swallow", "stomachCarb", "duodenumCarb", "brushBorder"],
    start: [["pylorus", "starch", /^6 of 14/], ["villusCap", "starch", /^14 of 14/]], change: "scenario=gastroparesis", link: /ride=bite/, journey: () => HumanPhysiology.store.get().bite === "carb" },
  kidneys: { rides: { water: 17, "water-little": 18 }, first: /^1 of 17 · Renal artery/, own: { filtered: "filtered", cd: "collectingWater", peritubular: "peritubular" }, hidden: ["filtered", "peritubular"],
    start: [["macula", "water", /^12 of 17/], ["vasa", "water-little", /^17 of 18/]], change: "scenario=cdi", link: /ride=drop/, journey: () => HumanPhysiology.store.get().drop === "water" }
};
/* War of the microbiome: its words are sections.axis.<stop>, none of its stops is a part of a figure. intro: what each says of changes on the page */
const GERM = { host: "#microbeRide", at: "sections.axis", rides: { microbiome: 7, "microbiome-antibiotics": 8 }, own: {}, change: "scenario=abx", intro: { microbiome: /healthy person, without your changes/, "microbiome-antibiotics": /does not follow your settings/ } };
const only = process.argv[2]; if (only && !ORGANS[only]){ console.error(`Unknown page ${only}`); process.exit(1); }
const b = fullView(await chromium.launch());
async function open(organ, options, query = "", host = "#rideOpen"){
  const pg = await b.newPage(options), errs = [], asked = [];
  pg.on("pageerror", e => errs.push(e.message)); pg.on("console", m => { if (m.type() === "error" && !/ERR_|Failed to load/.test(m.text())) errs.push(m.text()); });
  pg.on("request", r => { if (r.url().includes("/rides/")) asked.push(r.url()); });
  await pg.goto(`${base}organs/${organ}.html${query}`); await pg.locator(host).scrollIntoViewIfNeeded(); await pg.waitForTimeout(300);
  const ride = async (name, start = "") => { await pg.click(`${host} [data-ride="${start}"][data-file="${name}"]`); await pg.waitForSelector(".ride-dlg iframe.on"); return pg.frames().find(f => f.url().endsWith(`/rides/${organ}/${name}.html`)); };
  const shut = async () => { await pg.frameLocator(".ride-dlg iframe").locator(".ride-close").click(); await pg.waitForFunction(() => !document.querySelector(".ride-dlg[open]")); };
  return { pg, errs, asked, ride, shut, shot: n => DIR && pg.screenshot({ path: join(DIR, `${organ}-${n}.png`) }), done: async () => { ok(!errs.length, `${organ}: no errors ${errs.slice(0, 2).join(" | ")}`); await pg.close(); } };
}
const where = f => f.locator(".ride-where").textContent(), soon = (pg, f, a) => pg.waitForFunction(f, a, { timeout: 8000 }).then(() => true, () => false);

async function opening(organ, o){
  const { pg, asked, ride, shut, shot, done } = await open(organ, { viewport: { width: 1280, height: 900 } }), [name] = Object.keys(o.rides); await shot("button");
  ok(!asked.length, `${organ}: nothing of the ride is loaded with the page`);
  let f = await ride(name); await shot("ride"); ok(o.first.test(await where(f)), `${organ}: it opens at its first stop`);
  const intro = f.locator(".ride-about"); ok(await intro.isVisible() && !/without your changes/.test(await intro.textContent()), `${organ}: the introduction shows`);
  await f.click("[data-do=play]"); ok(await f.waitForFunction(() => __ride.t > .02, null, { timeout: 15000 }).then(() => true, () => false) && await pg.evaluate(() => OrganPage.state().paused), `${organ}: it plays while the page behind rests`);
  await f.locator("#inside").focus(); await pg.keyboard.press("Escape"); ok(await soon(pg, () => !document.querySelector(".ride-dlg[open], iframe") && !OrganPage.state().paused), `${organ}: Escape closes it, and the page runs on`);
  ok(await pg.evaluate(() => !!document.activeElement.closest("#rideOpen")), `${organ}: focus returns to the button`);
  for (const [part, file, at] of o.start){ await pg.evaluate(p => OrganPage.select("anatomy", p), part); f = await ride(file, part); ok(at.test(await where(f)), `${organ}: Start at begins at ${part} (${await where(f)})`); await shut(); }
  await pg.click("#rideOpen a"); ok(await pg.waitForURL(o.link, { timeout: 15000 }).then(() => soon(pg, o.journey), () => false), `${organ}: the link leads to the journey through the body`); await done();
}
/* from every stop with a figure, the button selects the part in a figure that has it, in view */
async function figures(organ, o){
  const { pg, ride, shut, done } = await open(organ, { viewport: { width: 1280, height: 900 } });
  for (const name in o.rides){
    let f = await ride(name); const ids = await f.evaluate(() => trip.stops.map(s => s.id)), bad = []; ok(ids.length === o.rides[name], `${organ}, ${name}: ${ids.length} stops`);
    for (const id of ids){
      f ||= await ride(name); await f.evaluate(i => { __ride.go(1); __ride.go(i); }, ids.indexOf(id)); /* past the introduction */ const there = await f.locator(".ride-show").isVisible();
      if (there === o.hidden.includes(id)){ bad.push(id); continue; } if (!there) continue;
      await f.click(".ride-show"); f = null;
      if (!await soon(pg, id => { const sel = OrganPage.state().sel, sec = Object.keys(sel).find(s => sel[s] === id), box = [...document.querySelectorAll(`#${sec} .panel.fig`)].find(p => p.querySelector(`[data-part="${id}"]`)); if (document.querySelector(".ride-dlg[open]") || !box) return false; const r = box.getBoundingClientRect(); return r.top < innerHeight * .6 && r.bottom > innerHeight * .4; }, id)) bad.push(id);
    }
    ok(!bad.length, `${organ}, ${name}: Show in the figure leads to each part ${bad}`); if (f) await shut();
  }
  await done();
}
async function words(organ, o, width, height){
  const { pg, ride, shut, shot, done } = await open(organ, { viewport: { width, height }, hasTouch: width < 900 }, width < 900 ? `?${o.change}` : "", o.host);
  for (const name in o.rides) for (const level of LEVELS){
    await pg.evaluate(l => OrganPage.set({ level: l }), level); const f = await ride(name); await pg.waitForTimeout(150);
    const want = await pg.evaluate(([ids, own, at]) => Object.fromEntries(ids.map(id => { const w = OrganPage.get(at ? `${at}.${id}` : own[id] ? `sections.anatomy.${own[id]}` : `parts.${id}`); return [id, [w.name, OrganPage.levelText(w)]]; })), [await f.evaluate(() => trip.stops.map(s => s.id)), o.own, o.at]);
    if (o.at) ok(Object.keys(want).length === o.rides[name] && !await f.locator(".ride-show").isVisible(), `${organ}, ${name}: ${o.rides[name]} stops`);
    const out = await f.evaluate(want => { const box = q => document.querySelector(q).getBoundingClientRect(), wide = innerWidth >= 900, cut = [], other = [];
      const whole = q => { const c = document.querySelector(".ride-card"); return c.scrollHeight <= c.clientHeight + 1 && box(q).bottom <= (wide ? innerHeight : box(".ride-line").top + 1) && box("[data-do=play]").bottom <= innerHeight && box(".ride-sheet").top >= 0; };
      if (!whole(".ride-about")) cut.push("introduction"); const about = document.querySelector(".ride-about").textContent; __ride.go(1);
      trip.stops.forEach((s, i) => { __ride.go(i); if (!whole(".ride-text")) cut.push(s.id); if (document.querySelector(".ride-text").textContent !== want[s.id][1] || !document.querySelector(".ride-where").textContent.endsWith(want[s.id][0])) other.push(s.id); });
      return { cut, other, about, wide: document.documentElement.scrollWidth <= innerWidth }; }, want);
    ok(!out.cut.length && out.wide, `${organ}, ${name}, ${width} × ${height}, ${level}: every text is whole ${out.cut}`); ok(!out.other.length, `${organ}, ${name}, ${level}: its cards are the page's words ${out.other}`);
    if (width < 900 && level === "ms") ok((o.intro?.[name] || /without your changes/).test(out.about), `${organ}, ${name}: changes on the page are pointed out`);
    if (level === "phd"){ await pg.waitForTimeout(500); await shot(`${name}-${width}`); } await shut();
  }
  await done();
}
async function germ(){
  const { pg, asked, ride, shut, shot, done } = await open("gut", { viewport: { width: 1280, height: 900 } }, "", GERM.host), order = () => pg.$$eval("#microbeRide button", bs => bs.map(b => b.dataset.file).join()); await shot("microbes");
  ok(!asked.length && await order() === "microbiome,microbiome-antibiotics", "gut: the healthy ride comes first, and nothing of it is loaded");
  for (const name in GERM.rides){
    const f = await ride(name), first = await f.evaluate(() => STOPS[trip.stops[0].id]); ok(/^1 of \d · A spore in the stomach/.test(await where(f)) && !/your (changes|settings)/.test(await f.locator(".ride-about").textContent()), `gut: ${name} opens at its first stop`);
    await shot(name); await f.click("[data-do=play]"); ok(first && await f.waitForFunction(() => __ride.t > .02, null, { timeout: 15000 }).then(() => true, () => false) && await pg.evaluate(() => OrganPage.state().paused), `gut: ${name} plays while the page rests`); await shut();
  }
  await pg.click("#abxB"); ok(await order() === "microbiome-antibiotics,microbiome", "gut: after antibiotics, the ride after antibiotics comes first"); await shot("microbes-abx");
  await pg.click("#abxB"); ok(await order() === "microbiome,microbiome-antibiotics", "gut: and without them the healthy one"); await done();
  const p = await open("gut", { viewport: { width: 1280, height: 900 } }, "?scenario=abx", GERM.host); ok(/^microbiome-antibiotics/.test(await p.pg.getAttribute("#microbeRide button", "data-file")), "gut: also from a link to the scenario"); await p.done();
}
/* the texts and the code that are kept twice */
async function copies(){
  const pages = await Promise.all(Object.keys(ORGANS).map(async id => [id, await file(`organs/${id}.html`)])), code = pages.map(([, s]) => s.slice(s.indexOf("/* ----- RIDE ALONG JS"), s.indexOf("/* ----- end of RIDE ALONG JS")));
  ok(code[0].length > 1000 && code[0] === code[1], "both pages open their rides with the same code");
  const pg = await b.newPage(); await pg.goto(`${base}index.html`); const body = await pg.evaluate(async () => (await fetch("static/body-text.js")).text()); await pg.close();
  /* a text is the same if the body page's file has the very line */
  for (const [id] of pages){ const p = await b.newPage(); await p.goto(`${base}organs/${id}.html`); const own = await p.evaluate(o => Object.values(o).map(k => [k, OrganPage.get(`sections.anatomy.${k}`)]), ORGANS[id].own); await p.close();
    const off = own.filter(([k, t]) => { const at = body.indexOf(`"name": ${JSON.stringify(t.name)}`), entry = body.slice(at, body.indexOf("}", at)); return at < 0 || LEVELS.some(l => t[l] ? !entry.includes(`"${l}": ${JSON.stringify(t[l])}`) : !(k === "peritubular" && l === "ms")); }).map(([k]) => k); /* the body's own is about sugar there */
    ok(!off.length, `${id}: the copied texts are the body page's ${off}`); }
}
const jobs = [copies]; for (const id in ORGANS) if (!only || only === id) jobs.push(...[opening, figures].map(f => () => f(id, ORGANS[id])), ...[[1280, 800], [390, 844], [844, 390]].map(s => () => words(id, ORGANS[id], ...s)));
if (!only || only === "gut") jobs.push(germ, ...[[1280, 800], [390, 844], [844, 390]].map(s => () => words("gut", GERM, ...s)));
await Promise.all([0, 1, 2].map(async () => { for (let j; j = jobs.shift();) await j().catch(e => ok(false, String(e.stack || e).slice(0, 500))); }));
await b.close(); server.close(); console.log(fails ? `${fails} failed` : "all passed"); process.exit(fails ? 1 : 0);
