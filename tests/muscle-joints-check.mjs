#!/usr/bin/env node
/* Headless check of the Levers section of the muscles page: the biceps, pectoralis major and quadriceps in 3D.
     node tests/muscle-joints-check.mjs
   - the renderer is the same code as the first part of the 3D FIGURE JS block of the pancreas page;
   - Simple and Full, on a desktop and a phone: the other sections show the panels they always did, the new one shows its
     figure, controls and inspector, and nothing raises an error;
   - physics: the moments balance at every angle, lifting takes more units than holding and lowering fewer, and training,
     bed rest and failing junctions set elsewhere on the page change the share at work;
   - anatomy through the whole range: tendons stay on their bones, the bellies keep their volume, the radius crosses the ulna
     with the palm down, the chest muscle stays clear of the ribs and the arm, and the kneecap clear of the bones, under its tendon;
   - playing, repeating, stopping by hand, reduced motion; camera buttons, keys, taps and the part list;
   - the view survives a settings file and a link, each muscle exports, and "Reset all" restores the opening state;
   - a frame stays within the mesh budget. */
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright");
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pancreas = await readFile(join(root, "organs/pancreas.html"), "utf8"), muscles = await readFile(join(root, "organs/muscles.html"), "utf8");
const part = (html, from, to) => { const a = html.indexOf("\n", html.indexOf(from)), b = html.indexOf(to, a); assert.ok(a > 0 && b > a, from); return html.slice(a, b); };
assert.ok(part(muscles, "/* ===== 3D RENDERER JS · BEGIN", "/* ===== 3D RENDERER JS · END") === part(pancreas, "/* ===== 3D FIGURE JS · BEGIN", "/* A figure drawn in 2D (the page"), "the 3D renderer differs from the pancreas page's");

const server = createServer(async (req, res) => {
  try { const body = await readFile(join(root, normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)))); res.writeHead(200, { "content-type": "text/html; charset=utf-8" }); res.end(body); }
  catch(e){ res.writeHead(404); res.end(); }
}).listen(0, "127.0.0.1");
await new Promise(r => server.once("listening", r));
const url = `http://127.0.0.1:${server.address().port}/organs/muscles.html`;
const browser = await chromium.launch();

async function open(width, view, motion = "no-preference", link = url){
  const page = await browser.newPage({ viewport: { width, height: 900 }, isMobile: width < 500, hasTouch: width < 500, reducedMotion: motion }), errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.addInitScript(v => localStorage.setItem("hp.guide", JSON.stringify({ seen: true, view: v })), view);
  await page.goto(link); await page.waitForTimeout(400);
  return { page, errors };
}
const fig = page => page.locator("#jointFig");
const toFig = async page => { await fig(page).evaluate(n => n.scrollIntoView({ block: "center", behavior: "instant" })); await page.waitForTimeout(250); };
const J = page => page.evaluate(() => structuredClone(__muscles.V.joint));
const click = (page, sel) => page.locator(sel).evaluate(n => n.click());

