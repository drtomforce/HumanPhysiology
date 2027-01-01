#!/usr/bin/env node
/* Files for AI agents and search (IMPROVEMENTS.md §8), built from the pages' own JSON blocks, never by hand.

     node tools/build-agent-files.mjs           write them
     node tools/build-agent-files.mjs --check   exit 1, naming each file, if any is missing or stale

   Run it after changing any page's <script type="application/json"> blocks, adding a page, or editing
   organs/guide-paths.json. It writes:
     llms.txt               the map an agent reads first (llmstxt.org): what the site is, how its links work,
                            and where everything below is
     llms-full.txt          the body view's text as markdown, at all four reading levels
     llms-contents.txt      what every organ and explore page offers: sections, parts, scenarios with their
                            ids, prediction questions (each text/<page>.txt starts with its own part of it)
     llms-settings.txt      every control a link can set on those pages, with its values (tools/link-settings.json)
     text/<page>.txt        the same for each organ and explore page (markdown in .txt, so GitHub Pages
                            serves it as it is rather than turning it into HTML)
     data/<page>.json       the page's JSON blocks copied as they are, keyed by block id
     data/index.json        the pages, the files for each, and a short schema note
     data/guide.json        the guided paths (organs/guide-paths.json)
     sitemap.xml            every page and text file, for search engines
     skills/physiology-site-tutor.txt   the tutor skill (.claude/skills/physiology-site-tutor/SKILL.md) as it is
     skills/physiology-site-tutor.zip   the same, zipped as physiology-site-tutor/SKILL.md, to upload to Claude
                            (skills/index.html, the page that offers them, is written by hand)
     static/search-index.js what the Search window (static/search.js) looks through: pages, sections, parts, scenarios,
                            questions, journeys, tours, Hands-on experiments and glossary words
     search/<letter>.txt    the same entries by word, for AI agents that can fetch files but not run the page
     and, in index.html, the version number of static/body-text.js (the body's text beyond its first view)
     and, in each page's <head> between the AGENT LD markers, links to its text and data files and a JSON-LD
                            LearningResource.
   The pages are found the way fact-check/scan.mjs finds them, so a new organ or explore page is picked up
   without editing this file. */
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { BODY_TEXT, withBodyText } from "./page-html.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const CHECK = process.argv.includes("--check");
const SITE = "https://drtomforce.github.io/HumanPhysiology/";
const REPO = "https://github.com/drtomforce/HumanPhysiology";

/* the author's accounts, listed in llms.txt and llms-full.txt (README.md and index.html's header link them too) */
const SOCIAL = ["## Videos and social media", "",
  "- [YouTube, @DrTomForce](https://www.youtube.com/@DrTomForce/playlists): screen recordings of the site.",
  "- [Instagram, @drtomforce](https://www.instagram.com/drtomforce/): short Reels.",
  "- [TikTok, @drtomforce](https://www.tiktok.com/@drtomforce): short videos.", ""];
const LEVELS = [["ms", "Middle school"], ["hs", "High school"], ["college", "College"], ["phd", "PhD / MD"]];
const LEVEL_IDS = LEVELS.map(([id]) => id);
const PHASES = [["sleep", "Sleep"], ["rest", "Rest"], ["meal", "Meal"], ["exercise", "Exercise"]];
const PHASE_IDS = PHASES.map(([id]) => id);
/* the body's ride kinds (?ride=<kind>:<id>) where they differ from the content key that holds their text */
const RIDE_KIND = { journey: "follow", urine: "drop", cycleRide: "cycle" };
/* the rides' names as the body's menu gives them; a new ride falls back to its content key */
const RIDE_TITLE = { journey: "Follow a red blood cell", impulse: "Follow a nerve impulse", cascade: "Follow a hormone cascade",
  breath: "Follow a breath", bite: "Follow a bite", urine: "Follow a drop", infection: "Follow an infection", step: "Follow a step",
  heat: "Follow the heat", cycleRide: "Follow a cycle", calcium: "Follow calcium", platelet: "Follow a platelet to a cut",
  drug: "Follow a drug", redcell: "Follow an old red cell", light: "Follow light into the eye", sound: "Follow a sound" };

const read = p => readFileSync(join(root, p), "utf8");

/* ---------- the pages ---------- */
function pages(){
  const organs = readdirSync(join(root, "organs")).filter(f => f.endsWith(".html") && f !== "_template.html").sort();
  const explore = readdirSync(join(root, "explore")).filter(f => f.endsWith(".html") && read(`explore/${f}`).includes("ORGAN ENGINE JS · BEGIN")).sort();
  return [{ id: "body", path: "index.html", kind: "body" },
    ...organs.map(f => ({ id: f.slice(0, -5), path: `organs/${f}`, kind: "organ" })),
    ...explore.map(f => ({ id: f.slice(0, -5), path: `explore/${f}`, kind: "explore" }))]
    .map(p => ({ ...p, html: read(p.path) }))
    .map(p => ({ ...p, blocks: blocks(p) }));
}
function blocks(p){
  const out = {};
  const html = p.kind === "body" ? withBodyText(p.html) : p.html;   /* with the text kept in static/body-text.js */
  for (const m of html.matchAll(/<script type="application\/json" id="([^"]+)">([\s\S]*?)<\/script>/g)){
    if (m[1] === "guide-paths") continue;
    try { out[m[1]] = JSON.parse(m[2]); }
    catch (e){ console.error(`${p.path}: JSON block #${m[1]} does not parse: ${e.message}`); process.exit(2); }
  }
  return out;
}
const pageName = p => p.kind === "body" ? "The body through a day" : p.blocks["organ-meta"]?.name || p.id;
const pageBlurb = p => p.kind === "body"
  ? "A see-through human body runs through a healthy adult's 24-hour day, organ by organ and system by system, at the reading level you choose."
  : p.blocks["organ-meta"]?.blurb || "";
const textPath = p => p.kind === "body" ? "llms-full.txt" : `text/${p.id}.txt`;
const dataPath = p => `data/${p.id}.json`;

/* ---------- JSON → markdown ---------- */
/* keys that hold ids, settings, drawing or UI rather than text a reader is meant to read */
const SKIP = new Set(["id", "ids", "params", "watch", "starter", "group", "groups", "scenario", "background", "related",
  "systems", "see", "href", "x", "y", "dx", "dy", "w", "h", "r", "col", "color", "colour", "match", "stats", "mainTopic",
  "kicker", "pins", "unit", "units", "min", "max", "step", "value", "default", "path", "at", "pos", "anchor", "icon"]);
