// Page stubs for the pupil portion of organs/eyes.html. The reflex uses dim light.
const O = {state:()=>({phase:"rest"})};
const clamp = (x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const P = {age:25, pdrug:"none", rp:0, amd:false, lesion:"none", glauc:0};
const V = {torch:"off"};
function pupilOf(p, L, near = 0){
  if (p.pdrug === "atropine") return 8;
  if (p.pdrug === "pilocarpine") return 1.5;
  let d = 4.9 - 3 * Math.tanh(.4 * Math.log10(Math.max(1e-4, L)));
  d = 2 + (d - 2) * clamp(1 - .009 * Math.max(0, p.age - 25), .35, 1);
  if (p.light === "day" && O.state().phase === "exercise") d += .6;
  d -= .5 * clamp(near / 3);
  return clamp(d, 1.5, 8.5);
}
/* the pupillary light reflex: a dim room (1 cd/m²), a torch (~2,000) in one eye; the pretectum
   drives both Edinger–Westphal nuclei equally, so both pupils follow the light the lit eye reports */
function afferent(p, eye){
  let a = 1;
  if (p.lesion === "lon" && eye === "L") a *= .2;
  a *= 1 - .6 * p.glauc / 100;
  a *= 1 - .5 * p.rp / 100;
  if (p.amd) a *= .92;
  return a;
}
function pupils(p, torch){
  const a = torch === "L" ? afferent(p, "L") : torch === "R" ? afferent(p, "R") : 0;
  const d = pupilOf({ ...p, light: "dim" }, 1 + 2000 * a);
  const aL = afferent(p, "L"), aR = afferent(p, "R");
  return { L: d, R: d, aL, aR, rapd: Math.abs(aL - aR) > .2 ? (aL < aR ? "L" : "R") : null };
}
const Sim = {S:{pu:pupils(P,V.torch)}};