/* what each section shows at first */
async function opening(width, view){
  const { page, errors } = await open(width, view), at = `${view} ${width}: `;
  const count = () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll("[data-section]")].map(s => [s.id, [...s.querySelectorAll(".panel")].filter(n => !n.closest("[hidden]") && n.offsetWidth).length])));
  const first = await count();
  const full = { anatomy: 3, contraction: 6, recruitment: 6, energy: 5, joints: 3 };
  if (view === "full") for (const [id, n] of Object.entries(full)) assert.equal(first[id], n, at + id);
  assert.equal(first.joints, 3, at + "the figure, its controls and the inspector are open");
  assert.equal(await page.locator("#jointChoice [role=radio]").count(), 3, at + "one switch between the muscles");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), at + "nothing sticks out sideways");
  await toFig(page);
  for (const [id, budget] of [["biceps", 5000], ["pectoral", 5000], ["quadriceps", 5000]]){
    await click(page, `#jointChoice [data-v=${id}]`); await page.waitForTimeout(150);
    const r = await page.evaluate(id => { const m = __muscles.jointFig.models[id], g = m.node.getContext("2d").getImageData(0, 0, m.node.width, m.node.height).data; let ink = 0; for (let i = 3; i < g.length; i += 4) if (g[i]) ink++; return { faces: m.faces(), ink: ink / (g.length / 4), shown: m.labels.filter(l => l.shown).length }; }, id);
    assert.ok(r.faces < budget && r.ink > .05 && r.shown >= 5, `${at}${id} ${JSON.stringify(r)}`);
    assert.deepEqual(await page.evaluate(() => ["curlCtl", "pecCtl", "quadCtl", "kneeLever"].filter(i => document.getElementById(i).offsetWidth)), { biceps: ["curlCtl"], pectoral: ["pecCtl"], quadriceps: ["quadCtl", "kneeLever"] }[id], at + id + " controls");
  }
  await click(page, "[data-alt-scen-toggle]"); await click(page, '[data-alt-scen="mg"]'); await page.waitForTimeout(300);
  await click(page, "[data-alt-reset]"); await page.waitForFunction(() => !document.documentElement.classList.contains("gx-focus"));
  assert.deepEqual(await count(), first, at + "Reset all restores the panels");
  assert.equal((await J(page)).muscle, "biceps", at + "Reset all restores the muscle");
  assert.deepEqual(errors, [], at + "page errors");
  await page.close();
}

