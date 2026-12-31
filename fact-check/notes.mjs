/* The Go deeper notes of the Hands-on experiments, for the ledger page "experiments" (used by scan.mjs and
   tests/factcheck-scan-check.mjs). They are read from experiments/src/, not from the published copies beside it.
   One item per experiment, "note:<skin|brain|larynx>/<experiment>", named as in the experiment menus. The rest of the
   experiments' text isn't scanned: its record is experiments/FACTS.md. No dependencies. */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const all = (text, re) => [...text.matchAll(re)].map(m => m[1]);

/* { "note:<group>/<experiment>": its text, with the links }. Throws when a note is not where it is expected: a note that
   the scan silently missed would look checked */
export function experimentNotes(root){
  const out = {}, src = f => readFileSync(join(root, "experiments/src", f), "utf8");
  const add = (key, parts) => { const text = parts.join("\n"); if (text.replace(/<[^>]*>/g, "").trim().length < 100) throw new Error(`experiments/src: no Go deeper text found for ${key}`); out[`note:${key}`] = text; };
  const details = f => all(src(f), /<details class="deeper"[^>]*><summary>Go deeper<\/summary>([\s\S]*?)<\/details>/g);
  for (const f of readdirSync(join(root, "experiments/src/skin")).filter(f => f.endsWith(".html")).sort()){
    const name = f === "index.html" ? "compare" : f.replace(".html", "");
    /* two pages change their note with the choice above it: those texts are strings in their script */
    const own = name === "ingredients" ? all(src("skin/ingredients.js"), /^\s*deeper:"(.*)",?$/gm) : name === "care" ? all(src("skin/care.js"), /by\("(?:More|Math)"\)\.(?:innerHTML|textContent)="(.*)";$/gm) : [];
    if ((name === "ingredients" && own.length !== 5) || (name === "care" && own.length !== 6)) throw new Error(`experiments/src/skin/${name}.js: found ${own.length} texts of its note; update fact-check/notes.mjs`);
    add(`skin/${name}`, [...own, ...details(`skin/${f}`)]);
  }
  for (const [, id, text] of src("brain/deeper.js").matchAll(/^(\w+):`([\s\S]*?)`(?=,?\n)/gm)) add(`brain/${id}`, [text]);
  add("larynx/voice", details("larynx/voice.html"));
  const list = src("larynx/studio.js").match(/^const notes=\[\n([\s\S]*?)\n\];$/m)?.[1] || "", studio = all(list, /^`([\s\S]*?)`,?$/gm);
  ["airflow", "pitch", "cases"].forEach((id, i) => add(`larynx/${id}`, [studio[i] || ""]));
  return out;
}
