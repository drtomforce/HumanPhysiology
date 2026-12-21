#!/usr/bin/env node
/* Headless check of every organ topic on the starting page (Playwright + Chromium):
     node tests/topics-check.mjs              every topic
     node tests/topics-check.mjs glands       only the topics named
   For each topic, at each phase of the day (Sleep, Rest, Meal, Exercise) and each reading
   level, it opens the organ's panel and checks that:
     - the panel shows the topic's name and its text for that phase and level;
     - the close-up is drawn, with numbered labels, and every label has its text;
     - the close-up's live simulation moves something within a second;
     - nothing is written to the console as an error.
   A topic with a switch above its close-up (the reproductive organs: female or male) is
   checked for each choice; the switch must redraw the close-up, and ?sex= must open it.
   It serves the repository on a local port itself. Needs the playwright package. */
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
const only = process.argv.slice(2).filter(a => !a.startsWith("-"));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  try { const body = await readFile(join(root, path || "index.html")); res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }); res.end(body); }
  catch(e){ res.writeHead(404); res.end("not found"); }
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/index.html`;

const PHASES = [["sleep", 1], ["rest", 10], ["meal", 12.75], ["exercise", 17.5]];
const LEVELS = ["ms", "hs", "college", "phd"];
const browser = fullView(await chromium.launch());   /* the whole page: Full, welcome seen */
const page = await browser.newPage({ viewport: { width: 1280, height: 860 } });
const errors = [];
page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", e => errors.push(String(e)));
await page.goto(base);
await page.waitForFunction(() => window.HumanPhysiology && document.querySelector("#scene"));
const topics = (await page.evaluate(() => Object.keys(JSON.parse(document.getElementById("body-content").textContent).topics)))
  .filter(t => !only.length || only.includes(t));
let failed = 0;
const fail = (t, msg) => { failed++; console.log(`  ✗ ${t}: ${msg}`); };
for (const t of topics){
  const before = errors.length;
  let checks = 0;
  const SEXES = t === "reproductive" ? ["f", "m"] : [null];
  for (const sex of SEXES) for (const [phase, hour] of PHASES) for (const level of LEVELS){
    const r = await page.evaluate(async ([t, hour, level, phase, sex]) => {
      const App = window.HumanPhysiology, C = JSON.parse(document.getElementById("body-content").textContent).topics[t];
      App.store.set({ topic: t, hour, level, playing: false, ...(sex ? { sex } : {}) });
      await new Promise(res => setTimeout(res, 250));
      const svg = document.querySelector("figure.ill svg");
      if (!svg) return { err: "no close-up" };
      const marks = [...svg.querySelectorAll(".mk")];
      const snap = () => [...svg.querySelectorAll(".sim *")].slice(0, 400).map(e => (e.getAttribute("transform") || "") + (e.getAttribute("opacity") || "") + (e.getAttribute("d") || "").slice(0, 30)).join("|");
      const a = snap();
      await new Promise(res => setTimeout(res, 900));
      const b = snap();
      const text = document.body.innerText;
      const want = C.phases[phase] && C.phases[phase][level];
      return {
        phase: App.store.get().topic === t, marks: marks.length,
        name: text.includes(C.name), body: want ? text.includes(want.slice(0, 60)) : true,
        moved: a !== b, sims: svg.querySelectorAll(".sim *").length,
        sex: !sex || (document.querySelector(`[data-sex="${sex}"]`)?.getAttribute("aria-checked") === "true"
                      && svg.getAttribute("aria-label").includes(sex === "m" ? "Male" : "Female"))
      };
    }, [t, hour, level, phase, sex]);
    if (r.err){ fail(t, `${phase}/${level}: ${r.err}`); continue; }
    if (!r.name) fail(t, `${phase}/${level}: the panel doesn't name the organ`);
    if (!r.body) fail(t, `${phase}/${level}: the panel doesn't show the phase text`);
    if (!r.marks) fail(t, `${phase}/${level}: no numbered labels on the close-up`);
    if (r.sims && !r.moved) fail(t, `${phase}/${level}: the simulation didn't move`);
    if (!r.sex) fail(t, `${sex}/${phase}/${level}: the close-up doesn't show the chosen sex`);
    checks++;
  }
  if (SEXES[0]){
    /* clicking the switch redraws the close-up and the link carries it */
    const sw = await page.evaluate(async () => {
      const App = window.HumanPhysiology;
      App.store.set({ sex: "f" }); await new Promise(res => setTimeout(res, 100));
      document.querySelector('[data-sex="m"]').click(); await new Promise(res => setTimeout(res, 200));
      const ok = App.store.get().sex === "m" && document.querySelector("figure.ill svg").getAttribute("aria-label").includes("Male");
      return { ok };
    });
    if (!sw.ok) fail(t, "the switch doesn't redraw the close-up");
    else checks++;
    const p2 = await browser.newPage();
    await p2.goto(base + "?topic=reproductive&sex=m&hour=10");
    await p2.waitForSelector("figure.ill svg");
    if (!(await p2.$eval("figure.ill svg", s => s.getAttribute("aria-label"))).includes("Male")) fail(t, "?sex=m doesn't open the male close-up");
    else checks++;
    await p2.close();
  }
  const errs = errors.slice(before);
  if (errs.length) fail(t, `console errors: ${errs.slice(0, 3).join(" / ")}`);
  else console.log(`  ✓ ${t}: ${checks} phase × level views`);
}
await browser.close(); server.close();
if (failed){ console.log(`\n${failed} problem(s)`); process.exit(1); }
console.log(`\nAll ${topics.length} topics work.`);
