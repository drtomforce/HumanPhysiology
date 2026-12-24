/* Close up: 1 is about 10 nm. An oxygen molecule passes membranes and proteins. Membranes are two sheets of lipid heads
   with tails between them. The gaps between them are shortened, and most small molecules are left out. */
const Molecules = (() => {
  const { v3 } = R3D, DEEP = 1.9;
  /* a shaded ball, drawn once for each colour */
  const balls = new Map();
  function ball(ctx, x, y, r, colour, alpha = 1){
    let c = balls.get(colour);
    if (!c){ c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), s = g.createRadialGradient(23, 20, 2, 32, 32, 31), k = R3D.rgb(colour); s.addColorStop(0, R3D.rgbs(k, 1.35)); s.addColorStop(.55, R3D.rgbs(k)); s.addColorStop(1, R3D.rgbs(k, .55)); g.fillStyle = s; g.beginPath(); g.arc(32, 32, 31, 0, 7); g.fill(); balls.set(colour, c); }
    ctx.globalAlpha = alpha; ctx.drawImage(c, x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1;
  }
  const RED = "#e0323c", PALE = "#f4f1ec";
  function glow(ctx, x, y, r){ const g = ctx.createRadialGradient(x, y, r * .4, x, y, r * 2.6); g.addColorStop(0, "rgba(255,244,205,.75)"); g.addColorStop(1, "rgba(255,244,205,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.6, 0, 7); ctx.fill(); }
  /* an oxygen molecule: two atoms. mine: the one we follow */
  function oxygen(ctx, x, y, r, turn, alpha = 1, mine = false, colour = RED){ if (mine) glow(ctx, x, y, r * 1.5); const a = Math.cos(turn) * r * .55, b = Math.sin(turn) * r * .55; ball(ctx, x - a, y - b, r * .82, colour, alpha); ball(ctx, x + a, y + b, r * .82, colour, alpha); }
  function water(ctx, x, y, r, turn, alpha = 1){ for (const s of [-.91, .91]) ball(ctx, x + Math.cos(turn + s) * r * .85, y + Math.sin(turn + s) * r * .85, r * .5, PALE, alpha); ball(ctx, x, y, r * .82, RED, alpha); }
  const mist = d => clamp((DEEP - d) / 1.1) * clamp((d - .06) / .12);

  /* one protein made of balls: parts [x, y, z, r, colour], turning slowly */
  const protein = (p, size, parts, spin, own = null) => ({ p, room: "cell", size, paint(ctx, q){
    const a = mist(q.d); if (!a) return; const w = spin * now * 30 + p[2] * 9, c = Math.cos(w), s = Math.sin(w), list = (own ? own(now) : parts).map(b => [b[0] * c - b[2] * s, b[1], b[0] * s + b[2] * c, b[3], b[4]]).sort((m, n) => m[2] - n[2]);
    for (const b of list) ball(ctx, q.x + b[0] * q.r, q.y - b[1] * q.r, b[3] * q.r, b[4], a);
  } });
  let now = 0;
  const FOUR = [[-.42, .36, .2], [.42, .36, -.2], [-.42, -.36, -.2], [.42, -.36, .2]];
  /* haemoglobin: four chains, each with an oxygen on it or not */
  const haemoglobin = (p, full, dark) => protein(p, .28, FOUR.flatMap(([x, y, z], i) => { const has = i < full; return [[x, y, z, .56, has ? "#b8303c" : dark ? "#7a3a62" : "#8a3a58"], ...has ? [[x * 1.25, y * 1.25, z * 2 + .3, .13, RED]] : [[x * 1.25, y * 1.25, z * 2 + .3, .1, "#4a2436"]]]; }), .25);

  /* o: { id, keys: [time, share of the way], length, sheets: [{ z, colour, hole }] (a hole is taken up by a protein), fluids: [[until z, colour]], proteins, stops, end, draw, up } */
  function trip(o){
    const { fixed, place, tube, within } = Rooms, wave = z => [.1 * Math.sin(z * 1.3), .08 * Math.sin(z * .9 + 1), z], back = 1.3, n = Math.ceil(o.length / .5);
    const line = Array.from({ length: n + 1 }, (_, i) => fixed(wave(-i * o.length / n)));
    /* a wide closed vessel of fluid all round */
    const Z0 = back, Z1 = -o.length - 1.7, hull = tube(Array.from({ length: 9 }, (_, i) => [0, 0, lerp(Z0, Z1, i / 8)]), t => 1.7 * Math.pow(Math.max(1e-6, 1 - Math.pow(Math.abs(2 * t - 1), 8)), .5) + .001, 26, 14);
    let made = null, tints = null; const tint = (col, i) => {
      if (made !== col){ made = col; tints = hull.axis.map(({ c }) => { let k = o.fluids.length - 1; for (let j = o.fluids.length - 1; j >= 0; j--) if (c[2] > o.fluids[j][0]) k = j; return R3D.rgb(o.fluids[k][1]); }); }
      return tints[Math.floor(i / 14)];
    };
    const rooms = [{ id: "cell", meshes: [Object.assign(hull.mesh, { colour: tint })], colour: () => R3D.rgb(o.fluids[0][1]), holds: p => within(hull.axis, p), objects: [{ strands: t => tails.filter(s => Math.abs(s.a[2] - eyeZ(t)) < 1.1) }] }];
    const path = Ride.makePath(line, place), LAG = .5, position = Ride.curve(o.keys.map(([t, z]) => [t, LAG + .05 + (path.length - LAG - .05) * z])), eyeZ = t => path.at(position(t) - LAG)[2];
    const still = [], tails = [], GAP = .16;
    for (const { z, colour = "#e8c98f", hole = 0 } of o.sheets){
      const c = wave(z);
      for (let i = -9; i <= 9; i++) for (let j = -10; j <= 10; j++){
        const jig = k => (mulb((i + 20) * 97 + (j + 20) * 7 + k + Math.round(z * 31)) - .5) * .05, x = (i + (j & 1) / 2) * GAP + jig(1), y = j * GAP * .87 + jig(2), d = Math.hypot(x, y); if (d > 1.3 || d < hole) continue;
        /* they part a little where the oxygen slips between them */
        const k = d < .17 ? .17 / (d || 1) : 1, X = c[0] + (d ? x * k : .17), Y = c[1] + y * k;
        for (const s of [1, -1]){ still.push({ p: [X, Y, z + s * .2], room: "cell", size: .066, paint(ctx, q){ const a = mist(q.d); if (a > .05) ball(ctx, q.x, q.y, q.r, colour, a); } }); if (d < .75) tails.push({ a: [X, Y, z + s * .17], b: [X + jig(3), Y + jig(4), z + s * .02], w: .012, colour: R3D.rgb("#d9b98a") }); }
      }
    }
    still.push(...o.proteins(wave));
    const out = { rooms, portals: [], path, position, roomAt: () => "cell", doors: [], stops: o.stops, start: 0, end: o.end, lag: LAG, up: [0, 1, 0], place, rest(){}, pose(t){ now = t; }, clearance: (room, p) => within(hull.axis, p), sheets: o.sheets,
      sprites: t => { const z = eyeZ(t); return still.filter(s => s.p[2] < z + 1 && s.p[2] > z - DEEP); }, travellerSize: .036, drawTraveller: o.draw || ((ctx, q) => oxygen(ctx, q.x, q.y, q.r, q.t * 40, 1, true)) };
    return out;
  }
  /* places for a crowd of proteins: apart from each other and clear of the way */
  function crowd(n, from, to, wave, keep = [], apart = .5){
    const out = []; for (let i = 0; i < 4000 && out.length < n; i++){ const a = 6.283 * mulb(i * 5 + 11), r = lerp(.46, 1.25, mulb(i * 5 + 12)), z = lerp(from, to, mulb(i * 5 + 13)), w = wave(z), p = [w[0] + Math.cos(a) * r, w[1] + Math.sin(a) * r, z]; if ([...out, ...keep].every(q => Math.hypot(...v3.sub(p, q)) > apart)) out.push(p); }
    return out;
  }
  return { trip, crowd, haemoglobin, protein, ball, oxygen, water, glow, RED };
})();
