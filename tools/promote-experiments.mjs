#!/usr/bin/env node
/* Puts the lab's skin and cognition experiments into experiments/, the copy that the organ pages open in a frame:
     node tools/promote-experiments.mjs           write experiments/skin, brain and shared from lab/ (owner only, see 3D_DEVELOPMENT.md)
     node tools/promote-experiments.mjs --check   only say which files the lab has changed since (exit 1 if any)
   The site never loads from lab/, so work there reaches readers only when this is run. The models are copied unchanged, but for links and words
   about the lab, and lines that hold only a comment. The pages lose
   the lab's header and get one bar with a menu instead (experiments/host.js, host.skin.js and host.css, which are written by hand and not touched here).
   Every replacement must match, so a lab page that changed shape stops the script instead of being published half converted. */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), ".."), check = process.argv.includes("--check");
const lab = f => readFileSync(join(root, "lab", f), "utf8"), out = new Map();
function swap(text, pairs, where){
  for (const [from, to] of pairs){
    if (typeof from === "string" ? !text.includes(from) : !from.test(text)) throw Error(`${where}: nothing matches ${from}`);
    text = text.replace(from, () => to);
  }
  return text;
}
const HEADER = /<header>.*<\/header>/;
const head = where => [['href="../shared/style.css">', 'href="../shared/style.css"><link rel="stylesheet" href="../host.css">'], [/<title>.*<\/title>/, `<title>${where}</title>`]];

/* ----- skin: a page for each experiment, in the order of the menu ----- */
const SKIN = [
  ["Care", [["care", "Moisturiser and sunscreen"], ["ingredients", "Skincare ingredients"]]],
  ["Look and feel", [["acne", "Pores and acne"], ["pigment", "Pigmentation"], ["redness", "Redness"], ["radiance", "Radiance and texture"]]],
  ["Ageing", [["compare", "Age and sun exposure"], ["elasticity", "Elasticity and firmness"], ["expression", "Expression lines"], ["face", "Eye and cheek"], ["support", "Facial support"], ["hormones", "Menopause"]]]
];
const all = SKIN.flatMap(([, list]) => list);
const bar = id => `<header class="exp-bar"><nav aria-label="Experiments"><select id="experimentMenu" aria-label="Choose an experiment">
${SKIN.map(([group, list]) => `<optgroup label="${group}">${list.map(([x, name]) => `<option value="${x}"${x === id ? " selected" : ""}>${name}</option>`).join("")}</optgroup>`).join("\n")}
</select><div id="stepNav"><button id="prev" aria-label="Previous experiment">←</button><span id="position">${all.findIndex(([x]) => x === id) + 1} / ${all.length}</span><button id="next" aria-label="Next experiment">→</button></div></nav></header><script src="../host.js"></script>`;
for (const [id, name] of all){
  const where = `skin/${id === "compare" ? "index" : id}.html`; let html = lab(where);
  if (id === "compare")   /* the first half of the lab's own start page. The other half is the page's 2D figure beside a 3D model of it */
    html = swap(html, [
      [/<h1>[\s\S]*?<\/nav>\n/, ""], [/<h2 id="anatomy">[\s\S]*$/, `<script src="../shared/r3d.js"></script><script src="base.js"></script><script src="look.js"></script><script src="appearance.js"></script>\n</html>\n`],
      [/<h2>(How do age.*?)<\/h2>/, "<h1>How do age and sunlight change skin?</h1>"], [" The anatomy experiment below has its own controls.", ""]
    ], where);
  html = swap(html, [...head(`${name} · Hands-on`), [HEADER, bar(id)], ["<h1>", `<p class="kicker">${name}</p>\n<h1>`]], where).replaceAll('href="index.html#compare"', 'href="compare.html"');
  html = html.replace(/\s*<\/html>\s*$/, () => `\n<script src="../host.skin.js"></script></html>\n`);
  out.set(`skin/${id}.html`, html);
  for (const [, js] of html.matchAll(/<script src="([\w-]+\.js)">/g)) if (js !== "base.js") out.set(`skin/${js}`, lab(`skin/${js}`));
}
/* what the comparison of age and sunlight uses from the rest of the lab's start page */
const line = (file, start) => { const l = lab(file).split("\n").find(l => l.startsWith(start)); if (!l) throw Error(`${file}: no line starts with ${start}`); return l; };
out.set("skin/base.js", ["const $ = s=>document.querySelector(s);", line("skin/reference.js", "const clamp ="), line("skin/reference.js", "const seeded ="), line("skin/page.js", "const motion=")].join("\n") + "\n");
out.set("skin/skin.css", lab("skin/skin.css"));

