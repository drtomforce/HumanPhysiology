#!/usr/bin/env node
/* Headless check of the 3D muscle (Anatomy) and the 3D sarcomere (Contraction) of the muscles page.
     node tests/muscle-figures-check.mjs
   Switching between 2D and 3D, exports, keys and the opening view are checked by organ3d-views-check.mjs. Here:
   - the muscle keeps its volume as it shortens, stays on its tendons, and its A bands keep their length;
   - the filaments keep their length, each thick one lies among six thin ones and each thin one among three thick ones,
     bound heads end on their thin filament, and everything stays inside the reticulum;
   - training, bed rest, a cramp, no ATP and malignant hyperthermia change both, as on the 2D figures;
   - nothing is cut off from any side, every part can be picked and has its text, and labels follow a moving part;
   - a paused figure isn't redrawn, a new size is, and both stay within the mesh budget. */
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
const { chromium } = createRequire(import.meta.url)("playwright");
const html = await readFile(new URL("../organs/muscles.html", import.meta.url), "utf8");
const browser = await chromium.launch(), errors = [];

async function open(width, scheme = "light"){
  const page = await browser.newPage({ viewport: { width, height: 900 }, isMobile: width < 500, hasTouch: width < 500, reducedMotion: "reduce", colorScheme: scheme });
  page.on("pageerror", e => errors.push(e.message + e.stack));
  await page.route("http://page.test/**", r => r.request().url().endsWith("muscles.html") ? r.fulfill({ contentType: "text/html; charset=utf-8", body: html }) : r.fulfill({ status: 404 }));
  await page.addInitScript(() => localStorage.setItem("hp.guide", JSON.stringify({ seen: true, view: "full" })));
  await page.goto("http://page.test/organs/muscles.html");
  await page.waitForFunction(() => window.__muscles?.ec3d);
  /* time moves only when the test says so. go(seconds) moves the figure, frame by frame */
  await page.evaluate(() => {
    OrganPage.hold(true);
    window.check = (v, m) => { if (!v) throw Error(m); };
    window.set = (id, v) => { const n = document.getElementById(id); n.value = v; n.dispatchEvent(new Event("input", { bubbles: true })); };
    window.press = q => document.querySelector(q).click();
    window.look = fig => fig.node.scrollIntoView({ block: "center", behavior: "instant" });
  });
  return page;
}
const both = async (page, name) => {
  await page.evaluate(name => look(__muscles[name]), name); await page.waitForTimeout(250);
  const r = await page.evaluate(name => {
    const F = __muscles[name], { model, cam, node } = F, out = { faces: model.faces() }, home = { ...cam };
    press(`#${node.id}Cuthome`);
    /* every part of the model has its text, and can be found with the pointer from one of these sides */
    const flat = node.previousElementSibling, seen = new Set(); flat.classList.add("hide-labels");
    for (const yaw of [home.yaw, -5]){ cam.yaw = yaw; F.draw(); for (let x = 4; x < node.clientWidth; x += 3) for (let y = 4; y < node.clientHeight; y += 3) seen.add(model.pick(x, y)); }
    out.missing = model.labels.map(l => l.id).filter(id => !seen.has(id)); out.textless = model.labels.map(l => l.id).filter(id => !OrganPage.get(`parts.${id}.ms`));
    /* nothing is cut off, in both views */
    out.cut = [];
    for (const view of ["whole", "home"]){
      press(`#${node.id}Cut${view}`);
      for (let pitch = -85; pitch <= 85; pitch += 17) for (let yaw = 0; yaw < 360; yaw += 30){
        Object.assign(cam, { yaw, pitch }); F.draw();
        if (model.meshes.some(m => { for (let i = 0; i < m.n; i++){ const x = m.sp[2 * i], y = m.sp[2 * i + 1]; if (x < 0 || y < 0 || x > node.clientWidth || y > node.clientHeight) return true; } })) out.cut.push([view, yaw, pitch].join());
      }
    }
    flat.classList.remove("hide-labels"); Object.assign(cam, home); F.draw();
    /* a paused figure isn't drawn again; one that lost its picture is */
    const g = node.getContext("2d"), clear = g.clearRect; let n = 0; g.clearRect = function(...a){ n++; return clear.apply(this, a); };
    F.tick(0, .1); F.tick(0, .1); out.idle = n; F.tick(0, .1);
    node.width = node.width; node.__fit(); F.tick(0, .1); out.refit = g.getImageData(0, 0, node.width, node.height).data.some(v => v); g.clearRect = clear;
    return out;
  }, name);
  assert.ok(r.faces > 1000 && r.faces <= 5000, name + " " + r.faces + " faces");
  if (page.viewportSize().width > 500) assert.deepEqual(r.missing, [], name + ": can't be picked");
  assert.deepEqual(r.textless, [], name + ": parts without text"); assert.deepEqual(r.cut, [], name + ": cut off");
  assert.equal(r.idle, 0, name + ": drawn again while paused"); assert.ok(r.refit, name + ": a new size leaves it blank");
};

