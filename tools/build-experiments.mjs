#!/usr/bin/env node
/* Writes the skin, cognition and voice experiments that the organ pages open in a frame (experiments/skin, brain, larynx, shared) from their source:
     node tools/build-experiments.mjs           write them from experiments/src/
     node tools/build-experiments.mjs --check   only say which files are out of date (exit 1 if any; part of run-all --quick)
   The models are copied unchanged, but for lines that hold only a comment and helpers no experiment uses. The pages lose
   their own header and get one bar with a menu instead (experiments/host*.js and host*.css, which are written by hand and not touched here).
   Every replacement must match, so a page that changed shape stops the script instead of being published half converted. */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), ".."), check = process.argv.includes("--check");
const src = f => readFileSync(join(root, "experiments/src", f), "utf8"), out = new Map();
function swap(text, pairs, where){
  for (const [from, to] of pairs){
    if (typeof from === "string" ? !text.includes(from) : !from.test(text)) throw Error(`${where}: nothing matches ${from}`);
    text = text.replace(from, () => to);
  }
  return text;
}
const up = text => text.replaceAll("../../../", "../../");   /* the source lies one folder deeper */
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
  const where = `skin/${id === "compare" ? "index" : id}.html`; let html = src(where);
  if (id === "compare") html = swap(html, [[/<h1>[\s\S]*?<\/nav>\n/, ""], [/<h2>(How do age.*?)<\/h2>/, "<h1>How do age and sunlight change skin?</h1>"]], where);
  html = swap(html, [...head(`${name} · Hands-on`), [HEADER, bar(id)], ["<h1>", `<p class="kicker">${name}</p>\n<h1>`]], where).replaceAll('href="index.html#compare"', 'href="compare.html"');
  html = html.replace(/\s*<\/html>\s*$/, () => `\n<script src="../host.skin.js"></script></html>\n`);
  out.set(`skin/${id}.html`, up(html));
  for (const [, js] of html.matchAll(/<script src="([\w-]+\.js)">/g)) out.set(`skin/${js}`, up(src(`skin/${js}`)));
}
out.set("skin/skin.css", src("skin/skin.css"));

