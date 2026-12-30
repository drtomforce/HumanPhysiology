#!/usr/bin/env node
/* The colours inside each body system's layer, read from index.html (no browser):
     node tests/layer-colours-check.mjs
   Every pair of colours in one legend (the nerve fibres' five, the hormones' eight…) must stay apart in typical
   vision and as seen with deuteranopia, protanopia and tritanopia. Colour blindness is simulated with the matrices of
   Machado, Oliveira & Fernandes (IEEE TVCG 2009) at full severity, on linear RGB; the distance is Euclidean in OKLab,
   × 100. The floors are this site's own choice: about four times a just noticeable difference, a little less
   for tritanopia, which is far rarer. It also checks that the layer's drawing uses its legend's colours. */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const html = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "index.html"), "utf8");
const FLOOR = { typical: 10, deuteranopia: 8, protanopia: 8, tritanopia: 6 };
const SEEN = {
  typical: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
  deuteranopia: [[.367322, .860646, -.227968], [.280085, .672501, .047413], [-.011820, .042940, .968881]],
  protanopia: [[.152286, 1.052583, -.204868], [.114503, .786281, .099216], [-.003882, -.048116, 1.051998]],
  tritanopia: [[1.255528, -.076749, -.178779], [-.078411, .930809, .147602], [.004733, .691367, .303900]]
};
const linear = hex => [1, 3, 5].map(i => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
function oklab([r, g, b]){
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
}
const seen = (hex, eye) => { const c = linear(hex); return oklab(SEEN[eye].map(r => Math.min(1, Math.max(0, r[0] * c[0] + r[1] * c[1] + r[2] * c[2])))); };
const apart = (a, b, eye) => { const x = seen(a, eye), y = seen(b, eye); return 100 * Math.hypot(...x.map((v, i) => v - y[i])); };

const block = name => { const m = html.match(new RegExp(`const ${name} = (\\[[\\s\\S]*?\\n\\]);`)); if (!m) throw new Error(`no ${name} in index.html`); return Function(`return ${m[1]}`)(); };
const systems = block("SYSTEMS");
systems.find(s => s.id === "endocrine").legend = block("HORMONES").map(h => [h.color, h.label]);

let failed = 0;
for (const { id, legend } of systems){
  const bad = [], low = Object.fromEntries(Object.keys(FLOOR).map(k => [k, Infinity]));
  if (legend.length < 2) bad.push("no legend read");
  for (let i = 0; i < legend.length; i++) for (let j = 0; j < i; j++) for (const eye in FLOOR){
    const d = apart(legend[i][0], legend[j][0], eye); low[eye] = Math.min(low[eye], d);
    if (d < FLOOR[eye]) bad.push(`"${legend[j][1]}" and "${legend[i][1]}" look alike (${eye}: ${d.toFixed(1)}, at least ${FLOOR[eye]})`);
  }
  /* the nerves' and the hormones' colours are read from the lists above; the others are repeated where they are drawn */
  if (!["nervous", "endocrine"].includes(id)) for (const [c, what] of legend)
    if (html.split(c).length < 3) bad.push(`"${what}" (${c}) is in the legend but drawn nowhere`);
  failed += bad.length;
  console.log(`  ${bad.length ? "✗" : "✓"} ${id}: ${legend.length} colours, nearest pair ${Object.entries(low).map(([k, d]) => `${k} ${d.toFixed(1)}`).join(", ")}`);
  bad.forEach(b => console.log(`      ${b}`));
}
console.log(failed ? `\n${failed} problem(s).` : "\nEvery layer's colours stay apart.");
process.exit(failed ? 1 : 0);
