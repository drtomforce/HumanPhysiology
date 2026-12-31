#!/usr/bin/env node
/* Headless check of the 3D throat (Swallowing) of the throat page, posed by the page's own swallow.
     node tests/throat-figure-check.mjs
   Switching between 2D and 3D, exports, keys and the opening view are checked by organ3d-views-check.mjs. Here:
   - what is swallowed stays inside the throat, clear of the epiglottis, and moves without jumps, and the moving parts stay
     joined, for every drink and food, age, with and without a stroke, thickener and large tonsils;
   - a drink splits round the larynx and bread doesn't; the folds close, the sphincter opens; a stroke and choking show;
   - every part can be picked and has its text, nothing is cut off, labels follow, a paused figure isn't redrawn. */
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
const { chromium } = createRequire(import.meta.url)("playwright");
const html = await readFile(new URL("../organs/throat.html", import.meta.url), "utf8");
const browser = await chromium.launch(), errors = [];

async function check(width, scheme, sweep){
  const page = await browser.newPage({ viewport: { width, height: 900 }, isMobile: width < 500, hasTouch: width < 500, reducedMotion: "reduce", colorScheme: scheme });
  page.on("pageerror", e => errors.push(e.message + e.stack));
  await page.route("http://page.test/**", r => r.request().url().endsWith("throat.html") ? r.fulfill({ contentType: "text/html; charset=utf-8", body: html }) : r.fulfill({ status: 404 }));
  await page.addInitScript(() => localStorage.setItem("hp.guide", JSON.stringify({ seen: true, view: "full" })));
  await page.goto("http://page.test/organs/throat.html");
  await page.waitForFunction(() => window.__throat?.swal3d);
  await page.evaluate(() => {
    OrganPage.hold(true); window.F = __throat.swal3d; window.M = F.model; window.check = (v, m) => { if (!v) throw Error(m); }; window.press = q => document.querySelector(q).click();
    F.node.scrollIntoView({ block: "center", behavior: "instant" });
    window.at = t => { __throat.t = t; F.refresh(); return { ...M.pose, off: M.bolus?.off, valve: M.tubeAt(380 - 12 * M.pose.larynx).deep, ball: !!M.bolus, pas: __throat.Sim.S.SW.pas }; };
  });
  await page.waitForTimeout(250);
  const r = await page.evaluate(sweep => {
    const out = [], { swallow, swallowFrame, mix, VEL_REST, VEL_UP } = __throat, states = [];
    const base = structuredClone(__throat.P);
    if (sweep) for (const kind of ["w5", "w20", "thick", "solid"]) for (const age of [20, 30, 95]) for (const stroke of [false, true]) for (const thick of [false, true]) states.push({ kind, age, stroke, thick, tonsils: false });
    for (const kind of ["w5", "w20", "thick", "solid"]) states.push({ kind, age: 30, stroke: false, thick: false, tonsils: true });
    for (const c of states){
      const S = swallow({ ...base, ...c }, c.kind); let before = 0;
      for (let t = -2.6; t < 3; t += .04){
        M.setPose(S, swallowFrame(S, t, { velum: 0, back: 0, air: 0, tonsils: c.tonsils }), t, c.kind);
        const b = M.bolus, fail = (what, by) => out.push(`${what} by ${by.toFixed(1)}, ${JSON.stringify(c)} at ${t.toFixed(2)}`);
        if (b && M.pose.bolus[0] > .4) for (let v = 0; v <= 8; v++) for (let h = 0; h < 12; h++){
          const V = Math.PI * v / 8, H = Math.PI * h / 6, x = b.x + b.rx * Math.sin(V) * Math.cos(H), y = b.y - b.ry * Math.cos(V), s = Math.abs(b.off + b.rs * Math.sin(V) * Math.sin(H));
          const p = M.throatAt(Math.min(y, 362)), q = M.tubeAt(y);
          const inThroat = y > 362 ? 99 : Math.max(s - p.wide, x - (p.front + (p.back - p.front) * M.round(s, p.wide))), inTube = y < 356 ? 99 : (Math.hypot((x - q.x) / q.deep, s / q.wide) - 1) * q.deep;
          if (Math.min(inThroat, inTube) > 1.5) fail("bolus outside", Math.min(inThroat, inTube));
        }
        const step = M.pose.bolus[0] - (t > -2.59 ? before : 0); before = M.pose.bolus[0];
        if (step > .1 || step < -.001) fail("bolus jumps", step);
        if (b && c.kind === "solid" && b.off) fail("bread splits", b.off);
        if (b) for (let i = 0; i <= 10; i++){ const e = M.epiglottis(i / 10); if (((e.y - b.y) / (b.ry + 1)) ** 2 + ((e.x - b.x) / (b.rx + 1)) ** 2 < 1 && b.off - b.rs < e.w - 3) fail("bolus in the epiglottis", e.w - b.off + b.rs); }
        for (const m of M.meshes) if (["softpalate", "tonsils", "hyoid"].includes(m.part)) for (let i = 0; i < m.n; i++){
          const s = Math.abs(m.hp[3 * i]), y = 270 - m.hp[3 * i + 1], x = 215 - m.hp[3 * i + 2], p = M.throatAt(y);
          if (m.part === "hyoid" ? x > p.front && s < p.wide + 3 : x > p.front && (s > p.wide || x > p.front + (p.back - p.front) * M.round(s, p.wide) + .5)){ fail(m.part + " through the wall", 1); break; }
        }
        const tip = M.epiglottis(1), wall = M.throatAt(tip.y);
        if (tip.x > wall.back) fail("epiglottis through the back wall", tip.x - wall.back);
        if (M.pose.velum === 1){ const seal = M.throatAt(142).back - mix(VEL_REST, VEL_UP, 1)[4][0]; if (seal < 0 || seal > 14) fail("soft palate seal", seal); }
      }
    }
    /* the physiology */
    const rest = at(-2.6), mid = at(.35);
    check(!rest.larynx && !rest.epi && rest.valve < 1.5, "at rest"); check(mid.larynx === 1 && mid.epi === 1 && mid.velum === 1 && mid.valve > 5 && mid.off > 10 && mid.pas === 1, "a healthy swallow " + JSON.stringify(mid));
    press("#bolusChoice [data-v=solid]"); check(at(.35).off === 0, "bread stays in the middle"); press("#bolusChoice [data-v=w5]");
    press("#tStroke"); const late = at(-.3); check(late.pas === 8 && late.epi === 0 && late.asp > 0, "a stroke " + JSON.stringify(late)); press("#tThick"); check(at(-.3).pas < 8, "thickened"); press("#tThick"); press("#tStroke");
    press("#tChoke"); const lump = at(0); check(lump.lump && !lump.ball, "choking"); press("#tChoke");
    /* parts, text and the frame */
    at(-2.6); const { cam } = F, home = { ...cam }, seen = new Set(), cut = []; F.node.previousElementSibling.classList.add("hide-labels");
    for (const yaw of [home.yaw, -110, 180]){ cam.yaw = yaw; F.draw(); for (let x = 4; x < F.node.clientWidth; x += 4) for (let y = 4; y < F.node.clientHeight; y += 4) seen.add(M.pick(x, y)); }
    for (const t of [-2.6, .35]) for (const view of ["whole", "home"]){
      press("#throat3dCut" + view); at(t);
      for (let pitch = -85; pitch <= 85; pitch += 17) for (let yaw = 0; yaw < 360; yaw += 30){
        Object.assign(cam, { yaw, pitch }); F.draw();
        if (M.meshes.some(m => { if (m.part === "bolus") return; for (let i = 0; i < m.n; i++){ const x = m.sp[2 * i], y = m.sp[2 * i + 1]; if (x < 0 || y < 0 || x > F.node.clientWidth || y > F.node.clientHeight) return true; } })) cut.push([view, yaw, pitch].join());
      }
    }
    F.node.previousElementSibling.classList.remove("hide-labels"); Object.assign(cam, home); at(.35);
    const y = () => M.labels.find(l => l.id === "softpalate").y, up = y(); __throat.t = -.3; M.rebuild(); F.tick(0, .1); F.tick(0, .1); const down = y();
    const g = F.node.getContext("2d"), clear = g.clearRect; let n = 0; g.clearRect = function(...a){ n++; return clear.apply(this, a); };
    F.tick(0, .1); F.tick(0, .1); g.clearRect = clear;
    return { faults: out.length, some: out.slice(0, 12), missing: M.labels.map(l => l.id).filter(id => !seen.has(id)), textless: M.labels.map(l => l.id).filter(id => !OrganPage.get(`parts.${id}.ms`)), cut, moved: down - up, idle: n, faces: M.faces() };
  }, sweep);
  assert.equal(r.faults, 0, JSON.stringify(r.some, null, 1)); assert.deepEqual(r.cut, [], "cut off"); assert.deepEqual(r.textless, []);
  if (width > 500) assert.deepEqual(r.missing, [], "can't be picked");
  assert.ok(r.moved > 5, "the soft palate's label stayed behind " + r.moved); assert.equal(r.idle, 0, "drawn again while paused"); assert.ok(r.faces > 800 && r.faces <= 5000, r.faces + " faces");
  await page.close(); console.log("throat", width, scheme, "passed");
}
try { await Promise.all([check(1240, "light", true), check(390, "dark", false)]); assert.deepEqual(errors, []); } finally { await browser.close(); }
