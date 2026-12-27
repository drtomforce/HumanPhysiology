/* What the page's own model says for this ride: a healthy kidney with plenty of water, or after 12 hours without any
   (<html data-water="little">). Everything along the nephron is read at a place i on its way, as KidneyShape counts them. */
const Recording = (() => {
  const S = KidneyShape, THIRSTY = document.documentElement.dataset.water === "little", { R, D, N } = Kidney.settle(THIRSTY, document.documentElement.dataset.glucose === "high" ? 360 : undefined, document.documentElement.dataset.loop === "on"), LAST = S.seg.cd.to;
  const rgb = c => c.match(/[\d.]+/g).slice(0, 3).map(Number);
  /* the share of the filtrate still in the tubule, its osmolality, and that of the tissue around it */
  const at = i => { const q = S.on(i); return { ...Kidney.fracOsm(q.seg, q.t, q.y, N), around: N.Iy(q.y), seg: q.seg.id }; };
  const table = Array.from({ length: LAST + 1 }, (_, i) => at(i));
  /* the salt still in the tubule, as a share of what was filtered. The model has the osmolality of all that is dissolved; what
     leaks back in on the way down is left out, so salt only ever leaves */
  let least = 1; const salt = table.map(q => least = Math.min(least, q.seg === "tdl" ? least : q.f * q.o / 290));
  const from = (list, i) => { i = clamp(i, 0, LAST - .001); const k = Math.floor(i); return lerp(list[k], list[k + 1], i - k); }, water = table.map(q => q.f);
  return { THIRSTY, R, D, N, at, water: i => from(water, i), salt: i => from(salt, i), osmColour: o => rgb(Kidney.osmColor(o)), urine: rgb(Kidney.urineColor(D.uosm)), show(){} };
})();
