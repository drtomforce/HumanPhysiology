/* A stretch of the heart's simulation, kept so a ride can go to any moment of it.
   show(t) puts that moment back into Heart.S, where every figure reads it. */
const Recording = (() => {
  const STEP = .002, frames = [], KEEP = ["Vlv", "Vla", "Pa", "Plv", "Pla", "Qmv", "Qav", "Qpv", "el", "lca"];
  let av = 0, sl = 0, edv = 0;
  for (let i = 0; i < 400; i++) Heart.advance(.02);
  /* start with a beat, so that its number doesn't depend on how long the heart ran */
  const first = Heart.S.V.length ? Heart.S.V.at(-1) : null; while (Heart.S.V.at(-1) === first) Heart.advance(STEP);
  const T0 = Heart.S.t, P = Heart.S.P.slice(), V = Heart.S.V.slice(), ease = 1 - Math.exp(-STEP / .018), SECONDS = 3.4;
  for (let i = 0; i * STEP <= SECONDS; i++){
    const S = Heart.S; for (const p of S.P) if (!P.includes(p)) P.push(p); for (const v of S.V) if (!V.includes(v)) V.push(v);
    /* valve leaflets follow the flow as they do in the deep dive's section figure */
    av += ((S.Qmv > 2 ? 1 : 0) - av) * ease; sl += ((S.Qav > 2 ? 1 : 0) - sl) * ease;
    frames.push([...KEEP.map(k => S[k]), av, sl]);
    Heart.advance(STEP);
  }
  edv = Heart.beat.edv;
  const at = (t, k) => { const x = clamp(t / STEP, 0, frames.length - 1.001), i = Math.floor(x); return lerp(frames[i][k], frames[i + 1][k], x - i); };
  const lastP = t => { let q = null; for (const p of P) if (p.t <= T0 + t) q = p; return q; };
  function show(t){
    const S = Heart.S; KEEP.forEach((k, i) => S[k] = at(t, i));
    S.t = T0 + t; S.P = P; S.V = V; const next = V.find(v => v.t > S.t); S.pend = next ? [next] : [];
  }
  /* the pose of the walls, as the conduction model sets it */
  function pose(t){
    const p = lastP(t), ta = p ? T0 + t - p.t - .04 : 9;
    Anatomy.setPose(at(t, 0) / edv, ta >= 0 && ta < .16 ? Math.sin(Math.PI * ta / .16) ** 2 : 0, (at(t, 1) - 60) / 40);
  }
  /* when a flow starts and stops, from a given moment on */
  function flows(name, from){ const k = KEEP.indexOf(name); let a = from; while (at(a, k) <= 2) a += STEP; let b = a; while (at(b, k) > 2) b += STEP; return [a, b]; }
  return { SECONDS, T0, show, pose, flows, value: (t, name) => at(t, KEEP.indexOf(name)), avOpen: t => at(t, KEEP.length), slOpen: t => at(t, KEEP.length + 1), pulses: P.filter(p => p.t >= T0).map(p => ({ t: p.t - T0, pr: p.pr, cond: p.cond })), beats: V.filter(v => v.t >= T0 - .01).map(v => v.t - T0) };
})();
