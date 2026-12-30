#!/usr/bin/env node
/* Headless check of the 3D larynx (Voice) of the throat page, posed by the page's own voice model.
     node tests/larynx-figure-check.mjs
   Switching between 2D and 3D, exports, keys and the opening view are checked by organ3d-views-check.mjs. Here:
   - the free edges never cross; the folds close and vibrate for a vowel, part to breathe, further in exercise;
   - a paralysed left fold stays, on the person's left in both figures; nodules touch first; a sore fold is red;
   - the lower lip of a fold leads the upper one; higher notes stretch the folds;
   - every part can be picked in its view and has its text, nothing is cut off, a paused figure isn't redrawn. */
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
const { chromium } = createRequire(import.meta.url)("playwright");
const html = await readFile(new URL("../organs/throat.html", import.meta.url), "utf8");
const browser = await chromium.launch(), errors = [];

async function check(width, scheme){
  const page = await browser.newPage({ viewport: { width, height: 900 }, isMobile: width < 500, hasTouch: width < 500, reducedMotion: "reduce", colorScheme: scheme });
  page.on("pageerror", e => errors.push(e.message + e.stack));
  await page.route("http://page.test/**", r => r.request().url().endsWith("throat.html") ? r.fulfill({ contentType: "text/html; charset=utf-8", body: html }) : r.fulfill({ status: 404 }));
  await page.addInitScript(() => localStorage.setItem("hp.guide", JSON.stringify({ seen: true, view: "full" })));
  await page.goto("http://page.test/organs/throat.html");
  await page.waitForFunction(() => window.__throat?.vox3d);
  const r = await page.evaluate(async () => {
    OrganPage.hold(true);
    const { V, P, Sim, vox3d: F, foldsNow, foldPose } = __throat, M = F.model, check = (v, m) => { if (!v) throw Error(m); }, press = q => document.querySelector(q).click();
    const wait = ms => new Promise(r => setTimeout(r, ms));
    F.node.scrollIntoView({ block: "center", behavior: "instant" }); await wait(200);
    let t = 0; const step = dt => { const f = foldsNow(t += dt); M.setPose(foldPose(f)); return f; };
    const gap = (at, h) => M.edgeAt(-1, at, h) + M.edgeAt(1, at, h);
    const cycle = () => { const out = []; for (let i = 0; i < 70; i++){ step(.02); out.push([gap(.5, 0), gap(.5, 1), M.edgeAt(1, 1, 1), M.edgeAt(-1, 1, 1), gap(.35, 1)]); } return out; };
    const range = (rows, k) => [Math.min(...rows.map(r => r[k])), Math.max(...rows.map(r => r[k]))];
    /* a vowel */
    press("#modeChoice [data-v=say]"); const say = cycle(), lower = range(say, 0), upper = range(say, 1);
    check(upper[0] < .5 && upper[1] > 1, "the folds open and close " + upper); check(lower[1] > 1, "so does the lower lip");
    const first = k => say.findIndex((r, i) => i > 1 && say[i - 1][k] < .5 && r[k] >= .5); check(first(0) !== first(1), "the lips are out of step");
    /* breathing, at rest and in exercise */
    press("#modeChoice [data-v=breathe]"); const rest = range(cycle(), 2)[1]; OrganPage.set({ phase: "exercise" }); const run = range(cycle(), 2)[1]; OrganPage.set({ phase: "rest" });
    check(rest > 2 && run > rest + 1, "wider in exercise: " + [rest, run]);
    /* sides */
    press("#foldChoice [data-v=palsy]"); const p = cycle(), L = range(p, 2), R = range(p, 3); check(L[1] - L[0] < .01 && R[1] - R[0] > .3 && R[1] > L[1], "the left fold stays " + [L, R]);
    F.refresh(); Object.assign(F.cam, { yaw: 180, pitch: 85 }); F.draw(); await wait(250); M.draw();
    const mid = F.node.clientWidth / 2, y = F.node.clientHeight * .62, half = side => { let n = 0; for (let x = 1; x < 60; x += .5) if (M.pick(mid + side * x, y) === "glottis") n++; return n; };
    check(half(-1) < half(1), "from above, the person's left is on the left " + [half(-1), half(1)]);
    press("#larynx3dFlat"); const cx = i => +document.querySelectorAll("#glottisFig .g-ary")[i].getAttribute("cx"); check(cx(0) < 200 && cx(1) > 200 && 200 - cx(0) < cx(1) - 200, "and in 2D " + [cx(0), cx(1)]); press("#larynx3dDepth");
    /* nodules, soreness, pitch */
    press("#modeChoice [data-v=say]"); press("#foldChoice [data-v=nodules]"); const nod = cycle(); check(nod.some(r => r[4] === 0 && r[1] > .15), "nodules touch while the rest is open");
    press("#foldChoice [data-v=laryngitis]"); step(0); check(M.pose.sore, "sore"); press("#foldChoice [data-v=none]");
    const len = M.pose.length; V.pitch = 12; step(0); check(M.pose.length > len && M.pose.tension > .6, "a higher note stretches the folds"); V.pitch = 0;
    step(0); check(M.pose.shut > M.pose.apart, "the closing muscles work for a vowel"); press("#modeChoice [data-v=breathe]"); step(0); check(M.pose.apart > M.pose.shut, "and the opening ones to breathe");
    /* parts, text and the frame */
    const seen = {}, cut = [], names = new Set(), { cam } = F; document.querySelector("#glottisFig").classList.add("hide-labels");
    for (const view of ["home", "section", "muscles"]){
      press("#larynx3dCut" + view); await wait(220); M.draw(); const s = seen[view] = new Set(), name = p => M.alias[p] || p;
      for (const yaw of [cam.yaw, 90, 0]){ cam.yaw = yaw; F.draw(); await wait(200); M.draw(); for (let x = 3; x < F.node.clientWidth; x += 3) for (let y = 3; y < F.node.clientHeight; y += 3){ const p = M.pick(x, y); if (p) s.add(name(p)); } }
      for (const pitch of [-85, -40, 0, 40, 65, 85]) for (let yaw = 0; yaw < 360; yaw += 60){
        Object.assign(cam, { yaw, pitch }); M.draw();
        const w = F.node.clientWidth, h = F.node.clientHeight; let n = 0;
        for (let x = 1; x < w; x += 3) n += !!M.pick(x, 1) + !!M.pick(x, h - 2); for (let y = 1; y < h; y += 3) n += !!M.pick(1, y) + !!M.pick(w - 2, y);
        if (n) cut.push([view, yaw, pitch, n].join());
      }
    }
    for (const s of Object.values(seen)) for (const p of s) names.add(p);
    const keys = [...document.querySelectorAll("[aria-label='The voice box parts'] button")].map(b => b.dataset.part);
    document.querySelector("#glottisFig").classList.remove("hide-labels");
    /* a figure at rest is not painted again */
    press("#larynx3dCuthome"); F.tick(0, .1); await wait(250); F.tick(0, .1);
    const g = F.node.getContext("2d"), clear = g.clearRect; let n = 0; g.clearRect = function(...a){ n++; return clear.apply(this, a); };
    F.tick(0, .1); F.tick(0, .1); g.clearRect = clear;
    return { seen: Object.fromEntries(Object.entries(seen).map(([k, v]) => [k, [...v].sort()])), missing: keys.filter(k => !names.has(k)), textless: [...names].filter(k => k !== "lump" && !OrganPage.get(`parts.${k}.ms`)), cut, idle: n, faces: M.faces() };
  });
  console.log(width, scheme, r.faces, "faces", JSON.stringify(r.seen));
  assert.deepEqual(r.missing, [], "every part can be picked"); assert.deepEqual(r.textless, []); assert.deepEqual(r.cut, [], "cut off"); assert.equal(r.idle, 0, "a paused figure is not redrawn"); assert.ok(r.faces <= 5000);
  await page.close();
}
try { await Promise.all([check(1240, "light"), check(390, "dark")]); assert.deepEqual(errors, []); console.log("larynx-figure-check passed"); }
finally { await browser.close(); }
