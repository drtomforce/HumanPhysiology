import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const read = path => readFile(new URL(path, import.meta.url), "utf8");

export async function checkMuscles(browser, base, dir, timed = true) {
  // The models, the 2D figures and the texts are copies: a change on the page must reach the lab.
  const live = await read("../../organs/muscles.html");
  for (const file of ["simulation.js", "reference.js"]) {
    const text = await read("../muscles/" + file);
    const copy = text.slice(text.indexOf("/* copy */") + 11, text.indexOf("/* end of copy */"));
    assert(copy.length > 5000);
    for (const line of copy.split("\n")) assert(live.includes(line), file + ", not on the live page: " + line);
  }
  for (const [, words] of (await read("../muscles/parts.js")).matchAll(/^    ("(?:[^"\\]|\\.)*")/gm))
    assert(live.includes(words), "Text not on the live page: " + words);
  const stage = (await read("../muscles/stage.js")).length;
  for (const file of ["model.js", "sarcomere.js"]) assert(stage + (await read("../muscles/" + file)).length <= 60000);

  // The two pages don't share anything, so they are checked side by side. Timing comes after, alone.
  const errors = [];
  const open = async file => {
    const page = await browser.newPage({ viewport: { width: 1250, height: 1150 } });
    page.setDefaultTimeout(8000);
    page.on("pageerror", e => errors.push(file + ": " + e.stack));
    page.on("console", m => { if (m.type() === "error") errors.push(file + ": " + m.text()); });
    await page.goto(base + "/muscles/" + file + "?fixed");
    await page.waitForFunction(() => window.organ && organ.labels.some(l => l.shown));
    return page;
  };
  const [whole, close] = await Promise.all([open("index.html"), open("closeup.html")]);
  const outcome = await Promise.allSettled([checkMuscle(whole, dir), checkSarcomere(close, dir)]);
  for (const o of outcome) if (o.status === "rejected") throw o.reason;
  if (timed) for (const [name, page] of [["muscle", whole], ["sarcomere", close]]) await time(name, page);
  await Promise.all([phone(whole, base, "index.html", dir), phone(close, base, "closeup.html", dir)]);
  assert.deepEqual(errors, []);
  await Promise.all([whole.close(), close.close()]);
}

const settle = page => page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
async function capture(page, dir, name) {
  await settle(page);
  await page.screenshot({ path: join(dir, "muscles-" + name + ".png"), fullPage: true });
}
const run = (page, seconds) => page.evaluate(s => { for (let i = 0; i < s * 60; i++) organ.advance(1 / 60); experiment.refresh(); }, seconds);
const set = (page, id, v) => page.locator("#" + id).fill(String(v));

// What both pages must do.
async function common(page, dir, name, parts, first) {
  const full = await page.evaluate(() => {
    if (organ.low || !organ.cam || !["step", "draw", "focusPart", "pick"].every(k => typeof organ[k] === "function")) throw Error("API");
    return organ.faceCount;
  });
  assert(full > 0 && full <= 5000);
  console.log("muscles", name, full, "faces cut open");
  await capture(page, dir, name + "-default");
  assert(await page.evaluate(() => {
    const c = organ.node, p = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
    let n = 0;
    for (let i = 3; i < p.length; i += 4) if (p[i]) n++;
    return n > 15000;
  }));
  await page.click('[data-layer="labels"]');
  const seen = await page.evaluate(() => {
    const found = new Set();
    for (const yaw of [organ.cam.yaw, -5]) {
      organ.cam.yaw = yaw; organ.step(0, 0); organ.draw();
      for (let x = 4; x < organ.node.clientWidth; x += 3) for (let y = 4; y < organ.node.clientHeight; y += 3) found.add(organ.pick(x, y));
    }
    return [...found];
  });
  for (const id of parts) assert(seen.includes(id), name + ", can't be picked: " + id);
  await page.click('[data-layer="labels"]');
  await page.click("#home");
  await page.locator(`#parts button[value="${first}"]`).press("Enter");
  assert(await page.locator("main svg .chosen").count() > 0);
  await page.locator("canvas").press("Escape");
  assert.equal(await page.locator("#parts [aria-pressed=true]").count(), 0);

  for (const [title, yaw] of [["Front", 0], ["Left", -90], ["Right", 90], ["Back", 180]]) {
    await page.getByRole("button", { name: title, exact: true }).click();
    assert.equal(await page.evaluate(() => organ.cam.yaw), yaw);
  }
  await page.click('[data-layer="spin"]');
  await page.waitForFunction(() => organ.cam.yaw !== 180);
  await page.click("#home");
  const yaw = await page.evaluate(() => organ.cam.yaw);
  await page.locator("canvas").press("ArrowRight");
  assert.equal(await page.evaluate(() => organ.cam.yaw), yaw + 12);
  await page.click("#home");
  // Nothing that is named may be missing after a change between the views.
  for (const view of ["whole", "open"]) { await page.click(`[data-view=${view}]`); await settle(page); }
  await page.emulateMedia({ colorScheme: "dark" });
  await capture(page, dir, name + "-dark");
  await page.emulateMedia({ colorScheme: "light" });
  assert(await page.evaluate(() => {
    const c = organ.node, h = c.height;
    window.__exportDpr = 2; c.__fit(); organ.draw();
    const ok = c.height === 2 * h;
    delete window.__exportDpr; c.__fit(); organ.draw();
    // A new fit wipes the canvas. The next picture must not be skipped, even at the same size.
    const inked = () => c.getContext("2d").getImageData(0, 0, c.width, c.height).data.some(v => v);
    organ.draw(); c.__fit(); organ.draw();
    return ok && inked();
  }));
}

// A full turn from five heights. Look at these sheets after a change of shape.
async function sheet(page, dir, name) {
  const image = await page.evaluate(() => {
    const c = document.createElement("canvas"), g = c.getContext("2d"), W = 330, H = 236, home = { ...organ.cam };
    organ.cam.labels = false;
    c.width = 8 * W; c.height = 5 * H;
    g.fillStyle = "#f8f5f1"; g.fillRect(0, 0, c.width, c.height); g.fillStyle = "#000"; g.font = "16px sans-serif";
    [0, 35, -35, 75, -75].forEach((pitch, row) => {
      for (let k = 0; k < 8; k++) {
        organ.cam.yaw = k * 45; organ.cam.pitch = pitch;
        organ.step(0, 0); organ.draw();
        g.drawImage(organ.node, k * W, row * H, W, H);
        g.fillText(k * 45 + " / " + pitch, k * W + 6, row * H + 18);
      }
    });
    Object.assign(organ.cam, home); experiment.refresh();
    return c.toDataURL();
  });
  await writeFile(join(dir, `muscles-turn-${name}.png`), Buffer.from(image.split(",")[1], "base64"));
}

// Fully stretched out, the model stays inside the picture from wherever it is seen.
const cutOff = page => page.evaluate(() => {
  const home = { ...organ.cam }, w = organ.node.clientWidth, h = organ.node.clientHeight, out = [];
  organ.cam.labels = false;
  for (let pitch = -85; pitch <= 85; pitch += 17) for (let yaw = 0; yaw < 360; yaw += 30) {
    organ.cam.yaw = yaw; organ.cam.pitch = pitch; organ.draw();
    for (const m of organ.meshes) for (let i = 0; i < m.n; i++) {
      const x = m.sp[2 * i], y = m.sp[2 * i + 1];
      if (x < 0 || x > w || y < 0 || y > h) { out.push(yaw + "/" + pitch); i = m.n; }
    }
  }
  Object.assign(organ.cam, home); experiment.refresh();
  return [...new Set(out)];
});

async function checkMuscle(page, dir) {
  await common(page, dir, "muscle", ["muscle", "tendon", "epimysium", "fascicle", "perimysium", "spindle", "gto", "motornerve", "fibre", "endomysium",
    "capillary", "sarcolemma", "nuclei", "satellite", "mito", "myofibril", "ttubule", "sr", "zline", "aband", "iband"], "myofibril");

  /* The volume stays the same, the A bands keep their length, and what lies inside stays inside. */
  for (const view of ["open", "whole"]) {
    await page.click(`[data-view=${view}]`);
    const at = sl => page.evaluate(sl => {
      organ.setPose(sl, 1);
      const box = part => {
        let x0 = 1e9, x1 = -1e9, r = 0;
        for (const m of organ.meshes) if (m.part === part) for (let i = 0; i < m.n; i++) {
          const [x, y, z] = m.hp.subarray(3 * i, 3 * i + 3);
          x0 = Math.min(x0, x); x1 = Math.max(x1, x); r = Math.max(r, Math.hypot(y, z));
        }
        return { x0, x1, r, volume: (x1 - x0) * r * r };
      };
      return { coat: box("epimysium"), belly: box("muscle"), tendon: box("tendon"), nerve: box("motornerve"), fibril: box("myofibril"),
        a: organ.edge([168, "a+"]) - organ.edge([168, "a"]), i: organ.edge([168, "a"]) - organ.edge([168, "z"]), sarcomere: organ.edge([183, "z"]) - organ.edge([168, "z"]) };
    }, sl);
    const long = await at(2.85), short = await at(2.3);
    assert(Math.abs(short.coat.volume / long.coat.volume - 1) < 1e-4 && short.coat.r > long.coat.r * 1.1);
    assert(Math.abs(short.a - long.a) < 1e-9 && short.i < long.i * .6, "The I bands narrow and the A band doesn't");
    assert(Math.abs(short.sarcomere / long.sarcomere - 2.3 / 2.85) < 1e-9);
    assert(Math.abs(short.nerve.r - long.nerve.r) < .01, "The far end of the nerve moved");
    for (const s of [long, short]) assert(s.coat.x0 < s.tendon.x0 + 75, "The belly left its tendon");
    if (view === "whole") for (const s of [long, short]) assert(s.belly.x1 > s.tendon.x1 - 60 && s.belly.x1 < s.tendon.x1, "The belly left its second tendon");
    await page.evaluate(() => organ.setPose(2.85, 1));
    assert.deepEqual(await cutOff(page), [], "The muscle is cut off");
    await sheet(page, dir, view);
  }
  await page.click('[data-view="open"]');

  /* the physiology: what each control does to the shape and the readings */
  const now = () => page.evaluate(() => ({ k: organ.shortening, g: organ.girth, act: organ.act, says: document.querySelector("output").textContent,
    mito: organ.meshes.filter(m => m.part === "mito").length, capillaries: organ.meshes.filter(m => m.part === "capillary").length, gly: organ.glycogen }));
  await page.selectOption("select", "sleep");
  const asleep = await now();
  assert(asleep.k > .99 && asleep.says === "Relaxed");
  await page.selectOption("select", "exercise");
  // One stride shortens the muscle and lets it out again.
  const stride = await page.evaluate(() => { const all = []; for (let i = 0; i < 45; i++) { organ.advance(1 / 60); all.push(organ.shortening); } return [Math.min(...all), Math.max(...all)]; });
  assert(stride[0] < .87 && stride[1] > .95, stride.join());
  const label = () => page.evaluate(() => { organ.cam.spin = false; const l = organ.labels.find(l => l.id === "aband"); organ.step(0, 0); organ.draw(); return l.x; });
  await page.selectOption("select", "sleep"); await settle(page);
  const before = await label();
  await page.check("#cramp"); await settle(page);
  const crampX = await label(), cramped = await now();
  assert(cramped.k < .85 && crampX < before - 20, "A label stayed behind");
  await capture(page, dir, "cramp");
  await page.check("#stretch");
  assert((await now()).k > .99);
  await page.uncheck("#cramp");
  assert(await page.locator("#stretch").isDisabled());
  await set(page, "atp", 0);
  assert.equal((await now()).says, "Locked");
  await set(page, "atp", 100);
  await page.check("#mh");
  assert((await now()).k < .87);
  await page.check("#dan");
  assert((await now()).k > .99);
  await page.uncheck("#mh");
  await page.check("#compare");
  await set(page, "bed", 60);
  const thin = await now();
  assert(thin.g < asleep.g * .92 && thin.mito < asleep.mito);
  assert((await page.locator(".metrics").innerText()).includes("Healthy"));
  await capture(page, dir, "bed-rest");
  await set(page, "bed", 0);
  await page.selectOption("#train", "endurance");
  const fit = await now();
  assert(fit.mito > asleep.mito && fit.capillaries > asleep.capillaries && fit.gly > asleep.gly);
  await page.selectOption("#train", "strength");
  assert((await now()).g > asleep.g * 1.03);
  await capture(page, dir, "strength");
  await set(page, "atp", 20);
  assert((await page.locator("#link").getAttribute("href")).startsWith("closeup.html?atp=20"));
  await page.click(".experiment header button");
  assert(await page.evaluate(() => P.atp === 100 && P.train === "none" && !experiment.compare && organ.open));
}

async function checkSarcomere(page, dir) {
  await common(page, dir, "sarcomere", ["zline", "mline", "actin", "tropomyosin", "troponin", "myosin", "crossbridge", "titin", "sr", "ryr1", "serca", "ttubule"], "actin");
  const look = () => page.evaluate(() => {
    const long = part => organ.meshes.filter(m => m.part === part).map(m => { const xs = [...m.hp].filter((_, i) => i % 3 === 0); return Math.max(...xs) - Math.min(...xs); });
    const bad = [];
    for (const m of organ.bridges) {
      // A bound head ends on its thin filament. A free one ends short of it.
      const r = Math.hypot(m.tip[1] - m.t[0], m.tip[2] - m.t[1]), bound = E.heads[m.which].st !== "D";
      if (bound !== Math.abs(r - m.far) < .5) bad.push([m.which, r, m.far, E.heads[m.which].st]);
    }
    // Everything between the filaments stays inside the reticulum.
    const out = organ.meshes.filter(m => ["actin", "myosin", "tropomyosin", "troponin", "titin", "crossbridge"].includes(m.part)).filter(m => {
      for (let i = 0; i < m.n; i++) if (Math.hypot(m.hp[3 * i + 1], m.hp[3 * i + 2]) > 63.5 || Math.abs(m.hp[3 * i]) > organ.half + 3) return true;
    }).map(m => m.part);
    return { bad, out, actin: long("actin"), myosin: long("myosin"), half: organ.half, sl: lengthNow(), roll: organ.roll, says: document.querySelector("output").textContent,
      bound: E.heads.filter(h => h.st !== "D").length, force: ecNow().force, att: ecNow().att };
  });
  // Let the heads finish the movement they are in, without a new change of state.
  const rest = () => page.evaluate(() => { organ.setPose(lengthNow(), E, 0, 9); organ.step(0, 0); organ.draw(); });
  const check = async () => {
    await rest();
    const s = await look();
    assert.deepEqual(s.bad, [], "Heads and thin filaments");
    assert.deepEqual(s.out, [], "Outside the reticulum");
    assert(Math.abs(s.half * 2 / 100 - s.sl) < 1e-9);
    for (const l of s.actin) assert(Math.abs(l - 132) < .01, "Thin filament " + l);
    for (const l of s.myosin) assert(Math.abs(l - 160) < .01, "Thick filament " + l);
    return s;
  };
  await page.selectOption("select", "off"); await run(page, 12);
  const relaxed = await check();
  assert(relaxed.roll < .05 && relaxed.sl > 2.8 && relaxed.says === "Relaxed");
  await capture(page, dir, "relaxed"); assert.deepEqual(await cutOff(page), [], "The sarcomere is cut off"); await sheet(page, dir, "sarcomere-long");
  await page.selectOption("select", "tetanus"); await run(page, 15);
  const pulling = await check();
  assert(pulling.roll > .2 && pulling.sl < 2.45 && pulling.force > .5 && pulling.says === "Pulling", JSON.stringify(pulling));
  await capture(page, dir, "tetanus"); await sheet(page, dir, "sarcomere-short");
  await page.click('[data-view="whole"]'); await sheet(page, dir, "sarcomere-whole"); await page.click('[data-view="open"]');
  // Without ATP the heads stay bound after the impulses stop.
  await set(page, "atp", 0); await run(page, 15);
  await page.selectOption("select", "off"); await run(page, 15);
  const rigor = await check();
  assert(rigor.att > .8 && rigor.bound >= 6 && rigor.says === "Locked", JSON.stringify(rigor));
  await capture(page, dir, "rigor");
  assert(await page.evaluate(() => organ.labels.find(l => l.id === "crossbridge").shown), "The stuck heads have no label");
  await set(page, "atp", 100);
  // Malignant hyperthermia pulls without an impulse. Dantrolene stops it.
  await page.check("#mh"); await run(page, 12);
  const storm = await check();
  assert(storm.roll > .5 && storm.force > .5);
  await capture(page, dir, "hyperthermia");
  await page.check("#dan"); await run(page, 12);
  assert((await check()).roll < .1);
  await page.uncheck("#mh"); await page.check("#compare");
  assert((await page.locator(".metrics").innerText()).includes("Healthy"));
  await page.click(".experiment header button");
  assert(await page.evaluate(() => P.atp === 100 && !P.mh && V.stim === "tetanus" && organ.open));
  assert((await page.locator("#link").getAttribute("href")).startsWith("index.html?atp=100"));
}

export async function time(name, page) {
  await page.bringToFront();
  await page.click("#home");
  const session = await page.context().newCDPSession(page);
  for (const rate of [1, 4]) {
    await session.send("Emulation.setCPUThrottlingRate", { rate });
    const ms = await page.evaluate(() => {
      function go(n) {
        const start = performance.now();
        for (let i = 0; i < n; i++) { if (i % 10 === 0) organ.cam.yaw += 2; organ.step(1 / 60, 1 / 60); organ.draw(); }
        return (performance.now() - start) / n;
      }
      go(40);
      return go(160);
    });
    console.log("muscles", name, rate + "x", ms.toFixed(2), "ms/frame while working");
    assert(ms <= (rate === 1 ? 4 : 12));
  }
  await session.send("Emulation.setCPUThrottlingRate", { rate: 1 });
}

/* a phone with Reduce motion */
async function phone(page, base, file, dir) {
  const full = await page.evaluate(() => organ.faceCount);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(base + "/muscles/" + file);
  await page.waitForFunction(() => window.organ && organ.labels.some(l => l.shown));
  await capture(page, dir, "phone-" + file.split(".")[0]);
  assert(await page.locator('[data-layer="spin"]').isDisabled());
  assert(await page.evaluate(n => organ.low && organ.faceCount < n && document.documentElement.scrollWidth <= innerWidth && document.querySelector("#play").textContent === "Play", full));
  await page.locator("canvas").scrollIntoViewIfNeeded();
  await page.evaluate(() => { const draw = organ.draw; window.framesDrawn = 0; organ.draw = () => { framesDrawn++; draw(); }; document.querySelector("#play").click(); });
  await page.waitForFunction(() => framesDrawn >= 3);
  await page.evaluate(() => { organ.node.style.transform = "translateY(300vh)"; });
  await page.waitForTimeout(250);
  const before = await page.evaluate(() => framesDrawn);
  await page.waitForTimeout(200);
  assert.equal(await page.evaluate(() => framesDrawn), before);
}
