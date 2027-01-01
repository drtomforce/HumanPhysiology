#!/usr/bin/env node
/* War of the microbiome at the four reading levels: node lab/tests/microbiome-levels.mjs
   The words are the script's, and the high school ones those the rides have themselves. Opened from microbiome-levels.html, each card has
   the words of its level, whole on a computer and on a phone held either way. Needs Playwright with Chromium. SHOTS: a folder for pictures. */
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright"), lab = join(dirname(fileURLToPath(import.meta.url)), ".."), DIR = process.env.SHOTS;
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const LEVELS = { ms: "Middle school", hs: "High school", college: "College", phd: "PhD / MD" }, RIDES = { microbiome: 7, "microbiome-antibiotics": 8 };
const script = (await readFile(join(lab, "microbiome-ride-script.md"), "utf8")).replaceAll("*", ""), WORDS = new Function((await readFile(join(lab, "microbiome-words.js"), "utf8")) + "; return MICROBIOME_WORDS;")();
const off = Object.entries(WORDS).flatMap(([id, w]) => Object.entries(LEVELS).filter(([l, name]) => !script.includes(`. ${w.name}\n`) || !w[l] || !script.includes(`- ${name}: ${w[l]}\n`)).map(([l]) => id + " " + l));
ok(!off.length && Object.keys(WORDS).length === 13, `the words are the script's ${off}`);
const b = await chromium.launch(), from = pathToFileURL(join(lab, "microbiome-levels.html")).href;
async function cards(file, width, height){
  const page = await b.newPage({ viewport: { width, height }, hasTouch: width < 900 }), errors = []; page.on("pageerror", e => errors.push(e.message)); await page.goto(from);
  for (const level in LEVELS){
    await page.check(`[value=${level}]`); await page.click(`[data-file=${file}]`); await page.waitForSelector("iframe.on"); const f = page.frames().find(f => f.url().endsWith(`/${file}.html`)); await page.waitForTimeout(150);
    const out = await f.evaluate(([words, level]) => { const box = q => document.querySelector(q).getBoundingClientRect(), wide = innerWidth >= 900, cut = [], other = [], card = document.querySelector(".ride-card");
      const whole = () => card.scrollHeight <= card.clientHeight + 1 && box(".ride-text").bottom <= (wide ? innerHeight : box(".ride-line").top + 1) && box("[data-do=play]").bottom <= innerHeight && box(".ride-sheet").top >= 0;
      trip.stops.forEach((s, i) => { __ride.go(i); if (!whole()) cut.push(`${s.id} (${card.scrollHeight - card.clientHeight} px)`); if (document.querySelector(".ride-text").textContent !== words[s.id][level] || !document.querySelector(".ride-where").textContent.endsWith(words[s.id].name)) other.push(s.id); });
      return { cut, other, stops: trip.stops.length, sheet: Math.round(100 * box(".ride-sheet").height / innerHeight), wide: document.documentElement.scrollWidth <= innerWidth }; }, [WORDS, level]);
    ok(out.stops === RIDES[file] && !out.other.length, `${file}, ${level}: the cards have its words ${out.other}`); ok(!out.cut.length && out.wide, `${file}, ${width} × ${height}, ${level}: every card is whole, the sheet takes ${out.sheet}% of the height ${out.cut}`);
    if (DIR){ await page.waitForTimeout(400); await page.screenshot({ path: join(DIR, `levels-${file}-${width}-${level}.png`) }); }
    await f.click(".ride-close"); await page.waitForFunction(() => !document.querySelector(".ride-dlg[open], iframe"));
  }
  ok(!errors.length, `${file}, ${width} × ${height}: no errors ${errors.slice(0, 2)}`); await page.close();
}
{ // opened by itself, a ride has the high school words
  const page = await b.newPage(); for (const file in RIDES){ await page.goto(pathToFileURL(join(lab, `rides/gut/${file}.html`)).href); const own = await page.evaluate(() => STOPS); ok(Object.entries(own).every(([id, [name, text]]) => WORDS[id].name === name && WORDS[id].hs === text), `${file}: its own words are the high school ones`); } await page.close(); }
const jobs = Object.keys(RIDES).flatMap(file => [[1280, 800], [390, 844], [844, 390]].map(s => () => cards(file, ...s)));
await Promise.all([0, 1, 2].map(async () => { for (let j; j = jobs.shift();) await j().catch(e => ok(false, String(e.stack || e).slice(0, 500))); }));
await b.close(); console.log(fails ? `${fails} failed` : "all passed"); process.exit(fails ? 1 : 0);
