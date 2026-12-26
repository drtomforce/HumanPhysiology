import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

const median = values => [...values].sort((a,b) => a-b)[Math.floor(values.length/2)];
const read = path => readFile(new URL(path, import.meta.url), "utf8");

export async function checkConduction(browser, base, dir, timed = true) {
  // The simulation, the 2D figure and the texts are copies: a change on the page must reach the lab.
  const live = await read("../../organs/heart.html");
  for (const file of ["simulation.js", "reference.js"]) {
    const text = await read("../conduction/" + file);
    const copy = text.slice(text.indexOf("/* copy */") + 10, text.indexOf("/* end of copy */"));
    assert(copy.length > 5000);
    for (const line of copy.split("\n")) assert(live.includes(line), file + ", not on the live page: " + line);
  }
  for (const [, string] of (await read("../conduction/texts.js")).matchAll(/("(?:[^"\\]|\\.)*")/g))
    assert(live.includes(string), "Text not on the live page: " + string);
  assert((await read("../conduction/model.js")).length + (await read("../conduction/anatomy.js")).length <= 60000);

  const page = await browser.newPage({ viewport: { width: 1280, height: 1250 } });
  const errors = [];
  page.on("pageerror", e => errors.push(e.stack));
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto(base + "/conduction/index.html");
  await page.waitForTimeout(300);
  assert.deepEqual(errors, []);
  await page.goto(base + "/conduction/index.html?fixed");
  assert(await page.evaluate(() => { const m = __cond3d; return m.node instanceof HTMLCanvasElement && m.cam && ["step","draw","focusPart"].every(k => typeof m[k] === "function"); }));

  // The wiring stays under the inner lining, clear of both chambers, from the fullest to the emptiest heart.
  const wiring = await page.evaluate(() => {
    const A = Anatomy, out = [], at = q => { const P = [0,0,0]; A.place(q, P, 0); return P; }, far = (a,b) => Math.hypot(...a.map((v,k) => v-b[k]));
    for (const [volume, squeeze, filling] of [[1.05,0,1],[.7,0,0],[.25,0,-1],[1,1,0]]) {
      A.setPose(volume, squeeze, filling);
      for (const w of A.wires) for (const q of w.S) {
        if (q.atrium) {
          const c = A.ATRIA[q.atrium].c, d = far(at(q), c);
          const [inner, outer] = [.88, 1].map(k => far(at(A.atrialPoint(q.atrium, q.d, k)), c));
          if (!(d > inner && d < outer)) out.push([w.part, "atrium", volume]);
        } else if (!q.mix) {
          const c = at(A.wallPoint(q.u, 0, 0)), layer = r => far(at(A.wallPoint(q.u, r, q.phi)), c), d = layer(q.rho);
          if (!(d > layer(A.endo(q.u, q.phi)) && d < layer(A.outer(q.u, q.phi)))) out.push([w.part, "left", volume, q.u, q.phi]);
          const right = Math.abs(q.phi - 180) < A.RV_HALF && q.u < A.RV_TIP;
          if (right && d > layer(1) && d < layer(A.rvFree(q.u, q.phi))) out.push([w.part, "right", volume, q.u, q.phi]);
        } else if (w === A.band && q.t > .05 && q.t < .95) {
          // the moderator band is the one place where a wire crosses a chamber
          const mid = at(q), ends = [w.S[0], w.S[w.n-1]].map(at);
          if (far(mid, ends[0]) + far(mid, ends[1]) > far(...ends) * 1.001) out.push([w.part, "band"]);
        }
      }
      // every wire starts on another one, so nothing hangs loose
      A.wires.forEach((w, i) => {
        if (i < 4) return;
        const start = at(w.S[0]);
        if (!A.wires.some(v => v !== w && v.S.some(q => far(at(q), start) < .06))) out.push([w.part, "loose", i]);
      });
    }
    return out;
  });
  assert.deepEqual(wiring, []);

  // Solid from every side: closed bodies, nothing poking out, and the vena cava clear of the ventricles.
  const solid = await page.evaluate(() => {
    const A = Anatomy, m = __cond3d, out = [], at = q => { const P = [0,0,0]; A.place(q, P, 0); return P; }, dot = R3D.v3.dot;
    const part = p => m.meshes.find(x => x.part === p && x.look !== "out"), axes = [[1,0,0],[0,1,0],[0,0,1]].map(A.h2w);
    for (const p of ["myocardium","lv","rv","ra","la"]) {
      // in a closed body every edge joins two faces (points in the same place count as one)
      A.setPose(1, 0, 0);
      const x = part(p), key = x.pts.map(q => at(q).map(v => Math.round(v * 60)).join()), edges = new Map();
      // (the right ventricle has two seams: across its lid, in the valve plane, and at its tip, where the walls must touch)
      for (const f of x.faces) for (let i = 0; i < 4; i++) { const a = key[f[i]], b = key[f[(i+1)%4]]; if (a !== b && !(p === "rv" && ["lid", "tip"].some(k => [f[i], f[(i+1)%4]].every(j => k === "lid" ? x.pts[j].lid : x.pts[j].u > .835)))) { const k = a < b ? a + "|" + b : b + "|" + a; edges.set(k, (edges.get(k) || 0) + 1); } }
      const open = [...edges.values()].filter(n => n % 2).length; if (p === "rv") for (const q of x.pts) if (q.u > .835 && q.rho > 1.001) out.push(["rv open at the tip", q.phi, q.rho]);
      if (open) out.push([p, "open edges", open]);
    }
    for (const volume of [1.05, .6, .25]) {
      A.setPose(volume, 0, 0);
      for (const q of part("rv").pts) if (!q.lid && q.rho > A.outer(q.u, q.phi) + .005) out.push(["rv outside the heart", q.u, q.phi, q.rho - A.outer(q.u, q.phi)]);
      const side = p => dot(m.CAVA.n, p.map((v, k) => v - m.CAVA.p[k]));
      if (Math.max(...part("myocardium").pts.map(q => side(at(q)))) > .03) out.push(["ventricles past the plane", volume]);
    }
    const cava = m.meshes.find(x => x.part === "ivc");
    for (let k = 0; k < cava.n; k++) { const w = [...cava.hp.slice(k*3, k*3+3)], p = axes.map(e => dot(e, w)); if (dot(m.CAVA.n, p.map((v, i) => v - m.CAVA.p[i])) < -.03) out.push(["vena cava past the plane", k]); }
    for (const id of ["aorta","pulmonaryTrunk"]) { const x = m.meshes.find(y => y.part === id); for (let k = 0; k < 7; k++) if (Math.abs(dot(axes[1], [...x.hp.slice(k*3, k*3+3)])) > .01) out.push([id, "does not start on the valve plane"]); }
    return out.slice(0, 8);
  });
  assert.deepEqual(solid, []);

  // The 3D wave against the 2D figure, at the same moments of every rhythm.
  const seen = await page.evaluate(() => {
    const out = {}, m = __cond3d, wall = w => m.meshes.filter(x => x.wave === w), lit = part => Math.max(...m.wires.filter(w => w.part === part).flatMap(w => [...w.lit]));
    for (const w of ["atria", "ventricles"]) if (!(wall(w).reduce((n, x) => n + x.on.length, 0) > 200)) throw Error("No walls to compare: " + w);
    for (const id of RHYTHM_IDS) {
      Heart.S.rhythm = id; Heart.reset();
      for (let i = 0; i < 300; i++) Heart.advance(.02);
      const n = out[id] = { wrong: [], atria: 0, full: 0, his: 0, blockedAt: {}, partAF: 0, left: 0, right: 0, early: 0 };
      const wrong = what => { if (n.wrong.length < 5) n.wrong.push(what + " at " + Heart.S.t.toFixed(3)); };
      for (let i = 0; i < 1500; i++) {
        Heart.advance(.004); m.step(.004, .004); animateConduction(figure);
        const c = figure.cond, S = Heart.S, get = (e, k) => +e.getAttribute(k), dot = k => get(c.pulses[k].dot, "opacity") > 0;
        const share = w => { const v = wall(w).flatMap(x => [...x.on]); return v.filter(x => x > .02).length / v.length; };
        const a = share("atria"), v = share("ventricles");
        const ao = get(c.gA, "opacity"), ar = get(c.waveA, "r"), vo = get(c.gV, "opacity"), vr = get(c.waveV, "r");
        if (id === "afib") { if (a > .05 && a < .95) n.partAF++; }
        else {
          if (ao === 0 && a > 0) wrong("atria lit alone");
          if (ao === 1 && ar >= 330 && a < 1) wrong("atria not all lit");
          if (ao === 1 && ar > 60 && ar < 200) { n.atria++; if (a === 0 || a === 1) wrong("no atrial front"); }
        }
        if (vo === 0 && v > 0) wrong("ventricles lit alone");
        if (vo > .9 && vr >= 260) { n.full++; if (v < 1) wrong("ventricles not all lit"); }
        for (const [k, part] of [["inter","internodal"],["bach","bachmann"],["his","his"],["rbb","rbb"],["laf","lbb"]]) if (dot(k)) { if (k === "his") n.his++; if (!(lit(part) > 0)) wrong(part + " dark"); }
        if (!!c.av.getAttribute("style") !== Math.max(m.now.held, m.now.ectopic) > .05) wrong("AV node");
        if ((c.bars[0].getAttribute("d") !== "") !== !!(m.now.blocked || /^[lr]bbb$/.test(id))) wrong("bar");
        n.left = Math.max(n.left, lit("lbb")); n.right = Math.max(n.right, lit("rbb"));
        if (m.now.blocked) { n.blockedAt[m.now.blocked] = 1; if (m.now.blocked === "his" && Math.max(...m.wires.find(w => w.part === "his").lit.slice(-4)) > 0) wrong("passed the block"); }
        // the muscle squeezes only after the wave has reached it
        const beat = S.V.at(-1); if (beat && S.t - beat.t < .03 && S.Qav > 0 && id === "sinus") n.early++;
      }
    }
    return out;
  });
  for (const [id, n] of Object.entries(seen)) {
    assert.deepEqual(n.wrong, [], id);
    assert(n.full > 50, id + ": the ventricles never lit fully");
    assert.equal(n.early, 0);
    if (!["afib", "saArrest"].includes(id)) assert(n.atria > 5, id + ": no atrial wave");
    assert.deepEqual(Object.keys(n.blockedAt), { wenck: ["avNode"], avb3: ["avNode"], mobitz2: ["his"] }[id] || [], id);
    assert.equal(n.left > 0, !["lbbb", "avb3", "saArrest"].includes(id), id + ": left branch");
    assert.equal(n.right > 0, !["rbbb", "avb3", "saArrest"].includes(id), id + ": right branch");
  }
  assert(seen.afib.partAF > 1400, "Atrial fibrillation must stay patchy");
  // A blocked branch: its side of the heart is reached late, through the muscle.
  const late = await page.evaluate(() => {
    const t = (q, k) => Anatomy.ventricularTimes(q)[k], left = Anatomy.wallPoint(.4, Anatomy.endo(.4, 0), 0), right = Anatomy.wallPoint(.4, Anatomy.rvFree(.4, 180), 180);
    return { n: t(left,"n") - t(right,"n"), lbbb: t(left,"lbbb") - t(right,"lbbb"), rbbb: t(right,"rbbb") - t(left,"rbbb") };
  });
  assert(Math.abs(late.n) < .02 && late.lbbb > .06 && late.rbbb > .06);

  // Pictures of contrasting moments, from every side.
  const go = (rhythm, event, after, view) => page.evaluate(([rhythm, event, after, view]) => {
    if (Heart.S.rhythm !== rhythm) { Heart.S.rhythm = rhythm; Heart.reset(); for (let i = 0; i < 300; i++) Heart.advance(.02); }
    const want = e => event !== "blocked" ? true : !e.cond, list = () => Heart.S[event === "V" ? "V" : "P"], old = list().at(-1);
    for (let i = 0; i < 20000 && (list().at(-1) === old || !want(list().at(-1))); i++) Heart.advance(.0005);
    const until = list().at(-1).t + after; while (Heart.S.t < until) Heart.advance(.0005);
    model.view(view); sync(); frame(0, 20);
  }, [rhythm, event, after, view]);
  const moments = [["sinus","P",.05,"front"],["sinus","V",.02,"front"],["sinus","V",.3,"left"],["sinus","V",.6,"right"],["sinus","P",.1,"back"],["sinus","V",.3,"above"],["sinus","V",.02,"below"],
    ["lbbb","V",.06,"front"],["rbbb","V",.06,"front"],["wenck","blocked",.12,"front"],["mobitz2","blocked",.2,"front"],["avb3","V",.05,"front"],["afib","V",.4,"above"],["saArrest","V",.05,"front"]];
  for (const [i, m] of moments.entries()) {
    await go(...m);
    await page.locator("main").screenshot({ path: join(dir, `conduction-${String(i+1).padStart(2,"0")}-${m[0]}-${m[3]}.png`) });
  }
  // All round, for the eye: twelve oblique angles in one picture.
  await page.evaluate(() => { document.body.insertAdjacentHTML("beforeend", '<canvas id="round" width="1600" height="1080"></canvas>'); const x = document.querySelector("#round").getContext("2d"), n = model.node;
    for (let i = 0; i < 12; i++) { model.cam.spin = false; model.cam.yaw = model.cam.ty = 30 + 90 * (i % 4); model.cam.pitch = model.cam.tp = [35, 0, -35][i / 4 | 0]; frame(0, 0); x.drawImage(n, i % 4 * 400, (i / 4 | 0) * 360, 400, 400 * n.height / n.width); } });
  await page.locator("#round").screenshot({ path: join(dir, "conduction-15-all-round.png") });
  await page.evaluate(() => { document.querySelector("#round").remove(); model.cam.yaw = model.cam.ty = -14; });
  // Controls.
  await page.click('#parts [data-id="lbb"]');
  assert(await page.evaluate(() => selected === "lbb" && document.querySelector("#note").textContent.includes("left bundle branch") && model.cam.ty % 360 === -90));
  await page.click('#layers [data-id="wall"]');
  assert(await page.evaluate(() => !model.cam.wall));
  await page.click('#layers [data-id="wall"]');

  const full = await page.evaluate(() => { frame(0,1); return __cond3d.faceCount; });
  assert(full > 1000 && full <= 5000);
  await page.close();
  if (timed) for (const [rate, limit] of [[1,4],[4,12]]) {
    const fresh = await browser.newPage({ viewport: { width: 1280, height: 1100 } });
    await fresh.goto(base + "/conduction/index.html?fixed");
    await (await fresh.context().newCDPSession(fresh)).send("Emulation.setCPUThrottlingRate", { rate });
    const [times, faces] = await fresh.evaluate(() => {
      const m = __cond3d, times = [];
      // Warm up until the renderer has settled on a quality, then measure.
      for (let round = -4; round < 7; round++) {
        let sum = 0;
        for (let i = 0; i < 50; i++) { Heart.advance(1/60); const t = performance.now(); m.step(1/60, 1/60); m.draw(); sum += performance.now() - t; }
        if (round >= 0) times.push(sum / 50);
      }
      return [times, m.faceCount];
    });
    console.log("Conduction", rate + "× median ms/frame", median(times).toFixed(2), "faces", faces);
    if (rate === 1) assert.equal(faces, full, "Desktop timing must use full quality");
    if (median(times) > limit) errors.push(rate + "× exceeded " + limit + " ms/frame: " + median(times).toFixed(2));
    await fresh.close();
  }

  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, colorScheme: "dark", reducedMotion: "reduce" });
  phone.on("pageerror", e => errors.push(e.stack));
  await phone.goto(base + "/conduction/index.html?fixed");
  await phone.locator("#condCanvas").scrollIntoViewIfNeeded();
  assert(await phone.evaluate(full => {
    frame(0, 1);
    const c = model.node;
    return !model.cam.spin && model.low && model.faceCount < full && document.documentElement.scrollWidth <= innerWidth && c.getContext("2d").getImageData(0,0,c.width,c.height).data.some(x => x);
  }, full));
  const yaw = await phone.evaluate(() => model.cam.ty);
  await phone.locator("#condCanvas").press("ArrowRight");
  assert.equal(await phone.evaluate(() => model.cam.ty), yaw + 20);
  await phone.evaluate(() => { document.querySelector("#views button").click(); frame(0, 20); drawStrip(); });
  await phone.locator("#lab").screenshot({ path: join(dir, "conduction-phone-dark.png") });
  await phone.close();
  assert.deepEqual(errors, []);
}