async function model(width){
  const { page, errors } = await open(width, "full");
  await page.evaluate(() => {
    const check = (v, m) => { if (!v) throw Error(m); }, { models } = __muscles.jointFig, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), end = m => [...m.hp.slice(-3)];
    const well = { mass: 1, strength: 1, fresh: 1 };
    /* the biceps */
    {
      const m = models.biceps, mesh = id => m.meshes.find(x => x.part === id), cord = mesh("bicepsTendon"), arms = { up: [], down: [] };
      for (const palm of ["up", "down"]){
        const volume = {}, before = { bicepsShort: 0, bicepsLong: 0 };
        for (let at = 0; at <= 130; at++){
          const s = m.pose({ move: "hold", at, load: 3, palm }, well), r = mesh("radius"), wrist = end(r), u = mesh("ulna");
          arms[palm].push(s.arm);
          check(s.arm > 0 && Math.abs(s.arm * s.force - 3 * 9.81 * s.reach) < 1e-6, "moment");
          check(Math.hypot(...u.hp.slice(0, 3)) < 2.2, "ulna left the elbow");
          check((wrist[2] > end(u)[2]) === (palm === "up"), "the radius must cross the ulna");
          check(dist(end(cord), [0, 1, 2].map(i => r.hp[i] + (wrist[i] - r.hp[i]) / 6)) < 1, "insertion outside the radius");
          for (const id of ["bicepsShort", "bicepsLong"]){
            const [rootCord, belly] = m.meshes.filter(x => x.part === id), half = 3 * belly.n / 16, mid = i => [0, 1, 2].map(j => (belly.hp[i + j] + belly.hp[i + j + half]) / 2);
            const a = mid(0), b = mid(belly.hp.length - 2 * half), i = 9 * belly.n / 8;
            check(dist(end(rootCord), a) < .001 && dist(b, cord.hp) < .001, "detached " + id);
            const w = dist(belly.hp.slice(i), belly.hp.slice(i + half)), v = w * w * dist(a, b);
            if (!at) volume[id] = v;
            check(w >= before[id] - 1e-5 && Math.abs(v - volume[id]) < .001, "thickening " + id); before[id] = w;
          }
        }
      }
      const peak = a => a.indexOf(Math.max(...a));
      check(Math.max(...arms.up) > 4 && Math.max(...arms.up) < 5, "the page says 4–5 cm");
      check(Math.max(...arms.up) > Math.max(...arms.down) && peak(arms.up) < peak(arms.down), "palm up: larger, and at a straighter elbow (Murray 1995)");
      const go = (move, cap = well, load = 3) => m.pose({ move, at: 90, load, palm: "up" }, cap);
      const lift = { ...go("lift") }, hold = { ...go("hold") }, lower = { ...go("lower") };
      check(lift.share > hold.share && hold.share > lower.share && lift.force === lower.force, "lift, hold, lower");
      check(go("hold", { mass: 1.2, strength: 1.3, fresh: 1 }).share < hold.share && go("hold", { mass: .8, strength: .7, fresh: 1 }).share > hold.share && go("hold", { mass: 1, strength: 1, fresh: .5 }).share > hold.share, "strength and junctions");
      check(go("hold", well, 0).share === 0, "unloaded");
      check(!mesh("weight").hp.some(x => x), "no weight in the hand");
    }
    /* the chest */
    {
      const m = models.pectoral, fan = m.meshes.filter(x => /^pec(Upper|Lower)$/.test(x.part) && x.faces.length > 3 * x.n / 4), arm = m.meshes.find(x => x.part === "humerus").hp, tendon = m.meshes.find(x => x.part === "pecTendon").hp;
      check(fan.length === 15, "fan");
      let rib = -Infinity; for (const x of m.meshes) if (x.part === "ribs") for (let i = 0; i < x.hp.length; i += 3) rib = Math.max(rib, x.hp[i + 2] + x.hp[i] / 8);
      for (const path of ["push", "across"]) for (const pose of ["low", "raised"]) for (let at = 0; at <= 65; at++){
        const s = m.pose({ move: "hold", at, load: 40, path, arm: pose }, { mass: 1.2, strength: 1.3, fresh: 1 }), where = [path, pose, at].join(" ");
        check(Math.abs(s.arm * s.force - 28 * 40) < .001, "moment " + where);
        check(pose === "low" ? s.upper > s.lower : s.lower > s.upper, "the part that works most " + where);
        const d = [0, 1, 2].map(i => (arm[arm.length - 3 + i] - arm[i]) / 32), row = tendon.length / 5, n = Math.hypot(d[0], d[2]);
        for (let j = 4 * row; j < tendon.length; j += 3){ const q = [0, 1, 2].map(i => tendon[j + i] - arm[i]), t = q[0] * d[0] + q[1] * d[1] + q[2] * d[2]; check(t > 7 && t < 11 && Math.hypot(...q.map((v, i) => v - t * d[i])) < 1.3, "insertion " + where); }
        for (const { hp } of fan) for (let i = 0; i < hp.length; i += 3) check(hp[i + 2] + hp[i] / 8 > rib && ((hp[i] - 19) * -d[2] + hp[i + 2] * d[0]) / n > 2.1, "ribs or arm " + where);
      }
    }
    /* the knee */
    {
      const m = models.quadriceps, all = id => m.meshes.filter(x => x.part === id), [cap] = all("patella"), cords = [all("quadTendon")[0], all("patellarTendon")[0]];
      const sides = m.faces() < 1500 ? 8 : 12, at3 = (hp, i) => [hp[3 * i], hp[3 * i + 1], hp[3 * i + 2]], go = q => m.pose({ move: "hold", at: 55, load: 10, task: "seat", cap: true, rectus: true, ...q }, well);
      const rings = ({ hp, n }) => Array.from({ length: n / sides }, (_, i) => { const a = at3(hp, i * sides), b = at3(hp, i * sides + sides / 2); return a.map((v, j) => (v + b[j]) / 2); });
      const arms = [];
      for (const task of ["seat", "stand"]) for (let at = 0; at <= 90; at++){
        const where = task + at, s = go({ task, at });
        if (task === "seat") arms.push(s.arm); else check(Math.abs(s.arm - arms[at]) < 1e-9, "the same lever in both tasks " + where);
        check(Math.abs(s.arm * s.force - s.reach * 98.1) < 1e-6, "moment " + where);
        check(Math.abs(s.reach - (task === "seat" ? 38 * Math.cos(at * Math.PI / 180) : 40 * Math.sin(at * Math.PI / 180))) < 1e-9, "load arm " + where);
        const top = rings(cords[0]), low = rings(cords[1]), p = low.at(-2), e = low.at(-1);
        check(dist(top.at(-1), low[0]) < 1e-4 || dist(top.at(-1), low[1]) < 1e-4, "the cord is torn " + where);
        check(Math.abs(Math.abs(p[0] * e[1] - p[1] * e[0]) / dist(p, e) - s.arm) < .001, "line of pull " + where);
        const mid = at3(cap.hp, 0).map((v, i) => (v + end(cap)[i]) / 2), r = Math.hypot(...mid), nx = mid[0] / r, ny = mid[1] / r, u = q => q[0] * nx + q[1] * ny, v = q => q[1] * nx - q[0] * ny;
        for (const c of cords) for (let i = 0; i < c.n; i++){ const q = at3(c.hp, i); check(Math.hypot((u(q) - r) / 1.05, v(q) / 2.15, q[2] / 2.42) > .999, "the cord cuts the kneecap " + where); }
        for (const [id, w] of [["femur", 3.2], ["tibia", 2.9]]){
          const b = all(id)[0], a = at3(b.hp, 0), d = end(b).map((x, i) => x - a[i]), l2 = d.reduce((t, x) => t + x * x, 0);
          for (let i = 0; i < cap.n; i++){ const q = at3(cap.hp, i), t = Math.max(0, Math.min(1, d.reduce((t, x, j) => t + x * (q[j] - a[j]), 0) / l2)); check(Math.hypot(...q) > 3.6 && dist(q, a.map((x, j) => x + d[j] * t)) > w, "kneecap in the " + id + " " + where); }
        }
        const f = { ...s }, bare = go({ task, at, cap: false }); check(bare.arm < f.arm && (f.reach < .01 || bare.force > f.force), "kneecap leverage " + where);
      }
      check(Math.min(...arms) > 4 && Math.max(...arms) < 6 && Math.abs(Math.max(...arms) - 5.6) < .1, "the page says 4–5.6 cm");
      check(Math.abs(go({}).arm - 4.84953) < .001, "the lab's lever");
      go({ rectus: false }); m.draw(); check(all("quadRectus").every(x => x.drawItems.every(i => !i.visible)) && all("quadDeep")[1].drawItems.some(i => i.visible), "hiding rectus femoris shows the head below");
      const bodies = x => { go(x); return all("quadLateral")[1].hp.slice(); }, thin = bodies({}); m.pose({ move: "hold", at: 55, load: 10, task: "seat", cap: true, rectus: true }, { mass: .7, strength: .7, fresh: 1 });
      check(all("quadLateral")[1].hp.some((x, i) => Math.abs(x - thin[i]) > .1), "a smaller muscle is thinner");
    }
  });
  /* the page's own changes reach the figure */
  const units = () => page.evaluate(() => { __muscles.V.joint.run = false; Object.assign(__muscles.V.joint.biceps, { move: "hold", at: 90 }); return parseFloat(document.querySelector('[data-ro=jUnits]').textContent); });
  await units(); await page.waitForTimeout(500); const plain = await units();
  await page.locator("#bedS").evaluate(n => { n.value = 60; n.dispatchEvent(new Event("input", { bubbles: true })); });
  assert.ok(await units() > plain, "bed rest: more units for the same weight");
  assert.match(await page.locator("#joints").innerText(), /60 days/, "the section says why");
  await page.locator("#bedS").evaluate(n => { n.value = 0; n.dispatchEvent(new Event("input", { bubbles: true })); });
  await click(page, "#trainChoice [data-v=strength]"); assert.ok(await units() < plain, "training: fewer");
  assert.deepEqual(errors, []);
  await page.close();
}

