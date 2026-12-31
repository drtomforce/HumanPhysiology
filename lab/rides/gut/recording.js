/* What the page's own model says about this meal: toast for starch, a mixed meal for lipids. Each scene keeps the
   squeezing of the muscle for the stretch of time it shows. */
const Recording = (() => {
  const R = Gut.meal(document.documentElement.dataset.meal === "mixed" ? "mixed" : "toast"), PEAK = { stomach: .52, duodenum: .74 };
  /* a stretch from a minute on. force(s): 0 at rest, 1 for the strongest squeeze, s seconds after its start */
  function stretch(site, minute, seconds, before = 20){
    const list = Gut.waves(site, minute, seconds + before), force = s => { const x = clamp((s + before) * 50, 0, list.length - 1.001), i = Math.floor(x); return Math.min(1, lerp(list[i], list[i + 1], x - i) / PEAK[site]); };
    const starts = []; for (let i = 1; i < list.length; i++) if (list[i] > .02 && list[i - 1] <= .02 && (!starts.length || i / 50 - before - starts.at(-1) > 2)) starts.push(i / 50 - before);
    return { site, minute, force, starts };
  }
  const at = (key, minute) => Gut.atT(R[key], minute);
  return { stretch, at, lag: R.S.lag, show(){},
    /* kcal a minute leaving the stomach, and how far the sphincter of Oddi is open: from the CCK, as in the 3D figure */
    emptying: m => at("rate", m), oddi: m => clamp((at("cck", m) - 1.15) / 1.5) };
})();
