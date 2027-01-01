// Refresh the checked-in, file://-ready lab host without overwriting model.js.
import { readFile, writeFile } from "node:fs/promises";
const live = await readFile(new URL("../../organs/heart.html", import.meta.url), "utf8");
const start = live.indexOf("/* the coronary tree as curves");
const end = live.lastIndexOf("/*", live.indexOf("The inside of the heart: chambers", start));
if (start < 0 || end < start || !live.slice(start,end).endsWith("})();\n")) throw Error("Check Cor3D boundaries");
const deps = `O, $, esc, Heart, R3D, makeCanvas, smooth, clamp, gauss, lerp, mulb, owner, downstream,
  OCCL_LABEL, ART_VAR, D2R, TH_ANT, TH_POST, VH, U_TOP, angD, segmentAt, shapeR, h2w, w2h,
  RA_C, LA_C, AO_ROOT, PT_ROOT, OST`;
const html = (live.slice(0,start) + `const Cor3D = createCoronaryModel({ ${deps}, trace, leadGrid: () => GRID12 });\n` + live.slice(end))
  // Extend only the organ's local canvas helper. The second copy belongs to R3D.
  .replace("function makeCanvas(node){", "function makeCanvas(node, extraHeight = 0){")
  .replace('node.style.height = h + "px"; node.width = Math.round(cw * dpr); node.height = Math.round(h * dpr);',
    'const total = h + (extraHeight ? extraHeight() : 0); node.style.height = total + "px"; node.width = Math.round(cw * dpr); node.height = Math.round(total * dpr);')
  .replace("White dots are blood:", "The ECG shows the same beat as the heart. Each trace ends at the right edge of its lead. Triangles mark ST shifts. White dots are blood:")
  .replace("Tap an artery, then block it:", "The dots stop at a complete blockage. The supply estimate includes a little blood from other routes, which are not drawn. Tap an artery, then block it:")
  .replace("Cor3D.step(dt, real)", "Cor3D.step(Math.min(dt, .05), real)")
  .replace('<head>', '<head>\n<meta name="robots" content="noindex">\n<script src="../model.js"></script>')
  .replace("<title>The heart", "<title>Coronary lab")
  .replace(/^<link .*fonts\.g(?:oogleapis|static).*\n/gm, "")
  .replaceAll('href="../', 'href="../../../').replaceAll('src="../static/', 'src="../../../static/')
  .replaceAll('frame.src = `../rides/', 'frame.src = `../../../rides/');
await writeFile(new URL("organs/heart.html", import.meta.url), html);
