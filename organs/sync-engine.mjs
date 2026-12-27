#!/usr/bin/env node
/* Copies the shared blocks from organs/_template.html into the other pages:
     ORGAN ENGINE CSS / JS    → every other organs/*.html page, and the explore/*.html
                                pages built on the engine (those that carry its blocks)
     EXPORT ENGINE CSS / JS   → every organ page and ../index.html (the Export menu)
     REPORTER CSS / JS        → every organ page and ../index.html ("Report a problem")
     GUIDE CSS / JS           → every organ page and ../index.html (the guide, Simple and Full)
     CALM CSS / JS            → every organ page (the calm page: header, On this page, folds)
     FOCUS CSS / JS           → every organ page (focus mode while a scenario is on)
     UNITS JS                 → every organ page and ../index.html (SI or US units on screen), in a
                                <script> of its own in the head, before the page's first <style>
   so all pages run the same engine, the same Export menu, the same report form and the same guide.
   It also writes organs/guide-paths.json, with a map of every page id to its file (pages)
   and of every page to its questions (questions, from the hub), into
   <script type="application/json" id="guide-paths"> on every organ page and ../index.html.
   ("Every organ page" includes the explore/*.html pages built on the engine.)
     node organs/sync-engine.mjs           update the pages
     node organs/sync-engine.mjs --check   only list pages that are out of date (exit 1)
   An organ page missing EXPORT or REPORTER blocks gets them added: EXPORT after its
   ORGAN ENGINE blocks, REPORTER CSS after EXPORT ENGINE CSS and REPORTER JS in its own
   <script> just before the ORGAN ENGINE JS one. GUIDE, CALM and FOCUS CSS go in a <style> of
   their own before the page's first one, and GUIDE, CALM and FOCUS JS each in a <script> of its
   own just before </body>, after the page's own scripts, with the guide paths before them.
   No dependencies. */
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dir = dirname(fileURLToPath(import.meta.url));
const check = process.argv.includes("--check");
const ORGAN = ["ORGAN ENGINE CSS", "ORGAN ENGINE JS"], EXPORT = ["EXPORT ENGINE CSS", "EXPORT ENGINE JS"], REPORTER = ["REPORTER CSS", "REPORTER JS"];
const UNITS = ["UNITS JS"], GUIDE = ["GUIDE CSS", "GUIDE JS"], CALM = ["CALM CSS", "CALM JS", "FOCUS CSS", "FOCUS JS"];
const re = k => new RegExp(`(/\\* ===== ${k} · BEGIN[^\\n]*\\n)([\\s\\S]*?)(/\\* ===== ${k} · END ===== \\*/)`);
const begin = k => `/* ===== ${k} · BEGIN`;
const end = k => `/* ===== ${k} · END ===== */`;

const template = readFileSync(join(dir, "_template.html"), "utf8");
const source = Object.fromEntries([...ORGAN, ...EXPORT, ...REPORTER, ...UNITS, ...GUIDE, ...CALM].map(k => {
  const m = template.match(re(k));
  if (!m) throw new Error(`_template.html has no ${k} block`);
  return [k, m[0]];
}));

/* where a missing block goes, relative to a block the page already has */
function insert(out, k){
  if (k.startsWith("EXPORT")){
    const twin = k.replace("EXPORT", "ORGAN");
    if (out.includes(end(twin))) return out.replace(end(twin), () => end(twin) + "\n" + source[k]);
  }
  if (k === "REPORTER CSS" && out.includes(end("EXPORT ENGINE CSS")))
    return out.replace(end("EXPORT ENGINE CSS"), () => end("EXPORT ENGINE CSS") + "\n" + source[k]);
  if (k === "REPORTER JS"){
    const i = out.indexOf(begin("ORGAN ENGINE JS")), s = i < 0 ? -1 : out.lastIndexOf("<script>", i);
    if (s >= 0) return out.slice(0, s) + "<script>\n" + source[k] + "\n</script>\n" + out.slice(s);
  }
  if (k === "UNITS JS"){   /* in the head, before the page's first style, so page scripts can call Units */
    const s = out.indexOf("<style>");
    if (s >= 0) return out.slice(0, s) + "<script>\n" + source[k] + "\n</script>\n" + out.slice(s);
  }
  if (k === "GUIDE CSS"){
    const s = out.indexOf("<style>");
    if (s >= 0) return out.slice(0, s) + "<style>\n" + source[k] + "\n</style>\n" + out.slice(s);
  }
  if (k === "CALM CSS" || k === "FOCUS CSS"){
    const after = end(k === "CALM CSS" ? "GUIDE CSS" : "CALM CSS");
    if (out.includes(after)) return out.replace(after, () => after + "\n" + source[k]);
  }
  if (k === "GUIDE JS"){
    const s = out.lastIndexOf("</body>");
    if (s >= 0) return out.slice(0, s) + "<script>\n" + source[k] + "\n</script>\n" + out.slice(s);
  }
  if (k === "CALM JS" || k === "FOCUS JS"){
    const i = out.indexOf(end(k === "CALM JS" ? "GUIDE JS" : "CALM JS")), s = i < 0 ? -1 : out.indexOf("</script>", i);
    if (s >= 0) return out.slice(0, s + 9) + "\n<script>\n" + source[k] + "\n</script>" + out.slice(s + 9);
  }
  return null;
}