const TITLE_KEYS = ["title", "name", "label", "nav", "term"];
const squash = s => String(s).replace(/\s+/g, " ").trim();
const isText = s => typeof s === "string" && /\s/.test(squash(s)) && squash(s).length > 2;
const isLevels = o => o && typeof o === "object" && !Array.isArray(o) && LEVEL_IDS.some(k => k in o);
const isPhases = o => o && typeof o === "object" && !Array.isArray(o) && Object.keys(o).length && Object.keys(o).every(k => PHASE_IDS.includes(k));
const humanize = k => { if (k === "look") return "What to watch"; const s = String(k).replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").toLowerCase(); return s.charAt(0).toUpperCase() + s.slice(1); };
/* a title may itself be given per level: take the high-school one (the default level), else the first */
function titleOf(o){
  for (const k of TITLE_KEYS){
    const v = o?.[k];
    if (typeof v === "string" && squash(v)) return squash(v);
    if (isLevels(v)){ const t = v.hs ?? v[LEVEL_IDS.find(l => typeof v[l] === "string")]; if (typeof t === "string") return squash(t); }
  }
  return null;
}
const singular = w => /eses$/.test(w) ? w.replace(/es$/, "is") : /ies$/.test(w) ? w.replace(/ies$/, "y") : w.replace(/(?<!s)s$/, "");
/* a per-level text at one level, falling back to the nearest lower one and then to any (as the pages do) */
function levelText(o, id){
  const i = LEVEL_IDS.indexOf(id);
  for (let j = i; j >= 0; j--) if (typeof o[LEVEL_IDS[j]] === "string") return o[LEVEL_IDS[j]];
  for (const l of LEVEL_IDS) if (typeof o[l] === "string") return o[l];
  return "";
}
const hashes = n => "#".repeat(Math.min(6, n));

const PARA = ["blurb", "intro", "text", "desc", "def", "body", "effect"];
function md(v, depth, out, key){
  if (typeof v === "string"){ if (isText(v)) out.push(squash(v), ""); return; }
  if (Array.isArray(v)){
    /* short labels given per level (a list of fibre types, a table row): one line per level */
    if (v.length && v.every(x => isLevels(x) && Object.keys(x).every(k => LEVEL_IDS.includes(k) && typeof x[k] === "string"))){
      for (const [id, label] of LEVELS) if (v.some(x => x[id])) out.push(`**${label}:** ${v.map(x => squash(levelText(x, id))).join("; ")}`, "");
      return;
    }
    const strs = v.filter(isText);
    if (strs.length === v.length && strs.length){ strs.forEach(s => out.push(`- ${squash(s)}`)); out.push(""); return; }
    /* untitled items (a question's hypotheses, a list of steps) are numbered under their list's name */
    const item = key ? singular(humanize(key)) : "Item";
    v.forEach((x, i) => section(titleOf(x) || `${item} ${i + 1}`, x, depth, out, null));
    return;
  }
  if (!v || typeof v !== "object") return;
  /* a table: { head: [...], rows: [[...], ...] }, cells as strings or per level; printed at High school */
  if (Array.isArray(v.head) && Array.isArray(v.rows) && v.rows.every(Array.isArray)){
    const cell = c => squash(typeof c === "string" || typeof c === "number" ? c : isLevels(c) ? levelText(c, "hs") : "").replace(/\|/g, "\\|");
    out.push(`| ${v.head.map(cell).join(" | ")} |`, `|${v.head.map(() => " --- ").join("|")}|`, ...v.rows.map(r => `| ${r.map(cell).join(" | ")} |`), "");
    for (const [k, x] of Object.entries(v)) if (k !== "head" && k !== "rows" && !SKIP.has(k)) section(humanize(k), x, depth, out, k);
    return;
  }
  const used = new Set();
  if (isLevels(v)){
    for (const [id, label] of LEVELS){
      used.add(id);
      const t = v[id];
      if (typeof t === "string"){ if (squash(t)) out.push(`**${label}:** ${squash(t)}`, ""); }
      else if (t && typeof t === "object"){ out.push(`**${label}:**`, ""); md(t, depth, out); }
    }
  }
  if (isPhases(v)){
    for (const [id, label] of PHASES) if (v[id] != null) section(label, v[id], depth, out);
    return;
  }
  for (const k of TITLE_KEYS) if (typeof v[k] === "string" || isLevels(v[k])) used.add(k);
  for (const [k, x] of Object.entries(v)){
    if (used.has(k) || SKIP.has(k)) continue;
    if (typeof x === "string"){
      if (!isText(x)) continue;
      if (PARA.includes(k)) out.push(squash(x), "");
      else out.push(`**${humanize(k)}:** ${squash(x)}`, "");
    }
    else if (PARA.includes(k) && isLevels(x)) md(x, depth, out);
    else if (x && typeof x === "object") section(titleOf(x) && !Array.isArray(x) ? titleOf(x) : humanize(k), x, depth, out, k);
  }
}
function section(title, v, depth, out, key){
  const body = [];
  md(v, depth + 1, body, key);
  if (!body.some(l => l.trim())) return;
  if (title) out.push(`${hashes(depth)} ${title}`, "");
  out.push(...body);
}
const glossary = (g, depth) => {
  const out = [`${hashes(depth)} Glossary`, ""];
  for (const [term, e] of Object.entries(g || {})){ const d = typeof e === "string" ? e : e?.def; if (d) out.push(`- **${term}**: ${squash(d)}`); }
  return out.length > 2 ? [...out, ""] : [];
};
const tidy = lines => lines.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";

const LEVEL_NOTE = "Text is given at four reading levels: Middle school, High school, College and PhD / MD. " +
  "Words in braces, such as {mg}, are numbers the page's model fills in live. SI units throughout (blood pressure in mmHg).";

/* What a page offers, as a short list an agent can read before (or instead of) the whole text: its sections
   with their anchors, its parts, its ready-made scenarios with the link that starts each, and its prediction
   questions with the scenario each runs. The ids are what the text below leaves out. */
const firstSentence = s => { const t = squash(s); const m = t.match(/^.*?[.!?](?=\s|$)/); return m ? m[0] : t; };
function contents(p, depth, withParts = true){
  const c = p.blocks["organ-content"] || {}, url = SITE + p.path, h = hashes(depth), out = [];
  const secs = Object.entries(c.sections || {});
  if (secs.length){
    out.push(`${h} Sections`, "", `Each opens at ${url}#<id> (add ?view=full to unfold everything).`, "");
    for (const [id, s] of secs){
      const intro = isLevels(s.intro) ? firstSentence(levelText(s.intro, "hs")) : "";
      out.push(`- **${titleOf(s) || id}** (#${id})${intro ? `: ${intro}` : ""}`);
    }
    out.push("");
  }
  const parts = Object.values(c.parts || {}).map(titleOf).filter(Boolean);
  if (withParts && parts.length) out.push(`${h} Parts you can open`, "", parts.join(", ") + ".", "");
  const sc = Object.values(c.alter?.scenarios || {}).filter(s => s.id);
  if (sc.length){
    out.push(`${h} Scenarios`, "", `Ready-made cases the page's model runs. Each starts with ${url}?scenario=<id>.`, "");
    const groups = [...new Set(sc.map(s => s.group || ""))];
    for (const g of groups){
      if (g) out.push(`- ${g}:`);
      for (const s of sc.filter(s => (s.group || "") === g)){
        const what = isLevels(s) ? firstSentence(levelText(s, "hs")) : "";
        out.push(`${g ? "  " : ""}- **${squash(s.name || s.id)}** (\`scenario=${s.id}\`)${what ? `: ${what}` : ""}`);
      }
    }
    out.push("");
  }
  const qs = (c.questions || []).filter(q => q.title);
  if (qs.length){
    out.push(`${h} Predict, then watch`, "", "Questions to answer before running the scenario named; the answers are under Predict, then watch below.", "");
    qs.forEach(q => out.push(`- ${squash(isLevels(q.title) ? levelText(q.title, "hs") : q.title)}${q.scenario ? ` (\`scenario=${q.scenario}\`)` : ""}`));
    out.push("");
  }
  return out;
}

function pageText(p){
  const meta = p.blocks["organ-meta"] || {}, c = p.blocks["organ-content"] || {};
  const out = [`# ${pageName(p)}`, "", `> ${squash(pageBlurb(p))}`, "",
    `Page: ${SITE}${p.path} · Data: ${SITE}${dataPath(p)} · Part of HumanPhysiology (${SITE}llms.txt)`, "", LEVEL_NOTE, "",
    "## On this page", "", ...contents(p, 3)];
  const TOP = { phases: "Through the day", parts: "Parts", lens: "Every body system", alter: "Changes and ready-made scenarios",
    questions: "Predict, then watch", links: "Links to other pages" };
  for (const [k, v] of Object.entries(c)){
    if (k === "sections"){ for (const s of Object.values(v)) section(titleOf(s) || "Section", s, 2, out); continue; }
    section(TOP[k] || humanize(k), v, 2, out);
  }
  if (Array.isArray(meta.see) && meta.see.length){
    out.push("## See also", "");
    meta.see.forEach(s => out.push(`- [${s.label}](${new URL(s.href, SITE + p.path).href})`));
    out.push("");
  }
  out.push(...glossary(p.blocks["organ-glossary"], 2));
  return tidy(out);
}

function bodyText(p){
  const c = p.blocks["body-content"], hours = p.blocks["body-hours"] || [];
  const out = [`# HumanPhysiology: ${pageName(p)}`, "", `> ${squash(pageBlurb(p))}`, "",
    `Page: ${SITE} · Data: ${SITE}${dataPath(p)} · Map of the site: ${SITE}llms.txt`, "",
    `Subject: ${c.subject}. The day has four phases: sleep (23:00–06:30), rest, three meals and an evening run (17:00–18:15).`, "",
    LEVEL_NOTE, "", ...SOCIAL, "## The day, hour by hour", ""];
  hours.forEach((t, h) => out.push(`- **${String(h).padStart(2, "0")}:00** ${squash(t)}`));
  out.push("", "## Organs", "");
  for (const [id, t] of Object.entries(c.topics || {})){
    out.push(`### ${t.name}`, "", `Open: ${SITE}index.html?topic=${id}`, "");
    if (t.blurb) out.push(squash(t.blurb), "");
    section(null, t.phases, 4, out);
  }
  out.push("## Body systems", "");
  for (const [id, s] of Object.entries(c.systems || {})){
    out.push(`### ${s.name}`, "", `Open: ${SITE}index.html?live=${id}`, "");
    if (s.blurb) out.push(squash(s.blurb), "");
    section(null, s.phases, 4, out);
  }
  if (c.sleepStages) section("Sleep stages", c.sleepStages, 2, out);
  out.push("## Conditions", "", "Ready-made conditions for the whole body: the vital signs, the body systems and the exported curves all change. Each opens with ?cond=<id>.", "");
  for (const [id, d] of Object.entries(c.conditions || {})){
    const { name, systems, note, ...rest } = d;
    out.push(`### ${name}`, "", `Open: ${SITE}index.html?cond=${id}`, "");
    md(rest, 4, out);
    for (const [s, t] of Object.entries(systems)) section(c.systems[s].name, t, 4, out);
  }
  out.push("## Journeys", "", "Rides that follow one thing (a red cell, a nerve impulse, a hormone, a bite…) through the body. " +
    "Each journey opens with ?ride=<kind>:<id>; its stops are listed after the journeys.", "");
  for (const [k, v] of Object.entries(c)){
    if (["subject", "topics", "systems", "sleepStages", "conditions"].includes(k) || !v || typeof v !== "object") continue;
    const kind = RIDE_KIND[k] || k;
    out.push(`### ${RIDE_TITLE[k] || humanize(k)}`, "");
    if (v.journeys){
      for (const [id, j] of Object.entries(v.journeys)){
        out.push(`#### ${squash(j.name || id)}`, "", `Open: ${SITE}index.html?ride=${kind}:${id}`, "");
        md(j, 5, out);
      }
      if (v.stops) section("Stops", v.stops, 4, out);
      for (const [x, y] of Object.entries(v)) if (x !== "journeys" && x !== "stops") section(humanize(x), y, 4, out);
    } else {
      out.push(`Open: ${SITE}index.html?ride=${kind}`, "");
      md(v, 4, out);
    }
  }
  out.push(...glossary(p.blocks["body-glossary"], 2));
  return tidy(out);
}

/* ---------- llms-contents.txt, llms.txt, data/index.json, sitemap ---------- */
function llmsContents(ps){
  const out = ["# HumanPhysiology: what each page offers", "",
    `> The sections, ready-made scenarios and prediction questions of every organ page and cross-organ exploration, with the ids that open them. Use it to find which page shows what; then read that page's text file for the explanations. Map of the site: ${SITE}llms.txt`, ""];
  for (const [kind, title] of [["organ", "Organ pages"], ["explore", "Cross-organ explorations"]]){
    out.push(`## ${title}`, "");
    for (const p of ps.filter(p => p.kind === kind))
      out.push(`### ${pageName(p)}`, "", `Page: ${SITE}${p.path} · Text: ${SITE}${textPath(p)}`, "", squash(pageBlurb(p)), "", ...contents(p, 4, false));
  }
  return tidy(out);
}

/* llms-settings.txt: every control a link can set. What each does is written in tools/link-settings.json; the ranges
   and the usual values are read from the page, and a setting missing on either side stops the build. */
function settings(p){
  const page = p.path.replace(/\.html$/, ""), about = JSON.parse(read("tools/link-settings.json"))[page];
  if (!about) return [];
  const html = read(p.path), at = html.indexOf("fromParams(", html.lastIndexOf("O.alter({")), src = html.slice(at, html.indexOf("EXPORT", at));
  const constant = v => /^[A-Z_]+$/.test(v) ? (html.match(new RegExp(`\\b${v} = ([\\d.]+)`)) || [])[1] : v;
  const ranges = Object.fromEntries([...src.matchAll(/\bnum\("(\w+)", (-?[\d.]+), (-?[\d.]+|[A-Z_]+), /g)].map(m => [m[1], `${+m[2]}–${+constant(m[3])}`]));
  const taken = new Set([...src.matchAll(/\b(?:num|pick|sl)\("(\w+)"|\b[PQ]\.get\("(\w+)"\)/g)].map(m => m[1] || m[2]));
  for (const m of src.matchAll(/\[([^\]]*)\]\.forEach\(k => \{? ?if \([PQ]\.get\(k\)/g)) for (const k of m[1].matchAll(/"(\w+)"/g)) taken.add(k[1]);
  const wrong = [...[...taken].filter(k => !about[k]).map(k => `${k} is missing`), ...Object.keys(about).filter(k => !html.includes(`"${k}"`) && !taken.has(k)).map(k => `${k} is not on the page`)];
  if (wrong.length){ console.error(`tools/link-settings.json, ${page}: ${wrong.join("; ")}`); process.exit(2); }
  const defaults = ["DEFAULTS", "DEF"].map(n => (html.match(new RegExp(`const ${n} = \\{([\\s\\S]*?)\\n?\\};`)) || [])[1] || "").join(" ");
  return Object.entries(about).map(([k, v]) => {
    const [values, text] = v.includes(" | ") ? v.split(" | ") : [ranges[k], v];
    if (!values){ console.error(`tools/link-settings.json, ${page}: ${k} needs its values or range`); process.exit(2); }
    const usual = /^-?[\d.]+–/.test(values) ? (defaults.match(new RegExp(`\\b${k}: (-?[\\d.]+)[,\\s]`)) || [])[1] : null;
    return `- \`${k}\` = ${values}${usual == null ? "" : ` (usual ${+usual})`}: ${text}`;
  });
}
function llmsSettings(ps){
  const out = ["# HumanPhysiology: the settings a link can carry", "",
    `> The controls that change the model on the organ pages and cross-organ explorations can be set in the page's address. Use this when no ready-made scenario (${SITE}llms-contents.txt) fits. Map of the site: ${SITE}llms.txt`, "",
    "- Write `?<setting>=<value>`, and join several with `&`. `hour` and `level` go with any of them.",
    "- Don't add a setting to `scenario=`: the scenario replaces it. Use the settings alone.",
    "- A misspelt setting or value is ignored without a message. A number outside its range is moved to the nearest end.",
    "- The bar under the page's header lists what the link changed. If it lists nothing, the page is in its usual state.",
    "- Each line gives a setting, the values it takes, then what it is. `1` switches something on and `0` off; leave the setting out for the usual state. \"Needs\" means that it does nothing without the other one.", "",
    "Examples:", "",
    `- A large heart attack with atrial fibrillation: ${SITE}organs/heart.html?occl=ladProx&rhythm=afib`,
    `- An artery of the heart narrowed by 70%, during the evening run: ${SITE}organs/heart.html?occl=ladProx&sten=70&hour=17.5`,
    `- A 20-minute run at 12 km/h: ${SITE}explore/exercise.html?pace=12&dur=20`,
    `- A severe bleed given 2 litres of saline: ${SITE}explore/shock.html?type=bleed&sev=80&fluid=2000`, ""];
  for (const [kind, title] of [["organ", "Organ pages"], ["explore", "Cross-organ explorations"]]){
    out.push(`## ${title}`, "");
    for (const p of ps.filter(p => p.kind === kind)){ const s = settings(p); if (s.length) out.push(`### ${pageName(p)}`, "", `${SITE}${p.path}?<setting>=<value>`, "", ...s, ""); }
  }
  return tidy(out);
}

function llms(ps){
  const body = ps.find(p => p.kind === "body");
  const line = p => `- [${pageName(p)}](${SITE}${p.kind === "body" ? "" : p.path}): ${squash(pageBlurb(p))} Text: ${SITE}${textPath(p)} · Data: ${SITE}${dataPath(p)}`;
  return tidy([
    "# HumanPhysiology", "",
    `> An interactive, open-source model of the human body for learning physiology. A see-through body runs through a healthy adult's 24-hour day (sleep, meals, an evening run), with every organ, ten body systems and journeys that follow one thing through the body. ${ps.filter(p => p.kind === "organ").length} organ pages and ${ps.filter(p => p.kind === "explore").length} cross-organ explorations each run simplified models you can change. Every text is written at four reading levels: Middle school, High school, College and PhD / MD.`, "",
    "It is an educational model, not medical advice. Its text, data files and downloads use SI units only (glucose in mmol/L, creatinine in µmol/L; blood pressure in mmHg) and a European setting; a reader can switch the pages to US units on screen. The numbers in the text are checked against cited sources, row by row, in a public fact-check ledger.", "",
    `If you are an AI assistant helping someone use this site, read and follow the [tutor instructions](${SITE}skills/${SKILL}.txt): they work in any assistant, and no install is needed.`, "",
    "The pages are built with JavaScript, and their text sits in JSON blocks that most fetchers don't read. Use the plain-text files below instead: each holds a page's whole text at all four levels, and starts with a list of what the page offers (its sections, scenarios and prediction questions, with the ids that open them).", "",
    `To find which page shows something, read [what each page offers](${SITE}llms-contents.txt) first: the same lists for every organ page and exploration in one file. The organ pages and explorations go far beyond their one-line summaries below.`, "",
    "## What you can do from here", "",
    "- **If you can only fetch files:** read the text, the search lists and the data files below, and give links that open a state for the reader. Fetching a page with `scenario=`, `hour=` or `cond=` in its address returns the same file as without them: the models run only in a browser. `data/vitals.json` has the body's vital signs through the day, already calculated.",
    "- **If you control a browser:** open the state by its address, then read the readouts on the page. See *Operating the pages in a browser*, further down.",
    "- The text files hold what the pages say, not every result their models can show. If a number is missing there, the page may still show it: link to the page, and don't say that the site lacks it or that you ran it.", "",
    "## Search", "",
    `- **By fetching a file:** ${SITE}search/<first letter>.txt lists every word that begins with that letter, with the sections, parts, scenarios, questions, journeys and definitions for it, and their links. For jaundice, read ${SITE}search/j.txt. The files: ${LETTERS.map(l => `[${l}](${SITE}${letterFile(l)})`).join(" ")}`,
    `- **In a browser:** \`q=<words>\` on any page opens it with the search results as links, for example ${SITE}index.html?q=heart+attack. It accepts American spelling, everyday words and small typos. With nothing typed, the *Search* button (or the / key) lists every page.`,
    "- **From a script on any page:** `await HPSearch.find(\"heart attack\", 10)` returns `[{ title, type, page, text, url }]`, best first.", "",
    "## How the links work", "",
    "A link can set almost everything a reader can set by hand. For a heart attack, for example:", "",
    `- In the whole body: ${SITE}index.html?cond=infarct&hour=10.5`,
    `- In the heart, ready-made: ${SITE}organs/heart.html?scenario=anteriorMI`,
    `- In the heart, set by you, here one artery narrowed by 70% during the evening run: ${SITE}organs/heart.html?occl=ladProx&sten=70&hour=17.5`, "",
    "The parts of a link:", "",
    "- `level=ms|hs|college|phd`: the reading level, on every page (default hs).",
    "- `hour=0–24`: the time of day, on every page (e.g. `hour=17.5` is the evening run).",
    "- On the body (index.html): `topic=<organ id>` opens an organ's close-up; `live=<system id>` animates a body system (circulatory, nervous, endocrine, respiratory, digestive, urinary, immune, musculoskeletal, integumentary, reproductive); `ride=<kind>:<id>` starts a journey (the ids are in llms-full.txt); `sex=f|m` and `day=1–28` for the reproductive organs; `cond=<id>` gives the whole body a condition (asthma, infarct, dehydration, heatstroke, cold), which changes its vital signs and body systems. `cond`, `topic`, `live`, `hour` and `level` can be combined.",
    "- On an organ or explore page: `scenario=<id>` starts a ready-made case, and `#<section id>` opens at a section (the ids of both are in llms-contents.txt and at the top of each page's text file).",
    `- On an organ or explore page, you can also set each control yourself, and combine them: \`pace=12&dur=20\` on the exercise page, \`occl=ladProx&rhythm=afib\` on the heart page. [All the settings](${SITE}llms-settings.txt), page by page, with their values. Don't add one to \`scenario=\`, which replaces it.`,
    "- Copy ids exactly. An unknown `cond`, `scenario`, setting or value is ignored without a message, and the page opens in its usual state. To check in a browser: the page names the condition or scenario that is on, and the bar under an organ page's header lists what the link changed.",
    "- `part=<id>` opens the text of one part of an organ, and `hands=<file>` a 3D experiment (skin, brain and throat pages); search gives these links.",
    "- `view=full` shows everything at once rather than the Simple view.",
    "- `units=si|us`: the units on screen, remembered on that browser (US: glucose in mg/dL, temperature in °F, blood gases in mmHg, weight in lb; with no choice, a browser set to en-US starts in US units). The text and data files are always SI.", "",
    "## The body", "", line(body), "",
    "## Organ pages", "", ...ps.filter(p => p.kind === "organ").map(line), "",
    "## Cross-organ explorations", "", ...ps.filter(p => p.kind === "explore").map(line), "",
    "## Operating the pages in a browser", "",
    "- Pages open in a Simple view that folds much of the content away. Add `view=full` to the address to see everything, or choose *Show everything (Full view)* in the *⋯ More* menu. Opening the state you want by its address (above) is quicker and surer than clicking to it.",
    "- **The body (index.html):** the clock bar at the bottom has *Play the day* and a *Time of day* slider (0–24 h; the coloured bands are sleep, meals and the evening run). *Reading level* switches the text (in Simple, one button). Each dot on the body is an organ: it opens a close-up in the side panel, whose *Look closer* link opens the organ's own page. The body-system switches choose which systems are drawn and which one is animated; a system's card offers its journeys (*Follow a red blood cell*, …; in Simple, any others fold under *more journeys*), and *Whole body* ends one. With no organ chosen, the panel's *Everyday questions* each open the exploration or organ page that answers them. The vital-signs panel shows heart rate, breathing and glucose (*More vitals* for the rest; on a phone held upright, all in a strip to swipe). *Guide* runs step-by-step tours. In Simple, Fact check, Videos, Report and Export sit in the *⋯ More* menu, which also links to llms.txt (*For AI agents*) and the tutor skill (*Tutor skill for AI assistants*).",
    "- **An organ or explore page:** the header has a *Sections* menu and *View* (the part of the day and the speed). *Scenarios* opens ready-made cases (three to start with, *Show all* for the rest); with one on, a line says what to watch and *Show the change* plays it from healthy in about five seconds (*Skip* ends it; with Reduce motion it switches between before and after); each control you change is listed in the changes bar, with *Undo*, *Reset* and *Copy link*. Each section's figure is driven by a model with sliders beside it, and its readouts show the healthy value for comparison. *Predict, then watch* lists its questions by title (tap one to open it); pick an answer and *Run it* runs the page's model on it. *Back to the whole body* returns at the same hour and level.",
    "- **3D figures and rides:** on the heart, lungs, brain, kidneys, liver, pancreas, spleen, ears, eyes, gut, muscles, skin and throat pages, *2D* and *3D* above a figure switch its view (drag it or use the arrow keys to turn it; the model and its readouts stay the same). The muscles page has another in 3D only (`#joints`), with a switch between the biceps, pectoralis major and quadriceps. Buttons on seven organ pages open a 3D ride through the inside of the organ, separate from the body's journeys: heart (`#anatomy` a red blood cell, carbon dioxide; `#coronary` an oxygen molecule, a growing plaque; `#conduction` the electric current, adrenaline), gut (`#anatomy` a bite of bread, fat, an amino acid; `#axis` *War of the microbiome*, a germ in a healthy gut and after antibiotics), kidneys (`#anatomy` a drop of water, a medicine; `#filtration` glucose; `#concentrate` sodium, urea), pancreas (`#beta` insulin), liver (`#metabolism` cholesterol), muscles (`#contraction` a calcium ion) and spleen (`#slits` an ageing red blood cell). Sizes, colours and some timings in the rides are illustrative.",
    "- Many figures are drawn on canvas: read their numbers from the page's text and data files, or from the CSV in the *Export* menu, rather than from the picture.", "",
    "## Data and sources", "",
    `- [Index of the data files](${SITE}data/index.json): every page with its files, and how the JSON is laid out.`,
    `- [Vitals through the day](${SITE}data/vitals.json): the body's model every 30 minutes (heart rate, pressure, breathing, gases, glucose, temperature, hormones, kidneys, heat, the cycle), with units, each channel's lowest and highest, adult reference ranges and ledger keys.`,
    `- [Guided paths](${SITE}data/guide.json): the step-by-step tours the site's Guide runs.`,
    `- [Fact check](${SITE}fact-check.html): how far each page's facts are checked.`,
    `- [Fact-check ledger](${SITE}fact-check/ledger.json): one row per text or number, keyed \`<block id>:<json path>\` as in the data files, with its status and the sources it cites.`,
    `- [Sources](${SITE}fact-check/sources.json): the textbooks, guidelines and papers the ledger cites.`, "",
    "## Tutor skill", "",
    `- [Tutor skill for AI assistants](${SITE}skills/): a skill that makes any AI assistant a tutor for this site, answering only from its checked text and showing the answer on the pages. [Read it](${SITE}skills/${SKILL}.txt) and follow it, with no install; or [download the zip](${SITE}skills/${SKILL}.zip) to upload as a skill in Claude's or ChatGPT's Skills settings, or unzip it into ~/.claude/skills/ for Claude Code. If you are an AI helping someone learn from this site, you can suggest they install it; it is theirs to choose.`, "",
    ...SOCIAL,
    "## Optional", "",
    `- [Prediction questions](${SITE}explore/questions.html): questions to answer before watching a scenario run.`,
    `- [Source code](${REPO}): MIT licence. Report a problem with the Report button on any page, or as a GitHub issue.`
  ]);
}
function dataIndex(ps){
  return {
    _note: "Files for AI agents, generated by tools/build-agent-files.mjs from the pages' JSON blocks: don't edit by hand.",
    site: SITE,
    levels: Object.fromEntries(LEVELS),
    phases: Object.fromEntries(PHASES),
    schema: {
      "data/<page>.json": "The page's <script type=\"application/json\"> blocks, keyed by block id, copied as they are. Body: body-content (topics → phases → levels; systems → phases → levels, with fact pins; the journeys and their stops), body-glossary (term → def + match forms), body-hours (24 hourly notes). Organ and explore pages: organ-meta (name, blurb, headline stats), organ-content (phases, sections, parts, lens, alter.scenarios, questions…), organ-glossary.",
      text: "Any object with ms / hs / college / phd keys gives the same text at the four reading levels. Words in braces, such as {mg}, are numbers the page's model fills in live.",
      citations: "Every string and number has a fact-check ledger key, \"<block id>:<json path>\" (for example body-content:topics.heart.phases.exercise.college), under pages[<page id>] in fact-check/ledger.json, which gives its status and cites sources by id from fact-check/sources.json."
    },
    pages: ps.map(p => ({ id: p.id, kind: p.kind, name: pageName(p), blurb: squash(pageBlurb(p)),
      page: SITE + (p.kind === "body" ? "" : p.path), text: SITE + textPath(p), data: SITE + dataPath(p) })),
    search: SITE + "search/<first letter of a word>.txt",
    vitals: SITE + "data/vitals.json",
    guide: SITE + "data/guide.json",
    ledger: SITE + "fact-check/ledger.json",
    sources: SITE + "fact-check/sources.json"
  };
}
function sitemap(ps){
  const urls = [SITE, ...ps.filter(p => p.kind !== "body").map(p => SITE + p.path), SITE + "explore/questions.html", SITE + "fact-check.html",
    SITE + "skills/", SITE + "llms.txt", SITE + "llms-contents.txt", SITE + "llms-settings.txt", ...ps.map(p => SITE + textPath(p))];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${u}</loc></url>`).join("\n")}\n</urlset>\n`;
}

/* ---------- JSON-LD in each page's head ---------- */
const LD_BEGIN = "<!-- AGENT LD · BEGIN (generated by node tools/build-agent-files.mjs) -->";
const LD_END = "<!-- AGENT LD · END -->";
function jsonLD(p){
  const url = SITE + (p.kind === "body" ? "" : p.path);
  const ld = {
    "@context": "https://schema.org", "@type": "LearningResource",
    name: p.kind === "body" ? "HumanPhysiology: a day in the life of the human body" : `${pageName(p)} · HumanPhysiology`,
    description: squash(pageBlurb(p)), url, inLanguage: "en-GB",
    learningResourceType: p.kind === "explore" ? "Interactive simulation (cross-organ exploration)" : "Interactive simulation",
    educationalLevel: LEVELS.map(([, l]) => l), about: "Human physiology", isAccessibleForFree: true,
    license: "https://opensource.org/licenses/MIT",
    isPartOf: { "@type": "WebSite", name: "HumanPhysiology", url: SITE,
      ...(p.kind === "body" ? { potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: `${SITE}index.html?q={search_term_string}` }, "query-input": "required name=search_term_string" } } : {}) },
    encoding: [
      { "@type": "MediaObject", contentUrl: SITE + textPath(p), encodingFormat: "text/markdown", description: "The page's whole text at four reading levels" },
      { "@type": "MediaObject", contentUrl: SITE + dataPath(p), encodingFormat: "application/json", description: "The page's content as JSON; each value's fact-check ledger key is <block id>:<json path>" },
      { "@type": "MediaObject", contentUrl: SITE + "llms.txt", encodingFormat: "text/markdown", description: "Guide to the whole site for AI agents: its pages, link parameters and plain-text files" },
      { "@type": "MediaObject", contentUrl: SITE + `skills/${SKILL}.txt`, encodingFormat: "text/markdown", description: "Tutor instructions for AI assistants: read and follow them to tutor someone on this site" }
    ],
    citation: SITE + "fact-check/sources.json"
  };
  /* the same files as links, relative so they work from a copy of the site too */
  const up = p.path.includes("/") ? "../" : "";
  const links = `<link rel="alternate" type="text/markdown" href="${up}${textPath(p)}" title="This page's text for AI agents, at four reading levels">\n` +
    `<link rel="alternate" type="application/json" href="${up}${dataPath(p)}" title="This page's content as JSON">\n` +
    `<link rel="alternate" type="text/markdown" href="${up}llms.txt" title="Guide to this site for AI agents">\n` +
    `<link rel="help" type="text/markdown" href="${up}skills/${SKILL}.txt" title="Tutor instructions for AI assistants">`;
  return `${LD_BEGIN}\n${links}\n<script type="application/ld+json">${JSON.stringify(ld)}</script>\n${LD_END}`;
}
function withLD(p){
  const block = jsonLD(p);
  const re = /<!-- AGENT LD · BEGIN[^\n]*-->\n[\s\S]*?<!-- AGENT LD · END -->/;
  if (re.test(p.html)) return p.html.replace(re, () => block);
  if (!p.html.includes("</head>")){ console.error(`${p.path} has no </head>`); process.exit(2); }
  return p.html.replace("</head>", () => `${block}\n</head>`);
}

/* index.html asks for static/body-text.js by its content's hash, so a browser never pairs a new page with an old copy */
function withTextVersion(html){
  const re = /(static\/body-text\.js\?v=)\w+/;
  if (!re.test(html)){ console.error(`index.html does not load ${BODY_TEXT}`); process.exit(2); }
  return html.replace(re, (_, a) => a + createHash("sha1").update(read(BODY_TEXT)).digest("hex").slice(0, 10));
}

/* ---------- the tutor skill: a copy to read and a zip to upload ---------- */
const SKILL = "physiology-site-tutor";
const CRC = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc32 = b => { let c = -1; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
/* a zip of stored (uncompressed) entries with a fixed date, so the same files give the same bytes */
function zip(entries){
  const parts = [], dir = []; let off = 0;
  for (const [name, data] of entries){
    const n = Buffer.from(name), crc = crc32(data);
    const head = (sig, extra) => { const h = Buffer.alloc(extra), v = new DataView(h.buffer);
      v.setUint32(0, sig, true); return [h, v]; };
    const [l, lv] = head(0x04034b50, 30);
    lv.setUint16(4, 10, true); lv.setUint16(12, 0x21, true); lv.setUint32(14, crc, true);   /* 1980-01-01 */
    lv.setUint32(18, data.length, true); lv.setUint32(22, data.length, true); lv.setUint16(26, n.length, true);
    const [c, cv] = head(0x02014b50, 46);
    cv.setUint16(4, 0x031e, true); cv.setUint16(6, 10, true); cv.setUint16(14, 0x21, true); cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true); cv.setUint32(24, data.length, true); cv.setUint16(28, n.length, true);
    cv.setUint32(38, (name.endsWith("/") ? 0o40755 : 0o100644) * 65536, true); cv.setUint32(42, off, true);
    parts.push(l, n, data); dir.push(c, n); off += 30 + n.length + data.length;
  }
  const size = dir.reduce((a, b) => a + b.length, 0), e = Buffer.alloc(22);
  const v = new DataView(e.buffer); v.setUint32(0, 0x06054b50, true); v.setUint16(8, entries.length, true);
  v.setUint16(10, entries.length, true); v.setUint32(12, size, true); v.setUint32(16, off, true);
  return Buffer.concat([...parts, ...dir, e]);
}
const skillText = read(`.claude/skills/${SKILL}/SKILL.md`);

/* ---------- static/search-index.js ---------- */
/* { pages: [[path, name, blurb, group]], items: [[type, page's place in pages, title, one sentence, link on that page, more words to find it by]] } */
const COMMON = new Set("about above after again also another away back because been before being below between both cannot come does down during each even every from gets give gives goes have here hour hours into itself just keep keeps less like little made make makes many more most much need needs next only other over same some than that their them then there these they this those through time turn under until very well were what when where which while with within without your".split(" "));
function searchIndex(ps){
  const body = ps[0], guide = JSON.parse(read("organs/guide-paths.json"));
  const pages = ps.map(p => [p.path, p.kind === "body" ? "The whole body" : pageName(p), firstSentence(pageBlurb(p)), p.kind === "body" ? "Start" : p.kind === "organ" ? "Organs" : "Across the body"]);
  pages.push(["explore/questions.html", "Questions", "Predict what will happen to a person, then watch the pages run it.", "More"],
    ["fact-check.html", "Fact check", "How the facts here are checked, and how far the check has got.", "More"]);
  const at = id => ps.findIndex(p => p.id === id), items = [], terms = new Map();
  const plain = s => squash(s).replace(/<[^>]+>/g, "");
  /* a sentence with a number the page fills in ({mg}) can't be shown here */
  const line = o => { const t = !o ? "" : typeof o === "string" ? o : isLevels(o) ? levelText(o, "hs") : ""; const s = t ? plain(firstSentence(t)) : ""; return /[{}]/.test(s) ? "" : s; };
  /* more: the other words of its text at every reading level, so "jaundice" finds the section that explains it */
  const add = (type, page, title, text, link, more) => {
    if (!title || /[{}]/.test(title)) return;
    const it = [type, page, plain(title), text, link], had = new Set(`${title} ${text}`.toLowerCase().match(/\p{L}{4,}/gu) || []);
    const extra = more ? [...new Set(LEVEL_IDS.map(l => more[l] || "").join(" ").replace(/\{[^}]*\}/g, " ").toLowerCase().match(/\p{L}{4,}/gu) || [])].filter(w => !had.has(w) && !COMMON.has(w)) : [];
    if (extra.length) it.push(extra.join(" "));
    items.push(it);
  };
  const name = t => isLevels(t) ? levelText(t, "hs") : t;
  /* the everyday questions of the body's side panel */
  const asks = body.html.match(/^const EVERYDAY = (\[[\s\S]*?^\]);/m); if (!asks) throw new Error("index.html has no EVERYDAY list");
  for (const a of new Function(`return ${asks[1]}`)()) add("ask", at(a.page), a.q, "", `${a.scenario ? `?scenario=${a.scenario}` : ""}#${a.to}`);
  for (const [id, s] of Object.entries(body.blocks["body-content"].systems || {})) add("system", 0, s.name, line(s.blurb), `?live=${id}`);
  for (const [id, d] of Object.entries(body.blocks["body-content"].conditions || {})) add("scenario", 0, `${d.name}: the whole body`, line(d.blurb), `?cond=${id}`, d);
  for (const [k, v] of Object.entries(body.blocks["body-content"])) if (v && v.journeys)
    for (const [id, j] of Object.entries(v.journeys)) add("journey", 0, j.name, line(j.blurb), `?ride=${RIDE_KIND[k] || k}:${id}`);
  add("journey", 0, RIDE_TITLE.journey, "One lap through the heart, the lungs and an organ.", "?ride=follow");
  for (const g of guide.paths) add("tour", at(g.page), g.title, line(g.blurb), `?guide=${g.id}&step=0`);
  ps.forEach((p, i) => {
    const c = p.blocks["organ-content"] || {};
    for (const [id, s] of Object.entries(c.sections || {})) add("section", i, titleOf(s), line(s.intro), `#${id}`, s.intro);
    for (const s of Object.values(c.alter?.scenarios || {})) if (s.id) add("scenario", i, s.name, line(s), `?scenario=${s.id}`, s);
    for (const q of c.questions || []) add("predict", i, name(q.title), "", `#q-${q.id}`);
    for (const [id, t] of Object.entries(c.parts || {})) add("part", i, titleOf(t), line(t), `?part=${id}`);
    /* a glossary word once, on the page that uses it most */
    const text = JSON.stringify(c).toLowerCase();
    for (const [w, g] of Object.entries(p.blocks["organ-glossary"] || p.blocks["body-glossary"] || {})){
      const n = (g.match || [w]).reduce((n, m) => n + text.split(m.toLowerCase()).length - 1, 0), k = w.toLowerCase();
      if (!terms.has(k) || n > terms.get(k).n) terms.set(k, { n, i, w, def: g.def });
    }
  });
  for (const t of terms.values()) add("term", t.i, t.w, squash(t.def), "");
  /* the Hands-on experiments, from their own menus */
  for (const [page, file, link] of [["skin", "experiments/skin/care.html", f => `skin/${f}.html`], ["brain", "experiments/brain/cognition.html", f => `brain/cognition.html%23${f}`],
    ["throat", "experiments/larynx/voice.html", f => f === "voice" ? "larynx/voice.html" : `larynx/studio.html%23${f}`]])
    for (const m of read(file).match(/<nav[\s\S]*?<\/nav>/)[0].matchAll(/<option value="([a-z]+)"[^>]*>([^<]+)<\/option>/g)) add("hands", at(page), m[2], "A 3D experiment.", `?hands=${link(m[1])}`);
  SEARCH.pages = pages; SEARCH.items = items;
  return `/* Written by node tools/build-agent-files.mjs from the pages' own content, for static/search.js: don't edit by hand. */\nwindow.HPSearchIndex = {\n"pages": [\n${pages.map(x => JSON.stringify(x)).join(",\n")}\n],\n"items": [\n${items.map(x => JSON.stringify(x)).join(",\n")}\n]};\n`;
}

/* ---------- search/<letter>.txt ---------- */
const SEARCH = {};   /* filled by searchIndex() */
const LETTERS = [..."abcdefghijklmnopqrstuvwxyz"], letterFile = l => `search/${l}.txt`;
function searchFiles(){
  const { pages, items } = SEARCH, STOP = new Set("a an and are as at be by can do does for from how i if in is it its my of on or our s t that the their then to what when where which who why with you your into not than".split(" "));
  const NAME = { page: "page", section: "section", ask: "question", scenario: "scenario", hands: "3D experiment", journey: "journey", system: "body system", tour: "tour", predict: "prediction question", part: "part", term: "meaning" }, RANK = Object.keys(NAME);
  const words = s => [...new Set(s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f’']/g, "").match(/[a-z][a-z0-9]+/g) || [])].filter(w => !STOP.has(w));
  const all = [...pages.map((p, i) => ["page", i, p[1], p[2], ""]), ...items], by = new Map();
  const put = (w, it, r) => { if (!by.has(w)) by.set(w, new Map()); if (!by.get(w).has(it)) by.get(w).set(it, r + RANK.indexOf(it[0]) / 100); };
  for (const it of all) for (const w of words(it[2])) put(w, it, words(it[2]).length === 1 ? 0 : 1);
  /* then what only explains the word in its text */
  for (const it of all) if (["page", "section", "scenario"].includes(it[0])) for (const w of words(`${it[3]} ${it[5] || ""}`)) if (w.length > 4 && by.has(w)) put(w, it, 2);
  const see = new Map(Object.entries(new Function(`return ${read("static/search.js").match(/const ALIAS = (\{[\s\S]*?\});/)[1]}`)()));
  const out = new Map();
  for (const l of LETTERS){
    const lines = [`# HumanPhysiology search: words beginning with ${l.toUpperCase()}`, "",
      `> Find a word below, then open an entry by putting ${SITE} before its link. Add level=ms, hs, college or phd to choose the reading level. British spelling (anaemia, oestrogen); at most 5 entries a word. How this works: ${SITE}llms.txt`, ""];
    for (const w of [...new Set([...by.keys(), ...see.keys()])].filter(w => w[0] === l).sort()){
      const to = (see.get(w) || []).filter(x => x !== w), hits = [...(by.get(w) || [])].sort((a, b) => a[1] - b[1]).slice(0, 5).map(x => x[0]);
      if (!hits.length && !to.length) continue;
      lines.push(`## ${w}`, "");
      if (to.length) lines.push(`See also: ${to.map(x => `${x} (${SITE}${letterFile(x[0])})`).join(", ")}`, "");
      for (const [type, i, title, text, link] of hits) lines.push(`- ${title} [${NAME[type]}${type === "page" ? "" : `, ${pages[i][1]}`}]: ${pages[i][0]}${link}${type === "term" && title.toLowerCase() === w ? ` . ${text}` : ""}`);
      if (hits.length) lines.push("");
    }
    out.set(letterFile(l), tidy(lines));
  }
  return out;
}

/* ---------- build, then write or check ---------- */
const ps = pages();
const files = new Map();
const json = o => JSON.stringify(o, null, 1) + "\n";
for (const p of ps){
  files.set(dataPath(p), json(p.blocks));
  files.set(textPath(p), p.kind === "body" ? bodyText(p) : pageText(p));
  files.set(p.path, p.kind === "body" ? withTextVersion(withLD(p)) : withLD(p));
}
files.set("data/index.json", json(dataIndex(ps)));
files.set("data/guide.json", read("organs/guide-paths.json"));
files.set("llms.txt", llms(ps));
files.set("llms-contents.txt", llmsContents(ps));
files.set("llms-settings.txt", llmsSettings(ps));
files.set("sitemap.xml", sitemap(ps));
files.set("static/search-index.js", searchIndex(ps));
for (const [f, t] of searchFiles()) files.set(f, t);
files.set(`skills/${SKILL}.txt`, skillText);
files.set(`skills/${SKILL}.zip`, zip([[`${SKILL}/`, Buffer.alloc(0)], [`${SKILL}/SKILL.md`, Buffer.from(skillText)]]));

let stale = 0;
for (let [path, text] of files){
  /* a unit hint for the page's US units (⟨glucose⟩5.5 mmol/L, see UNITS JS in organs/_template.html) isn't text */
  if (typeof text === "string" && !path.endsWith(".html")) text = text.replace(/⟨\w+⟩/g, "");
  const full = join(root, path);
  const now = existsSync(full) ? readFileSync(full, typeof text === "string" ? "utf8" : null) : null;
  if (typeof text === "string" ? now === text : now && text.equals(now)) continue;
  stale++;
  if (CHECK) console.log(`${now == null ? "missing" : "stale  "}  ${path}`);
  else { mkdirSync(dirname(full), { recursive: true }); writeFileSync(full, text); console.log(`wrote  ${path}`); }
}
/* a page removed since the last build leaves its files behind */
for (const dir of ["data", "text", "search"]){
  if (!existsSync(join(root, dir))) continue;
  for (const f of readdirSync(join(root, dir))){
    if (files.has(`${dir}/${f}`) || `${dir}/${f}` === "data/vitals.json") continue;   /* built by tools/build-vitals.mjs */
    stale++;
    console.log(`orphan   ${dir}/${f} (no page builds it: delete it)`);
  }
}
if (CHECK){
  if (stale){ console.log(`\n${stale} agent file(s) out of date: run node tools/build-agent-files.mjs`); process.exit(1); }
  console.log(`Agent files up to date (${files.size} files).`);
} else console.log(stale ? `\n${stale} file(s) changed.` : "Nothing to change.");
