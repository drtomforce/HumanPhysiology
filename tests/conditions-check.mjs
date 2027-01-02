#!/usr/bin/env node
/* Headless check of the body view's conditions (CONDS in index.html, ?cond=<id>), with Playwright + Chromium:
     node tests/conditions-check.mjs
   It checks that:
     - every channel is a finite number in every condition at every quarter of an hour, relative ones stay within
       0–1, and the vital signs don't jump (compared with the healthy day's own steepest quarter of an hour);
     - each condition moves the channels its text names, by about the amounts it gives, and nothing changes in the
       healthy day;
     - a condition with no run spends 17:00–18:15 at rest, with the run's button and tab switched off, and the
       step and heat journeys bring the healthy body back;
     - heat lost stays within a tenth of heat made where the condition is steady, and heat is stored in the heat-stroke run;
     - every condition has its text at four levels, a Watch line, and a line for the body systems at two levels;
     - picking one in the panel shows its card, its name by the clock, its readings beside the healthy ones, the
       arrows in the vitals and the live system's line; the ECG trace is lifted only in the heart attack; the
       name by the clock takes it off again;
     - the address and a settings file keep it, an unknown id is ignored, and its link opens the organ's page with
       that condition set;
     - in Simple and at a phone's size the card fits, and the page raises no errors. */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { fullView } from "./full-view.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
process.env.LANG = "en_GB.UTF-8";   /* the browser in the site's own setting: an en-US one would show US units (UNITS JS) */
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  try { const body = await readFile(join(root, path || "index.html")); res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }); res.end(body); }
  catch(e){ res.writeHead(404); res.end("not found"); }
}).listen(0);
const site = `http://127.0.0.1:${server.address().port}/`, base = site + "index.html";

let failed = 0;
const ok = (cond, msg) => { if (cond) console.log(`  ✓ ${msg}`); else { failed++; console.log(`  ✗ ${msg}`); } };
const browser = fullView(await chromium.launch());
const page = await (await browser.newContext({ viewport: { width: 1400, height: 860 } })).newPage();
const errors = [];
page.on("pageerror", e => errors.push(e.message));
const ready = p => p.waitForFunction(() => window.HumanPhysiology && document.querySelector("[data-cond]"));
await page.goto(base + "?level=hs&hour=12&live=circulatory");
await ready(page);

