#!/usr/bin/env node
/* Offline check of which pages fact-check/scan.mjs reads (no network, writes nothing):
     node tests/factcheck-scan-check.mjs
   - every organs/<id>.html and every explore/<id>.html built on the organ engine is a ledger page "<id>",
     alongside "body" and "engine"
   - explore/questions.html (the questions hub, whose questions are copied from the pages) is not one
   - the explore pages' rows are in fact-check/ledger.json and in step with the pages (nothing new, changed or
     removed), and each has its ledger.ignore list of drawing and UI names
   - "experiments" has one row for the Go deeper note of every experiment that ends in one, in step with the notes
   - "microbiome" has a row for each name and reading level of the stops in lab/microbiome-words.js, in step with them */
import { readFileSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { experimentNotes, microbiomeWords } from "../fact-check/notes.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failed = 0;
const check = (ok, what, got) => { console.log(`${ok ? "ok  " : "FAIL"} ${what}${ok || got === undefined ? "" : "\n     got: " + JSON.stringify(got)}`); if (!ok) failed++; };

const onEngine = f => readFileSync(join(root, "explore", f), "utf8").includes("ORGAN ENGINE JS · BEGIN");
const explore = readdirSync(join(root, "explore")).filter(f => f.endsWith(".html") && onEngine(f)).map(f => f.replace(/\.html$/, ""));
const organs = readdirSync(join(root, "organs")).filter(f => f.endsWith(".html") && f !== "_template.html").map(f => f.replace(/\.html$/, ""));
check(explore.length >= 9, `explore/ has pages built on the organ engine (${explore.length})`);
check(!explore.includes("questions"), "explore/questions.html isn't built on the organ engine");

/* the summary table: "<page> <items> <unchecked> … <new> <changed> <removed>" */
let out;
try { out = execFileSync(process.execPath, [join(root, "fact-check", "scan.mjs")], { encoding: "utf8" }); }
catch (e){ out = e.stdout || ""; }   /* exits 0 either way today; keep the table if that changes */
const rows = Object.fromEntries(out.split("\n").map(l => l.trim().split(/\s+/)).filter(c => c.length === 14 && /^\d+$/.test(c[1])).map(c => [c[0], c.slice(1).map(Number)]));
for (const id of ["body", "engine", ...organs, ...explore]) check(id in rows, `scan.mjs reads page "${id}"`);
check(!("questions" in rows), "scan.mjs doesn't read the questions hub as a page");

const ledger = JSON.parse(readFileSync(join(root, "fact-check", "ledger.json"), "utf8"));
for (const id of explore){
  const r = rows[id];
  if (!r) continue;
  const [items, , , , , , , , , , fresh, changed, removed] = r;
  check(items > 0 && Object.keys(ledger.pages[id] || {}).length === items, `${id}: ${items} rows, all in the ledger`, Object.keys(ledger.pages[id] || {}).length);
  check(fresh === 0 && changed === 0 && removed === 0, `${id}: ledger in step with the page`, { fresh, changed, removed });
  check(Array.isArray(ledger.ignore[id]) && ledger.ignore[id].length > 0, `${id}: has a ledger.ignore list`);
}

/* counted apart from the reader in notes.mjs: a page or script that gets a note must get a row */
const src = join(root, "experiments", "src"), read = f => readFileSync(join(src, f), "utf8"), notes = Object.keys(experimentNotes(root));
const skin = readdirSync(join(src, "skin")).filter(f => f.endsWith(".html") && read(`skin/${f}`).includes("Go deeper")).length;
const brain = readdirSync(join(src, "brain")).filter(f => f.endsWith(".js")).flatMap(f => [...new Set([...read(`brain/${f}`).matchAll(/^(\w+):`<p>/gm)].map(m => m[1]))]).length;
for (const [group, n] of [["skin", skin], ["brain", brain], ["larynx", 4]])
  check(n > 0 && notes.filter(k => k.startsWith(`note:${group}/`)).length === n, `experiments: a note for each of the ${n} ${group} experiments`, notes);
const e = rows.experiments || [];
check(e[0] === notes.length && Object.keys(ledger.pages.experiments || {}).length === notes.length, `experiments: ${notes.length} rows, all in the ledger`, e[0]);
check(e[10] === 0 && e[11] === 0 && e[12] === 0, "experiments: ledger in step with the notes", e.slice(10));

/* counted apart from the reader: a stop is a line like  "spore": {  */
const stops = readFileSync(join(root, "lab", "microbiome-words.js"), "utf8").match(/^ "\w+": \{$/gm).length, words = Object.keys(microbiomeWords(root)), m = rows.microbiome || [];
check(stops > 0 && words.length === stops * 5 && m[0] === words.length && Object.keys(ledger.pages.microbiome || {}).length === words.length, `microbiome: ${words.length} rows for ${stops} stops, all in the ledger`, m[0]);
check(m[10] === 0 && m[11] === 0 && m[12] === 0, "microbiome: ledger in step with the words", m.slice(10));

console.log(failed ? `\n${failed} failed` : "\nall passed");
process.exit(failed ? 1 : 0);
