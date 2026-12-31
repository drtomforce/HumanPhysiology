#!/usr/bin/env node
/* Headless check of the 3D block of skin (Anatomy) of the skin page, on the page's own state.
     node tests/skin-figure-check.mjs
   Switching between 2D and 3D, exports, keys and the opening view are checked by organ3d-views-check.mjs. Here:
   - eczema opens gaps and lets more water out, a moisturiser less; skin type darkens the caps of pigment;
   - sweat rises in the heat only, the skin flushes when hot and pales in the cold, and the hair stands up in the cold;
   - every part can be picked and has its text, the parts stay inside the block, nothing is cut off from any side, and the budget holds. */
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
const { chromium } = createRequire(import.meta.url)("playwright");
const html = await readFile(new URL("../organs/skin.html", import.meta.url), "utf8");
const browser = await chromium.launch(), errors = [];

async function check(width, scheme){
  const page = await browser.newPage({ viewport: { width, height: 900 }, isMobile: width < 500, hasTouch: width < 500, reducedMotion: "reduce", colorScheme: scheme });
  page.on("pageerror", e => errors.push(e.message + e.stack));
  await page.route("http://page.test/**", r => r.request().url().endsWith("skin.html") ? r.fulfill({ contentType: "text/html; charset=utf-8", body: html }) : r.fulfill({ status: 404 }));
  await page.addInitScript(() => localStorage.setItem("hp.guide", JSON.stringify({ seen: true, view: "full" })));
  await page.goto("http://page.test/organs/skin.html");
  await page.waitForFunction(() => window.__skin?.skin3d);
  await page.evaluate(() => { OrganPage.hold(true); __skin.skin3d.node.scrollIntoView({ block: "center", behavior: "instant" }); });
  await page.waitForTimeout(250);
  const r = await page.evaluate(() => {
    const { P, V, changed, skinNow, skin3d: F } = __skin, M = F.model, { cam, node } = F, home = { ...cam }, start = { ...P };
    const look = (o = {}, hour = 12, min = 0) => {
      Object.assign(P, start, o); V.min = min; OrganPage.set({ hour }); changed(); M.advance(.4); F.draw();
      const of = part => M.meshes.filter(m => m.part === part), light = m => m.base[0] + m.base[1] + m.base[2];
      return { water: M.water, gaps: of("corneum").filter(m => m.rest && m.hidden).length, caps: light(of("basale").find(m => m.tone[1] === "--mel")), derm: of("reticular")[0].base.slice(), hair: M.hair, sweating: M.sweating, now: skinNow() };
    };
    const s = { noon: look(), run: look({}, 18), eczema: look({ barrier: "eczema" }), emollient: look({ barrier: "emollient" }), pale: look({ stype: 1 }), dark: look({ stype: 6 }), cold: look({ medium: "water", act: "rest" }, 12, 60) };
    look();
    const out = M.meshes.filter(m => m.band === 0 && m.hp.some((v, j) => [Math.abs(v) > 1.46, v < -1.14 || v > 1.02, Math.abs(v) > .78][j % 3])).map(m => m.part);
    const seen = new Set(), cut = []; F.node.previousElementSibling.classList.add("hide-labels");
    for (const [yaw, pitch] of [[home.yaw, home.pitch], [0, 0], [-60, 30]]){ Object.assign(cam, { yaw, pitch }); F.draw(); for (let x = 2; x < node.clientWidth; x += 3) for (let y = 2; y < node.clientHeight; y += 3) seen.add(M.pick(x, y)); }
    look({ medium: "water", act: "rest" }, 12, 60);
    for (let pitch = -85; pitch <= 85; pitch += 17) for (let yaw = 0; yaw < 360; yaw += 30){
      Object.assign(cam, { yaw, pitch }); F.draw();
      for (const m of M.meshes) if (!m.hidden) for (let i = 0; i < m.n; i++){ const x = m.sp[2 * i], y = m.sp[2 * i + 1]; if (x < 0 || y < 0 || x > node.clientWidth || y > node.clientHeight){ cut.push([m.part, yaw, pitch].join()); break; } }
    }
    F.node.previousElementSibling.classList.remove("hide-labels"); Object.assign(cam, home); look();
    const parts = M.labels.map(l => l.id);
    return { s, out, cut: [...new Set(cut)].slice(0, 12), missing: parts.filter(p => !seen.has(p)), textless: parts.filter(p => !OrganPage.get(`parts.${p}.ms`)), faces: M.faces() };
  });
  const { noon, run, eczema, emollient, pale, dark, cold } = r.s, red = c => c[0] - c[1];
  assert.ok(!noon.gaps && eczema.gaps > 5 && !emollient.gaps && eczema.water > emollient.water && emollient.water > noon.water, "the barrier " + JSON.stringify([noon.water, emollient.water, eczema.water, eczema.gaps]));
  assert.ok(dark.caps < noon.caps && noon.caps < pale.caps, "pigment");
  assert.ok(run.sweating && !noon.sweating && !cold.sweating && run.now.sw > 0, "sweat");
  assert.ok(red(run.derm) > red(noon.derm) && red(noon.derm) > red(cold.derm), "flushing " + JSON.stringify([run.derm, noon.derm, cold.derm]));
  assert.ok(cold.hair > .5 && noon.hair === 0 && run.hair === 0, "goosebumps " + [cold.hair, noon.hair, run.hair]);
  assert.deepEqual(r.out, [], "outside the block");
  assert.deepEqual(r.cut, [], "cut off"); assert.deepEqual(r.textless, []);
  assert.deepEqual(r.missing, [], "can't be picked"); assert.ok(r.faces > 700 && r.faces <= 5000, r.faces + " faces");
  await page.close(); console.log("skin", width, scheme, "passed", r.faces, "faces");
}
try { await Promise.all([check(1240, "light"), check(390, "dark")]); assert.deepEqual(errors, []); } finally { await browser.close(); }
