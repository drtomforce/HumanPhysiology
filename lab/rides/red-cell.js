/* The red blood cell's ride: the right heart, a lung capillary and the left heart, on one clock. */
const RedCell = (() => {
  const { VENOUS, ARTERIAL, satCol } = Cells, Lung = lungCapillary(), satIn = t => lerp(VENOUS, ARTERIAL, Lung.loaded(t));
  /* where the lung is drawn on the map and in the view from outside, in heart coordinates */
  const LUNG = [1.25, 1.25, -.9], lung = Cells.capillary(Lung, satIn); lung.map = { at: () => LUNG };
  /* The lungs' vessels hold about 0.45 L, so at 5.5 L/min crossing them takes about 5 s: the left heart is met seven beats later, at the same point of the beat */
  const period = Recording.beats[1] - Recording.beats[0];
  const ride = joinScenes([{ trip: Cells.heart(RightHeart, VENOUS), real: 0 }, { trip: lung, real: 3 }, { trip: Cells.heart(leftHeart(), ARTERIAL), real: 7 * period }]), { sceneAt, local, clock } = ride;
  const sat = t => [() => VENOUS, () => satIn(local(t)), () => ARTERIAL][sceneAt(t)]();
  /* the moment of the recorded beat to show */
  const beatAt = t => sceneAt(t) === 1 ? clock(t) % period : local(t);
  /* what the site says about the pressure at each stop on the right. The left side's come from the simulated heart */
  const RIGHT = { svc: "2–6", ra: "2–6", tricuspid: "2–6", rv: "up to about 25", pulmonaryValve: "up to about 25", pulmonaryTrunk: "about 25/10" };
  function state(t, stop){
    const u = local(t), n = Math.round;
    if (sceneAt(t) === 1) return "white dots: oxygen coming in, grey dots: carbon dioxide going out · cells drawn to scale with the vessel";
    const av = Recording.avOpen(u) > .5 ? "open" : "shut", sl = Recording.slOpen(u) > .5 ? "open" : "shut", size = "cells drawn about 300 times too large";
    if (sceneAt(t) === 0) return `tricuspid valve ${av}, pulmonary valve ${sl} · pressure here ${RIGHT[stop]} mmHg · ${size}`;
    return `mitral valve ${av}, aortic valve ${sl} · left atrium ${n(Recording.value(u, "Pla"))}, left ventricle ${n(Recording.value(u, "Plv"))}, aorta ${n(Recording.value(u, "Pa"))} mmHg · ${size}`;
  }
  return Object.assign(ride, { about: t => sceneAt(t) > 0, beatAt, sat, satCol, state, places: [{ at: LUNG, name: "Lung" }], links: lines => [[lines[0].at(-1), LUNG], [LUNG, lines[1][0]]], VENOUS, ARTERIAL });
})();
