/* The oxygen molecule's ride: from an air sac to a mitochondrion in the heart's own muscle. Seven scenes, each with its own scale. */
const Oxygen = (() => {
  const { ARTERIAL, VENOUS, satCol } = Cells, M = Molecules;
  /* the heart muscle takes about 70% of the oxygen the blood brings (organs/heart.html, coronary sinus) */
  const TAKEN = .7, LEFT = ARTERIAL * (1 - TAKEN), LUNG = [1.25, 1.25, -.9];
  /* pressure at a saturation: the body page's hillPO2 */
  const pressure = sat => { const s = clamp(sat / 100, .05, .995); return 26.8 * Math.pow(s / (1 - s), 1 / 2.7); };
  const load = (ctx, { x, y, r, t }) => M.oxygen(ctx, x, y, Math.max(3, r * .2), t * 12, 1, true);

  /* 1 the air sac: mostly nitrogen, some oxygen */
  const sac = airSacTrip(.24); {
    const gas = Array.from({ length: 34 }, (_, i) => { const a = 6.283 * mulb(i * 6 + 1), y = 2 * mulb(i * 6 + 2) - 1, r = .85 * Math.cbrt(mulb(i * 6 + 3)), q = Math.sqrt(1 - y * y); return { p: [Math.cos(a) * q * r, y * r, Math.sin(a) * q * r], o2: i % 7 === 0, w: 6 * mulb(i * 6 + 4) }; });
    const cells = sac.vessels.filter((v, i) => i % 3 === 0).map((v, i) => ({ v, u: mulb(i + 40) }));
    sac.travellerSize = .03; sac.drawTraveller = (ctx, q) => M.oxygen(ctx, q.x, q.y, q.r, q.t * 30, 1, true);
    sac.sprites = t => [...gas.map(g => ({ p: g.p.map((x, k) => x + .05 * Math.sin(t * 25 + g.w + k * 2)), room: "sac", size: .022, paint: (ctx, q) => M.oxygen(ctx, q.x, q.y, q.r, g.w + t * 20, 1, false, g.o2 ? M.RED : "#7f93b8") })),
      ...cells.map(({ v, u }) => { const w = (u + t * 1.6) % 1; return { p: v.a.map((x, k) => lerp(x, v.b[k], w) * .97), room: "sac", size: .026, paint: (ctx, q) => Cells.paintCell(ctx, q, lerp(VENOUS, ARTERIAL, v.load), u * 6, .9) }; })];
    for (const v of sac.vessels) v.colour = R3D.cmix(satCol(lerp(VENOUS, ARTERIAL, v.load)), [250, 226, 214], .35);
    sac.map = { at: () => LUNG };
  }

  /* 2 the barrier: a flat cell of the air sac, a flat cell of the capillary, plasma, and the red cell's membrane */
  const barrier = M.trip({ length: 6.9, end: .5, keys: [[0, 0], [.06, .07], [.36, .72], [.45, .97], [.5, 1]], sheets: [{ z: -.9 }, { z: -1.9 }, { z: -2.75, colour: "#e3b48f" }, { z: -3.7, colour: "#e3b48f" }, { z: -5, colour: "#d98b80" }],
    fluids: [[-.9, "#cfdbe6"], [-1.9, "#d8b9a4"], [-2.75, "#cbb49a"], [-3.7, "#d3a394"], [-5, "#d9b87c"], [-99, "#9c4250"]],
    stops: [{ id: "barrier", t: 0, still: .06 }, { id: "haemoglobin", t: .37, still: .49 }],
    proteins: wave => { const goal = wave(-7.12); return [M.haemoglobin(goal, 2, true), ...M.crowd(20, -5.55, -8.3, wave, [goal]).map((p, i) => M.haemoglobin(p, 1 + i % 4, true))]; } });
  barrier.map = { at: () => LUNG };

  /* 3 the lung capillary, the red cell's own scene, from the moment our molecule is aboard */
  const lungBase = lungCapillary({ from: .12, until: .5 }), satIn = t => lerp(VENOUS, ARTERIAL, lungBase.loaded(t)), lung = Cells.capillary(lungBase, satIn, { load }); lung.map = { at: () => LUNG };

  /* 4 the left heart as far as the mouth of the left coronary artery, and 5 that artery, on the same beats */
  const leftBase = leftHeart(true), left = Cells.heart(leftBase, ARTERIAL, load); left.mapEnd = leftBase.position(leftBase.end);
  const coronaryBase = coronaryTrip(leftBase.ostium, leftBase.end, leftBase.end + 1.02), coronary = Cells.heart(coronaryBase, ARTERIAL, load, .5);

  /* 6 a capillary between heart muscle cells: the blood keeps 30% of its oxygen */
  const TRANSIT = .6, satOut = t => lerp(ARTERIAL, LEFT, clamp(t / TRANSIT)), MUSCLE = coronaryBase.map.line.at(-1);
  const muscle = Cells.capillary(capillaryTrip({ id: "myocardium", line: CAPILLARY_WAY.map(([x, y, z]) => [-x * .55, y * .5, z]), seconds: TRANSIT, busy: TRANSIT, side: [.2, .95, 0], walls: ["muscleSide", "muscleLight"] }), satOut, { oxygenIn: false, spread: 6.28, load }); muscle.map = { at: () => MUSCLE };

  /* 7 off haemoglobin, out of the red cell and the capillary, into the muscle cell and a mitochondrion */
  const LAST = .72, MB = -5.7;
  const inside = M.trip({ length: 8, end: LAST, keys: [[0, 0], [.05, .02], [.34, .62], [.38, .655], [.42, .675], [.64, 1], [LAST, 1.0001]], sheets: [{ z: -1.9, colour: "#d98b80" }, { z: -3, colour: "#e3b48f" }, { z: -3.75, colour: "#e3b48f" }, { z: -4.7, colour: "#d99a78" }, { z: -7, colour: "#d9a659" }, { z: -8.25, colour: "#cf8f4a", hole: .46 }],
    fluids: [[-1.9, "#7a3a58"], [-3, "#d9b87c"], [-3.75, "#d3a394"], [-4.7, "#cbb49a"], [-7, "#b4525a"], [-8.25, "#b98a4e"], [-99, "#94602f"]],
    stops: [{ id: "unload", t: 0, still: .04 }, { id: "myoglobin", t: .3, still: .39 }, { id: "cytochrome", t: .48, still: LAST }],
    proteins: wave => { const first = wave(-.86), hold = wave(MB), goal = wave(-8.4); first[0] += .17; first[1] -= .1; hold[0] += .15; hold[1] -= .05;
      const one = p => M.protein(p, .15, [[0, 0, 0, 1, "#a8323a"], [.5, .3, .7, .2, "#4a2436"]], .15), four = Array.from({ length: 11 }, (_, i) => { const a = i * 2.4, r = i ? .55 + .2 * mulb(i) : 0; return [Math.cos(a) * r, Math.sin(a) * r, .5 * mulb(i + 9) - .25, .42, ["#5d8f7a", "#6fa38c", "#4f7f8f"][i % 3]]; });
      return [M.haemoglobin(first, 1, true), ...M.crowd(9, .9, -1.5, wave, [first]).map((p, i) => M.haemoglobin(p, i % 3, true)), one(hold), ...M.crowd(9, -5.1, -6.6, wave, [hold], .4).map(one), M.protein(goal, .42, four, .04)]; },
    /* at the end it takes up electrons and hydrogen ions, and leaves as two molecules of water */
    draw(ctx, { x, y, r, t }){ const k = smooth(.655, .7, t); if (k < 1){ ctx.globalAlpha = 1; M.oxygen(ctx, x, y, r, t * 40, 1 - k, true); } if (k > 0) for (const s of [-1, 1]) M.water(ctx, x + s * r * (1 + 2.6 * k), y - r * .8 * k, r * .95, s * .6 - 1.6, k); } });
  inside.map = { at: () => MUSCLE };

  /* real times: gas crosses the sac in about a quarter of a millisecond and the barrier in about a tenth, and the way from
     capillary to mitochondrion takes some hundredths of a second. The heart is met about 2 s after the lung */
  const T = 2, ends = T + coronaryBase.end, ride = joinScenes([
    { trip: sac, real: 0, lasts: .00025, scale: "about 1,000 times" }, { trip: barrier, real: .00025, lasts: .0001, scale: "about 15 million times" }, { trip: lung, real: .12, scale: "about 7,000 times" },
    { trip: left, real: T, scale: "about twice" }, { trip: coronary, real: T + coronaryBase.start, scale: "about 10 times" }, { trip: muscle, real: ends + 1, scale: "about 7,000 times" }, { trip: inside, real: ends + 1 + TRANSIT, lasts: .03, scale: "about 15 million times" }
  ]), { parts, sceneAt, local, clock } = ride, period = Recording.beats[1] - Recording.beats[0];
  /* the moment of the recorded beat to show: the heart's own clock where we are in it, else the same point of a beat */
  const beatAt = t => [3, 4].includes(sceneAt(t)) ? local(t) : (((clock(t) - T) % period) + period) % period;
  const n = Math.round, tens = x => n(x / 10) * 10;
  function gauge(t){
    const u = local(t), air = p => ({ label: "O₂ pressure", text: p < 10 ? "a few mmHg" : `about ${n(p)} mmHg`, share: p / 100, colour: "#4a90b8" }), blood = s => ({ label: "O₂ saturation", text: n(s) + "%", share: s / 100, colour: R3D.rgbs(satCol(s)) });
    return [() => air(100), () => air(100), () => blood(satIn(u)), () => blood(ARTERIAL), () => blood(ARTERIAL), () => blood(satOut(u)), () => air(u < .3 ? tens(pressure(LEFT)) : 3)][sceneAt(t)]();
  }
  function state(t){
    const u = local(t), k = sceneAt(t), scale = `picture enlarged ${parts[k].scale}`, small = "distances between membranes shortened";
    const valves = () => `mitral valve ${Recording.avOpen(u) > .5 ? "open" : "shut"}, aortic valve ${Recording.slOpen(u) > .5 ? "open" : "shut"}`, flow = () => `relative left coronary flow ${coronaryBase.flow(u).toFixed(2)}`;
    return [() => `${scale} · red pairs: oxygen, blue-grey pairs: nitrogen, both drawn far too large`, () => `${scale} · ${small}`, () => `${scale} · white dots: oxygen coming in, grey dots: carbon dioxide going out`,
      () => `${scale} · ${valves()} · left ventricle ${n(Recording.value(u, "Plv"))}, aorta ${n(Recording.value(u, "Pa"))} mmHg · cells drawn about 300 times too large`,
      () => `${scale} · ${Recording.value(u, "el") > .08 ? "the ventricle squeezes" : "the ventricle relaxes"} · ${flow()} · cells drawn about 70 times too large`,
      () => `${scale} · white dots: oxygen going out, grey dots: carbon dioxide coming in`, () => `${scale} · ${small}`][k]();
  }
  const about = x => { const p = 10 ** Math.max(0, Math.floor(Math.log10(x))); return Math.round(x / p) * p; };
  return Object.assign(ride, { about: () => true, beatAt, state, gauge, satCol, sat: t => [ARTERIAL, ARTERIAL, satIn(local(t)), ARTERIAL, ARTERIAL, satOut(local(t)), LEFT][sceneAt(t)], pressure, LEFT, TAKEN, coronary: coronaryBase,
    slowAt: (t, speed) => { const r = parts[sceneAt(t)].rate; return r === 1 ? n(30 / speed) : `about ${about(30 / speed / r).toLocaleString("en-GB")}`; },
    places: [{ at: LUNG, name: "Lung" }], links: lines => [[LUNG, lines[0][0]]] });
})();
