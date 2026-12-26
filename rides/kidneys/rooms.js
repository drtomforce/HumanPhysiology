/* The kidney's own building parts: the water molecule and what drifts beside it, and Bowman's capsule round the glomerulus. */
const Rooms = Build((q, P, i) => q.own(P, i));
const Water = (() => {
  const { v3 } = Rooms, BLUE = "#5aa9e0", HYDROGEN = "#f1f5f8", SALT = "#8a5cc4", { ball } = Molecules;
  /* oxygen (blue here, so that it is not taken for a red cell) with its two hydrogens */
  function molecule(ctx, x, y, r, turn, alpha = 1, mine = false){
    if (mine){ const g = ctx.createRadialGradient(x, y, r * .3, x, y, r * 2.8); g.addColorStop(0, "rgba(235,248,255,.75)"); g.addColorStop(1, "rgba(235,248,255,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.8, 0, 7); ctx.fill(); }
    ball(ctx, x, y, r * .85, BLUE, alpha); for (const k of [-.91, .91]) ball(ctx, x + Math.cos(turn + k) * r * .85, y + Math.sin(turn + k) * r * .85, r * .48, HYDROGEN, alpha);
  }
  /* a molecule among the others; nothing sticks to the lens */
  const sprite = (p, room, size, turn, alpha = 1, salt = false) => ({ p, room, size, paint(ctx, q){ const a = alpha * clamp((q.d - .1) / .12); if (a > .03) salt ? ball(ctx, q.x, q.y, q.r * .8, SALT, a) : molecule(ctx, q.x, q.y, q.r, turn, a); } });
  const beside = (path, s, a, r) => { s = clamp(s, .05, path.length - .05); const c = path.at(s), d = v3.norm(v3.sub(path.at(s + .04), path.at(s - .04))), u = v3.norm(v3.cross(d, Math.abs(d[2]) < .9 ? [0, 0, 1] : [1, 0, 0])), w = v3.cross(d, u); return v3.add(c, v3.add(v3.mul(u, Math.cos(a) * r), v3.mul(w, Math.sin(a) * r))); };
  /* walls do not hide small things, so they fade before the next bend does */
  const seen = ds => 1 - smooth(.7, 1.2, ds);
  const rider = (trip, size) => { trip.travellerSize = size; trip.drawTraveller = (ctx, { x, y, r, t }) => molecule(ctx, x, y, r, t * 9, 1, true); return trip; };
  return { molecule, sprite, beside, seen, rider, SALT };
})();
/* a ball seen from inside (the capsule) or outside (the knot of capillaries, whose loops bulge) */
Rooms.ball = (C, radius, rows, sides, outside) => {
  const { v3, fixed, quads, sign, grain } = Rooms, pts = []; for (let i = 0; i <= rows; i++) for (let j = 0; j < sides; j++){ const a = Math.PI * clamp(i / rows, .0005, .9995), b = 2 * Math.PI * j / sides, d = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)]; pts.push(fixed(v3.add(C, v3.mul(d, radius(d))))); }
  const faces = quads(rows, sides); return { pts, faces, grain: grain(faces.length), sign: sign(pts, faces, (f, c) => outside ? v3.add(c, v3.sub(c, C)) : C), ...(outside ? { occludes: faces.map(() => true) } : { behind: true }) };
};
