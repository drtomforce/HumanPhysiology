/* The colon's community, from organs/gut.html: change it there first. */
const Microbes = (() => {
/* copy */
const MB = [
  { id: "bact", name: "Bacteroides", c: "--s1", rod: true },
  { id: "buty", name: "Butyrate makers", c: "--s3", rod: true },
  { id: "other", name: "Other Firmicutes", c: "--s6", rod: false },
  { id: "bifi", name: "Bifidobacteria", c: "--s4", rod: true },
  { id: "akk", name: "Mucus eaters (Akkermansia)", c: "--s5", rod: false },
  { id: "prot", name: "Proteobacteria (E. coli)", c: "--s2", rod: true },
  { id: "oral", name: "Mouth bacteria", c: "--glu", rod: false }
];
function microbes(p, D){
  const fib = p.fibre / 25, a = p.abx;
  const w = {
    bact: 30 * (1 + .12 * (fib - 1)) * (a ? .6 : 1),
    buty: 24 * Math.pow(fib, .8) * (a ? .22 : 1) * (p.cholera ? .5 : 1),
    other: 33 * (a ? .5 : 1),
    bifi: 7 * Math.sqrt(fib) * (1 + D.lacMal / 12) * (a ? .3 : 1),
    akk: 3 * (fib < 1 ? 1 + 2.5 * (1 - fib) : Math.pow(fib, -.3)) * (a ? .5 : 1),
    prot: 2.5 * (a ? 5 : 1) * (1 + 1.5 * p.coeliac) * (p.cholera ? 3 : 1),
    oral: .4 * (p.ppi ? 8 : 1) * (a ? 1.5 : 1)
  };
  const sum = Object.values(w).reduce((x, y) => x + y, 0), pct = Object.fromEntries(Object.entries(w).map(([k, v]) => [k, 100 * v / sum]));
  const rich = Math.round(190 * (a ? .55 : 1) * (.7 + .3 * Math.min(1.4, fib)) * (p.cholera ? .7 : 1));
  const butyShare = .08 + .12 * pct.buty / 100 / .24;  /* butyrate is ~20% of SCFA in a healthy colon (60:20:20) */
  const buty = D.scfa * clamp(butyShare, .05, .35);
  const fph = clamp(7.2 - .0022 * (D.scfa - 300), 5.6, 7.6);
  return { pct, rich, buty, fph };
}
/* end of copy */
/* without milk sugar or disease. rich: the number of species, pct: each group's share */
return { MB, of: (abx = false, fibre = 25) => microbes({ fibre, abx, coeliac: 0, cholera: false, ppi: false }, { lacMal: 0, scfa: 350 }) };
})();