/* ---------- the model ---------- */
console.log("The model");
const M = await page.evaluate(() => {
  const { Physio, CONDS } = HumanPhysiology, out = { bad: [], jumps: [], at: {}, ids: CONDS.map(c => c.id), noRun: CONDS.filter(c => c.noRun).map(c => c.id) };
  const flat = p => { const o = {}; for (const k in p){ if (typeof p[k] === "number") o[k] = p[k]; else if (k === "flow") for (const f in p.flow) o["flow." + f] = p.flow[f]; } return o; };
  const REL = ["insulin", "glucagon", "cortisol", "adrenaline", "adh", "renin", "il6", "vagal", "sympathetic", "nodeTraffic", "goose", "bladder", "glycogen"];
  const day = c => Array.from({ length: 97 }, (_, i) => flat(Physio.at(i / 4, c)));
  const H = day(null), steep = {};
  for (const k in H[0]) steep[k] = Math.max(...H.slice(1).map((r, i) => Math.abs(r[k] - H[i][k])));
  for (const c of CONDS){
    const D = day(c);
    D.forEach((r, i) => {
      for (const k in H[0]) if (!Number.isFinite(r[k])) out.bad.push(`${c.id} ${k} at ${i / 4}`);
      for (const k of REL) if (r[k] < 0 || r[k] > 1) out.bad.push(`${c.id} ${k} = ${r[k]} at ${i / 4}`);
      for (const k of ["heartRate", "sbp", "coreTemp", "glucose", "spo2", "breathRate"]) if (i && Math.abs(r[k] - D[i - 1][k]) > (k === "coreTemp" ? 3 : 1.6) * steep[k] + .01)   /* heat stroke warms the core faster than any healthy hour: ~4 °C an hour, as in the skin page's model */
        out.jumps.push(`${c.id} ${k} at ${i / 4}`);
    });
    out.at[c.id] = Object.fromEntries([3, 12, 17.5, 18, 22].map(h => [h, { ...flat(Physio.at(h, c)), phase: Physio.at(h, c).phase }]));
  }
  out.at.healthy = Object.fromEntries([3, 12, 17.5, 18, 22].map(h => [h, { ...flat(Physio.at(h, null)), phase: Physio.at(h, null).phase }]));
  return out;
});
const at = (id, h, k) => M.at[id][h][k], up = (id, h, k) => at(id, h, k) - at("healthy", h, k);
const near = (v, lo, hi) => v >= lo && v <= hi;
ok(!M.bad.length, `every channel is a number in range, all day, in ${M.ids.length} conditions ${M.bad.slice(0, 4)}`);
ok(!M.jumps.length, `no sudden jumps ${M.jumps.slice(0, 4)}`);
ok(near(at("asthma", 12, "paco2"), 33, 35) && near(at("asthma", 12, "pao2"), 72, 80) && near(at("asthma", 12, "spo2"), 94, 96), "asthma: low CO₂, PaO₂ ~76 mmHg, saturation ~95%");
ok(up("asthma", 12, "breathRate") > 6 && at("asthma", 12, "tidalVol") < 450 && near(at("asthma", 12, "ve") / at("healthy", 12, "ve"), 1.25, 1.4) && at("asthma", 12, "heartRate") < 110, "asthma: quicker, smaller breaths, more air a minute, pulse below 110");
ok(near(at("infarct", 12, "co") / at("healthy", 12, "co"), .83, .92) && near(at("infarct", 12, "strokeVol") / at("healthy", 12, "strokeVol"), .62, .7) && up("infarct", 12, "svo2") < -4, "heart attack: output ~10–15% down, stroke volume a third down, venous saturation down");
ok(near(up("infarct", 12, "sbp"), -16, -12) && up("infarct", 12, "skinFlow") < -.1 && up("infarct", 12, "lactate") > .5, "heart attack: pressure ~14 mmHg down, pale skin, lactate up");
ok(near(at("dehydration", 12, "urineOsm"), 1000, 1100) && [3, 12, 18].every(h => at("dehydration", h, "urineFlow") < .5) && up("dehydration", 12, "heartRate") > 7, "dehydration: a small, strong urine all day, and a faster heart");
ok(near(up("dehydration", 18, "coreTemp"), .3, .6) && up("dehydration", 12, "coreTemp") < .25, "dehydration: a hotter run");
ok(at("heatstroke", 18, "coreTemp") > 40 && near(at("heatstroke", 18, "skinFlow"), 3.5, 4) && at("heatstroke", 17.5, "sweatRate") > 1.6 && near(up("heatstroke", 18, "heartRate"), 15, 25), "heat stroke: core above 40 °C after the run, skin flow nearly 4 L/min");
ok(up("heatstroke", 18, "sbp") < -12 && at("heatstroke", 18, "flow.gut") < .8 * at("healthy", 18, "flow.gut") && near(up("heatstroke", 18, "paco2"), -6.5, -3), "heat stroke: pressure sags, the gut goes short, CO₂ blown off");
ok(near(up("cold", 12, "coreTemp"), -.25, 0) && near(at("cold", 12, "skinTemp"), 27.5, 29.5) && near(at("cold", 12, "heatMade") / at("healthy", 12, "heatMade"), 1.6, 2), "cold day: skin ~28 °C, core within 0.25 °C, shivering nearly doubles the heat made");
ok(near(up("bleed", 12, "sbp"), -24, -20) && near(up("bleed", 12, "dbp"), -11, -9) && near(at("bleed", 12, "co"), 2.9, 3.2) && at("bleed", 12, "strokeVol") < 30, "a heavy bleed: the pulse pressure narrows, output ~3 L/min on a stroke volume under 30 mL");
ok(up("bleed", 12, "svo2") < -15 && up("bleed", 12, "lactate") > 1.2 && at("bleed", 12, "urineFlow") < .35 && at("bleed", 12, "skinFlow") < .4 * at("healthy", 12, "skinFlow") && Math.abs(up("bleed", 12, "spo2")) < 1, "a heavy bleed: venous saturation and urine down, the skin shut off, arterial saturation held");
ok(near(at("dka", 12, "glucose") / 18, 17, 20) && near(at("dka", 3, "glucose") / 18, 16, 19) && at("dka", 12, "insulin") < .02 && at("dka", 12, "glucagon") > .6, "ketoacidosis: glucose 17\u201320 mmol/L day and night, almost no insulin, glucagon high");
ok(near(at("dka", 12, "paco2"), 23, 25) && at("dka", 12, "tidalVol") > 800 && up("dka", 12, "breathRate") > 8 && at("dka", 12, "ve") / at("healthy", 12, "ve") > 2.5, "ketoacidosis: Kussmaul breathing, deep as well as fast, takes CO\u2082 to ~24 mmHg");
ok(at("dka", 12, "urineFlow") > 1.7 * at("healthy", 12, "urineFlow") && at("dka", 12, "urineOsm") < 600 && at("dka", 12, "adh") > .8 && at("dka", 12, "gfr") < .75 * at("healthy", 12, "gfr") && at("dka", 12, "co") < at("healthy", 12, "co"), "ketoacidosis: an osmotic diuresis against a high ADH, with a lower GFR and output");
ok(up("cold", 12, "sbp") > 10 && up("cold", 12, "urineFlow") > .1 && at("cold", 12, "goose") > .9 && Math.abs(up("cold", 17.5, "vo2")) < 20 && Math.abs(up("cold", 3, "skinTemp")) < .01, "cold day: pressure and urine up, goosebumps, no shivering in the run, a healthy night");
const lost = (id, h) => ["heatRad", "heatConv", "heatEvap", "heatResp"].reduce((a, k) => a + at(id, h, k), 0) / at(id, h, "heatMade");
ok(["bleed", "dka"].every(id => near(lost(id, 12), .9, 1.1) && near(lost(id, 18), .9, 1.1)), `heat lost \u00f7 made in a bleed ${lost("bleed", 12).toFixed(2)} and in ketoacidosis ${lost("dka", 12).toFixed(2)}`);
ok(near(lost("cold", 12), .9, 1.1) && near(lost("cold", 18), .9, 1.1) && near(lost("heatstroke", 12), .9, 1.1) && lost("heatstroke", 17.5) < .92, `heat lost ÷ made: cold ${lost("cold", 12).toFixed(2)} and ${lost("cold", 18).toFixed(2)} in the run, hot ${lost("heatstroke", 12).toFixed(2)} and ${lost("heatstroke", 17.5).toFixed(2)} (stored) in the run`);
ok(M.noRun.join() === "asthma,infarct,bleed,dka" && M.noRun.every(id => at(id, 17.5, "phase") === "rest" && at(id, 17.5, "vo2") < 350 && at(id, 17.5, "cadence") === 0), "too ill to run: 17:30 is spent at rest");
ok(["dehydration", "heatstroke", "cold"].every(id => at(id, 17.5, "phase") === "exercise"), "the others still run");