/* ----- brain: one page, whose own menu switches between the experiments ----- */
{
  const where = "brain/cognition.html", html = lab(where), nav = html.match(/<nav aria-label="Experiments">[\s\S]*?<\/nav>/)?.[0];
  if (!nav) throw Error(`${where}: no menu`);
  out.set(where, swap(html, [...head("Cognition · Hands-on"), [nav + "\n", ""], [HEADER, `<header class="exp-bar">${nav}</header><script src="../host.js"></script>`]], where));
  for (const [, js] of html.matchAll(/<script src="([\w-]+\.js)">/g)) out.set(`brain/${js}`, lab(`brain/${js}`));
  /* the lab's own pages of the neuron and the eyes are live as 3D figures on the organ pages */
  out.set("brain/cognition.js", swap(out.get("brain/cognition.js"), [
    ['"closeup.html","See the whole neuron"', '"../../organs/brain.html?view=full#anatomy","See the whole neuron"'],
    ['"closeup.html","Explore neural signals"', '"../../organs/brain.html?view=full#signals","Explore neural signals"'],
    ['"../eyes/index.html"', '"../../organs/eyes.html"']], "brain/cognition.js"));
  out.set("brain/cognition.js", swap(out.get("brain/cognition.js"), [["the deep sleep EEG in the brain lab.", "the deep sleep EEG on the brain page."]], "brain/cognition.js"));
  out.set("brain/cognition.css", lab("brain/cognition.css"));
  /* circuits.js draws its own signals, so the published brain needs only its anatomy */
  let model = out.get("brain/model.js");
  for (const [from, to] of [["  const parts={\n", "  const colors="], ["  function view(id){\n", "  function interpolate("], ["  function detail(surface,scale){\n", "  // Put each short segment"], ["  let t=0;\n", "  return {"], ["scene,node,", "cam,"], ["meshes:", "low"], [",parts,view", "};\n}"]]){
    const i = model.indexOf(from), j = model.indexOf(to, i + 1); if (i < 0 || j < 0 || model.indexOf(from, i + 1) >= 0) throw Error(`brain/model.js: not found once: ${from}`);
    model = model.slice(0, i) + model.slice(j);
  }
  out.set("brain/model.js", model);
  /* the sleep page records four stages, so the rest of the generator can go */
  out.set("brain/eeg.js", out.get("brain/eeg.js").replace(/^\s*(rest|meal|exercise|n1):.*\n/gm, "").replace(/^\s*(if \((P|ev)\.(vertex|stride|roll)\b|function advance\().*\n/gm, "").replace("advance, ", ""));
  /* cognition only compares rest, a meal and a run, and names no rhythms */
  out.set("brain/states.js", out.get("brain/states.js").replace(/, hz: "[^"]*", band: "[^"]*"/g, "").replace(/^\s*(meal|wake|n1|n2|n3|rem):\s+\{ prefrontal.*\n/gm, ""));
}
for (const f of ["shared/r3d.js", "shared/style.css", "whole.js"]) out.set(f, lab(f));
/* helpers only the lab's organ models use */
out.set("shared/r3d.js", swap(out.get("shared/r3d.js"), [[/^ *const rotN = .*\n/m, ""], [/^ *\/\* the camera direction .*\n/m, ""], [/^ *function faceDir\(nh\)\{[\s\S]*?\n *\}\n/m, ""], [" rotN, faceDir,", ""], [/^ *\/\* the mesh drawn on top .*\n/m, ""], [/^ *function topFace\([\s\S]*?\n  \}\n/m, ""], [", topFace }", " }"]], "shared/r3d.js"));
/* the controls of the lab's whole-organ pages, which no experiment uses */
{ const text = lab("whole.js"), cut = text.replace(/^function mount\([\s\S]*?^\}\n/m, ""); if (cut === text || !cut.includes("function anatomyCanvas(")) throw Error("whole.js: mount() not found");
  out.set("whole.js", swap(cut, [[/^  function pick\([\s\S]*?\n  \}\n/m, ""], [",pick,", ","]], "whole.js")); }
for (const [f, text] of out) if (/\.(js|css)$/.test(f)) out.set(f, text.replace(/^\s+/gm, "").replace(/^\/\/.*\n|^\/\*.*\*\/\n/gm, "").replace(/[ \t]+\/\*[^*]*\*\/$/gm, ""));   /* readers need not download the comments or the indentation */
/* the shared colours are the whole site's. Leave out those no experiment names */
{ const all = [...out.values()].join("\n") + ["host.js", "host.skin.js", "host.css"].map(f => readFileSync(join(root, "experiments", f), "utf8")).join("\n");
  for (const f of ["shared/style.css", "skin/skin.css"]) out.set(f, out.get(f).replace(/(--[\w-]+):[^;}]*;[ ]?/g, (rule, name) => all.split(name).some((_, i, parts) => i && /[(\s]$/.test(parts[i - 1]) && /^\s*[),]/.test(parts[i])) || all.includes(`"${name}"`) ? rule : "").replace(/^\s*\n/gm, "")
    .replace(/^:root\{\n\}\n|^@media \(prefers-color-scheme: dark\)\{\n:root:not\(\[data-theme="light"\]\)\{\n\}\n\}\n/gm, "")); }

const dir = join(root, "experiments"), old = ["skin", "brain", "shared"].flatMap(d => existsSync(join(dir, d)) ? readdirSync(join(dir, d)).map(f => `${d}/${f}`) : []);
const stale = [...out].filter(([f, text]) => !existsSync(join(dir, f)) || readFileSync(join(dir, f), "utf8") !== text).map(([f]) => f), gone = old.filter(f => !out.has(f));
if (check){
  if (stale.length || gone.length){ console.log(`The lab has changed since the last promotion:\n  ${[...stale, ...gone].join("\n  ")}`); process.exit(1); }
  console.log("experiments/ matches the lab.");
} else {
  for (const f of stale){ mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), out.get(f)); }
  for (const f of gone) rmSync(join(dir, f));
  console.log(`${stale.length} files written, ${gone.length} removed. Now run node tests/experiments-check.mjs`);
}
