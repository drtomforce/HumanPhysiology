// Reuse the heart without loading the deep dive, even from file://.
import { readFile,writeFile } from "node:fs/promises";
const live=await readFile(new URL("../../organs/heart.html",import.meta.url),"utf8");
function block(first,after) {
  const a=live.indexOf(first), b=live.indexOf(after,a);
  if(a<0||b<a) throw Error("Check the simulation boundary at "+first);
  return live.slice(a,b).trimEnd();
}
// Skip explanatory blocks from the full page. Keep inline notes and equations.
const equations=block("const clamp = (v, a = 0, b = 1)","const Heart = makeHeart()")
  .replace(/^[ \t]*\/\*(?:(?!\*\/)[\s\S])*\*\/\n/gm,"");
// The host assumes SA supply from proximal RCA and AV supply with PL.
const original='sa: tr && a.has("rcaProx") ? .82 : 1, pr: tr && a.has("pl")';
if(!equations.includes(original)) throw Error("Review nodal artery origins in effects()");
const routed=equations.replace(original,
  'sa: tr && a.has(S.saSource) ? .82 : 1, pr: tr && a.has(S.avSource)');
const source=`// Copied by copy-simulation.mjs from organs/heart.html. No organ UI or second clock.
"use strict";
function coronarySimulation(state){
${block("const PHASES = [","const PHASE_BY_ID")}
const O={state:()=>state, vitals:()=>PHASES.find(p=>p.id===state.phase).vitals};
// Nodal effects follow the selected anatomy. See copy-simulation.mjs.
${routed}
${block("function trace(ctx, x0,","/* ===")}
${block("const GRID12 =","function draw12()")}
return {heart:makeHeart(),GRID12,trace,downstream,owner,OCCL_LABEL};
}
`;
const dest=new URL("simulation.js",import.meta.url);
if(process.argv.includes("--check")){
  if(source!==await readFile(dest,"utf8")) throw Error("Refresh simulation.js from the live heart");
}else await writeFile(dest,source);
