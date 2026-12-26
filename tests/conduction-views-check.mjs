#!/usr/bin/env node
/* Headless check of the conduction figure on the heart page, in 2D and in 3D (Playwright + Chromium):
     node tests/conduction-views-check.mjs
   On a computer and a phone, in Simple and Full: one figure on screen at a time, switching keeps the rhythm, the clock and the
   selected part, both figures show the same moment (the wave, the block, the escape beat), every part of the model can be reached
   by keyboard and by pointer, a part that only the 2D figure has opens it, and Reset all restores the opening view.
   The simulation is copied in the lab and the rides: their own checks compare it. Screenshots go to the folder in SHOTS, if set. */
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const server = createServer(async (req, res) => {
  if (!req.url.startsWith("/organs/heart.html")) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": "text/html; charset=utf-8" }); res.end(await readFile(new URL("../organs/heart.html", import.meta.url)));
}).listen(0, "127.0.0.1");
await new Promise(r => server.listening ? r() : server.once("listening", r));
const base = `http://127.0.0.1:${server.address().port}/organs/heart.html`, browser = await chromium.launch();

async function look(view, width){
  const reduced = view === "full" && width === 390, errors = [];
  const page = await browser.newPage({ viewport: { width, height: 900 }, isMobile: width < 500, hasTouch: width < 500, reducedMotion: reduced ? "reduce" : "no-preference" });
  page.on("pageerror", e => errors.push(e.stack));
  await page.addInitScript(view => localStorage.setItem("hp.guide", JSON.stringify({ seen: true, view })), view);
  await page.goto(base);
  const click = sel => page.locator(sel).evaluate(n => n.click()), sel = () => page.evaluate(() => OrganPage.state().sel.conduction);
  const chip = name => page.locator("#conduction .fig-tools button", { hasText: new RegExp(`^${name}$`) }), press = name => chip(name).evaluate(n => n.click()), on = name => chip(name).getAttribute("aria-pressed");
  const shown = async (id, other) => {
    assert.ok(await page.locator("#" + id).isVisible()); assert.ok(await page.locator("#" + other).isHidden());
    assert.deepEqual(await page.evaluate(() => Exporter.figures().map(f => f.id).filter(id => /^conduction/.test(id))), [id]);
  };
  const svg = "conductionFig", canvas = "conduction3d", figure = page.locator("#" + canvas), pixels = () => figure.evaluate(n => n.toDataURL());
  await figure.scrollIntoViewIfNeeded();
  await shown(canvas, svg);
  assert.equal(await on("Spin"), String(!reduced));
  if (!reduced){ const was = await pixels(); await page.waitForTimeout(400); assert.notEqual(await pixels(), was, "it beats"); }
  await page.evaluate(() => OrganPage.set({ paused: true }));
  await press("Front"); assert.equal(await on("Spin"), "false"); await page.waitForTimeout(100);

  /* layers belong to both figures, the near wall to the 3D one */
  for (const name of ["Labels", "Great vessels", "Near wall"]){
    await page.evaluate(() => { const m = __cond3d.model; m.cam.yaw = m.cam.ty; m.cam.pitch = m.cam.tp; m.step(0, 0); m.draw(); });
    const was = await pixels(); await press(name); assert.equal(await on(name), "false"); assert.notEqual(await pixels(), was, name);
    if (name === "Great vessels") assert.equal(await page.locator('.part-keys [data-part=aorta]').count(), 0);
  }
  await click("#conductionFlat"); await shown(svg, canvas);
  assert.ok(await chip("Near wall").isHidden());
  assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll("#conductionFig .h-label, #conductionFig .h-ves")].filter(n => n.getClientRects().length).length), 0);
  await press("Labels"); await press("Great vessels");
  assert.equal(await page.locator(`#${svg} [data-part][tabindex='0']`).count(), 1);

  /* the rhythm, the clock and the part stay */
  await click("[data-r=lbbb]"); await page.locator(`#${svg} [data-part=lv]`).dispatchEvent("click");
  const state = () => page.evaluate(() => [__heart.S.t, __heart.S.rhythm, OrganPage.state().paused, OrganPage.state().sel.conduction]), before = await state();
  assert.deepEqual(before.slice(1), ["lbbb", true, "lv"]);
  await click("#conductionDepth"); await shown(canvas, svg); assert.deepEqual(await state(), before);
  assert.equal(await page.locator(`#${svg} [data-part][tabindex='0']`).count(), 0);
  await press("Near wall");

  /* one Tab stop, then every part by name */
  const part = () => page.evaluate(() => document.activeElement.closest(".part-keys") ? document.activeElement.dataset.part : "");
  await figure.focus(); await page.keyboard.press("Tab"); await page.keyboard.press("Home");
  const seen = []; for (let p = await part(); !seen.includes(p); p = await part()){ assert.ok(p); seen.push(p); await page.keyboard.press("ArrowRight"); }
  const drawn = await page.evaluate(() => [...new Set([...__cond3d.model.meshes, ...__cond3d.model.wires].map(m => m.part)), "saNode", "avNode", "moderator"].sort());
  assert.deepEqual([...seen].sort(), drawn);
  assert.equal(seen[0], "saNode");
  await page.keyboard.press("Home"); const first = await pixels(); await page.keyboard.press("End"); assert.notEqual(await pixels(), first, "the part lights up");
  await page.keyboard.press("Enter"); assert.equal(await sel(), seen.at(-1));
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/conduction-keys-${width}.png` });
  await page.keyboard.press("Tab"); assert.equal(await part(), "");

  /* the pointer finds the wiring and the bodies behind it, each from some side */
  const found = await page.evaluate(() => {
    const out = new Set(), m = __cond3d.model, n = m.node;
    for (const [yaw, pitch] of Object.values(m.VIEWS)){ m.cam.yaw = m.cam.ty = yaw; m.cam.pitch = m.cam.tp = pitch; m.step(0, 0); m.draw(); for (let y = 4; y < n.clientHeight; y += 9) for (let x = 4; x < n.clientWidth; x += 9) out.add(m.pick(x, y)); }
    return [...out];
  });
  for (const id of ["saNode", "avNode", "his", "lbb", "rbb", "purkinje", "ra", "la", "rv", "lv", "myocardium", "svc", "ivc", "aorta", "pulmonaryTrunk", "pulmonaryVeins"]) assert.ok(found.includes(id), "found by pointer: " + id);
  assert.ok(found.includes(null), "and nothing beside the heart");
  await press("Front"); await figure.scrollIntoViewIfNeeded();
  const spot = await page.evaluate(() => { const m = __cond3d.model, w = m.wires.find(w => w.part === "his"), i = w.n >> 1; m.cam.yaw = m.cam.ty; m.cam.pitch = m.cam.tp; m.step(0, 0); m.draw(); return { x: w.sp[i * 2], y: w.sp[i * 2 + 1] }; });
  const facing = await page.evaluate(() => __cond3d.model.cam.ty);
  await figure.click({ position: spot }); assert.equal(await sel(), "his");
  assert.equal(await page.evaluate(() => __cond3d.model.cam.ty), facing, "a click on the model doesn't turn it");
  assert.match(await page.locator("#conduction [data-inspector]").textContent(), /Bundle of His/);
  await page.evaluate(() => OrganPage.select("conduction", "bachmann")); assert.equal(await page.evaluate(() => __cond3d.model.cam.tp), 62, "a part chosen elsewhere is turned to");
  /* a valve is only in the 2D figure */
  await page.evaluate(() => OrganPage.select("conduction", "mitral")); await shown(svg, canvas);
  await click("#conductionDepth");

  /* both figures tell the same story, in every rhythm */
  const wrong = await page.evaluate(() => {
    const out = [], f = document.querySelector("#conductionFig"), m = __cond3d.model, H = __heart, rhythms = [...document.querySelectorAll("#rhythmChips [data-r]")].map(b => b.dataset.r), seen = {};
    const bar = () => f.querySelector(".cond-bar").getAttribute("d") !== "", lit = w => Math.max(...m.meshes.filter(x => x.wave === w).flatMap(x => [...x.on]));
    const [gA, gV] = f.querySelectorAll(".wave"), av = f.querySelector("ellipse[data-part=avNode]");
    for (const id of rhythms){
      document.querySelector(`[data-r="${id}"]`).click(); for (let i = 0; i < 300; i++) H.advance(.02);
      const s = seen[id] = { bar: 0, junction: 0, dead: 0 };
      for (let i = 0; i < 700; i++){
        H.advance(.01); __cond3d.flat(); m.step(.01, 0);
        if (bar() !== !!(m.now.blocked || id === "lbbb" || id === "rbbb")) out.push(id + ": bar");
        if (id !== "afib" && +gA.getAttribute("opacity") === 0 && lit("atria") > .02) out.push(id + ": atria");
        if (+gV.getAttribute("opacity") === 0 && lit("ventricles") > .02) out.push(id + ": ventricles");
        if (av.hasAttribute("style") !== Math.max(m.now.held, m.now.ectopic) > .05) out.push(id + ": AV node");
        s.bar |= bar(); s.junction |= m.now.ectopic > .05; s.dead = f.querySelectorAll(".dead").length;
      }
      const want = { bar: +["wenck", "mobitz2", "avb3", "lbbb", "rbbb"].includes(id), junction: +["avb3", "saArrest"].includes(id) };
      if (+s.bar !== want.bar || +s.junction !== want.junction || !!s.dead !== /^[lr]bbb$/.test(id)) out.push(`${id}: ${JSON.stringify(s)}`);
    }
    return [...new Set(out)].slice(0, 9);
  });
  assert.deepEqual(wrong, []);

  /* the stops of the ride and Reset all */
  await click("[data-alt-reset]"); await shown(canvas, svg);
  for (const name of ["Labels", "Great vessels", "Near wall"]) assert.equal(await on(name), "true");
  assert.equal(await on("Spin"), String(!reduced)); assert.equal(await page.evaluate(() => __heart.S.rhythm), "sinus");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.deepEqual(errors, []);
  if (process.env.SHOTS){ await figure.scrollIntoViewIfNeeded(); await page.screenshot({ path: `${process.env.SHOTS}/conduction-${view}-${width}.png` }); }
  await page.close(); console.log(view, width, "passed");
}
try { await Promise.all([["simple", 1240], ["full", 1240], ["simple", 390], ["full", 390]].map(a => look(...a))); }
finally { server.close(); await browser.close(); }
