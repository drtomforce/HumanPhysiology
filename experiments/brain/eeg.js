// Shared by the whole brain and sleep experiments. Each trace has its own seed.
const FS = 200, EEG_N = FS * 10;
/* amplitudes in µV and event intervals in s for each state */
const EEGP = {
  rest:     { alpha: 26, beta: 5, theta: 3, delta: 4, noise: 5, emg: 10, blink: 4, sacc: 1.4, saccA: 45 },
  meal:     { alpha: 15, beta: 7, theta: 4, delta: 4, noise: 6, emg: 11, blink: 3.5, sacc: 1, saccA: 60 },
  exercise: { alpha: 4, beta: 11, theta: 4, delta: 6, noise: 9, emg: 34, blink: 2.2, sacc: .45, saccA: 80, stride: 1 },
  wake:     { alpha: 15, beta: 8, theta: 5, delta: 5, noise: 6, emg: 12, blink: 5, sacc: 1.6, saccA: 50 },
  n1:       { alpha: 4, beta: 3, theta: 20, delta: 8, noise: 8, emg: 7, roll: 1, vertex: 6 },
  n2:       { alpha: 0, beta: 2, theta: 15, delta: 18, noise: 8, emg: 5, spindle: 4.5, kc: 14 },
  n3:       { alpha: 0, beta: 1, theta: 8, delta: 70, noise: 9, emg: 4, spindle: 10 },
  rem:      { alpha: 5, beta: 6, theta: 13, delta: 5, noise: 6, emg: 1.2, saw: 4, rem: .45, twitch: 3 }
};
const AMP_KEYS = ["alpha", "beta", "theta", "delta", "noise", "emg"];
function createEEG(){
  const rnd = (s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(41);
  const gauss = () => { let u = 0, v = 0; while (!u) u = rnd(); v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const TAU=2*Math.PI;
  const buf = { eeg: new Float32Array(EEG_N), eog: new Float32Array(EEG_N), emg: new Float32Array(EEG_N), i: 0, n: 0 };
  const cur = { alpha: 20, beta: 5, theta: 3, delta: 4, noise: 5, emg: 10 };
  const ph = { a: 0, b1: 0, b2: 0, th: 0, d1: 0, d2: 0, roll: 0 };
  const env = { a: 1, th: 1, d: 1 };
  let t = 0, acc = 0, lp1 = 0, lp2 = 0, dlp = 0, emgPrev = 0, eyePos = 0, eyeTgt = 0, eogHP = 0;
  const ev = { spindle: null, kc: null, vertex: null, saw: null, blink: null, twitch: null };
  const next = { spindle: 2, kc: 5, vertex: 3, saw: 2, blink: 1, sacc: .5, rem: .3, twitch: 1 };
  const marks = [];
  const mark = label => { marks.push({ t, label }); while (marks.length && t - marks[0].t > 10.5) marks.shift(); };
  function sample(P){
    t += 1 / FS;
    for (const k of AMP_KEYS) cur[k] += ((P[k] || 0) - cur[k]) / (FS * 1.5);
    /* slowly wandering envelopes make the rhythms wax and wane */
    env.a = clamp(env.a + (gauss() * .06 + (1 - env.a) * .01), .3, 1.6);
    env.th = clamp(env.th + (gauss() * .05 + (1 - env.th) * .01), .4, 1.5);
    env.d = clamp(env.d + (gauss() * .04 + (1 - env.d) * .008), .5, 1.4);
    ph.a += TAU * (10 + .4 * Math.sin(t * .13)) / FS; ph.b1 += TAU * 18.5 / FS; ph.b2 += TAU * 24 / FS;
    ph.th += TAU * (5.5 + .8 * Math.sin(t * .21)) / FS; ph.d1 += TAU * (.75 + .1 * Math.sin(t * .07)) / FS; ph.d2 += TAU * 1.6 / FS;
    const w = gauss(); lp1 += (w - lp1) * .08; lp2 += (w - lp2) * .3; dlp += (gauss() - dlp) * .01;
    let e = cur.alpha * env.a * Math.sin(ph.a)
      + cur.beta * (Math.sin(ph.b1) * .6 + Math.sin(ph.b2) * .5 + lp2 * .8)
      + cur.theta * env.th * Math.sin(ph.th)
      + cur.delta * env.d * (Math.sin(ph.d1) * .75 + Math.sin(ph.d2 + 1) * .4 + dlp * 4)
      + cur.noise * (lp1 * 2.2 + w * .25);
    /* events */
    if (P.spindle && t > next.spindle){ ev.spindle = { t0: t, dur: .6 + rnd() * .9, f: 12 + rnd() * 2.5, A: P.delta > 40 ? 18 : 30 }; next.spindle = t + P.spindle * (.5 + rnd()); mark("spindle"); }
    if (ev.spindle){ const u = (t - ev.spindle.t0) / ev.spindle.dur; if (u > 1) ev.spindle = null; else e += ev.spindle.A * Math.pow(Math.sin(Math.PI * u), 2) * Math.sin(TAU * ev.spindle.f * (t - ev.spindle.t0)); }
    if (P.kc && t > next.kc){ ev.kc = { t0: t }; next.kc = t + P.kc * (.5 + rnd()); mark("K-complex"); }
    if (ev.kc){ const u = (t - ev.kc.t0) / .9; if (u > 1) ev.kc = null; else e += 110 * (Math.exp(-Math.pow((u - .22) / .08, 2)) - .55 * Math.exp(-Math.pow((u - .55) / .15, 2))); }
    if (P.vertex && t > next.vertex){ ev.vertex = { t0: t }; next.vertex = t + P.vertex * (.5 + rnd()); mark("vertex wave"); }
    if (ev.vertex){ const u = (t - ev.vertex.t0) / .3; if (u > 1) ev.vertex = null; else e += 45 * Math.exp(-Math.pow((u - .4) / .15, 2)); }
    if (P.saw && t > next.saw){ ev.saw = { t0: t, n: 3 + Math.floor(rnd() * 3) }; next.saw = t + P.saw * (.5 + rnd()); mark("sawtooth"); }
    if (ev.saw){ const s = (t - ev.saw.t0) * 2.5; if (s > ev.saw.n) ev.saw = null; else { const f = s % 1; e += 28 * (f < .8 ? f / .8 * 2 - 1 : 1 - (f - .8) / .2 * 2); } }
    /* EMG: band-limited noise, with stride bursts in the run and twitches in REM */
    let m = gauss(); const hp = m - emgPrev; emgPrev = m;
    let mA = cur.emg;
    if (P.stride) mA *= .45 + .9 * Math.pow(Math.max(0, Math.sin(TAU * 1.4 * t)), 2);
    if (P.twitch && t > next.twitch){ ev.twitch = { t0: t }; next.twitch = t + P.twitch * (.4 + rnd()); }
    if (ev.twitch){ if (t - ev.twitch.t0 > .12) ev.twitch = null; else mA += 14; }
    const emg = mA * hp * .8;
    if (P.stride) e += emg * .35;
    /* EOG: blinks, saccades (steps, high-passed), slow rolling and REMs */
    let eog = 0;
    if (P.blink && t > next.blink){ ev.blink = { t0: t }; next.blink = t + P.blink * (.5 + rnd()); mark("blink"); }
    if (ev.blink){ const u = t - ev.blink.t0; if (u > .4) ev.blink = null; else eog += 170 * Math.exp(-Math.pow((u - .15) / .07, 2)); }
    if (P.sacc && t > next.sacc){ eyeTgt = (rnd() - .5) * 2 * P.saccA; next.sacc = t + P.sacc * (.4 + rnd() * 1.2); }
    if (P.rem && t > next.rem){ const burst = rnd() < .7; eyeTgt = (rnd() < .5 ? -1 : 1) * (70 + rnd() * 70); next.rem = t + (burst ? .15 + rnd() * .35 : P.rem * (1 + rnd() * 4)); if (!burst || rnd() < .2) mark("REM"); }
    if (P.roll){ ph.roll += TAU * .22 / FS; eyeTgt = 75 * Math.sin(ph.roll); }
    if (!P.sacc && !P.rem && !P.roll) eyeTgt *= .999;
    eyePos += (eyeTgt - eyePos) * (P.roll ? .02 : .25);
    eogHP += (eyePos - eogHP) / (FS * 1.2);
    eog += (eyePos - eogHP) + e * .22 + lp1 * 3;
    const i = buf.i; buf.eeg[i] = e; buf.eog[i] = eog; buf.emg[i] = emg; buf.i = (i + 1) % EEG_N; buf.n = Math.min(EEG_N, buf.n + 1);
  }
  function advance(dt, key){ acc += dt * FS; const P = EEGP[key]; let n = 0; while (acc >= 1 && n < 400){ acc -= 1; n++; sample(P); } }
  function prime(key){ for (let k = 0; k < EEG_N; k++) sample(EEGP[key]); }
  return { buf, advance, prime, marks, now: () => t };
}