/* ---------- the text ---------- */
console.log("The text");
const T = await page.evaluate(() => JSON.parse(document.getElementById("body-content").textContent).conditions);
const systems = ["circulatory", "nervous", "endocrine", "respiratory", "digestive", "urinary", "immune", "musculoskeletal", "integumentary"];
for (const id of M.ids){
  const t = T[id] || {};
  ok(["name", "blurb", "note", "ms", "hs", "college", "phd"].every(k => t[k]) && /^Watch /.test(t.look || "") && systems.every(s => t.systems?.[s]?.ms && t.systems[s].college), `${id}: four levels, a Watch line, nine systems`);
}

/* ---------- the page ---------- */
console.log("The page");
const store = patch => page.evaluate(p => HumanPhysiology.store.set(p), patch);
const ecgHigh = () => page.evaluate(() => { const c = document.getElementById("ecg"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data, mid = [];
  for (let x = 0; x < c.width; x++) for (let y = 0; y < c.height; y++) if (d[4 * (y * c.width + x) + 3] > 120){ mid.push(y / c.height); break; }
  return mid.reduce((a, b) => a + b, 0) / mid.length; });
await page.waitForTimeout(2500);
const flatEcg = await ecgHigh(), smile = await page.getAttribute("#s-mouth", "d");
for (const id of M.ids){
  await store({ cond: null, hour: 12, playing: false, live: "circulatory" });
  await page.click(`#panel [data-cond="${id}"]`);
  await page.waitForTimeout(250);
  const r = await page.evaluate(() => ({ s: HumanPhysiology.store.get(), h: document.querySelector(".cond-card h3")?.textContent, rows: [...document.querySelectorAll(".cond-rows li")].map(l => l.textContent),
    pill: document.getElementById("condPill").hidden ? "" : document.getElementById("condPill").textContent.trim(), marks: document.querySelectorAll(".vt-val.up, .vt-val.down").length,
    does: document.querySelector(".sys-card .cond-does")?.textContent || "", note: document.getElementById("mNote").textContent, now: HumanPhysiology.bodyNow(HumanPhysiology.store.get()),
    href: document.querySelector(".cond-card .deep-link").getAttribute("href"), run: document.querySelector('.sched [data-at="17.5"]').disabled, focus: document.activeElement.className }));
  ok(r.s.cond === id && r.h === T[id].name && r.pill === T[id].name && r.note === T[id].note, `${id}: its card, its name by the clock and its note`);
  ok(r.rows.length >= 8 && r.rows.some(t => /▲/.test(t)) && r.rows.every(t => /healthy|as in health/.test(t) && !/NaN|undefined/.test(t)) && r.marks >= 2, `${id}: ${r.rows.length} readings beside the healthy ones, ${r.marks} arrows in the vitals`);
  ok(r.does.includes(T[id].systems[r.s.live].ms.slice(0, 30)) && r.now.includes(T[id].name) && r.focus === "cond-card", `${id}: the ${r.s.live} line, the figure's description, and the focus on the card`);
  ok(r.run === M.noRun.includes(id), `${id}: the run's button is ${r.run ? "off" : "on"}`);
  const p = await browser.newPage(); let err = ""; p.on("pageerror", e => err = e.message);
  await p.goto(site + r.href); await p.waitForTimeout(700);
  ok(!err && await p.evaluate(() => OrganPage.changed ? OrganPage.changed() : !!document.querySelector(".op-alter [data-alt-reset]")), `${id}: ${r.href.split("?")[0]} opens with it set`);
  await p.close();
}
await store({ cond: "infarct", hour: 12 });
await page.waitForTimeout(2500);
const highEcg = await ecgHigh();
ok(highEcg < flatEcg - .04, `the ECG trace is lifted in the heart attack (mean height ${flatEcg.toFixed(2)} → ${highEcg.toFixed(2)} from the top)`);
ok(await page.getAttribute("#s-mouth", "d") !== smile, "the face stops smiling, with the clock standing still");
await page.click("#condPill");
await page.waitForTimeout(150);
ok(await page.evaluate(() => HumanPhysiology.store.get().cond === null && !document.querySelector(".cond-card") && !document.querySelector(".vt-val.up, .vt-val.down") && document.getElementById("condPill").hidden), "the name by the clock takes it off");
ok(await page.getAttribute("#s-mouth", "d") === smile, "and the smile is back");

await store({ cond: "asthma", topic: "lungs", hour: 12 });
await page.waitForTimeout(300);
ok(await page.evaluate(() => /Asthma attack/.test(document.querySelector(".cond-does").textContent) && /Asthma attack/.test(document.querySelector(".crumb .when").textContent) && document.querySelector('.tabs [data-phase="exercise"]').disabled), "an organ's panel names it, and its Exercise tab is off");
await page.click(".cond-does [data-cond]");
ok(await page.evaluate(() => HumanPhysiology.store.get().cond === null && HumanPhysiology.store.get().topic === "lungs"), "and takes it off without closing the organ");

for (const [live, attr] of [["musculoskeletal", "data-step"], ["integumentary", "data-heat"]]){
  await store({ topic: null, cond: "infarct", hour: 12, live, shown: { circulatory: true, [live]: true } });
  await page.click(`.sys-card [${attr}]`);
  await page.waitForTimeout(300);
  ok(await page.evaluate(() => { const s = HumanPhysiology.store.get(); return s.cond === null && (s.step || s.heat) && /healthy again/.test(document.getElementById("textWait").textContent); }), `${attr.slice(5)} journey: the run is back, and the page says so`);
  await page.click("#backBtn");
}
await store({ cond: "dehydration", live: "circulatory" });
await page.click(".sys-card [data-follow]");
await page.waitForTimeout(300);
ok(await page.evaluate(() => HumanPhysiology.store.get().cond === "dehydration" && /Dehydration/.test(document.querySelector(".crumb .when").textContent)), "a red cell's journey keeps the condition and names it");
await page.click("#backBtn");

/* ---------- links and settings ---------- */
console.log("Links and settings");
await store({ cond: "cold", hour: 15 });
await page.waitForTimeout(1300);
ok(new URL(page.url()).searchParams.get("cond") === "cold", "the address has it");
await page.goto(page.url()); await ready(page);
ok(await page.evaluate(() => HumanPhysiology.store.get().cond === "cold" && !!document.querySelector(".cond-card")), "and reopens it");
ok(await page.evaluate(() => { const t = Exporter.data(); const i = t[0].columns.indexOf("Mean skin temperature (°C)"); return t[0].rows[0][i] < 30; }), "the exported curves follow it");
await page.goto(base + "?cond=nonsense"); await ready(page);
ok(await page.evaluate(() => HumanPhysiology.store.get().cond === null), "an unknown id is ignored");

/* ---------- Simple, and a phone ---------- */
console.log("Simple and a phone");
for (const [what, size] of [["Simple", { width: 1280, height: 800 }], ["a phone", { width: 390, height: 844 }]]){
  const ctx = await browser.newContext({ viewport: size, hasTouch: size.width < 500, isMobile: size.width < 500 });
  await ctx.addInitScript(() => { if (!sessionStorage.getItem("t")){ sessionStorage.setItem("t", "1"); localStorage.setItem("hp.guide", JSON.stringify({ seen: true, view: "simple" })); } });
  const p = await ctx.newPage(); p.on("pageerror", e => errors.push(e.message));
  await p.goto(base + "?hour=18&cond=heatstroke"); await ready(p); await p.waitForTimeout(500);
  const r = await p.evaluate(() => { const c = document.querySelector(".cond-card").getBoundingClientRect(), b = document.getElementById("condPill").getBoundingClientRect();
    return { calm: document.documentElement.classList.contains("calm"), fits: c.left >= 0 && c.right <= innerWidth && document.documentElement.scrollWidth <= innerWidth,
      rows: [...document.querySelectorAll(".cond-rows li > *")].every(e => e.scrollWidth <= e.clientWidth + 1 || getComputedStyle(e).display === "inline"), pill: b.width > 40 && b.left >= 0 && b.right <= innerWidth }; });
  ok(r.calm && r.fits && r.rows && r.pill, `${what}: the card, its readings and the name by the clock fit`);
  await ctx.close();
}
ok(!errors.length, `no page errors ${errors.slice(0, 3)}`);
await browser.close(); server.close();
console.log(failed ? `\n${failed} check(s) failed.` : "\nAll checks passed.");
process.exit(failed ? 1 : 0);
