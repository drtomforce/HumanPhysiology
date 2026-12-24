/* Oxygen, water and haemoglobin close up, for the rides that follow oxygen. */
Object.assign(Molecules, (() => {
  const { v3 } = R3D, { ball, protein } = Molecules;
  const RED = "#e0323c", PALE = "#f4f1ec";
  function glow(ctx, x, y, r){ const g = ctx.createRadialGradient(x, y, r * .4, x, y, r * 2.6); g.addColorStop(0, "rgba(255,244,205,.75)"); g.addColorStop(1, "rgba(255,244,205,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.6, 0, 7); ctx.fill(); }
  /* an oxygen molecule: two atoms. mine: the one we follow */
  function oxygen(ctx, x, y, r, turn, alpha = 1, mine = false, colour = RED){ if (mine) glow(ctx, x, y, r * 1.5); const a = Math.cos(turn) * r * .55, b = Math.sin(turn) * r * .55; ball(ctx, x - a, y - b, r * .82, colour, alpha); ball(ctx, x + a, y + b, r * .82, colour, alpha); }
  function water(ctx, x, y, r, turn, alpha = 1){ for (const s of [-.91, .91]) ball(ctx, x + Math.cos(turn + s) * r * .85, y + Math.sin(turn + s) * r * .85, r * .5, PALE, alpha); ball(ctx, x, y, r * .82, RED, alpha); }
  const FOUR = [[-.42, .36, .2], [.42, .36, -.2], [-.42, -.36, -.2], [.42, -.36, .2]];
  /* haemoglobin: four chains, each with an oxygen on it or not */
  const haemoglobin = (p, full, dark) => protein(p, .28, FOUR.flatMap(([x, y, z], i) => { const has = i < full; return [[x, y, z, .56, has ? "#b8303c" : dark ? "#7a3a62" : "#8a3a58"], ...has ? [[x * 1.25, y * 1.25, z * 2 + .3, .13, RED]] : [[x * 1.25, y * 1.25, z * 2 + .3, .1, "#4a2436"]]]; }), .25);

  /* places for a crowd of proteins: apart from each other and clear of the way */
  function crowd(n, from, to, wave, keep = [], apart = .5){
    const out = []; for (let i = 0; i < 4000 && out.length < n; i++){ const a = 6.283 * mulb(i * 5 + 11), r = lerp(.46, 1.25, mulb(i * 5 + 12)), z = lerp(from, to, mulb(i * 5 + 13)), w = wave(z), p = [w[0] + Math.cos(a) * r, w[1] + Math.sin(a) * r, z]; if ([...out, ...keep].every(q => Math.hypot(...v3.sub(p, q)) > apart)) out.push(p); }
    return out;
  }
  return { crowd, haemoglobin, oxygen, water, glow, RED };
})());
