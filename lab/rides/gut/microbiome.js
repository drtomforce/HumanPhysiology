/* War of the microbiome, from lab/microbiome-ride-script.md: a spore of C. difficile in a healthy gut, or after a course of
   antibiotics (data-gut on the page). The first three stops are here, the others in residents.js and infection.js. */
const Microbiome = (() => {
  const abx = document.documentElement.dataset.gut === "antibiotics", { MB } = Microbes, now = Microbes.of(abx);
  /* the colours of the gut page's microbe map, those of the light page: the haze is the same in the dark */
  const HUE = { bact: "#2a78d6", buty: "#1baf7a", other: "#a39786", bifi: "#8a5cc4", akk: "#c2569a", prot: "#eb6834", oral: "#e0a020" }, INVADER = "#ffd766";
  const groups = MB.map(g => ({ ...g, colour: R3D.rgb(HUE[g.id]) })), kind = { groups, mix: now.pct }, HOUR = 3600;
  const stomach = Invader.stomach(), pylorus = Invader.pylorus(), waking = Invader.waking(kind), bile = Invader.bile(0);
  /* after antibiotics one in eight is left: far more than in many patients (README) */
  const crowd = crowdTrip({ ...kind, share: abx ? .125 : 1, food: abx ? 110 : 14, seconds: 14, stops: () => [] });
  const caecum = caecumTrip({ busy: abx ? 1.3 : 1, stops: T => [{ id: abx ? "thinned" : "crowd", t: 0, still: T + crowd.end * .5 }] });
  bile.stops[0].still = bile.end + waking.end * .62;
  const about = Math.round(now.rich / 5) * 5, species = () => ({ label: "Species", text: `about ${about}`, share: now.rich / 200, colour: HUE.buty }), pH = trip => u => { const v = Recording.at("ph", trip.minute + trip.sec(u) / 60); return { label: "Acid", text: `pH ${v.toFixed(1)}`, share: 1 - v / 7, colour: "#d9796c" }; };
  const sleep = u => { const w = u === undefined ? 0 : waking.wake(u); return { label: "The spore", text: w < .12 ? "asleep" : w < .97 ? "waking" : "awake", share: w, colour: INVADER }; }, small = "the traveller drawn far too large", big = "picture enlarged about 20,000 times", twice = "picture enlarged about twice";
  const parts = [
    { trip: stomach, real: 88 * 60, say: () => `${twice} · ${small}`, gauge: pH(stomach) }, { trip: pylorus, real: 90 * 60, say: u => `${twice} · pylorus ${pylorus.portals[0].valve.open(u) > .5 ? "open" : "shut"} · ${small}`, gauge: pH(pylorus) },
    { trip: bile, real: 95 * 60, say: () => `${twice} · yellow-green: bile · ${small}`, gauge: () => sleep() }, { trip: waking, real: 2 * HOUR, lasts: 600, say: () => `${big} · green: bile salts, white: glycine, both drawn far too large`, gauge: sleep },
    { trip: caecum, real: 5 * HOUR, say: u => `${twice} · ileocaecal valve ${caecum.open(u) > .5 ? "open" : "shut"} · ${small}`, gauge: u => caecum.roomAt(caecum.position(u)) === "caecum" ? species() : { label: "Species", text: "not in the colon yet", share: 0, colour: HUE.buty } },
    { trip: crowd, real: 5 * HOUR + 600, lasts: crowd.end, say: () => `${big} · colours as on the gut page’s microbe map`, gauge: species }];
  for (const p of parts) if (p.trip.faster) p.lasts = p.trip.end * 30 * p.trip.faster;
  const caecumEnd = caecum.map.at(caecum.end), here = p => ({ at: () => p });
  const later = (abx ? Infection : Residents).parts({ kind, now, big, twice, small, here, HOUR, HUE, INVADER }); parts.push(...later);
  waking.map = here(bile.map.at(bile.end)); crowd.map = here(caecumEnd);
  parts.forEach(({ trip }, i) => { trip.travellerSize = trip.faster ? .013 : trip.Z ? .024 : trip.size || .11; trip.drawTraveller ||= i < 3 ? Invader.asleep : Invader.awake; });
  const ride = joinScenes(parts), { sceneAt, local, clock } = ride, part = t => parts[sceneAt(t)];
  function pace(t, rate){ const x = part(t).rate / 30 * rate; return x > 1.06 ? `${x < 20 ? +x.toFixed(1) : +x.toPrecision(3)} times faster than life` : x < .94 ? `slowed ${+(1 / x).toFixed(1)} times` : "as fast as in life"; }
  return Object.assign(ride, { abx, crowd, caecum, waking, later, now, gauge: t => part(t).gauge(local(t)), state: t => part(t).say(local(t)), links: lines => lines.slice(1).map((l, i) => [lines[i].at(-1), l[0]]),
    timeText: (t, rate) => { const m = clock(t) / 60, h = m / 60, d = h / 24; return `about ${m < 110 ? `${Math.round(m)} minutes` : h < 47 ? `${Math.round(h)} hours` : d < 14 ? `${Math.round(d)} days` : `${Math.round(d / 7)} weeks`} after the swallow · ${pace(t, rate)}`; } });
})();