async function use(width){
  const { page, errors } = await open(width, "full");
  await toFig(page);
  /* it plays, turns at the ends, and stops where the reader puts it */
  const a = await J(page); await page.waitForTimeout(400); const b = await J(page);
  assert.ok(a.run && a.biceps.at !== b.biceps.at, "it opens moving");
  const ends = await page.evaluate(async () => { const q = __muscles.V.joint.biceps, wait = ms => new Promise(r => setTimeout(r, ms)); Object.assign(q, { move: "lift", at: 129.5 }); await wait(500); const turned = q.move; __muscles.V.joint.repeat = false; Object.assign(q, { move: "lower", at: .3 }); await wait(700); return [turned, __muscles.V.joint.run, q.at]; });
  assert.deepEqual(ends, ["lower", false, 0], "repeats, or stops at the end");
  await click(page, "#jRep"); await click(page, "#jPlay"); assert.ok((await J(page)).run);
  await page.locator("#bendS").focus(); await page.keyboard.press("ArrowRight");
  assert.equal((await J(page)).run, false, "a hand on the slider stops it");
  const rest = await J(page); await page.waitForTimeout(300); assert.equal((await J(page)).biceps.at, rest.biceps.at);
  await click(page, "#jPlay"); await click(page, "#curlMove [data-v=hold]"); assert.equal((await J(page)).run, false, "Hold stops it");

  /* the knee: two tasks with their own names, leverage switched off, the side view, and play in both directions */
  await click(page, "#jointChoice [data-v=quadriceps]");
  const names = () => page.evaluate(() => [...document.querySelectorAll("#quadMove .f")].map(n => n.textContent)), num = id => page.evaluate(id => parseFloat(document.querySelector(`[data-ro=${id}]`).textContent.replace(",", "")), id);
  assert.deepEqual(await names(), ["Hold", "Straighten", "Bend slowly"]);
  const lever = () => page.evaluate(() => document.querySelector('#kneeFig [data-k="arm"]').getTotalLength());
  const [pull, line] = [await num("jForce"), await lever()]; assert.ok(Math.abs(line - await num("jArm")) < .07, "the side view draws the tendon arm");
  await click(page, "#capB"); assert.ok(await num("jForce") > pull && await lever() < line, "without the leverage"); assert.equal(await page.locator('#kneeFig [data-k="cap"]').isVisible(), false); await click(page, "#capB");
  await click(page, "#quadTask [data-v=stand]"); assert.deepEqual(await names(), ["Hold", "Stand up", "Sit down slowly"]);
  assert.deepEqual(await page.evaluate(async () => { const { V } = __muscles, q = V.joint.quadriceps, wait = ms => new Promise(r => setTimeout(r, ms)), out = []; document.querySelector("#quadMove [data-v=up]").click(); if (!V.joint.run) document.querySelector("#jPlay").click(); q.at = .4; await wait(700); out.push(q.move); q.at = 89.7; await wait(700); out.push(q.move); return out; }), ["down", "up"], "standing up and sitting down repeat");
  await click(page, "#quadMove [data-v=hold]"); await click(page, "#jointChoice [data-v=biceps]");

  /* parts: by keyboard list, by tap, and one that only the other muscle has */
  const view = () => page.evaluate(() => Exporter.settings().state.views.joint), sel = () => page.evaluate(() => OrganPage.state().sel.joints);
  assert.equal(await page.locator('#jointKeys [data-part][tabindex="0"]:not([hidden])').count(), 1, "one Tab stop for the parts");
  await page.evaluate(() => OrganPage.select("joints", "pecUpper")); assert.equal((await view()).cut, "pectoral", "a part opens its muscle");
  await page.evaluate(() => OrganPage.select("joints", "humerus")); assert.equal((await view()).cut, "pectoral", "a shared bone doesn't");
  await click(page, "#jointChoice [data-v=biceps]"); assert.equal(await sel(), "humerus", "a shared bone stays selected");
  await toFig(page); await page.waitForTimeout(150);
  const spot = await page.evaluate(() => { const m = __muscles.jointFig.models.biceps, l = m.labels.find(l => l.id === "bicepsLong" && l.shown), r = m.node.getBoundingClientRect(); return [r.x + l.left + 8, r.y + l.cy]; });
  await (width < 500 ? page.touchscreen.tap(...spot) : page.mouse.click(...spot)); assert.equal(await sel(), "bicepsLong", "a tap selects");
  assert.match(await page.locator("#joints [data-inspector]").innerText(), /long head/i);
  /* every part has its text */
  assert.deepEqual(await page.evaluate(() => Object.values(__muscles.jointFig.models).flatMap(m => m.labels.map(l => l.id)).filter(id => !OrganPage.get(`parts.${id}.ms`))), []);

  /* camera */
  const want = { biceps: ["the front", "the inner side", "the outer side", "the back", "above", "below"], pectoral: ["the front", "the left", "the right", "the back", "above", "below"], quadriceps: ["the front", "the outer side", "the inner side", "the back", "above", "below"] };
  for (const id in want){
    await click(page, `#jointChoice [data-v=${id}]`);
    const r = await page.evaluate(() => { const all = [...document.querySelectorAll("#jointCams button")]; return [all.map(b => b.textContent).join(" "), all.slice(0, 6).map(b => { b.click(); return Exporter.viewText(Exporter.figures().find(f => f.id === "jointFig")).split(", ").pop(); })]; });
    assert.deepEqual(r, ["Front Left Right Back Above Below Spin", want[id].map(s => "from " + s)]);
  }
  await click(page, "#jointChoice [data-v=pectoral]");
  await page.evaluate(() => document.querySelector("#joint3dFront").click()); await fig(page).press("ArrowRight"); await fig(page).press("ArrowDown");
  const v = await view(); assert.deepEqual([v.yaw, v.pitch], [12, 12], "the arrow keys follow the pointer's directions");

  /* export, settings and links */
  const x = await page.evaluate(async () => { const f = Exporter.offered().filter(f => f.id === "jointFig"); return [f.map(f => f.name), (await Exporter.png("jointFig")).size]; });
  assert.deepEqual(x[0], ["Pectoralis major, 3D"]); assert.ok(x[1] > 4000, "exports");
  await page.waitForTimeout(100); assert.ok(await page.evaluate(() => { const n = document.getElementById("jointFig"), d = n.getContext("2d").getImageData(0, 0, n.width, n.height).data; return d.some((x, i) => i % 4 === 3 && x); }), "it is drawn again after an export");
  await page.evaluate(() => { const s = document.querySelector("#sweepS"); s.value = 20; s.dispatchEvent(new Event("input", { bubbles: true })); document.querySelector("#pecArm [data-v=raised]").click(); });
  const saved = await page.evaluate(() => Exporter.settings());
  const again = await open(width, "full", "no-preference", saved.link);
  assert.deepEqual(await again.page.evaluate(() => { const v = Exporter.settings().state.views.joint; return [v.cut, Math.round(v.yaw), Math.round(v.pitch)]; }), ["pectoral", 12, 12], "a link keeps the muscle and the angle");
  await again.page.evaluate(s => Exporter.applySettings(s), saved);
  const back = await J(again.page); assert.deepEqual([back.pectoral.at, back.pectoral.arm, back.run], [20, "raised", false], "a settings file keeps the pose");
  await again.page.close();
  assert.deepEqual(errors, []);
  await page.close();

  const still = await open(width, "full", "reduce"); await toFig(still.page);
  const s0 = await J(still.page); await still.page.waitForTimeout(300); assert.ok(!s0.run && (await J(still.page)).biceps.at === s0.biceps.at, "reduced motion opens still");
  await still.page.close();
}

const jobs = [];
for (const w of [1280, 390]) jobs.push(["model", () => model(w)], ["use", () => use(w)], ...["simple", "full"].map(v => ["opening " + v, () => opening(w, v)]));
let failed = 0;
const next = jobs.map(([name, f], i) => [`${name} ${i < jobs.length / 2 ? 1280 : 390}`, f]);
await Promise.all([0, 1].map(async () => { while (next.length){ const [name, f] = next.shift(); try { await f(); console.log("ok  ", name); } catch(e){ failed++; console.log("FAIL", name, "\n", e.message.split("\n").slice(0, 12).join("\n")); } } }));
await browser.close(); server.close();
process.exit(failed ? 1 : 0);