async function muscle(width, scheme){
  const page = await open(width, scheme);
  await both(page, "mus3d");
  await page.evaluate(() => {
    const F = __muscles.mus3d, { model } = F;
    const box = part => {
      let x0 = 1e9, x1 = -1e9, r = 0;
      for (const m of model.meshes) if (m.part === part) for (let i = 0; i < m.n; i++){ const [x, y, z] = m.hp.subarray(3 * i, 3 * i + 3); x0 = Math.min(x0, x); x1 = Math.max(x1, x); r = Math.max(r, Math.hypot(y, z)); }
      return { x0, x1, r, volume: (x1 - x0) * r * r };
    };
    for (const view of ["whole", "home"]){
      press("#muscle3dCut" + view);
      const at = sl => { model.setPose(sl, 1); const e = model.edge; return { coat: box("epimysium"), belly: box("muscle"), tendon: box("tendon"), nerve: box("motornerve"), a: e([168, "a+"]) - e([168, "a"]), i: e([168, "a"]) - e([168, "z"]), whole: e([183, "z"]) - e([168, "z"]) }; };
      const long = at(2.85), short = at(2.3);
      check(Math.abs(short.coat.volume / long.coat.volume - 1) < 1e-4 && short.coat.r > long.coat.r * 1.1, "the muscle keeps its volume and thickens");
      check(Math.abs(short.a - long.a) < 1e-9 && short.i < long.i * .6 && Math.abs(short.whole / long.whole - 2.3 / 2.85) < 1e-9, "the I bands narrow and the A band doesn't");
      check(Math.abs(short.nerve.r - long.nerve.r) < .01, "the far end of the nerve moved");
      for (const s of [long, short]) check(s.coat.x0 < s.tendon.x0 + 75 && (view === "home" || (s.belly.x1 > s.tendon.x1 - 60 && s.belly.x1 < s.tendon.x1)), "the belly left its tendon");
    }
    /* what the controls of the page do to it */
    OrganPage.set({ phase: "sleep" });
    const now = () => { look(F); F.tick(.001, .001); const c = box("epimysium"), n = p => model.meshes.filter(m => m.part === p).length; return { long: c.x1 - c.x0, girth: Math.sqrt(c.volume), mito: n("mito"), cap: n("capillary") }; };
    const rest = now(), changed = (id, on) => { if ((document.getElementById(id).getAttribute("aria-pressed") === "true") !== on) press("#" + id); };
    const labelX = () => { F.model.invalidateLabels(); F.refresh(); return model.labels.find(l => l.id === "myofibril").x; };
    changed("crampB", true); check(now().long < rest.long * .88, "a cramp shortens it"); changed("stretchB", true); check(now().long > rest.long * .99, "stretching ends it"); changed("crampB", false);
    set("atpS", 0); check(now().long < rest.long * .88, "rigor"); set("atpS", 100);
    changed("mhB", true); check(now().long < rest.long * .88, "malignant hyperthermia"); changed("danB", true); check(now().long > rest.long * .99, "dantrolene"); changed("mhB", false);
    set("bedS", 60); const thin = now(); check(thin.girth < rest.girth * .92 && thin.mito < rest.mito, "bed rest"); set("bedS", 0);
    press("#trainChoice [data-v=endurance]"); const fit = now(); check(fit.mito > rest.mito && fit.cap > rest.cap, "endurance");
    press("#trainChoice [data-v=strength]"); check(now().girth > rest.girth * 1.03, "weights"); press("#trainChoice [data-v=none]");
  });
  /* labels follow the parts through a cramp */
  const moved = await page.evaluate(async () => {
    const F = __muscles.mus3d, x = () => F.model.labels.find(l => l.id === "myofibril").x, wait = () => new Promise(r => setTimeout(r, 60));
    const tick = async () => { for (let i = 0; i < 3; i++){ F.tick(.02, .02); await wait(); } };
    look(F); F.show(true); await wait(); await tick(); const before = x(); press("#crampB"); await tick(); return before - x();
  });
  assert.ok(moved > 12, "a label stayed behind " + moved);
  await page.close(); console.log("muscle", width, scheme, "passed");
}

