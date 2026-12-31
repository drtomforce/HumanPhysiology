/* -------------------------------------------------------------------------
   THE RIDE VIEW: a camera that travels inside an organ.

   The organ is a set of rooms joined by portals (valves and openings). The
   camera draws the room it is in, and its neighbours only through the outline
   of the portal between them, so walls need no holes cut in them and rooms out
   of sight cost nothing. Everything is a function of one time, so a ride plays,
   pauses and scrubs both ways with the same pictures.

   room    { id, colour(col), meshes, objects }
     mesh  { pts, faces, sign, occludes, colour }  pts are what place(point, out, i) takes.
           The sign turns each face's normal into the room. occludes marks faces
           that can hide a portal or an object (a wall that bulges inwards).
           behind: always painted first, for a lining outside the walls.
   portal  { id, rooms: [a, b], centre, axis, r, valve }  axis points from a to b.
      valve: { kind: "av" | "sl", open(t), leaflets } or nothing for a plain opening
   ------------------------------------------------------------------------- */
const Ride = (() => {
const { v3, rgb, cmix, rgbs, catmull } = R3D;
const NEAR = .012;
/* openings are cut much finer than walls, and the eye is never closer than a hair to one:
   otherwise the picture would lose a corner of the other room for a few frames at every door */
const FINE = 1e-4, HAIR = 2e-3;

/* --- the path: a smooth curve through points that move with the organ --- */
function makePath(points, place){
  const n = points.length, P = points.map(() => [0, 0, 0]), PER = 16;
  const read = () => { for (let i = 0; i < n; i++) place(points[i], P[i], 0); };
  const on = (i, t) => catmull(P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(n - 1, i + 2)], t);
  /* lengths along the resting curve */
  read();
  const table = [0]; let last = on(0, 0), stop = [0];
  for (let i = 0; i < n - 1; i++){ for (let k = 1; k <= PER; k++){ const p = on(i, k / PER); table.push(table[table.length - 1] + Math.hypot(...v3.sub(p, last))); last = p; } stop.push(table[table.length - 1]); }
  const length = table[table.length - 1];
  function at(s){
    s = Math.min(length, Math.max(0, s));
    let a = 0, b = table.length - 1; while (b - a > 1){ const m = (a + b) >> 1; if (table[m] <= s) a = m; else b = m; }
    const x = a + (s - table[a]) / (table[b] - table[a] || 1), i = Math.min(n - 2, Math.floor(x / PER));
    return on(i, x / PER - i);
  }
  return { at, read, length, stop };
}
/* through [time, value] points without overshoot, so nothing drifts back or past a closed valve */
function curve(keys){
  const n = keys.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((keys[i + 1][1] - keys[i][1]) / (keys[i + 1][0] - keys[i][0]));
  m[0] = 0; m[n - 1] = 0;
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
  return t => {
    if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1];
    let i = 0; while (keys[i + 1][0] < t) i++;
    const h = keys[i + 1][0] - keys[i][0], x = (t - keys[i][0]) / h, x2 = x * x, x3 = x2 * x;
    return (2 * x3 - 3 * x2 + 1) * keys[i][1] + (x3 - 2 * x2 + x) * h * m[i] + (3 * x2 - 2 * x3) * keys[i + 1][1] + (x3 - x2) * h * m[i + 1];
  };
}

