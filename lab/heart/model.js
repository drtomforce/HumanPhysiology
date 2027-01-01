"use strict";
function createCoronaryModel({ O, $, esc, Heart, R3D, makeCanvas, smooth, clamp, gauss, lerp, mulb, owner, downstream,
  OCCL_LABEL, ART_VAR, D2R, TH_ANT, TH_POST, VH, U_TOP, angD, segmentAt, shapeR, h2w, w2h,
  RA_C, LA_C, AO_ROOT, PT_ROOT, OST, trace, leadGrid }){
const { v3, catmull, rgb, cmix, rgbs, newell, centroid } = R3D;
/* the coronary tree as curves over the wall. Points are [u, θ] on the surface or { p } fixed in heart coordinates. */
function vesselDefs(dom){
  const V = [];
  const A = (seg, part, w, pts, o = {}) => V.push({ kind: "a", seg, part, w, pts, ...o });
  const W = (part, w, pts, o = {}) => V.push({ kind: "v", seg: "", part, w, pts, ...o });
  A("lm", "lm", .085, [{ p: OST.lm }, [-.085, 2], [-.06, 16]], { label: "Left main", la: .6 });
  A("ladProx", "lad", .07, [[-.06, 16], [-.01, 23], [.12, 25.5], [.22, 25.5]]);
  A("ladMid", "lad", .06, [[.22, 25.5], [.42, 25.5], [.62, 27]], { label: "LAD", la: .5 });
  A("ladDist", "lad", .05, [[.62, 27], [.8, 31], [.93, 48], [.985, 100]]);
  A("d1", "d1", .04, [[.12, 25.5], [.26, 42], [.44, 58], [.64, 70]], { label: "Diagonal", la: .7 });
  A("ladMid", "d1", .032, [[.42, 25.5], [.56, 41], [.74, 54]], { name: "second diagonal" });
  const lcxEnd = dom === "left" ? [[0, 150], [-.002, 168], [0, 180], [0, 200]] : dom === "co" ? [[0, 145], [-.002, 168]] : [];
  A("lcx", "lcx", .065, [[-.06, 16], [-.035, 40], [-.015, 84], [-.01, 112], ...lcxEnd], { label: "Circumflex", la: dom === "right" ? .55 : .3 });
  A("om", "om", .04, [[-.015, 84], [.18, 91], [.42, 97], [.68, 103]], { label: "Marginal", la: .65 });
  A("rcaProx", "rca", .075, [{ p: OST.rca }, [-.065, -20], [-.055, -30], [-.03, -45], [-.012, -80]], { label: "RCA", la: .7 });
  A("rcaProx", "rca", .03, [[-.065, -20], [.04, -10], [.15, -2]], { name: "conus" });
  A("rcaProx", "rca", .028, [[-.055, -30], { p: [RA_C[0] + .2, RA_C[1] + .42, RA_C[2] + .16] }], { name: "SA nodal" });
  A("rcaDist", "rca", .068, dom === "left" ? [[-.012, -80], [-.008, -86], [-.006, -100], [0, -118]] : [[-.012, -80], [-.008, -86], [-.006, -110], [0, -138], [0, -160]]);
  A("rcaDist", "rca", .033, [[-.008, -86], [.25, -82], [.5, -74], [.72, -62]], { name: "acute marginal" });
  A("pda", "pda", .05, dom === "left" ? [[0, 200], [.25, 199.5], [.55, 198], [.82, 190]] : [[0, -160], [.25, -160.5], [.55, -162], [.82, -170]], { label: "PDA", la: .55 });
  A("pl", "pl", .04, dom === "right" ? [[0, -160], [-.002, -176], [.15, -186], [.38, -194], [.6, -200]] : [[-.002, 168], [.18, 164], [.4, 159], [.62, 155]]);
  W("gcv", .042, [[.84, 41], [.55, 34], [.25, 33], [.035, 33], [.016, 58], [.012, 100], [.012, 150]]);
  W("cs", .08, [[.012, 150], [.008, 182], [.004, 214], { p: [RA_C[0] + .22, RA_C[1] - .26, RA_C[2] - .3] }]);
  W("acv", .03, [[.46, -34], [.22, -44], [.03, -54], { p: [RA_C[0] + .16, RA_C[1] - .06, RA_C[2] + .42] }]);
  W("acv", .026, [[.5, -70], [.25, -75], [.03, -82], { p: [RA_C[0] - .05, RA_C[1] - .1, RA_C[2] + .44] }]);
  return V;
}


  const stripHeight=190;
  let overlay=true;
  const node = $("#corCanvas"), cv = makeCanvas(node, () => overlay ? stripHeight : 0);
  const DC = 7;
  const cam = { yaw: -14, pitch: 6, ty: -14, tp: 6, spin: false, ghost: false, veins: true, labels: true };
  let vessels = [], dom = null, hover = null, pickSegs = [];
  const segVal = new Float32Array(18); let rvVal = 0;
  const EDV0 = 126, ESV0 = 47;   /* mL: this page's healthy heart at rest */
  let K = 0, KR = 0, LNG = 1, atr = 1, aoPulse = 1, elapsed = 0, lastDt = 0;

  const { meshes, mesh, sphere: makeSphere, tube: makeTube, begin, xform, rotN, faceDir } =
    R3D.scene(cam, h2w, DC);
  let F = 1;
  // Cache radial components separately from the offset of the apex.
  // Rotate progressively toward the apex, fading across the RV boundary.
  function twist(q) { return -K*q.twist; }
  function rest(u, th) {
    const r = shapeR(u, th), offset = .2 * Math.pow(Math.max(0,u), 1.5);
    const twist = smooth(.04,.93,u) * smooth(-.45,.18,Math.cos((th-110)*D2R));
    return { twist, x:r*Math.sin(th*D2R)*1.06, y:-u*VH, z:r*Math.cos(th*D2R)*.9,
      dx:offset*.87, dz:offset*.5 };
  }
  const segIsch = seg => seg === "rv" ? rvVal : seg ? segVal[seg] : 0;
  function squeeze(u, seg){
    const w = smooth(-.04, .18, u), v = segIsch(seg), k = seg === "rv" ? KR : K;
    return 1 - k * w * (1 - 1.45 * v);
  }
  function geometry(low) {
    const detail = low ? .46 : .72;
    const sphere = (part,c,r,a,b,e) => makeSphere(part,c,r,Math.round(a*detail),Math.round(b*detail),e);
    const tube = (part,c,path,r,col,per,nr,o) => makeTube(part,c,path,r,col,
      Math.max(1,Math.round(per*(low ? .35 : .6))), Math.max(6,Math.round(nr*detail)),o);
    /* ventricles */
    const NU = low ? 12 : 22, NT = low ? 24 : 38;
    const vU = [], vT = [];
    for (let i = 0; i <= NU; i++){ const s = i / NU, u = U_TOP + (1 - U_TOP) * (s < .25 ? s * s / .25 * .6 + s * .4 : s); for (let j = 0; j < NT; j++){ vU.push(Math.min(.999, u)); vT.push(j * 360 / NT); } }
    const vFaces = [], vAttr = [];
    for (let i = 0; i < NU; i++) for (let j = 0; j < NT; j++){
      const a = i * NT + j, b = i * NT + (j + 1) % NT, c = (i + 1) * NT + (j + 1) % NT, d = (i + 1) * NT + j;
      vFaces.push([a, b, c, d]);
      const um = (vU[a] + vU[d]) / 2, tm = (j + .5) * 360 / NT;
      const fat = Math.max(gauss(angD(tm, TH_ANT), 0, 7) * (1 - .8 * Math.max(0, um)), gauss(angD(tm, TH_POST), 0, 7) * (1 - .8 * Math.max(0, um)), gauss(um, 0, .05), gauss(um, -.05, .06));
      vAttr.push({ seg: segmentAt(um, tm), fat: clamp(fat), noise: mulb(i * 131 + j * 7) });
    }
    const vent = mesh("vent", "myocardium", vU.length, vFaces, { attr: vAttr });
    const vSeg = vU.map((u, k) => segmentAt(u, vT[k]));
    // Fat follows the coronary grooves. Recesses catch less ambient light.
    vent.ao = Float32Array.from(vAttr, a => 1 - .16*a.fat);
    const wall = vU.map((u,k) => rest(u,vT[k]));
    sphere("ra", RA_C, [.48, .55, .50], 12, 20, 2.15);
    sphere("la", LA_C, [.66, .43, .47], 12, 22, 2.25);
    sphere("la", [-.34, .3, -.29], [.38, .33, .34], 8, 14, 2.4);   /* the interatrial groove, so the two atria read as one block */
    /* a tube whose path is given in heart coordinates */
    const htube = (part, pts, r, col, per, nr, o) => tube(part, [0, 0, 0], pts.map(h2w), r, col, per, nr, o);
    const taper = (a, b) => t => lerp(a, b, smooth(0, 1, t)), flare = (k, w = .2) => t => 1 + (k - 1) * (1 - smooth(0, w, t));
    /* auricles: short curved, tapering pouches */
    htube("ra", [[-.6, .52, .3], [-.5, .5, .5], [-.36, .42, .64], [-.18, .28, .68]], .17, "o2", 4, 12, { rf: t => Math.sqrt(1-t*t)*(1+.14*Math.sin(3*Math.PI*t)), caps:false, tone: "atrium" });
    htube("la", [[.56, .5, -.24], [.78, .46, 0], [.8, .4, .24], [.59, .28, .46]], .15, "o2", 4, 12, { rf: t => Math.sqrt(1-t*t)*(1+.14*Math.sin(3*Math.PI*t)), caps:false, tone: "atrium" });
    /* pulmonary veins: two from each lung, running out sideways from the back of the left atrium
       (in front of the descending aorta on the left, behind the right atrium on the right) */
    for (const [y, dy] of [[.52, .04], [.24, -.04]]){
      tube("pulmonaryVeins", h2w([-.24, y, -.66]), [[0, 0, 0], [-.36, dy, -.02], [-.68, 2 * dy, -.02]], .1, "o2", 3, 12, { rf: flare(1.35) });
      tube("pulmonaryVeins", h2w([.46, y, -.62]), [[0, 0, 0], [.36, dy, .06], [.68, 2 * dy, .12]], .1, "o2", 3, 12, { rf: flare(1.35) });
    }
    /* great vessels */
    const aoStart = v3.add(h2w(AO_ROOT), [0, -.05, 0]), ptStart = v3.add(h2w(PT_ROOT), [0, -.05, 0]), raW = h2w(RA_C);
    /* the aorta: a root bulging with the sinuses of Valsalva, the ascending aorta, the arch passing over the right
       pulmonary artery, and the descending aorta running down behind the left atrium */
    const ao = tube("aorta", aoStart, [
      [0,0,0], [-.055,.36,.025], [-.1,.82,.01], [-.06,1.28,-.1],
      [.11,1.62,-.39], [.38,1.71,-.76], [.57,1.48,-1.09],
      [.64,1,-1.26], [.65,.32,-1.33], [.59,-.34,-1.4], [.5,-.87,-1.52]
    ], .29, "o2", 4, 18, {
      rf: t => 1 + .16*gauss(t,.04,.034) - .17*smooth(.17,.85,t)
    });
    // Sample the arch continuously so branch origins stay put at both resolutions.
    const branches = [
      [.356, [-.055,.31,.05], [-.22,.65,.29], .119],
      [.434, [.005,.34,.03], [.035,.71,.24], .083],
      [.515, [.09,.3,-.03], [.25,.58,-.07], .098]
    ];
    for (const [t, bend, tip, radius] of branches) {
      const u=t*(ao.pts.length-1), i=Math.floor(u);
      const origin=ao.pts[i].map((x,k)=>lerp(x,ao.pts[i+1][k],u-i));
      tube("aorta",origin,[[0,0,0],bend,tip],radius,"o2",3,12,
        {rf:t=>1.36-.42*smooth(.18,.75,t)});
    }

    // Bury the taper in the fork. Only the two distal ends expose a lumen.
    const fork=[.28,.94,-.59];
    tube("pulmonaryTrunk",ptStart,[
      [0,0,0],[.045,.33,-.02],[.13,.64,-.15],[.23,.86,-.37],fork
    ],.266,"co2",5,18,{caps:false,rf:t=>1+.1*gauss(t,.06,.055)-.32*smooth(.59,1,t)});
    tube("pulmonaryTrunk",v3.add(ptStart,fork),[
      [-1.17,-.16,-.6],[-.81,-.085,-.55],[-.4,-.01,-.4],
      [-.17,.01,-.16],[0,0,0],[.23,.025,-.08],[.51,.055,-.23],[.70,.115,-.25]
    ],.167,"co2",3,15,{rf:t=>.94+.39*gauss(t,.56,.14)});

    tube("svc",v3.add(raW,[.02,.18,-.06]),[
      [0,0,0],[-.055,.49,-.05],[-.1,1,-.04],[-.14,1.45,.11]
    ],.21,"co2",3,14,{rf:t=>1.26-.36*smooth(0,.78,t)});
    tube("ivc",v3.add(raW,[0,-.16,-.14]),[
      [0,0,0],[.015,-.55,-.14],[.1,-.99,-.29]
    ],.23,"co2",3,14,{rf:t=>1.22-.3*smooth(0,.84,t)});

    /* ---------- per-frame geometry ---------- */
    function buildVent(){
      const P = vent.hp;
      for (let k = 0; k < vent.n; k++) {
        const q = wall[k], sq = squeeze(vU[k], vSeg[k]);
        const angle = twist(q), c = Math.cos(angle), s = Math.sin(angle);
        P[k*3] = (q.x*c+q.z*s) * sq + q.dx;
        P[k*3+1] = q.y * (vU[k] > 0 ? LNG : 1);
        P[k*3+2] = (q.z*c-q.x*s) * sq + q.dz;
      }
    }
    function buildSpheres(){
      for (const m of meshes) if (m.kind === "sphere"){
        const s = m.auricle ? atr * 1.04 : atr;
        m.dirs.forEach((d, k) => { m.hp[k * 3] = m.c[0] + d[0] * s; m.hp[k * 3 + 1] = m.c[1] + d[1] * s; m.hp[k * 3 + 2] = m.c[2] + d[2] * s; });
      }
    }
    function buildTubes(){
      for (const m of meshes) if (m.kind === "tube"){
        const r = m.r * (m.part === "aorta" ? aoPulse : m.tone ? atr : 1);
        if (m.radius === r) continue;
        m.radius = r;
        m.rings.forEach((q, k) => { const rr = r * q.s; m.hp[k * 3] = q.c[0] + q.e[0] * rr; m.hp[k * 3 + 1] = q.c[1] + q.e[1] * rr; m.hp[k * 3 + 2] = q.c[2] + q.e[2] * rr; });
      }
    }
    /* world centre and size, from the resting pose */
    buildVent(); buildSpheres(); buildTubes();
    const CEN = (() => {
      let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
      for (const m of meshes) for (let k = 0; k < m.n; k++){ const p = [m.hp[k * 3], m.hp[k * 3 + 1], m.hp[k * 3 + 2]], w = m.kind === "tube" ? p : h2w(p); for (let i = 0; i < 3; i++){ lo[i] = Math.min(lo[i], w[i]); hi[i] = Math.max(hi[i], w[i]); } }
      const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2 - .05, (lo[2] + hi[2]) / 2];
      let r = 0; for (const m of meshes) for (let k = 0; k < m.n; k++){ const p = [m.hp[k * 3], m.hp[k * 3 + 1], m.hp[k * 3 + 2]], w = m.kind === "tube" ? p : h2w(p); r = Math.max(r, Math.hypot(w[0] - c[0], w[1] - c[1], w[2] - c[2])); }
      return { c, r };
    })();
    for (const m of meshes){
      m.faces.forEach((f, i) => {
        const n = newell(m.hp, f), c = centroid(m.hp, f);
        let ref;
        if (m.kind === "vent"){ const u = vU[f[0]]; ref = [.2 * Math.pow(Math.max(0, u), 1.5) * .87, c[1], .2 * Math.pow(Math.max(0, u), 1.5) * .5]; }
        else if (m.kind === "sphere") ref = m.c;
        else ref = m.caps && i === m.faces.length - 2 ? m.pts[1] : m.caps && i === m.faces.length - 1 ? m.pts[m.pts.length - 2] : m.rings[f[0]].c;
        m.sign[i] = v3.dot(n, v3.sub(c, ref)) >= 0 ? 1 : -1;
      });
      /* contact shadow: atria and great vessels darken just above the atrioventricular groove */
      if (m.kind !== "vent"){
        m.ao = new Float32Array(m.faces.length);
        m.faces.forEach((f, i) => { const c = centroid(m.hp, f), yh = m.kind === "tube" ? w2h(c)[1] : c[1]; m.ao[i] = m.kind === "tube" ? .86 + .14*smooth(-.4,.65,yh) : .74 + .26*smooth(-.05,.32,yh); });
      }
    }
    return { CEN, buildVent, buildSpheres, buildTubes, low,
      count: meshes.reduce((n,m) => n + m.faces.length, 0) };
  }
  let slow = false, warmup = 12, samples = 0, cost = 0;
  let shape = geometry(cv.w < 480);
  /* ---------- vessels ---------- */
  function buildVessels(d){
    dom = d;
    const per = 4;
    vessels = vesselDefs(d).map(v => {
      const S = [];
      for (let i = 0; i < v.pts.length - 1; i++){
        const a = v.pts[i], b = v.pts[i + 1];
        if (Array.isArray(a) && Array.isArray(b)){
          const p0 = v.pts[Math.max(0, i - 1)], p3 = v.pts[Math.min(v.pts.length - 1, i + 2)];
          const q0 = Array.isArray(p0) ? p0 : a, q3 = Array.isArray(p3) ? p3 : b;
          for (let k = 0; k < per; k++){ const q = catmull(q0, a, b, q3, k / per); S.push({ u: q[0], th: q[1], t3: 0 }); }
        } else {
          const sp = Array.isArray(a) ? a : b, fix = Array.isArray(a) ? b.p : a.p;
          for (let k = 0; k < per; k++){ const t = k / per, t3 = Array.isArray(a) ? smooth(0, 1, t) : 1 - smooth(0, 1, t); S.push({ u: sp[0], th: sp[1], t3, P3: fix }); }
        }
      }
      const e = v.pts[v.pts.length - 1];
      S.push(Array.isArray(e) ? { u: e[0], th: e[1], t3: 0 } : { u: v.pts[v.pts.length - 2][0], th: v.pts[v.pts.length - 2][1], t3: 1, P3: e.p });
      S.forEach(s => { s.seg = segmentAt(s.u, s.th);
        const u = Math.min(.97,s.u);
        s.base = rest(u,s.th);
        s.up = rest(u+.012,s.th);
        s.side = rest(u,s.th+1.5);
        s.n = [0,0,0]; });
      const n = S.length, out = { ...v, S, n, hp: new Float32Array(n * 3), cp: new Float32Array(n * 3), sp: new Float32Array(n * 2), face: new Float32Array(n), len: 1 };
      return out;
    });
    // Every branch starts at a sampled knot of an earlier parent. Copy
    // the deformed centre there so different radii never pull a fork apart.
    const parents = new Map();
    vessels.forEach(v => {
      if(v.kind==="a"){
        const start=v.pts[0];
        if(Array.isArray(start)){
          const joint=parents.get(start.join());
          if(!joint) throw Error("Detached "+v.seg);
          v.joint=joint;
        }
        for(let i=1;i<v.pts.length;i++) if(Array.isArray(v.pts[i]))
          parents.set(v.pts[i].join(),{parent:v, index:per*i});
      }
      placeVessel(v);
      let L = 0; for (let i = 1; i < v.n; i++) L += Math.hypot(v.hp[i * 3] - v.hp[i * 3 - 3], v.hp[i * 3 + 1] - v.hp[i * 3 - 2], v.hp[i * 3 + 2] - v.hp[i * 3 - 1]);
      v.len = Math.max(.1, L);
      const np = Math.max(3, Math.round(L * (v.kind === "a" ? 11 : 7)));
      v.par = Float32Array.from({ length: np }, (_, i) => (i + mulb(i * 17 + v.n) * .6) / np);
    });
  }
  function placeVessel(v) {
    for (let i=0; i<v.n; i++) {
      const s=v.S[i], q=s.base, sq=squeeze(s.u,s.seg);
      const x=q.x*sq+q.dx, y=q.y*(s.u>0 ? LNG : 1), z=q.z*sq+q.dz;
      // Surface tangents at adjacent samples give the moving wall normal.
      const ax=(s.side.x-q.x)*sq, az=(s.side.z-q.z)*sq;
      const bx=s.up.x*sq+s.up.dx-x, by=s.up.y*(s.u+.012>0 ? LNG : 1)-y;
      const bz=s.up.z*sq+s.up.dz-z;
      const nx=-az*by, ny=az*bx-ax*bz, nz=ax*by;
      const scale=(nx*q.x+nz*q.z<0 ? -1 : 1)/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);
      const n=s.n, h=v.w*.75;
      const angle=twist(q), c=Math.cos(angle), sn=Math.sin(angle);
      n[0]=(nx*c+nz*sn)*scale; n[1]=ny*scale; n[2]=(nz*c-nx*sn)*scale;
      const p=v.hp, j=i*3;
      p[j]=q.dx+(q.x*c+q.z*sn)*sq+n[0]*h;
      p[j+1]=y+n[1]*h;
      p[j+2]=q.dz+(q.z*c-q.x*sn)*sq+n[2]*h;
      if (s.t3>0) for(let k=0;k<3;k++) p[j+k]=lerp(p[j+k],s.P3[k],s.t3);
    }
    if(v.joint){
      const {parent,index}=v.joint;
      for(let j=0;j<3;j++) v.hp[j]=parent.hp[index*3+j];
    }
  }
  function turnTo(t){
    let y = t.yaw; while (y - cam.yaw > 180) y -= 360; while (y - cam.yaw < -180) y += 360;
    cam.ty = y; cam.tp = t.pitch; cam.spin = false; syncSpin();
  }
  let tapped = null;   /* a part tapped on the model is in view already: only the lists turn to one */
  function focusPart(part){
    if (part === tapped) return;
    const vs = vessels.filter(v => partOf(v) === part); if (!vs.length) return;
    let n = [0, 0, 0]; vs.forEach(v => v.S.forEach(s => { if (s.n && !s.t3) n = v3.add(n, s.n); }));
    if (Math.hypot(...n) < 1e-6) return;
    const t = faceDir(v3.norm(n)); t.pitch = clamp(t.pitch, -55, 55); turnTo(t);
  }
  const VIEWS = [["front", "Front", () => ({ yaw: -14, pitch: 6 })], ["left", "Left", () => faceDir([1, -.1, -.15])], ["right", "Right", () => faceDir([-1, .05, .25])], ["back", "Back", () => faceDir([.15, .1, -1])],
    ["above", "Above", () => ({ yaw: -14, pitch: 65 })], ["below", "Below", () => { const t = faceDir(v3.norm([-.1, -.2, -1])); return { yaw: t.yaw, pitch: -48 }; }]];

  /* ---------- state from the simulation ---------- */
  function partOf(v){ return v.part === "pl" ? owner("pl", dom) : v.part; }
  function ownerOf(v){ return v.kind === "v" ? "vein" : v.part === "pl" ? owner("pl", dom) : v.part === "pda" ? owner("pda", dom) : owner(v.seg, dom); }
  let up = new Set(), aff = new Set(), terr = new Set(), tr = false;
  function syncOccl(){
    const S = Heart.S; aff = Heart.affected(); up = new Set(); tr = Heart.transmural();
    terr = S.occl && S.sten > 0 ? new Set(downstream(S.occl, S.dom)) : new Set();
    if (tr) for (const s of ["lm", "ladProx", "ladMid", "lcx", "rcaProx", "rcaDist"]) if (s !== S.occl && downstream(s, S.dom).includes(S.occl)) up.add(s);
    if (S.dom !== dom) buildVessels(S.dom);
  }
  function flowOf(v){
    const S = Heart.S;
    if (v.kind === "v") return .3 + .9 * S.el;
    const own = ownerOf(v), right = own === "rca";
    let f = right ? Math.max(0, S.Pa - .22 * S.el * S.Plv) / 95 : Math.max(0, S.Pa - .9 * S.el * S.Plv) / 95;
    if (tr && aff.has(v.seg)) return 0;
    if (up.has(v.seg)) f *= .55;
    else if (terr.has(v.seg)) f *= Math.min(1, Heart.supply().ratio);   /* past a narrowing: no more than gets through */
    return f;
  }
  function step(dt, real){
    const S = Heart.S, b = Heart.beat;
    aff = Heart.affected(); tr = Heart.transmural();
    /* an infarct darkens the wall and makes it bulge; a starved inner layer only darkens it and weakens the squeeze */
    const segsNow = Heart.affectedSegs(), k = 1 - Math.exp(-real / .45), depth = tr ? 1 : .6 * Heart.effects().level;
    for (let n = 1; n <= 17; n++) segVal[n] += ((segsNow.has(n) ? depth : 0) - segVal[n]) * k;
    rvVal += ((tr && aff.has("rcaProx") ? 1 : 0) - rvVal) * k;
    /* kl: how far through its own beat this heart is. sq: its size on a healthy resting heart's scale (0 filled,
       1 squeezed), so a failing heart is seen large and squeezing poorly, and a sprinting one emptying further */
    const kl = clamp((b.edv - S.Vlv) / Math.max(20, b.edv - b.esv));
    const sq = clamp((EDV0 - S.Vlv) / (EDV0 - ESV0), -.7, 1.4);
    K = .12 * sq; KR = .1 * kl; LNG = 1 - .11 * sq;
    // Distinguish the late pressure wave from passive filling during ejection.
    const kick = S.rhythm === "afib" ? 0 : (1-smooth(.2,.6,kl))*clamp((S.Pla-6)/6);
    atr = 1 + .045*kl - .105*kick;
    aoPulse = 1 + .05 * clamp((S.Pa - 80) / 40, -.5, 1.2);
    sinceDraw += real; elapsed += dt; lastDt = dt;
    vessels.forEach(v => {
      v.flow = flowOf(v);
      if (!dt || !v.flow) return;
      const sp = v.flow * (v.kind === "a" ? .95 : .45) * dt / v.len;
      for (let i = 0; i < v.par.length; i++){ v.par[i] += sp; if (v.par[i] >= 1) v.par[i] %= 1; }
    });
    if (cam.spin) cam.ty += real * 9;
    const e = 1 - Math.exp(-real / .35);
    cam.yaw += (cam.ty - cam.yaw) * e; cam.pitch += (cam.tp - cam.pitch) * e;
  }

  /* ---------- drawing ---------- */
  const CHUNK = 5;
  function material(m, i, col) {
    let base;
    if (m.kind === "vent"){
      const at = m.attr[i], v = segIsch(at.seg);
      base = col.myo;
      if (v > .01) base = cmix(base, col.isch, v * (.78 + .06 * at.noise));
      if (at.fat > .05) base = cmix(base, col.fat, at.fat * .54);
    } else if (m.kind === "sphere" || m.tone) base = m.tone ? cmix(col.atrium, col.myo, .3) : col.atrium;
    else base = cmix(m.col === "o2" ? col.o2 : col.co2, col.peri, .29);
    return base;
  }
  // Schematic short axis. Conserve wall volume as the long axis shortens.
  function drawSection(ctx, w, h, col) {
    const radius = Math.min(42,w*.087), x=w-radius-14, y=h-radius-29;
    const cavity = .72*Math.sqrt(clamp(Heart.S.Vlv/EDV0,.1,1.4)/LNG);
    const outer = Math.sqrt(cavity*cavity+(1-.72*.72)/LNG);
    ctx.save();
    ctx.translate(x,y);
    ctx.fillStyle=col.surface;
    ctx.beginPath(); ctx.arc(0,0,radius+4,0,2*Math.PI); ctx.fill();
    const tissue=ctx.createRadialGradient(0,0,radius*cavity,0,0,radius*outer);
    tissue.addColorStop(0,rgbs(col.myo2,.84));
    tissue.addColorStop(.42,rgbs(col.myo,1.08));
    tissue.addColorStop(1,rgbs(col.myo,.92));
    // Mid-ventricular LV segments, anterior first, then septal.
    for(let i=0;i<6;i++) {
      const loss=segVal[7+i], a=-Math.PI/3-i*Math.PI/3;
      const inner=cavity+loss*K*1.25;
      ctx.fillStyle=loss>.01 ? rgbs(cmix(col.myo,col.isch,loss*.8)) : tissue;
      ctx.beginPath();
      ctx.arc(0,0,radius*(outer+loss*K),a,a-Math.PI/3-.01,true);
      ctx.arc(0,0,radius*inner,a-Math.PI/3-.01,a);
      ctx.closePath(); ctx.fill();
    }
    ctx.font="600 11px system-ui"; ctx.textAlign="center"; ctx.fillStyle=col.ink;
    ctx.fillText("LV wall",0,radius+16);
    ctx.restore();
  }
  // Shade the moving mesh into one reusable depth buffer. Canvas strokes for
  // every facet cost more than the rest of the scene on software renderers.
  const tile = document.createElement("canvas"), surface = tile.getContext("2d");
  let pixels, depth, parts, scale, stride, rows;
  function topFace(x,y,item=false){
    const i = Math.floor(y*scale)*stride + Math.floor(x*scale);
    const m = meshes[parts[i]-1];
    return item && m ? {m,z:depth[i]} : m;
  }
  // Rasterise spans at pixel centres, interpolating both depth and light.
  function triangle(m,a,b,c,base,gain,id) {
    const p=m.sp, z=m.cp, light=m.light;
    if(p[2*a+1]>p[2*b+1]) {const t=a;a=b;b=t;}
    if(p[2*b+1]>p[2*c+1]) {const t=b;b=c;c=t;}
    if(p[2*a+1]>p[2*b+1]) {const t=a;a=b;b=t;}
    const x=p[2*a]*scale-.5, y=p[2*a+1]*scale-.5;
    const u=p[2*b]*scale-.5-x, v=p[2*b+1]*scale-.5-y;
    const w=p[2*c]*scale-.5-x, h=p[2*c+1]*scale-.5-y;
    const det=u*h-v*w;
    if (Math.abs(det)<.001) return;
    const l=light[a], dl=light[b]-l, el=light[c]-l;
    const d=z[3*a+2], dd=z[3*b+2]-d, ed=z[3*c+2]-d;
    const lx=(dl*h-el*v)/det, ly=(el*u-dl*w)/det;
    const zx=(dd*h-ed*v)/det, zy=(ed*u-dd*w)/det;
    const r=base[0]*gain, g=base[1]*gain, blue=base[2]*gain;
    const rgba=pixels.data, last=Math.min(rows, Math.ceil(y+h));
    for(let j=Math.max(0,Math.ceil(y));j<last;j++){
      const dy=j-y, left=x+w*dy/h, right=x+(dy<v ? u*dy/v : u+(w-u)*(dy-v)/(h-v));
      const x0=Math.max(0,Math.ceil(Math.min(left,right))), x1=Math.min(stride,Math.ceil(Math.max(left,right)));
      let val=l+ly*dy+lx*(x0-x), dist=d+zy*dy+zx*(x0-x);
      for(let i=j*stride+x0,end=j*stride+x1;i<end;i++,val+=lx,dist+=zx){
        if (dist<=depth[i]) continue;
        depth[i]=dist; parts[i]=id;
        rgba[4*i]=r*val; rgba[4*i+1]=g*val; rgba[4*i+2]=blue*val; rgba[4*i+3]=255;
      }
    }
  }
  function drawWall(ctx,w,h,col,selected){
    scale=window.__exportDpr || Math.min(1,(shape.low?300:450)/h);
    stride=Math.ceil(w*scale); rows=Math.ceil(h*scale);
    if(tile.width!==stride || tile.height!==rows || !pixels){
      tile.width=stride; tile.height=rows;
      pixels=surface.createImageData(stride,rows);
      depth=new Float32Array(stride*rows);
      parts=new Uint8Array(stride*rows);
    }
    pixels.data.fill(0); depth.fill(-100); parts.fill(0);
    for(let k=0;k<meshes.length;k++){
      const m=meshes[k], P=m.cp, n=m.normals;
      n.fill(0);
      const end=m.faces.length-(m.caps?2:0);
      // Cross the diagonals of each quad, then average the adjacent normals.
      for(let i=0;i<end;i++){
        const f=m.faces[i], a=3*f[0], b=3*f[1], c=3*f[2], d=3*f[3];
        const x=P[c]-P[a], y=P[c+1]-P[a+1], z=P[c+2]-P[a+2];
        const u=P[d]-P[b], v=P[d+1]-P[b+1], w=P[d+2]-P[b+2];
        const nx=y*w-z*v, ny=z*u-x*w, nz=x*v-y*u;
        const s=m.sign[i]/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);
        m.drawItems[i].visible=s*(nz*(DC-P[a+2])-nx*P[a]-ny*P[a+1])>0;
        for(let j=0;j<4;j++){
          const p=3*f[j]; n[p]+=nx*s; n[p+1]+=ny*s; n[p+2]+=nz*s;
        }
      }
      for(let j=0;j<m.n;j++){
        const x=n[j*3], y=n[j*3+1], z=n[j*3+2], s=1/(Math.sqrt(x*x+y*y+z*z)||1);
        const lam=(-.424*x+.566*y+.707*z)*s, front=Math.max(0,z*s);
        const half=Math.max(0,.54*lam+.46*front);
        m.light[j]=.63+.44*lam+.13*front+.19*(1-front)**2+.17*Math.pow(half,18);
      }
      const boost=selected===m.part || hover===m.part ? 1.12 : 1;
      for(let i=0;i<end;i++){
        if(!m.drawItems[i].visible) continue;
        const f=m.faces[i], base=material(m,i,col), gain=boost*m.ao[i];
        triangle(m,f[0],f[1],f[2],base,gain,k+1);
        triangle(m,f[0],f[2],f[3],base,gain,k+1);
      }
      // A recessed lumen with a brighter lip at each cut end.
      for(let i=end;i<m.faces.length;i++){
        const f=m.faces[i], base=material(m,i,col);
        let x=0,y=0,z=0;
        for(const v of f){ x+=m.sp[2*v]; y+=m.sp[2*v+1]; z+=P[v*3+2]; m.light[v]=1; }
        x/=f.length; y/=f.length; z/=f.length;
        for(let j=2;j<f.length;j++) triangle(m,f[0],f[j-1],f[j],base,1.08,k+1);
        for(const v of f){
          m.sp[2*v]=lerp(x,m.sp[2*v],.78); m.sp[2*v+1]=lerp(y,m.sp[2*v+1],.78);
          P[v*3+2]=lerp(z,P[v*3+2],.78)+.005;
        }
        for(let j=2;j<f.length;j++) triangle(m,f[0],f[j-1],f[j],base,.38,k+1);
      }
    }
    surface.putImageData(pixels,0,0);
    ctx.drawImage(tile,0,0,stride/scale,rows/scale);
  }

  // Keep the 3D viewport intact. The translucent strip shares its canvas
  // (and exported pixels), so there is no second pointer target or clock.
  function drawOverlay(ctx,w,h,col){
    const small=w<480, leadH=(stripHeight-28)/3, cw=w/4;
    const now=Heart.S.t, grid=leadGrid(), ink=O.color("--trace");
    ctx.save();
    ctx.translate(0,h);
    ctx.globalAlpha=.78;
    ctx.fillStyle=O.color("--paper"); ctx.fillRect(0,0,w,stripHeight);
    ctx.globalAlpha=1;
    ctx.font="600 12px system-ui"; ctx.textAlign="left"; ctx.fillStyle=col.ink;
    ctx.fillText("12-lead ECG",8,18);
    ctx.textAlign="right"; ctx.fillStyle=col.muted;
    ctx.font="500 11px system-ui";
    ctx.fillText("Last 1.5 s   ·   Now →",w-8,18);
    ctx.translate(0,28);
    ctx.strokeStyle=O.color("--paper-bold"); ctx.lineWidth=.8;
    ctx.beginPath();
    for(let i=0;i<4;i++){ctx.moveTo(i*cw,0);ctx.lineTo(i*cw,leadH*3);}
    for(let i=0;i<3;i++){ctx.moveTo(0,i*leadH);ctx.lineTo(w,i*leadH);}
    ctx.stroke();
    ctx.textAlign="left"; ctx.font=small ? "600 10px system-ui" : "600 11px system-ui";
    for(let row=0;row<3;row++) for(let c=0;c<4;c++){
      const name=grid[row][c], st=Heart.stFor(name), x=c*cw, y=row*leadH;
      const base=y+leadH*.65;
      ctx.fillStyle=col.ink;
      ctx.fillText(name + (st>=.06 ? " ▲ ST" : st<=-.06 ? " ▼ ST" : ""),x+5,y+11);
      ctx.strokeStyle=O.color("--paper-line"); ctx.lineWidth=.75;
      ctx.beginPath();ctx.moveTo(x,base);ctx.lineTo(x+cw,base);ctx.stroke();
      trace(ctx,x+3,cw-6,now-1.5,now,t=>base-Heart.ecg(name,t,st)*leadH/3.5,ink,small?1.15:1.4,1);
    }
    ctx.restore();
  }
  const items=[], ghosts=[];
  let sinceDraw=0;
  function draw(){
    const { ctx, w, h } = cv;
    // The muscles page also draws at 30 Hz. Step the beat at every tick.
    if (!window.__exportDpr && lastDt>0 && sinceDraw<1/30-1e-6) return;
    sinceDraw=lastDt>0 ? clamp(sinceDraw-1/30,0,1/30) : 0;
    ctx.clearRect(0, 0, w, h+(overlay?stripHeight:0));
    const low = !window.__exportDpr && (slow || w < 480);
    if (low !== shape.low) {
      meshes.length = 0;
      shape = geometry(low);
    }
    const start = performance.now();
    F = begin(w, h, shape.CEN);
    shape.buildVent(); shape.buildSpheres(); shape.buildTubes();
    for (const m of meshes) xform(m.hp, m.cp, m.sp, m.n, m.kind !== "tube");
    vessels.forEach(v => { placeVessel(v); xform(v.hp, v.cp, v.sp, v.n, true); for (let i = 0; i < v.n; i++){ const s = v.S[i]; if (s.t3 > .5){ v.face[i] = 1; continue; } const n = rotN(s.n, true), p = [v.cp[i * 3], v.cp[i * 3 + 1], v.cp[i * 3 + 2]]; v.face[i] = n[0] * -p[0] + n[1] * -p[1] + n[2] * (DC - p[2]) > 0 ? 1 : 0; } });
    const col = {
      myo: rgb(O.color("--myo")), myo2: rgb(O.color("--myo-2")), fat: rgb(O.color("--fat")), isch: rgb(O.color("--ischemia")),
      o2: rgb(O.color("--blood-o2")), co2: rgb(O.color("--blood-co2")), peri: rgb(O.color("--peri")), sel: rgb(O.color("--sel")),
      vein: rgb(O.color("--vein-c")), vein2: rgb(O.color("--vein-2")), surf: rgb(O.color("--surface")), grey: rgb(O.color("--line-strong")), ink: O.color("--ink"), muted: O.color("--muted"), surface: O.color("--surface")
    };
    col.atrium = cmix(col.myo, col.myo2, .55); const selPart = (O.state().sel || {}).coronary;
    drawWall(ctx,w,h,col,selPart);
    items.length=0;
    for (const v of vessels) for(let i=0;i<v.n;i++){
      const j=Math.floor(v.sp[2*i+1]*scale)*stride+Math.floor(v.sp[2*i]*scale);
      if(depth[j]>v.cp[3*i+2]+.12) v.face[i]=0;
    }
    /* vessel chunks */
    ghosts.length=0;
    for (const v of vessels){
      if (v.kind === "v" && !cam.veins) continue;
      let i = 0;
      while (i < v.n - 1){
        const vis = v.face[i] && v.face[i + 1];
        let j = i + 1;
        while (j < v.n - 1 && j - i < CHUNK && (v.face[j + 1] ? 1 : 0) === (vis ? 1 : 0) && (v.face[j] ? 1 : 0) === (vis ? 1 : 0)) j++;
        if (vis){ let z = -1e9; for (let k = i; k <= j; k++) z = Math.max(z, v.cp[k * 3 + 2]); items.push({ z: z + .14, t: 1, v, i0: i, i1: j }); }
        else if (cam.ghost) ghosts.push({ v, i0: i, i1: j });
        i = j;
      }
    }
    pickSegs.length=0;
    items.sort((a,b)=>a.z-b.z);
    for(const it of items) drawChunk(ctx,it,col,selPart);
    if (cam.ghost) for (const g of ghosts) drawGhost(ctx, g, col);
    drawClot(ctx, col);
    if (cam.labels) drawLabels(ctx, col);
    if (!detail.hidden && detail.open) drawLumen(col,elapsed);
    elapsed=0;
    drawSection(ctx,w,h,col);
    if(overlay) drawOverlay(ctx,w,h,col);
    // Ignore isolated stalls and avoid oscillating between tiers.
    if (!low && !window.__exportDpr) {
      if (warmup > 0) { warmup--; return; }
      cost += Math.min(20, performance.now()-start);
      if (++samples === 24) {
        slow = cost / samples > 12;
        cost = samples = 0;
      }
    }
  }
  function vesselRGB(v, col){
    if (v.kind === "v") return v.part === "acv" ? col.vein2 : col.vein;
    const own = ownerOf(v), c = rgb(O.color(ART_VAR[own]));
    if (tr && aff.has(v.seg)) return cmix(c, col.grey, .72);
    return cmix(c, col.isch, .36*(1-clamp(v.flow ?? 1)));
  }
  function pxW(v, i){
    const taper=v.kind==="a" ? 1-.22*i/(v.n-1) : 1;
    return Math.max(1.4, v.w * taper * 1.15 * F * DC / (DC - v.cp[i * 3 + 2])); }
  function path(ctx, v, i0, i1){
    const p=v.sp;
    ctx.beginPath();
    ctx.moveTo(p[i0*2],p[i0*2+1]);
    for (let k=i0+1;k<i1;k++) {
      const i=k*2;
      ctx.quadraticCurveTo(p[i],p[i+1],(p[i]+p[i+2])*.5,(p[i+1]+p[i+3])*.5);
    }
    ctx.lineTo(p[i1*2],p[i1*2+1]);
  }
  function drawChunk(ctx, it, col, selPart){
    const { v, i0, i1 } = it, c = vesselRGB(v, col), wpx = pxW(v, Math.round((i0 + i1) / 2)), part = partOf(v);
    ctx.lineCap = "round";
    path(ctx, v, i0, i1);
    if (part === selPart || part === hover){ ctx.strokeStyle = rgbs(col.sel, 1, part === selPart ? .95 : .55); ctx.lineWidth = wpx + 7; ctx.stroke(); }
    /* A narrow contact shadow separates vessels from the wall. */
    ctx.strokeStyle = v.kind === "v" ? rgbs(c, .6) : rgbs(col.isch, .78, .48); ctx.lineWidth = wpx + 1.8; ctx.stroke();
    ctx.strokeStyle = rgbs(c, 1); ctx.lineWidth = wpx; ctx.stroke();
    /* a stripe down the middle tells the arteries apart without colour: LAD solid, circumflex dashed,
       RCA double; veins have none */
    if (v.kind === "a"){
      const st = rgbs(cmix(c, [255, 255, 255], .55), 1, .64), fam = ownerOf(v), sw = Math.max(.8, wpx * .26);
      ctx.save(); ctx.strokeStyle = st;
      if (fam === "rca" && wpx > 4){ ctx.lineWidth = wpx * .62; ctx.stroke(); ctx.strokeStyle = rgbs(c, 1); ctx.lineWidth = wpx * .3; ctx.stroke(); }
      else { if (fam === "lcx") ctx.setLineDash([Math.max(3, wpx * .9), Math.max(2, wpx * .6)]); ctx.lineWidth = sw; ctx.stroke(); }
      ctx.restore();
    }
    for (let k = i0; k < i1; k++) pickSegs.push({ x0: v.sp[k * 2], y0: v.sp[k * 2 + 1], x1: v.sp[k * 2 + 2], y1: v.sp[k * 2 + 3], w: wpx, part, z: it.z });
    /* blood in the vessel */
    const stalled = v.kind === "a" && tr && aff.has(v.seg);
    ctx.fillStyle = v.kind === "v" ? rgbs(cmix(col.vein, [255, 255, 255], .55), 1, .9) : stalled ? rgbs(col.isch, 1.4, .9) : "rgba(255,255,255,.92)";
    const rr = Math.max(.9, wpx * .18);
    for (const s of v.par){
      const x = s * (v.n - 1); if (x < i0 || x >= i1) continue;
      const k = Math.floor(x), t = x - k;
      ctx.beginPath(); ctx.arc(lerp(v.sp[k * 2], v.sp[k * 2 + 2], t), lerp(v.sp[k * 2 + 1], v.sp[k * 2 + 3], t), rr, 0, 7); ctx.fill();
    }
  }
  function drawGhost(ctx, g, col){
    const { v, i0, i1 } = g, c = vesselRGB(v, col);
    ctx.save(); ctx.setLineDash([4, 4]); ctx.lineCap = "butt";
    path(ctx, v, i0, i1); ctx.strokeStyle = rgbs(c, 1, .38); ctx.lineWidth = Math.max(1, pxW(v, i0) * .45); ctx.stroke(); ctx.restore();
  }
  /* the clot sits at the start of the blocked segment */
  function clotSpot(){
    const S = Heart.S; if (!S.occl || !S.sten) return null;
    const v = vessels.find(x => x.seg === S.occl && !x.name && x.kind === "a"); if (!v) return null;
    const i = Math.min(v.n - 1, 2);
    return { v, i, x: v.sp[i * 2], y: v.sp[i * 2 + 1], face: v.face[i] };
  }
  function drawClot(ctx, col){
    const c = clotSpot(); if (!c) return;
    const r = pxW(c.v, c.i) * .85 + 2, pulse = aoPulse;
    ctx.save(); ctx.globalAlpha = c.face ? 1 : .55;
    ctx.beginPath(); ctx.arc(c.x, c.y, r * 2.1 * pulse, 0, 7); ctx.strokeStyle = rgbs(col.sel, 1, .9); ctx.lineWidth = 2; ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]);
    /* a clot is dark red; a plaque that only narrows the artery is fatty yellow, smaller the milder it is */
    const blocked = Heart.S.sten >= 100, rr = blocked ? r : r * (.45 + .55 * Heart.S.sten / 100);
    ctx.beginPath(); ctx.arc(c.x, c.y, rr, 0, 7); ctx.fillStyle = blocked ? "#3a0d10" : rgbs(col.fat, .9); ctx.fill(); ctx.strokeStyle = col.surface; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.restore();
  }
  function drawLabels(ctx, col){
    const {w,h}=cv, compact=w<480;
    ctx.save();
    ctx.font=compact ? "600 10px system-ui" : "600 12px system-ui";
    ctx.lineJoin="round";
    const labels=[];
    function add(name,x,y) {
      labels.push({name,x,y,right:x>w/2});
    }
    for (const v of vessels){
      if (!v.label) continue;
      const i = Math.round((v.la || .5) * (v.n - 1)); if (!v.face[i]) continue;
      const top = topFace(v.sp[i * 2], v.sp[i * 2 + 1], true); if (top && top.z > v.cp[i * 3 + 2] + .25) continue;   /* hidden behind a great vessel */
      add(v.label,v.sp[i*2],v.sp[i*2+1]);
    }
    // Anchor each callout to a visible part of the great vessel.
    const GREAT = [["aorta", "Aorta", [.26, .34, .42, .6, .7, .8, .2, .16]], ["pulmonaryTrunk", "Pulmonary trunk", [.7, .5, .85, .3]]];
    for (const [part, name, ts] of GREAT){
      const m = meshes.find(x => x.kind === "tube" && x.part === part && x.r > .2), nr = m.rings.length / m.pts.length;
      for (const t of ts){
        const k = Math.round((m.pts.length - 1) * t) * nr;
        let x = 0, y = 0; for (let j = 0; j < nr; j++){ x += m.sp[(k + j) * 2]; y += m.sp[(k + j) * 2 + 1]; }
        let z = 0; for (let j = 0; j < nr; j++) z += m.cp[(k + j) * 3 + 2];
        x /= nr; y /= nr; z /= nr;
        const on = dx => { const top = topFace(x + dx, y, true); return top && top.m === m && Math.abs(top.z - z) < m.r * 1.6; }, d = 5;
        if (!on(0) || !on(-d) || !on(d)) continue;
        add(compact && part==="pulmonaryTrunk" ? "Pulm. trunk" : name,x,y); break;
      }
    }
    // Keep callouts ordered by their attachment points during rotation.
    labels.sort((a,b)=>a.y-b.y);
    const gap=compact ? 20 : 26;
    for (const right of [false,true]) {
      const side=labels.filter(l=>l.right===right);
      const bottom=h-(right ? 114 : 18);
      let next=16;
      for (let i=0;i<side.length;i++) {
        const {name,x,y}=side[i];
        const row=clamp(y+(y-h*.5)*.24,next,bottom-(side.length-i-1)*gap);
        next=row+gap;
        const edge=right ? w-6 : 6, dir=right ? -1 : 1;
        const end=edge+dir*(ctx.measureText(name).width+6);
        ctx.beginPath(); ctx.moveTo(x,y);
        ctx.lineTo(end+dir*9,row); ctx.lineTo(end,row);
        ctx.strokeStyle=col.surface; ctx.lineWidth=2; ctx.stroke();
        ctx.strokeStyle=col.muted; ctx.lineWidth=.85; ctx.stroke();
        ctx.beginPath(); ctx.arc(x,y,2.4,0,Math.PI*2);
        ctx.fillStyle=col.ink; ctx.fill(); ctx.strokeStyle=col.surface; ctx.lineWidth=1; ctx.stroke();
        ctx.textAlign=right ? "right" : "left";
        ctx.lineWidth=3; ctx.strokeText(name,edge,row+4);
        ctx.fillText(name,edge,row+4);
      }
    }
    ctx.restore();
  }
  /* close-up of the blocked artery: plaque, ruptured cap, clot, red cells piling up. When it is only narrowed:
     a plaque under an intact cap, and red cells speeding up through the gap (the same flow through less area). */
  let lastBlock=null;
  const cells = Array.from({ length: 34 }, (_, i) => ({ x: mulb(i * 7 + 3), y: mulb(i * 13 + 5) - .5, r: .7 + .5 * mulb(i * 29 + 1) }));
  const detail = $("#arteryDetail"), lumen = $("#arteryLumen").getContext("2d");
  function drawLumen(col,dt){
    const S = Heart.S, c = clotSpot(), ctx = lumen;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, 300, 160);
    if (!c) return;
    const blocked = S.sten >= 100, sten = S.sten / 100;
    const bw = 298, bh = 158, x0 = 1, y0 = 1;
    const wall = rgb(O.color(ART_VAR[ownerOf(c.v)]));
    ctx.save();
    ctx.fillStyle = col.surface; ctx.globalAlpha = .94; ctx.beginPath(); ctx.roundRect(x0, y0, bw, bh, 10); ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = O.color("--line-strong"); ctx.lineWidth = 1; ctx.stroke();
    ctx.font = '600 11px "Schibsted Grotesk", system-ui, sans-serif'; ctx.textAlign = "left"; ctx.fillStyle = col.ink;
    ctx.fillText(blocked ? `Inside the ${OCCL_LABEL[S.occl]}` : `The ${OCCL_LABEL[S.occl]}, ${S.sten}% narrowed`, x0 + 10, y0 + 16);
    const lx = x0 + 10, lw = bw - 20, ly = y0 + 30, lh = bh - 52, mid = ly + lh / 2, R = lh / 2;
    ctx.beginPath(); ctx.rect(lx, ly, lw, lh); ctx.clip();
    /* lumen and walls */
    const top = mid - R * .62, bot = mid + R * .62, open = bot - top;
    ctx.fillStyle = rgbs(cmix(col.o2, [255, 255, 255], .7)); ctx.fillRect(lx, top, lw, open);
    ctx.fillStyle = rgbs(wall, .9); ctx.fillRect(lx, ly, lw, R * .38); ctx.fillRect(lx, bot, lw, R * .38);
    const cx = lx + lw * .46, pw = lw * .2;
    /* how far the plaque reaches up into the lumen at x (0 away from it) */
    const plq = x => { const d = (x - cx) / pw; return Math.abs(d) >= 1 ? 0 : Math.sqrt(1 - d * d); };
    const ph = blocked ? R * .5 : open * sten;
    ctx.fillStyle = rgbs(col.fat); ctx.beginPath(); ctx.ellipse(cx, bot, pw, Math.max(1, ph), 0, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 2;
    if (blocked){
      /* its torn fibrous cap and the clot on it */
      ctx.beginPath(); ctx.ellipse(cx, bot, pw, ph, 0, Math.PI, Math.PI * 1.55); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx, bot, pw, ph, 0, Math.PI * 1.7, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#4a0f14"; ctx.beginPath();
      ctx.moveTo(cx - lw * .02, mid + R * .25); ctx.bezierCurveTo(cx + lw * .02, mid - R * .9, cx + lw * .14, mid - R * .75, cx + lw * .2, mid - R * .62);
      ctx.lineTo(cx + lw * .24, mid + R * .62); ctx.lineTo(cx + lw * .02, mid + R * .62); ctx.closePath(); ctx.fill();
      for (let i = 0; i < 9; i++){ ctx.strokeStyle = "rgba(255,230,200,.35)"; ctx.lineWidth = .8; ctx.beginPath(); const a = mulb(i * 3 + 1), b = mulb(i * 5 + 2); ctx.moveTo(cx + lw * (.02 + .2 * a), mid - R * .5 + R * b); ctx.lineTo(cx + lw * (.05 + .18 * b), mid + R * .5 - R * a * .6); ctx.stroke(); }
    } else if (ph > 1){ ctx.beginPath(); ctx.ellipse(cx, bot, pw, ph, 0, Math.PI, 0); ctx.stroke(); }
    const f = Math.max(0, S.Pa - (owner(S.occl, S.dom) === "rca" ? .22 : .9) * S.el * S.Plv) / 95, stop = (cx - lw * .02 - lx) / lw;
    if (!blocked || lastBlock!==S.occl) for(const q of cells){ q.beyond=null; q.hold=0; }
    lastBlock=blocked ? S.occl : null;
    if (blocked){
      /* red cells: they arrive with each beat and pile up against the clot; beyond it the blood stands still */
      cells.forEach((q, i) => {
        if (q.beyond == null){
          q.beyond = i % 6 === 0;
          if(q.beyond) q.x=.7+q.x*.26;
        }
        if (!q.beyond){
          const cap = stop - .015 - .045 * (i % 4) - .06 * Math.abs(q.y);
          q.x = Math.min(cap, q.x + f * .3 * dt);
          if (q.x >= cap - 1e-4){ q.hold = (q.hold || 0) + dt; if (q.hold > 1.5 + 4 * mulb(i * 31 + Math.floor(S.t))){ q.hold = 0; q.x = -.05 - .3 * mulb(i * 11 + Math.floor(S.t * 3)); } }
        }
        const px = lx + q.x * lw, py = mid + q.y * R * .95;
        ctx.fillStyle = q.beyond ? rgbs(cmix(col.co2, col.isch, .35)) : rgbs(col.o2);
        ctx.beginPath(); ctx.ellipse(px, py, 4.2 * q.r, 2.6 * q.r, .3 * q.y, 0, 7); ctx.fill();
      });
    } else {
      /* red cells squeeze through the gap: what is left of the lumen sets their height, and they speed up there */
      const m = Math.min(1, Heart.supply().ratio);
      cells.forEach((q, i) => {
        const x = lx + q.x * lw, gap = Math.max(.08, 1 - sten * plq(x));
        q.x += f * .3 * m * dt / gap; if (q.x > 1.05) q.x -= 1.15;
        const yTop = top + 3, yBot = bot - 3 - open * sten * plq(lx + q.x * lw), py = (yTop + yBot) / 2 + q.y * (yBot - yTop) * .9;
        ctx.fillStyle = rgbs(col.o2); ctx.beginPath(); ctx.ellipse(lx + q.x * lw, py, 4.2 * q.r, 2.6 * q.r * Math.min(1, gap * 1.4), 0, 0, 7); ctx.fill();
      });
    }
    ctx.restore();
    ctx.font = '500 10.5px "Schibsted Grotesk", system-ui, sans-serif'; ctx.fillStyle = col.muted; ctx.textAlign = "left";
    ctx.fillText("Plaque", lx + lw * .12, y0 + bh - 8); ctx.textAlign = "right";
    ctx.fillText(blocked ? "Clot · no flow beyond" : "Blood speeds up in the gap", lx + lw, y0 + bh - 8);
    ctx.textAlign = "left"; ctx.fillText("Flow →", lx, y0 + 30 - 3);
  }

  /* ---------- picking and input ---------- */
  function pick(x, y, touch){
    let best = null, bd = 1e9;
    for (const s of pickSegs){
      const dx = s.x1 - s.x0, dy = s.y1 - s.y0, L2 = dx * dx + dy * dy || 1, t = clamp(((x - s.x0) * dx + (y - s.y0) * dy) / L2), px = s.x0 + t * dx, py = s.y0 + t * dy;
      const d = Math.hypot(x - px, y - py) - s.w / 2, lim = touch ? 14 : 7;
      if (d < lim && d - s.z * 2 < bd){ bd = d - s.z * 2; best = s.part; }
    }
    if (best) return best;
    const m = topFace(x, y);
    return m ? m.part : null;
  }
  const local = e => { const r = node.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  R3D.turnable(node, {
    start(){ cam.spin = false; syncSpin(); O.untip(node); },
    turn(dx, dy){ cam.ty = cam.yaw += dx; cam.tp = cam.pitch = clamp(cam.pitch + dy, -85, 85); },
    tap(e){ const [x, y] = local(e), p = pick(x, y, e.pointerType !== "mouse"); if (p){ tapped = p; O.select("coronary", p); tapped = null; } },
    hover(e){
      const [x, y] = local(e), p = pick(x, y, e.pointerType !== "mouse");
      hover = p; node.style.cursor = p ? "pointer" : "grab";
      if (p && e.pointerType === "mouse") O.tip(node, `<b>${esc(O.CONTENT.parts[p] ? O.CONTENT.parts[p].name : p)}</b>`, e.clientX, e.clientY); else O.untip(node);
    }
  });
  node.addEventListener("pointerleave", () => { hover = null; O.untip(node); });
  node.addEventListener("keydown", e => {
    const k = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -15], ArrowDown: [0, 15] }[e.key];
    if (k){ e.preventDefault(); cam.spin = false; syncSpin(); cam.ty += k[0]; cam.tp = clamp(cam.tp + k[1], -85, 85); }
  });
  /* tools: views, spin, far side, veins */
  let spinBtn = null;
  function syncSpin(){ if (spinBtn) spinBtn.setAttribute("aria-pressed", String(cam.spin)); }
  const viewHost = $("#corViews");
  VIEWS.forEach(([id, label, f]) => { const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = label; b.onclick = () => turnTo(f()); viewHost.appendChild(b); });
  const toggle = (label, key, after) => { const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = label; b.setAttribute("aria-pressed", String(cam[key])); b.onclick = () => { cam[key] = !cam[key]; b.setAttribute("aria-pressed", String(cam[key])); if (after) after(); }; viewHost.appendChild(b); return b; };
  spinBtn = toggle("Spin", "spin");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const respectMotion = () => {
    spinBtn.disabled = motion.matches || O.reducedMotion;
    if (spinBtn.disabled) { cam.spin = false; syncSpin(); }
  };
  motion.addEventListener("change", respectMotion);
  respectMotion();
  toggle("Far side", "ghost"); toggle("Labels", "labels");
  const ecgButton=document.createElement("button"), description=node.getAttribute("aria-label");
  ecgButton.type="button"; ecgButton.className="chip"; ecgButton.textContent="12-lead ECG";
  function showECG(on){
    overlay=on;
    ecgButton.setAttribute("aria-pressed",String(on));
    node.setAttribute("aria-label",description+(on?" The 12 ECG leads end at the current beat.":""));
    node.dataset.exportName="Heart and coronary arteries"+(on?" with 12-lead ECG":"")+", 3D";
    node.__fit();
  }
  ecgButton.onclick=()=>showECG(!overlay);
  viewHost.appendChild(ecgButton);
  showECG(true);
  buildVessels(Heart.S.dom);
  O.figureView({
    id: "heart", name: "Heart and coronary arteries", nodes: { "3d": node },
    get: () => ({ dim: "3d", cut: "", yaw: cam.ty, pitch: cam.tp, spin: cam.spin }),
    set(s){
      if (s.yaw !== undefined){ cam.yaw = cam.ty = s.yaw; cam.pitch = cam.tp = s.pitch; }
      if (s.spin !== undefined){ cam.spin = s.spin; syncSpin(); }
    },
    reset(){ this.set(this.home); showECG(true); },
    faces: [...VIEWS.map(([id, , f]) => { const t = f(); return [id === "above" || id === "below" ? `from ${id}` : `from the ${id}`, t.yaw, t.pitch]; })]
  });
  return { get vessels(){return vessels;}, get low(){return shape.low;}, get faceCount(){return shape.count;}, node, cam, step, draw, syncOccl, focusPart, toggleVeins: on => { cam.veins = on; } };
}