/* ----- brain: one page, whose own menu switches between the experiments ----- */
{
  const where = "brain/cognition.html", html = src(where), nav = html.match(/<nav aria-label="Experiments">[\s\S]*?<\/nav>/)?.[0];
  if (!nav) throw Error(`${where}: no menu`);
  out.set(where, up(swap(html, [...head("Cognition · Hands-on"), [nav + "\n", ""], [HEADER, `<header class="exp-bar">${nav.replace('<div id="related"></div>', "")}</header><script src="../host.js"></script>`]], where)));
  for (const [, js] of html.matchAll(/<script src="([\w-]+\.js)">/g)) out.set(`brain/${js}`, up(src(`brain/${js}`)));
  /* the source's links to the experiments of the same group: the bar's menu lists them already */
  out.set("brain/cognition.js", swap(out.get("brain/cognition.js"), [[/^  const group=menu[\s\S]*?(?=^  \$\("#position"\))/m, ""]], "brain/cognition.js"));
  out.set("brain/deeper.js", src("brain/deeper.js"));   /* loaded by cognition.js when a note is first opened */
  out.set("brain/cognition.css", swap(src("brain/cognition.css"), [["#related,#stepNav{", "#stepNav{"], [/^#related\{.*\n#related a\{.*\n/m, ""], [/^  #related\{order.*\n/m, ""], [/^  #related\{display.*\n/m, ""], [/^nav a\{.*\nnav a:hover.*\nnav a\[aria-current\],/m, ""], [/^ nav a\{.*\n/m, ""]], "brain/cognition.css"));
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

/* ----- larynx: the simulator, and the studio, whose activities the menu opens by their address ----- */
for (const [f, title, css] of [["voice", "Make a voice", "style"], ["studio", "Voice studio", "studio"]]){
  const where = `larynx/${f}.html`; let html = src(where);
  const menu = [["voice", "Voice simulator and quest"], ["airflow", "Airflow"], ["pitch", "Pitch match"], ["cases", "Case files"]].map(([id, name]) => `<option value="${id}">${name}</option>`).join("");
  html = swap(html, [[/<title>.*<\/title>/, `<title>${title} · Hands-on</title>`], [`href="${css}.css">`, `href="${css}.css"><link rel="stylesheet" href="../host.css"><link rel="stylesheet" href="../host.larynx.css">`],
    [/<header>[\s\S]*?<\/header>/, `<header class="exp-bar"><nav aria-label="Experiments"><select id="experimentMenu" aria-label="Choose an experiment">${menu}</select><div id="stepNav"><button id="prev" aria-label="Previous experiment">←</button><span id="position"></span><button id="next" aria-label="Next experiment">→</button></div></nav></header><script src="../host.js"></script>
<div class="wrap exp-title"><div><p class="kicker">The voice box</p><h1>${title}</h1></div>${f === "voice" ? '<button id="guide" data-icon="book">Model guide</button><button id="reset" data-icon="reset">Reset</button>' : ""}</div>`],
    ["</body>", '<script src="../host.larynx.js"></script>\n</body>']], where);
  if (f === "studio") html = swap(html, [[/<nav aria-label="Studio activities">[\s\S]*?<\/nav>\n/, ""]], where);
  out.set(where, up(html)); out.set(`larynx/${css}.css`, up(src(`larynx/${css}.css`)));
  for (const [, js] of html.matchAll(/<script src="([\w-]+\.js)">/g)) out.set(`larynx/${js}`, up(src(`larynx/${js}`)));
}
for (const f of ["shared/r3d.js", "shared/style.css", "whole.js"]) out.set(f, up(src(f)));
/* helpers no experiment uses */
out.set("shared/r3d.js", swap(out.get("shared/r3d.js"), [[/^ *const rotN = .*\n/m, ""], [/^ *\/\* the camera direction .*\n/m, ""], [/^ *function faceDir\(nh\)\{[\s\S]*?\n *\}\n/m, ""], [" rotN, faceDir,", ""], [/^ *\/\* the mesh drawn on top .*\n/m, ""], [/^ *function topFace\([\s\S]*?\n  \}\n/m, ""], [", topFace }", " }"]], "shared/r3d.js"));
/* the controls of a whole-organ page, which no experiment uses */
{ const text = src("whole.js"), cut = text.replace(/^function mount\([\s\S]*?^\}\n/m, ""); if (cut === text || !cut.includes("function anatomyCanvas(")) throw Error("whole.js: mount() not found");
  out.set("whole.js", swap(cut, [[/^  function pick\([\s\S]*?\n  \}\n/m, ""], [",pick,", ","]], "whole.js")); }
for (const [f, text] of out) if (/\.(js|css)$/.test(f)) out.set(f, text.replace(/^\s+/gm, "").replace(/^\/\/.*\n|^\/\*.*\*\/\n/gm, "").replace(/[ \t]+\/\*[^*]*\*\/$/gm, ""));   /* readers need not download the comments or the indentation */
/* the shared colours are the whole site's. Leave out those no experiment names */
{ const all = [...out.values()].join("\n") + ["host.js", "host.skin.js", "host.css"].map(f => readFileSync(join(root, "experiments", f), "utf8")).join("\n");
  for (const f of ["shared/style.css", "skin/skin.css"]) out.set(f, out.get(f).replace(/(--[\w-]+):[^;}]*;[ ]?/g, (rule, name) => all.split(name).some((_, i, parts) => i && /[(\s]$/.test(parts[i - 1]) && /^\s*[),]/.test(parts[i])) || all.includes(`"${name}"`) ? rule : "").replace(/^\s*\n/gm, "")
    .replace(/^:root\{\n\}\n|^@media \(prefers-color-scheme: dark\)\{\n:root:not\(\[data-theme="light"\]\)\{\n\}\n\}\n/gm, "")); }

const dir = join(root, "experiments"), old = ["skin", "brain", "larynx", "shared"].flatMap(d => existsSync(join(dir, d)) ? readdirSync(join(dir, d)).map(f => `${d}/${f}`) : []);
const stale = [...out].filter(([f, text]) => !existsSync(join(dir, f)) || readFileSync(join(dir, f), "utf8") !== text).map(([f]) => f), gone = old.filter(f => !out.has(f));
if (check){
  if (stale.length || gone.length){ console.log(`Out of date, run node tools/build-experiments.mjs:\n  ${[...stale, ...gone].join("\n  ")}`); process.exit(1); }
  console.log("experiments/ matches its source.");
} else {
  for (const f of stale){ mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), out.get(f)); }
  for (const f of gone) rmSync(join(dir, f));
  console.log(`${stale.length} files written, ${gone.length} removed. Now run node tests/experiments-check.mjs`);
}