/* --- the view from inside --- */
function view(node, trip, { place, colour, canvas = null, look = { yaw: 0, pitch: 0 } }){
  const cv = canvas || R3D.makeCanvas(node), eye = { p: [0, 0, 0], r: [1, 0, 0], u: [0, 1, 0], f: [0, 0, -1], s: 0, room: null };
  const LAG = trip.lag || .3, AHEAD = trip.ahead || .34, path = trip.path;
  let F = 1, CX = 0, CY = 0, col = null, drawn = 0;
  for (const room of trip.rooms) for (const m of room.meshes){ m.n = m.pts.length; m.hp = new Float32Array(m.n * 3); m.cp = new Float32Array(m.n * 3); m.nm = new Float32Array(m.n * 3); m.v = new Float32Array(m.n); }

  /* carry "up" along the resting path with the least turning, so the view never rolls */
  trip.rest(); path.read();
  /* a ride that aims at something carries it along with time instead */
  const aim = trip.aim, END = aim ? trip.end : path.length, STEP = aim ? END / 200 : .02, ups = [], gaze = t => v3.norm(v3.sub(aim(t), path.at(Math.max(0, trip.position(t) - LAG)))); {
    const dir = aim ? gaze : s => v3.norm(v3.sub(path.at(s + AHEAD), path.at(s)));
    let f = dir(0), u = v3.norm(v3.sub(trip.up, v3.mul(f, v3.dot(trip.up, f))));
    for (let s = 0; s <= END + STEP; s += STEP){
      const g = dir(Math.min(s, aim ? END : path.length - AHEAD)), axis = v3.cross(f, g), sin = Math.hypot(...axis), cos = v3.dot(f, g);
      if (sin > 1e-7){ const k = v3.mul(axis, 1 / sin); u = v3.add(v3.add(v3.mul(u, cos), v3.mul(v3.cross(k, u), sin)), v3.mul(k, v3.dot(k, u) * (1 - cos))); }
      f = g; u = v3.norm(v3.sub(u, v3.mul(f, v3.dot(u, f)))); ups.push(u);
    }
  }
  function stand(t){
    const s = eye.s = Math.max(0, trip.position(t) - (trip.lagAt ? trip.lagAt(t) : LAG)), i = Math.min(ups.length - 2, (aim ? t : s) / STEP), k = Math.floor(i);
    eye.p = path.at(s);
    let f = v3.norm(v3.sub(aim ? aim(t) : path.at(s + AHEAD), eye.p)), u = ups[k].map((x, j) => x + (ups[k + 1][j] - x) * (i - k));
    u = v3.norm(v3.sub(u, v3.mul(f, v3.dot(u, f)))); let r = v3.cross(f, u);
    eye.ahead = f;
    /* the reader's own look around */
    const y = look.yaw * Math.PI / 180, p = look.pitch * Math.PI / 180, f1 = v3.add(v3.mul(f, Math.cos(y)), v3.mul(r, Math.sin(y)));
    r = v3.sub(v3.mul(r, Math.cos(y)), v3.mul(f, Math.sin(y)));
    eye.f = v3.add(v3.mul(f1, Math.cos(p)), v3.mul(u, Math.sin(p))); eye.u = v3.sub(v3.mul(u, Math.cos(p)), v3.mul(f1, Math.sin(p))); eye.r = r;
    eye.room = trip.roomAt(s);
  }
  const toEye = p => { const d = v3.sub(p, eye.p); return [v3.dot(d, eye.r), v3.dot(d, eye.u), v3.dot(d, eye.f)]; };
  const sx = q => CX + q[0] / q[2] * F, sy = q => CY - q[1] / q[2] * F;
  /* cut a polygon where it passes behind the eye */
  function clipNear(poly, near = NEAR){
    const out = [];
    for (let i = 0; i < poly.length; i++){
      const a = poly[i], b = poly[(i + 1) % poly.length], ina = a[2] >= near, inb = b[2] >= near;
      if (ina) out.push(a);
      if (ina !== inb){ const t = (near - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, near]); }
    }
    return out;
  }
  function outline(ctx, poly){ ctx.beginPath(); poly.forEach((q, i) => i ? ctx.lineTo(sx(q), sy(q)) : ctx.moveTo(sx(q), sy(q))); ctx.closePath(); }
  /* what can be seen: the canvas, or the box around the opening being looked through */
  let view = [0, 0, 0, 0];
  const offscreen = poly => { let l = 1, r = 1, t = 1, b = 1; for (const q of poly){ const x = sx(q), y = sy(q); if (x > view[0]) l = 0; if (x < view[1]) r = 0; if (y > view[2]) t = 0; if (y < view[3]) b = 0; } return l || r || t || b; };

  /* a lamp at the eye: brighter where the wall faces it, fading with distance */
  const lamp = (cosine, d) => (.42 + .62 * cosine) * (.16 + .84 * Math.exp(-d * .62));
  const mixed = (base, v) => { const k = Math.min(1.25, v); return rgbs([col.deep[0] + (base[0] - col.deep[0]) * k, col.deep[1] + (base[1] - col.deep[1]) * k, col.deep[2] + (base[2] - col.deep[2]) * k]); };
  function prepare(m){
    const P = m.hp, C = m.cp, N = m.nm;
    for (let k = 0; k < m.n; k++){
      place(m.pts[k], P, k * 3);
      const x = P[k * 3] - eye.p[0], y = P[k * 3 + 1] - eye.p[1], z = P[k * 3 + 2] - eye.p[2];
      C[k * 3] = x * eye.r[0] + y * eye.r[1] + z * eye.r[2]; C[k * 3 + 1] = x * eye.u[0] + y * eye.u[1] + z * eye.u[2]; C[k * 3 + 2] = x * eye.f[0] + y * eye.f[1] + z * eye.f[2];
    }
    N.fill(0);
    const list = m.list || (m.list = m.faces.map((f, i) => ({ f, m, i, d: 0, shade: 0 })));
    const seen = m.seen || (m.seen = []); seen.length = 0;
    for (const it of list){
      const f = it.f, a = f[0] * 3, b = f[1] * 3, c = f[2] * 3, d = f[3] * 3;
      const ux = C[c] - C[a], uy = C[c + 1] - C[a + 1], uz = C[c + 2] - C[a + 2], vx = C[d] - C[b], vy = C[d + 1] - C[b + 1], vz = C[d + 2] - C[b + 2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const k = (m.sign ? -m.sign[it.i] : 1) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
      nx *= k; ny *= k; nz *= k;                       /* right, up, forward is a left-handed set, hence the minus */
      const x = (C[a] + C[b] + C[c] + C[d]) / 4, y = (C[a + 1] + C[b + 1] + C[c + 1] + C[d + 1]) / 4, z = (C[a + 2] + C[b + 2] + C[c + 2] + C[d + 2]) / 4;
      it.d = Math.sqrt(x * x + y * y + z * z); it.nx = nx; it.ny = ny; it.nz = nz; it.w = nx * x + ny * y + nz * z; it.z = Math.max(C[a + 2], C[b + 2], C[c + 2], C[d + 2]); it.X = null;
      const facing = -(nx * x + ny * y + nz * z);
      if (m.sided === false && facing < 0){ nx = -nx; ny = -ny; nz = -nz; }
      for (const q of f){ N[q * 3] += nx; N[q * 3 + 1] += ny; N[q * 3 + 2] += nz; }
      if (m.sided !== false && facing <= 0) continue;
      if (C[a + 2] < NEAR && C[b + 2] < NEAR && C[c + 2] < NEAR && C[d + 2] < NEAR) continue;
      seen.push(it);
    }
    for (let k = 0; k < m.n; k++){
      const x = C[k * 3], y = C[k * 3 + 1], z = C[k * 3 + 2], nx = N[k * 3], ny = N[k * 3 + 1], nz = N[k * 3 + 2], d = Math.sqrt(x * x + y * y + z * z) || 1, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      m.v[k] = lamp(Math.max(0, -(nx * x + ny * y + nz * z) / (d * l)), d);
    }
    return seen;
  }
  function paintFace(ctx, it, base){
    const { f, m } = it, C = m.cp, V = m.v, g = m.grain ? m.grain[it.i] : 1;
    let poly = [[], [], [], []], cut = false;
    for (let i = 0; i < 4; i++){ const k = f[i] * 3; poly[i] = [C[k], C[k + 1], C[k + 2]]; if (C[k + 2] < NEAR) cut = true; }
    if (cut) poly = clipNear(poly);
    if (poly.length < 3 || offscreen(poly)) return;
    drawn++;
    const a = V[f[0]], b = V[f[1]], c = V[f[2]], d = V[f[3]], mid = (a + b + c + d) / 4 * g, du = (b + c - a - d) / 2, dv = (c + d - a - b) / 2, span = Math.abs(du) + Math.abs(dv);
    const X = it.X = poly.map(sx), Y = it.Y = poly.map(sy); let fill = null, light = mid;
    /* of a face that reaches behind the eye, the far part is what shows */
    if (cut){ let n = 0; light = 0; for (const k of f) if (C[k * 3 + 2] >= NEAR){ light += V[k] * g; n++; } light = n ? light / n : mid; }
    if (!cut && span > .05){
      /* one gradient that fits the light at the four corners */
      const ux = (X[1] + X[2] - X[0] - X[3]) / 2, uy = (Y[1] + Y[2] - Y[0] - Y[3]) / 2, vx = (X[2] + X[3] - X[0] - X[1]) / 2, vy = (Y[2] + Y[3] - Y[0] - Y[1]) / 2;
      const gx = du * vy - dv * uy, gy = dv * ux - du * vx, k = .5 * span * (ux * vy - uy * vx) / (gx * gx + gy * gy || 1), dx = gx * k, dy = gy * k;
      if (dx * dx + dy * dy > 1 && dx * dx + dy * dy < 1e7){
        const x = (X[0] + X[1] + X[2] + X[3]) / 4, y = (Y[0] + Y[1] + Y[2] + Y[3]) / 4;
        fill = ctx.createLinearGradient(x - dx, y - dy, x + dx, y + dy);
        fill.addColorStop(0, mixed(base, mid - span * .5 * g)); fill.addColorStop(1, mixed(base, mid + span * .5 * g));
      }
    }
    fillFace(ctx, it, fill || mixed(base, light));
  }
  /* a wall, a little larger than it is, so no hairline shows between two of them. (An outline would do that too, but costs as much again) */
  function outward(ctx, { X, Y }){
    const n = X.length; let area = 0; for (let i = 0, j = n - 1; i < n; j = i++) area += X[j] * Y[i] - X[i] * Y[j];
    const g = area < 0 ? -.6 : .6, normal = (i, j) => { const x = X[j] - X[i], y = Y[j] - Y[i], l = Math.sqrt(x * x + y * y) || 1; return [y / l * g, -x / l * g]; };
    let a = normal(n - 1, 0); for (let i = 0; i < n; i++){ const b = normal(i, (i + 1) % n), x = X[i] + a[0] + b[0], y = Y[i] + a[1] + b[1]; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); a = b; }
    ctx.closePath();
  }
  function fillFace(ctx, it, fill){ ctx.beginPath(); outward(ctx, it); ctx.fillStyle = fill; ctx.fill(); }

  /* Something small is painted after the walls, so what the ones in front of it hide, as the near side of a bend does, is cut out of it first.
     A wall is in front if the thing lies behind its plane, or if a part does and the wall is nearer. The traveller is never hidden: it is what we follow */
  /* of each painted wall: its box on the picture, its plane and how far it reaches */
  function screens(items){
    const list = [], B = new Float32Array(items.length * 9); let i = 0;
    for (const it of items){
      const { X, Y } = it; if (!X || it.m.behind) continue; let l = X[0], r = l, t = Y[0], b = t;
      for (let k = 1; k < X.length; k++){ const x = X[k], y = Y[k]; if (x < l) l = x; else if (x > r) r = x; if (y < t) t = y; else if (y > b) b = y; }
      B[i++] = l; B[i++] = r; B[i++] = t; B[i++] = b; B[i++] = it.nx; B[i++] = it.ny; B[i++] = it.nz; B[i++] = it.w; B[i++] = it.z; list.push(it);
    }
    return { list, B };
  }
  /* how a wall lies over a disc: 0 beside it, 1 over a part, 2 over its middle */
  function over({ X, Y }, x, y, R){
    let on = false, near = false;
    for (let i = 0, j = X.length - 1; i < X.length; j = i++){
      const ax = X[j] - x, ay = Y[j] - y, dx = X[i] - X[j], dy = Y[i] - Y[j]; if (ay > 0 !== ay + dy > 0 && ax - ay * dx / dy > 0) on = !on;
      const t = Math.min(1, Math.max(0, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1))), px = ax + dx * t, py = ay + dy * t; if (px * px + py * py < R * R) near = true;
    }
    return on ? 2 : near ? 1 : 0;
  }
  function behind(ctx, { list, B }, { at, sprite }){
    const q = toEye(sprite.p), r = sprite.size, { x, y } = at, R = at.r * (sprite.reach || 1.5), cut = []; let middle = false;
    if (q[2] < r * 3) return sprite.paint(ctx, at); /* at the lens, so not past a bend */
    for (let i = 0, e = 0; i < list.length; i++, e += 9){
      if (B[e] > x + R || B[e + 1] < x - R || B[e + 2] > y + R || B[e + 3] < y - R) continue;
      if (B[e + 4] * q[0] + B[e + 5] * q[1] + B[e + 6] * q[2] - B[e + 7] >= (B[e + 8] < q[2] ? r : -r * .5)) continue;
      const o = over(list[i], x, y, R); if (o){ cut.push(list[i]); if (o > 1) middle = true; }
    }
    if (!cut.length) return sprite.paint(ctx, at);
    /* too small for a part of it to be seen */
    if (R < 5){ if (!middle) sprite.paint(ctx, at); return; }
    if (middle){ let all = true; for (let i = 0; all && i < 8; i++){ const px = x + Math.cos(i * Math.PI / 4) * R, py = y + Math.sin(i * Math.PI / 4) * R; all = cut.some(it => over(it, px, py, 0) > 1); } if (all) return; }
    const l = Math.max(view[0], x - R), m = Math.min(view[1], x + R), n = Math.max(view[2], y - R), o = Math.min(view[3], y + R);
    ctx.save(); for (const it of cut){ ctx.beginPath(); ctx.rect(l - 9, n - 9, m - l + 18, o - n + 18); outward(ctx, it); ctx.clip("evenodd"); }
    sprite.paint(ctx, at); ctx.restore();
  }
  /* behind the walls lies the same tissue in shadow, so a hairline between two walls never shows as a hole */
  const backdrop = id => out.holes || mixed(trip.rooms.find(r => r.id === id).colour(col), .4);
  const far = (a, b) => b.d - a.d;

  const ring = portal => portal.ring || (portal.ring = { n: 24, pts: [], c: [0, 0, 0], r: portal.r });
  function circle(portal, r = portal.r){
    const [a, b] = portal.across, c = ring(portal).c, out = [];
    for (let i = 0; i < 24; i++){ const x = Math.cos(i * Math.PI / 12) * r, y = Math.sin(i * Math.PI / 12) * r; out.push([c[0] + a[0] * x + b[0] * y, c[1] + a[1] * x + b[1] * y, c[2] + a[2] * x + b[2] * y]); }
    return out;
  }
  /* the rim, and three leaflets hinged on it. o = 0 shut (their edges meet in the middle), 1 open */
  const loose = (pts, faces) => ({ pts, faces, n: pts.length, sided: false, hp: new Float32Array(pts.length * 3), cp: new Float32Array(pts.length * 3), nm: new Float32Array(pts.length * 3), v: new Float32Array(pts.length) });
  function leaflets(portal, o){
    if (!portal.leaf){
      const NA = 6, NV = 4, pts = [], faces = [];
      const N = portal.valve.leaflets || 3;
      for (let l = 0; l < N; l++) for (let i = 0; i <= NV; i++) for (let j = 0; j <= NA; j++) pts.push({ a: (l + j / NA) * 2 * Math.PI / N + .4, across: Math.sin(Math.PI * j / NA), v: i / NV, fixed: [0, 0, 0] });
      const w = NA + 1; for (let l = 0; l < N; l++) for (let i = 0; i < NV; i++) for (let j = 0; j < NA; j++){ const k = l * w * (NV + 1) + i * w + j; faces.push([k, k + 1, k + w + 1, k + w]); }
      portal.leaf = loose(pts, faces);
    }
    const [a, b] = portal.across, n = portal.dir, c = portal.ring.c, R = portal.r * 1.02, pocket = portal.valve.kind === "sl";
    for (const q of portal.leaf.pts){
      /* shut, an atrioventricular leaflet lies slightly downstream and a pocket cusp sags back upstream */
      const shut = pocket ? -.34 * Math.sin(Math.PI * q.v * .8) * (.4 + .6 * q.across) : .16 * Math.sin(Math.PI * q.v) + .1 * q.v, len = pocket ? .85 : 1;
      const r = R * (1 - q.v * lerp(1, .16 + .1 * q.across, o)), d = R * lerp(shut, q.v * len * (.75 + .3 * q.across), o), x = Math.cos(q.a) * r, y = Math.sin(q.a) * r;
      for (let k = 0; k < 3; k++) q.fixed[k] = c[k] + a[k] * x + b[k] * y + n[k] * d;
    }
    return portal.leaf;
  }
  function rim(portal){
    if (!portal.rim){ const pts = [], faces = []; for (let i = 0; i < 24; i++) pts.push({ fixed: [0, 0, 0] }, { fixed: [0, 0, 0] }); for (let i = 0; i < 24; i++){ const j = (i + 1) % 24; faces.push([i * 2, j * 2, j * 2 + 1, i * 2 + 1]); } portal.rim = loose(pts, faces); }
    const inner = circle(portal, portal.r * .97), outer = circle(portal, portal.r * 1.16);
    inner.forEach((p, i) => { portal.rim.pts[i * 2].fixed = p; portal.rim.pts[i * 2 + 1].fixed = outer[i]; });
    return portal.rim;
  }
  function drawPortal(ctx, portal, room, t, depth){
    const next = portal.rooms[0] === room ? portal.rooms[1] : portal.rooms[0], poly = clipNear(circle(portal).map(toEye), FINE), o = portal.valve ? portal.valve.open(t) : 1;
    if (poly.length > 2 && !offscreen(poly)){
      ctx.save(); outline(ctx, poly); ctx.clip(); ctx.fillStyle = backdrop(next); ctx.fillRect(0, 0, cv.w, cv.h);
      if (depth < 2 && o > .03){
        const whole = view, X = poly.map(sx), Y = poly.map(sy); view = [Math.max(whole[0], Math.min(...X) - 2), Math.min(whole[1], Math.max(...X) + 2), Math.max(whole[2], Math.min(...Y) - 2), Math.min(whole[3], Math.max(...Y) + 2)];
        drawRoom(ctx, next, portal, t, depth + 1); view = whole;
      }
      ctx.restore();
    }
    for (const it of prepare(rim(portal)).sort(far)) paintFace(ctx, it, portal.valve ? col.valve : col.rim);
    if (!portal.valve) return;
    for (const it of prepare(leaflets(portal, o)).sort(far)) paintFace(ctx, it, col.valve);
    edges(ctx, portal.leaf);
  }
  /* where the leaflets meet, so a shut valve reads as three of them */
  function edges(ctx, leaf){
    const C = leaf.cp; ctx.beginPath();
    for (let l = 0; l < leaf.n / 35; l++) for (const line of [[0, 7, 14, 21, 28], [28, 29, 30, 31, 32, 33, 34]]){
      const poly = line.map(k => { k = (k + l * 35) * 3; return [C[k], C[k + 1], C[k + 2]]; });
      for (let i = 0; i + 1 < poly.length; i++) if (poly[i][2] > NEAR && poly[i + 1][2] > NEAR){ ctx.moveTo(sx(poly[i]), sy(poly[i])); ctx.lineTo(sx(poly[i + 1]), sy(poly[i + 1])); }
    }
    const d = Math.max(.1, Math.hypot(C[0], C[1], C[2])); ctx.lineCap = "round"; ctx.strokeStyle = mixed(col.valve, .5 * lamp(.8, d)); ctx.lineWidth = Math.min(2.5, .006 / d * F); ctx.stroke();
  }
  function drawRoom(ctx, id, from, t, depth){
    const room = trip.rooms.find(r => r.id === id), base = room.colour(col), walls = [], front = [];
    for (const m of room.meshes) for (const it of prepare(m)) (m.occludes && m.occludes[it.i] ? front : walls).push(it);
    walls.sort((a, b) => !!b.m.behind - !!a.m.behind || far(a, b)); for (const it of walls) paintFace(ctx, it, it.m.colour ? it.m.colour(col, it.i) : base);
    let solid = null;
    /* what a bulging wall can hide: openings, strands and the traveller */
    for (const portal of trip.portals) if (portal !== from && portal.rooms.includes(id)) front.push({ d: Math.hypot(...v3.sub(portal.ring.c, eye.p)), portal });
    for (const o of room.objects || []) for (const s of o.strands(t)) front.push({ d: Math.hypot(...v3.sub(v3.mul(v3.add(s.a, s.b), .5), eye.p)), strand: s });
    for (const x of sprites) if (x.room === id){ const q = seen(x); if (q) front.push(q); }
    if (traveller.room === id) front.push({ d: Math.hypot(...v3.sub(traveller.p, eye.p)), traveller: true });
    front.sort(far);
    for (const it of front) if (it.portal) drawPortal(ctx, it.portal, id, t, depth); else if (it.strand) drawStrand(ctx, it.strand); else if (it.sprite) it.sprite.through ? it.sprite.paint(ctx, it.at) : behind(ctx, solid ||= screens(walls), it); else if (it.traveller) drawTraveller(ctx, t); else paintFace(ctx, it, it.m.colour ? it.m.colour(col, it.i) : base);
  }
  function drawStrand(ctx, s){
    const poly = clipNear([toEye(s.a), toEye(s.b)]); if (poly.length < 2) return;
    const [a, b] = poly, d = Math.max(.08, (a[2] + b[2]) / 2), w = Math.min(s.w / d * F, s.valve ? 4 : 1e4), v = lerp(lamp(.6, d), 1, s.glow || 0), X = [sx(a), sx(b)], Y = [sy(a), sy(b)], e = w / 2 + 1;
    if (Math.max(...X) < view[0] - e || Math.min(...X) > view[1] + e || Math.max(...Y) < view[2] - e || Math.min(...Y) > view[3] + e) return;
    ctx.lineCap = "round";
    for (const [k, x] of s.w > .02 && !s.plain ? [[1, .62], [.72, 1], [.3, 1.2]] : [[1, 1]]){ ctx.beginPath(); ctx.moveTo(X[0], Y[0]); ctx.lineTo(X[1], Y[1]); ctx.strokeStyle = mixed(s.valve ? col.valve : s.colour || col.strand, v * x); ctx.lineWidth = Math.max(.7, w * k); ctx.stroke(); }
  }
  const traveller = { p: [0, 0, 0], room: null };
  /* anything small that travels along: { p, room, size, paint(ctx, { x, y, r, d }) }, d being how far away it is.
     reach: how far it paints, in sizes, if over 1.5. through: walls do not hide it */
  let sprites = [];
  /* where one is on the picture, or nothing if it's out of sight */
  function seen(s){
    const x = s.p[0] - eye.p[0], y = s.p[1] - eye.p[1], z = s.p[2] - eye.p[2], d = x * eye.f[0] + y * eye.f[1] + z * eye.f[2]; if (d < .06) return null;
    const k = F / d, r = s.size * k, X = CX + (x * eye.r[0] + y * eye.r[1] + z * eye.r[2]) * k, Y = CY - (x * eye.u[0] + y * eye.u[1] + z * eye.u[2]) * k;
    return X > view[0] - r && X < view[1] + r && Y > view[2] - r && Y < view[3] + r ? { d: Math.sqrt(x * x + y * y + z * z), sprite: s, at: { x: X, y: Y, r, d } } : null;
  }
  function drawTraveller(ctx, t){
    const q = toEye(traveller.p); if (q[2] < .05) return;
    const x = sx(q), y = sy(q), r = (trip.travellerSize || .014) / q[2] * F;
    if (trip.drawTraveller) return trip.drawTraveller(ctx, { x, y, r, t, col, eye });
    const halo = ctx.createRadialGradient(x, y, r * .5, x, y, r * 3); halo.addColorStop(0, rgbs(col.marker, 1, .55)); halo.addColorStop(1, rgbs(col.marker, 1, 0));
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(x, y, r * 3, 0, 7); ctx.fill();
    const ball = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); ball.addColorStop(0, "#fff"); ball.addColorStop(1, rgbs(col.marker));
    ctx.fillStyle = ball; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  function draw(t){
    const { ctx, w, h } = cv;
    col = colour(); drawn = 0; view = [0, w, 0, h]; const [x, y] = cv.covered || [0, 0]; F = Math.max(w - x, h - y) * .6; CX = (w - x) / 2; CY = (h - y) / 2;
    trip.pose(t); path.read(); stand(t);
    for (const portal of trip.portals){
      const g = ring(portal), e = [0, 0, 0]; place(portal.centre, g.c, 0); place(portal.towards, e, 0);
      const n = portal.dir = v3.norm(v3.sub(e, g.c)), ref = Math.abs(n[0]) < .8 ? [1, 0, 0] : [0, 0, 1], a = v3.norm(v3.sub(ref, v3.mul(n, v3.dot(n, ref)))); portal.across = [a, v3.cross(n, a)];
      const d = v3.sub(eye.p, g.c), off = v3.dot(d, n);
      /* never in the opening itself: a hair to this side of it or to that */
      if (Math.abs(off) < HAIR && Math.hypot(...d) < portal.r && portal.rooms.includes(eye.room)){ eye.room = portal.rooms[off < 0 ? 0 : 1]; eye.p = v3.add(eye.p, v3.mul(n, (off < 0 ? -HAIR : HAIR) - off)); }
    }
    const s = trip.position(t); traveller.p = path.at(s); traveller.room = trip.roomAt(s);
    sprites = trip.sprites ? trip.sprites(t) : [];
    ctx.fillStyle = backdrop(eye.room); ctx.fillRect(0, 0, w, h);
    drawRoom(ctx, eye.room, null, t, 0);
  }
  /* holes: a colour for whatever no wall covers, for the checks */
  const out = { node, canvas: cv, draw, look, eye, traveller, holes: null, get faces(){ return drawn; } };
  return out;
}
return { makePath, curve, view };
})();
