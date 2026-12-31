/* War of the microbiome: so far only the way into the crowd (stop 3 of lab/microbiome-ride-script.md), in a healthy gut and,
   with #antibiotics, after a course of them. */
const Microbiome = (() => {
  const abx = location.hash === "#antibiotics", { MB } = Microbes, now = Microbes.of(abx), css = getComputedStyle(document.documentElement);
  /* the colours of the gut page's microbe map, those of the light page: the haze is the same in the dark */
  const HUE = { bact: "#2a78d6", buty: "#1baf7a", other: "#a39786", bifi: "#8a5cc4", akk: "#c2569a", prot: "#eb6834", oral: "#e0a020" };
  /* after antibiotics one in eight is left: far more than in many patients (README) */
  const groups = MB.map(g => ({ ...g, colour: R3D.rgb(HUE[g.id]) })), caecum = caecumTrip({ busy: abx ? 1.3 : 1 });
  const crowd = crowdTrip({ groups, mix: now.pct, share: abx ? .125 : 1, food: abx ? 110 : 14, seconds: 14, stops: T => [{ id: abx ? "thinned" : "crowd", t: 0, still: T * .5 }] }), end = caecum.map.at(caecum.end); crowd.map = { at: () => end };
  const parts = [{ trip: caecum, real: 5 * 3600, lasts: 100 }, { trip: crowd, real: 5 * 3600 + 600, lasts: crowd.end }], ride = joinScenes(parts), { sceneAt, clock } = ride;
  /* C. difficile, awake: a rod, pale and lit so that it is found again */
  const rod = (ctx, { x, y, r, t }) => { const a = .5 + .25 * Math.sin(t * 14), dx = Math.cos(a) * r * 1.9, dy = -Math.sin(a) * r * 1.9; Molecules.glow(ctx, x, y, r * 1.7); ctx.lineCap = "round"; for (const [c, w, k] of [["#8a5a10", 1.5, 0], ["#ffd766", 1.24, .04], ["#fff6d2", .42, .24]]){ ctx.beginPath(); ctx.moveTo(x - dx - k * r, y - dy - k * r); ctx.lineTo(x + dx - k * r, y + dy - k * r); ctx.strokeStyle = c; ctx.lineWidth = r * w; ctx.stroke(); } };
  caecum.travellerSize = .013; crowd.travellerSize = .11; caecum.drawTraveller = crowd.drawTraveller = rod;
  const inColon = t => sceneAt(t) > 0 || t > caecum.stops[1].t;
  function pace(t, rate){ const x = parts[sceneAt(t)].rate / 30 * rate; return x > 1.06 ? `${+x.toFixed(1)} times faster than life` : x < .94 ? `slowed ${+(1 / x).toFixed(1)} times` : "as fast as in life"; }
  return Object.assign(ride, { abx, crowd, caecum, now, gauge: t => ({ label: "Species", text: inColon(t) ? `about ${Math.round(now.rich / 5) * 5}` : "not in the colon yet", share: inColon(t) ? now.rich / 200 : 0, colour: HUE.buty }),
    state: t => sceneAt(t) ? "picture enlarged about 20,000 times · colours as on the gut page’s microbe map" : `picture enlarged about twice · ileocaecal valve ${caecum.open(t) > .5 ? "open" : "shut"} · the bacterium drawn far too large`,
    timeText: (t, rate) => `about ${Math.round(clock(t) / 3600)} hours after the swallow · ${pace(t, rate)}` });
})();
