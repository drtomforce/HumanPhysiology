/* The ride of a water molecule through the kidney: out in the urine, or with little water in the body back into the blood. */
const WaterRide = (() => {
  const R = Recording, S = KidneyShape, V = Vessels, nephron = Nephron.tubule(), { small } = V, beside = S.points[Nephron.LEAVES].p, vasa = [186, beside[1], 0];
  /* seconds since the renal artery. Of the first and the last steps the times are estimates (README) */
  const parts = [{ trip: V.artery(), lasts: 1, scale: "15 times and more" }, { trip: V.afferent(), lasts: .5, scale: "about 3,000 times" }, { trip: V.glomerulus(), lasts: .5, scale: "about 7,000 times" }, { trip: V.filter(), lasts: .1, scale: "about 1.5 million times" }, { trip: nephron, lasts: nephron.seconds(nephron.end), scale: "about 2,000 times" },
    ...(R.THIRSTY ? [{ trip: V.cell(beside), lasts: 1, scale: "about 15 million times" }, { trip: V.vasa(vasa), lasts: 2, scale: "about 7,000 times" }, { trip: V.vein(), lasts: 1, scale: "about 10 times" }] : [{ trip: Nephron.drain(), lasts: 20, scale: "about 10 times" }])];
  let sum = 0; for (const p of parts){ p.real = sum; sum += p.lasts; }
  const ride = joinScenes(parts), { sceneAt, local, clock: even } = ride, NEPHRON = 4, inside = t => sceneAt(t) === NEPHRON;
  const clock = t => inside(t) ? parts[NEPHRON].real + nephron.seconds(local(t)) : even(t), rate = t => inside(t) ? nephron.rate(local(t)) : parts[sceneAt(t)].rate;
  const say = v => v < 9.5 ? String(+v.toFixed(1)) : v < 100 ? String(Math.round(v)) : Math.round(v / 10) * 10 + "", text = s => s < 60 ? `${s.toFixed(s < 10 ? 1 : 0)} s` : `${Math.floor(s / 60)} min ${Math.floor(s % 60)} s`;
  function pace(t, speed){ const x = rate(t) / 30 * speed; return x > 1.06 ? `${say(x)} times faster than life` : x < .94 ? `slowed ${say(1 / x)} times` : "as fast as in life"; }
  /* the share of the filtrate left, the osmolality in the tubule and that of the tissue round it */
  const tubule = t => inside(t) ? nephron.at(local(t)) : null, ten = o => Math.round(o / 10) * 10, MIX = "drawn far too large";
  const left = f => { const p = f * 100; return p > 9.5 ? `${Math.round(p)}%` : p >= .95 ? `${p.toFixed(1)}%` : `${p.toFixed(2)}%`; };
  function state(t){
    const k = sceneAt(t), size = `picture enlarged ${parts[k].scale}`, q = tubule(t), water = `water (blue) ${MIX}`, few = `ADH ${R.D.adh.toFixed(1)} pg/mL`;
    if (q) return `in the tubule about ${ten(q.o)} mOsm/kg, around it about ${ten(q.around)} · ${q.seg === "cd" || q.seg === "dct" ? few + " · " : ""}${size} · water (blue) and salt (violet) ${MIX}, straight parts shortened`;
    return [() => `${(R.R.RBF / 1000).toFixed(1)} L of blood a minute reach the two kidneys · ${size} · ${water}`, () => `${size} · ${water}`, () => `${Math.round(R.R.P)} mmHg in the capillaries · ${Math.round(R.R.FF * 100)}% of the plasma is filtered · ${size} · ${water}`, () => `yellow: proteins, which stay in the blood · ${size} · ${water}`, null,
      ...(R.THIRSTY ? [() => `${few} · around the duct about ${ten(R.at(Nephron.LEAVES).around)} mOsm/kg · ${size} · the cell is drawn far too thin`, () => `${size} · ${water}`, () => `${size} · ${water}`] : [() => `urine about ${ten(R.D.uosm)} mOsm/kg · ${R.D.V.toFixed(1)} mL a minute from the two kidneys · ${size}`])][k]();
  }
  function gauge(t){
    const k = sceneAt(t), q = tubule(t), ours = text => ({ label: "Our molecule", text, share: 0, colour: "#5aa9e0" });
    if (k < 3) return ours("in the blood"); if (k === 3) return ours("being filtered"); if (!q && R.THIRSTY) return ours(k === 5 && local(t) < .4 ? "leaving the tubule" : "back in the blood");
    const f = q ? q.f : R.water(1e9); return { label: "Filtrate", text: left(f) + " left", share: f, colour: R3D.rgbs(R.osmColour(q ? q.o : R.D.uosm)) };
  }
  /* what is skipped between the scenes */
  const links = lines => lines.slice(1).map((l, i) => [lines[i].at(-1), l[0]]);
  return Object.assign(ride, { clock, rate, state, gauge, pace, links, timeText: (t, speed) => `${text(clock(t))} after the start · ${pace(t, speed)}` });
})();
