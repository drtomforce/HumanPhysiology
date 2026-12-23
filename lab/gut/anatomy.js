// The diagrams of organs/gut.html: the tract, and the wall close-up. The markers move once
// (moveTracers) and are drawn by both the diagram (animateTract) and the 3D model.
const C=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
function withNormals(pts){
  return pts.map((q, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [q[0], q[1], -dy / l, dx / l]; });
}
function samplePath(svg, d, stepPx = 2){
  const p = el("path", { d, fill: "none", stroke: "none" }, svg), L = p.getTotalLength(), n = Math.max(2, Math.ceil(L / stepPx)), pts = [];
  for (let i = 0; i <= n; i++){ const q = p.getPointAtLength(L * i / n); pts.push([q.x, q.y]); }
  p.remove();
  return withNormals(pts);
}
function polyPts(pts){ /* straight segments → evenly spaced points */
  const out = [];
  for (let i = 0; i < pts.length - 1; i++){ const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2)); for (let k = 0; k < n; k++) out.push([lerp(x0, x1, k / n), lerp(y0, y1, k / n)]); }
  out.push(pts[pts.length - 1]); return withNormals(out);
}
const pick = (pts, f) => pts[Math.min(pts.length - 1, Math.max(0, Math.round(f * (pts.length - 1))))];
function label(g, x, y, s, ax, ay, anchor = "start", cls = "g-label"){
  if (ax !== undefined) el("path", { d: `M${ax} ${ay} L${anchor === "end" ? x + 4 : x - 4} ${y - 4}`, class: "g-lead" }, g);
  const t = el("text", { x, y, class: cls, "text-anchor": anchor }, g); t.textContent = s; return t;
}
const TR = {
  eso: "M292 10 C294 50 297 86 300 118",
  les: "M299 112 L305 132",
  stomach: "M304 128 C302 106 324 88 352 90 C384 92 404 118 404 152 C404 196 384 232 346 246 C312 258 278 248 256 230 L248 222 L240 214 L246 204 L256 210 C272 222 296 226 316 218 C340 208 348 184 342 160 C338 144 326 132 318 130 Z",
  stLine: [[308, 132], [336, 108], [372, 116], [388, 156], [372, 204], [332, 234], [290, 234], [258, 218]],
  duo: "M244 212 C228 212 214 226 212 246 C210 274 210 300 222 318 C236 336 268 336 286 322 C294 314 298 304 300 296",
  jej: "M300 296 C330 284 400 286 410 312 C420 340 340 336 336 360 C332 386 420 378 424 404 C428 430 350 430 330 420",
  ile: "M330 420 C306 410 250 400 240 420 C230 442 310 446 306 468 C302 490 226 486 206 474 C190 466 176 462 162 468",
  colon: "M150 470 C142 420 138 340 144 282 C148 262 162 254 182 256 C240 262 280 296 330 286 C380 276 420 250 446 254 C462 258 466 290 464 330 C462 380 460 420 456 452",
  sig: "M456 452 C452 490 420 512 384 504 C350 496 316 504 308 526",
  rect: "M308 526 C304 546 304 566 304 584",
  anus: "M304 584 L304 604",
  app: "M142 512 C134 532 144 550 158 556",
  liver: "M58 150 C58 102 120 70 200 72 C262 74 300 86 318 100 C300 110 284 126 268 150 C250 176 210 196 160 200 C110 204 58 190 58 150 Z",
  panc: "M226 300 C224 280 238 268 258 270 C300 276 350 262 396 252 C410 250 416 264 404 272 C360 294 300 298 266 308 C246 314 228 314 226 300 Z",
  /* the lab adds the ducts: right and left hepatic, common bile duct, cystic, pancreatic */
  hepR: "M192 148 C210 158 230 162 238 174", hepL: "M274 122 C262 142 246 158 238 174",
  cbd: "M238 174 C240 182 240 188 239 196 C237 216 244 236 241 254 C239 270 234 284 220 291",
  cystic: "M223 185 C227 178 231 192 239 196",
  duct: "M398 261 C360 272 322 280 290 286 C268 290 244 288 220 291"
};
const ST_ANCHOR = [272, 166];
const tFig=$("#tractFig"), zFig=$("#zoomFig");
let tDyn=null, tGeo=null, zDyn=null;
const pool=(n,r,color)=>({r,color,list:Array.from({length:n},()=>({u:rnd(),v:rnd()*2-1,s:.5+rnd(),o:0,f:0}))});
const tracers={st:pool(80,3,"--chyme"),acid:pool(26,1.8,"--acid"),si:pool(110,2.4,"--chyme-2"),col:pool(80,3.2,"--s6"),wat:pool(60,1.8,"--water"),bile:pool(32,1.9,"--bile"),juice:pool(22,1.7,"--base")};
// How far the sphincter of Oddi is open, 0 to 1, from the CCK of the page's meal model (resting level 1). Opioids tighten it.
const oddi=()=>clamp((atT(Sim.R.cck,tm)-1.15)/1.5)*(P.opioid?.35:1);
// The ways bile and pancreatic juice can take through the ducts.
let ways=null;
function ductWays(){
  const path=d=>samplePath(tFig,d,2), [right,left,cbd,cystic,duct]=[TR.hepR,TR.hepL,TR.cbd,TR.cystic,TR.duct].map(path);
  const join=cbd.reduce((best,p,i)=>Math.hypot(p[0]-239,p[1]-196)<Math.hypot(cbd[best][0]-239,cbd[best][1]-196)?i:best,0);
  const store=cbd.slice(0,join).concat([...cystic].reverse());
  return {rightOut:right.concat(cbd),leftOut:left.concat(cbd),rightStore:right.concat(store),leftStore:left.concat(store),empty:cystic.concat(cbd.slice(join)),juice:duct};
}
function tubeDraw(g, d, w, part, extra = {}){
  el("path", { d, fill: "none", stroke: C("--wall-line"), "stroke-width": w + 3, "stroke-linecap": "round", "stroke-linejoin": "round" }, g);
  const wall = el("path", { d, fill: "none", stroke: C("--wall"), "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round" }, g);
  if (extra.haustra) el("path", { d, fill: "none", stroke: C("--wall-line"), "stroke-width": w, "stroke-dasharray": "1.5 9", opacity: .45 }, g);
  const lum = el("path", { d, fill: "none", stroke: C("--lumen"), "stroke-width": w * .42, "stroke-linecap": "round", "stroke-linejoin": "round" }, g);
  el("path", { d, class: "g-hit", "data-part": part, "stroke-width": Math.max(16, w + 6) }, g);
  return { wall, lum };
}
function buildTract(){
  tFig.innerHTML = "";
  if (!tGeo){
    const si = [...samplePath(tFig, TR.duo), ...samplePath(tFig, TR.jej), ...samplePath(tFig, TR.ile)];
    const col = [...samplePath(tFig, TR.colon), ...samplePath(tFig, TR.sig), ...samplePath(tFig, TR.rect)];
    const st = polyPts(TR.stLine), outline = samplePath(tFig, TR.stomach, 3).slice(0, 90);
    tGeo = { si, col, st, outline };
    ways = ductWays();
  }
  const neigh = el("g", { class: "g-neigh" }, tFig);
  el("path", { d: TR.liver, fill: C("--liver"), opacity: .32, stroke: C("--liver"), "stroke-width": 1.2, "data-part": "liver" }, neigh);
  el("ellipse", { cx: 214, cy: 202, rx: 11, ry: 19, transform: "rotate(28 214 202)", fill: C("--gall"), opacity: .7, stroke: C("--gall"), "data-part": "gallbladder" }, neigh);
  el("path", { d: TR.panc, fill: C("--panc"), opacity: .55, stroke: C("--panc"), "stroke-width": 1.2, "data-part": "pancreas" }, neigh);
  const lab = el("text", { x: 120, y: 132, class: "g-label in", "text-anchor": "middle" }, neigh); lab.textContent = "Liver";
  const inside = { hepR: "bileDuct", hepL: "bileDuct", cystic: "bileDuct", cbd: "bileDuct", duct: "pancDuct" };
  for (const [k, part] of Object.entries(inside)) el("path", { d: TR[k], class: "g-duct " + part }, neigh);
  /* small intestine (behind), then duodenum */
  const gSI = el("g", {}, tFig);
  const jej = tubeDraw(gSI, TR.jej, 14, "jejunum"), ile = tubeDraw(gSI, TR.ile, 12, "ileum");
  const duo = tubeDraw(gSI, TR.duo, 16, "duodenum");
  /* colon frame */
  const gC = el("g", { class: "g-colon" }, tFig);
  el("ellipse", { cx: 150, cy: 490, rx: 24, ry: 27, fill: C("--wall"), stroke: C("--wall-line"), "stroke-width": 1.5, "data-part": "caecum" }, gC);
  tubeDraw(gC, TR.app, 6, "appendix");
  const colon = tubeDraw(gC, TR.colon, 26, "colon", { haustra: true });
  tubeDraw(gC, TR.sig, 22, "sigmoid", { haustra: true });
  tubeDraw(gC, TR.rect, 26, "rectum");
  tubeDraw(gC, TR.anus, 11, "anus");
  el("circle", { cx: 162, cy: 468, r: 6, fill: C("--muscle"), stroke: C("--wall-line"), "data-part": "icv" }, gC);
  /* oesophagus */
  tubeDraw(tFig, TR.eso, 12, "oesophagus");
  el("path", { d: TR.les, stroke: C("--muscle"), "stroke-width": 15, "stroke-linecap": "round", fill: "none", "data-part": "les" }, tFig);
  /* stomach: regions clipped to its outline, scaled by its volume */
  const gS = el("g", {}, tFig);
  const defs = el("defs", {}, tFig), clip = el("clipPath", { id: "stClip" }, defs);
  el("path", { d: TR.stomach }, clip);
  el("path", { d: TR.stomach, fill: C("--wall-line") }, gS);
  const regions = el("g", { "clip-path": "url(#stClip)" }, gS);
  el("rect", { x: 230, y: 60, width: 200, height: 74, fill: C("--wall"), "data-part": "fundus" }, regions);
  el("rect", { x: 306, y: 134, width: 130, height: 140, fill: C("--mucosa"), "data-part": "gastricBody" }, regions);
  el("rect", { x: 220, y: 134, width: 86, height: 140, fill: C("--wall"), "data-part": "antrum" }, regions);
  el("path", { d: "M318 142 C330 160 332 196 314 210 M332 120 C352 140 362 182 344 214 M356 104 C380 128 384 180 362 222", stroke: C("--wall-line"), "stroke-width": 1, fill: "none", opacity: .45, "pointer-events": "none" }, gS);
  const ulcerG = el("g", { "pointer-events": "none" }, gS);
  const stDots = el("g", { "pointer-events": "none" }, gS);
  el("path", { d: "M238 204 L246 222", stroke: C("--muscle"), "stroke-width": 9, "stroke-linecap": "round", "data-part": "pylorus" }, tFig);
  /* where a duct runs behind the stomach's exit or the colon, dashes show the way */
  const over = el("g", { class: "g-neigh" }, tFig);
  for (const [k, part] of Object.entries(inside)){
    el("path", { d: TR[k], class: "g-behind " + part }, over);
    el("path", { d: TR[k], class: "g-hit", "data-part": part, "stroke-width": 11 }, over);
  }
  el("circle", { cx: 220, cy: 291, r: 4.5, fill: C("--muscle"), stroke: C("--wall-line"), "data-part": "ampulla" }, over);
  const ductDots = el("g", { "pointer-events": "none" }, over);
  const duoUlcer = el("g", { "pointer-events": "none" }, tFig);
  const siDots = el("g", { "pointer-events": "none" }, tFig), colDots = el("g", { class: "g-colon", "pointer-events": "none" }, tFig);
  /* labels */
  const L = el("g", {}, tFig), LC = el("g", { class: "g-colon" }, tFig), LN = el("g", { class: "g-neigh" }, tFig);
  const colonic = /^(Colon|Sigmoid colon|Rectum|Anus|Ileocaecal valve|Caecum|Appendix)$/, beside = /^(Pancrea|Gallbladder|Bile|Ampulla)/;
  const host = s => colonic.test(s) ? LC : beside.test(s) ? LN : L;
  [["Oesophagus", 430, 30, 296, 60], ["Lower oesophageal sphincter", 392, 62, 306, 122], ["Fundus", 430, 92, 384, 104], ["Body", 430, 160, 402, 168],
   ["Pancreas", 486, 270, 402, 262], ["Pancreatic duct", 486, 304, 352, 274], ["Jejunum", 486, 404, 426, 404], ["Colon", 486, 344, 466, 344], ["Sigmoid colon", 486, 500, 446, 492],
   ["Rectum", 340, 562, 310, 562], ["Anus", 340, 600, 308, 600]].forEach(([s, x, y, ax, ay]) => label(host(s), x, y, s, ax, ay, "start"));
  [["Gallbladder", 118, 226, 206, 212], ["Antrum", 118, 184, 268, 232], ["Pylorus", 118, 252, 238, 214], ["Duodenum", 118, 290, 208, 274], ["Ampulla", 118, 328, 217, 293], ["Bile ducts", 118, 158, 214, 160],
   ["Ileum", 118, 418, 236, 428], ["Ileocaecal valve", 118, 456, 158, 466], ["Caecum", 118, 520, 128, 504], ["Appendix", 118, 566, 154, 556]].forEach(([s, x, y, ax, ay]) => label(host(s), x, y, s, ax, ay, "end"));
  tDyn={gS,ulcerG,duoUlcer,duo,jej,ile,colon};
  const hosts={st:stDots,acid:stDots,si:siDots,col:colDots,wat:siDots,bile:ductDots,juice:ductDots};
  for(const [name,m] of Object.entries(tracers)) m.nodes=m.list.map(()=>el("circle",{r:m.r,fill:C(m.color),opacity:0},hosts[name]));
  renderTractState();
}
function renderTractState(){
  if (!tDyn) return;
  const U = Sim.U, d = tDyn;
  d.ulcerG.innerHTML = ""; d.duoUlcer.innerHTML = "";
  if (U && (U.state === "yes" || U.state === "heal")){
    const host = U.where === "stomach" ? d.ulcerG : d.duoUlcer, [x, y] = U.where === "stomach" ? [292, 236] : [226, 216];
    const heal = U.state === "heal";
    el("circle", { cx: x, cy: y, r: heal ? 5 : 8, fill: heal ? C("--mucosa") : C("--acid"), stroke: C("--ink"), "stroke-width": 1.2, opacity: heal ? .8 : .95 }, host);
    el("circle", { cx: x, cy: y, r: heal ? 2 : 3.5, fill: C("--ink"), opacity: heal ? .25 : .55 }, host);
    const t = el("text", { x: x + (U.where === "stomach" ? 0 : -14), y: y + (U.where === "stomach" ? 22 : -14), class: "g-label in sm halo", "text-anchor": U.where === "stomach" ? "middle" : "end" }, host); t.textContent = heal ? "Ulcer healing" : "Ulcer";
  }
  const pale = clamp(P.coeliac), wet = P.cholera ? 1 : 0;
  [d.duo, d.jej].forEach(t => t.wall.setAttribute("stroke", pale > .2 ? `color-mix(in srgb, ${C("--wall")} ${Math.round(100 - 55 * pale)}%, ${C("--serosa")})` : C("--wall")));
  [d.duo, d.jej, d.ile].forEach(t => t.lum.setAttribute("stroke", wet ? C("--water") : C("--lumen")));
  d.colon.lum.setAttribute("stroke", wet ? C("--water") : C("--lumen"));
}
/* how many markers each place shows, and how fast they move, as in animateTract() on the page:
   o is a marker's opacity, f its place along the stomach, small intestine or colon (0 to 1) */