async function sarcomere(width, scheme){
  const page = await open(width, scheme);
  await both(page, "ec3d");
  await page.evaluate(() => {
    const F = __muscles.ec3d, { model } = F, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const run = s => { for (let i = 0; i < s * 60; i++) __muscles.stepEc(1 / 60); model.setPose(2.85 + .55 * __muscles.E.off / 60, __muscles.E, 0, 9); F.draw(); };
    const long = part => model.meshes.filter(m => m.part === part).map(m => { const xs = [...m.hp].filter((_, i) => i % 3 === 0); return Math.max(...xs) - Math.min(...xs); });
    /* the lattice of the A band: the middle filament has six thin neighbours, and a thin one in its midst three thick */
    press("#sarcomere3dCutwhole");
    const axis = m => { let y = 0, z = 0; for (let i = 0; i < m.n; i++){ y += m.hp[3 * i + 1]; z += m.hp[3 * i + 2]; } return [y / m.n, z / m.n]; };
    const right = m => m.hp[0] > 0, thick = model.meshes.filter(m => m.part === "myosin").map(axis), thin = model.meshes.filter(m => m.part === "actin" && right(m)).map(axis);
    const near = (p, list) => list.filter(q => dist(p, q) < 27).length;
    check(near([0, 0], thin) === 6, "six thin around a thick one: " + near([0, 0], thin));
    check(thin.filter(p => dist(p, [0, 0]) < 27).every(p => near(p, thick) === 3), "three thick around a thin one");
    press("#sarcomere3dCuthome");
    const at = () => {
      const E = __muscles.E, half = Math.max(...model.meshes.filter(m => m.part === "zline").flatMap(m => [...m.hp].filter((_, i) => i % 3 === 0))) - 2.5;
      for (const m of model.bridges){ const r = Math.hypot(m.tip[1] - m.t[0], m.tip[2] - m.t[1]); check((E.heads[m.which].st !== "D") === (Math.abs(r - m.far) < .5), "a bound head ends on its thin filament, a free one short of it"); }
      for (const m of model.meshes) if (["actin", "myosin", "tropomyosin", "troponin", "titin", "crossbridge"].includes(m.part)) for (let i = 0; i < m.n; i++) check(Math.hypot(m.hp[3 * i + 1], m.hp[3 * i + 2]) < 63.5 && Math.abs(m.hp[3 * i]) < half + 3, m.part + " outside the reticulum");
      for (const l of long("actin")) check(Math.abs(l - 132) < .01, "thin filament " + l); for (const l of long("myosin")) check(Math.abs(l - 160) < .01, "thick filament " + l);
      return { length: half / 50, bound: E.heads.filter(h => h.st !== "D").length, th: E.state.th };
    };
    press("#stimChoice [data-v=off]"); run(12); const calm = at(); check(calm.length > 2.8 && calm.th < .05, "relaxed " + JSON.stringify(calm));
    press("#stimChoice [data-v=tetanus]"); run(15); const pull = at(); check(pull.length < 2.45 && pull.th > .2, "a tetanus shortens it " + JSON.stringify(pull));
    set("atpS", 0); run(15); press("#stimChoice [data-v=off]"); run(15); check(at().bound >= 6, "without ATP the heads stay bound"); set("atpS", 100);
    press("#mhB"); run(12); check(at().th > .5, "malignant hyperthermia pulls without an impulse"); press("#danB"); run(12); check(at().th < .1, "dantrolene stops it");
  });
  await page.close(); console.log("sarcomere", width, scheme, "passed");
}
try {
  await Promise.all([muscle(1240, "light"), muscle(390, "dark"), sarcomere(1240, "light"), sarcomere(390, "dark")]);
  assert.deepEqual(errors, []);
} finally { await browser.close(); }
