// Refresh the checked-in, file://-ready lab host without overwriting model.js.
import { readFile, writeFile } from "node:fs/promises";
const live = await readFile(new URL("../../organs/heart.html", import.meta.url), "utf8");
const start = live.indexOf("/* the coronary tree as curves");
const end = live.lastIndexOf("/*", live.indexOf("The inside of the heart: chambers", start));
if (start < 0 || end < start || !live.slice(start,end).endsWith("})();\n")) throw Error("Check Cor3D boundaries");
const deps = `O, $, esc, Heart, R3D, makeCanvas, smooth, clamp, gauss, lerp, mulb, owner, downstream,
  OCCL_LABEL, ART_VAR, D2R, TH_ANT, TH_POST, VH, U_TOP, angD, segmentAt, shapeR, h2w, w2h,
  RA_C, LA_C, AO_ROOT, PT_ROOT, OST`;
if (process.argv.includes("--extract")) {
  const model = live.slice(start,end).replace("const Cor3D = (() => {", "").replace(/\}\)\(\);\n$/, "}\n");
  await writeFile(new URL("model.js", import.meta.url),
    `"use strict";\nfunction createCoronaryModel({ ${deps} }){\nconst { v3, catmull, rgb, cmix, rgbs, newell, centroid } = R3D;\n${model}`, {flag:"wx"});
}
const html = (live.slice(0,start) + `const Cor3D = createCoronaryModel({ ${deps} });\n` + live.slice(end))
  .replace('<head>', '<head>\n<meta name="robots" content="noindex">\n<script src="../model.js"></script>')
  .replace("<title>The heart", "<title>Coronary lab")
  .replace(/^<link .*fonts\.g(?:oogleapis|static).*\n/gm, "")
  .replaceAll('href="../', 'href="../../../').replaceAll('src="../static/', 'src="../../../static/')
  .replaceAll('frame.src = `../rides/', 'frame.src = `../../../rides/');
await writeFile(new URL("organs/heart.html", import.meta.url), html);
