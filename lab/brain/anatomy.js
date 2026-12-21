// Lateral diagram and intact regional activity from organs/brain.html.
const TAU=2*Math.PI;
let state="rest", actT=0;
const MET = {
  rest: { cbf: 1, o2: 1, glu: 1, hz: "10", band: "alpha, eyes closed" }, meal: { cbf: 1, o2: 1, glu: 1, hz: "10", band: "alpha and beta" },
  exercise: { cbf: 1.15, o2: 1.08, glu: .95, hz: "20", band: "beta" }, wake: { cbf: .97, o2: .97, glu: .97, hz: "10", band: "alpha" },
  n1: { cbf: .95, o2: .95, glu: .92, hz: "6", band: "theta" }, n2: { cbf: .88, o2: .86, glu: .8, hz: "13", band: "spindles on theta" },
  n3: { cbf: .76, o2: .75, glu: .62, hz: "1", band: "delta" }, rem: { cbf: 1.05, o2: 1, glu: .96, hz: "5", band: "sawtooth theta" }
};
const ACT = {
  rest:     { prefrontal: .55, motor: .2, sensory: .3, visual: .6, auditory: .35, broca: .3, wernicke: .4, cerebellum: .2, brainstem: .35, hypothalamus: .3, thalamus: .5, hippocampus: .35, amygdala: .2, pineal: .05, basal: .25, cingulate: .55 },
  meal:     { prefrontal: .4, motor: .3, sensory: .45, visual: .5, auditory: .4, broca: .35, wernicke: .4, cerebellum: .25, brainstem: .6, hypothalamus: .85, thalamus: .5, hippocampus: .3, amygdala: .35, pineal: .05, basal: .5, cingulate: .4 },
  exercise: { prefrontal: .3, motor: .95, sensory: .8, visual: .7, auditory: .4, broca: .1, wernicke: .15, cerebellum: .95, brainstem: .85, hypothalamus: .6, thalamus: .65, hippocampus: .5, amygdala: .3, pineal: .03, basal: .75, cingulate: .45 },
  wake:     { prefrontal: .35, motor: .2, sensory: .3, visual: .25, auditory: .4, broca: .1, wernicke: .15, cerebellum: .15, brainstem: .45, hypothalamus: .4, thalamus: .5, hippocampus: .25, amygdala: .2, pineal: .7, basal: .2, cingulate: .35 },
  n1:       { prefrontal: .2, motor: .12, sensory: .15, visual: .2, auditory: .2, broca: .05, wernicke: .1, cerebellum: .1, brainstem: .3, hypothalamus: .5, thalamus: .35, hippocampus: .25, amygdala: .15, pineal: .8, basal: .15, cingulate: .25 },
  n2:       { prefrontal: .15, motor: .1, sensory: .12, visual: .12, auditory: .15, broca: .05, wernicke: .08, cerebellum: .1, brainstem: .3, hypothalamus: .55, thalamus: .6, hippocampus: .35, amygdala: .12, pineal: .85, basal: .12, cingulate: .2 },
  n3:       { prefrontal: .3, motor: .2, sensory: .2, visual: .15, auditory: .15, broca: .1, wernicke: .1, cerebellum: .1, brainstem: .3, hypothalamus: .65, thalamus: .45, hippocampus: .6, amygdala: .1, pineal: .9, basal: .1, cingulate: .2 },
  rem:      { prefrontal: .12, motor: .45, sensory: .3, visual: .75, auditory: .3, broca: .2, wernicke: .3, cerebellum: .3, brainstem: .9, hypothalamus: .45, thalamus: .6, hippocampus: .65, amygdala: .85, pineal: .7, basal: .35, cingulate: .7 }
};
const OUTLINE = "M88 236 C84 168 120 108 180 78 C240 46 320 36 392 52 C462 68 520 112 540 176 C552 222 540 270 512 294 C496 306 478 312 462 314 C430 322 404 336 370 344 C330 354 270 350 226 334 C200 324 182 308 182 292 C180 286 176 284 168 284 C130 284 96 270 88 236 Z";
const MEDIAL = "M88 236 C84 168 120 108 180 78 C240 46 320 36 392 52 C462 68 520 112 540 176 C552 222 540 270 512 294 C496 306 478 312 462 314 C440 314 420 306 404 296 C390 286 376 266 356 258 C330 252 310 258 296 262 C260 270 230 272 196 272 C150 272 100 264 88 236 Z";
const SKULL = "M70 236 C64 160 108 92 172 60 C236 26 322 14 398 30 C478 46 546 100 566 170 C582 232 572 304 556 352 C542 398 506 422 462 424 C430 424 402 418 384 412 L338 408 C330 382 322 336 314 302 C296 296 276 294 248 292 C200 292 140 292 110 284 C86 276 72 260 70 236 Z";
const CBL = "M404 330 C430 312 480 310 510 324 C534 338 534 372 504 388 C470 402 428 396 410 376 C398 360 396 344 404 330 Z";
const STEM = "M336 330 C328 352 326 374 334 392 C338 404 342 418 344 450 L374 450 C376 420 382 400 390 380 C398 360 398 344 392 326 Z";
const CS = [[326, 20], [318, 60], [306, 100], [296, 140], [286, 180], [276, 222], [272, 244]];
const SF = [[150, 300], [190, 282], [230, 262], [272, 244], [320, 234], [372, 222]];
const pts = a => a.map(p => p.join(" ")).join(" L");
const poly = a => "M" + pts(a) + " Z";
const rev = a => a.slice().reverse();
const LOBES_OUT = {
  frontal: poly([[0, 0], [326, 0], ...CS, ...rev(SF).slice(3), [0, 320]]),
  parietal: poly([[326, 0], [480, 0], [472, 70], [466, 140], [462, 214], [372, 222], [320, 234], [272, 244], ...rev(CS).slice(1)]),
  occipital: poly([[480, 0], [600, 0], [600, 450], [452, 450], [452, 330], [456, 318], [460, 260], [462, 214], [466, 140], [472, 70]]),
  temporal: poly([...SF, [462, 214], [460, 260], [456, 318], [452, 330], [452, 450], [150, 450]])
};
const LOBES_MID = {
  frontal: poly([[0, 0], [322, 0], [322, 130], [300, 300], [0, 300]]),
  parietal: poly([[322, 0], [476, 0], [470, 70], [450, 150], [420, 230], [300, 300], [322, 130]]),
  occipital: poly([[476, 0], [600, 0], [600, 450], [420, 450], [420, 230], [450, 150], [470, 70]])
};
const brainSvg = $("#brainFig");
const anat = { glows: [], view: "out" };
(() => {
  const svg = brainSvg, defs = el("defs", {}, svg);
  el("path", { d: OUTLINE }, el("clipPath", { id: "clipOut" }, defs));
  el("path", { d: MEDIAL }, el("clipPath", { id: "clipMid" }, defs));
  const rg = el("radialGradient", { id: "glow" }, defs);
  el("stop", { offset: "0", "stop-color": "var(--act)", "stop-opacity": ".95" }, rg);
  el("stop", { offset: ".55", "stop-color": "var(--act)", "stop-opacity": ".45" }, rg);
  el("stop", { offset: "1", "stop-color": "var(--act)", "stop-opacity": "0" }, rg);

  /* ---------- outside (lateral) view ---------- */
  const out = el("g", { class: "only-out" }, svg);
  el("path", { d: CBL, fill: "var(--cbl)", stroke: "var(--cortex-line)", "stroke-width": 1.5, "data-part": "cerebellum" }, out);
  [["M414 352 C450 338 500 338 528 352"], ["M410 366 C450 354 500 356 524 368"], ["M418 340 C460 326 500 326 522 336"], ["M424 380 C460 372 490 374 512 380"]].forEach(([d]) => el("path", { d, class: "b-sulcus" }, out));
  el("path", { d: STEM, fill: "var(--stem)", stroke: "var(--cortex-line)", "stroke-width": 1.5, "data-part": "brainstem" }, out);
  el("path", { d: "M343 412 L377 412 L374 450 L345 450 Z", fill: "var(--stem)", stroke: "var(--cortex-line)", "stroke-width": 1, opacity: .85, "data-part": "spinalCord" }, out);
  el("path", { d: "M332 368 C350 372 372 372 394 364", class: "b-sulcus" }, out);
  const cg = el("g", { "clip-path": "url(#clipOut)" }, out);
  for (const [id, d] of Object.entries(LOBES_OUT)) el("path", { d, class: "b-lobe", fill: `var(--${id})`, "data-part": id }, cg);
  ["M150 130 C190 104 230 92 290 88", "M128 196 C170 176 220 168 282 166", "M292 56 C282 100 272 150 256 216", "M352 56 C342 100 330 160 316 228",
   "M340 140 C380 130 420 132 470 150", "M240 296 C290 282 350 270 420 262 C440 262 452 270 460 282", "M250 322 C300 316 360 310 430 300",
   "M490 140 C500 190 498 240 486 284", "M110 210 C120 180 140 160 160 150", "M200 60 C210 80 216 96 214 120", "M400 70 C396 92 398 110 410 124", "M380 180 C400 196 430 200 452 196"]
    .forEach(d => el("path", { d, class: "b-sulcus" }, cg));
  /* motor and sensory strips either side of the central sulcus */
  const shift = (a, dx) => "M" + a.map(([x, y]) => `${x + dx} ${y}`).join(" L");
  el("path", { d: shift(CS, -13), class: "b-strip", stroke: "#d9473a", "stroke-width": 22, "data-part": "motorCortex" }, cg);
  el("path", { d: shift(CS, 13), class: "b-strip", stroke: "#3f8fe0", "stroke-width": 22, "data-part": "sensoryCortex" }, cg);
  const areas = el("g", { class: "b-areas" }, cg);
  const area = (part, attrs, col, label, lx, ly) => { el("ellipse", { ...attrs, class: "b-area", fill: col, "data-part": part }, areas); if (label){ const t = el("text", { x: lx, y: ly, class: "b-label in", "text-anchor": "middle", style: "font-size:10.5px" }, areas); t.textContent = label; } };
  area("prefrontal", { cx: 156, cy: 170, rx: 58, ry: 50 }, "#8a5cc4", "Prefrontal", 156, 174);
  area("broca", { cx: 224, cy: 248, rx: 30, ry: 17, transform: "rotate(-22 224 248)" }, "#d08a26", "Broca’s", 224, 252);
  area("auditoryCortex", { cx: 322, cy: 254, rx: 28, ry: 11, transform: "rotate(-12 322 254)" }, "#5f9e4b", "", 0, 0);
  area("wernicke", { cx: 404, cy: 240, rx: 30, ry: 17, transform: "rotate(-10 404 240)" }, "#1597a8", "Wernicke’s", 404, 244);
  area("visualCortex", { cx: 526, cy: 226, rx: 22, ry: 46 }, "#c2569a", "", 0, 0);
  el("path", { d: "M" + pts(CS), class: "b-fissure" }, cg);
  el("path", { d: "M190 282 C230 262 300 238 372 222 C384 214 392 204 396 194", class: "b-fissure" }, cg);
  el("path", { d: OUTLINE, class: "b-out" }, out);
  const actOut = el("g", { class: "b-act" }, el("g", { "clip-path": "url(#clipOut)" }, out));
  const actOut2 = el("g", { class: "b-act" }, out);
  const glow = (g, region, cx, cy, rx, ry, rot = 0) => anat.glows.push({ region, n: el("ellipse", { cx, cy, rx, ry, fill: "url(#glow)", opacity: 0, transform: `rotate(${rot} ${cx} ${cy})` }, g) });
  glow(actOut, "prefrontal", 150, 170, 80, 70); glow(actOut, "motor", 292, 140, 24, 100, 14); glow(actOut, "sensory", 320, 146, 24, 100, 14);
  glow(actOut, "broca", 224, 248, 40, 28); glow(actOut, "wernicke", 404, 240, 40, 28); glow(actOut, "auditory", 320, 256, 40, 22);
  glow(actOut, "visual", 524, 226, 40, 60); glow(actOut2, "cerebellum", 468, 356, 64, 44); glow(actOut2, "brainstem", 362, 380, 30, 50);
  const lab = (g, t, x, y, a = "middle", cls = "", lead) => { if (lead) el("path", { d: `M${lead[0]} ${lead[1]} L${lead[2]} ${lead[3]}`, class: "b-lead" }, g); const n = el("text", { x, y, class: "b-label " + cls, "text-anchor": a }, g); n.textContent = t; };
  lab(out, "Frontal lobe", 190, 120, "middle", "in"); lab(out, "Parietal lobe", 410, 100, "middle", "in"); lab(out, "Temporal lobe", 330, 316, "middle", "in");
  lab(out, "Occipital", 500, 160, "middle", "in");
  lab(out, "Motor strip", 236, 22, "end", "", [240, 18, 312, 54]); lab(out, "Sensory strip", 400, 22, "start", "", [396, 18, 338, 54]);
  lab(out, "Cerebellum", 560, 420, "end", "", [530, 408, 500, 384]); lab(out, "Brainstem", 312, 420, "end", "", [316, 416, 338, 400]);
  lab(out, "Spinal cord", 312, 444, "end", "", [316, 440, 344, 438]); lab(out, "Hearing", 300, 290, "end", "", [302, 286, 318, 262]); lab(out, "Vision", 584, 290, "end", "", [570, 280, 534, 256]);
})();
const cortical=new Set(["prefrontal","motor","sensory","visual","auditory","broca","wernicke"]);
function activity(region,t,left=true){
  let a=ACT[state][region];
  if(state==="n3" && cortical.has(region)) a*=.35+.65*Math.max(0,Math.sin(TAU*.8*t));
  a*=.88+.12*Math.sin(t*2.3+region.length);
  if(region==="motor" && state==="exercise") a*=.75+.25*Math.abs(Math.sin(TAU*1.4*t));
  if(affected(region,left)) a*=.08;
  return cortical.has(region)?a*flowFactor():a;
}
function animateReference(dt,elapsed){
  actT=elapsed;
  eegTrace(dt,elapsed);
  for(const g of anat.glows) g.n.setAttribute("opacity",(.85*activity(g.region,actT)).toFixed(3));
}
