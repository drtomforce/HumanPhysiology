// Canvas software renderer. Each scene owns its meshes, projection and pick list.
const R3D = (() => {
const D2R = Math.PI / 180;
function makeCanvas(node){
  const baseH = +node.getAttribute("height") || 300, c = { node, ctx: node.getContext("2d"), w: 0, h: 0 };
  const fit = () => {
    const w = node.parentElement.clientWidth - (node.offsetLeft - node.parentElement.offsetLeft > 0 ? 0 : 0);
    const cw = Math.max(240, node.getBoundingClientRect().width || w), h = +node.dataset.fill || Math.round(Math.min(baseH, Math.max(baseH * .62, cw * .9))) + (+node.dataset.more || 0); /* more: room a ride gains. fill: the full view sets the height itself */
    const dpr = window.__exportDpr || Math.min(+node.dataset.sharp || 2, window.devicePixelRatio || 1); /* sharp: fewer dots on a slow phone */
    node.style.height = h + "px"; node.width = Math.round(cw * dpr); node.height = Math.round(h * dpr);
    c.w = cw; c.h = h; c.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  new ResizeObserver(fit).observe(node); fit();
  node.__fit = fit; /* the Export menu refits at its own resolution */
  return c;
}
const v3 = { add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; } };
function catmull(p0, p1, p2, p3, t){
  const t2 = t * t, t3 = t2 * t;
  return p1.map((_, i) => .5 * (2 * p1[i] + (-p0[i] + p2[i]) * t + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t2 + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * t3));
}
function spline(pts, per){
  const out = [];
  for (let i = 0; i < pts.length - 1; i++){
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < per; k++) out.push(catmull(p0, p1, p2, p3, k / per));
  }
  out.push(pts[pts.length - 1].slice());
  return out;
}
const rgbMemo = new Map();
function rgb(cssColor){
  let v = rgbMemo.get(cssColor);
  if (!v){
    const h0 = String(cssColor).trim().replace("#", ""), h = h0.length === 3 ? h0.split("").map(c => c + c).join("") : h0;
    v = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    if (v.some(Number.isNaN)) v = [136, 136, 136];
    rgbMemo.set(cssColor, v);
  }
  return v;
}
const cmix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const rgbs = (c, k = 1, al) => { const r = Math.min(255, c[0] * k) | 0, g = Math.min(255, c[1] * k) | 0, b = Math.min(255, c[2] * k) | 0; return al == null ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${al})`; };
  function newell(P, f){ let nx = 0, ny = 0, nz = 0; for (let i = 0; i < f.length; i++){ const a = f[i] * 3, b = f[(i + 1) % f.length] * 3; nx += (P[a + 1] - P[b + 1]) * (P[a + 2] + P[b + 2]); ny += (P[a + 2] - P[b + 2]) * (P[a] + P[b]); nz += (P[a] - P[b]) * (P[a + 1] + P[b + 1]); } return [nx, ny, nz]; }
  function centroid(P, f){ let x = 0, y = 0, z = 0; for (const i of f){ x += P[i * 3]; y += P[i * 3 + 1]; z += P[i * 3 + 2]; } return [x / f.length, y / f.length, z / f.length]; }

// localToWorld rotates local axes. Bounds are measured in world space.
function scene(cam, localToWorld, DC = 7) {
  let faceItems = [];
  const LIGHT = v3.norm([-.45, .6, .75]);
  /* ---------- meshes ---------- */
  const meshes = [];
  function mesh(kind, part, nVert, faces, opts = {}){ const m = { kind, part, n: nVert, faces, hp: new Float32Array(nVert * 3), cp: new Float32Array(nVert * 3), sp: new Float32Array(nVert * 2), sign: new Int8Array(faces.length), ...opts }; m.light = new Float32Array(nVert); m.normals = new Float32Array(nVert*3); m.drawItems = faces.map(f => ({z:0,t:0,m,f,col:""})); meshes.push(m); return m; }
  function sphere(part, c, rad, nla = 10, nlo = 18, e = 2){
    const faces = [], dirs = [], f = w => Math.sign(w) * Math.pow(Math.abs(w), 2 / e);
    for (let i = 0; i <= nla; i++) for (let j = 0; j < nlo; j++){ const ph = Math.PI * i / nla, la = 2 * Math.PI * j / nlo; dirs.push([f(Math.sin(ph)) * f(Math.cos(la)) * rad[0], f(Math.cos(ph)) * rad[1], f(Math.sin(ph)) * f(Math.sin(la)) * rad[2]]); }
    for (let i = 0; i < nla; i++) for (let j = 0; j < nlo; j++) faces.push([i * nlo + j, i * nlo + (j + 1) % nlo, (i + 1) * nlo + (j + 1) % nlo, (i + 1) * nlo + j]);
    return mesh("sphere", part, dirs.length, faces, { c, dirs });
  }
  /* vessels and auricles: tubes in world coordinates. rf(t) shapes the radius along the tube (t from 0 to 1);
     tone "atrium" draws a tube as atrial muscle; caps: false leaves the ends open (a tapered tip closes itself) */
  function tube(part, start, offs, r, col, per = 5, nr = 14, o = {}){
    const pts = spline(offs.map(q => v3.add(start, q)), per), rings = [], faces = [], rf = o.rf || (() => 1);
    let ref = [0, 0, 1];
    pts.forEach((p, i) => {
      const t = v3.norm(v3.sub(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)])), s = rf(i / (pts.length - 1));
      if (Math.abs(v3.dot(t, ref)) > .95) ref = Math.abs(t[0]) < .9 ? [1, 0, 0] : [0, 1, 0];
      const a = v3.norm(v3.sub(ref, v3.mul(t, v3.dot(t, ref)))), b = v3.cross(t, a); ref = a;   /* parallel transport: no twist */
      for (let k = 0; k < nr; k++){ const ang = 2 * Math.PI * k / nr; rings.push({ c: p, s, e: v3.add(v3.mul(a, Math.cos(ang)), v3.mul(b, Math.sin(ang))) }); }
    });
    for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < nr; k++) faces.push([i * nr + k, i * nr + (k + 1) % nr, (i + 1) * nr + (k + 1) % nr, (i + 1) * nr + k]);
    const last = pts.length - 1, caps = o.caps !== false;
    if (caps){ faces.push([...Array(nr).keys()].reverse().map(k => k)); faces.push([...Array(nr).keys()].map(k => last * nr + k)); }
    return mesh("tube", part, rings.length, faces, { rings, r, col, pts, caps, tone: o.tone });
  }
  /* ---------- camera ---------- */
  let MX = null;
  function begin(w, h, CEN){
    F = Math.min(w, h) * .47 / CEN.r; CX = w / 2; CY = h / 2;
    const cy = Math.cos(cam.yaw * D2R), sy = Math.sin(cam.yaw * D2R), cp = Math.cos(cam.pitch * D2R), spp = Math.sin(cam.pitch * D2R);
    const W = p => { const x1 = p[0] * cy + p[2] * sy, z1 = -p[0] * sy + p[2] * cy; return [x1, p[1] * cp - z1 * spp, p[1] * spp + z1 * cp]; };
    const Hm = [W(localToWorld([1, 0, 0])), W(localToWorld([0, 1, 0])), W(localToWorld([0, 0, 1]))], Wm = [W([1, 0, 0]), W([0, 1, 0]), W([0, 0, 1])], c = W(CEN.c);
    MX = { Hm, Wm, c };
    return F;
  }
  let F = 1, CX = 0, CY = 0;
  function xform(src, dst, scr, n, local){
    const M = local ? MX.Hm : MX.Wm, c = MX.c;
    for (let k = 0; k < n; k++){
      const x = src[k * 3], y = src[k * 3 + 1], z = src[k * 3 + 2];
      const X = x * M[0][0] + y * M[1][0] + z * M[2][0] - c[0], Y = x * M[0][1] + y * M[1][1] + z * M[2][1] - c[1], Z = x * M[0][2] + y * M[1][2] + z * M[2][2] - c[2];
      dst[k * 3] = X; dst[k * 3 + 1] = Y; dst[k * 3 + 2] = Z;
      const q = F * DC / (DC - Z); scr[k * 2] = CX + X * q; scr[k * 2 + 1] = CY - Y * q;
    }
  }
  const rotN = (n, local) => { const M = local ? MX.Hm : MX.Wm; return [n[0] * M[0][0] + n[1] * M[1][0] + n[2] * M[2][0], n[0] * M[0][1] + n[1] * M[1][1] + n[2] * M[2][1], n[0] * M[0][2] + n[1] * M[1][2] + n[2] * M[2][2]]; };
  /* the camera direction that looks straight at a local-frame normal */
  function faceDir(nh){
    const d = localToWorld(nh), yaw = Math.atan2(-d[0], d[2]), z1 = -d[0] * Math.sin(yaw) + d[2] * Math.cos(yaw);
    return { yaw: yaw / D2R, pitch: Math.min(70, Math.max(-70, Math.atan2(d[1], z1) / D2R)) };
  }

  // The model supplies the material. All visible faces share the lighting pass.
  function faces(material, col, selPart, hover, ctx) {
    const items = faceItems;
    items.length = 0;
    /* faces */
    for (const m of meshes){
      const P = m.cp;
      // Share unit normals across the curved surface, keeping cut rims sharp.
      const normals = m.normals;
      normals.fill(0);
      const end = m.faces.length - (m.caps ? 2 : 0);
      for (let i=0; i<m.faces.length; i++) {
        const f=m.faces[i], item=m.drawItems[i];
        let nx=0, ny=0, nz=0, cx=0, cy=0, cz=0;
        for (let a=0; a<f.length; a++) {
          const p=f[a]*3, q=f[(a+1)%f.length]*3;
          nx += (P[p+1]-P[q+1])*(P[p+2]+P[q+2]);
          ny += (P[p+2]-P[q+2])*(P[p]+P[q]);
          nz += (P[p]-P[q])*(P[p+1]+P[q+1]);
          cx+=P[p]; cy+=P[p+1]; cz+=P[p+2];
        }
        const scale=m.sign[i]/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);
        nx*=scale; ny*=scale; nz*=scale;
        item.z=cz/f.length;
        item.visible=nx*(-cx)+ny*(-cy)+nz*(DC*f.length-cz)>0;
        if(i<end) for(const v of f) {
          normals[3*v]+=nx; normals[3*v+1]+=ny; normals[3*v+2]+=nz;
        }
      }
      // Light each shared vertex once. A broad key and a soft edge light
      // keep curved surfaces readable even on the reduced mesh.
      const light = m.light;
      for (let v=0; v<m.n; v++) {
        const x=normals[3*v], y=normals[3*v+1], z=normals[3*v+2];
        const inv=1/(Math.sqrt(x*x+y*y+z*z)||1);
        const lam=(x*LIGHT[0]+y*LIGHT[1]+z*LIGHT[2])*inv;
        const front=Math.max(0,z*inv), rim=1-front;
        const half=Math.max(0,.54*lam+.46*front);
        light[v]=.63+.44*lam+.13*front+.19*rim*rim+.17*Math.pow(half,18);
      }
      const boost = m.part === selPart || hover === m.part ? 1.12 : 1;
      for (let i=0; i<m.faces.length; i++) {
        const item=m.drawItems[i];
        if (!item.visible) continue;
        items.push(item);
        const base=material(m,i,col);
        if(i>=end) { item.rim=base; continue; }
        const f=item.f, S=m.sp;
        const gain=boost*(m.ao ? m.ao[i] : 1);
        const a=light[f[0]], b=light[f[1]], c=light[f[2]], d=light[f[3]];
        const mid=(a+b+c+d)*.25;
        // Fit a linear light field in screen coordinates to the four
        // corners. Near-flat and edge-on faces need only one colour.
        const du=(b+c-a-d)*.5, dv=(c+d-a-b)*.5;
        const span=Math.abs(du)+Math.abs(dv);
        if (span < (m.kind==="tube" ? .105 : .075)) {
          item.col=rgbs(base,mid*gain);
          continue;
        }
        const p=f[0]*2, q=f[1]*2, r=f[2]*2, t=f[3]*2;
        const ux=(S[q]+S[r]-S[p]-S[t])*.5, uy=(S[q+1]+S[r+1]-S[p+1]-S[t+1])*.5;
        const vx=S[r]-S[p]-ux, vy=S[r+1]-S[p+1]-uy;
        const gx=du*vy-dv*uy, gy=dv*ux-du*vx;
        const scale=.5*span*(ux*vy-uy*vx)/(gx*gx+gy*gy || 1);
        const dx=gx*scale, dy=gy*scale;
        if (dx*dx+dy*dy<1) {
          item.col=rgbs(base,mid*gain);
          continue;
        }
        const x=(S[p]+S[q]+S[r]+S[t])*.25, y=(S[p+1]+S[q+1]+S[r+1]+S[t+1])*.25;
        const g=ctx.createLinearGradient(x-dx,y-dy,x+dx,y+dy);
        g.addColorStop(0,rgbs(base,(mid-span*.5)*gain));
        g.addColorStop(1,rgbs(base,(mid+span*.5)*gain));
        item.col=g;
      }
    }
    return items;
  }

  // Draw the wall and lumen in the projected cut plane. Scaling the ring
  // about its centre preserves foreshortening, including edge-on views.
  function opening(ctx, S, f, base) {
    let x=0, y=0, extent=0;
    for (const k of f) { x+=S[2*k]; y+=S[2*k+1]; }
    x/=f.length; y/=f.length;
    for (const k of f) extent=Math.max(extent,Math.abs(S[2*k]-x),Math.abs(S[2*k+1]-y));
    function disc(scale, top, bottom) {
      const paint=ctx.createLinearGradient(x,y-extent,x,y+extent);
      paint.addColorStop(0,rgbs(base,top));
      paint.addColorStop(1,rgbs(base,bottom));
      ctx.beginPath();
      for (const k of f) ctx.lineTo(x+(S[2*k]-x)*scale,y+(S[2*k+1]-y)*scale);
      ctx.closePath();
      ctx.fillStyle=paint;
      ctx.fill();
    }
    disc(1,1.34,.83);
    disc(.78,.21,.56);
  }

  // Custom strokes and opaque polygons share the same depth order.
  function paint(ctx, items, drawChunk, col, selPart) {
    items.sort((a, b) => a.z - b.z);
    faceItems = items;
    ctx.lineJoin = "round";
    for (const it of items){
      if (it.t === 0){
        const S = it.m.sp, f = it.f;
        if (it.rim) { opening(ctx,S,f,it.rim); continue; }
        ctx.beginPath(); ctx.moveTo(S[f[0] * 2], S[f[0] * 2 + 1]);
        for (let a = 1; a < f.length; a++) ctx.lineTo(S[f[a] * 2], S[f[a] * 2 + 1]);
        ctx.closePath(); ctx.fillStyle = it.col; ctx.fill(); ctx.strokeStyle = it.col; ctx.lineWidth = .9; ctx.stroke();
      } else drawChunk(ctx, it, col, selPart);
    }
  }
  /* the mesh drawn on top at a screen point */
  function topFace(x, y, item){
    for (let i = faceItems.length - 1; i >= 0; i--){
      const it = faceItems[i]; if (it.t) continue;
      const S = it.m.sp, f = it.f; let inside = false;
      // Reject most quads before testing individual edges for label occlusion.
      if (f.length===4) {
        const a=S[f[0]*2], b=S[f[1]*2], c=S[f[2]*2], d=S[f[3]*2];
        if (x<Math.min(a,b,c,d) || x>Math.max(a,b,c,d)) continue;
      }
      for (let a = 0, b = f.length - 1; a < f.length; b = a++){ const xa = S[f[a] * 2], ya = S[f[a] * 2 + 1], xb = S[f[b] * 2], yb = S[f[b] * 2 + 1]; if ((ya > y) !== (yb > y) && x < (xb - xa) * (y - ya) / (yb - ya) + xa) inside = !inside; }
      if (inside) return item ? it : it.m;
    }
    return null;
  }
  return { meshes, mesh, sphere, tube, begin, xform, rotN, faceDir, faces, paint, topFace };
}
/* The gesture of every 3D view, live, lab and ride: one finger or the mouse turns the model both ways, and what is
   under it follows (right: yaw up, down: pitch up). A press that hardly moves is a tap. A second finger does nothing.
   It measures from the page position, since the units of movementX differ between browsers. */
function turnable(node, { turn, start = () => {}, tap = () => {}, hover = () => {}, speed = .45 }){
  let at = null;
  node.style.touchAction = "none";
  node.addEventListener("pointerdown", e => {
    if (at || !e.isPrimary || e.button > 0) return;
    at = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
    try { node.setPointerCapture(e.pointerId); } catch(_){}
    start(e);
  });
  node.addEventListener("pointermove", e => {
    if (!at){ hover(e); return; }
    if (e.pointerId !== at.id) return;
    const dx = e.clientX - at.x, dy = e.clientY - at.y;
    if (!at.moved && Math.hypot(dx, dy) < 5) return;
    at.moved = true; at.x = e.clientX; at.y = e.clientY;
    turn(dx * speed, dy * speed);
  });
  node.addEventListener("pointerup", e => { if (!at || e.pointerId !== at.id) return; const tapped = !at.moved; at = null; if (tapped) tap(e); });
  for (const type of ["pointercancel", "lostpointercapture"]) node.addEventListener(type, e => { if (at && e.pointerId === at.id) at = null; });
}
return { scene, makeCanvas, turnable, v3, catmull, rgb, cmix, rgbs, newell, centroid };
})();