/* the guide's paths, and where each page is, as one JSON block on every page that runs the guide */
const PAGES = Object.fromEntries([["organs", dir], ["explore", join(dir, "..", "explore")]].flatMap(([d, p]) =>
  readdirSync(p).filter(f => f.endsWith(".html") && !f.startsWith("_") && f !== "questions.html").sort().map(f => [f.slice(0, -5), `${d}/${f}`])));
/* every page's name and question ids, for the Guide panel's count, from the hub (run explore/sync-questions.mjs first if
   questions changed): { page: [name, id, id…] } */
const HUBQ = JSON.parse(readFileSync(join(dir, "..", "explore", "questions.html"), "utf8").match(/<script type="application\/json" id="questions">([\s\S]*?)<\/script>/)[1]);
const QUESTIONS = Object.fromEntries(HUBQ.map(p => [p.page, [p.name, ...p.questions.map(q => q.id)]]));
const guideJSON = JSON.stringify({ ...JSON.parse(readFileSync(join(dir, "guide-paths.json"), "utf8")), pages: PAGES, questions: QUESTIONS }).replace(/</g, "\\u003c");
const guideTag = `<script type="application/json" id="guide-paths">${guideJSON}</script>`;
function guidePaths(out){
  const re = /^<script type="application\/json" id="guide-paths">.*<\/script>$/m;   /* its own line, not a mention in a comment */
  if (re.test(out)) return out.replace(re, () => guideTag);
  const i = out.indexOf(begin("GUIDE JS")), s = i < 0 ? -1 : out.lastIndexOf("<script>", i);
  return s < 0 ? out : out.slice(0, s) + guideTag + "\n" + out.slice(s);
}

const pages = [
  ...readdirSync(dir).filter(f => f.endsWith(".html") && f !== "_template.html").map(f => ({ name: f, path: join(dir, f), blocks: [...ORGAN, ...EXPORT, ...REPORTER, ...UNITS, ...GUIDE, ...CALM] })),
  /* cross-organ explorations built from the template (explore/questions.html has no engine) */
  ...readdirSync(join(dir, "..", "explore")).filter(f => f.endsWith(".html") && readFileSync(join(dir, "..", "explore", f), "utf8").includes(begin("ORGAN ENGINE JS")))
    .map(f => ({ name: "../explore/" + f, path: join(dir, "..", "explore", f), blocks: [...ORGAN, ...EXPORT, ...REPORTER, ...UNITS, ...GUIDE, ...CALM] })),
  { name: "../index.html", path: join(dir, "..", "index.html"), blocks: [...EXPORT, ...REPORTER, ...UNITS, ...GUIDE] }
];

let stale = 0;
for (const { name, path, blocks } of pages){
  const html = readFileSync(path, "utf8");
  let out = html;
  for (const k of blocks){
    if (re(k).test(out)){ out = out.replace(re(k), () => source[k]); continue; }
    const added = insert(out, k);
    if (added != null){ out = added; continue; }
    console.warn(`${name}: no ${k} block, skipped`);
  }
  out = guidePaths(out);
  if (out === html){ console.log(`${name}: up to date`); continue; }
  stale++;
  if (check) console.log(`${name}: shared blocks out of date`);
  else { writeFileSync(path, out); console.log(`${name}: shared blocks updated`); }
}
if (check && stale) process.exit(1);
