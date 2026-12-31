/* War of the microbiome, from lab/microbiome-ride-script.md: a spore of C. difficile in a healthy gut, seven stops. With
   #antibiotics, after a course of them: so far only the first three. */
const Microbiome = (() => {
  const abx = location.hash === "#antibiotics", { MB } = Microbes, now = Microbes.of(abx);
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
  const caecumEnd = caecum.map.at(caecum.end), here = p => ({ at: () => p }), scenes = [];
  if (!abx){
    const hungry = Invader.hungry(kind), sharing = Invader.sharing(kind), wall = Invader.wall(kind), leaving = Invader.leaving(kind), sweep = sweepTrip(), whole = wholeGut({ ...kind, seconds: 9 }), mmol = Math.round(now.buty / 5) * 5, none = () => ({ label: "Its descendants", text: "0", share: 0, colour: INVADER }), layers = "picture enlarged about 5,000 times · the mucus drawn far too thin";
    const colon = GutShape.sample(GutShape.TR.colon, 3.4), at = u => { const [x, y] = colon[Math.round(u * (colon.length - 1))]; return [x, GutShape.FLIP - y, 0]; };
    hungry.map = here(at(.2)); sharing.map = here(at(.4)); wall.map = here(at(.7)); leaving.map = here(sweep.map.at(0));
    parts.push({ trip: hungry, real: 8 * HOUR, lasts: 1200, say: () => `${big} · yellow: food, green: bile acids, amber: changed ones, violet: an antibiotic · molecules drawn far too large`, gauge: u => { const g = hungry.growth(u); return { label: "Its growth", text: g > .85 ? "just starting" : g > .05 ? "slowing" : "none", share: g, colour: INVADER }; } },
      { trip: sharing, real: 12 * HOUR, lasts: 1200, say: () => `${layers} · pale green: fibre, white: sugars and acetate, gold: butyrate`, gauge: () => ({ label: "Butyrate made", text: `about ${mmol} mmol a day`, share: mmol / 100, colour: "#ffc23c" }) },
      { trip: wall, real: 20 * HOUR, lasts: 1200, say: () => `${layers} · blue net: inner mucus, Y shapes: IgA`, gauge: u => { const y = wall.path.at(wall.position(u))[1] / wall.Z, k = clamp((3.3 - y) / 3.3); return { label: "Way to the lining", text: y > 1.6 && u < wall.end * .6 ? "in the loose outer mucus" : "stopped by the inner layer", share: k, colour: "#9cc4ee" }; } },
      { trip: leaving, real: 35 * HOUR, lasts: 1200, say: () => `${big} · ovals: spores that never woke`, gauge: none }, { trip: sweep, real: 35 * HOUR + 1200, lasts: sweep.end * 30 * sweep.faster, say: () => `${twice} · ${small}`, gauge: none }, { trip: whole, real: 35 * HOUR + 1300, lasts: 1200, say: () => "the whole gut · dots: the residents, as on the gut page’s microbe map", gauge: none });
    Object.assign(caecum, { hungry, sharing, wall });
  }
  waking.map = here(bile.map.at(bile.end)); crowd.map = here(caecumEnd);
  parts.forEach(({ trip }, i) => { trip.travellerSize = trip.faster ? .013 : trip.Z ? .03 : .11; trip.drawTraveller ||= i < 3 ? Invader.asleep : Invader.awake; });
  const ride = joinScenes(parts), { sceneAt, local, clock } = ride, part = t => parts[sceneAt(t)];
  function pace(t, rate){ const x = part(t).rate / 30 * rate; return x > 1.06 ? `${x < 20 ? +x.toFixed(1) : Math.round(x)} times faster than life` : x < .94 ? `slowed ${+(1 / x).toFixed(1)} times` : "as fast as in life"; }
  return Object.assign(ride, { abx, crowd, caecum, waking, now, gauge: t => part(t).gauge(local(t)), state: t => part(t).say(local(t)), links: lines => lines.slice(1).map((l, i) => [lines[i].at(-1), l[0]]),
    timeText: (t, rate) => { const m = clock(t) / 60; return `about ${m < 110 ? `${Math.round(m)} minutes` : `${Math.round(m / 60)} hours`} after the swallow · ${pace(t, rate)}`; } });
})();
