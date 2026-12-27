import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const read = path => readFile(new URL(path, import.meta.url), "utf8");

export async function checkThroat(browser, base, dir, timed = true) {
  // The model, the 2D figure and the texts are copies: a change on the page must reach the lab.
  const live = await read("../../organs/throat.html");
  for (const file of ["simulation.js", "reference.js"]) {
    const text = await read("../throat/" + file);
    const copy = text.slice(text.indexOf("/* copy */") + 11, text.indexOf("/* end of copy */"));
    assert(copy.length > 5000);
    for (const line of copy.split("\n")) assert(live.includes(line), file + ", not on the live page: " + line);
  }
  for (const [, words] of (await read("../throat/parts.js")).matchAll(/^    ("(?:[^"\\]|\\.)*")$/gm))
    assert(live.includes(words), "Text not on the live page: " + words);
  assert((await read("../throat/model.js")).length <= 60000);

  const page = await browser.newPage({ viewport: { width: 1250, height: 1150 } });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", e => errors.push(e.stack));
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto(base + "/throat/index.html?fixed");
  await page.waitForFunction(() => window.organ && organ.labels.some(l => l.shown));
  const settle = () => page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
  const capture = async name => { await settle(); await page.screenshot({ path: join(dir, "throat-" + name + ".png"), fullPage: true }); };
  const time = t => page.locator("#time").fill(String(t));
  const turn = (yaw, pitch) => page.evaluate(([yaw, pitch]) => { organ.cam.yaw = yaw; organ.cam.pitch = pitch; experiment.refresh(); }, [yaw, pitch]);
  const painted = () => page.evaluate(() => {
    const c = organ.node, p = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
    let n = 0;
    for (let i = 3; i < p.length; i += 4) if (p[i]) n++;
    return n;
  });
  const hits = () => page.evaluate(() => {
    const found = new Set();
    for (let x = 4; x < organ.node.clientWidth; x += 5) for (let y = 4; y < organ.node.clientHeight; y += 5) found.add(organ.pick(x, y));
    return [...found];
  });

  const full = await page.evaluate(() => {
    if (organ.low || !organ.cam || !["step", "draw", "focusPart", "pick"].every(k => typeof organ[k] === "function")) throw Error("API");
    return organ.faceCount;
  });
  assert(full > 0 && full <= 5000);
  assert(await painted() > 15000);
  console.log("throat", full, "faces cut open");
  await capture("default");

  /* the parts, by the mesh and by the list */
  await page.click('[data-layer="labels"]');
  const seen = await hits();
  for (const id of ["tongue", "softpalate", "palate", "pharynx", "epiglottis", "thyroidcart", "cricoid", "trachea", "vocalfolds", "ues", "oesophagus"]) assert(seen.includes(id), "Missing " + id);
  await page.click('[data-layer="labels"]');
  await page.locator('#parts button[value="epiglottis"]').press("Enter");
  assert.equal(await page.locator("#swallowFig .chosen").count(), 1);
  await page.locator("canvas").press("Escape");
  assert.equal(await page.locator("#parts [aria-pressed=true]").count(), 0);

  /* What is swallowed stays inside the throat, clear of the epiglottis, and the
     moving parts stay joined, through every swallow the controls allow. */
  const faults = await page.evaluate(() => {
    const out = [], states = []; let before = 0;
    for (const kind of Object.keys(BOLUS)) for (const age of [20, 30, 95]) for (const stroke of [false, true]) for (const thick of [false, true]) states.push({ kind, age, stroke, thick });
    for (const c of states) {
      const S = swallow({ ...DEFAULTS, ...c }, c.kind);
      for (let t = -2.6; t < 3; t += .04) {
        organ.setPose(S, swallowFrame(S, t, { velum: 0, back: 0, air: 0 }), t, c.kind);
        const at = JSON.stringify(c) + " at " + t.toFixed(2), b = organ.bolus;
        const fail = (what, by) => out.push(what + " by " + by.toFixed(1) + ", " + at);
        if (b && organ.pose.bolus[0] > .4) for (let v = 0; v <= 8; v++) for (let h = 0; h < 12; h++) {
          const V = Math.PI * v / 8, H = Math.PI * h / 6;
          const x = b.x + b.rx * Math.sin(V) * Math.cos(H), y = b.y - b.ry * Math.cos(V), s = Math.abs(b.off + b.rs * Math.sin(V) * Math.sin(H));
          const p = organ.throatAt(Math.min(y, 362)), q = organ.tubeAt(y);
          const inThroat = y > 362 ? 99 : Math.max(s - p.wide, x - (p.front + (p.back - p.front) * organ.round(s, p.wide)));
          const inTube = y < 356 ? 99 : (Math.hypot((x - q.x) / q.deep, s / q.wide) - 1) * q.deep;
          if (Math.min(inThroat, inTube) > 1.5) fail(`Bolus outside (${[x, y, s, b.off, b.rx, b.rs, p.wide, p.back, q.x, q.deep, q.wide].map(Math.round)})`, Math.min(inThroat, inTube));
        }
        // It travels without jumps, and is past the larynx before the sphincter shuts.
        const step = organ.pose.bolus[0] - (t > -2.59 ? before : 0);
        before = organ.pose.bolus[0];
        if (step > .1 || step < -.001) fail("Bolus jumps", step);
        if (b && c.kind === "solid" && b.off) fail("Bread splits", b.off);
        if (b) for (let i = 0; i <= 10; i++) {
          const e = organ.epiglottis(i / 10);
          if (((e.y - b.y) / (b.ry + 1)) ** 2 + ((e.x - b.x) / (b.rx + 1)) ** 2 < 1 && b.off - b.rs < e.w - 3) fail("Bolus in the epiglottis", e.w - b.off + b.rs);
        }
        // The soft palate and tonsils stay inside the walls, the hyoid outside them.
        for (const m of organ.meshes) if (["softpalate", "tonsils", "hyoid"].includes(m.part)) for (let i = 0; i < m.n; i++) {
          const s = Math.abs(m.hp[3 * i]), y = 270 - m.hp[3 * i + 1], x = 215 - m.hp[3 * i + 2], p = organ.throatAt(y);
          if (m.part === "hyoid" ? x > p.front && s < p.wide + 3 : x > p.front && (s > p.wide || x > p.front + (p.back - p.front) * organ.round(s, p.wide) + .5)) { fail(`${m.part} through the wall (${[x, y, s, p.front, p.back, p.wide].map(Math.round)})`, 1); break; }
        }
        const tip = organ.epiglottis(1), wall = organ.throatAt(tip.y);
        if (tip.x > wall.back) fail("Epiglottis through the back wall", tip.x - wall.back);
        if (organ.pose.velum === 1) { const seal = organ.throatAt(142).back - mix(VEL_REST, VEL_UP, 1)[4][0]; if (seal < 0 || seal > 14) fail("Soft palate seal", seal); }
      }
    }
    experiment.refresh();
    return { all: out.length, some: out.filter((_, i) => i % Math.ceil(out.length / 12) === 0) };
  });
  assert.equal(faults.all, 0, JSON.stringify(faults, null, 1));

  /* the physiology: what each control does to the shape and the readings */
  const pose = () => page.evaluate(() => ({ ...organ.pose, late: Math.max(0, result.gap), pas: result.pas, off: organ.bolus?.off, valve: organ.tubeAt(380 - 12 * organ.pose.larynx).deep }));
  await time(-2.6);
  const rest = await pose();
  assert(rest.larynx === 0 && rest.epi === 0 && rest.valve < 1.5);
  await capture("rest");
  await time(-.5); await capture("oral");
  await time(.35);
  const mid = await pose();
  assert(mid.larynx === 1 && mid.epi === 1 && mid.velum === 1 && mid.valve > 5 && mid.off > 10 && mid.pas === 1);
  await capture("healthy-0.35");
  const colour = () => page.evaluate(() => organ.meshes.find(m => m.part === "bolus").palette[0].join());
  const water = await colour();
  await page.selectOption("select", "solid"); await time(.35);
  assert(await page.evaluate(() => organ.bolus.off === 0) && await colour() !== water);
  // The timeline's first bar ends when the bread has passed the top valve.
  assert(await page.evaluate(() => {
    const bar = document.querySelector("#trace rect:not(#late)"), end = +bar.getAttribute("x") + +bar.getAttribute("width");
    return Math.abs(end - tx(result.tU1)) < .1 && Math.abs(swallowFrame(result, result.tU1, {}).bolus[0] - .92) < .01;
  }));
  await capture("bread");
  await page.selectOption("select", "w5"); await time(.35);
  assert(await colour() === water);
  await turn(180, 0); await page.click('[data-view="whole"]'); await capture("whole-back");
  await turn(-40, 25); await capture("whole-oblique");
  await page.click('[data-view="open"]'); await turn(0, 5); await capture("open-front");
  await turn(-30, 65); await capture("open-above");
  await page.click("#home");
  await page.check("#compare"); await page.check("#stroke"); await settle();
  // A label moves with the part it names.
  const anchor = () => page.evaluate(() => organ.labels.find(l => l.id === "softpalate").y);
  const raised = await anchor();
  await time(-.3); await settle();
  assert(await anchor() > raised + 5, "The soft palate's label stayed behind");
  const late = await pose();
  assert(late.pas === 8 && late.late > 1 && late.epi === 0 && late.asp > 0);
  assert((await page.locator(".metrics").innerText()).includes("Healthy"));
  assert.equal(await page.locator("#late").count(), 1);
  await capture("stroke-late");
  await page.check("#thick");
  assert((await pose()).pas < 8);
  await page.uncheck("#stroke"); await page.uncheck("#thick"); await page.check("#choke"); await time(0);
  assert(await page.evaluate(() => organ.pose.lump === true && !organ.bolus));
  await capture("choking");
  await page.click(".experiment header button");
  assert(await page.evaluate(() => !P.choke && !experiment.compare && organ.open && organ.pose.larynx === 0));

  /* A full turn from four heights, cut open and whole, through the swallow. Look at these sheets after a change of shape. */
  for (const view of ["open", "whole"]) for (const [t, kind, ill] of [[-2.6, "w5"], [-.3, "w5"], [.4, "w5"], [.6, "w5"], [.5, "solid"], [-.3, "w5", "stroke"], [0, "w5", "choke"]]) {
    const sheet = await page.evaluate(([view, t, kind, ill]) => {
      document.querySelector("select").value = kind;
      for (const id of ["stroke", "choke"]) document.getElementById(id).checked = id === ill;
      document.querySelector(`[data-view=${view}]`).click();
      organ.cam.labels = false;
      const time = document.querySelector("#time"), c = document.createElement("canvas"), g = c.getContext("2d"), W = 330;
      time.value = t; experiment.refresh();
      c.width = 8 * W; c.height = 4 * W;
      g.fillStyle = "#f8f5f1"; g.fillRect(0, 0, c.width, c.height); g.fillStyle = "#000"; g.font = "20px sans-serif";
      [0, 35, -35, 75].forEach((pitch, row) => {
        for (let k = 0; k < 8; k++) {
          organ.cam.yaw = k * 45; organ.cam.pitch = pitch;
          organ.step(0, 0); organ.draw();
          const n = organ.node;
          g.drawImage(n, (n.width - n.height) / 2, 0, n.height, n.height, k * W, row * W, W, W);
          g.fillText(k * 45 + " / " + pitch, k * W + 6, row * W + 22);
        }
      });
      organ.cam.labels = true;
      return c.toDataURL();
    }, [view, t, kind, ill]);
    await writeFile(join(dir, `throat-turn-${view}-${ill || kind}-${t}.png`), Buffer.from(sheet.split(",")[1], "base64"));
  }
  await page.click(".experiment header button");
  await page.selectOption("select", "w5");

  /* camera, dark colours, export size */
  for (const [name, yaw] of [["Front", 0], ["Left", -90], ["Right", 90], ["Back", 180]]) {
    await page.getByRole("button", { name, exact: true }).click();
    assert.equal(await page.evaluate(() => organ.cam.yaw), yaw);
  }
  await page.click('[data-layer="spin"]');
  await page.waitForFunction(() => organ.cam.yaw !== 180);
  await page.click("#home");
  const yaw = await page.evaluate(() => organ.cam.yaw);
  await page.locator("canvas").press("ArrowRight");
  assert.equal(await page.evaluate(() => organ.cam.yaw), yaw + 12);
  await page.click("#home");
  await page.emulateMedia({ colorScheme: "dark" });
  await time(.35); await capture("dark");
  assert(await page.evaluate(() => {
    const c = organ.node, h = c.height;
    window.__exportDpr = 2; c.__fit(); organ.draw();
    const ok = c.height === 2 * h;
    delete window.__exportDpr; c.__fit(); organ.draw();
    return ok;
  }));
  await page.emulateMedia({ colorScheme: "light" });

  /* Both views keep one clock. Play it from the start through the squeeze. */
  await page.click("#again"); await page.click("#play");
  await page.waitForFunction(() => organ.pose.t > -2);
  await page.click("#play");
  if (timed) {
    const session = await page.context().newCDPSession(page);
    for (const rate of [1, 4]) {
      await session.send("Emulation.setCPUThrottlingRate", { rate });
      const ms = await page.evaluate(() => {
        function run(n) {
          swT = -.2;
          const start = performance.now();
          for (let i = 0; i < n; i++) { if (i % 10 === 0) organ.cam.yaw += 2; organ.step(1 / 60, 1 / 60); organ.draw(); }
          return (performance.now() - start) / n;
        }
        run(40);
        return run(160);
      });
      console.log("throat", rate + "x", ms.toFixed(2), "ms/frame while swallowing");
      assert(ms <= (rate === 1 ? 4 : 12));
    }
    await session.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  }

  /* a phone with Reduce motion */
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(base + "/throat/index.html");
  await page.waitForFunction(() => window.organ && organ.labels.some(l => l.shown));
  await capture("phone");
  assert(await page.locator('[data-layer="spin"]').isDisabled());
  assert(await page.evaluate(n => organ.low && organ.faceCount < n && document.documentElement.scrollWidth <= innerWidth && document.querySelector("#play").textContent === "Play", full));
  await page.evaluate(() => { const draw = organ.draw; window.framesDrawn = 0; organ.draw = () => { framesDrawn++; draw(); }; document.querySelector("#play").click(); });
  await page.waitForFunction(() => framesDrawn >= 3);
  await page.evaluate(() => { organ.node.style.transform = "translateY(200vh)"; });
  await page.waitForTimeout(250);
  const before = await page.evaluate(() => framesDrawn);
  await page.waitForTimeout(200);
  assert.equal(await page.evaluate(() => framesDrawn), before);
  assert.deepEqual(errors, []);
  await page.close();
}
