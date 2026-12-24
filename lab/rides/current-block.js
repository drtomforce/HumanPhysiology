/* Complete AV block: the wave runs into the node and dies out. A slower pacemaker below fires by itself. */
const trip = currentRide(({ V, K, AV, DONE, his, nodeMap, passed, creep }) => {
  const { flash, NODE } = Fibres;
  const DIES = 1.6, QUIET = .115, fade = r => 1 - smooth(.065, QUIET, r), eye = Ride.curve([[0, creep], [.55, DIES], [9, DIES]]), START = NODE + .35, run = r => START + (Fibres.FORK - START) * (r - V) / .015;
  const NEAR = 2.45, drift = Ride.curve([[0, DIES], [(V - .012 - QUIET) * 2, NEAR]]), view = (from, end, speed, stops, where) => { const real = t => from + t * speed; return Fibres.node({ end, position: (t, at) => at(where(t)), stops, map: nodeMap(t => real(t) < V ? 0 : (real(t) - V) / .015),
    lit: (t, z) => { const r = real(t); return Math.max(z < DIES + .5 ? flash(r - passed(t, z), .03) * fade(r) : 0, z > START - .3 ? flash(r - V - .015 * Math.max(0, z - START) / (Fibres.FORK - START), .05) : 0); }, glow: t => fade(real(t)), sprites: t => { const r = real(t); return r > V - .002 && r < V + .03 ? [{ z: Math.min(run(Math.max(V, r)), Fibres.FORK), a: smooth(V - .002, V, r) * (1 - smooth(V + .014, V + .024, r)) }] : []; } }); };
  const slowFor = QUIET - AV, wait = V - .012 - QUIET;
  return { parts: [
    { trip: view(AV, slowFor * K, 1 / K, [{ id: "avNode", t: 0, still: .1 }, { id: "avb3", t: .3, still: .45 }], eye), real: AV, lasts: slowFor, kind: "node", say: (u, since) => since > .09 ? "the wave has died out in the node" : "inside the wall, fibres drawn far too thick · the signal creeps through the node" },
    { trip: view(QUIET, wait * 2, .5, [], drift), real: QUIET, lasts: wait, kind: "wait", say: () => "nothing gets through · the ventricles wait" },
    { trip: view(V - .012, .062 * K, 1 / K, [{ id: "escape", t: .12, still: .2 }], () => NEAR), real: V - .012, lasts: .062, kind: "escape", say: (u, since) => since < V ? "nothing gets through · the ventricles wait" : "a slower pacemaker below the block has fired by itself" },
    { trip: wholeHeart((DONE - V - .05) * K, .03 * K), real: V + .05, lasts: DONE - V - .05, kind: "whole", say: (u, since) => since < V + .08 ? "the whole heart, seen from its left side · the base lights up last" : "all the muscle of the ventricles is depolarised · the QRS complex is over" }] };
}, true);