function moveTracers(dt){
  const R=Sim.R, V=atT(R.vol,tm), {st,acid,si,col,wat}=tracers;
  const nSt=Math.round(80*clamp((V-10)/700));
  st.list.forEach((q,i)=>{
    q.o=i<nSt?.9:0;
    if(!q.o) return;
    q.u=(q.u+dt*.03*q.s)%1;
    q.f=Math.pow(q.u,.9);
  });
  const nA=Math.round(26*clamp(atT(R.acid,tm)/25));
  acid.list.forEach((q,i)=>{
    q.o=0;
    if(i>=nA) return;
    q.u=(q.u+dt*.05*q.s)%1;
    q.f=.2+.75*((i*.37)%1);
    q.o=1-q.u;
  });
  const stages=[atT(R.s1,tm),atT(R.s2,tm),atT(R.s3,tm)], per=si.list.length/3, sp=P.cholera?.09:.025;
  si.list.forEach((q,i)=>{
    const g=Math.floor(i/per);
    q.o=i-g*per<Math.round(per*clamp(stages[g]/90)) && (MEALS[P.meal].kcal || P.cholera)?.9:0;
    if(!q.o) return;
    q.u=(q.u+dt*sp*q.s)%1;
    q.f=(g+q.u)/3;
  });
  wat.list.forEach(q=>{
    q.o=P.cholera?.85:0;
    if(q.o) q.f=q.u=(q.u+dt*.12*q.s)%1;
  });
  /* bile leaves the liver all the time. While the sphincter is shut it goes to the gallbladder,
     and after a meal the gallbladder sends it back. A marker changes its way only when it sets off again. */
  const {bile,juice}=tracers, open=oddi();
  const run=(q,speed,choose)=>{
    const u=q.u+dt*speed*q.s;
    if(!dt || u>=1 || q.way===undefined) q.way=choose();
    q.f=q.u=u%1;
    q.o=q.way?.95:0;
  };
  bile.list.forEach((q,i)=>{
    const flows=(i>>2)/(bile.list.length/4)<open, side=i%4===2?"left":"right";
    run(q,.11,()=>i%2?(flows?"empty":""):(side+(flows?"Out":"Store")));
  });
  juice.list.forEach((q,i)=>run(q,.09,()=>i<juice.list.length*open?"juice":""));
  const nC=Math.round(28+52*clamp(atT(R.col,tm)/100)), csp=.012*35/Sim.D.ctt;
  col.list.forEach((q,i)=>{
    q.o=i<nC?.8:0;
    if(q.o) q.f=q.u=(q.u+dt*csp*q.s)%1;
  });
}
function animateTract(){
  const V=atT(Sim.R.vol,tm), s=.9+.2*clamp(V/900);
  tDyn.gS.setAttribute("transform",`translate(${ST_ANCHOR[0]} ${ST_ANCHOR[1]}) scale(${s.toFixed(3)}) translate(${-ST_ANCHOR[0]} ${-ST_ANCHOR[1]})`);
  const put=(m,at)=>m.list.forEach((q,i)=>{
    const n=m.nodes[i];
    n.setAttribute("opacity",q.o.toFixed(2));
    if(!q.o) return;
    const [x,y]=at(q);
    n.setAttribute("cx",x.toFixed(1));
    n.setAttribute("cy",y.toFixed(1));
  });
  const across=(pts,q,w)=>{ const [x,y,nx,ny]=pick(pts,q.f); return [x+nx*q.v*w,y+ny*q.v*w]; };
  put(tracers.st,q=>across(tGeo.st,q,30*(1-.65*q.f)*(.55+.45*clamp(V/600))));
  put(tracers.acid,q=>{ const [x,y,nx,ny]=pick(tGeo.outline,q.f), k=4+10*q.u; return [x+nx*k,y+ny*k]; });   // inwards; the page sends acid outwards
  for(const name of ["bile","juice"]) put(tracers[name],q=>pick(ways[q.way],q.f));
  put(tracers.si,q=>across(tGeo.si,q,3));
  put(tracers.wat,q=>across(q.v>.2?tGeo.col:tGeo.si,q,4));
  put(tracers.col,q=>across(tGeo.col,q,6));
}
function buildWall(){
  zFig.innerHTML = "";
  const g = el("g", {}, zFig), L = el("g", {}, zFig);
  const X0 = 20, X1 = 400;
  el("rect", { x: X0, y: 0, width: X1 - X0, height: 52, fill: C("--lumen") }, g);
  let d = `M${X0} 128 L${X0} 60`;
  for (let x = X0; x < X1; x += 24) d += ` C${x + 2} 30 ${x + 10} 30 ${x + 12} 46 C${x + 14} 30 ${x + 22} 30 ${x + 24} 60`;
  d += ` L${X1} 128 Z`;
  el("path", { d, fill: C("--mucosa"), stroke: C("--wall-line"), "stroke-width": 1, "data-part": "mucosa" }, g);
  for (let i = 0; i < 40; i++) el("circle", { cx: X0 + 8 + rnd() * (X1 - X0 - 16), cy: 66 + rnd() * 56, r: 1.4, fill: C("--wall-line"), opacity: .5, "pointer-events": "none" }, g);
  el("rect", { x: X0, y: 126, width: X1 - X0, height: 4, fill: C("--muscle"), "pointer-events": "none" }, g);
  el("rect", { x: X0, y: 130, width: X1 - X0, height: 66, fill: C("--submucosa"), "data-part": "submucosa" }, g);
  for (let x = X0 + 30; x < X1 - 20; x += 90){
    el("circle", { cx: x, cy: 168, r: 9, fill: C("--blood"), opacity: .85, "pointer-events": "none" }, g);
    el("circle", { cx: x + 22, cy: 172, r: 11, fill: C("--vein"), opacity: .75, "pointer-events": "none" }, g);
    el("circle", { cx: x + 44, cy: 164, r: 6, fill: C("--lymph"), stroke: C("--line-strong"), "pointer-events": "none" }, g);
  }
  const mei = el("g", { "data-part": "meissner" }, g);
  el("path", { d: `M${X0 + 10} 146 C120 136 180 154 260 142 S 360 150 ${X1 - 10} 144`, stroke: C("--plexus"), "stroke-width": 1.6, fill: "none" }, mei);
  [70, 190, 300].forEach(x => el("ellipse", { cx: x, cy: 145, rx: 11, ry: 6, fill: C("--plexus") }, mei));
  el("path", { d: `M${X0 + 10} 146 C120 136 180 154 260 142 S 360 150 ${X1 - 10} 144`, class: "g-hit", "stroke-width": 14, "data-part": "meissner" }, g);
  const circ = el("g", { "data-part": "circular" }, g);
  el("rect", { x: X0, y: 196, width: X1 - X0, height: 60, fill: C("--muscle") }, circ);
  for (let x = X0 + 6; x < X1; x += 9) el("ellipse", { cx: x, cy: 226, rx: 3, ry: 26, fill: C("--muscle-2"), opacity: .55 }, circ);
  const myen = el("g", {}, g);
  el("rect", { x: X0, y: 256, width: X1 - X0, height: 14, fill: C("--serosa"), "pointer-events": "none" }, myen);
  const icc = el("g", { "data-part": "icc" }, myen), iccN = [];
  for (let x = X0 + 30; x < X1 - 10; x += 52){
    const s = el("path", { d: `M${x} 263 l8 -5 M${x} 263 l-8 -5 M${x} 263 l8 5 M${x} 263 l-8 5 M${x} 263 l0 -7 M${x} 263 l0 7`, stroke: C("--s4"), "stroke-width": 2, "stroke-linecap": "round" }, icc);
    iccN.push(s);
  }
  el("rect", { x: X0, y: 256, width: X1 - X0, height: 14, fill: "transparent", "data-part": "icc" }, myen);
  const ganglia = [];
  [50, 150, 250, 350].forEach(x => { ganglia.push(el("ellipse", { cx: x, cy: 263, rx: 16, ry: 7, fill: C("--plexus"), "data-part": "myenteric" }, g)); });
  const longi = el("g", { "data-part": "longitudinal" }, g);
  el("rect", { x: X0, y: 270, width: X1 - X0, height: 44, fill: C("--muscle-2") }, longi);
  for (let y = 276; y < 312; y += 7) el("path", { d: `M${X0} ${y} L${X1} ${y}`, stroke: C("--muscle"), "stroke-width": 2, opacity: .6 }, longi);
  el("rect", { x: X0, y: 314, width: X1 - X0, height: 14, fill: C("--serosa"), stroke: C("--line-strong"), "stroke-width": .8, "data-part": "serosa" }, g);
  [["Lumen", 26, 0], ["Mucosa", 88, 404], ["Submucosa", 160, 404], ["Submucosal plexus", 146, 404], ["Circular muscle", 226, 404], ["Myenteric plexus + ICC", 263, 404], ["Longitudinal muscle", 292, 404], ["Serosa", 321, 404]]
    .forEach(([s, y, ax]) => { if (s === "Lumen"){ label(L, 30, 22, s); return; } label(L, 412, y + 4, s, ax, y, "start"); });
  /* lumen contents */
  const chy = Array.from({ length: 22 }, () => el("circle", { cx: X0 + rnd() * (X1 - X0), cy: 10 + rnd() * 30, r: 3, fill: C("--chyme"), opacity: .8 }, g));
  zDyn = { view: "wall", circ, iccN, ganglia, chy };
}
function animateWall(dt){
  const f=SW.force;
  zDyn.circ.setAttribute("opacity",(.75+.25*clamp(f)).toFixed(2));
  zDyn.iccN.forEach(n=>n.setAttribute("stroke-width",(2+2*SW.up).toFixed(2)));
  zDyn.ganglia.forEach(n=>n.setAttribute("opacity",(.6+.4*clamp(SW.spikeVis)).toFixed(2)));
  zDyn.chy.forEach((n,i)=>{ const x=+n.getAttribute("cx")+dt*(4+14*f)*(i%3+1)/2; n.setAttribute("cx",(x>400?20:x).toFixed(1)); });
}
