/* Builds the lab's copies of the live pages with the guide added (IMPROVEMENTS.md §10).
     node lab/build.mjs          write lab/index.html and lab/<id>.html for every organ and explore page
     node lab/build.mjs --check  exit 1 if any is stale
   The copies are never edited by hand: change index.html, organs/*.html, explore/*.html,
   lab/guide.js, lab/guide.css, lab/guide-paths.json, lab/organ.js, lab/organ.css,
   lab/focus.js, lab/focus.css or lab/page-hints.json, then run this again.
   - Organ pages also get lab/organ.js and lab/organ.css, the calm organ page (§10.3),
     and lab/focus.js and lab/focus.css, its focus mode (§10.3, §7.2).
   - lab/index.html gets <base href="../"> so every relative link, picture and
     URL in the body page still resolves from the site's root.
   - lab/<id>.html (organs/<id>.html, explore/<id>.html; not the template or the questions hub) sits at
     the same depth as organs/ and explore/, so its ../ links work as they are. No organ and explore
     ids clash. The map of live page → lab copy goes into each copy as #lab-pages, so guide.js
     keeps every link to a page with a lab copy inside the lab.
   - Nothing on the live site links here, and the sync scripts and tests read
     only organs/ and explore/, so the copies change nothing there. */
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const lab = dirname(fileURLToPath(import.meta.url)), root = join(lab, "..");
const paths = JSON.parse(readFileSync(join(lab, "guide-paths.json"), "utf8")); /* fails loudly if the JSON is broken */
const json = JSON.stringify(paths).replace(/</g, "\\u003c");
const hints = JSON.stringify(JSON.parse(readFileSync(join(lab, "page-hints.json"), "utf8"))).replace(/</g, "\\u003c");
const PAGES = [["organs", "organ"], ["explore", "explore"]].flatMap(([dir, kind]) =>
  readdirSync(join(root, dir)).filter(f => f.endsWith(".html") && !f.startsWith("_") && f !== "questions.html").sort()
    .map(f => ({ id: f.slice(0, -5), src: `${dir}/${f}`, kind })));
const MAP = JSON.stringify(Object.fromEntries([["index.html", "lab/index.html"], ...PAGES.map(p => [p.src, `lab/${p.id}.html`])]));
const NOTE = "<!-- Built by lab/build.mjs from the live page: do not edit. -->";

function build(src, { base, assets, page, kind, rootRel }){
  let s = readFileSync(join(root, src), "utf8");
  const head = s.indexOf("<head>"); if (head < 0) throw new Error(src + ": no <head>");
  const inHead = `\n${NOTE}\n${base ? `<base href="${base}">\n` : ""}<meta name="robots" content="noindex">\n<link rel="stylesheet" href="${assets}guide.css">${page !== "body" ? `\n<link rel="stylesheet" href="${assets}organ.css">\n<link rel="stylesheet" href="${assets}focus.css">` : ""}`;
  s = s.slice(0, head + 6) + inHead + s.slice(head + 6);
  const end = s.lastIndexOf("</body>"); if (end < 0) throw new Error(src + ": no </body>");
  const tail = `<script type="application/json" id="guide-paths">${json}</script>\n<script type="application/json" id="lab-pages">${MAP}</script>\n<script src="${assets}guide.js" data-page="${page}" data-kind="${kind}" data-root="${rootRel}"></script>\n`
    + (page !== "body" ? `<script type="application/json" id="page-hints">${hints}</script>\n<script src="${assets}organ.js"></script>\n<script src="${assets}focus.js"></script>\n` : "");
  return s.slice(0, end) + tail + s.slice(end);
}

const out = {
  "index.html": build("index.html", { base: "../", assets: "lab/", page: "body", kind: "body", rootRel: "" }),
  ...Object.fromEntries(PAGES.map(p => [`${p.id}.html`, build(p.src, { base: "", assets: "", page: p.id, kind: p.kind, rootRel: "../" })]))
};
const check = process.argv.includes("--check");
let stale = 0;
for (const [f, s] of Object.entries(out)){
  const p = join(lab, f);
  if (check){ if (!existsSync(p) || readFileSync(p, "utf8") !== s){ console.log(`stale: lab/${f}`); stale++; } }
  else { writeFileSync(p, s); console.log(`wrote lab/${f} (${(s.length / 1024).toFixed(0)} KB)`); }
}
if (check){ console.log(stale ? `${stale} stale: run node lab/build.mjs` : "lab copies are up to date"); process.exit(stale ? 1 : 0); }
